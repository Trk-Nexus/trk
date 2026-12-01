// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗔 trk333：M2（作法の底上げ）の見張り

   もとになった相談（docs/UX-GUIDANCE-TRK331-2026-11-30.md §4 M2）：
     ・U-4 手作りの確認ダイアログ 3 系統（♻️ 全リセット・アドオンの同意・📋 プレイリスト）を
           素の <dialog> ＋ showModal() に。Esc・外側・戻るで閉じ、キーボードだけで完了できる
     ・U-5 見出しは text-wrap: balance、本文は pretty（`*` には付けない）／
           結果画面は「焦点を奪わずに」読み上げる

   ブラウザの焦点の動きそのものは、ここでは見られません（Playwright は使いません）。
   代わりに「**ブラウザに任せる形になっているか**」「**自前の閉じ方を消したか**」
   「**閉じる場所が 1 回だけ呼ばれるか**」を、ソースと小さな DOM の代役で確かめます。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const html = read("index.html");
const styleCss = read("css/style.css");
const coreSrc = read("js/core.js");
const addonsSrc = read("js/addons.js");
const librarySrc = read("js/library.js");
const shellSrc = read("js/mobile-shell.js");
const barSrc = read("js/player-bar.js");
const iosSrc = read("js/ios-pwa.js");
const gameSrc = read("js/game.js");
const i18nSrc = read("js/i18n.js");

