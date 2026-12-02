/* ✨ trk363（M5 の続き）：閉じた欄の中身を、起動で作らない回の見張り。
 *
 * trk361・trk362 で関数の時間は削れましたが、残りは**ブラウザ側の仕事**（HTML パース・
 * DOM の組み立て・スタイル・レイアウト）でした。CDP のトレースでは起動中に
 * `ParseHTML` 2.3 s・`LocalFrameView::UpdateStyleAndLayout` 1.4 s、ノードは約 37,000 個。
 * そのうち **`#skinManageList`（スキン整理の一覧＝1,456 ノード）** と
 * **`#trkPickSelect`（プレイリストの選択肢＝190 ノード）** は、どちらも**閉じた欄の中**で
 * 作られていました。ここは「開いたときに作る」を静的に守ります。
 *
 * 実測（CPU×8・3 回ずつ・390×844）:
 *   ノード 6775／6795／6775 → 5151／5151／5131
 *   DOMContentLoaded 5683／5823／5229 → 5269／5282／5066 ms
 *   本処理（TaskDuration）6318／6423／5835 → 5921／5725／5709 ms
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const core = read("js/core.js");
const library = read("js/library.js");
const html = read("index.html");
const handoff = read("docs/HANDOFF.md");
const backlog = read("docs/BACKLOG-2026-11-02.md");
const sw = read("sw.js");

/** コメント（かたまりの注記と行頭の //）を落とす */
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

describe("trk363 閉じた欄の中身は、開いたときに作る", () => {
  test("スキンの整理（1 行 6〜8 ノード × 全スキン）は、閉じていたら作らない", () => {
    const build = noComments(bodyOf(core, "buildSkinManage"));
    assert.match(build, /const wrap = skinManageBox\(\); if \(wrap && !wrap\.open\) return;/,
      "呼ばれても、閉じていれば作らない");
    /* 棚の描き直しからは「開いているときだけ」呼ぶ（起動の buildSkinGrid で作らない） */
    const grid = noComments(bodyOf(core, "buildSkinGrid"));
    assert.match(grid, /if \(skinManageBox\(\) && skinManageBox\(\)\.open\) buildSkinManage\(\);/,
      "棚からは、開いているときだけ");
    assert.ok(!/^\s*buildSkinManage\(\);\s*$/m.test(grid), "無条件には呼ばない");
  });

  test("開いたら 1 回だけ作り、閉じ開きでは作り直さない", () => {
    const wire = noComments(bodyOf(core, "wireSkinManage"));
    assert.match(wire, /box\.addEventListener\("toggle"/, "開閉を見張る");
    assert.match(wire, /if \(box\.open && list && !list\.childElementCount\) buildSkinManage\(\);/,
      "中身が空のときだけ作る");
    assert.match(wire, /const list = \$\("skinManageList"\)/, "一覧の器を見る（<details> 本体ではない）");
    /* さがす・絞り込みは、開いているあいだだけ作り直す */
    assert.match(wire, /if \(box && !box\.open\) return; buildSkinManage\(\);/);
  });

  test("プレイリストの選択肢は、起動で作らない（ことばの切替からも）", () => {
    const render = noComments(bodyOf(library, "trkPickRender"));
    assert.match(render, /const owner = core\.\$\\?\("trkPanel"\)/, "包んでいる欄を見る");
    assert.match(render, /if \(owner && !owner\.open && !select\.options\.length\) return;/,
      "閉じていて、まだ空なら作らない");
    /* 起動時の呼び出しは「開いているときだけ」 */
    assert.match(library, /if \(!panel \|\| panel\.open\) trkPickRender\(\);/,
      "起動では、開いているときだけ作る");
    assert.match(library, /panel\.addEventListener\("toggle", \(\) => \{ if \(panel\.open\) trkPickRender\(\); \}\);/,
      "開いたら作る");
  });

  test("中身を作る欄は、index.html で既定 open にしない（開いたときだけ作る前提）", () => {
    for (const id of ["skinManage", "trkPanel"]) {
      const tag = (html.match(new RegExp(`<details[^>]*id="${id}"[^>]*>`)) || [""])[0];
      assert.ok(tag, `#${id} がある`);
      assert.ok(!/\bopen\b/.test(tag), `#${id} は既定で閉じている（いま: ${tag.trim()}）`);
    }
  });
});

describe("trk363 記録と版", () => {
  test("BACKLOG M5 に trk363 の結果が入っている", () => {
    const row = backlog.split("\n").find(line => line.startsWith("| **M5**")) || "";
    assert.ok(/trk363/.test(row), "trk363 の名前");
    assert.ok(/ノード|DOM/.test(row), "何を減らしたか");
  });

  test("HANDOFF §7 の先頭に trk363 の節がある", () => {
    const from = handoff.indexOf("## 7. ");
    const to = handoff.indexOf("\n## 8. ", from);
    const sec = handoff.slice(from, to);
    assert.match(sec, /trk363：/, "節がある");
    assert.ok(sec.indexOf("trk363：") < sec.indexOf("trk362："), "先頭（新しい順）");
    assert.match(sec, /実機（iPhone／Android）は未確認/, "実機は未確認と書く");
  });

  test("版の印は trk363 でそろっている", () => {
    const v = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    assert.ok(Number(v.slice(3)) >= 363, `版は trk363 以降（いま ${v}）`);
    assert.equal(build, v, "trk-build と CACHE の版が同じ");
  });
});
