// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk341：初回の「ようこそ」が、案内の文まで読み上げる

   きっかけ：trk340 で確認ダイアログの穴（名前はあるが理由が無い）を塞いだあと、同じ穴が
   **初回の案内（#welcomeBox）**にも残っていることに気づきました。ブラウザで実測すると
   `aria-describedby` は無し・焦点は「ことば」の欄。つまり読み上げは
   「trk!にようこそ！」の見出しと欄の名前だけで、**リード文・できることの 6 行・ヒントは読まれません**。

   決めたこと：
     ・`aria-describedby="welcomeLead welcomeList welcomeHint"`＝**理由の 3 つだけ**を、画面の順に結ぶ
       （順序は利用者にとって意味を持つので、`aria-labelledby` と同じく書いた順に読まれる）
     ・**ことばの欄は結ばない**（選ぶ欄の名前のあとに案内を続けて読ませない＝欄の名前を汚さない）
     ・**箱を足さない**（複数の id を指せるので、DOM の並びも見た目も今までどおり）
     ・`role="dialog"`／`aria-modal` は書かない（素の `<dialog>` が持つ）・`closedby="any"` はそのまま
     ・焦点の行き先（ことばの欄）は変えない */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { ROOT } from "./helpers/browser-data.mjs";

const html = fs.readFileSync(`${ROOT}/index.html`, "utf8");
const main = fs.readFileSync(`${ROOT}/js/main.js`, "utf8");
const css = fs.readFileSync(`${ROOT}/css/style.css`, "utf8");
const i18n = fs.readFileSync(`${ROOT}/js/i18n.js`, "utf8");

/* 初回案内の塊（trk248/trk337 と同じ取り方＝要素の種類に寄らない） */
const welcome = html.slice(html.indexOf('id="welcomeBox"'), html.indexOf('<div id="guideCelebrate"'));
const openTag = html.slice(html.indexOf("<dialog id=\"welcomeBox\""), html.indexOf(">", html.indexOf("<dialog id=\"welcomeBox\"")) + 1);

describe("trk341 初回の案内は、理由の 3 つを結ぶ", () => {
  test("aria-describedby は「リード文・できること・ヒント」の順に 3 つ", () => {
    assert.match(openTag, /aria-labelledby="welcomeTitle"/, "名前は見出し（今までどおり）");
    assert.match(openTag, /aria-describedby="welcomeLead welcomeList welcomeHint"/,
      "画面の順（リード → できること → ヒント）に結ぶ");
  });

  test("指した id は、その塊の中に 1 つずつ実在する", () => {
    for (const id of ["welcomeLead", "welcomeList", "welcomeHint"]) {
      assert.equal((html.match(new RegExp(`id="${id}"`, "g")) || []).length, 1, `${id} は 1 か所だけ`);
      assert.ok(welcome.includes(`id="${id}"`), `${id} は初回案内の中`);
    }
    for (const [id, cls] of [["welcomeLead", "welcomeLead"], ["welcomeList", "welcomeList"], ["welcomeHint", "welcomeHint"]])
      assert.match(welcome, new RegExp(`id="${id}" class="${cls}"`), `${id} は今までの class のまま`);
  });

  test("ことばの欄は結ばない（欄の名前を汚さない）", () => {
    assert.ok(!/aria-describedby[^>]*welcomeLanguage/.test(openTag), "欄を説明に入れない");
    assert.match(welcome, /<div class="welcomeLanguage">/, "欄の箱は今までどおり（id を足していない）");
    assert.match(welcome, /<select class="welcomeLangSelect" data-language-select/, "欄そのものも今までどおり");
  });

  test("箱を足していない（DOM の並びと見た目は今までどおり）", () => {
    assert.doesNotMatch(html, /id="welcomeInfo"|class="welcomeInfo"/, "包む箱は作らない");
    assert.doesNotMatch(css, /\.welcomeInfo\s*\{/, "箱の CSS も増やさない");
    /* 並び：見出し → リード文 → ことばの欄 → できること → ヒント → ボタン */
    const at = s => welcome.indexOf(s);
    const order = ["id=\"welcomeTitle\"", "id=\"welcomeLead\"", "welcomeLanguage", "id=\"welcomeList\"", "id=\"welcomeHint\"", "welcomeActions"];
    const idx = order.map(at);
    idx.forEach((v, i) => assert.ok(v >= 0, `${order[i]} がある`));
    for (let i = 1; i < idx.length; i++) assert.ok(idx[i - 1] < idx[i], `${order[i - 1]} が ${order[i]} より前`);
  });

  test("素の <dialog> の作法はそのまま（role／aria-modal を書かない・closedby）", () => {
    assert.doesNotMatch(openTag, /role="dialog"/);
    assert.doesNotMatch(openTag, /aria-modal/);
    assert.match(openTag, /closedby="any"/);
    assert.ok(openTag.trim().endsWith(">") && openTag.includes("<dialog"), "開始タグの書き方もそのまま");
  });

  test("焦点の行き先は変えない（ことばの欄 → 無ければ「はじめる」）", () => {
    assert.match(main, /const pick = box\.querySelector\("select\[data-language-select\]"\);/);
    assert.match(main, /\(pick \|\| core\.\$\("welcomeCloseBtn"\)\)\.focus\(\);/);
  });

  test("指した 3 つの文は 4 言語そろっている（空の id を指さない）", () => {
    for (const key of ["welcomeLead", "welcomeHint"])
      assert.equal((i18n.match(new RegExp(`\\b${key}:`, "g")) || []).length, 4, `${key} は 4 言語`);
    /* できることの一覧は 6 行。すべて data-i18n で 4 言語そろっている */
    const items = [...welcome.matchAll(/<li data-i18n="([^"]+)"><\/li>/g)].map(m => m[1]);
    assert.equal(items.length, 6, "できることは 6 行のまま");
    for (const key of items)
      assert.equal((i18n.match(new RegExp(`\\b${key}:`, "g")) || []).length, 4, `${key} は 4 言語`);
  });
});
