// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk340：小ダイアログが「何を聞かれているか」まで読み上げに渡るかを、本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md。
     cp tools/smoke/dialog-description-smoke.mjs /tmp/browser/dialog-description.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node dialog-description.mjs

   きっかけ：trk333 で素の `<dialog>` にしたとき、**名前（見出し）は結んでいた**が、
   **理由（本文）と補足はどこからも指されていませんでした**。焦点は最初からボタンに当たるので、
   読み上げは「やめる」としか言いません（guidance は「理由を伝える文は `aria-describedby` で結ぶ」）。

   見るのは 6 つ：
     ① `?reset=all` で開く本物の確認は `<dialog>`・`:modal`・`role`/`aria-modal` は無し
     ② 名前は見出し・説明は本文＋補足（`aria-describedby` → `#trkAskInfo` の中身）
     ③ 最初の焦点は「やめる」（危ない側に置かない）・`autofocus` の印
     ④ Esc で閉じ、窓は片付く・URL も片付く（この窓は URL から自動で開くので「戻る先」は無い）
     ⑤ 📋 プレイリストの小ダイアログ：見出しは結ぶ・**中身の無い説明の箱は指さない**
     ⑥ 押したボタンから開いた窓は、Esc で**押したボタンへ焦点が戻る**（ブラウザに任せている）
     ⑦ 320px でも窓ははみ出さない・ページのエラー 0
   期待は 7 つとも OK で errors 0。スクリーンショットは /home/user/smoke-dialog-description.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:8770";
const exe = await chromium.executablePath();
const log = [];
let ng = 0;
const ok = (name, pass, extra = "") => {
  if (!pass) ng++;
  const line = `${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`;
  log.push(line); console.log(line);   /* 途中で止まっても、どこまで通ったか分かるよう即時に出す */
};

async function open(url, viewport = { width: 1280, height: 900 }) {
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(() => localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify({ welcomeSeen: true, language: "ja" })));
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(url, { waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  return { browser, page, errors };
}

/* ---------- ①〜④：本物の確認ダイアログ（?reset=all で開く） ---------- */
{
  const { browser, page, errors } = await open(`${BASE}/index.html?reset=all`);

  await page.waitForSelector("dialog[data-trk-ask]", { timeout: 8000 }).catch(() => {});
  const s = await page.evaluate(() => {
    const dlg = document.querySelector("dialog[data-trk-ask]");
    if (!dlg) return { missing: true };
    const a = document.activeElement;
    const describedBy = dlg.getAttribute("aria-describedby");
    const info = describedBy ? dlg.querySelector(`#${describedBy}`) : null;
    const title = dlg.querySelector("#trkAskTitle");
    return {
      tag: dlg.tagName, modal: dlg.matches(":modal"), role: dlg.getAttribute("role"), ariaModal: dlg.getAttribute("aria-modal"),
      labelledby: dlg.getAttribute("aria-labelledby"), titleText: title ? title.textContent.trim().slice(0, 30) : null,
      describedby: describedBy, infoText: info ? info.textContent.replace(/\s+/g, " ").trim().slice(0, 60) : null,
      infoHoldsReason: !!(info && info.querySelector(".trkAskBody")),
      infoHoldsHint: !!(info && info.querySelector(".trkAskHint")),
      activeClass: a.className, activeIsSafe: a.classList.contains("trkAskNo"), activeAutofocus: a.autofocus === true,
      inside: dlg.contains(a),
    };
  });
  ok("① 本物の確認は素の <dialog>（:modal・role も aria-modal も無し）",
    !s.missing && s.tag === "DIALOG" && s.modal === true && s.role === null && s.ariaModal === null,
    JSON.stringify({ tag: s.tag, modal: s.modal, role: s.role, ariaModal: s.ariaModal }));
  ok("② 名前は見出し・説明は本文と補足（aria-describedby → #trkAskInfo）",
    s.labelledby === "trkAskTitle" && !!s.titleText && s.describedby === "trkAskInfo" && s.infoHoldsReason && s.infoHoldsHint && (s.infoText || "").length > 5,
    JSON.stringify({ title: s.titleText, describedby: s.describedby, info: s.infoText }));
  ok("③ 最初の焦点は「やめる」（安全な側）・autofocus の印",
    s.activeIsSafe && s.inside && s.activeAutofocus, JSON.stringify({ active: s.activeClass, autofocus: s.activeAutofocus }));

  await page.screenshot({ path: "/home/user/smoke-dialog-description.png" });

  /* ④ Esc で閉じる → 窓は片付き、URL から確認の合図も消える
     （この窓は URL を見て自動で開くので、「開いた人へ焦点を戻す」相手がいない＝body に残るのが正しい） */
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 400));
  const after = await page.evaluate(() => ({
    anyDialog: !!document.querySelector("dialog[data-trk-ask]"),
    active: document.activeElement.id || document.activeElement.tagName,
    url: location.search,
  }));
  ok("④ Esc で閉じ、窓も合図も片付く", after.anyDialog === false && !/reset=/.test(after.url),
    JSON.stringify(after));
  ok("①〜④ ページのエラーなし", errors.length === 0, errors.join(" | "));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}   /* close() は待ち続けることがあるので直に落とす */
}

