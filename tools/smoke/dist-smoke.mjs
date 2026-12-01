#!/usr/bin/env node
/* 配布物（全部入り／軽量）が、そのまま配って動くかをブラウザで見る（trk351）。
 *
 * 見るのは「その版で足した物が、配る ZIP に入っているか」まで。
 * ソース（/home/user/trk）ではなく **ZIP を展開した先** を配信して開くこと。
 *
 *   cd /home/user/trk && npm run pack:full -- --name=... && npm run pack:slim -- --name=...
 *   unzip -q dist/trk-standalone-full-2026-12-01g.zip -d /tmp/g/full   （slim も同様）
 *   python3 -m http.server 8781 --bind 0.0.0.0 --directory /tmp/g
 *   cp tools/smoke/dist-smoke.mjs /tmp/browser/dist.mjs
 *   cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \
 *     SMOKE_DIST_BASE=http://127.0.0.1:8781 BUILD=trk352 VARIANT_DATE=2026-12-01g \
 *     timeout 300 node dist.mjs
 *   SMOKE_ALLOW_OLDER=1 を付けると、ZIP が前の版のままでも通します（文書だけの回）。
 *
 * 環境変数：SMOKE_BASE（配信の根）・BUILD（期待する trk-build）・VARIANT_DATE（ZIP 名の日付＋版）
 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const exe = await chromium.executablePath();
const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:8781";
const BUILD = process.env.BUILD || "trk350";
const DATE = process.env.VARIANT_DATE || "2026-12-01g";
const CACHE = process.env.CACHE_NAME || `trk-v2026.12.01-${BUILD}`;
/* SMOKE_ALLOW_OLDER=1：文書だけの回で、ZIP が前の版のままなのを許す（表示は必ず出す） */
const ALLOW_OLDER = process.env.SMOKE_ALLOW_OLDER === "1";
const variants = [
  ["full", `${BASE}/full/trk-standalone-full-${DATE}/index.html`],
  ["slim", `${BASE}/slim/trk-standalone-slim-${DATE}/index.html`],
];

let ng = 0;
const ok = (n, p, e = "") => { if (!p) ng++; console.log(`${p ? "OK" : "NG"} ${n}${e ? "  " + e : ""}`); };
const wait = ms => new Promise(r => setTimeout(r, ms));

