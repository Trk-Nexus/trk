// SPDX-License-Identifier: GPL-3.0-or-later
/* 🌏 trk337：ことばの切替を「設定」へ移し、初回にも出す／見つかった穴を guidance に沿って直す

   相談（2026-12-01）：言語の設定は常に表示する必要はない。設定欄へ移すだけでなく、
   初回にも出して、設定にも置いておく。並びは 日本語 → English → 简体中文 → 한국어 で、
   それぞれの言語で書く。

   ブラウザで確かめた「ほかの穴」（この版で直したもの）：
     ③ 素の <dialog> を close() の**同じ処理の中で** remove() していたため、開いた人へ焦点が戻らず
        body に落ちていた（Chromium 141 で実測）。modern-web-guidance（ui-components/dialog）は
        「戻すコードを書くな・ブラウザに任せろ」なので、消すのは戻したあと（次のタスク）へ。
     ④ 初回の「ようこそ」は role="dialog" aria-modal="true" を名乗るだけの div で、Tab が後ろの
        画面へ抜け、Esc でも閉じなかった（`matches(":modal")` が false）。素の <dialog> ＋
        showModal() に（同ガイド Rule 1：role/aria-modal は書かない・focus trap も書かない）。

   判断は静的な見張り（文言・属性・CSS・配線の目印）。ブラウザでの確認は tools/smoke/README.md。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const html = read("index.html");
const main = read("js/main.js");
const core = read("js/core.js");
const css = read("css/style.css");
const i18n = read("js/i18n.js");
const library = read("js/library.js");

/* ---------- 1. 置き場所：常設の見出しから設定へ ---------- */
describe("trk337 ことばの欄の置き場所", () => {
  test("選曲画面の見出し（headTools）には置かない", () => {
    /* 🧰 trk339：箱は空になり、中身は登録で並ぶ（js/head-tools.js）。何が入っても select は置かない。 */
    const head = html.slice(html.indexOf('<div class="headTools">'), html.indexOf("</header>"));
    assert.ok(head.length > 0, "headTools の塊が取れる");
    assert.doesNotMatch(head, /<select/, "見出しに select を置かない（常に出す必要はない）");
    const registered = fs.readFileSync(`${ROOT}/js/main.js`, "utf8") + fs.readFileSync(`${ROOT}/js/fx-dock.js`, "utf8")
      + fs.readFileSync(`${ROOT}/js/mobile-shell.js`, "utf8");
    assert.doesNotMatch(registered, /register\(\{[^}]*"language"/, "登録でも見出しにことばの欄を出さない");
  });

  test("設定のいちばん上（段を選ぶ setLevel より前）に 1 つだけ", () => {
    assert.equal((html.match(/id="language"/g) || []).length, 1, "id=\"language\" は 1 つ");
    const set = html.indexOf('id="settingsScreen"');
    const langAt = html.indexOf('id="language"');
    const levelAt = html.indexOf('<div class="setLevel"');
    assert.ok(set > 0 && langAt > set && levelAt > langAt, "設定の中・段より前");
    assert.ok(html.includes('class="setLanguage"') && html.includes('id="setLanguageTitle"'), "見出し付きの欄");
  });

  test("初回の「ようこそ」にも同じ選択（開いたときに一度だけ）", () => {
    const box = html.slice(html.indexOf('id="welcomeBox"'), html.indexOf('id="guideCelebrate"'));
    assert.match(box, /select class="welcomeLangSelect" data-language-select/);
    assert.ok(html.includes('data-i18n="welcomeLanguage"'), "何の欄かを 4 言語で書く");
  });

  test("書き出しの id は増やさない（写しは data-language-select でまとめる）", () => {
    assert.equal((html.match(/id="language"/g) || []).length, 1);
    /* 選択肢そのものと、選択肢をまとめる CSS の 1 か所。select は 1 つだけ */
    assert.equal((html.match(/data-language-select/g) || []).length, 2, "select 1 つ＋CSS のまとめ 1 か所");
    assert.equal((html.match(/<select[^>]*data-language-select/g) || []).length, 1, "写しは 1 つ（ようこそ）");
  });
});

/* ---------- 2. 選択肢：4 言語・その言語で・この並び ---------- */
describe("trk337 選択肢は 4 言語、それぞれの言語で、この並び", () => {
  const OPTIONS = [
    ['ja', 'ja', '日本語'],
    ['en', 'en', 'English'],
    ['zh', 'zh-CN', '简体中文'],
    ['ko', 'ko', '한국어']
  ];

  test("設定の欄が 日本語 → English → 简体中文 → 한국어", () => {
    const block = html.slice(html.indexOf('<select id="language"'), html.indexOf("</select>", html.indexOf('<select id="language"')));
    const found = [...block.matchAll(/<option value="(\w+)" lang="([\w-]+)"[^>]*>([^<]+)<\/option>/g)]
      .map(m => [m[1], m[2], m[3]]);
    assert.deepEqual(found, OPTIONS);
  });

  test("ようこその欄も同じ並び・同じ値", () => {
    const block = html.slice(html.indexOf('class="welcomeLangSelect"'), html.indexOf("</select>", html.indexOf('class="welcomeLangSelect"')));
    const found = [...block.matchAll(/<option value="(\w+)" lang="([\w-]+)"[^>]*>([^<]+)<\/option>/g)]
      .map(m => [m[1], m[2], m[3]]);
    assert.deepEqual(found, OPTIONS);
  });

  test("選択肢の文字は翻訳しない（読めない人が自分の言葉を探せるように）", () => {
    const block = html.slice(html.indexOf('<select id="language"'), html.indexOf("</select>", html.indexOf('<select id="language"')));
    assert.doesNotMatch(block, /data-i18n=/, "option に data-i18n を付けない");
  });

  test("欄そのものには読み上げ名がある（見出しと結び付ける）", () => {
    assert.match(html, /<select id="language" data-i18n-aria="language">/);
    assert.match(html, /<div class="setLanguage" role="group" aria-labelledby="setLanguageTitle">/);
  });
});

/* ---------- 3. 配線：どちらの欄から変えても同じ道 ---------- */
describe("trk337 ことばを変える道は 1 本", () => {
  test("設定の欄・ようこその欄のどちらも setLanguageFrom を通る", () => {
    assert.match(main, /function setLanguageFrom\(value\) \{ core\.applyLanguage\(value\); core\.saveUserPrefs\(\); \}/);
    assert.match(main, /core\.\$\("language"\)\.addEventListener\("change", \(\) => setLanguageFrom\(core\.\$\("language"\)\.value\)\);/);
    assert.match(main, /document\.querySelectorAll\("select\[data-language-select\]"\)\.forEach\(node => \{\s+node\.addEventListener\("change", \(\) => setLanguageFrom\(node\.value\)\);/);
  });

  test("言語を変えたら、すべての写しの値をそろえる", () => {
    assert.match(core, /const langNodes = document\.querySelectorAll\("#language, select\[data-language-select\]"\);/);
    assert.match(core, /langNodes\.forEach\(node => \{ node\.value = lang; \}\);/);
  });

  test("ほかの道具からも使えるよう window.Trk.core に渡す", () => {
    assert.match(main, /core\.setLanguage = setLanguageFrom;/);
  });
});

/* ---------- 4. 初回の「ようこそ」は素のモーダル（guidance Rule 1） ---------- */
describe("trk337 初回の案内は素の <dialog>", () => {
  test("<dialog> で、role=\"dialog\" も aria-modal も書かない（モーダルが自分で持つ）", () => {
    const tag = html.slice(html.indexOf("<dialog id=\"welcomeBox\""), html.indexOf(">", html.indexOf("<dialog id=\"welcomeBox\"")));
    assert.ok(tag.startsWith("<dialog"), "素の dialog");
    assert.doesNotMatch(tag, /role="dialog"/);
    assert.doesNotMatch(tag, /aria-modal/);
    assert.match(tag, /aria-labelledby="welcomeTitle"/, "名前は見出しから");
    assert.match(tag, /closedby="any"/, "外側クリックで閉じる宣言");
    assert.ok(html.includes("</dialog>") && html.indexOf("</dialog>", html.indexOf('id="welcomeBox"')) > 0, "閉じタグも dialog");
  });

  test("開くのは showModal()（open 属性や show() で開かない）", () => {
    assert.match(main, /if \(typeof box\.showModal === "function"\) box\.showModal\(\);/);
    assert.doesNotMatch(main, /welcomeBox"\), e => \{[^}]*\}?\)?;?[\s\S]{0,40}box\.hidden/, "ようこそは hidden の出し入れをやめる");
    assert.doesNotMatch(main, /const box = core\.\$\("welcomeBox"\);[^\n]*hidden/, "ようこその box.hidden は使わない");
    assert.doesNotMatch(main, /box\.show\(\s*\)/, "show() では背景が止まらない");
  });

  test("閉じるのは close()。Esc（cancel）も「閉じた」と同じ扱い", () => {
    assert.match(main, /try \{ if \(box\.open\) box\.close\(\); \} catch \(_\) \{\}/);
    assert.match(main, /core\.\$\("welcomeBox"\)\.addEventListener\("cancel", \(\) => welcomeClose\(false\)\);/);
  });

  test("焦点の閉じ込め・戻しを自前で書かない（ブラウザに任せる）", () => {
    assert.doesNotMatch(main, /welcomeBox.*focusin/);
    assert.doesNotMatch(main, /welcome.*trap/i, "手作りの focus trap を持たない");
  });

  test("外側クリックの受け持ちは closedby を知らないブラウザだけ", () => {
    assert.match(main, /if \(typeof HTMLDialogElement !== "undefined" && "closedBy" in HTMLDialogElement\.prototype\) return;\s+welcomeClose\(false\);/);
  });

  test("開いた直後の焦点は「ことばの欄」（自分の言葉を探せる人から）", () => {
    assert.match(main, /const pick = box\.querySelector\("select\[data-language-select\]"\);\s+\(pick \|\| core\.\$\("welcomeCloseBtn"\)\)\.focus\(\);/);
  });

  test("CSS：display は [open] のときだけ・膜は ::backdrop・後ろへスクロールを伝えない", () => {
    assert.match(css, /\.welcomeBox\[open\]\{display:grid;place-items:center\}/);
    assert.match(css, /\.welcomeBox::backdrop\{background:rgba\(0,0,0,\.6\)\}/);
    assert.match(css, /\.welcomeBox:modal\{overscroll-behavior:contain\}/);
    assert.doesNotMatch(css, /\.welcomeBox\{[^}]*display:grid/, "閉じた状態の display を上書きしない");
  });
});

/* ---------- 5. 穴③：閉じたあとの焦点戻しを消さない ---------- */
describe("trk337 ダイアログを閉じたあと、開いた人へ焦点が戻る", () => {
  test("作ったダイアログは、close() の同じ処理で remove() しない（次のタスクへ回す）", () => {
    assert.match(library, /const close = \(\) => \{\s+try \{ if \(dlg\.open\) dlg\.close\(\); \} catch \(_\) \{\}\s+setTimeout\(\(\) => \{ try \{ dlg\.remove\(\); \} catch \(_\) \{\} \}, 0\);/);
    assert.match(core, /try \{ if \(dlg\.open\) dlg\.close\(\); \} catch \(_\) \{\}\s+\/\* 🎯 trk337[\s\S]{0,240}setTimeout\(\(\) => \{ try \{ dlg\.remove\(\); \} catch \(_\) \{\} \}, 0\);/);
  });

  test("理由を本文に残す（戻すコードは書かない・消す時機だけ直す）", () => {
    assert.match(core, /開いた人へ焦点を戻す前に要素が消えて、焦点が body に落ちる/);
    assert.match(library, /「開いた人へ焦点を戻す」前に要素が消え、焦点が body に落ちます/);
  });

  test("閉じたあとに焦点を自前で当て直すコードを足していない", () => {
    assert.doesNotMatch(library, /dlg\.close\(\)[\s\S]{0,120}\.focus\(/);
  });
});

/* ---------- 6. 文言（4 言語そろえる） ---------- */
describe("trk337 文言は 4 言語そろえる", () => {
  for (const key of ["welcomeLanguage", "welcomeLanguagePick"]) {
    test(`${key} が ja/en/zh/ko にある`, () => {
      assert.equal((i18n.match(new RegExp(`${key}:`, "g")) || []).length, 4, key);
    });
  }

  test("「あとから設定で変えられる」ことを、どの言語でも言う", () => {
    assert.match(i18n, /welcomeLanguage:"[^"]*⚙ 設定/);
    assert.match(i18n, /welcomeLanguage:"[^"]*⚙ Settings/);
    assert.match(i18n, /welcomeLanguage:"[^"]*⚙ 设置/);
    assert.match(i18n, /welcomeLanguage:"[^"]*⚙ 설정/);
  });
});
