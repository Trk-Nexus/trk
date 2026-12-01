// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk341：初回の「ようこそ」が、案内の文まで読み上げに渡るかを本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §16。
     cp tools/smoke/welcome-description-smoke.mjs /tmp/browser/welcome-description.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node welcome-description.mjs

   見るのは 6 つ：
     ① 初回は素の <dialog>・`:modal`・`role`／`aria-modal` は無し
     ② 名前は見出し・説明は `welcomeLead welcomeList welcomeHint` の 3 つ（順に解決する）
     ③ **ことばの欄は説明に入っていない**（欄の名前を汚さない）
     ④ 焦点はことばの欄（今までどおり）・欄は窓の中
     ⑤ Esc で閉じると「もう出さない」が保存され、**読み込み直しても出ない**（初期値は最初の 1 回だけ置く）
     ⑥ 4 言語に切り替えると、説明の文もその言語になる（空の id を指していない）
   期待は 6 つとも OK・errors 0。スクリーンショットは /home/user/smoke-welcome-description.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:8770";
const exe = await chromium.executablePath();
const log = [];
let ng = 0;
const ok = (name, pass, extra = "") => {
  if (!pass) ng++;
  const line = `${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`;
  log.push(line); console.log(line);
};

async function open(seen, lang = "ja") {
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  /* ⚠ 読み込みのたびに走るので、**まだ何も無いときだけ**置く（開き直しで初期値に戻さない） */
  await page.evaluateOnNewDocument(s => {
    const KEY = "shadow_taiko_preferences_v2";
    if (!localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ welcomeSeen: s, language: "ja" }));
  }, seen);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2800));
  if (lang !== "ja") {
    await page.select("select[data-language-select]", lang);
    await new Promise(r => setTimeout(r, 500));
  }
  return { browser, page, errors };
}

const read = () => {
  const dlg = document.getElementById("welcomeBox");
  if (!dlg) return { missing: true };
  const a = document.activeElement;
  const ids = (dlg.getAttribute("aria-describedby") || "").trim().split(/\s+/).filter(Boolean);
  const texts = ids.map(id => { const el = document.getElementById(id); return el ? el.textContent.replace(/\s+/g, " ").trim() : null; });
  const langBox = dlg.querySelector(".welcomeLanguage");
  return {
    open: dlg.open, modal: dlg.matches(":modal"),
    role: dlg.getAttribute("role"), ariaModal: dlg.getAttribute("aria-modal"),
    labelledby: dlg.getAttribute("aria-labelledby"),
    ids, texts, allResolve: texts.length === 3 && texts.every(t => t && t.length > 3),
    lead: texts[0],
    listItems: (document.getElementById("welcomeList")?.querySelectorAll("li").length || 0),
    langInDescription: !!(langBox && ids.some(id => (document.getElementById(id) || {}).contains?.(langBox))),
    active: a.tagName + "." + (a.className || ""), inside: dlg.contains(a),
  };
};

/* ---------- ①〜④ ---------- */
{
  const { browser, page, errors } = await open(false);
  const s = await page.evaluate(read);
  ok("① 素の <dialog>（:modal・role も aria-modal も無し）",
    !s.missing && s.open === true && s.modal === true && s.role === null && s.ariaModal === null, JSON.stringify({ open: s.open, modal: s.modal, role: s.role, ariaModal: s.ariaModal }));
  ok("② 名前は見出し・説明は 3 つ（リード → できること → ヒント）",
    s.labelledby === "welcomeTitle" && JSON.stringify(s.ids) === JSON.stringify(["welcomeLead", "welcomeList", "welcomeHint"]) && s.allResolve,
    JSON.stringify({ ids: s.ids, lead: (s.lead || "").slice(0, 26) }));
  ok("② できることは 6 行そろっている", s.listItems === 6, String(s.listItems));
  ok("③ ことばの欄は説明に入っていない", s.langInDescription === false, String(s.langInDescription));
  ok("④ 焦点はことばの欄（今までどおり）・窓の中", s.active === "SELECT.welcomeLangSelect" && s.inside === true, JSON.stringify({ active: s.active, inside: s.inside }));
  await page.screenshot({ path: "/home/user/smoke-welcome-description.png" });

  /* ⑤ Esc で閉じる → 保存されて、開き直しても出ない */
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 600));
  const after = await page.evaluate(() => ({
    open: document.getElementById("welcomeBox")?.open === true,
    seen: JSON.parse(localStorage.getItem("shadow_taiko_preferences_v2") || "{}").welcomeSeen === true,
  }));
  await page.reload({ waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  const again = await page.evaluate(() => document.getElementById("welcomeBox")?.open === true);
  ok("⑤ Esc で閉じ、もう出さない（開き直しても出ない）", after.open === false && after.seen === true && again === false,
    JSON.stringify({ ...after, reopened: again }));
  ok("①〜⑤ ページのエラーなし", errors.length === 0, errors.join(" | "));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

/* ---------- ⑥ ことばを変えると説明も変わる ---------- */
{
  const { browser, page, errors } = await open(false, "en");
  const s = await page.evaluate(read);
  ok("⑥ ことばを変えると説明の文も英語になる",
    s.allResolve === true && /one box|music|videos/i.test(s.lead || ""), (s.lead || "").slice(0, 60));
  ok("⑥ ページのエラーなし", errors.length === 0, errors.join(" | "));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

console.log(`\n${log.filter(l => l.startsWith("OK")).length} OK / ${ng} NG`);
process.exit(ng ? 1 : 0);
