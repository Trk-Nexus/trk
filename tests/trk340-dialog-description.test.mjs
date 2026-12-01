// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk340：小ダイアログが「何を聞かれているか」まで読み上げる

   きっかけ：ブラウザで実際に確認ダイアログを開くと、焦点は最初から「やめる」に当たり、
   `aria-labelledby` は見出しを指していましたが、**本文（理由）と補足はどこからも指されていませんでした**。
   guidance（`ui-components/dialog`）は「dialog は必ず名付ける」「理由を伝える文は `aria-describedby` で
   結ぶ（焦点が新しいボタンへ移ると、そのボタンの名前しか読まれない）」としているので、結びました。

   決めたこと：
     ・説明と補足は `#trkAskInfo` にまとめ、**空なら結ばない**（空の id を指すと読み上げが止まることがある）
     ・危ない側（やめる）に最初の焦点＋`autofocus`（破壊的な確認では安全な側）
     ・見た目は変えない（`display: contents`）・`role="dialog"`／`aria-modal` は書かない（素の `<dialog>`）
     ・📋 プレイリストの小ダイアログも、中身が入ったときだけ結ぶ（空の箱は指さない） */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(`${ROOT}/${rel}`, "utf8");
const coreSrc = read("js/core.js");
const librarySrc = read("js/library.js");
const css = read("css/style.css");

function bodyOf(src, name) {
  const at = src.indexOf(`function ${name}(`);
  assert.ok(at >= 0, `${name} がある`);
  return src.slice(at, src.indexOf("\nfunction ", at + 10));
}

/* ---------- 1. 確認ダイアログ（buildDialog） ---------- */
describe("trk340 確認ダイアログは、理由まで結ぶ", () => {
  test("説明と補足は 1 つの箱にまとめ、名前は 1 回だけ指す", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    assert.match(body, /infoEl\.id = "trkAskInfo"/);
    assert.match(body, /infoEl\.className = "trkAskInfo"/);
    assert.match(body, /infoEl\.append\(bodyEl, hintEl\)/, "本文と補足を同じ箱へ");
    assert.match(body, /card\.append\(titleEl, infoEl, rowBox\)/, "見出しの次に説明、その次にボタン");
    assert.match(body, /dlg\.setAttribute\("aria-describedby", "trkAskInfo"\)/);
  });

  test("空の本文・補足では結ばない（空の id を指さない）", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    assert.match(body, /if \(String\(body \|\| ""\) \|\| String\(hint \|\| ""\)\) dlg\.setAttribute\("aria-describedby"/);
  });

  test("読み上げ名は見出し・role と aria-modal は書かない（素の <dialog>）", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    assert.match(body, /dlg\.setAttribute\("aria-labelledby", "trkAskTitle"\)/);
    assert.doesNotMatch(body, /setAttribute\("role"/, "role は書かない");
    assert.doesNotMatch(body, /setAttribute\("aria-modal"/, "aria-modal は書かない");
  });

  test("危ない側（やめる）に最初の焦点。開いてから置く", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    const focusAt = body.indexOf("no.focus()");
    assert.ok(focusAt >= 0, "やめるへ焦点");
    assert.ok(body.indexOf("yes.focus()") < 0, "はいには置かない");
    assert.ok(body.indexOf("showModal") < focusAt, "開いてから焦点");
    assert.match(body, /no\.autofocus = true/, "最初の焦点の印も付ける");
  });

  test("見た目は変えない（箱は display: contents）", () => {
    assert.match(css, /\.trkAskInfo, \.plDlgInfo \{ display: contents; \}/);
    /* 見出し・本文・補足・ボタン列の見た目は前の版のまま */
    for (const rule of [".trkAskTitle{", ".trkAskBody{", ".trkAskHint{", ".trkAskRow{"])
      assert.ok(css.includes(rule), rule);
  });
});

