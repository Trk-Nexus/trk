// SPDX-License-Identifier: GPL-3.0-or-later
/* 🎯 trk336：全画面ビューアの焦点を、本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md。
     cp tools/smoke/viewer-focus-smoke.mjs /tmp/browser/viewer-focus.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib node viewer-focus.mjs

   見るのは 5 つ。どれも trk334 の時点では**壊れていた**ものです（trk336 で直しました）：
     ① Tab が画面の外へ抜けない（開いた直後の 1 回で body → 後ろの画面へ行っていた）
     ② Tab / Shift+Tab が画面の中で回る（最後から最初へ・最初から最後へ）
     ③ 帯に焦点があるあいだ、8 秒待っても帯が消えない（2.6 秒で消えていた）
     ④ ポインターで開いて何もしないと、今までどおり idle になる（焦点は画面の中に残る）
     ⑤ 閉じたら、開く前に触っていた場所へ焦点が戻る
   期待は ①②③④⑤ すべて OK で errors 0。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const URL = process.env.SMOKE_URL || "http://127.0.0.1:8770/index.html";
const exe = await chromium.executablePath();
const log = [];
let ng = 0;
const ok = (name, pass, extra = "") => {
  if (!pass) ng++;
  log.push(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`);
};

const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });
await page.evaluateOnNewDocument(() => localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify({ welcomeSeen: true, language: "ja" })));
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 200)));
await page.goto(URL, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 2500));

const snap = () => page.evaluate(() => {
  const root = document.getElementById("videoMaxView");
  const a = document.activeElement;
  return {
    open: window.TrkVideoMax.isOpen(),
    idle: root.classList.contains("idle"),
    top: root.querySelector(".videoMaxTop").hidden,
    bot: root.querySelector(".videoMaxBottom").hidden,
    active: (a.id || a.className || a.tagName || "").toString().slice(0, 40),
    inRoot: root.contains(a),
    ring: getComputedStyle(a).outlineColor
  };
});

/* ---- ④ ポインターで開いて、何もしない（帯は消える・焦点は画面の中） ---- */
await page.evaluate(() => { document.getElementById("openSettingsBtn").focus(); window.TrkVideoMax.open(); });
await new Promise(r => setTimeout(r, 4000));
let s = await snap();
/* ⚠ 「帯が消える」は idle で見る。映像が無いときは paused 扱いなので、帯は出たままが正しい
   （viewer-chrome の bars() は「止めている間は必ず操作できる」を先に返す）。 */
ok("④ ポインターで開いて放置 → idle になる（キーボードのときはならない）", s.idle, JSON.stringify({ idle: s.idle }));
ok("④ それでも焦点は画面の中", s.inRoot, s.active);

/* ---- ①② Tab が中で回る（外へ抜けない） ---- */
await page.keyboard.press("Tab");
await new Promise(r => setTimeout(r, 250));
s = await snap();
ok("① Tab で画面の中へ入る（帯も出る）", s.inRoot && !s.top && !s.bot, JSON.stringify({ active: s.active, top: s.top }));

const ring = [];
for (let i = 0; i < 6; i++) {
  await page.keyboard.press("Tab");
  await new Promise(r => setTimeout(r, 180));
  const t = await snap();
  ring.push(t);
}
ok("② 6 回の Tab が全部画面の中", ring.every(t => t.inRoot), ring.map(t => t.active.split(" ").pop()).join(" → "));
ok("② 映像の上でも金の焦点の輪（#ffd166 = rgb(255, 209, 102)）", ring.every(t => t.ring === "rgb(255, 209, 102)"), ring[0] && ring[0].ring);
await page.keyboard.down("Shift"); await page.keyboard.press("Tab"); await page.keyboard.up("Shift");
await new Promise(r => setTimeout(r, 250));
const back = await snap();
ok("② Shift+Tab も中で回る", back.inRoot, back.active);

/* ---- ③ 焦点が入っているあいだは、待っても消えない ---- */
await new Promise(r => setTimeout(r, 8000));
s = await snap();
ok("③ 8 秒待っても帯が消えない（焦点が中）", s.inRoot && !s.top && !s.bot, JSON.stringify({ idle: s.idle, top: s.top, bot: s.bot }));

/* ---- ⑤ 閉じたら、開く前の場所へ ---- */
await page.keyboard.press("Escape");
await new Promise(r => setTimeout(r, 400));
s = await snap();
ok("⑤ 閉じたら開く前の場所（openSettingsBtn）へ戻る", !s.open && s.active === "openSettingsBtn", s.active);
ok("errors 0", errors.length === 0, errors.slice(0, 3).join(" | "));

await page.screenshot({ path: "/home/user/smoke-viewer-focus.png" });
console.log(log.join("\n"));
console.log(`\n${log.length - ng} OK / ${ng} NG`);
await browser.close();
process.exit(ng ? 1 : 0);