/* ---------- ⑤〜⑦：プレイリストの小ダイアログ・焦点の戻り・320px ---------- */
{
  const { browser, page, errors } = await open(`${BASE}/index.html`, { width: 320, height: 720 });
  /* 本物のマウスで押す（`element.click()` はボタンに焦点を当てないので、
     「Esc で押した所へ戻る」を確かめられない） */
  const hasPlus = await page.$(".libTab.plPlus");
  if (hasPlus) { await page.click(".libTab.plPlus"); await new Promise(r => setTimeout(r, 400)); }
  const r = await page.evaluate(async () => {
    const plus = document.querySelector(".libTab.plPlus");
    if (!plus) return { err: "no plus" };
    const dlg = document.querySelector("dialog.plDialogOpen");
    if (!dlg) return { err: "no dialog" };
    const info = dlg.querySelector(".plDlgInfo");
    const rect = dlg.getBoundingClientRect();
    const a = document.activeElement;
    return {
      modal: dlg.matches(":modal"), labelledby: dlg.getAttribute("aria-labelledby"),
      describedby: dlg.getAttribute("aria-describedby"),
      infoEmpty: info ? info.textContent.trim() === "" : null,
      active: a.className || a.tagName, inside: dlg.contains(a),
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      width: Math.round(rect.width), docWidth: document.documentElement.clientWidth,
    };
  });
  ok("⑤ プレイリストの小ダイアログ：見出しは結ぶ・空の説明の箱は指さない",
    !r.err && r.modal === true && r.labelledby === "plDialogTitle" && r.describedby === null && r.infoEmpty === true,
    JSON.stringify(r));
  ok("⑦ 320px でも窓ははみ出さない・焦点は中", !r.err && !r.overflowX && r.width <= r.docWidth && r.inside === true,
    JSON.stringify({ width: r.width, doc: r.docWidth, overflowX: r.overflowX }));
  /* ⑥ Esc → 押したボタン（＋）へ焦点が戻る。ブラウザに任せていて、こちらで戻すコードは無い */
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 500));
  const back = await page.evaluate(() => {
    const a = document.activeElement;
    return { anyDialog: !!document.querySelector("dialog.plDialogOpen"), active: a.className || a.tagName, isPlus: a.classList.contains("plPlus") };
  });
  ok("⑥ Esc で閉じ、押した ＋ へ焦点が戻る", back.anyDialog === false && back.isPlus === true, JSON.stringify(back));
  ok("⑤〜⑦ ページのエラーなし", errors.length === 0, errors.join(" | "));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

console.log(`\n${log.filter(l => l.startsWith("OK")).length} OK / ${ng} NG`);
process.exit(ng ? 1 : 0);
