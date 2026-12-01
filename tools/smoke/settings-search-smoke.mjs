// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔍 trk338：設定の「さがす」を 1 本に統合したのを、本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md。
     cp tools/smoke/settings-search-smoke.mjs /tmp/browser/settings-search.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node settings-search.mjs

   見るのは 9 つ：
     ① 欄は `<search>` の中で 1 つだけ・`role="search"` は無い・見出しと結ばれている
     ② 打つと欄が絞られ、当たった欄は開いて、**中の行まで**絞られる・✕ と件数が出る
     ③ 0 件のときは「見つかりません」が出て、欄は全部隠れる
     ④ 空に戻すと、行まで含めて元どおり（元から閉じていた欄は閉じたまま）
     ⑤ Esc で解除し、✕ で欄へ焦点が戻る
     ⑥ `/` で欄へ飛ぶ／段（シンプル）で隠れている欄も、絞っているあいだは出る
     ⑦ ことばを変えると、その場で新しい言葉で引き直す（4 言語）
     ⑧ 設定を閉じて開き直すと、絞り込みは残っていない
     ⑨ 320px 幅ではみ出さない・欄は画面の中
   期待は 9 つとも OK で errors 0。スクリーンショットは /home/user/smoke-settings-search.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const URL = process.env.SMOKE_URL || "http://127.0.0.1:8770/index.html";
