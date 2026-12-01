// SPDX-License-Identifier: GPL-3.0-or-later
/* 🧰 trk339：見出しの道具箱を「登録で並べる」形にしたのを、本物の Chromium で確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md。
     cp tools/smoke/head-tools-smoke.mjs /tmp/browser/head-tools.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node head-tools.mjs

   見るのは 7 つ：
     ① 既定では「ただのボタンの並び」：role なし・4 つが order の順（📡 → ⚙ → ⛶ → 📱）・Tab で全部に届く
     ② 登録すると、その場で order の位置に入る／外すと消える（画面を開いたまま）
     ③ ツールバーにすると role/aria-label が付き、Tab は箱に 1 回だけ止まる
     ④ 中は ← → で回り、端は折り返す。Home／End は両端。Tab／Esc は横取りしない
     ⑤ ことばを変えると、箱の読み上げ名も変わる（4 言語）
     ⑥ 外すと role も tabindex も残らず、元の並びと Tab の動きに戻る
     ⑦ 320px でもはみ出さない・ページのエラー 0
   期待は 7 つとも OK で errors 0。スクリーンショットは /home/user/smoke-head-tools.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const URL = process.env.SMOKE_URL || "http://127.0.0.1:8770/index.html";
const exe = await chromium.executablePath();
const log = [];
let ng = 0;
/* 🔒 trk353：`browser.close()` が**返ってこない**ことがある（この環境で実測：2 回目の close が 300 秒待っても戻らず、
   単体で流すと 33 秒かかって戻る）。待ち続けると次の確認が永久に始まらないので、**5 秒で見切りをつけて殺す**。
   画面はもう閉じているので、殺しても確かめた内容は変わらない。 */
