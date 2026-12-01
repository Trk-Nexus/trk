// SPDX-License-Identifier: GPL-3.0-or-later
/* 🖥 trk342：OS の「暗い」「白黒」に合わせる

   きっかけ：`color-scheme` は `css/privacy.css` の 1 か所だけで、アプリ本体は**何も宣言していなかった**。
   宣言が無いと、ブラウザが自分で塗る所（スクロールバー・日付の入力・選択の色）が**明るいまま**になり、
   暗い画面の真ん中に白い部品が出ます。また、白黒・ハイコントラスト（`forced-colors`）では
   `box-shadow` の焦点の輪が**消えます**（guidance `accessibility`：box-shadow に頼る輪には outline の控えを）。

   決めたこと：
     ・`color-scheme: dark` を `:root` で**1 回だけ**宣言（このアプリは暗い画面が持ち味）
     ・**明暗の切り替え（light-dark）は採らない**（スキンが色を持つので二重になる＝trk274 §3-4）
     ・`forced-colors:active` では、焦点の輪を **outline** で描き、色は OS に任せる（`Highlight`）
     ・スキンの色（`--don`／`--ka`／`--ui-accent` など）は**1 つも触らない** */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ROOT } from "./helpers/browser-data.mjs";

const style = fs.readFileSync(`${ROOT}/css/style.css`, "utf8");
const study = fs.readFileSync(`${ROOT}/css/study-room.css`, "utf8");
const rootBlock = style.slice(style.indexOf(":root{"), style.indexOf("\n}", style.indexOf(":root{")));

describe("trk342 暗い画面だと宣言する", () => {
  test(":root に color-scheme:dark が 1 回だけある", () => {
    const hits = style.match(/^\s*color-scheme\s*:\s*dark\s*;/gm) || [];
    assert.equal(hits.length, 1, "アプリ本体では 1 か所だけ（スキンごとに増やさない）");
    assert.match(rootBlock, /color-scheme:\s*dark/, ":root の中で宣言する");
  });

  test("明暗の切り替えは採らない（light-dark も prefers-color-scheme も使わない）", () => {
    assert.doesNotMatch(style, /light-dark\(/, "スキンの色と二重になるので使わない");
    assert.doesNotMatch(style, /prefers-color-scheme/, "OS の明暗で色を変えない（暗い画面が持ち味）");
  });

  test("スキンの色は触っていない（--don／--ka／--ui-accent）", () => {
    assert.match(rootBlock, /--don:#ff3b55/);
    assert.match(rootBlock, /--ka:#55aaff/);
    assert.match(rootBlock, /--ui-accent:#ff3b55/);
    assert.match(rootBlock, /--ui-text:#f4f4f8/);
    assert.equal((style.match(/--don:/g) || []).length, 1, "--don の定義は 1 か所のまま");
  });
});

describe("trk342 白黒・ハイコントラストでも焦点が見える", () => {
  test("forced-colors の節が 1 か所あり、焦点の輪を outline で描く", () => {
    assert.match(study, /@media \(forced-colors:active\)\{[^}]*\.study-image-stage:focus-visible\{outline-color:Highlight;box-shadow:none\}/);
  });

  test("その輪は、条件に合わない環境でも消えていない（outline が元から当たっている）", () => {
    assert.match(study, /\.study-image-stage:focus-visible\{outline:2px solid var\(--ui-accent/);
    assert.match(study, /box-shadow:inset 0 0 0 2px rgba\(255,209,102,\.6\)/, "見た目の輪も残す");
  });

  test("box-shadow だけで焦点を示している所が、他に残っていない", () => {
    /* :focus-visible を書いている規則のうち、box-shadow だけのものを数える（0 件であること） */
    const offenders = [];
    for (const file of ["css/style.css", "css/player-bar.css", "css/study-room.css", "css/mobile-shell.css"]) {
      const css = fs.readFileSync(`${ROOT}/${file}`, "utf8");
      const rules = css.match(/[^{}\n]*:focus-visible[^{}]*\{[^}]*\}/g) || [];
      for (const r of rules) {
        const body = r.slice(r.indexOf("{") + 1);
        if (/box-shadow/.test(body) && !/outline/.test(body)) offenders.push(`${file}: ${r.slice(0, 60)}`);
      }
    }
    assert.deepEqual(offenders, [], "box-shadow だけの焦点の輪を残さない");
  });
});
