// SPDX-License-Identifier: GPL-3.0-or-later
/* 🧰 trk339：見出しの道具箱（`.headTools`）を「登録して並べる」形にした

   これまでは 3 つのファイルが別々のやり方で差し込んでいました（index.html にベタ書き・
   fx-dock が prepend・mobile-shell が append）。並びが「どのファイルが先に走ったか」で決まり、
   増やすたびに 3 か所を直す形でした。ここでは **純粋関数**（並べ方・矢印の行き先）と、
   **登録口**（置き換え・隠す・入切）と、**配線**（誰が何を登録するか）を見ます。
   `role="toolbar"` と矢印キーは既定オフ（設定の 1 行）＝今までどおり Tab で全部に届きます。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const src = read("js/head-tools.js");
const html = read("index.html");
const i18n = read("js/i18n.js");
const fxDock = read("js/fx-dock.js");
const mobileShell = read("js/mobile-shell.js");
const mainSrc = read("js/main.js");
const coreSrc = read("js/core.js");
const css = read("css/style.css");

/* ---------- 偽の DOM（head-tools.js が触る所だけ） ---------- */
let currentDoc = null;      /* いまの harness の document（偽の DOM の focus で使う） */

function el(tag = "BUTTON") {
  const node = {
    tagName: tag, id: "", type: "", textContent: "", hidden: false,
    attrs: {}, dataset: {}, children: [], listeners: {},
    isConnected: true,
    setAttribute(k, v) { node.attrs[k] = String(v); },
    getAttribute(k) { return k in node.attrs ? node.attrs[k] : null; },
    hasAttribute(k) { return k in node.attrs; },
    removeAttribute(k) { delete node.attrs[k]; },
    addEventListener(t, fn) { (node.listeners[t] = node.listeners[t] || []).push(fn); },
    fire(t, event = {}) { for (const fn of node.listeners[t] || []) fn({ target: node, preventDefault() {}, ...event }); },
    remove() { node.isConnected = false; if (node.parent) node.parent.children = node.parent.children.filter(c => c !== node); },
    focus() { currentDoc.activeElement = node; if (node._parent) node._parent.fire("focusin", { target: node }); },
    scrollIntoView() {},
    get firstElementChild() { return node.children[0] || null; },
    get nextElementSibling() { const i = node.parent ? node.parent.children.indexOf(node) : -1; return i < 0 ? null : node.parent.children[i + 1] || null; },
    insertBefore(child, before) {
      child.parent = node;
      if (node.children.includes(child)) node.children = node.children.filter(c => c !== child);
      const i = before ? node.children.indexOf(before) : -1;
      if (i < 0) node.children.push(child); else node.children.splice(i, 0, child);
    },
    get parent() { return node._parent || null; },
    set parent(p) { node._parent = p; },
  };
  /* 本物の HTMLElement と同じく、tabIndex は「属性の値」（未設定なら 0）。
     ⚠ 「同じかどうか」で書くコード（`if (tabIndex !== 0) tabIndex = 0`）は、
     属性が無いときは**代入される**（本物も同じ）。テストの偽物でもそう振る舞わせる。 */
  Object.defineProperty(node, "tabIndex", {
    get() { return node.attrs.tabindex === undefined ? 0 : Number(node.attrs.tabindex); },
    set(v) { node.attrs.tabindex = String(Number(v) || 0); },
  });
  return node;
}

function harness(settings = {}) {
  const box = el("DIV");
  const chk = el("INPUT"); chk.id = "headToolbarChk"; chk.checked = false;
  const selectScreen = { scrollIntoView() {} };
  const events = {};
  const sandbox = {};
  sandbox.window = sandbox;
  const core = {
    settings: { headToolbar: false, ...settings },
    on: (name, fn) => { (events[name] = events[name] || []).push(fn); },
    saveUserPrefs: () => { sandbox.saved = (sandbox.saved || 0) + 1; },
  };
  sandbox.Trk = { core };
  sandbox.core = core;
  sandbox.document = {
    activeElement: null,
    createElement: tag => el(tag.toUpperCase()),
    documentElement: { dir: "" },
    querySelector: sel => (sel === "#selectScreen .headTools" ? box : null),
    getElementById: id => (id === "headToolbarChk" ? chk : id === "selectScreen" ? selectScreen : null),
    addEventListener() {},
  };
  sandbox.tr = key => ({ headToolsLabel: "見出しの道具箱" }[key] || key);
  const ctx = vm.createContext(sandbox);
  vm.runInContext(src, ctx, { filename: "js/head-tools.js" });
  currentDoc = sandbox.document;
  const active = () => sandbox.document.activeElement;
  return { box, chk, api: ctx.window.Trk.headTools, settings: core.settings, events, active,
    get saved() { return sandbox.saved || 0; } };
}

