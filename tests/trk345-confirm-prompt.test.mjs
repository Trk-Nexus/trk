// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk345（M6-a）：`confirm()`／`prompt()` の置き換えの**土台**

   なぜ要るか（trk331 U-4・trk342 の計画 M6）：
     ・`confirm()` は 25 か所・`prompt()` は 8 か所あり、**見た目が OS 任せ**で暗い画面から浮く
     ・`prompt()` は入力の作法（長さ・種類・読み上げ名）をこちらで決められない
     ・どちらも Esc・焦点の扱いがブラウザ任せで、ことばの切替にも追随しない

   この版で決めたこと：
     ・**同期の形を崩さない**。呼び出し側は「返事が来たら実行する関数」を渡す（`confirmThen`）。
       `confirm()` を `await` に書き換えると**呼び出し側の流れが全部変わる**ので、置き換えは 1 画面ずつ。
     ・`Promise` で待ちたい所には `confirmDialog()`／`promptDialog()`
     ・見た目は trk340 の `buildDialog` のまま（新しい CSS は入力欄の 1 行だけ）
     ・Esc・外側クリックは「やめる」／**IME の変換中の Enter では決めない**／答えは 1 回だけ
     ・**この版ではまだどの画面も置き換えていない**（土台だけ） */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(`${ROOT}/${rel}`, "utf8");
const coreSrc = read("js/core.js");
const i18n = read("js/i18n.js");
const css = read("css/style.css");

function between(src, startMarker, endMarker) {
  const a = src.indexOf(startMarker);
  assert.ok(a >= 0, `見つかる: ${startMarker.slice(0, 40)}`);
  return src.slice(a, src.indexOf(endMarker, a));
}

