// SPDX-License-Identifier: GPL-3.0-or-later
/* 🌏 trk344：並び順・日付・数字が「アプリで選んだことば」に追随するかを、本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §19。
     cp tools/smoke/locale-intl-smoke.mjs /tmp/browser/locale-intl.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node locale-intl.mjs

   見るのは 5 つ：
     ① `core.localeOf()` が `<html lang>` を返す（OS のことばではない）
     ② ことばを en にすると、`core.cmpText` の並びが en の作法になる（ja と結果が変わる組で見る）
     ③ ことばを en にすると、`core.fmtNumber` の桁区切りと `core.fmtDate` の日付も en になる
     ④ `Intl` の Collator は**作り直さない**（同じものを返す）
     ⑤ どの画面でもエラー 0
   期待は 5 つとも OK。スクリーンショットは /home/user/smoke-locale-intl.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:8770";
const exe = await chromium.executablePath();
let ng = 0;
const ok = (name, pass, extra = "") => {
  if (!pass) ng++;
  console.log(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`);
};

const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.evaluateOnNewDocument(() => {
  const K = "shadow_taiko_preferences_v2";
  if (!localStorage.getItem(K)) localStorage.setItem(K, JSON.stringify({ welcomeSeen: true, language: "ja" }));
});
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 2800));

/* 日本語のときの基準を取る（並びが「ことばで変わる」ことを、同じ組で比べる） */
const ja = await page.evaluate(() => {
  /* ⚠ 並びが ことばで変わる組：漢字 3 つ。実測で ja=王李张 / en=张李王 / zh-CN=李王张 と分かれます
     （ローマ字や「あ」は、どの ことばでも同じ順になりました）。数字の組（曲2・曲10）は別に見ます。 */
  const K = ["张", "李", "王"];
  const N = ["曲2", "曲10"];
  const c = window.Trk.core;
  return {
    locale: c.localeOf(),
    lang: document.documentElement.lang,
    sorted: K.slice().sort((a, b) => c.cmpText(a, b)),
    numeric: N.slice().sort((a, b) => c.cmpText(a, b)),
    number: c.fmtNumber(1234567),
    date: c.fmtDate(Date.UTC(2026, 11, 1, 3, 4)),
    sameCollator: c.collator() === c.collator(),
  };
});
ok("① localeOf は <html lang> を返す", ja.locale === ja.lang && ja.locale === "ja", JSON.stringify({ locale: ja.locale, lang: ja.lang }));

/* ことばを英語に切り替える（設定の欄＝ようこそと同じ select） */
const changed = await page.evaluate(() => {
  const sel = document.querySelector("#language");
  if (!sel) return { err: "no #language" };
  sel.value = "en";
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
});
await new Promise(r => setTimeout(r, 900));

const en = await page.evaluate(() => {
  /* ⚠ 並びが ことばで変わる組：漢字 3 つ。実測で ja=王李张 / en=张李王 / zh-CN=李王张 と分かれます
     （ローマ字や「あ」は、どの ことばでも同じ順になりました）。数字の組（曲2・曲10）は別に見ます。 */
  const K = ["张", "李", "王"];
  const N = ["曲2", "曲10"];
  const c = window.Trk.core;
  return {
    locale: c.localeOf(),
    lang: document.documentElement.lang,
    sorted: K.slice().sort((a, b) => c.cmpText(a, b)),
    numeric: N.slice().sort((a, b) => c.cmpText(a, b)),
    number: c.fmtNumber(1234567),
    date: c.fmtDate(Date.UTC(2026, 11, 1, 3, 4)),
    sameCollator: c.collator() === c.collator(),
    /* 画面の言葉も切り替わっていること（追随している証拠） */
    title: document.querySelector("#scorelb, [data-i18n='score']")?.textContent || "",
  };
});

ok("① ことばを変えると localeOf も変わる", changed.ok === true && en.locale === "en" && en.lang === "en",
  JSON.stringify({ changed, locale: en.locale, lang: en.lang }));
ok("② 並びが ことばで変わる（ja と en で結果が違う組がある）",
  JSON.stringify(ja.sorted) !== JSON.stringify(en.sorted),
  JSON.stringify({ ja: ja.sorted, en: en.sorted }));
ok("② どちらの並びも「曲2 < 曲10」（数字は数として見る）",
  ja.numeric.join(",") === "曲2,曲10" && en.numeric.join(",") === "曲2,曲10",
  JSON.stringify({ ja: ja.numeric, en: en.numeric }));
ok("③ 日付は ことばで変わる（ja＝12/1 03:04 / en＝12/1, 03:04 AM）",
  typeof en.date === "string" && en.date !== ja.date,
  JSON.stringify({ ja: ja.date, en: en.date }));
/* ⚠ 正直な注記：**桁区切りは ja/en/zh-CN/ko の 4 つとも同じ**（実測 1,234,567）。数字は「ことばで変わる」とは
   言えないので、ここでは**関数が生きていること**（空でない・数として出る）だけを見ます。 */
ok("③ 桁区切りは 4 言語とも同じ（実測）＝関数が生きていることだけを見る",
  ja.number === "1,234,567" && en.number === "1,234,567",
  JSON.stringify({ ja: ja.number, en: en.number }));
ok("④ Collator は作り直さない（同じものを返す）", ja.sameCollator === true && en.sameCollator === true);
ok("⑤ ページのエラーなし", errors.length === 0, errors.join(" | "));

await page.screenshot({ path: "/home/user/smoke-locale-intl.png" });
try { browser.process()?.kill("SIGKILL"); } catch (_) {}
console.log(`\n${ng} NG`);
process.exit(ng ? 1 : 0);
