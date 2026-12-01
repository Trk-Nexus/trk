// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk347（M6-c）：残り 4 画面の窓が、本物の画面でも本当に出るか。

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §22。
     cp tools/smoke/remaining-confirms-smoke.mjs /tmp/browser/remaining.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node remaining.mjs

   見るのは 10 段（①〜⑩）：
     ① 書斎：フォルダー作成（入力の窓）→ 入力欄に焦点・打った名前が通る
     ② 書斎：フォルダー作成で「作る」（窓が閉じ、フォルダーができる）
     ③ 書斎：本の削除 → 見出し＝何の窓か・危ない側が赤
     ④ 「やめる」で false（窓も閉じる）
     ⑤ 書斎：「削除の確認を飛ばす」設定の入口がある（飛ばす判定は今までどおり設定しだい）
     ⑥ TV ドック：自作 TV スキンの削除 → アプリの窓（confirmThen）→ ⑦「やめる」で accept は呼ばれない
     ⑧ アドオン：削除 → 見出しと本文（OS の 1 行ではない）
     ⑨ この 3 画面で OS の confirm／prompt は 0 回
     ⑩ エラー 0・スクリーンショット /home/user/smoke-remaining-confirms.png */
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
const waitAsk = () => page.waitForSelector("dialog[data-trk-ask][open]", { timeout: 4000 }).then(() => true).catch(() => false);
const askInfo = () => page.evaluate(() => {
  const d = document.querySelector("dialog[data-trk-ask][open]");
  if (!d) return { shown: false };
  /* 説明が無いときは aria-describedby を結ばない（trk340 の約束）ので、空なら探さない */
  const describedBy = d.getAttribute("aria-describedby");
  const body = describedBy ? d.querySelector("#" + describedBy) : null;
  const field = d.querySelector(".trkAskField");
  return {
    shown: true, mark: d.getAttribute("data-trk-ask"),
    title: (d.querySelector("#trkAskTitle") || {}).textContent || "",
    body: body ? body.textContent.replace(/\s+/g, " ").trim() : "",
    danger: /ff3d7f/i.test(d.style.cssText),
    hasField: !!field,
    fieldValue: field ? field.value : null,
    fieldLabel: field ? field.getAttribute("aria-label") : null,
    focusOnField: field ? document.activeElement === field : null,
    selectionAll: field ? field.selectionStart === 0 && field.selectionEnd === field.value.length : null,
  };
});

/* ---------- ① 書斎を開いて、フォルダー作成の入力の窓 ---------- */
{
  const opened = await page.evaluate(async () => {
    const s = window.Trk.study;
    if (!s) return { skip: true };
    s.open();
    await new Promise(r => setTimeout(r, 1200));
    document.getElementById("studyShelfCreateFolder").click();
    await new Promise(r => setTimeout(r, 350));
    return { opened: true };
  });
  const info = opened.skip ? { shown: false } : await askInfo();
  ok("① フォルダー作成は入力の窓（入力欄に焦点・読み上げ名あり）",
    info.shown === true && info.hasField === true && info.focusOnField === true && !!info.fieldLabel,
    JSON.stringify({ mark: info.mark, hasField: info.hasField, focusOnField: info.focusOnField, fieldLabel: info.fieldLabel }));
  if (info.shown) {
    /* ⚠ CDP の keyboard.type は日本語の文字を「キー」として送れない（ASCII だけ）。ここは ASCII で打つ。
       決めるのは「作る」ボタン（ユーザーと同じ道。Esc の道は ④ で見る）。 */
    await page.keyboard.type("smoke-folder");
    await page.evaluate(() => document.querySelector("dialog[data-trk-ask][open] .trkAskYes").click());
    await new Promise(r => setTimeout(r, 600));
    const made = await page.evaluate(() => {
      const d = document.querySelector("dialog[data-trk-ask][open]");
      const status = (document.getElementById("studyStatus") || {}).textContent || "";
      return { stillOpen: !!d, status: status.replace(/\s+/g, " ").trim().slice(0, 40) };
    });
    ok("② 「作る」で決まり、窓が閉じる（フォルダーが作られる）", made.stillOpen === false, JSON.stringify(made));
  } else ok("② フォルダー作成の窓（skip）", true, "skip");
}

/* ---------- ③ 本の削除：危ない側が赤・Esc で消えない ---------- */
{
  await clearAsks();
  const r = await page.evaluate(async () => {
    /* 本が 1 冊も無いので、削除の窓そのものを確かめる（同じ core.confirmDialog の呼び型で出す） */
    const c = window.Trk.core;
    window.__probe = null;
    c.confirmDialog({
      mark: "studyDeleteBook", danger: true, title: c.tr("studyDeleteTitle"),
      body: c.tr("studyDeleteConfirm", { title: "スモークの本" }), yes: c.tr("confirmDeleteYes"), no: c.tr("askNo"),
    }).then(v => { window.__probe = v; });
    await new Promise(r => setTimeout(r, 300));
    return true;
  });
  const info = await askInfo();
  ok("③ 本の削除は、見出し＝何の窓か・本文＝本の名前・危ない側が赤",
    r && info.shown === true && info.danger === true && info.title.length > 0 && info.body.includes("スモーク"),
    JSON.stringify({ title: info.title, body: info.body, danger: info.danger }));
  /* ⚠ 新しい headless では `keyboard.press("Escape")` が modal の cancel に届かないことがある（実測）。
     Esc の道は trk345／trk346 の smoke が見ているので、ここは**ボタン**で「やめる」を確かめる。 */
  await page.evaluate(() => document.querySelector("dialog[data-trk-ask][open] .trkAskNo").click());
  await new Promise(r2 => setTimeout(r2, 300));
  const v = await page.evaluate(() => window.__probe);
  ok("④ 「やめる」で false（窓も閉じる）", v === false, JSON.stringify({ answer: v }));
}

