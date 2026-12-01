// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk350（M7-b）：⭐ のメニューが**滑らかに出て・消える**か（本物の Chromium で実測）。

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §25。
     cp tools/smoke/menu-transition-smoke.mjs /tmp/browser/menu.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node menu.mjs

   見るのは 6 つ：
     ① 開いた直後は**透明から**始まる（@starting-style が効いている＝0 < opacity < 1 の途中がある）
     ② 出切ったら opacity 1・transform は none（見た目は今までどおり）
     ③ 品書きを押すと `isClosing` が付き、**すぐには DOM から消えない**
     ④ 少し待つと消える（transitionend か時計の保険）・**焦点は body に落ちない**
     ⑤ `prefers-reduced-motion: reduce` では**途中の姿を作らない**（瞬間に開く）
     ⑥ エラー 0・スクリーンショット /home/user/smoke-menu-transition.png */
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

/* ⭐ の⋯ボタンを 1 つ探す（曲の行にあれば、それを押す） */
const openMenu = () => page.evaluate(() => {
  const btn = document.querySelector(".favDots, [aria-haspopup='menu']");
  if (!btn) return { found: false };
  btn.focus();
  btn.click();
  return { found: true };
});

/* ---------- ①② 出るとき ---------- */
{
  const opened = await openMenu();
  const trace = await page.evaluate(async () => {
    const seen = [];
    const t0 = performance.now();
    while (performance.now() - t0 < 400) {
      const m = document.querySelector(".favMenu[data-trk-menu]");
      if (m) {
        const cs = getComputedStyle(m);
        seen.push({ t: Math.round(performance.now() - t0), o: Number(cs.opacity), tr: cs.transform });
      }
      await new Promise(r => requestAnimationFrame(r));
    }
    const m = document.querySelector(".favMenu[data-trk-menu]");
    const last = m ? getComputedStyle(m) : null;
    return {
      frames: seen.length,
      midStates: seen.filter(x => x.o > 0.01 && x.o < 0.99).length,
      firstOpacity: seen.length ? seen[0].o : null,
      finalOpacity: last ? Number(last.opacity) : null,
      finalTransform: last ? last.transform : null,
    };
  });
  ok("① 開いた直後は透明から（@starting-style が効いている＝途中の濃さがある）",
    opened.found === true && trace.midStates > 0, JSON.stringify({ frames: trace.frames, mid: trace.midStates, first: trace.firstOpacity }));
  ok("② 出切ると opacity 1・変形なし（見た目は今までどおり）",
    trace.finalOpacity === 1 && (trace.finalTransform === "none" || /matrix\(1, 0, 0, 1, 0, 0\)/.test(trace.finalTransform || "")),
    JSON.stringify({ o: trace.finalOpacity, tr: trace.finalTransform }));
}

/* ---------- ③④ 消えるとき ---------- */
{
  const r = await page.evaluate(async () => {
    const m = document.querySelector(".favMenu[data-trk-menu]");
    if (!m) return { skip: true };
    const firstItem = m.querySelector(".favMenuItem");
    const label = firstItem ? firstItem.textContent : "";
    if (firstItem) { firstItem.focus(); firstItem.click(); }
    await new Promise(r => setTimeout(r, 30));
    const justAfter = { inDom: !!document.querySelector(".favMenu[data-trk-menu]"), closing: !!(document.querySelector(".favMenu.isClosing")), focused: document.activeElement && document.activeElement.textContent };
    await new Promise(r => setTimeout(r, 500));
    const later = { inDom: !!document.querySelector(".favMenu[data-trk-menu]"),
      focusedTag: document.activeElement ? document.activeElement.tagName : null,
      focusedRole: document.activeElement ? (document.activeElement.getAttribute("aria-haspopup") || "") : "" };
    return { label, justAfter, later };
  });
  ok("③ 品書きを押すと isClosing が付き、すぐには消えない（遷移が見える）",
    r.skip || (r.justAfter.inDom === true && r.justAfter.closing === true), JSON.stringify(r.justAfter));
  /* ⚠ 品書きを選ぶと**一覧そのものが作り直される**ので、押した ⋯ボタンは消えます（実測：焦点が body に落ちた）。
     そこで「同じ読み上げ名の ⋯ボタン → 一覧の中の押せるもの」の順で探し直しています。
     ここで見るのは「**body に落ちていない**」こと（焦点が行方不明にならない）。 */
  ok("④ 少し待つと消え、焦点は body に落ちず、押せる所へ戻る",
    r.skip || (r.later.inDom === false && r.later.focusedTag === "BUTTON"), JSON.stringify(r.later));
}

/* ---------- ⑤ 動かさない設定 ---------- */
{
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  const r = await page.evaluate(async () => {
    const btn = document.querySelector(".favDots, [aria-haspopup='menu']");
    if (!btn) return { skip: true };
    btn.click();
    const seen = [];
    const t0 = performance.now();
    while (performance.now() - t0 < 200) {
      const m = document.querySelector(".favMenu[data-trk-menu]");
      if (m) seen.push(Number(getComputedStyle(m).opacity));
      await new Promise(r => requestAnimationFrame(r));
    }
    return { midStates: seen.filter(o => o > 0.01 && o < 0.99).length, shown: seen.length > 0 };
  });
  ok("⑤ 動かさない設定のときは、途中の濃さを作らない（瞬間に開く）",
    r.skip || (r.shown === true && r.midStates === 0), JSON.stringify(r));
  await page.emulateMediaFeatures([]);
}

await page.evaluate(() => { const b = document.querySelector(".favDots, [aria-haspopup='menu']"); if (b) b.click(); });
await new Promise(r => setTimeout(r, 260));
await page.screenshot({ path: "/home/user/smoke-menu-transition.png" });
ok("⑥ ページのエラーは 0", errors.length === 0, errors.slice(0, 2).join(" | "));
console.log(`\n${ng === 0 ? "OK" : "NG"} 合計: ${ng} NG`);
try { const p = browser.process(); if (p) p.kill("SIGKILL"); } catch (_) {}
process.exit(ng === 0 ? 0 : 1);
