// SPDX-License-Identifier: GPL-3.0-or-later
/* 🩷 trk354（②）：軽量版の「3D が無い」案内が、**読み上げでも手順として分かる**かを本物のブラウザで見る。

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md。
     cp tools/smoke/lightweight-guide-smoke.mjs /tmp/browser/lg.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib SMOKE_DIST_BASE=http://127.0.0.1:8781 BUILD=trk354 VARIANT_DATE=2026-12-01g node lg.mjs
   ソース（軽量）で見るときは SMOKE_VARIANT=slim SMOKE_BASE=http://127.0.0.1:8770（index.html 直下）。
   runner（run-all.mjs）からは、どちらの環境変数も自動で渡ります。

   見るのは 8 つ（軽量版 6・全部入り 2）：
     ① 案内は**リスト**（ol/li・3 項目）で、`<br>` の羅列ではない
     ② 1 項目目が「**この版では動きません**」（モデルを入手しても、この版では動かない）
     ③ 入手先リンクに `title` と `aria-describedby`（焦点が当たると手順まで読む）
     ④ リンクは Tab で届き、**押す前に**読み上げの説明が付いている（role/名前つき）
     ⑤ ページのエラー 0
     ⑥ 全部入りでは、この案内は**出ない**（同梱モデルのボタンだけ）
     ⑦ 段との付き合い方：軽量版は**スタンダードで出て簡素な段では隠れる**／全部入りは今までどおり（trk355）
   期待は 8 OK / 0 NG。
*/
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

/* 🔎 trk354：**run-all.mjs から流せるようにする**（runner は SMOKE_BASE をソース側に、
   SMOKE_DIST_BASE を配布 ZIP 側に渡す。以前はここが SMOKE_BASE だけを見ていて、runner から流すと
   ソース（軽量版ではない）を開いて 3 NG・さらに 404 で落ちた）。 */
const SRC = process.env.SMOKE_BASE || "http://127.0.0.1:8770";
const DIST = process.env.SMOKE_DIST_BASE || "http://127.0.0.1:8781";
const DATE = process.env.VARIANT_DATE || "2026-12-01g";
const V = process.env.SMOKE_VARIANT || "dist";
const distIfExists = rel => {
  /* 展開先が無いときは、runner でも落ちないよう分かりやすく止める */
  if (process.env.SMOKE_SKIP_MISSING === "1") return null;
  return `${DIST}${rel}`;
};
const URLS = V === "slim" || V === "full"
  ? { [V]: `${SRC}/index.html` }
  : {
      slim: distIfExists(`/slim/trk-standalone-slim-${DATE}/index.html`),
      full: distIfExists(`/full/trk-standalone-full-${DATE}/index.html`),
    };

const exe = await chromium.executablePath();
let ng = 0;
const ok = (name, pass, extra = "") => { if (!pass) ng++; console.log(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function open(url) {
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify({ welcomeSeen: true, language: "ja" }));
  });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(url, { waitUntil: "load" });
  await wait(3000);
  return { browser, page, errors };
}

