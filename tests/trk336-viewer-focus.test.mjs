// SPDX-License-Identifier: GPL-3.0-or-later
/* 🎯 trk336：全画面ビューアの焦点（見つかったのは Chromium 実機）

   trk334 までは「焦点が中にあるあいだは帯を隠さない」まで入っていたが、
   **ブラウザで動かして初めて分かった** 2 つの穴が残っていた。どちらも
   `aria-modal="true"` を名乗っているのに、実際には守られていなかった：

     ① Tab が画面の外へ抜ける
        開いた直後に 1 回 Tab を押すと焦点は body へ、次で後ろの画面の「言語」ボタンへ。
        aria-modal は読み上げにしか効かず、タブ順は止めない（Chromium 141 で実測）。
        `inert` で後ろを止める手もあるが、この画面はプレイヤーの上に**重ねて**開くので、
        閉じたあとに戻す先まで止めてしまう。→ 並びを画面の中だけから作り、次／前を自分で決める。

     ② キーボードで操作していても、時間が経つと帯が消える
        trk334 は「焦点が入った瞬間に出す」だけだったので、入りっぱなしでも 2.6 秒で idle になり、
        帯ごと hidden（＝そのボタンはタブ順から消え、焦点が行き場を失う）。
        → 焦点が帯の中にあるあいだは消さない。ただしポインターで触った人には今までどおり消す
          （消す前に焦点を画面そのものへ戻すので、焦点は画面の中に残る）。

   ブラウザは起動しません。判断は `js/viewer-chrome.js` の純粋な関数を vm で動かして確かめ、
   配線は本文の目印で確かめます。実際のブラウザでの確認は `docs/HANDOFF.md` の手順で行います。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const chromeSrc = read("js/viewer-chrome.js");
const maxSrc = read("js/video-max.js");

const sandbox = { window: {}, Object, Array, Math, Number, String, Boolean };
vm.createContext(sandbox);
vm.runInContext(chromeSrc, sandbox, { filename: "js/viewer-chrome.js" });
const VC = sandbox.window.Trk.viewerChrome;

/* ---------- 1. 純粋な判断：次に焦点を置くのはどれか ---------- */
describe("trk336 Tab の行き先（tabTarget）", () => {
  const a = { n: "a" }, b = { n: "b" }, c = { n: "c" };

  test("真ん中からは、次／前の 1 つへ", () => {
    assert.equal(VC.tabTarget([a, b, c], b, false), c);
    assert.equal(VC.tabTarget([a, b, c], b, true), a);
  });

  test("端では止めずに、反対の端へ回す（閉じ込める）", () => {
    assert.equal(VC.tabTarget([a, b, c], c, false), a, "末尾の次は先頭");
    assert.equal(VC.tabTarget([a, b, c], a, true), c, "先頭の前は末尾");
  });

  test("焦点が並びの外にあるときは、進むなら先頭・戻るなら末尾", () => {
    assert.equal(VC.tabTarget([a, b, c], null, false), a);
    assert.equal(VC.tabTarget([a, b, c], {}, true), c);
  });

  test("1 つだけなら、その 1 つに留まる", () => {
    assert.equal(VC.tabTarget([a], a, false), a);
    assert.equal(VC.tabTarget([a], a, true), a);
  });

  test("並びが空なら何もしない（null）", () => {
    assert.equal(VC.tabTarget([], null, false), null);
    assert.equal(VC.tabTarget(undefined, null, false), null, "引数が無くても落ちない");
  });
});

