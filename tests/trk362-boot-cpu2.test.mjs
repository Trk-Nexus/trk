/* ✨ trk362（M5 の続き）：起動の CPU をさらに削った回の見張り。
 *
 * trk361 の物差し（CPU を絞ってサンプリング）で残っていた上位は:
 *   ・`spectrum.js: seeable` 500 ms 前後 … 見えているかの判定で `clientWidth` を読む＝毎回レイアウト
 *   ・`mobile-shell.js: syncEffects` 100 ms … `<select>` の選択肢を**中身が同じでも作り直していた**
 *   ・`mobile-shell.js: setView` 363 ms … `dataset` を書いた直後に `scrollTop` を読んでいた
 *   ・設定の「スペクトラム」欄 … 閉じたままでも選択肢 100 個を起動で作っていた
 * ここは静的に守れる形を残します。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const shell = read("js/mobile-shell.js");
const spec = read("js/spectrum.js");
const finder = read("js/settings-find.js");
const handoff = read("docs/HANDOFF.md");
const backlog = read("docs/BACKLOG-2026-11-02.md");
const sw = read("sw.js");
const html = read("index.html");

/** コメント（行頭の // と、かたまりの注記）を落とす */
const noComments = src => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
/** 関数の中身（波かっこの対応で切る） */
function bodyOf(src, name) {
  const start = src.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name}() がある`);
  const open = src.indexOf("{", src.indexOf(")", start));
  let depth = 0, i = open;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (!depth) break; }
  }
  return src.slice(start, i + 1);
}

describe("trk362 見えているかの判定で、その場のレイアウトを読まない", () => {
  test("見えているかは「前回の答え」を返す（読むのは refreshVisibility だけ）", () => {
    const quick = noComments(bodyOf(spec, "visibleQuick"));
    assert.ok(!/clientWidth|clientHeight|getBoundingClientRect|drawable\(/.test(quick), "読まない");
    const refresh = noComments(bodyOf(spec, "refreshVisibility"));
    assert.match(refresh, /drawable\(cv\)/, "確かめるのはここ");
    assert.match(refresh, /return;/, "1 回の呼び出しで確かめるのは 1 枚だけ");
  });

  test("syncAll の中では drawable() を呼ばない（起動の間ずっと払わない）", () => {
    const syncAll = noComments(bodyOf(spec, "syncAll"));
    assert.ok(!/drawable\(/.test(syncAll), "syncAll は読まない");
    assert.match(syncAll, /SYNCS/, "表示合わせはそのまま");
  });

  test("フレームの中では、見えているかを読まずに使う", () => {
    const frame = noComments(bodyOf(spec, "frame"));
    assert.match(frame, /refreshVisibility\(now\)/);
    assert.ok(!/drawable\(/.test(frame), "frame は読まない");
  });

  test("タブや層が変わったら読み直す印を付ける（見張りがある）", () => {
    assert.match(spec, /new MutationObserver/);
    assert.match(spec, /attributeFilter: \["class", "style", "data-trk-view", "data-set-level"\]/);
    assert.match(spec, /function markStale\(\)/);
    assert.match(spec, /addEventListener\("resize", \(\) => \{ markStale\(\)/);
  });
});

describe("trk362 設定の欄は開いたときに作る", () => {
  test("スペクトラムの欄は、開くまで中身を作らない", () => {
    assert.match(spec, /let boxBuilt = false, spBoxHost = null/);
    assert.match(spec, /const buildPanel = \(\) => \{/);
    assert.match(spec, /if \(panel\.open\) buildPanel\(\);/);
    assert.match(spec, /panel\.addEventListener\("toggle", \(\) => \{ buildPanel\(\); syncAll\(\); \}\)/);
    const buildPanel = spec.slice(spec.indexOf("const buildPanel = () => {"), spec.indexOf("panel.add", spec.indexOf("const buildPanel = () => {")));
    assert.ok(/buildBox\(spBox, true\)/.test(buildPanel), "開いたときに組み立てる");
  });

  test("設定の検索は、絞る前に中身を作らせる（空の欄を残さない）", () => {
    assert.match(spec, /core\.buildDeferredSettings = \(\) => \{ buildPanel\(\); \}/);
    const applyFn = noComments(bodyOf(finder, "apply"));
    assert.match(applyFn, /core\.buildDeferredSettings\(\)/, "数える前に作る");
    assert.ok(applyFn.indexOf("buildDeferredSettings") < applyFn.indexOf("snapshot()"), "作ってから数える");
    const buildPanel = spec.slice(spec.indexOf("const buildPanel = () => {"), spec.indexOf("core.buildDeferredSettings"));
    assert.ok(/delete panel\.dataset\.setFindDefer/.test(buildPanel), "作ったら印を外す");
    assert.match(finder, /filter\(el => !el\.dataset\.setFindDefer\)/, "まだ空の欄は数えない");
  });

  test("ラックの「くわしい」も同じ", () => {
    assert.match(spec, /const buildDock = \(\) => \{/);
    assert.match(spec, /if \(dockMore\.open\) buildDock\(\);/);
  });
});

describe("trk362 選択肢は中身が同じなら作り直さない", () => {
  test("fillSelect は同じ中身を見分ける", () => {
    const body = noComments(bodyOf(shell, "fillSelect"));
    assert.match(body, /select\.dataset\.fillSig === sig/, "同じ中身は何もしない");
    assert.match(body, /document\.createDocumentFragment\(\)/, "まとめて入れる");
  });

  test("起動の間の syncEffects は 1 フレームに 1 回へまとめる", () => {
    assert.match(shell, /function syncEffectsSoon\(\)/);
    assert.match(shell, /core\.on\(event, syncEffectsSoon/);
  });

  test("setView は、書いた直後にレイアウトを読まない（scrollTop は次のフレーム）", () => {
    const body = noComments(bodyOf(shell, "setView"));
    assert.match(body, /requestAnimationFrame\(reset\)/, "次のフレームで書く");
    assert.match(body, /typeof requestAnimationFrame === "function"/, "無い環境ではその場で（検査用）");
  });
});

describe("trk362 記録と版", () => {
  test("BACKLOG M5 に trk362 の結果が入っている", () => {
    const row = backlog.split("\n").find(l => l.startsWith("| **M5**"));
    assert.ok(row.includes("trk362"), "trk362 の回だと分かる");
    assert.ok(/seeable|見えているか/.test(row), "何が重かったか");
  });

  test("HANDOFF §7 に trk362 の節がある", () => {
    const at = handoff.indexOf("- **✨ trk362：");
    assert.ok(at > 0, "trk362 の見出しがある");
    const sec = handoff.slice(at, handoff.indexOf("\n- **", at + 10));
    assert.match(sec, /実機|未確認/, "確かめていないことを書く");
  });

  test("版の印はそろっている（trk362 以降ずっと）", () => {
    const v = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    assert.ok(Number(v.slice(3)) >= 362, `版は trk362 以降（いま ${v}）`);
    assert.equal(build, v, "trk-build と CACHE の版が同じ");
  });
});
