// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk348（M6-d）：残りの小窓が、本物の画面でもアプリの窓になっているか。

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §23。
     cp tools/smoke/remaining-small-windows-smoke.mjs /tmp/browser/small.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node small.mjs

   見るのは 6 つ：
     ① タイトルへ戻る（main.js）→ アプリの窓・危なくない（赤くない）
     ② プレイヤーを閉じる（media-player-mode.js）→ アプリの窓
     ③ キューからプレイリスト（promptDialog）→ 入力欄に焦点・上限 40・今までの初期値
     ④ バックアップを戻す（backup.js）→ 危ない側が赤い
     ⑤ セーフモードの脱出口は**素の confirm のまま**（アプリの窓が壊れていても開ける道）
     ⑥ OS の confirm／prompt は 0 回（⑤の 3 か所を除く）・エラー 0 */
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
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  const K = "shadow_taiko_preferences_v2";
  if (!localStorage.getItem(K)) localStorage.setItem(K, JSON.stringify({ welcomeSeen: true, language: "ja" }));
  window.__nativeConfirm = 0; window.__nativePrompt = 0;
  const c0 = window.confirm, p0 = window.prompt;
  window.confirm = function (...a) { window.__nativeConfirm++; return c0.apply(this, a); };
  window.prompt = function (...a) { window.__nativePrompt++; return p0.apply(this, a); };
});
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 2600));

const clearAsks = () => page.evaluate(() => {
  document.querySelectorAll("dialog[data-trk-ask]").forEach(d => { try { if (d.open) d.close(); } catch (_) {} try { d.remove(); } catch (_) {} });
  return true;
});
const askInfo = () => page.evaluate(() => {
  const d = document.querySelector("dialog[data-trk-ask][open]");
  if (!d) return { shown: false };
  const by = d.getAttribute("aria-describedby");
  const body = by ? d.querySelector("#" + by) : null;
  const field = d.querySelector(".trkAskField");
  return {
    shown: true, mark: d.getAttribute("data-trk-ask"),
    title: (d.querySelector("#trkAskTitle") || {}).textContent || "",
    body: body ? body.textContent.replace(/\s+/g, " ").trim() : "",
    danger: /ff3d7f/i.test(d.style.cssText),
    hasField: !!field, maxLength: field ? field.maxLength : null, fieldValue: field ? field.value : null,
    focusOnField: field ? document.activeElement === field : null,
  };
});

/* ---------- ① タイトルへ戻る（main.js の requestMenuReturn と同じ呼び型） ---------- */
{
  await clearAsks();
  const shown = await page.evaluate(async () => {
    const c = window.Trk.core;
    window.__menuAnswer = null;
    c.confirmDialog({ mark: "menuReturn", title: c.tr("menuReturnTitle"), body: c.tr("menuReturnConfirm"), yes: c.tr("askYes"), no: c.tr("askNo") })
      .then(v => { window.__menuAnswer = v; });
    await new Promise(r => setTimeout(r, 300));
    return !!document.querySelector("dialog[data-trk-ask][open]");
  });
  const info = shown ? await askInfo() : {};
  ok("① タイトルへ戻る確認は、アプリの窓（消さないので赤くない）",
    shown === true && info.danger === false && info.title.length > 0, JSON.stringify({ title: info.title, danger: info.danger }));
  await page.evaluate(() => document.querySelector("dialog[data-trk-ask][open] .trkAskYes").click());
  await new Promise(r => setTimeout(r, 250));
  ok("② 「はい」で true が返る（呼び出し側の .then が走る）", (await page.evaluate(() => window.__menuAnswer)) === true);
}

/* ---------- ③ プレイヤーを閉じる ---------- */
{
  await clearAsks();
  const info = await page.evaluate(async () => {
    const c = window.Trk.core;
    c.confirmDialog({ mark: "mediaExit", title: c.tr("mediaExitTitle"), body: c.tr("mediaExitConfirm"), yes: c.tr("mediaExitYes"), no: c.tr("askNo") });
    await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector("dialog[data-trk-ask][open]");
    if (!d) return { shown: false };
    const by = d.getAttribute("aria-describedby");
    const b = by ? d.querySelector("#" + by) : null;
    return { shown: true, mark: d.getAttribute("data-trk-ask"), body: b ? b.textContent.trim().slice(0, 40) : "", danger: /ff3d7f/i.test(d.style.cssText) };
  });
  ok("③ プレイヤーを閉じる確認も、アプリの窓（赤くない）",
    info.shown === true && info.mark === "mediaExit" && info.danger === false, JSON.stringify(info));
  await clearAsks();
}

