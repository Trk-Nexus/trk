// SPDX-License-Identifier: GPL-3.0-or-later
/* 🎯 trk334：M3（再生まわりの作法）の見張り

   もとになった相談（docs/UX-GUIDANCE-TRK331-2026-11-30.md §4 M3）：
     ・`media-player-controls` の「コントロールは再生の状態と同期する」を確かめる
     ・`:focus-visible` の確認（映像の上でも焦点の輪が見えるか）
     ・trk330 で入れた受け口（イヤホン・ロック画面の再生／一時停止）の仕上げ

   ブラウザは起動しません（Playwright は使いません）。判断は `js/viewer-chrome.js` の
   純粋な関数を vm で動かして確かめ、配線は本文の目印で確かめます。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const chromeSrc = read("js/viewer-chrome.js");
const maxSrc = read("js/video-max.js");
const mediaSrc = read("js/media-player-mode.js");
const barSrc = read("js/player-bar.js");
const css = read("css/style.css");
const barCss = read("css/player-bar.css");

const sandbox = { window: {}, Object, Array, Math, Number, String, Boolean };
vm.createContext(sandbox);
vm.runInContext(chromeSrc, sandbox, { filename: "js/viewer-chrome.js" });
const VC = sandbox.window.Trk.viewerChrome;

/* ---------- 1. 純粋な判断：焦点があるあいだは隠さない ---------- */
describe("trk334 操作パネル：焦点が入っているあいだは隠さない", () => {
  test("holdForFocus は「出したい」と「焦点がある」の和を返す", () => {
    assert.deepEqual({ ...VC.holdForFocus({ top: false, bottom: false }, { top: true, bottom: false }) }, { top: true, bottom: false });
    assert.deepEqual({ ...VC.holdForFocus({ top: false, bottom: false }, { top: false, bottom: true }) }, { top: false, bottom: true });
    assert.deepEqual({ ...VC.holdForFocus({ top: true, bottom: true }, {}) }, { top: true, bottom: true });
  });

  test("引数が無くても落ちない（undefined・null）", () => {
    assert.deepEqual({ ...VC.holdForFocus() }, { top: false, bottom: false });
    assert.deepEqual({ ...VC.holdForFocus(null, null) }, { top: false, bottom: false });
  });

  test("full：触れていなくても、焦点がある帯は出したまま", () => {
    const want = VC.bars("full", { touched: false });
    assert.deepEqual({ ...want }, { top: false, bottom: false }, "触れていなければ、もともとは出さない");
    assert.deepEqual({ ...VC.holdForFocus(want, { top: false, bottom: true }) }, { top: false, bottom: true }, "下のバーに焦点があるあいだは出す");
  });

  test("none（映像だけ）：焦点があるあいだだけ出す（逃げ道を消さない）", () => {
    const want = VC.bars("none", { touched: false });
    assert.deepEqual({ ...VC.holdForFocus(want, { top: false, bottom: true }) }, { top: false, bottom: true });
    assert.deepEqual({ ...VC.holdForFocus(want, {}) }, { top: false, bottom: false }, "焦点が外れたら、また出さない");
  });

  test("止めている間は今までどおり必ず出す（paused が優先）", () => {
    for (const m of VC.MODES) assert.equal(VC.bars(m, { touched: false, paused: true }).bottom, true, m);
  });
});