/* ---------- 1. 並べ方（純粋関数） ---------- */
describe("trk339 並べ方", () => {
  test("order の小さい順・同じ値は登録した順（走る順に左右されない）", () => {
    const { api } = harness();
    const out = Array.from(api.order([
      { id: "c", order: 30 }, { id: "a", order: 10 }, { id: "b", order: 30 }, { id: "d", order: 20 },
    ]));
    assert.deepEqual(out.map(x => x.id), ["a", "d", "c", "b"]);
  });

  test("order が無い・おかしな値は 0 として扱い、id の無いものは捨てる", () => {
    const { api } = harness();
    const out = Array.from(api.order([{ id: "x" }, { id: "y", order: "abc" }, { order: 5 }, null, { id: "z", order: "3" }]));
    assert.deepEqual(out.map(x => x.id), ["x", "y", "z"]);
    assert.deepEqual(Array.from(api.order(null)), []);
  });
});

/* ---------- 2. 矢印キーの行き先（純粋関数） ---------- */
describe("trk339 矢印キーの行き先", () => {
  const { api } = harness();
  test("←→ は端で折り返す", () => {
    assert.equal(api.next(0, 4, "ArrowRight"), 1);
    assert.equal(api.next(3, 4, "ArrowRight"), 0, "右端の次は先頭");
    assert.equal(api.next(0, 4, "ArrowLeft"), 3, "左端の前は末尾");
    assert.equal(api.next(2, 4, "ArrowLeft"), 1);
  });

  test("Home／End は両端。関係ないキーは -1（動かない）", () => {
    assert.equal(api.next(2, 4, "Home"), 0);
    assert.equal(api.next(1, 4, "End"), 3);
    for (const key of ["Enter", " ", "Tab", "Escape", "a", "/"]) assert.equal(api.next(1, 4, key), -1, key);
  });

  test("右から左の言語では ← が「次」", () => {
    assert.equal(api.next(0, 4, "ArrowLeft", { rtl: true }), 1);
    assert.equal(api.next(0, 4, "ArrowRight", { rtl: true }), 3);
  });

  test("焦点が箱の外（-1）から押しても、先頭から数え直す。0 枚なら動かない", () => {
    assert.equal(api.next(-1, 4, "ArrowRight"), 1);
    assert.equal(api.next(-1, 4, "Home"), 0);
    assert.equal(api.next(0, 0, "ArrowRight"), -1);
  });

  test("縦並びでは ↑↓ が「次／前」で、←→ は端の移動", () => {
    assert.equal(api.next(0, 3, "ArrowDown", { vertical: true }), 1);
    assert.equal(api.next(0, 3, "ArrowUp", { vertical: true }), 2);
    assert.equal(api.next(0, 3, "ArrowRight", { vertical: true, onlyMain: true }), -1);
  });
});

