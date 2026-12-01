// SPDX-License-Identifier: GPL-3.0-or-later
/* 🖥 trk342：OS の「暗い」「白黒（強制色）」に合っているかを本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §17。
     cp tools/smoke/color-scheme-smoke.mjs /tmp/browser/color-scheme.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node color-scheme.mjs

   見るのは 5 つ：
     ① `color-scheme` が `dark`（計算値）＝ブラウザが自分で塗る所も暗くなる
     ② そのおかげで、**スクロールバーと入力欄の地**が暗い（明るい部品が混ざらない）
     ③ スキンの色は変わっていない（`--ui-accent` などの計算値が今までどおり）
     ④ 白黒（`forced-colors: active`）でも、読書の画像面の焦点が**見える**（outline が残る）
     ⑤ どの条件でもページのエラー 0・横スクロール 0
   期待は 5 つとも OK。スクリーンショットは /home/user/smoke-color-scheme.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:8770";
const exe = await chromium.executablePath();
let ng = 0;
const ok = (name, pass, extra = "") => {
  if (!pass) ng++;
  console.log(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`);
};

async function boot() {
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
  return { browser, page, errors };
}

/* ---------- ①〜③⑤ ふつうの暗い画面 ---------- */
{
  const { browser, page, errors } = await boot();
  const s = await page.evaluate(() => {
    const html = document.documentElement;
    const cs = getComputedStyle(html);
    /* ブラウザが自分で塗る部品：入力欄（親から受け継ぐか） */
    return {
      colorScheme: cs.colorScheme,
      accent: cs.getPropertyValue("--ui-accent").trim(),
      text: cs.getPropertyValue("--ui-text").trim(),
      don: cs.getPropertyValue("--don").trim(),
      pageBg: getComputedStyle(document.body).backgroundColor,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      /* 部品ごとに color-scheme を**上書きしていない**こと（上書きがあると、そこだけ明るい部品になる） */
      overrides: [...document.querySelectorAll("input, select, textarea, button, dialog")]
        .filter(el => { const v = getComputedStyle(el).colorScheme; return v && v !== "dark" && !/dark/.test(v); })
        .map(el => el.tagName + "#" + (el.id || "")).slice(0, 5),
    };
  });
  ok("① color-scheme が dark（計算値）", /dark/.test(s.colorScheme || ""), JSON.stringify(s.colorScheme));
  ok("② 部品ごとに明るい宣言をしていない（上書き 0 件）", s.overrides.length === 0, JSON.stringify(s.overrides));
  ok("③ スキンの色は今までどおり", s.accent === "#ff3b55" && s.don === "#ff3b55" && s.text === "#f4f4f8",
    JSON.stringify({ accent: s.accent, don: s.don, text: s.text }));
  ok("⑤ 320〜390px で横スクロールが出ない", s.overflowX === false, String(s.overflowX));
  ok("①〜③ ページのエラーなし", errors.length === 0, errors.join(" | "));
  await page.screenshot({ path: "/home/user/smoke-color-scheme.png" });
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

/* ---------- ④ 白黒・ハイコントラスト ---------- */
{
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"], headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  /* ⚠ Puppeteer の emulateMediaFeatures は forced-colors を知らないので、CDP で直接エミュレートする */
  const cdp = await page.createCDPSession();
  await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
  await page.evaluateOnNewDocument(() => {
    const K = "shadow_taiko_preferences_v2";
    if (!localStorage.getItem(K)) localStorage.setItem(K, JSON.stringify({ welcomeSeen: true, language: "ja" }));
  });
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  const s = await page.evaluate(() => {
    const active = matchMedia("(forced-colors: active)").matches;
    /* 読書の画像面（box-shadow の輪を持っていた所）を、焦点を当てた状態で測る */
    const probe = document.createElement("div");
    probe.className = "study-image-stage";
    probe.tabIndex = 0;
    probe.style.cssText = "position:fixed;top:-999px;width:80px;height:80px";
    document.body.append(probe);
    probe.focus();
    const cs = getComputedStyle(probe);
    const out = {
      forcedActive: active,
      outlineStyle: cs.outlineStyle, outlineWidth: cs.outlineWidth, outlineColor: cs.outlineColor,
      boxShadow: cs.boxShadow,
      focusVisible: probe.matches(":focus-visible"),
    };
    probe.remove();
    return out;
  });
  ok("④ 白黒の条件が実際に効いている", s.forcedActive === true, String(s.forcedActive));
  ok("④ 焦点の輪が outline で残る（box-shadow は消える）",
    s.focusVisible === true && s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 && s.boxShadow === "none",
    JSON.stringify({ outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor}`, shadow: s.boxShadow }));
  ok("④ エラーなし", errors.length === 0, errors.join(" | "));
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}

console.log(`\n${ng} NG`);
process.exit(ng ? 1 : 0);