const count = (src, needle) => src.split(needle).length - 1;
/* 1 つの関数の本体を切り出す（末尾の `\nfunction ` まで）。 */
function bodyOf(src, name) {
  const start = src.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name}() がある`);
  const next = src.indexOf("\nfunction ", start + 1);
  return src.slice(start, next < 0 ? src.length : next);
}

/* ---------- 1. 3 系統とも、素の <dialog> ＋ showModal() で開く ---------- */
describe("trk333 U-4 確認と小ダイアログは、ブラウザの <dialog> に任せる", () => {
  test("core.js の buildDialog は <dialog> を作り、showModal() で開く", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    assert.ok(body.includes('document.createElement("dialog")'), "<dialog> を作る");
    assert.ok(body.includes("dlg.showModal()"), "showModal() で開く（焦点の閉じ込め・Esc・戻しはブラウザ）");
    assert.ok(body.includes('dlg.setAttribute("aria-labelledby", "trkAskTitle")'), "読み上げ名は見出しを指す");
    assert.ok(!body.includes('setAttribute("role"'), "role=\"dialog\" は手で書かない");
    assert.ok(!body.includes('setAttribute("aria-modal"'), "aria-modal は手で書かない");
  });

  test("Esc（cancel）は「やめる」側へ 1 回だけ渡す", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    const cancel = body.indexOf('dlg.addEventListener("cancel"');
    assert.ok(cancel >= 0, "cancel を受ける");
    const line = body.slice(cancel, body.indexOf("\n", cancel));
    assert.ok(line.includes('finish("no")'), "やめる側（onNo）へ");
    assert.ok(body.includes("if (done) return;"), "閉じる処理は 1 回だけ（done の見張り）");
    assert.ok(body.includes("let done = false;"), "見張りの初期値");
  });

  test("背景クリックは closedby=\"any\"、知らないブラウザだけ自前で受ける", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    assert.ok(body.includes('"closedBy" in HTMLDialogElement.prototype'), "対応は `in` で見る（版ではなく機能で）");
    assert.ok(body.includes('dlg.setAttribute("closedby", "any")'), "対応ブラウザは宣言だけ");
    /* 自前の外側クリックは、closedby を知らないブラウザのときだけ効く（二重に閉じない） */
    const click = body.indexOf('dlg.addEventListener("click"');
    assert.ok(click >= 0, "外側クリックの受け皿がある");
    const guard = body.slice(click, body.indexOf("});", click));
    assert.ok(guard.includes('"closedBy" in HTMLDialogElement.prototype') && guard.includes("return"), "対応ブラウザでは何もしない");
  });

  test("初期の焦点は「やめる」（危ない側に置かない）", () => {
    const body = bodyOf(coreSrc, "buildDialog");
    const focus = body.indexOf("no.focus()");
    assert.ok(focus >= 0, "no に焦点を置く");
    assert.ok(body.indexOf("yes.focus()") < 0, "yes には置かない");
    /* 焦点は showModal の後に置く（開く前に置いても効かない） */
    assert.ok(body.indexOf("showModal") < focus, "開いてから焦点を置く");
  });

  test("♻️ 全リセットの確認は buildDialog を使う（自前のオーバーレイを組まない）", () => {
    const body = bodyOf(coreSrc, "askFactoryReset");
    assert.ok(body.includes("buildDialog("), "共通の確認を使う");
    assert.ok(body.includes('mark: "factory"'), "見つけやすさの印");
    assert.ok(!body.includes("createElement"), "DOM を自前で組まない");
  });

  test("アドオンの同意は buildDialog に任せ、はいを押したときだけ同意する", () => {
    assert.ok(addonsSrc.includes("window.Trk.core.buildDialog"), "共通の確認を使う");
    const body = bodyOf(addonsSrc, "askConsent");
    assert.ok(!body.includes('setAttribute("aria-modal"'), "aria-modal は手で書かない");
    /* onYes の中だけで同意（同意の記録）を行う＝「いいえ」「Esc」では同意しない */
    const yes = body.indexOf("onYes");
    assert.ok(yes >= 0, "はいの受け口がある");
    assert.ok(body.slice(yes).includes("onNo"), "いいえの受け口もある");
    assert.ok(/typeof build !== "function"[\s\S]{0,120}onNo/.test(body) || /else\s*\{[^}]*onNo/.test(body), "core が壊れていたら「いいえ」で返す（同意しない）");
  });

  test("📋 プレイリストの小ダイアログも <dialog>。1 枚だけ出し、印は残す", () => {
    const body = bodyOf(librarySrc, "plDialog");
    assert.ok(body.includes('document.createElement("dialog")'), "<dialog> を作る");
    assert.ok(body.includes("showModal()"), "showModal() で開く");
    assert.ok(body.includes('"plDialog plDialogOpen"'), "見つけやすさの印（モーダルを数える側が使う）");
    assert.ok(body.includes('document.querySelectorAll("dialog.plDialogOpen")'), "先に開いているものを閉じる（常に 1 枚）");
    assert.ok(body.includes('"aria-labelledby", "plDialogTitle"'), "読み上げ名は見出しを指す");
    /* 🗣 trk340：説明（何を聞かれているか）の箱 `info` を足した。呼び出し側の `card` は今までどおり */
    assert.match(body, /return \{ card, info, close, dialog: dlg \}/, "呼び出し側の形（card）は今までどおり・info を足した");
    assert.ok(!body.includes('setAttribute("aria-modal"'), "aria-modal は手で書かない");
  });
});

/* ---------- 2. 「窓が開いているか」を見る 5 か所が <dialog> も数える ---------- */
describe("trk333 U-4 モーダルの判定は、素の <dialog> も数える", () => {
  const SELECTOR = 'dialog[open],.plOverlay,.instOverlay,.iosInstall,[role="dialog"][aria-modal="true"]';

  test("mobile-shell.js の visibleModal() と見張り（MutationObserver）", () => {
    /* 数える所・変化を見る所の 2 か所＋コメント 1 か所に同じ文字列が出る */
    assert.ok(count(shellSrc, SELECTOR) >= 2, "数える所と、変化を見る所");
    /* ✨ trk361：数える所は `querySelector`（最初の 1 つで足りる）＋印の定数。変化を見る所は `.matches(` のまま */
    assert.ok(count(shellSrc, ".matches('" + SELECTOR + "')") === 1, "変化を見る所");
    assert.ok(shellSrc.includes(`const MODAL_SEL = '${SELECTOR}'`), "印は 1 つの定数にまとめる");
    assert.ok(/querySelectorAll\(MODAL_SEL\)/.test(bodyOf(shellSrc, "nextMatch")), "次を取るのも同じ定数");
    assert.ok(!/querySelectorAll\(MODAL_SEL\)/.test(bodyOf(shellSrc, "visibleModal")), "毎回は集めない（trk361）");
    assert.ok(bodyOf(shellSrc, "visibleModal").includes('node.closest("[hidden]")'), "隠れている親の中は数えない");
  });

  test("player-bar.js の MODAL_SELECTOR（バーの位置・重なりの判断）", () => {
    assert.ok(barSrc.includes(`const MODAL_SELECTOR = '${SELECTOR}'`), "1 つの定数にまとめる");
    assert.equal(count(barSrc, SELECTOR), 1, "文字列は 1 か所だけ（あとは定数を使う）");
    assert.ok(/MODAL_SELECTOR/.test(bodyOf(barSrc, "modalOpen")), "modalOpen() が定数を使う");
    assert.ok(/MODAL_SELECTOR/.test(bodyOf(barSrc, "isOverlayNode")), "isOverlayNode() も定数を使う");
  });

  test("ios-pwa.js の anotherDialogOpen()", () => {
    assert.ok(iosSrc.includes(SELECTOR), "iOS の案内も <dialog> を数える");
  });

  test("古い自前の窓（ようこそ・インストール案内）は、今までどおり数える", () => {
    for (const sel of [".plOverlay", ".instOverlay", ".iosInstall"]) assert.ok(SELECTOR.includes(sel), sel);
  });
});

/* ---------- 3. 見た目：背景・スクロールの伝わり・折り返し ---------- */
describe("trk333 見た目（CSS）", () => {
  test("<dialog> の背景は ::backdrop、中のスクロールは後ろへ伝えない", () => {
    assert.ok(/dialog\.trkAskDialog\.trkAskDialog/.test(styleCss) || styleCss.includes("dialog.trkAskDialog"), "確認の見た目がある");
    assert.ok(/dialog\.(trkAskDialog|plDialog)[^{]*:modal\{[^}]*overscroll-behavior:contain/.test(styleCss), ":modal に overscroll-behavior");
    assert.ok(/dialog\.(trkAskDialog|plDialog)[^{]*::backdrop\{[^}]*overscroll-behavior:contain/.test(styleCss), "::backdrop にも overscroll-behavior");
    assert.ok(/::backdrop\{[^}]*background:rgba\(3,5,12/.test(styleCss), "背景の暗さは ::backdrop が持つ（自前の膜を作らない）");
  });

  test("見出しは balance・本文は pretty（`*` には付けない）", () => {
    const balance = [...styleCss.matchAll(/:where\(([^)]*)\)\s*\{[^}]*text-wrap:\s*balance/g)].map(m => m[1]);
    assert.equal(balance.length, 1, "balance は 1 か所にまとめる");
    for (const sel of ["h1", "h2", "h3", ".trkAskTitle", ".plCardTitle"]) assert.ok(balance[0].includes(sel), `${sel} が対象`);
    const pretty = [...styleCss.matchAll(/:where\(([^)]*)\)\s*\{[^}]*text-wrap:\s*pretty/g)].map(m => m[1]);
    assert.equal(pretty.length, 1, "pretty も 1 か所");
    for (const sel of ["p", "li", ".hint"]) assert.ok(pretty[0].includes(sel), `${sel} が対象`);
    /* `*` に当てない（ガイドの禁止＝レイアウトの負担） */
    assert.ok(!/\*\s*\{[^}]*text-wrap/.test(styleCss), "* には付けない");
    for (const sel of [...balance, ...pretty]) assert.ok(!/^\*$|,\s*\*\s*,|,\s*\*$/.test(sel), "対象に * を混ぜない");
  });

  test("1 行に収める行（曲名・URL）は折り返しの対象外のまま", () => {
    assert.ok(/\.bannerTitle\{[^}]*white-space:nowrap/.test(styleCss), "バナー題名は省略記号のまま");
    const balanceSel = (styleCss.match(/:where\(([^)]*)\)\s*\{[^}]*text-wrap:\s*balance/) || [])[1] || "";
    assert.ok(!balanceSel.includes("bannerTitle"), "balance の対象に入れない（折り返すと省略記号が消える）");
  });
});

/* ---------- 4. 結果画面は「焦点を奪わずに」読み上げる ---------- */
describe("trk333 U-5 結果画面の知らせ", () => {
  test("index.html に、画面に出ない live の箱がある", () => {
    const m = html.match(/<div id="trkLive"[^>]*>/);
    assert.ok(m, "#trkLive がある");
    assert.ok(m[0].includes('role="status"'), "role=status");
    assert.ok(m[0].includes('aria-live="polite"'), "割り込みしない（polite）");
    assert.ok(m[0].includes('class="trk-sr-only"'), "画面には出さない");
    /* 押せるもの・焦点の当たるものを中に入れない（焦点は動かさない） */
    assert.ok(!/id="trkLive"[^>]*tabindex/.test(html), "焦点は当たらない");
    assert.ok(styleCss.includes(".trk-sr-only{"), "読み上げ専用の型がある");
  });

  test("core.announce は箱に文を置くだけで、焦点を動かさない", () => {
    const body = bodyOf(coreSrc, "announce");
    assert.ok(body.includes('$("trkLive")'), "live の箱に書く");
    assert.ok(!/\.focus\(/.test(body), "焦点は動かさない");
    assert.ok(body.includes("box.textContent = \"\""), "同じ文でも読み直されるように、いったん空へ");
    /* 🗣 trk345：窓口の並びに確認の窓が 3 つ増えた。**並びに寄らず**、announce が窓口にあることを見る */
    assert.match(coreSrc, /buildDialog,[^}]*\bannounce\b/, "core の窓口に出す（ほかのファイルから使える）");
  });

  test("結果画面（game.js）は、記録を残したあとに 1 文で知らせる", () => {
    assert.ok(gameSrc.includes('core.announce(tr("resultAnnounce"'), "結果の知らせを出す");
    const at = gameSrc.indexOf('core.announce(tr("resultAnnounce"');
    const emit = gameSrc.indexOf('core.emit("resultRecorded", rec)');
    assert.ok(emit > 0 && emit < at, "記録（と称号）のあとで知らせる");
    assert.ok(!/function endGame[\s\S]{0,4000}?\.focus\(/.test(gameSrc), "結果画面を出すときに焦点を奪わない");
  });

  test("知らせの文は 4 言語ぶんある", () => {
    assert.equal(count(i18nSrc, "resultAnnounce:"), 4, "ja / en / zh / ko");
    for (const m of i18nSrc.matchAll(/resultAnnounce:"([^"]*)"/g)) {
      for (const key of ["{grade}", "{score}", "{acc}"]) assert.ok(m[1].includes(key), `${key} を差し込む`);
    }
  });
});

/* ---------- 5. 閉じ方の「1 回だけ」を、DOM の代役で動かして確かめる ---------- */
describe("trk333 buildDialog の閉じ方は 1 回だけ（DOM の代役で実行）", () => {
  /* 必要な所だけを持つ、とても小さい DOM。`document` と `HTMLDialogElement` を差し替えます。 */
  function makeDom({ closedBy = false } = {}) {
    const created = [];
    class El {
      constructor(tag) {
        this.tagName = tag.toUpperCase(); this.children = []; this.dataset = {}; this.style = {};
        this.attrs = {}; this.open = false; this.textContent = ""; this.className = "";
        this.listeners = {}; this.parent = null;
      }
      setAttribute(k, v) { this.attrs[k] = String(v); }
      getAttribute(k) { return this.attrs[k]; }
      append(...nodes) { for (const n of nodes) { n.parent = this; this.children.push(n); } }
      addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
      fire(type, event = {}) { for (const fn of this.listeners[type] || []) fn({ target: this, ...event }); }
      showModal() { this.open = true; }
      close() { this.open = false; this.fire("close"); }
      remove() { this.parent = null; }
      focus() { this.focused = true; }
      querySelectorAll() { return []; }
    }
    const body = new El("body");
    const document = {
      createElement: tag => { const el = new El(tag); created.push(el); return el; },
      body,
      documentElement: body,
    };
    const HTMLDialogElement = { prototype: closedBy ? { closedBy: "none" } : {} };
    return { document, HTMLDialogElement, created, body };
  }
  function run(dom, args) {
    /* 🌏 trk337：remove() は「焦点が戻ったあと」に回すため setTimeout を使う。
       代役ではすぐ走らせる（順番だけ見たいので）。 */
    const ctx = vm.createContext({ document: dom.document, HTMLDialogElement: dom.HTMLDialogElement, requestAnimationFrame: fn => fn(), setTimeout: fn => { fn(); return 0; } });
    const src = coreSrc.slice(coreSrc.indexOf("function buildDialog("), coreSrc.indexOf("\nfunction askFactoryReset("));
    vm.runInContext(`${src}\nthis.buildDialog = buildDialog;`, ctx);
    return ctx.buildDialog(args);
  }
  const args = (calls) => ({
    mark: "factory", border: "#fff", title: "t", body: "b", hint: "h",
    yesLabel: "はい", noLabel: "やめる", yesBg: "#000", yesInk: "#fff",
    onYes: () => calls.push("yes"), onNo: () => calls.push("no"),
  });

  test("Esc（cancel）→ やめる が 1 回だけ・窓は片付く", () => {
    const dom = makeDom(); const calls = [];
    const dlg = run(dom, args(calls));
    assert.equal(dlg.open, true, "開いている");
    dlg.fire("cancel");
    dlg.fire("cancel");   /* ブラウザが続けて投げても、もう 1 回は呼ばない */
    assert.deepEqual(calls, ["no"], "やめるは 1 回だけ");
    assert.equal(dlg.open, false, "閉じた");
    assert.equal(dlg.parent, null, "DOM から外した");
  });

  test("はい → 1 回だけ。そのあとの cancel では何も起きない", () => {
    const dom = makeDom(); const calls = [];
    const dlg = run(dom, args(calls));
    /* 🗣 trk340：カードの中は「見出し・説明の箱・ボタンの列」（3 番目がボタンの列） */
    const buttons = dlg.children[0].children[2];
    const yes = buttons.children[0];
    yes.fire("click");
    dlg.fire("cancel");
    assert.deepEqual(calls, ["yes"], "はいは 1 回だけ");
  });

  test("closedby を知らないブラウザだけ、背景クリックで閉じる", () => {
    const a = makeDom({ closedBy: false }); const callsA = [];
    const dlgA = run(a, args(callsA));
    dlgA.fire("click");
    assert.deepEqual(callsA, ["no"], "知らないブラウザ：自前で閉じる");
    assert.equal(dlgA.getAttribute("closedby"), undefined, "closedby は書かない");

    const b = makeDom({ closedBy: true }); const callsB = [];
    const dlgB = run(b, args(callsB));
    assert.equal(dlgB.getAttribute("closedby"), "any", "知っているブラウザ：宣言する");
    dlgB.fire("click");
    assert.deepEqual(callsB, [], "自前の外側クリックでは閉じない（二重に閉じない）");
  });

  test("初期の焦点は「やめる」", () => {
    const dom = makeDom(); const calls = [];
    const dlg = run(dom, args(calls));
    /* 🗣 trk340：カードの中は「見出し・説明の箱・ボタンの列」（3 番目がボタンの列） */
    const no = dlg.children[0].children[2].children[1];
    assert.equal(no.focused, true, "やめるに焦点");
  });
});