/* ---------- 2. 配線：Tab を画面の中に閉じ込める ---------- */
describe("trk336 全画面ビューア：Tab が外へ抜けない", () => {
  test("keydown の先頭で Tab を受け、trapTab へ渡す（Escape より前）", () => {
    const i = maxSrc.indexOf('if (e.code === "Tab") { trapTab(e); return; }');
    const j = maxSrc.indexOf('if (e.code === "Escape")');
    assert.ok(i > 0, "Tab の分岐がある");
    assert.ok(i < j, "Escape の分岐より前にある");
  });

  test("並びは画面の中だけから作る（button・範囲つまみ・リンク。無効・隠れ・大きさ 0 は外す）", () => {
    assert.match(maxSrc, /root\.querySelectorAll\("button, input, select, textarea, a\[href\]"\)/);
    assert.match(maxSrc, /\.filter\(n => !n\.disabled && !n\.hidden && n\.tabIndex >= 0 && n\.getClientRects\(\)\.length\)/);
  });

  test("次／前の判断は viewer-chrome の純粋な関数に任せる（ここで数え直さない）", () => {
    assert.match(maxSrc, /const next = vc \? vc\.tabTarget\(list, document\.activeElement, e\.shiftKey\) : null;/);
    assert.match(maxSrc, /next\.focus\(\{ preventScroll: true \}\)/);
    assert.match(maxSrc, /e\.preventDefault\(\); e\.stopImmediatePropagation\(\);/);
  });

  test("後ろの画面を inert で止めない（重ねて開く画面なので、閉じたあと戻す先まで止まる）", () => {
    assert.doesNotMatch(maxSrc, /\.inert\s*=/);
    assert.doesNotMatch(maxSrc, /setAttribute\("inert"/);
  });

  test("idle の最中でも、Tab が来たらまず帯を出す（hidden のボタンは並びに入らないため）", () => {
    assert.match(maxSrc, /function trapTab\(e\) \{\n  byPointer = false;[\s\S]{0,200}if \(root && root\.classList\.contains\("idle"\)\) pokeChrome\(\);/);
  });
});

/* ---------- 3. 配線：焦点が入っているあいだは時間が経っても消さない ---------- */
describe("trk336 全画面ビューア：帯を消す／消さない", () => {
  test("焦点が帯の中にあるあいだは idle にしない（もう一度待つ）", () => {
    assert.match(maxSrc, /function focusInChrome\(\) \{ return focusInside\(topBar\) \|\| focusInside\(bottomBar\); \}/);
    assert.match(maxSrc, /if \(focusInChrome\(\)\) \{\n\s+if \(!byPointer\) \{ pokeChrome\(\); return; \}/);
  });

  test("ポインターで触った人には今までどおり消すが、その前に焦点を画面へ戻す", () => {
    assert.match(maxSrc, /if \(root && document\.activeElement !== root\) \{ try \{ root\.focus\(\{ preventScroll: true \}\); \} catch \(_\) \{\} \}/);
  });

  test("最後の入力がポインターかキーボードかを覚える（Tab で必ずキーボード扱いに戻す）", () => {
    assert.match(maxSrc, /root\.addEventListener\("pointerdown", \(\) => \{ byPointer = true; \}, true\)/);
    assert.match(maxSrc, /root\.addEventListener\("keydown", e => \{ if \(\["Tab",/);
    assert.match(maxSrc, /byPointer = false;/, "trapTab の先頭");
  });

  test("開いた直後は「ポインターで来た」扱い（マウスで開いて放置したら、今までどおり帯が消える）", () => {
    assert.match(maxSrc, /byPointer = true;\s+\/\* 開いた直後は/);
  });
});

/* ---------- 4. 配線：開く／閉じるのときの焦点 ---------- */
describe("trk336 開くとき・閉じるときの焦点", () => {
  test("開いたら焦点は「画面そのもの」へ（✕ へ飛ばさない＝いきなり帯を保たない）", () => {
    assert.match(maxSrc, /if \(root\.tabIndex < 0\) root\.tabIndex = -1;/);
    assert.match(maxSrc, /try \{ root\.focus\(\{ preventScroll: true \}\); \} catch \(_\) \{\}/);
    assert.doesNotMatch(maxSrc, /if \(closeNode\) closeNode\.focus\(\);/, "以前の「✕ へ焦点」は外す");
  });

  test("閉じたら、開く前に焦点があった場所へ戻す（消えていたら何もしない）", () => {
    assert.match(maxSrc, /const before = document\.activeElement;/);
    assert.match(maxSrc, /returnTo = before && before !== document\.body && before !== root && !root\.contains\(before\) \? before : null;/);
    assert.match(maxSrc, /if \(back && back\.isConnected && back\.getClientRects\(\)\.length && !back\.disabled\) \{ try \{ back\.focus\(\{ preventScroll: true \}\); \} catch \(_\) \{\} \}/);
  });

  test("閉じたあとの焦点戻しは 1 回だけ（次の開閉に持ち越さない）", () => {
    assert.match(maxSrc, /const back = returnTo;\n  returnTo = null;/);
  });
});

/* ---------- 5. 輪（:focus-visible）は trk334 のまま ---------- */
describe("trk336 焦点の輪は変えない", () => {
  test("映像の上の金の輪は trk334 のまま（画面そのものには輪を描かない）", () => {
    const css = read("css/style.css");
    assert.match(css, /#videoMaxView :where\(button, input, select\):focus-visible\{outline:3px solid #ffd166/);
    assert.doesNotMatch(css, /#videoMaxView:focus/, "画面そのもの（tabIndex=-1）に輪は要らない");
  });
});