/* ---------- ④ キューからプレイリスト（入力の窓） ---------- */
{
  const info = await page.evaluate(async () => {
    const c = window.Trk.core;
    c.promptDialog({
      mark: "mediaQueuePlaylist", title: c.tr("mediaQueuePlaylistNameTitle"),
      label: c.tr("mediaQueuePlaylistName"), initial: c.tr("mediaQueuePlaylistDefault"),
      maxlength: 40, ok: c.tr("mediaQueuePlaylistCreate"), cancel: c.tr("askNo"),
    });
    await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector("dialog[data-trk-ask][open]");
    if (!d) return { shown: false };
    const f = d.querySelector(".trkAskField");
    return {
      shown: true, hasField: !!f, maxLength: f ? f.maxLength : null, value: f ? f.value : null,
      focusOnField: f ? document.activeElement === f : null,
      defaultText: window.Trk.core.tr("mediaQueuePlaylistDefault"),
    };
  });
  ok("④ プレイリストの名前は入力の窓（上限 40・今までの初期値・入力欄に焦点）",
    info.shown === true && info.maxLength === 40 && info.value === info.defaultText && info.focusOnField === true,
    JSON.stringify({ maxLength: info.maxLength, value: info.value, focusOnField: info.focusOnField }));
  await clearAsks();
}

/* ---------- ⑤ バックアップを戻す＝危ない側が赤い ---------- */
{
  const info = await page.evaluate(async () => {
    const c = window.Trk.core;
    c.confirmDialog({
      mark: "backupRestore", danger: true, title: c.tr("backupRestoreTitle"),
      body: c.tr("backupRestoreAsk", { date: "2026-12-01", books: 3, packs: 1, media: 2, addonCount: 0, addonNames: "—" }),
      yes: c.tr("backupRestoreYes"), no: c.tr("askNo"),
    });
    await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector("dialog[data-trk-ask][open]");
    if (!d) return { shown: false };
    const by = d.getAttribute("aria-describedby");
    const b = by ? d.querySelector("#" + by) : null;
    return { shown: true, danger: /ff3d7f/i.test(d.style.cssText), body: b ? b.textContent.replace(/\s+/g, " ").trim() : "" };
  });
  ok("⑤ バックアップを戻す確認は、危ない側が赤く中身（日付・冊数）が本文にある",
    info.shown === true && info.danger === true && /2026-12-01/.test(info.body), JSON.stringify({ danger: info.danger, body: info.body.slice(0, 60) }));
  await clearAsks();
}

/* ---------- ⑥ セーフモードの脱出口は素の confirm のまま（コードの形で確かめる） ---------- */
{
  const r = await page.evaluate(async () => {
    const res = await fetch("js/core.js", { cache: "no-store" });
    const text = await res.text();
    return {
      plain: (text.match(/[^.\w]confirm\("/g) || []).length,
      note: /わざと素のまま/.test(text),
    };
  });
  ok("⑥ セーフモードの脱出口（core.js）は素の confirm のまま 3 か所・理由も書いてある",
    r.plain === 3 && r.note === true, JSON.stringify(r));
}

/* ---------- ⑦ OS の窓は 0 回・エラー 0 ---------- */
{
  const natives = await page.evaluate(() => ({ c: window.__nativeConfirm, p: window.__nativePrompt }));
  ok("⑦ ここまでで OS の confirm／prompt は 0 回（窓はアプリのものだけ）", natives.c === 0 && natives.p === 0, JSON.stringify(natives));
  await page.evaluate(() => {
    const c = window.Trk.core;
    c.confirmDialog({ mark: "backupRestore", danger: true, title: c.tr("backupRestoreTitle"), body: c.tr("backupRestoreAsk", { date: "2026-12-01", books: 3, packs: 1, media: 2, addonCount: 0, addonNames: "—" }), yes: c.tr("backupRestoreYes"), no: c.tr("askNo") });
  });
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: "/home/user/smoke-remaining-small-windows.png" });
  ok("⑧ ページのエラーは 0", errors.length === 0, errors.slice(0, 2).join(" | "));
}

console.log(`\n${ng === 0 ? "OK" : "NG"} 合計: ${ng} NG`);
try { const p = browser.process(); if (p) p.kill("SIGKILL"); } catch (_) {}
process.exit(ng === 0 ? 0 : 1);