/* 必要な所だけを持つ、とても小さい DOM（trk340 の代役に、入力欄と keydown を足した） */
function makeDom() {
  const created = [];
  class El {
    constructor(tag) {
      this.tagName = String(tag).toUpperCase(); this.children = []; this.dataset = {}; this.style = {};
      this.attrs = {}; this.open = false; this.textContent = ""; this.className = ""; this.id = "";
      this.listeners = {}; this.parent = null; this.value = ""; this.type = ""; this.maxLength = 0;
      this.classList = {
        add: (...cs) => { this.className = [...new Set((this.className + " " + cs.join(" ")).trim().split(/\s+/))].join(" "); },
        contains: c => this.className.split(/\s+/).includes(c),
      };
      created.push(this);
    }
    setAttribute(k, v) { this.attrs[k] = String(v); if (k === "id") this.id = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    append(...ns) { for (const n of ns) { n.parent = this; this.children.push(n); } }
    addEventListener(t, fn) { (this.listeners[t] = this.listeners[t] || []).push(fn); }
    fire(t, ev = {}) { for (const fn of this.listeners[t] || []) fn({ target: this, preventDefault() {}, ...ev }); }
    showModal() { this.open = true; }
    close() { this.open = false; }
    remove() { this.parent = null; }
    focus() { this.focused = true; }
    select() { this.selected = true; }
    querySelectorAll() { return []; }
  }
  const body = new El("body");
  const document = { createElement: tag => new El(tag), body, documentElement: body };
  return { document, body, created, El };
}

/* core.js の 3 つの関数を、そのまま動かす（buildDialog も一緒に要る） */
function run(dom, extra = {}) {
  const src = between(coreSrc, "function buildDialog(", "function askFactoryReset(") +
              between(coreSrc, "/* 2 択の確認。返事は Promise<boolean>", "function resetVideoPrefs() {");
  const trTable = { askConfirmTitle: "確認", askPromptTitle: "入力してください", askYes: "はい", askNo: "やめる", askOk: "OK" };
  const sandbox = {
    document: dom.document, HTMLDialogElement: { prototype: {} }, setTimeout: fn => { fn(); return 0; },
    Promise, String, Number, Object, tr: k => (k in trTable ? trTable[k] : k), ...extra,
  };
  vm.createContext(sandbox);
  vm.runInContext(`${src}\nthis.confirmDialog = confirmDialog; this.confirmThen = confirmThen; this.promptDialog = promptDialog;`, sandbox);
  return sandbox;
}

const tick = () => new Promise(r => setImmediate(r));

describe("trk345 confirmDialog（Promise で待つ 2 択）", () => {
  test("「はい」で true・窓は片付く・答えは 1 回だけ", async () => {
    const dom = makeDom(); const api = run(dom);
    const p = api.confirmDialog({ title: "消しますか？", body: "元に戻せません。", danger: true });
    const dlg = dom.body.children[0];
    assert.equal(dlg.open, true, "開いている");
    const buttons = dlg.children[0].children[2];       /* 見出し・説明・ボタンの列 */
    buttons.children[0].fire("click");
    buttons.children[0].fire("click");                 /* 二度押しでも 1 回だけ */
    assert.equal(await p, true);
    assert.equal(dlg.open, false);
    assert.equal(dlg.parent, null, "DOM から外した");
  });

  test("「やめる」・Esc・外側クリックは false", async () => {
    for (const how of ["cancel", "outside", "no"]) {
      const dom = makeDom(); const api = run(dom);
      const p = api.confirmDialog({ title: "t" });
      const dlg = dom.body.children[0];
      if (how === "cancel") dlg.fire("cancel");
      else if (how === "outside") dlg.fire("click", { target: dlg });
      else dlg.children[0].children[2].children[1].fire("click");
      assert.equal(await p, false, `${how} は「やめる」`);
    }
  });

  test("危ない確認は、枠と「はい」の色が赤系（見た目で危険が分かる）", () => {
    const dom = makeDom(); const api = run(dom);
    api.confirmDialog({ title: "t", danger: true });
    const dlg = dom.body.children[0];
    assert.match(dlg.style.cssText, /--trk-ask-border:#ff3d7f/, "枠は赤");
    assert.match(dlg.style.cssText, /--trk-ask-yes-bg:#ff3d7f/, "はいも赤");
  });
});

describe("trk345 confirmThen（同期のまま置き換える形）", () => {
  test("はい → accept が 1 回だけ。そのあとの Esc では何も起きない", () => {
    const dom = makeDom(); const api = run(dom);
    const calls = [];
    const dlg = api.confirmThen({ title: "t" }, () => calls.push("yes"), () => calls.push("no"));
    dlg.children[0].children[2].children[0].fire("click");
    dlg.fire("cancel");
    assert.deepEqual(calls, ["yes"]);
  });

  test("やめる → decline（省いたら何もしない）", () => {
    const dom = makeDom(); const api = run(dom);
    const calls = [];
    const dlg = api.confirmThen({ title: "t" }, () => calls.push("yes"), () => calls.push("no"));
    dlg.children[0].children[2].children[1].fire("click");
    assert.deepEqual(calls, ["no"]);

    const dom2 = makeDom(); const api2 = run(dom2); const calls2 = [];
    api2.confirmThen({ title: "t" }, () => calls2.push("yes"));
    dom2.body.children[0].fire("cancel");
    assert.deepEqual(calls2, [], "decline が無ければ何もしない（confirm() の if を抜けるのと同じ）");
  });

  test("返り値は窓そのもの（テストや呼び出し側が押せる）", () => {
    const dom = makeDom(); const api = run(dom);
    const dlg = api.confirmThen({ title: "t" }, () => {});
    assert.equal(dlg, dom.body.children[0]);
    assert.equal(dlg.tagName, "DIALOG");
  });
});

describe("trk345 promptDialog（1 行の入力）", () => {
  test("OK で打った文字・Esc と やめる で null", async () => {
    for (const [how, want] of [["ok", "新しい名前"], ["cancel", null], ["no", null]]) {
      const dom = makeDom(); const api = run(dom);
      const p = api.promptDialog({ title: "名前", initial: "前の名前" });
      const dlg = dom.body.children[0];
      const field = dlg.children[0].children[2];
      const row = dlg.children[0].children[3];
      assert.equal(field.value, "前の名前", "今までの prompt() の第 2 引数と同じ");
      assert.equal(field.focused, true, "入力欄に焦点");
      assert.equal(field.selected, true, "打ち直せるよう選択");
      if (how === "ok") { field.value = "新しい名前"; row.children[0].fire("click"); }
      else if (how === "cancel") dlg.fire("cancel");
      else row.children[1].fire("click");
      assert.equal(await p, want, how);
    }
  });

  test("Enter で決まる。ただし IME の変換中は決めない", async () => {
    const dom = makeDom(); const api = run(dom);
    const p = api.promptDialog({ title: "名前" });
    const dlg = dom.body.children[0]; const field = dlg.children[0].children[2];
    field.fire("keydown", { key: "Enter", isComposing: true });
    assert.equal(dlg.open, true, "変換中は閉じない");
    field.value = "決定";
    field.fire("keydown", { key: "Enter", isComposing: false });
    assert.equal(await p, "決定");
  });

  test("長さの上限は既定 120・指定もできる（prompt() は無制限だった）", () => {
    const dom = makeDom(); const api = run(dom);
    api.promptDialog({ title: "t" });
    assert.equal(dom.body.children[0].children[0].children[2].maxLength, 120);
    const dom2 = makeDom(); const api2 = run(dom2);
    api2.promptDialog({ title: "t", maxlength: 24 });
    assert.equal(dom2.body.children[0].children[0].children[2].maxLength, 24);
  });

  test("読み上げ：名前は見出し・説明は結ぶ・入力欄は自分の名前を持つ", () => {
    const dom = makeDom(); const api = run(dom);
    api.promptDialog({ title: "フォルダ名", body: "半角 24 文字まで", label: "フォルダ名" });
    const dlg = dom.body.children[0];
    const card = dlg.children[0];
    assert.equal(dlg.getAttribute("aria-labelledby"), "trkAskTitle");
    assert.equal(dlg.getAttribute("aria-describedby"), "trkAskInfo", "説明があれば結ぶ");
    assert.equal(card.children[0].id, "trkAskTitle");
    assert.equal(card.children[2].getAttribute("aria-label"), "フォルダ名", "入力欄の名前（見出しの二重読みを避ける）");
    assert.equal(dlg.getAttribute("role"), null, "role は書かない");
    assert.equal(dlg.getAttribute("aria-modal"), null, "aria-modal も書かない");
  });

  test("説明が無ければ結ばない（空の id を指さない）", () => {
    const dom = makeDom(); const api = run(dom);
    api.promptDialog({ title: "t" });
    assert.equal(dom.body.children[0].getAttribute("aria-describedby"), null);
  });

  test("合言葉の窓は入力欄を等幅に（打ち間違いが見える）", () => {
    const dom = makeDom(); const api = run(dom);
    api.promptDialog({ title: "合言葉", danger: true });
    assert.equal(dom.body.children[0].children[0].children[2].classList.contains("isDanger"), true);
  });
});

describe("trk345 この版では、まだどの画面も置き換えていない（土台だけ）", () => {
  /* 🗣 trk346：置き換えが進んだので、この見張りは「進み具合」を見る形に。
     ・置き換え済みの画面は、素の confirm() が **0 か所**
     ・まだの画面（trk347）は、**残っている**（黙って増減しないように数える） */
  test("confirm( は 1 画面ずつ減っている（trk346 で custom／game／library を置き換え済み）", () => {
    /* 注：行内コメントの `confirm(` を拾わないよう、コメントを落としてから数える */
    const bare = f => read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    const done = ["js/custom.js", "js/game.js", "js/library.js"].filter(f => /[^.\w]confirm\(/.test(bare(f)));
    assert.deepEqual(done, [], `置き換え済みの画面に confirm() が残っている: ${done.join(", ")}`);
    const todo = ["js/study-room.js", "js/tv-dock.js", "js/synth-mode.js", "js/addons.js"];
    const still = todo.filter(f => /[^.\w]confirm\(/.test(bare(f)));
    assert.deepEqual(still, todo, "trk347 で置き換える分は、まだ残っている（この版では触らない）");
  });

  test("文言は 4 言語そろっている", () => {
    for (const key of ["askConfirmTitle", "askPromptTitle", "askYes", "askNo", "askOk"])
      assert.equal((i18n.match(new RegExp(`\\b${key}:`, "g")) || []).length, 4, key);
  });

  test("入力欄の見た目は 1 か所（trk340 の見た目を崩さない）", () => {
    assert.match(css, /\.trkAskField\{/);
    assert.match(css, /\.trkAskField:focus-visible\{outline:3px solid var\(--ui-accent\)/);
  });
});
