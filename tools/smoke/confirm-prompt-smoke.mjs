// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk345（M6-a）：`confirm()`／`prompt()` の置き換えの土台を、本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §20。
     cp tools/smoke/confirm-prompt-smoke.mjs /tmp/browser/confirm-prompt.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node confirm-prompt.mjs

   見るのは 6 つ：
     ① confirmDialog：素の <dialog>・:modal・名前は見出し・説明を結ぶ・危ない側に焦点
     ② confirmDialog：Esc で false・答えは 1 回だけ
     ③ confirmThen：はい → accept が 1 回だけ（同期の形のまま）
     ④ promptDialog：入力欄に焦点・打った文字が返る・Esc は null
     ⑤ promptDialog：**IME の変換中の Enter では閉じない**（日本語入力で窓が消えない）
     ⑥ 320px でも窓がはみ出さない・エラー 0
   期待は 6 つとも OK。スクリーンショットは /home/user/smoke-confirm-prompt.png。 */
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
});
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 2600));

/* ---------- ①② confirmDialog ---------- */
{
  const s = await page.evaluate(async () => {
    const c = window.Trk.core;
    window.__answer = "pending";
    c.confirmDialog({ title: "消しますか？", body: "元に戻せません。", hint: "控えは残りません。", danger: true })
      .then(v => { window.__answer = v; });
    await new Promise(r => setTimeout(r, 300));
    const dlg = document.querySelector("dialog[data-trk-ask]");
    const a = document.activeElement;
    const id = dlg.getAttribute("aria-describedby");
    const info = id ? dlg.querySelector("#" + id) : null;
    return {
      tag: dlg.tagName, modal: dlg.matches(":modal"), role: dlg.getAttribute("role"), ariaModal: dlg.getAttribute("aria-modal"),
      labelledby: dlg.getAttribute("aria-labelledby"), describedby: id,
      infoText: info ? info.textContent.replace(/\s+/g, " ").trim() : null,
      activeSafe: a.classList.contains("trkAskNo"), inside: dlg.contains(a),
      red: /ff3d7f/i.test(dlg.style.cssText),
    };
  });
  ok("① 素の <dialog>・:modal・role/aria-modal 無し・名前は見出し", s.tag === "DIALOG" && s.modal && s.role === null && s.ariaModal === null && s.labelledby === "trkAskTitle",
    JSON.stringify({ tag: s.tag, modal: s.modal, role: s.role, ariaModal: s.ariaModal }));
  ok("① 説明を結び、危ない側（やめる）に焦点・危険の色", s.describedby === "trkAskInfo" && /元に戻せません/.test(s.infoText || "") && s.activeSafe && s.inside && s.red,
    JSON.stringify({ describedby: s.describedby, info: (s.infoText || "").slice(0, 24), activeSafe: s.activeSafe, red: s.red }));

  /* Esc で false・答えは 1 回だけ */
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 400));
  const after = await page.evaluate(() => ({ answer: window.__answer, any: !!document.querySelector("dialog[data-trk-ask]") }));
  ok("② Esc で false・窓は片付く", after.answer === false && after.any === false, JSON.stringify(after));
}

/* ---------- ③ confirmThen ---------- */
{
  const s = await page.evaluate(async () => {
    const c = window.Trk.core;
    window.__calls = [];
    const dlg = c.confirmThen({ title: "外しますか？", body: "b" }, () => window.__calls.push("yes"), () => window.__calls.push("no"));
    await new Promise(r => setTimeout(r, 250));
    const yes = dlg.querySelector(".trkAskYes");
    yes.click();
    yes.click();
    return { calls: window.__calls.slice(), open: dlg.open };
  });
  ok("③ はい → accept が 1 回だけ（二度押しでも）", Array.isArray(s.calls) && s.calls.join(",") === "yes" && s.open === false, JSON.stringify(s));
}

/* ---------- ④⑤⑥ promptDialog ---------- */
{
  await page.evaluate(() => {
    const c = window.Trk.core;
    window.__p = "pending";
    c.promptDialog({ title: "フォルダ名", body: "半角 24 文字まで", label: "フォルダ名", initial: "前の名前", maxlength: 24 })
      .then(v => { window.__p = v; });
  });
  await new Promise(r => setTimeout(r, 300));
  const s = await page.evaluate(() => {
    const dlg = document.querySelector("dialog[data-trk-ask]");
    const a = document.activeElement;
    const f = document.getElementById("trkAskField");
    return {
      modal: dlg.matches(":modal"), fieldFocus: a === f, value: f.value, maxlength: f.maxLength,
      ariaLabel: f.getAttribute("aria-label"), describedby: dlg.getAttribute("aria-describedby"),
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      width: Math.round(dlg.getBoundingClientRect().width), doc: document.documentElement.clientWidth,
    };
  });
  ok("④ 入力欄に焦点・今の値が入っている・上限 24・読み上げ名", s.fieldFocus && s.value === "前の名前" && s.maxlength === 24 && s.ariaLabel === "フォルダ名",
    JSON.stringify({ fieldFocus: s.fieldFocus, value: s.value, maxlength: s.maxlength, label: s.ariaLabel }));
  ok("⑥ 320〜390px ではみ出さない", s.overflowX === false && s.width <= s.doc, JSON.stringify({ width: s.width, doc: s.doc }));
  await page.screenshot({ path: "/home/user/smoke-confirm-prompt.png" });

  /* IME の変換中（isComposing=true）の Enter では閉じない → そのあと本物の Enter で決まる */
  const ime = await page.evaluate(() => {
    const f = document.getElementById("trkAskField");
    f.focus(); f.value = "変換中";
    f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: true, bubbles: true, cancelable: true }));
    const stillOpen = !!document.querySelector("dialog[data-trk-ask]")?.open;
    f.value = "決定した名前";
    f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", isComposing: false, bubbles: true, cancelable: true }));
    return { stillOpen };
  });
  await new Promise(r => setTimeout(r, 400));
  const done = await page.evaluate(() => window.__p);
  ok("⑤ IME の変換中は閉じない → 本物の Enter で決まる", ime.stillOpen === true && done === "決定した名前",
    JSON.stringify({ ...ime, answer: done }));
}

/* Esc は null */
{
  await page.evaluate(() => {
    window.__q = "pending";
    window.Trk.core.promptDialog({ title: "名前" }).then(v => { window.__q = v; });
  });
  await new Promise(r => setTimeout(r, 300));
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 400));
  const q = await page.evaluate(() => window.__q);
  ok("④ Esc は null", q === null, String(q));
  ok("エラー 0", errors.length === 0, errors.join(" | "));
}

try { browser.process()?.kill("SIGKILL"); } catch (_) {}
console.log(`\n${ng} NG`);
process.exit(ng ? 1 : 0);