const exe = await chromium.executablePath();
const log = [];
let ng = 0;
const ok = (name, pass, extra = "") => { if (!pass) ng++; log.push(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`); };

async function open(prefs, viewport = { width: 1280, height: 900 }) {
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(p => localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify(p)), prefs);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(URL, { waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  return { browser, page, errors };
}

/* 設定を開いて、絞り込みの欄に打つ（本物の入力として） */
async function type(page, text) {
  await page.click("#settingsSearch");
  await page.evaluate(() => { const b = document.getElementById("settingsSearch"); b.value = ""; });
  await page.type("#settingsSearch", text, { delay: 8 });
  await new Promise(r => setTimeout(r, 260));
}

const state = page => page.evaluate(() => {
  const pane = document.getElementById("settingsScreen");
  const panels = [...pane.querySelectorAll("details.panel")];
  const visible = el => !el.hidden && !el.closest("[data-level-hidden]") && getComputedStyle(el).display !== "none";
  const rows = el => [...el.children].filter(c => c.tagName !== "SUMMARY");
  return {
    visiblePanels: panels.filter(el => !el.hidden).map(el => el.id || "(no id)").slice(0, 8),
    visibleCount: panels.filter(el => !el.hidden).length,
    openPanels: panels.filter(el => !el.hidden && el.open).length,
    hiddenRows: panels.reduce((n, el) => n + rows(el).filter(r => r.hidden).length, 0),
    count: document.getElementById("setFindCount").textContent,
    countHidden: document.getElementById("setFindCount").hidden,
    nothingHidden: document.getElementById("setFindNothing").hidden,
    clearHidden: document.getElementById("setFindClear").hidden,
    value: document.getElementById("settingsSearch").value,
    visible: visible(document.getElementById("setFind")),
  };
});

const isObscured = (page, el) => page.evaluate(sel => {
  const a = document.activeElement;
  return a && a.id === sel;
}, el);

/* ---------- ①〜⑤：ふつうの大きさで ---------- */
{
  const { browser, page, errors } = await open({ welcomeSeen: true, language: "ja" });
  await page.click("#openSettingsBtn");
  await new Promise(r => setTimeout(r, 500));

  /* ① 置き場所 */
  const place = await page.evaluate(() => {
    const pane = document.getElementById("settingsScreen");
    const s = document.getElementById("setFind");
    const searches = [...pane.querySelectorAll("search")];
    /* 設定の画面には、スキン・書体などの「その場の絞り込み」も入っています（別の用途）。
       ここで数えるのは **設定そのものを探す欄** だけ。 */
    const typed = [...pane.querySelectorAll('input[type="search"]')].filter(i => /さがす|find/i.test(i.getAttribute("aria-label") || "") || i.parentElement.closest("search") === s);
    const box = document.getElementById("settingsSearch");
    const label = document.getElementById("setFindLabel");
    return {
      searches: searches.length,
      settingsInputs: typed.length,
      inSearch: s.contains(box),
      role: s.getAttribute("role"),
      labelledby: s.getAttribute("aria-labelledby"),
      labelText: label.textContent.trim(),
      labelVisible: label.getBoundingClientRect().width > 0,
      builtInRole: s.matches(":defined") ? s.tagName.toLowerCase() === "search" : false,
      placeholder: box.getAttribute("placeholder"),
      aria: box.getAttribute("aria-label"),
    };
  });
  ok("① 設定の検索は `<search>` 1 つ・欄も 1 つ", place.searches === 1 && place.settingsInputs === 1 && place.inSearch, JSON.stringify(place));
  ok("① `role=\"search\"` は書かず、可視の見出しと結ぶ", place.role === null && place.labelledby === "setFindLabel" && place.labelVisible && place.labelText.length > 0, `${place.role} / ${place.labelText}`);
  ok("① 欄の説明と読み上げ名がある", !!place.placeholder && !!place.aria, `${place.placeholder} / ${place.aria}`);

  const all = await state(page);
  ok("① 何も打っていないときは全部出ている", all.visibleCount > 5 && all.clearHidden && all.countHidden, JSON.stringify({ n: all.visibleCount }));

  /* ② 絞る */
  await type(page, "音量");
  const narrowed = await state(page);
  ok("② 打つと欄が絞られる（当たった欄だけ・開いて出る）", narrowed.visibleCount > 0 && narrowed.visibleCount < all.visibleCount && narrowed.openPanels >= 1, JSON.stringify({ before: all.visibleCount, after: narrowed.visibleCount, open: narrowed.openPanels }));
  ok("② 中の行まで絞る（隠れた行がある）", narrowed.hiddenRows > 0, `hiddenRows=${narrowed.hiddenRows}`);
  ok("② ✕ と件数が出る", !narrowed.clearHidden && !narrowed.countHidden && /\d/.test(narrowed.count), narrowed.count);

  /* ③ 0 件 */
  await type(page, "zzzqqq");
  const none = await state(page);
  ok("③ 0 件なら「見つかりません」を出して欄は隠す", none.nothingHidden === false && none.visibleCount === 0, JSON.stringify({ nothing: none.nothingHidden, panels: none.visibleCount }));

  /* ④ 戻す */
  await type(page, "音量");
  await page.evaluate(() => { const b = document.getElementById("settingsSearch"); b.value = ""; b.dispatchEvent(new Event("input", { bubbles: true })); });
  await new Promise(r => setTimeout(r, 260));
  const back = await state(page);
  ok("④ 空に戻すと、行まで含めて元どおり", back.visibleCount === all.visibleCount && back.hiddenRows === all.hiddenRows && back.nothingHidden, JSON.stringify({ panels: back.visibleCount, rows: back.hiddenRows, was: all.hiddenRows }));

  /* ⑤ Esc と ✕ */
  await type(page, "音量");
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 260));
  const esc = await state(page);
  ok("⑤ Esc で解除（欄も空・パネルも戻る）", esc.value === "" && esc.visibleCount === all.visibleCount, JSON.stringify({ v: esc.value, n: esc.visibleCount }));

  await type(page, "音量");
  await page.click("#setFindClear");
  await new Promise(r => setTimeout(r, 260));
  const cleared = await state(page);
  ok("⑤ ✕ で解除して、欄へ焦点が戻る", cleared.value === "" && cleared.visibleCount === all.visibleCount && await isObscured(page, "settingsSearch"));

  await page.screenshot({ path: "/home/user/smoke-settings-search.png" });
  ok("①〜⑤ ページのエラーなし", errors.length === 0, errors.join(" | "));
  await browser.close();
}

