/* 🗣 trk350（M7-b）：⭐ のメニューの**出入り**を、trk276（📚 の棚）・trk286（ターミナル）と同じ形にした版の見張り。

   この版の前：メニューは `document.body.append()` して、選ぶと `remove()` で**瞬間に**消えていました。
   同じアプリの他の「出るもの」（棚・ターミナル）は `@starting-style` で滑らかに出ているので、
   メニューだけが**唐突**でした（guidance `animate-element-entry-exit` の形にそろえます）。

   決めたこと：
     1. 出る：`@starting-style` で「少し上・少し小さい・透明」から
     2. 消える：`.isClosing` を付けて、**遷移が終わってから** DOM から外す（すぐ remove すると遷移が見えない）
     3. 取り残さない：`transitionend` が来なくても**時計（260ms）で必ず**消す
     4. **焦点は閉じ切ってから**押した所へ戻す（途中で戻すと、消えかけの上に焦点が残る）
     5. **外側を押したときは即座に**消す（次の操作を邪魔しない）
     6. `prefers-reduced-motion: reduce` では**動かさない**（今までどおり瞬間）
   ここは「形」を読み取って見張ります（本当に動くかは browser smoke で実測）。 */

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const favs = read("js/favs.js");
const css = read("css/style.css");

const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); return i < 0 || j < 0 ? "" : s.slice(i, j); };

describe("trk350 CSS：他の「出るもの」と同じ形で出入りする", () => {
  const block = between(css, ".favMenu{", "@starting-style{.favMenu");

  test("出る前の姿を @starting-style で決めている（透明・少し上・少し小さい）", () => {
    assert.match(css, /@starting-style\{\.favMenu\[data-trk-menu\]\{opacity:0;transform:translateY\(-4px\) scale\(\.98\)\}\}/);
  });

  test("遷移は opacity と transform だけ（重いものを動かさない）", () => {
    assert.match(block, /transition:opacity \.16s ease-out,transform \.16s ease-out/);
    assert.doesNotMatch(block, /transition:[^;]*(width|height|top|left)/, "レイアウトを動かす遷移はしない");
  });

  test("消えるときの姿（isClosing）があり、その間は押せない", () => {
    assert.match(css, /\.favMenu\.isClosing\{opacity:0;transform:translateY\(-4px\) scale\(\.98\);pointer-events:none\}/);
  });

  test("動かさない設定では、今までどおり瞬間（@starting-style も打ち消す）", () => {
    const rm = between(css, "@media (prefers-reduced-motion:reduce){.favMenu", "\n");
    assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\.favMenu,\.favMenu\.isClosing\{transition:none\}/);
    assert.match(css, /@starting-style\{\.favMenu\[data-trk-menu\]\{opacity:1;transform:none\}\}/);
    assert.ok(rm.length >= 0);
  });
});

describe("trk350 JS：消すのは遷移のあと（でも取り残さない）", () => {
  test("閉じるとき、すぐ remove せず isClosing を付ける", () => {
    const fn = between(favs, "function closeMenu(opt) {", "\nfunction onDocDown");
    assert.match(fn, /menuEl\.classList\.add\("isClosing"\)/);
    assert.ok(fn.indexOf('classList.add("isClosing")') < fn.indexOf("finishMenuClose"), "付けてから、終わりに消す");
  });

  test("transitionend と時計の二重の安全（来なくても必ず消す）", () => {
    assert.match(favs, /el\.addEventListener\("transitionend", e => \{ if \(e\.target === el\) finishMenuClose\(\); \}, \{ once:true \}\)/);
    assert.match(favs, /menuCloseTimer = setTimeout\(finishMenuClose, 260\)/);
  });

  test("外側を押したときは即座（次の操作を邪魔しない）", () => {
    assert.match(favs, /function onDocDown\(e\) \{ if \(menuEl && !menuEl\.contains\(e\.target\)\) closeMenu\(\{ instant:true \}\); \}/);
  });

  test("動かさない設定・即座の指定では、今までどおりその場で消す", () => {
    const fn = between(favs, "function closeMenu(opt) {", "\nfunction onDocDown");
    assert.match(fn, /const instant = !!\(opt && opt\.instant\) \|\| menuReduceMotion\(\);/);
    assert.match(fn, /if \(instant\) \{\s*\n\s*try \{ menuEl\.remove\(\); \}/);
  });

  test("焦点は**閉じ切ってから**戻す（消えかけの上に残さない）", () => {
    assert.match(favs, /function finishMenuClose\(\) \{[\s\S]*?restoreMenuFocus\(\);/);
    assert.match(favs, /menuReturnFocus = anchor && anchor\.focus \? anchor : null;/);
    assert.match(favs, /target\.focus\(\{ preventScroll:true \}\)/);
    /* 一覧を作り直すと押したボタンは消えるので、同じ読み上げ名 → 一覧の中の押せるもの、の順で探し直す */
    assert.match(favs, /querySelectorAll\('\[aria-haspopup="menu"\]'\)/);
    assert.match(favs, /document\.querySelector\("#libList button, #libList \[tabindex\]"\)/);
  });

  test("開いた目印（data-trk-menu）がある＝CSS の @starting-style と対になっている", () => {
    assert.match(favs, /box\.dataset\.trkMenu = "fav";/);
    assert.match(css, /@starting-style\{\.favMenu\[data-trk-menu\]/);
  });

  test("品書き（ボタン）を押したら閉じる＝今までどおり", () => {
    assert.match(favs, /b\.addEventListener\("click", \(\) => \{ closeMenu\(\); const r = fn\(\); if \(r && r\.ok === false\) rmsg\(r\); \}\);/);
  });
});

describe("trk350 今までどおりであること（壊していない）", () => {
  test("メニューの中身（品書き・役割）は変えていない", () => {
    assert.match(favs, /const box = fEl\("div", "favMenu"\);\s*\n\s*box\.setAttribute\("role", "menu"\);/);
    assert.match(favs, /const head = fEl\("div", "favMenuHead", nameOf\(kind, id\)/);
  });

  test("外側クリックの監視は、閉じ始めた時点で外す（二重に閉じない）", () => {
    const fn = between(favs, "function closeMenu(opt) {", "\nfunction onDocDown");
    assert.match(fn, /document\.removeEventListener\("pointerdown", onDocDown, true\);/);
    assert.match(fn, /document\.removeEventListener\("keydown", onDocKey, true\);/);
  });

  test("他の場所の @starting-style はそのまま（棚・ターミナル）", () => {
    assert.match(css, /@starting-style\{#skinVolPanel:popover-open/);
    assert.match(css, /@starting-style\{dialog\.cliDialog\[open\]/);
  });
});
