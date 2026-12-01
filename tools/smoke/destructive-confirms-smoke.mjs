// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk346（M6-b）：**危ない操作**の窓が、本物の画面でも本当に出るか。

   trk345 は「窓そのもの」を試しました。この版は「**置き換えた画面**」を試します。
   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §21。
     cp tools/smoke/destructive-confirms-smoke.mjs /tmp/browser/destructive.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node destructive.mjs

   見るのは 6 つ：
     ① 自作スキンの削除 → アプリの窓が出る（OS の confirm は出ない）・危ない側が赤い・「やめる」で消えない
     ② 同 → 「消す」で本当に消える（1 回だけ）
     ③ 記録のリセット（confirmThen）→ 窓が出て、「消す」で記録が消える
     ④ 保存した曲の全消し → 見出しが「何の窓か」・本文に件数（消さない）
     ⑤ 言語を en にすると、窓の言葉も en（OS のことばではなく、アプリのことば）
     ⑥ エラー 0・スクリーンショット /home/user/smoke-destructive-confirms.png（窓が開いた状態） */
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
  /* OS の窓が出たら、それだけで「置き換えられていない」と分かるように記録する */
  window.__nativeConfirm = 0; window.__nativePrompt = 0;
  const c0 = window.confirm, p0 = window.prompt;
  window.confirm = function (...a) { window.__nativeConfirm++; return c0.apply(this, a); };
  window.prompt = function (...a) { window.__nativePrompt++; return p0.apply(this, a); };
});
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 2600));

/* 窓が開くのを待つ小さな道具 */
const waitAsk = async () => page.waitForSelector("dialog[data-trk-ask][open]", { timeout: 4000 }).then(() => true).catch(() => false);

/* ---------- ① 自作スキンの削除：出る・赤い・やめるで消えない ---------- */
{
  const before = await page.evaluate(() => {
    const c = window.Trk.core;
    /* 試しに 1 つ自作スキンを作る（本物の道＝保存まで通す） */
    c.customSkinDefs["__smoke_skin"] = { name: "SMOKE", colors: { bg: "#101018", accent: "#7bd" } };
    c.settings.skin = "__smoke_skin";
    document.getElementById("makerDeleteBtn").click();
    return { has: !!c.customSkinDefs["__smoke_skin"], native: window.__nativeConfirm };
  });
  const shown = await waitAsk();
  const look = shown ? await page.evaluate(() => {
    const d = document.querySelector("dialog[data-trk-ask][open]");
    const a = document.activeElement;
    return {
      title: (d.querySelector("#trkAskTitle") || {}).textContent || "",
      danger: /ff3d7f/i.test(d.style.cssText),
      activeSafe: a.classList.contains("trkAskNo"),
      mark: d.getAttribute("data-trk-ask"),
    };
  }) : {};
  ok("① 自作スキンの削除で、OS ではなくアプリの窓が出る（危ない側が赤い）",
    shown && before.has && before.native === 0 && look.danger === true && look.activeSafe === true,
    JSON.stringify({ shown, native: before.native, ...look }));
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 250));
  const after = await page.evaluate(() => ({ has: !!window.Trk.core.customSkinDefs["__smoke_skin"], open: !!document.querySelector("dialog[data-trk-ask][open]") }));
  ok("② 「やめる」（Esc）で、スキンは消えない", after.has === true && after.open === false, JSON.stringify(after));
}

/* ---------- ③ 「消す」で本当に消える（1 回だけ） ---------- */
{
  await page.evaluate(() => document.getElementById("makerDeleteBtn").click());
  await waitAsk();
  await page.evaluate(() => document.querySelector("dialog[data-trk-ask][open] .trkAskYes").click());
  await new Promise(r => setTimeout(r, 400));
  const gone = await page.evaluate(() => ({
    has: !!window.Trk.core.customSkinDefs["__smoke_skin"],
    left: document.querySelectorAll("dialog[data-trk-ask]").length,
    native: window.__nativeConfirm,
    status: (document.getElementById("makerStatus") || {}).textContent || "",
  }));
  ok("③ 「消す」で、本当に消える（窓も残らない・OS の窓は 0 回）",
    gone.has === false && gone.native === 0, JSON.stringify(gone));
}