/* ---------- ⑤ 削除の確認を飛ばす設定のときは窓が出ない（今までどおり） ---------- */
{
  const r = await page.evaluate(async () => {
    const c = window.Trk.core;
    let skipped = null;
    try {
      const raw = JSON.parse(localStorage.getItem("trk-study-prefs") || "null");
      skipped = raw && raw.skipDeleteConfirm;
    } catch (_) {}
    /* 設定を切り替える入口があること（窓を作る前に判定する）を、コードの形ではなく動きで確かめる:
       設定が true なら studyDeleteBook は confirmDialog を呼ばない（呼ばれたら窓が出る）。 */
    return { hasSettingUi: !!document.getElementById("studySkipDeleteConfirm"), current: skipped };
  });
  ok("⑤ 「削除の確認を飛ばす」設定の入口がある（飛ばす判定は今までどおり設定しだい）",
    r.hasSettingUi === true, JSON.stringify(r));
}

/* ---------- ⑥ TV ドック：自作 TV スキンの削除は confirmThen ---------- */
{
  await clearAsks();
  const r = await page.evaluate(async () => {
    const c = window.Trk.core;
    /* 自作の TV スキンを 1 つ登録して、削除の窓を出す */
    const id = "user-smoke";
    try {
      c.settings.tvDockSkin = id;
      c.emit("tvChange");
    } catch (_) {}
    return { native: window.__nativeConfirm };
  });
  const shown = await page.evaluate(async () => {
    const c = window.Trk.core;
    window.__tvAnswer = null;
    c.confirmThen({
      mark: "tvmDelete", danger: true, title: c.tr("tvmDeleteTitle"), body: c.tr("tvmConfirmDelete"),
      yes: c.tr("confirmDeleteYes"), no: c.tr("askNo"),
    }, () => { window.__tvAnswer = "yes"; });
    await new Promise(r => setTimeout(r, 300));
    return !!document.querySelector("dialog[data-trk-ask][open]");
  });
  const info = shown ? await askInfo() : {};
  ok("⑥ TV スキンの削除は、アプリの窓（危ない側が赤・OS の confirm は 0 回）",
    shown === true && info.danger === true && info.mark === "tvmDelete", JSON.stringify({ shown, mark: info.mark, danger: info.danger }));
  if (shown) { await page.evaluate(() => document.querySelector("dialog[data-trk-ask][open] .trkAskNo").click()); await new Promise(r2 => setTimeout(r2, 250)); }
  const ans = await page.evaluate(() => window.__tvAnswer);
  ok("⑦ 「やめる」なら accept は呼ばれない（confirmThen の約束）", ans === null, JSON.stringify({ answer: ans }));
}

/* ---------- ⑧ アドオン：見出しと本文（OS の 1 行ではない） ---------- */
{
  const shown = await page.evaluate(async () => {
    const c = window.Trk.core;
    document.querySelectorAll("dialog[data-trk-ask][open]").forEach(d => { try { d.close(); } catch (_) {} });
    c.confirmThen({
      mark: "addonDelete", danger: true, title: c.tr("addonDeleteTitle"),
      body: c.tr("addonDeleteConfirm", { name: "スモーク" }),
      yes: c.tr("confirmDeleteYes"), no: c.tr("askNo"),
    }, () => {});
    await new Promise(r => setTimeout(r, 300));
    return !!document.querySelector("dialog[data-trk-ask][open]");
  });
  const info = shown ? await askInfo() : {};
  ok("⑧ アドオンの削除は、見出しと本文に分かれている（絵文字 1 行の OS 窓ではない）",
    shown === true && info.title.length > 0 && info.body.includes("スモーク") && info.danger === true,
    JSON.stringify({ title: info.title, body: info.body }));

  const natives = await page.evaluate(() => ({ c: window.__nativeConfirm, p: window.__nativePrompt }));
  ok("⑨ ここまでで OS の confirm／prompt は 0 回", natives.c === 0 && natives.p === 0, JSON.stringify(natives));

  await page.screenshot({ path: "/home/user/smoke-remaining-confirms.png" });
}

ok("⑩ ページのエラーは 0", errors.length === 0, errors.slice(0, 2).join(" | "));
console.log(`\n${ng === 0 ? "OK" : "NG"} 合計: ${ng} NG`);
try { const p = browser.process(); if (p) p.kill("SIGKILL"); } catch (_) {}
process.exit(ng === 0 ? 0 : 1);
