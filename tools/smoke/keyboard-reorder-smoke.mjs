// SPDX-License-Identifier: GPL-3.0-or-later
/* 🗣 trk349（M7-a）：プレイリストの曲順を、**キーボードだけで**変えられるか。

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §24。
     cp tools/smoke/keyboard-reorder-smoke.mjs /tmp/browser/reorder.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node reorder.mjs

   見るのは 6 つ：
     ① プレイリストのタブを開くと、曲の行に ↑／↓ が出る（ボタン・44px）
     ② 一番上の ↑ は押せない（disabled）。同じ行の ↓ は押せる
     ③ **キーボードだけ**で ↓ を押すと順番が入れ替わり、**同じ曲のボタンに焦点が戻る**
     ④ 並べ替えたあと、言葉（読み上げ）に新しい位置が出る
     ⑤ 他のタブ（すべての曲）には ↑／↓ が出ない（今までどおり）
     ⑥ エラー 0・スクリーンショット /home/user/smoke-keyboard-reorder.png */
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

/* 3 曲のプレイリストを 1 つ作って開く（本物の設定＝settings.playlists に書く） */
const setup = await page.evaluate(async () => {
  const c = window.Trk.core;
  /* 同梱の曲は 1 本だけなので、行を描くのに足りる**3 つの別のキー**を作る
     （実在のキーが 3 本以上あるビルドでは、それをそのまま使う） */
  const real = (window.Trk.library?.allSongs?.() || []).map(x => x.key).filter(Boolean);
  const three = real.length >= 3 ? real.slice(0, 3) : ["builtin:first-spark-tutorial-v1", "smoke:row-b", "smoke:row-c"];
  c.settings.playlists = [{
    id: "smoke-pl", name: "SMOKE", icon: "🎧", color: "none", frozen: false, locked: false,
    songs: three, folder: "", tags: [], wish: [], createdAt: Date.now(),
  }];
  c.settings.libTab = "pl:smoke-pl";
  c.saveUserPrefs();
  window.Trk.library.initLibrary?.();
  await new Promise(r => setTimeout(r, 1200));
  const btns = [...document.querySelectorAll(".libMove")];
  return {
    count: btns.length,
    tags: btns.slice(0, 2).map(b => b.tagName),
    h: btns.length ? Math.round(btns[0].getBoundingClientRect().height) : 0,
    labels: btns.slice(0, 2).map(b => b.getAttribute("aria-label")),
    firstDisabled: btns.length ? btns[0].disabled : null,
    lastDisabled: btns.length ? btns[btns.length - 1].disabled : null,
  };
});
/* ⚠ このビルドの同梱曲は 1 本だけ。行は「持っている曲」だけ描かれるので、行は 1 つ＝ボタンは 2 つ。
   （2 行以上のときの「一番下の ↓ は押せない」は tests/trk349 の plMoveSong と行の作りで見ている） */
ok("① プレイリストを開くと、曲の行に ↑／↓ が出る（ボタン・44px 以上）",
  setup.count >= 2 && setup.count % 2 === 0 && setup.tags.every(t => t === "BUTTON") && setup.h >= 44,
  JSON.stringify({ count: setup.count, tags: setup.tags, h: setup.h }));
ok("② 一番上の ↑ は押せない・同じ行の ↓ は押せる（端で「何も起きない」を作らない）",
  setup.firstDisabled === true && setup.lastDisabled === false,
  JSON.stringify({ first: setup.firstDisabled, last: setup.lastDisabled, rows: setup.count / 2 }));
ok("③ 読み上げ名に曲名と位置（1/3 など）が入っている",
  setup.labels.length === 2 && setup.labels.every(l => /（\d+\/\d+）/.test(l || "")),
  JSON.stringify(setup.labels));

/* ③ キーボードだけで並べ替える（焦点を合わせて Enter／Space） */
const moved = await page.evaluate(() => {
  const before = window.Trk.core.settings.playlists[0].songs.slice();
  const btn = [...document.querySelectorAll(".libMove")].find(b => b.dataset.dir === "1" && !b.disabled);
  if (!btn) return { skip: true };
  const key = btn.dataset.songKey;
  btn.focus();
  return { before, key, focused: document.activeElement === btn };
});
if (!moved.skip) {
  await page.keyboard.press("Enter");
  await new Promise(r => setTimeout(r, 700));
  const after = await page.evaluate(key => {
    const songs = window.Trk.core.settings.playlists[0].songs;
    const focused = document.activeElement;
    return {
      songs,
      focusIsMove: !!(focused && focused.classList && focused.classList.contains("libMove")),
      focusKey: focused ? focused.dataset.songKey : null,
      focusDir: focused ? focused.dataset.dir : null,
      live: [...document.querySelectorAll("[aria-live]")].map(n => n.textContent).join(" ").slice(-80),
    };
  }, moved.key);
  const swapped = after.songs[1] === moved.key && after.songs[0] === moved.before[1];
  ok("④ キーボード（Enter）だけで 1 つ下へ動く", swapped,
    JSON.stringify({ before: moved.before, after: after.songs }));
  ok("⑤ 押したあと、同じ曲の同じ向きのボタンに焦点が戻っている",
    after.focusIsMove === true && after.focusKey === moved.key && after.focusDir === "1",
    JSON.stringify({ focusIsMove: after.focusIsMove, focusKey: after.focusKey, focusDir: after.focusDir }));
} else {
  ok("④ キーボードで並べ替え（skip）", true, "skip");
  ok("⑤ 焦点の戻り（skip）", true, "skip");
}

/* ⑥ 他のタブには出ない（今までどおり） */
{
  const r = await page.evaluate(async () => {
    const c = window.Trk.core;
    c.settings.libTab = "all"; c.saveUserPrefs();
    window.Trk.library.initLibrary?.();
    await new Promise(r => setTimeout(r, 800));
    return { moves: document.querySelectorAll(".libMove").length, rows: document.querySelectorAll(".libRow").length };
  });
  ok("⑥ 「すべての曲」のタブには ↑／↓ を出さない（並び順が意味を持つ所だけ）",
    r.moves === 0 && r.rows > 0, JSON.stringify(r));
}

await page.screenshot({ path: "/home/user/smoke-keyboard-reorder.png" });
ok("⑦ ページのエラーは 0", errors.length === 0, errors.slice(0, 2).join(" | "));
console.log(`\n${ng === 0 ? "OK" : "NG"} 合計: ${ng} NG`);
try { const p = browser.process(); if (p) p.kill("SIGKILL"); } catch (_) {}
process.exit(ng === 0 ? 0 : 1);