for (const [name, url] of variants) {
  const browser = await puppeteer.launch({
    executablePath: exe,
    args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"],
    headless: true,
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify({ welcomeSeen: true, language: "ja" }));
  });
  const errs = [];
  const failed = [];
  page.on("pageerror", e => errs.push(String(e.message).slice(0, 120)));
  page.on("requestfailed", r => failed.push(`${r.url().slice(-40)} ${r.failure()?.errorText || ""}`.slice(0, 120)));

  await page.goto(url, { waitUntil: "load" });
  await wait(2600);

  /* ① その版の印（trk-build）と、アプリが立ち上がっていること */
  const boot = await page.evaluate(() => ({
    build: document.querySelector('meta[name="trk-build"]')?.content,
    app: !!window.Trk?.core,
    lib: !!window.Trk?.library,
    dots: document.querySelectorAll(".favDots").length,
    songs: document.querySelectorAll(".libRow").length,
  }));
  /* 📌 trk353：ZIP は「版を名乗る物（sw.js・index.html・js/・css/）が変わった回」に作ります。
     文書だけの回（例：trk352）は**前の版のまま**が正しいので、`BUILD` を緩められます（緩めたことは必ず表示）。 */
  const buildOk = boot.build === BUILD || (ALLOW_OLDER && typeof boot.build === "string" && boot.build < BUILD);
  ok(`${name}: 起動とビルド印（${BUILD}${ALLOW_OLDER && boot.build !== BUILD ? `／前の版 ${boot.build} も可` : ""}）`,
    boot.app === true && buildOk, JSON.stringify(boot));

  /* ② ⭐ のメニューが、配った物でも「出て」「外側を押すと即座に消える」（trk350 が ZIP に入っているか）
     ⚠ DOM に .favDots は 10 個ほど居るが、画面に出ているのは曲の行の 1 つだけ。
       出ていない物を page.click() すると「Node is not clickable」で落ちるので、DOM の click() を使う。 */
  const menu = await page.evaluate(async () => {
    const btn = document.querySelector(".favDots, [aria-haspopup='menu']");
    if (!btn) return { found: false };
    btn.click();
    await new Promise(r => setTimeout(r, 260));
    const el = document.querySelector(".favMenu[data-trk-menu]");
    const opened = el ? { shown: el.offsetHeight > 0, opacity: Number(getComputedStyle(el).opacity) } : null;
    /* 外側を押すと**遷移を待たずに**消える（押した先の操作を邪魔しない） */
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    await new Promise(r => setTimeout(r, 60));
    return { found: true, opened, goneAtOnce: !document.querySelector(".favMenu[data-trk-menu]") };
  });
  ok(`${name}: ⭐ のメニューが開き、外側を押すと即座に消える（trk350 が入っている）`,
    menu.found === true && menu.opened?.shown === true && menu.goneAtOnce === true, JSON.stringify(menu));

  /* ③ ピンチの列（trk349）が、プレイリストのタブでだけ出る（素の配布でも同じ） */
  const tabs = await page.evaluate(() => {
    const out = { plTabs: 0, visibleMove: 0 };
    for (const t of document.querySelectorAll(".libTab")) {
      if (!/^pl:/.test(t.dataset.tab || "")) continue;
      out.plTabs++;
    }
    out.visibleMove = document.querySelectorAll(".libMove").length;
    return out;
  });
  ok(`${name}: プレイリスト以外では ↑／↓ を出さない`, tabs.plTabs === 0 && tabs.visibleMove === 0, JSON.stringify(tabs));

  /* ④ ことばを切り替えても壊れない（配布物は 4 言語を同梱している） */
  const beforeLang = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    label: document.querySelector(".favDots")?.getAttribute("aria-label") || "",
  }));
  await page.select("#language", "en");
  await wait(500);
  const afterLang = await page.evaluate(() => ({
    lang: document.documentElement.lang,
    label: document.querySelector(".favDots")?.getAttribute("aria-label") || "",
  }));
  await page.select("#language", "ja");
  ok(`${name}: ことばを変えるとその場で切り替わる`,
    afterLang.lang === "en" && afterLang.label !== beforeLang.label,
    JSON.stringify({ before: beforeLang, after: afterLang }));

  /* ⑤ 軽量版は 3D のモデルを配らず**入手先のリンク**を出す（全部入りは同梱モデルのボタン）。
     ⚠ `window.THREE` では見分けられない（three は 3D を使うまで遅延で読むので、どちらも false）。
       MMD の欄（#mmdPresetRow）が、起動時の findPresets() で版どおりに埋まっているかを見る。 */
  const mmd = await page.evaluate(() => {
    const row = document.getElementById("mmdPresetRow");
    return {
      row: !!row,
      hidden: row ? row.hidden : null,
      buttons: row ? [...row.querySelectorAll("button")].length : 0,
      links: row ? [...row.querySelectorAll("a")].map(a => a.textContent.slice(0, 24)) : [],
      three: !!window.THREE,
    };
  });
  ok(`${name}: MMD の欄が版どおり（${name === "full" ? "同梱モデルのボタン" : "入手先のリンク・ボタンは出さない"}）`,
    mmd.row === true && mmd.hidden === false &&
      (name === "full" ? mmd.buttons === 1 && mmd.links.length === 0 : mmd.buttons === 0 && mmd.links.length === 1),
    JSON.stringify(mmd));

  ok(`${name}: ページのエラーは 0`, errs.length === 0, errs.join("|"));
  ok(`${name}: 失敗した取得は 0`, failed.length === 0, failed.slice(0, 3).join("|"));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

console.log(`\n${ng} NG`);
process.exit(ng ? 1 : 0);