/* ---------- 3. 登録口 ---------- */
describe("trk339 登録", () => {
  test("登録した順ではなく order の順に DOM へ並ぶ", () => {
    const h = harness();
    h.api.register({ id: "late", order: 40, icon: "4" });
    h.api.register({ id: "early", order: 10, icon: "1" });
    h.api.register({ id: "mid", order: 20, icon: "2" });
    assert.deepEqual(h.box.children.map(c => c.id), ["early", "mid", "late"]);
    assert.deepEqual(Array.from(h.api.list()).map(x => x.id), ["early", "mid", "late"]);
  });

  test("同じ id は置き換え（増えない・並びも保つ）", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    h.api.register({ id: "a", order: 10, icon: "★" });
    assert.deepEqual(h.box.children.map(c => c.id), ["a", "b"]);
    assert.equal(h.box.children[0].textContent, "★");
  });

  test("外から渡したボタンは、そのまま使う（作り直さない＝中身を壊さない）", () => {
    const h = harness();
    const custom = el("BUTTON"); custom.id = "cornerAnt"; custom.textContent = "📡";
    h.api.register({ id: "cornerAnt", order: 10, el: custom });
    assert.equal(h.box.children[0], custom, "同じ要素");
  });

  test("隠す／戻す（全画面が使えない端末の ⛶）", () => {
    const h = harness();
    h.api.register({ id: "f", order: 10, icon: "⛶" });
    h.api.setHidden("f", true);
    assert.equal(h.box.children[0].hidden, true);
    assert.equal(Array.from(h.api.list())[0].hidden, true);
    h.api.setHidden("f", false);
    assert.equal(h.box.children[0].hidden, false);
    assert.equal(h.api.setHidden("nope", true), false, "知らない id は false");
  });

  test("外すと DOM からも一覧からも消える", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    assert.equal(h.api.unregister("a"), true);
    assert.deepEqual(h.box.children.map(c => c.id), ["b"]);
    assert.deepEqual(Array.from(h.api.list()).map(x => x.id), ["b"]);
    assert.equal(h.api.unregister("a"), false);
  });

  test("id の無い登録は受け付けない（壊れた登録で箱を汚さない）", () => {
    const h = harness();
    assert.equal(h.api.register({ order: 10 }), null);
    assert.equal(h.api.register(null), null);
    assert.equal(h.box.children.length, 0);
  });

  test("登録したボタンは押すと onActivate を呼ぶ・読み上げ名は訳す", () => {
    const h = harness();
    let n = 0;
    h.api.register({ id: "go", order: 10, icon: "⚙", labelKey: "headToolsLabel", onActivate: () => { n++; } });
    const b = h.box.children[0];
    assert.equal(b.type, "button");
    assert.equal(b.getAttribute("aria-label"), "見出しの道具箱");
    b.fire("click");
    assert.equal(n, 1);
  });
});

/* ---------- 4. ツールバーの入切 ---------- */
describe("trk339 ツールバー（既定はオフ＝今までどおり）", () => {
  test("既定では role を名乗らない・箱は Tab の列に入らない・ボタンは全部 0", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    assert.equal(h.api.isToolbar(), false);
    assert.equal(h.box.getAttribute("role"), null);
    assert.equal(h.box.hasAttribute("tabindex"), false);
    assert.deepEqual(h.box.children.map(c => c.tabIndex), [0, 0]);
  });

  test("入れると role/aria-label・箱が 1 つの停留所・中は 1 つだけ 0", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    h.api.toolbar(true);
    assert.equal(h.box.getAttribute("role"), "toolbar");
    assert.equal(h.box.getAttribute("aria-label"), "見出しの道具箱");
    assert.equal(h.box.getAttribute("aria-orientation"), "horizontal");
    assert.equal(h.box.getAttribute("tabindex"), "0");
    assert.equal(h.box.children.filter(c => c.tabIndex === 0).length, 1, "0 は常に 1 つ（roving tabindex）");
  });

  test("外すと role も tabindex も残らない（元の並びに戻る）", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.toolbar(true);
    h.api.toolbar(false);
    assert.equal(h.box.getAttribute("role"), null);
    assert.equal(h.box.hasAttribute("aria-label"), false);
    assert.equal(h.box.hasAttribute("tabindex"), false);
    assert.deepEqual(h.box.children.map(c => c.tabIndex), [0]);
  });

  test("隠れているボタンは 0 にしない（見えない停留所を作らない）", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2", hidden: true });
    h.api.toolbar(true);
    assert.equal(h.box.children[0].tabIndex, 0);
    assert.equal(h.box.children[1].tabIndex, -1);
  });

  test("←→ はツールバーのときだけ横取りし、端で折り返す", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    h.api.toolbar(true);
    const [a, b] = h.box.children;
    a.focus();
    h.box.fire("keydown", { key: "ArrowRight" });
    assert.equal(h.active(), b, "b へ");
    h.box.fire("keydown", { key: "ArrowRight" });
    assert.equal(h.active(), a, "端は先頭へ");
    h.box.fire("keydown", { key: "End" });
    assert.equal(h.active(), b, "End は末尾へ");
    assert.equal(a.tabIndex, -1, "0 は 1 つだけ");
  });

  test("オフのときは矢印を横取りしない（今までどおり）", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    h.box.children[0].focus();
    let prevented = false;
    h.box.fire("keydown", { key: "ArrowRight", preventDefault: () => { prevented = true; } });
    assert.equal(prevented, false);
  });

  test("Tab・Enter・Esc などは横取りしない", () => {
    const h = harness();
    h.api.register({ id: "a", order: 10, icon: "1" });
    h.api.register({ id: "b", order: 20, icon: "2" });
    h.api.toolbar(true);
    h.box.children[0].focus();
    for (const key of ["Tab", "Enter", " ", "Escape", "/"]) {
      let prevented = false;
      h.box.fire("keydown", { key, preventDefault: () => { prevented = true; } });
      assert.equal(prevented, false, key);
    }
  });

  test("設定の 1 行（#headToolbarChk）と往復する・保存もする", () => {
    const h = harness();
    h.chk.checked = true;
    h.chk.fire("change");
    assert.equal(h.settings.headToolbar, true);
    assert.equal(h.api.isToolbar(), true);
    assert.ok(h.saved >= 1, "保存する");
    h.chk.checked = false;
    h.chk.fire("change");
    assert.equal(h.settings.headToolbar, false);
    assert.equal(h.api.isToolbar(), false);
  });

  test("設定を開くたび、欄の値はいまの設定にそろう", () => {
    const h = harness({ headToolbar: true });
    for (const fn of h.events.settings || []) fn();
    assert.equal(h.chk.checked, true);
  });
});