/* ---------- ⑥：`/` と段（シンプル） ---------- */
{
  const { browser, page, errors } = await open({ welcomeSeen: true, language: "ja", setLevel: "simple" });
  await page.click("#openSettingsBtn");
  await new Promise(r => setTimeout(r, 500));
  const beforeTier = await page.evaluate(() => document.querySelectorAll("#settingsScreen details.panel[data-level-hidden]").length);
  /* 焦点はどこにも無い状態から（開くボタンに残っていると、`/` は横取りしない決まり） */
  await page.evaluate(() => { document.activeElement && document.activeElement.blur && document.activeElement.blur(); });
  /* ⚠ `press("/")` は Puppeteer では `code: "NumpadDivide"`（メディアのキー）として届きます。
     本物の `/` を押すには `"Slash"` を指定します。 */
  await page.keyboard.press("Slash");
  await new Promise(r => setTimeout(r, 250));
  const focused = await isObscured(page, "settingsSearch");
  await page.type("#settingsSearch", "保存", { delay: 8 });
  await new Promise(r => setTimeout(r, 300));
  const tier = await page.evaluate(() => {
    const pane = document.getElementById("settingsScreen");
    return {
      levelHidden: pane.querySelectorAll("details.panel[data-level-hidden]").length,
      visiblePanels: [...pane.querySelectorAll("details.panel")].filter(el => !el.hidden).length,
      dataset: pane.dataset.setLevel,
    };
  });
  ok("⑥ `/` で欄へ飛ぶ（シンプル段でも）", focused, JSON.stringify({ beforeTier }));
  ok("⑥ 絞っているあいだは段を無視して出す", tier.levelHidden === 0 && tier.visiblePanels > 0 && tier.dataset === "master", JSON.stringify(tier));
  ok("⑥ ページのエラーなし", errors.length === 0, errors.join(" | "));
  await browser.close();
}

/* ---------- ⑦⑧⑨：ことば・開き直し・320px ---------- */
{
  const { browser, page, errors } = await open({ welcomeSeen: true, language: "ja" });
  await page.click("#openSettingsBtn");
  await new Promise(r => setTimeout(r, 500));

  await type(page, "音量");
  const ja = await state(page);
  /* ことばを English に（設定の上の欄から） */
  await page.select("#language", "en");
  await new Promise(r => setTimeout(r, 400));
  const en = await page.evaluate(() => ({
    label: document.getElementById("setFindLabel").textContent.trim(),
    placeholder: document.getElementById("settingsSearch").getAttribute("placeholder"),
    nothing: document.getElementById("setFindNothing").textContent.trim(),
    count: document.getElementById("setFindCount").textContent,
    terms: document.getElementById("settingsSearch").value,
  }));
  ok("⑦ ことばを変えると、その場で新しい言葉で引き直す", ja.value === "音量" && en.terms === "音量" && en.label.length > 0 && en.placeholder.length > 0 && en.count !== ja.count, JSON.stringify({ ja: ja.count, en: en.count, label: en.label }));

  /* ⑧ 閉じて開き直す */
  await page.click("#closeSettingsBtn");
  await new Promise(r => setTimeout(r, 400));
  await page.click("#openSettingsBtn");
  await new Promise(r => setTimeout(r, 500));
  const reopened = await state(page);
  ok("⑧ 開き直すと絞り込みは残っていない", reopened.value === "" && reopened.visibleCount > 5 && reopened.nothingHidden, JSON.stringify({ v: reopened.value, n: reopened.visibleCount }));

  /* ⑨ 320px */
  await page.setViewport({ width: 320, height: 720 });
  await new Promise(r => setTimeout(r, 400));
  const narrow = await page.evaluate(() => {
    const s = document.getElementById("setFind");
    const r = s.getBoundingClientRect();
    const box = document.getElementById("settingsSearch").getBoundingClientRect();
    return {
      left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width),
      boxWidth: Math.round(box.width), docWidth: document.documentElement.clientWidth,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    };
  });
  ok("⑨ 320px でも欄は画面の中・はみ出さない", narrow.left >= 0 && narrow.right <= narrow.docWidth && !narrow.overflow && narrow.boxWidth > 120, JSON.stringify(narrow));
  ok("⑦〜⑨ ページのエラーなし", errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: "/home/user/smoke-settings-search-320.png" });
  await browser.close();
}

console.log(log.join("\n"));
console.log(`\n${log.filter(l => l.startsWith("OK")).length} OK / ${ng} NG`);
process.exit(ng ? 1 : 0);