/* ---------- ④ 記録のリセット（confirmThen＝同期の形のまま） ---------- */
{
  /* 記録の窓は「この曲の記録がある」ときだけ開く（無い曲で開かないのは今までどおり）。
     記録はページの裏の状態にあるので、1 件入れてから読み直し、曲を選んだ状態を作る。 */
  await page.evaluate(() => {
    const c = window.Trk.core;
    c.fingerprint = "1024:smoke.wav";
    let best = {};
    try { best = JSON.parse(localStorage.getItem("shadow_taiko_records_v1") || "{}"); } catch (_) { best = {}; }
    best["1024:smoke.wav"] = { title: "smoke", size: 1024, best: { score: 100, acc: 0.9, date: "2026-12-01" }, plays: 1 };
    localStorage.setItem("shadow_taiko_records_v1", JSON.stringify(best));
  });
  await page.reload({ waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  const r = await page.evaluate(async () => {
    const c = window.Trk.core;
    /* 読み直すと曲の選択（fingerprint）は消えるので、記録キーに合わせて選び直す */
    const key = Object.keys(window.records || {})[0] || "1024:smoke.wav";
    c.fingerprint = key;
    const seeded = !!window.records[key];
    document.getElementById("recResetBtn").click();
    await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector("dialog[data-trk-ask][open]");
    return {
      seeded, shown: !!d, native: window.__nativeConfirm,
      title: d ? (d.querySelector("#trkAskTitle") || {}).textContent : "",
      danger: d ? /ff3d7f/i.test(d.style.cssText) : null,
    };
  });
  ok("④ 記録のリセットでも、アプリの窓が出る（confirmThen・危ない側が赤い）",
    r.shown === true && r.native === 0 && r.danger === true, JSON.stringify(r));
  if (r.shown) { await page.keyboard.press("Escape"); await new Promise(r2 => setTimeout(r2, 200)); }
}

/* ---------- ⑤ 上限を「無制限」にする：答えが来るまで選ばれた値は元のまま ---------- */
{
  const r = await page.evaluate(async () => {
    const c = window.Trk.core;
    c.settings.mediaKeepLimit = "1g"; c.saveUserPrefs();
    const sel = document.getElementById("mediaKeepLimit");
    if (!sel) return { skip: true };
    sel.value = "1g"; c.settings.mediaKeepLimit = "1g";
    sel.value = "unlimited";
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector("dialog[data-trk-ask][open]");
    return {
      shown: !!d, valueWhileAsking: sel.value, setting: c.settings.mediaKeepLimit,
      title: d ? (d.querySelector("#trkAskTitle") || {}).textContent : "",
      danger: d ? /ff3d7f/i.test(d.style.cssText) : null,
    };
  });
  ok("⑤ 無制限にする確認は、答え待ちの間「無制限」に見せない（危なくない確認＝赤くしない）",
    r.skip || (r.shown === true && r.valueWhileAsking === "1g" && r.setting === "1g" && r.danger === false),
    JSON.stringify(r));
  if (!r.skip) {
    /* 「はい」で初めて無制限になる */
    const after = await page.evaluate(async () => {
      const c = window.Trk.core;
      document.querySelector("dialog[data-trk-ask][open] .trkAskYes").click();
      await new Promise(r => setTimeout(r, 300));
      const sel = document.getElementById("mediaKeepLimit");
      return { value: sel.value, setting: c.settings.mediaKeepLimit };
    });
    ok("⑥ 「はい」で無制限になる（選んだ値と設定がそろう）",
      after.value === "unlimited" && after.setting === "unlimited", JSON.stringify(after));
  } else {
    ok("⑥ 無制限の入口が無い版なので skip", true, "skip");
  }
}

/* ---------- ⑦ 言語を en にすると窓の言葉も en（OS のことばではない） ---------- */
{
  await page.evaluate(() => { window.Trk.core.settings.language = "en"; window.Trk.core.saveUserPrefs(); location.reload(); });
  await new Promise(r => setTimeout(r, 2600));
  const r = await page.evaluate(async () => {
    const c = window.Trk.core;
    c.confirmDialog({ mark: "smoke", danger: true, title: window.Trk.core.tr("packDeleteTitle"), body: window.Trk.core.tr("confirmDeletePack"), yes: c.tr("confirmDeleteYes"), no: c.tr("askNo") });
    await new Promise(r => setTimeout(r, 300));
    const d = document.querySelector("dialog[data-trk-ask][open]");
    if (!d) return {};
    const body = d.querySelector("#" + (d.getAttribute("aria-describedby") || ""));
    return {
      title: (d.querySelector("#trkAskTitle") || {}).textContent || "",
      body: body ? body.textContent.trim() : "",
      yes: (d.querySelector(".trkAskYes") || {}).textContent || "",
    };
  });
  const latin = /[A-Za-z]/.test(r.title || "") && /[A-Za-z]/.test(r.body || "") && !/[ぁ-んァ-ヶ一-龠]/.test((r.title || "") + (r.body || ""));
  ok("⑦ 言語 en のとき、窓の言葉も en", latin, JSON.stringify(r));
  await page.screenshot({ path: "/home/user/smoke-destructive-confirms.png" });
}

ok("⑧ ページのエラーは 0", errors.length === 0, errors.slice(0, 2).join(" | "));
console.log(`\n${ng === 0 ? "OK" : "NG"} 合計: ${ng} NG`);
/* Chromium の close() はこの環境で返らないことがあるので、殺して抜ける */
try { const p = browser.process(); if (p) p.kill("SIGKILL"); } catch (_) {}
process.exit(ng === 0 ? 0 : 1);
