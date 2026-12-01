// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔢 trk343：数字の桁を揃える（M5-b）

   きっかけ：スコアや曲数が出る所のうち、**タブの曲数・曲の行のベスト・記録の 1 行・見出しの件数**は
   桁が揃っていませんでした。`font-variant-numeric` を当てていないと、`2` と `10` と `100` で幅が変わり、
   曲を切り替えるたびに行の端が 1〜2px びくつきます（HUD `#hud b`・結果の `.bigScore`／`.recTop b`／
   `.recTable`・プレイヤーの時刻 `trk-pb-time` は前から揃えていました）。

   決めたこと：
     ・**数字を含む印**に `tabular-nums` を当てる（`libTag`・`libTag` を使う件数表示・`libTabN`・`libGroupN`・`histRow`）
     ・**ゲームの HUD は触らない**（もう揃っているし、寸法が意味を持つ所）
     ・数字を含まない要素（曲名・説明）には付けない（等幅数字は字面が変わるので、必要な所だけ） */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ROOT } from "./helpers/browser-data.mjs";

const style = fs.readFileSync(`${ROOT}/css/style.css`, "utf8");
const player = fs.readFileSync(`${ROOT}/css/player-bar.css`, "utf8");

/* `selector{...}` の宣言だけを取り出す（1 行 1 規則の所だけを見る） */
function rule(css, selector) {
  const at = css.indexOf(`${selector}{`);
  assert.ok(at >= 0, `${selector} がある`);
  return css.slice(at, css.indexOf("}", at) + 1);
}

describe("trk343 数字を含む所は桁を揃える", () => {
  test("タブの曲数（.libTabN）", () => {
    assert.match(rule(style, ".libTab .libTabN"), /font-variant-numeric:\s*tabular-nums/);
  });

  test("曲の行の印（.libTag＝ベストスコア等）", () => {
    assert.match(rule(style, ".libTag"), /font-variant-numeric:\s*tabular-nums/);
  });

  test("記録の 1 行（.histRow＝日付・スコア・精度・P/G/M）", () => {
    assert.match(rule(style, ".histRow"), /font-variant-numeric:\s*tabular-nums/);
  });

  test("見出しの件数（.libGroupN）", () => {
    assert.match(rule(style, ".libGroupN"), /font-variant-numeric:\s*tabular-nums/);
  });

  test("前から揃えていた所は、そのまま揃っている", () => {
    assert.match(rule(style, "#hud b"), /tabular-nums/);
    assert.match(rule(style, ".bigScore"), /tabular-nums/);
    assert.match(rule(style, ".recTop b"), /tabular-nums/);
    assert.match(rule(style, ".recTable"), /tabular-nums/);
    assert.match(player, /\.trk-pb-time\s*\{[^}]*tabular-nums/);
  });

  test("数字を含まない文字（曲名・説明）には付けない", () => {
    for (const sel of [".libName", ".libSub", ".hint"])
      if (style.includes(`${sel}{`)) assert.doesNotMatch(rule(style, sel), /tabular-nums/, `${sel} には付けない`);
  });
});