/* ---------- 5. 配線（誰が何を登録するか） ---------- */
describe("trk339 配線", () => {
  test("index.html の箱は空（ベタ書きをやめた）・スクリプトは fx-dock より前", () => {
    assert.match(html, /<div class="headTools"><\/div>/);
    assert.doesNotMatch(html, /<div class="headTools">[\s\S]{0,200}<button/, "箱の中にボタンを書かない");
    assert.ok(html.indexOf('src="js/head-tools.js"') < html.indexOf('src="js/fx-dock.js"'), "先に読む");
    assert.ok(html.indexOf('src="js/head-tools.js"') < html.indexOf('src="js/main.js"'), "main.js より先");
  });

  test("4 つの持ち主は register を使う（prepend/append をやめた）", () => {
    assert.match(mainSrc, /headTools\.register\(\{ id: "openSettingsBtn", order: 20/);
    assert.match(mainSrc, /headTools\.register\(\{ id: "fullBtnTitle", order: 30/);
    assert.match(fxDock, /headTools\.register\(\{ id: "cornerAnt", order: 10/);
    assert.doesNotMatch(fxDock, /headTools\.prepend\(cornerAnt\)/, "前の差し込みは残さない");
    assert.match(mobileShell, /headTools\.register\(\{ id: "uiModeBtn", order: 40/);
    assert.doesNotMatch(mobileShell, /tools\.append\(modeButton\)/, "前の差し込みは残さない");
  });

  test("全画面が使えない端末では ⛶ を隠す（今までどおり）", () => {
    assert.match(mainSrc, /headTools\.setHidden\("fullBtnTitle", true\)/);
  });

  test("設定の値は core.settings.headToolbar・既定はオフ・工場出荷で戻す", () => {
    assert.match(coreSrc, /headToolbar: prefs\.headToolbar === true/);
    assert.match(coreSrc, /settings\.headToolbar = false;/);
    assert.match(html, /id="headToolbarChk"/, "設定の 1 行がある");
  });

  test("文言は 4 言語（箱の名前・欄・説明）", () => {
    for (const key of ["headToolsLabel", "headToolbarLabel", "headToolbarHint"])
      assert.equal((i18n.match(new RegExp(`\\b${key}:"`, "g")) || []).length, 4, `${key} は 4 言語`);
  });

  test("見た目は箱の焦点の輪だけ（中は既存のボタンの輪のまま）", () => {
    assert.match(css, /\.headTools\[role="toolbar"\]:focus-visible\{outline:3px solid var\(--ui-accent\)/);
  });
});
