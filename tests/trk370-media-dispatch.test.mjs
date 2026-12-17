// SPDX-License-Identifier: GPL-3.0-or-later
/* 🎧 trk370：受け口（window.TrkMediaDispatch）の奪い合いをやめる。

   もとになった不具合（trk-apk の 2026-12-17・イヤホンの物理ボタン）：
     ・APK のブリッジ（apk/js/native-bridge.js）が先に window.TrkMediaDispatch を置く。
     ・上流の media-player-mode.js が後から無条件に自分の関数で置き換えていた。
     ・その関数は toggle／play／pause 以外を「toggle」に読み替えるので、
       イヤホンの 2 回押し（次）・3 回押し（前）・通知の次／前・シークが、どれも再生／一時停止になっていた。

   上流での決め方（この回の約束）：
     1. 先に置かれていた関数は捨てない。上流が扱わない操作（次へ／前へ・シークなど）はそこへ渡す。
     2. 外側が無いとき（ブラウザー単体）は今までどおり＝未知の操作は toggle。
     3. 同じファイルが二重に読み込まれても自分へ委譲しない（無限ループの保険）。
     4. Media Session の play／pause は今までどおりこの受け口（trk330）を使う。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const playerSrc = fs.readFileSync(`${ROOT}/js/media-player-mode.js`, "utf8");

function pick(re, label) {
  const m = playerSrc.match(re);
  assert.ok(m, `${label} を js/media-player-mode.js から取り出せる`);
  return m[0];
}

/* DISPATCH_ACTIONS と、受け口を置くところ（priorMediaDispatch〜window.TrkMediaDispatch = ...） */
const actionsSrc = pick(/const DISPATCH_ACTIONS = \[[^\]]*\];/, "DISPATCH_ACTIONS");
const handoffSrc = pick(/let priorMediaDispatch = [\s\S]*?window\.TrkMediaDispatch = trkMediaDispatch;/, "受け口の受け渡し");

/* mediaDispatch は呼ばれた引数を記録する差し替え（本体は trk330 のテストが見る） */
function sandboxWith({ prior = null } = {}) {
  const calls = { media: [], prior: [] };
  const sandbox = { };
  sandbox.window = prior ? { TrkMediaDispatch: prior } : {};
  sandbox.mediaDispatch = action => { calls.media.push(action); return `media:${action}`; };
  vm.createContext(sandbox);
  vm.runInContext(`${actionsSrc}\n${handoffSrc}`, sandbox, { filename: "js/media-player-mode.js#dispatch" });
  return { sandbox, calls };
}

describe("trk370：受け口（TrkMediaDispatch）の受け渡し", () => {
  test("外側が無いときは今までどおり（未知の操作は toggle）", () => {
    const { sandbox, calls } = sandboxWith();
    const d = sandbox.window.TrkMediaDispatch;
    assert.equal(typeof d, "function", "受け口はある");
    assert.equal(d("toggle"), "media:toggle");
    assert.equal(d("play"), "media:play");
    assert.equal(d("pause"), "media:pause");
    assert.equal(d("nexttrack"), "media:nexttrack", "外側が無ければ素通し（読み替えは mediaDispatch 側）");
    assert.deepEqual(calls.media, ["toggle", "play", "pause", "nexttrack"]);
    /* ブラウザー単体の互換：未知の操作は mediaDispatch が toggle に読み替える（trk330 のまま） */
    assert.ok(playerSrc.includes('const act = DISPATCH_ACTIONS.includes(action) ? action : "toggle";'));
  });

  test("先に置かれた受け口は捨てず、上流が扱わない操作だけ渡す", () => {
    const seen = [];
    const prior = (action, data) => { seen.push([action, data]); return `prior:${action}`; };
    const { sandbox, calls } = sandboxWith({ prior });
    const d = sandbox.window.TrkMediaDispatch;
    assert.equal(d("nexttrack", { seekOffset: 10 }), "prior:nexttrack", "次の曲は外側へ");
    assert.equal(d("previoustrack"), "prior:previoustrack", "前の曲は外側へ");
    assert.equal(d("seekforward", { seekOffset: 10 }), "prior:seekforward");
    assert.deepEqual(seen, [["nexttrack", { seekOffset: 10 }], ["previoustrack", undefined], ["seekforward", { seekOffset: 10 }]], "data もそのまま渡す");
    assert.deepEqual(calls.media, [], "再生／一時停止以外で上流の判断は動かさない");

    assert.equal(d("toggle"), "media:toggle", "1 回押しは上流（いまの状態で決める）");
    assert.equal(d("play"), "media:play");
    assert.equal(d("pause"), "media:pause");
    assert.deepEqual(calls.media, ["toggle", "play", "pause"], "再生／一時停止は上流が持つ");
    assert.equal(seen.length, 3, "外側は再生／一時停止では呼ばない");
  });

  test("外側が壊れていても止まらない（例外は none で返す）", () => {
    const prior = () => { throw new Error("boom"); };
    const { sandbox } = sandboxWith({ prior });
    assert.equal(sandbox.window.TrkMediaDispatch("nexttrack"), "none");
  });

  test("二重に読み込まれても、自分自身へは委譲しない（無限ループの保険）", () => {
    const { sandbox } = sandboxWith();
    const first = sandbox.window.TrkMediaDispatch;
    /* 2 回目の読み込み：1 回目が置いた関数がある状態から始める */
    const again = { window: { TrkMediaDispatch: first }, mediaDispatch: action => `media:${action}` };
    vm.createContext(again);
    vm.runInContext(`${actionsSrc}\n${handoffSrc}`, again, { filename: "js/media-player-mode.js#dispatch2" });
    const second = again.window.TrkMediaDispatch;
    assert.notEqual(first, second, "2 回目は新しい関数を置く");
    assert.equal(second("nexttrack"), "media:nexttrack", "自分へ戻さず素通し（無限ループにしない）");
    assert.equal(second("toggle"), "media:toggle");
  });

  test("窓口を置くのは 1 か所だけ・Media Session の play／pause は今までどおり", () => {
    assert.equal(playerSrc.split("window.TrkMediaDispatch = ").length - 1, 1);
    assert.ok(playerSrc.includes('act("play", () => { window.TrkMediaDispatch("play"); if (mediaActive()) renderMedia(); });'));
    assert.ok(playerSrc.includes('act("pause", () => { window.TrkMediaDispatch("pause"); if (mediaActive()) renderMedia(); });'));
    /* 次へ／前へは Media Session 側のハンドラ（stepMedia／sessionSong）が持つ。受け口では奪わない */
    assert.ok(playerSrc.includes('act("nexttrack", () => mediaActive() ? stepMedia(1) : sessionSong(1));'));
    assert.ok(playerSrc.includes('act("previoustrack", () => mediaActive() ? stepMedia(-1) : sessionSong(-1));'));
  });
});
