// SPDX-License-Identifier: GPL-3.0-or-later
/* 🌏 trk337：ことばの切替と、初回の案内（ようこそ）を本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md。
     cp tools/smoke/welcome-language-smoke.mjs /tmp/browser/welcome-language.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib node welcome-language.mjs

   見るのは 6 つ（どれも trk336 の時点では壊れていたか、まだ無かったものです）：
     ① 初回は「ようこそ」が出て、焦点は**ことばの欄**（自分の言葉を探せる人から）
     ② ようこそは素のモーダル：裏の画面は触れない（elementFromPoint が dialog を返す）
     ③ Tab が後ろへ抜けない（3 回で 1 周する）・Esc で閉じる（閉じたら welcomeSeen=true）
     ④ ようこそで English を選ぶと**その場で**切り替わり、設定の欄の値もそろう
     ⑤ 2 回目からは出ない。設定のいちばん上に「ことば」があり、段を「シンプル」にしても出る
     ⑥ 320px 幅ではみ出さない
   期待は 6 つとも OK で errors 0。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const URL = process.env.SMOKE_URL || "http://127.0.0.1:8770/index.html";
const exe = await chromium.executablePath();
const log = [];
let ng = 0;
const ok = (name, pass, extra = "") => { if (!pass) ng++; log.push(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`); };

async function open(prefs) {
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });
  await page.evaluateOnNewDocument(p => localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify(p)), prefs);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(URL, { waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  return { browser, page, errors };
}

/* ---------- ①〜④ はじめて開いた人 ---------- */
{
  const { browser, page, errors } = await open({});
  const st = () => page.evaluate(() => {
    const box = document.getElementById("welcomeBox");
    const a = document.activeElement;
    return { open: box.open, modal: box.matches(":modal"),
      active: a === document.body ? "BODY" : (a.id || a.className || a.tagName || "?"),
      inside: box.contains(a) };
  });
  const s0 = await st();
  ok("① 初回はようこそが出る（素のモーダル）", s0.open && s0.modal, JSON.stringify(s0));
  ok("① 焦点は「ことばの欄」", s0.active === "welcomeLangSelect", s0.active);

  ok("② 裏の画面には触れない", await page.evaluate(() => {
    const bg = document.getElementById("openSettingsBtn"); const r = bg.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return el === document.getElementById("welcomeBox") || document.getElementById("welcomeBox").contains(el);
  }));

  /* ⚠ Chromium はモーダルの端から端へ回るとき、1 回だけ body を経由します（同じアプリの
     ほかの確認ダイアログでも同じ）。body は後ろの画面ではありません＝後ろは inert なので、
     「後ろの操作へ移らない」ことを見ます。 */
  const trace = [];
  for (let i = 0; i < 4; i++) { await page.keyboard.press("Tab"); await new Promise(r => setTimeout(r, 140)); trace.push(await st()); }
  /* body のときは名前がその長い class 文字列になる（タグ名がそのまま返る）ので、両方を受ける */
  const behind = t => !t.inside && t.active !== "BODY";
  ok("③ Tab が後ろの画面へ抜けない（body の 1 回は Chromium の作法）", trace.every(t => !behind(t)), trace.map(t => t.inside ? t.active : "body").join(" → "));

  /* ④ ようこそで English を選ぶ */
  await page.select("#welcomeBox select[data-language-select]", "en");
  await new Promise(r => setTimeout(r, 400));
  const after = await page.evaluate(() => ({
    htmlLang: document.documentElement.lang,
    title: document.getElementById("welcomeTitle").textContent,
    settingsValue: document.getElementById("language").value,
    welcomeValue: document.querySelector("#welcomeBox select[data-language-select]").value,
    saved: JSON.parse(localStorage.getItem("shadow_taiko_preferences_v2") || "{}").language
  }));
  ok("④ ようこそで選ぶと、その場で英語になる", after.htmlLang === "en" && /Welcome/.test(after.title), after.title);
  ok("④ 設定の欄の値もそろう・保存もされる", after.settingsValue === "en" && after.saved === "en", JSON.stringify(after));

  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 350));
  const closed = await page.evaluate(() => ({ open: document.getElementById("welcomeBox").open, seen: window.Trk.core.settings.welcomeSeen }));
  ok("③ Esc で閉じる（出しっぱなしにしない）", !closed.open && closed.seen === true, JSON.stringify(closed));
  ok("errors 0", errors.length === 0, errors.slice(0, 2).join(" | "));
  await browser.close();
}

/* ---------- ⑤〜⑥ 2 回目から ---------- */
{
  const { browser, page, errors } = await open({ welcomeSeen: true, language: "ja" });
  const s = await page.evaluate(() => {
    window.Trk.core.openSettings();
    const box = document.getElementById("welcomeBox");
    const pane = document.querySelector("#settingsScreen .setLanguage");
    const level = document.querySelector("#settingsScreen .setLevel");
    const sel = document.getElementById("language");
    return {
      welcomeOpen: box.open,
      placement: !!pane && pane.getBoundingClientRect().top < level.getBoundingClientRect().top,
      options: [...sel.options].map(o => o.textContent),
      headerSelects: document.querySelectorAll("#selectScreen .headTools select").length
    };
  });
  ok("⑤ 2 回目からは出ない", !s.welcomeOpen);
  ok("⑤ 設定のいちばん上に「ことば」（段より前）", s.placement);
  ok("⑤ 選曲画面の見出しからは外した", s.headerSelects === 0, `${s.headerSelects} 個`);
  ok("⑤ 並びは 日本語 → English → 简体中文 → 한국어", JSON.stringify(s.options) === JSON.stringify(["日本語", "English", "简体中文", "한국어"]), s.options.join(" / "));

  await page.click("#setLevelSimple");
  await new Promise(r => setTimeout(r, 300));
  ok("⑤ 段を「シンプル」にしても出る", await page.evaluate(() => document.querySelector("#settingsScreen .setLanguage").getClientRects().length > 0));

  await page.setViewport({ width: 320, height: 720 });
  await new Promise(r => setTimeout(r, 400));
  ok("⑥ 320px 幅ではみ出さない", await page.evaluate(() => {
    const el = document.querySelector("#settingsScreen .setLanguage");
    return el.getBoundingClientRect().right <= innerWidth + 0.5 && document.documentElement.scrollWidth <= innerWidth;
  }));
  ok("errors 0", errors.length === 0, errors.slice(0, 2).join(" | "));
  await page.screenshot({ path: "/home/user/smoke-welcome-language.png" });
  await browser.close();
}

console.log(log.join("\n"));
console.log(`\n${log.length - ng} OK / ${ng} NG`);
process.exit(ng ? 1 : 0);