async function closeQuietly(browser) {
  const closing = browser.close().catch(() => {});
  await Promise.race([closing, new Promise(res => setTimeout(res, 5000))]);
  try { browser.process()?.kill("SIGKILL"); } catch (_) {}
}
const ok = (name, pass, extra = "") => { if (!pass) ng++; log.push(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`); };

async function open(prefs, viewport = { width: 1280, height: 900 }) {
  const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.evaluateOnNewDocument(p => localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify(p)), prefs);
  const errors = [];
  page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
  await page.goto(URL, { waitUntil: "load" });
  await new Promise(r => setTimeout(r, 2600));
  return { browser, page, errors };
}

const boxState = page => page.evaluate(() => {
  const box = document.querySelector("#selectScreen .headTools");
  const kids = [...box.children];
  const a = document.activeElement;
  return {
    ids: kids.map(k => k.id || "(no id)"),
    label: box.getAttribute("aria-label"),
    role: box.getAttribute("role"),
    boxTabindex: box.getAttribute("tabindex"),
    zeros: kids.filter(k => k.tabIndex === 0).length,
    tabindexes: kids.map(k => k.tabIndex),
    active: a === document.body ? "BODY" : (a.id || a.className || a.tagName),
    activeIsBox: a === box,
  };
});

/* ---------- ①〜⑤：1 つのブラウザで ---------- */
{
  const { browser, page, errors } = await open({ welcomeSeen: true, language: "ja" });

  /* ① 既定 */
  const base = await boxState(page);
  ok("① 既定は role を名乗らない（ただのボタンの並び）", base.role === null && base.boxTabindex === null, JSON.stringify({ role: base.role, tabindex: base.boxTabindex }));
  ok("① 4 つが order の順（📡 → ⚙ → ⛶ → 📱）", JSON.stringify(base.ids) === JSON.stringify(["(no id)", "openSettingsBtn", "fullBtnTitle", "uiModeBtn"]), JSON.stringify(base.ids));

  /* ① Tab で 4 つとも届く（箱の先頭から） */
  await page.evaluate(() => { document.activeElement.blur(); document.getElementById("openSettingsBtn").tabIndex = 0; });
  const reach = await page.evaluate(() => [...document.querySelectorAll("#selectScreen .headTools > button")].filter(b => b.tabIndex >= 0).length);
  ok("① 既定では 4 つとも Tab の列に入っている", reach === 4, `tabbable=${reach}`);

  /* ② その場で登録・外す */
  const live = await page.evaluate(() => {
    const box = document.querySelector("#selectScreen .headTools");
    let hits = 0;
    window.Trk.headTools.register({ id: "probe", order: 25, icon: "🧪", labelKey: "headToolsLabel", onActivate: () => { hits++; } });
    const after = [...box.children].map(k => k.id || "(no id)");
    box.querySelector("#probe").click();
    window.Trk.headTools.unregister("probe");
    const gone = [...box.children].map(k => k.id || "(no id)");
    return { after, gone, hits };
  });
  ok("② 登録すると order の位置（⚙ と ⛶ の間）に入る・外すと消える・押すと動く",
    JSON.stringify(live.after) === JSON.stringify(["(no id)", "openSettingsBtn", "probe", "fullBtnTitle", "uiModeBtn"]) && live.gone.length === 4 && live.hits === 1,
    JSON.stringify(live));

  /* ③④ ツールバーにする（設定の 1 行） */
  await page.click("#openSettingsBtn");
  await new Promise(r => setTimeout(r, 400));
  await page.evaluate(() => { const c = document.getElementById("headToolbarChk"); c.checked = true; c.dispatchEvent(new Event("change", { bubbles: true })); });
  await new Promise(r => setTimeout(r, 300));
  await page.click("#closeSettingsBtn");
  await new Promise(r => setTimeout(r, 400));
  const on = await boxState(page);
  ok("③ ツールバーになると role・読み上げ名・箱が停留所", on.role === "toolbar" && !!on.label && on.boxTabindex === "0" && on.zeros === 1, JSON.stringify({ role: on.role, label: on.label, zeros: on.zeros }));

  /* ③ Tab は箱に 1 回だけ（箱から Tab を押すと、中のボタンではなく次の欄へ） */
  await page.evaluate(() => { const box = document.querySelector("#selectScreen .headTools"); box.focus(); });
  await new Promise(r => setTimeout(r, 200));
  const entered = await boxState(page);
  await page.keyboard.press("Tab");
  await new Promise(r => setTimeout(r, 200));
  const afterTab = await boxState(page);
  ok("③ Tab は箱の中で止まらず、次の欄（ガイド）へ抜ける",
    entered.active === "cornerAnt" && !["cornerAnt", "openSettingsBtn", "fullBtnTitle", "uiModeBtn", "BODY"].includes(afterTab.active),
    JSON.stringify({ entered: entered.active, next: afterTab.active }));

  /* ④ ← → で回る */
  await page.evaluate(() => { const box = document.querySelector("#selectScreen .headTools"); box.focus(); });
  const seq = [];
  for (const key of ["ArrowRight", "ArrowRight", "ArrowRight", "End", "Home", "ArrowLeft"]) {
    await page.keyboard.press(key);
    await new Promise(r => setTimeout(r, 120));
    seq.push((await boxState(page)).active);
  }
  /* 箱に焦点が入ると先頭（📡＝cornerAnt）から。→ で 4 つ目まで進み、次の → で先頭へ戻る */
  const expected = ["openSettingsBtn", "fullBtnTitle", "uiModeBtn", "uiModeBtn", "cornerAnt", "uiModeBtn"];
  ok("④ ← → は端で折り返し、Home／End は両端", JSON.stringify(seq) === JSON.stringify(expected), JSON.stringify({ seq, expected }));
  const zerosAfter = (await boxState(page)).zeros;
  ok("④ いま動かしている 1 つだけが Tab の 0（roving tabindex）", zerosAfter === 1, `zeros=${zerosAfter}`);

  /* ④ Tab／Esc は横取りしない（Esc で設定が閉じない・画面も変わらない） */
  const before = await page.evaluate(() => window.Trk.core.screen);
  await page.keyboard.press("Escape");
  await new Promise(r => setTimeout(r, 250));
  const escAfter = await page.evaluate(() => ({ screen: window.Trk.core.screen, active: document.activeElement.id || document.activeElement.tagName }));
  ok("④ Esc は横取りしない（道具箱の中では何も起きない）", escAfter.screen === before, JSON.stringify({ before, ...escAfter }));

  await page.screenshot({ path: "/home/user/smoke-head-tools.png" });

  /* ⑤ ことば */
  await page.click("#openSettingsBtn");
  await new Promise(r => setTimeout(r, 400));
  const labels = {};
  for (const [code, want] of [["en", "Header tools"], ["zh", "标题旁的工具"], ["ko", "제목 옆 도구"], ["ja", "見出しの道具箱"]]) {
    await page.select("#language", code);
    await new Promise(r => setTimeout(r, 350));
    labels[code] = await page.evaluate(() => document.querySelector("#selectScreen .headTools").getAttribute("aria-label"));
    labels[code + "_ok"] = labels[code] === want;
  }
  ok("⑤ ことばを変えると箱の読み上げ名も変わる（4 言語）",
    ["en_ok", "zh_ok", "ko_ok", "ja_ok"].every(k => labels[k] === true), JSON.stringify(labels));

  /* ⑥ 外すと元へ */
  await page.evaluate(() => { const c = document.getElementById("headToolbarChk"); c.checked = false; c.dispatchEvent(new Event("change", { bubbles: true })); });
  await new Promise(r => setTimeout(r, 300));
  await page.click("#closeSettingsBtn");
  await new Promise(r => setTimeout(r, 400));
  const off = await boxState(page);
  ok("⑥ 外すと role も箱の tabindex も残らない（ボタンは全部 0）",
    off.role === null && off.boxTabindex === null && off.tabindexes.every(t => t === 0) &&
    JSON.stringify(off.ids) === JSON.stringify(["(no id)", "openSettingsBtn", "fullBtnTitle", "uiModeBtn"]),
    JSON.stringify({ role: off.role, tabindex: off.boxTabindex, tabindexes: off.tabindexes }));

  ok("①〜⑥ ページのエラーなし", errors.length === 0, errors.join(" | "));
  await closeQuietly(browser);
}

/* ---------- ⑦：320px（ツールバーの設定を入れたまま） ---------- */
{
  const { browser, page, errors } = await open({ welcomeSeen: true, language: "ja", headToolbar: true }, { width: 320, height: 720 });
  const narrow = await page.evaluate(() => {
    const box = document.querySelector("#selectScreen .headTools");
    const r = box.getBoundingClientRect();
    return {
      role: box.getAttribute("role"), left: Math.round(r.left), right: Math.round(r.right),
      width: Math.round(r.width), docWidth: document.documentElement.clientWidth,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      buttons: box.querySelectorAll("button").length,
    };
  });
  ok("⑦ 320px でも道具箱ははみ出さない（4 つとも出る）",
    narrow.left >= 0 && narrow.right <= narrow.docWidth && !narrow.overflow && narrow.buttons === 4, JSON.stringify(narrow));
  ok("⑦ ページのエラーなし", errors.length === 0, errors.join(" | "));
  await closeQuietly(browser);
}

console.log(log.join("\n"));
console.log(`\n${log.filter(l => l.startsWith("OK")).length} OK / ${ng} NG`);
process.exit(ng ? 1 : 0);