/* ---------- 2. 実際に動かす（小さな DOM の代役） ---------- */
describe("trk340 buildDialog を動かして結び方を確かめる", () => {
  function makeDom() {
    class El {
      constructor(tag) {
        this.tagName = String(tag).toUpperCase(); this.children = []; this.dataset = {}; this.style = {};
        this.attrs = {}; this.open = false; this.textContent = ""; this.className = ""; this.id = "";
        this.listeners = {}; this.parent = null; this.autofocus = false;
      }
      setAttribute(k, v) { this.attrs[k] = String(v); }
      getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
      append(...nodes) { for (const n of nodes) { n.parent = this; this.children.push(n); } }
      addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
      showModal() { this.open = true; }
      close() { this.open = false; }
      remove() { this.parent = null; }
      focus() { this.focused = true; }
      querySelectorAll() { return []; }
    }
    const body = new El("body");
    const document = { createElement: tag => new El(tag), body, documentElement: body };
    return { document, body, HTMLDialogElement: { prototype: {} } };
  }
  function run(args) {
    const dom = makeDom();
    const ctx = vm.createContext({ document: dom.document, HTMLDialogElement: dom.HTMLDialogElement,
      setTimeout: fn => { fn(); return 0; }, requestAnimationFrame: fn => fn() });
    const src = bodyOf(coreSrc, "buildDialog");
    vm.runInContext(`${src}\nthis.buildDialog = buildDialog;`, ctx);
    return { dlg: ctx.buildDialog(args), dom };
  }
  const base = { mark: "probe", border: "#fff", title: "リセットしますか？", body: "設定が戻ります。",
    hint: "元に戻せません。", yesLabel: "はい", noLabel: "やめる", yesBg: "#000", yesInk: "#fff" };

  test("本文と補足があるときは結ぶ・中身はその 2 つ", () => {
    const { dlg } = run(base);
    assert.equal(dlg.getAttribute("aria-describedby"), "trkAskInfo");
    const card = dlg.children[0];
    assert.equal(card.children[1].id, "trkAskInfo", "見出しの次が説明の箱");
    assert.deepEqual(card.children[1].children.map(n => n.textContent), ["設定が戻ります。", "元に戻せません。"]);
  });

  test("空なら結ばない（本文も補足も無い）", () => {
    const { dlg } = run({ ...base, body: "", hint: "" });
    assert.equal(dlg.getAttribute("aria-describedby"), null);
  });

  test("片方だけでも結ぶ", () => {
    assert.equal(run({ ...base, hint: "" }).dlg.getAttribute("aria-describedby"), "trkAskInfo");
    assert.equal(run({ ...base, body: "" }).dlg.getAttribute("aria-describedby"), "trkAskInfo");
  });

  test("焦点はやめる・autofocus の印・role も aria-modal も無い", () => {
    const { dlg } = run(base);
    const row = dlg.children[0].children[2];
    const [yes, no] = row.children;
    assert.equal(no.focused, true, "やめるに焦点");
    assert.equal(no.autofocus, true, "autofocus の印");
    assert.ok(!yes.focused, "はいには置かない");
    assert.equal(dlg.getAttribute("role"), null);
    assert.equal(dlg.getAttribute("aria-modal"), null);
    assert.equal(dlg.getAttribute("aria-labelledby"), "trkAskTitle");
  });
});

/* ---------- 3. 📋 プレイリストの小ダイアログ ---------- */
describe("trk340 プレイリストの小ダイアログ", () => {
  test("説明の箱を用意し、中身が入ったときだけ結ぶ", () => {
    const body = bodyOf(librarySrc, "plDialog");
    assert.match(body, /info\.id = "plDlgInfo"/);
    assert.match(body, /card\.append\(titleEl, info\)/);
    assert.match(body, /if \(!info\.textContent\.trim\(\)\) return;/, "空なら結ばない");
    assert.match(body, /dlg\.setAttribute\("aria-describedby", info\.id\)/);
    assert.match(body, /return \{ card, info, close, dialog: dlg \}/, "呼び出し側は今までどおり card・info も使える");
    assert.match(body, /new MutationObserver/, "あとから足された中身を見る");
  });

  test("素の dialog の作法はそのまま（role/aria-modal を書かない）", () => {
    const body = bodyOf(librarySrc, "plDialog");
    assert.match(body, /setAttribute\("aria-labelledby", "plDialogTitle"\)/);
    assert.doesNotMatch(body, /setAttribute\("role"/);
    assert.doesNotMatch(body, /setAttribute\("aria-modal"/);
    assert.match(body, /showModal\(\)/);
  });
});