/* ---------- 2. 配線：全画面ビューア ---------- */
describe("trk334 全画面ビューア（js/video-max.js）", () => {
  test("出し入れの判断に holdForFocus を通す", () => {
    assert.match(maxSrc, /const show = vc \? vc\.holdForFocus\(want, \{ top: focusInside\(topBar\), bottom: focusInside\(bottomBar\) \}\) : want;/);
    assert.match(maxSrc, /function focusInside\(barEl\) \{[\s\S]{0,200}barEl\.hidden[\s\S]{0,80}contains\(document\.activeElement\)/);
  });

  test("キーボードで帯へ入ったら出し直し、出たら元の判断へ戻す", () => {
    assert.match(maxSrc, /root\.addEventListener\("focusin", \(\) => \{ chromeShownKey = ""; syncChrome\(\); \}\)/);
    assert.match(maxSrc, /root\.addEventListener\("focusout", \(\) => \{ chromeShownKey = ""; setTimeout\(\(\) => \{ if \(isOn\) syncChrome\(\); \}, 0\); \}\)/);
  });

  test("隠す（hidden）のは帯そのもの。焦点を追い出さない", () => {
    assert.match(maxSrc, /if \(topBar\) topBar\.hidden = !show\.top;/);
    assert.match(maxSrc, /if \(bottomBar\) bottomBar\.hidden = !show\.bottom;/);
    assert.doesNotMatch(maxSrc, /focusout[\s\S]{0,120}\.blur\(\)/, "焦点を追い出さない");
  });
});

/* ---------- 3. 配線：▶ メディアプレーヤー ---------- */
describe("trk334 メディアプレーヤー（js/media-player-mode.js）", () => {
  test("操作列は、焦点が中にあるあいだは薄くしない", () => {
    assert.match(mediaSrc, /function mediaChromeFocusInside\(\) \{[\s\S]{0,300}controlsRow\.contains\(document\.activeElement\) \|\| progressRowNode\.contains\(document\.activeElement\)/);
    assert.match(mediaSrc, /if \(!vc \|\| !vc\.mediaAutoHide\(mediaChromeMode\(\), playingNow\(\)\) \|\| mediaChromeFocusInside\(\)\) \{/);
    assert.match(mediaSrc, /if \(dialog && mediaOpen && !mediaChromeFocusInside\(\)\) dialog\.classList\.add\("mediaChromeIdle"\)/, "時計が進んだあとの判断でも、もう一度見る");
  });

  test("薄くする CSS は pointer-events も切るので、焦点があるあいだは適用しない（理由を本文に残す）", () => {
    assert.ok(css.includes(".mediaDialog.mediaChromeIdle .mediaControls,.mediaDialog.mediaChromeIdle .mediaProgressRow{opacity:0;pointer-events:none}"));
    assert.match(mediaSrc, /pointer-events: none/);
  });

  test("focusin は出し直すだけ（押すたびに消える時計を戻さない）", () => {
    assert.match(mediaSrc, /dialog\.addEventListener\("focusin", \(\) => \{ if \(dialog\.classList\.contains\("mediaChromeIdle"\)\) pokeMediaChrome\(\); \}\)/);
    assert.doesNotMatch(mediaSrc, /dialog\.addEventListener\("focusin", pokeMediaChrome\)/, "以前の「focusin で毎回やり直し」は外す");
  });
});

/* ---------- 4. 状態の同期（コントロールは再生の状態から描く） ---------- */
describe("trk334 状態の同期と、読み上げに渡す状態", () => {
  test("再生ボタンは paused／ended／準備中から文言を決める（押した記録ではなく要素の状態）", () => {
    assert.match(mediaSrc, /const playKey = reverseActive \|\| reverseLoading \? "mediaForward" : \(core\.video\.ended \? "mediaRestart" : \(core\.video\.paused \|\| !ready \? "mediaPlay" : "mediaPause"\)\);/);
  });

  test("状態の行は、読み込み失敗・音の出ない入れ物・再生中を言い分ける", () => {
    assert.match(mediaSrc, /const statusKey = reverseLoading \? "mediaReverseLoading" : reverseActive \? "mediaReverse" : core\.videoReady && core\.currentSong \? \(core\.video\.ended \? "mediaEnded" : core\.video\.paused \? "mediaPaused" : "mediaNow"\) : "mediaNoTrack";/);
    assert.match(mediaSrc, /core\.mediaLoadWarning/);
  });

  test("押しボタンの「押されている」は aria-pressed で渡す（見た目だけに頼らない）", () => {
    for (const key of ["reverseNode", "maxNode", "pipNode", "shuffleNode", "wallNode"]) {
      assert.match(mediaSrc, new RegExp(key + '\\.setAttribute\\("aria-pressed"'), key);
    }
    assert.match(mediaSrc, /muteNode\.setAttribute\("aria-pressed", String\(isMuted\)\)/, "🎯 消音も同じ扱い");
  });

  test("ロック画面の再生状態は、要素の状態からそろえる", () => {
    assert.match(mediaSrc, /ms\.playbackState = !core\.videoReady \? "none" : \(core\.video && core\.video\.paused \? "paused" : "playing"\)/);
  });

  test("つまみ（位置・音量）には名前がある（読み上げで「スライダー」だけにしない）", () => {
    assert.match(mediaSrc, /progressNode\.setAttribute\("aria-label", tr\("mediaSeek"\)\)/);
    assert.match(mediaSrc, /volumeNode\.setAttribute\("aria-label", tr\("mediaVolume"\)\)/);
    assert.match(mediaSrc, /if \(progressNode\) progressNode\.setAttribute\("aria-label", tr\("mediaSeek"\)\);\n\s+if \(volumeNode\) volumeNode\.setAttribute\("aria-label", tr\("mediaVolume"\)\);/, "言語が変わったら名前も替える");
  });
});

/* ---------- 5. 焦点の輪（:focus-visible） ---------- */
describe("trk334 焦点の輪", () => {
  test("全画面ビューアのボタン・つまみは、映像の上でも見える輪を持つ", () => {
    const rule = (css.match(/#videoMaxView :where\(button, input, select\):focus-visible\{([^}]*)\}/) || [])[1] || "";
    assert.ok(rule, "全画面用の :focus-visible がある");
    assert.match(rule, /outline:3px solid #ffd166/, "金の 3px（黒い映像の上でも沈まない）");
    assert.match(rule, /outline-offset:3px/);
  });

  test("アプリ全体の既定の輪は今までどおり（消していない）", () => {
    assert.ok(css.includes("button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible,a:focus-visible{outline:3px solid var(--ui-accent);outline-offset:3px}"));
  });

  test("マウスのクリックでも輪が残る `:focus` だけの書き方はしない", () => {
    assert.doesNotMatch(css, /#videoMaxView :where\(button, input, select\):focus\{/);
  });
});

/* ---------- 6. 下の再生バー（同じ状態を 1 か所で扱う） ---------- */
describe("trk334 下の再生バーは、プレイヤーと同じ判断を使う", () => {
  test("再生ボタンの絵と説明は、曲名バナーの本物のボタンに合わせる", () => {
    assert.match(barSrc, /const bannerPlay = document\.querySelector\("#songBanner \.bannerPlayBtn"\);/);
    assert.match(barSrc, /playButton\.textContent = bannerPlay \? bannerPlay\.textContent : \(core\.video && !core\.video\.paused \? "⏸" : "▶"\);/);
  });

  test("シャッフル・リピートは aria-pressed と見た目の両方に出す", () => {
    assert.match(barSrc, /shuffleButton\.setAttribute\("aria-pressed", String\(shuffled\)\)/);
    assert.match(barSrc, /shuffleButton\.classList\.toggle\("is-on", shuffled\)/);
    assert.match(barSrc, /repeatButton\.setAttribute\("aria-pressed", String\(repeat !== "off"\)\)/);
    assert.match(barSrc, /repeatButton\.classList\.toggle\("is-on", repeat !== "off"\)/);
  });

  test("位置の線は、触れない設定のとき「触れない」と分かる形で出す", () => {
    assert.match(barSrc, /seekInput\.classList\.toggle\("is-locked", seekLocked\(\)\)/);
    assert.ok(barCss.includes(".trk-pb-seek.is-locked { cursor: default; }"));
  });

  test("再生位置は「1000 分の 1」で持ち、動いているあいだだけ更新する", () => {
    assert.match(barSrc, /const value = Math\.round\(ratio \* 1000\);/);
    assert.match(barSrc, /setInterval\(\(\) => \{ if \(!bar \|\| bar\.hidden\) return; if \(core\.video && !core\.video\.paused\) tick\(\); \}, 250\)/);
  });
});