for (const [name, url] of Object.entries(URLS)) {
  if (!url) { console.log(`SKIP ${name}（配布 ZIP の展開先がありません）`); continue; }
  const { browser, page, errors } = await open(url);
  const state = await page.evaluate(() => {
    const row = document.getElementById("mmdPresetRow");
    const hint = document.getElementById("mmdPresetHint");
    const list = hint && hint.querySelector("ol.mmdGuideList");
    const link = row && row.querySelector("a");
    const btn = row && row.querySelector("button");
    return {
      rowHidden: row ? row.hidden : null,
      hintHidden: hint ? hint.hidden : null,
      listTag: list ? list.tagName : null,
      items: list ? [...list.querySelectorAll("li")].map(li => li.textContent.trim().slice(0, 40)) : [],
      hasBr: hint ? !!hint.querySelector("br") : false,
      linkText: link ? link.textContent.trim().slice(0, 40) : null,
      linkTitle: link ? link.getAttribute("title") : null,
      linkDescribedBy: link ? link.getAttribute("aria-describedby") : null,
      linkHref: link ? link.getAttribute("href") : null,
      linkTarget: link ? link.getAttribute("target") : null,
      btnText: btn ? btn.textContent.trim().slice(0, 40) : null,
      three: !!window.THREE,
    };
  });

  /* ソース（SMOKE_VARIANT=slim|full）は**そのままの木**なので、3D の部品は入ったままです。
     その場合この案内は出ないのが正しいので、落とさずに理由を出して飛ばします（配布 ZIP では必須）。 */
  if (name === "slim" && !state.listTag && V !== "dist") {
    console.log(`SKIP ${name}：ソースの木は「3D の部品あり」なので、この案内は出ません（配布 ZIP で見てください）`);
    await browser.close();
    continue;
  }

  if (name === "slim") {
    ok("① 案内はリスト（ol/li・3 項目）で、<br> の羅列ではない",
      state.listTag === "OL" && state.items.length === 3 && state.hasBr === false,
      JSON.stringify({ tag: state.listTag, items: state.items.length, br: state.hasBr }));
    ok("② 1 項目目が「この版では動きません」（入手しても動かないと先に言う）",
      /この版には3Dの部品/.test(state.items[0] || ""), JSON.stringify(state.items[0] || ""));
    ok("③ リンクに title と aria-describedby（手順へ結ぶ）・別タブ・外部",
      state.linkTitle === "外部サイト（別のタブで開きます）" && state.linkDescribedBy === "mmdGuideSteps" &&
        /^https:\/\//.test(state.linkHref || "") && state.linkTarget === "_blank",
      JSON.stringify({ t: state.linkTitle, d: state.linkDescribedBy, target: state.linkTarget }));
    /* ④ リンクに焦点が当たる（Tab の列に入る）＝押す前に説明が付いている */
    const focus = await page.evaluate(async () => {
      /* ⚠ 案内は <details id="mmdPanel"> の中。**閉じている間は焦点を当てられない**（実測：link.focus() が効かず body が残る）。
         人が見るときも、欄を開いてからリンクを押すので、開いてから確かめる。 */
      /* 人が見るときの順に開く：⚙（設定）→ 入れ子の <details> を順に開く */
      try { window.Trk.core.openSettings(); } catch (_) {}
      const link = document.getElementById("mmdPresetRow").querySelector("a");
      if (!link) return { shown: false, focused: false, stepsLen: 0, name: "", missing: true };
      for (let el = link; el; el = el.parentElement) { if (el.tagName === "DETAILS") el.open = true; }
      await new Promise(r => setTimeout(r, 150));
      const shown = !!(link.offsetParent || link.getClientRects().length);
      link.focus();
      const a = document.activeElement;
      const desc = a.getAttribute("aria-describedby");
      const steps = desc ? document.getElementById(desc) : null;
      return { shown, focused: a === link, stepsLen: steps ? steps.querySelectorAll("li").length : 0, name: a.textContent.trim().slice(0, 24) };
    });
    ok("④ リンクに焦点が当たり、そのとき手順（3 項目）が結ばれている",
      focus.shown === true && focus.focused === true && focus.stepsLen === 3, JSON.stringify(focus));
    /* ⑦ 段との付き合い方（trk355）：軽量版は**スタンダードで出て、いちばん簡素な段では隠れる**。
       ここを間違えると「理由の案内に届かない」か「死んだ 3D の設定が全部出る」のどちらかになる。 */
    const levels = await page.evaluate(async () => {
      const out = {};
      const panel = document.getElementById("mmdPanel");
      for (const lv of ["simple", "standard", "pro"]) {
        const btn = [...document.querySelectorAll("[data-set-level-btn]")].find(b => b.dataset.setLevelBtn === lv);
        if (btn) btn.click();
        await new Promise(r => setTimeout(r, 350));
        out[lv] = getComputedStyle(panel).display;
      }
      return out;
    });
    ok("⑦ 軽量版：スタンダードで出て、いちばん簡素な段では隠れる（段 2 に下げてある）",
      levels.standard === "block" && levels.pro === "block" && levels.simple === "none",
      JSON.stringify(levels));
  } else {
    ok("⑥ 全部入りでは、この案内は出ない（同梱モデルのボタンだけ）",
      state.listTag === null && state.btnText !== null && (state.linkText === null),
      JSON.stringify({ list: state.listTag, btn: state.btnText, link: state.linkText }));
    /* ⑦ 全部入りは今までどおり（スタンダードでは隠れ、プロで出る）＝軽量版の都合で段を動かしていない */
    const levelsFull = await page.evaluate(async () => {
      const out = {};
      const panel = document.getElementById("mmdPanel");
      try { window.Trk.core.openSettings(); } catch (_) {}
      await new Promise(r => setTimeout(r, 300));
      for (const lv of ["simple", "standard", "pro"]) {
        const btn = [...document.querySelectorAll("[data-set-level-btn]")].find(b => b.dataset.setLevelBtn === lv);
        if (btn) btn.click();
        await new Promise(r => setTimeout(r, 350));
        out[lv] = getComputedStyle(panel).display;
      }
      return out;
    });
    ok("⑦ 全部入り：段は今までどおり（スタンダードで隠れ、プロで出る）",
      levelsFull.standard === "none" && levelsFull.simple === "none" && levelsFull.pro === "block",
      JSON.stringify(levelsFull));
  }
  ok(`⑤ ${name}: ページのエラー 0`, errors.length === 0, errors.join(" | "));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

console.log(`\n${ng} NG`);
process.exit(ng ? 1 : 0);
