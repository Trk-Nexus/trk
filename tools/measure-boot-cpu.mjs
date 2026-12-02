/* ✨ trk365：起動の重さを、**同じ物差しで何度でも測り直せる**形にした道具。
 *
 * なぜ：trk358〜364 の計測は、その場のスクリプト（/tmp に置いた使い捨て）で走らせていました。
 *      「どの数字が、どの版のときのものか」が残らず、次の回に比べられません。
 *      ここでは **CPU を絞る倍率・画面の大きさ・測る項目**を決め打ちし、
 *      3 回の中央値で出します（1 回だけだと、この環境は ±10% ぶん振れます）。
 *
 * 使い方（このリポジトリのルートを配るサーバーが要ります）:
 *   1) 配る:   python3 -m http.server 8770 --bind 0.0.0.0     （ルートで）
 *   2) 用意:   npm i --no-save puppeteer-core @sparticuz/chromium   （このリポジトリの外でも可）
 *   3) 測る:   node tools/measure-boot-cpu.mjs --url=http://127.0.0.1:8770/index.html --cpu=8 --runs=3
 *
 * 出るもの（1 行が 1 回・最後に中央値）:
 *   nodes        … DOM の要素数（起動の重さの「量」）
 *   dcl / load   … DOMContentLoaded / load（ナビゲーションの計測）
 *   fcp          … 最初の描画
 *   layout/style/script/task … CDP の Performance 指標（レイアウト・スタイル・スクリプト・本処理）
 *   evaluate     … トレースの `EvaluateScript` の合計と、上位 3 ファイル
 *
 * ⚠ この機械（2 コア・ヘッドレス）は 1 回ごとの振れが大きいので、**中央値と幅**で見ます。
 *    実機（iPhone／Android）の体感は、この数字では分かりません。
 */
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";

const args = Object.fromEntries(process.argv.slice(2).map(a => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] === undefined ? true : m[2]] : [a, true];
}));
const URL_ = String(args.url || "http://127.0.0.1:8770/index.html");
const CPU = Number(args.cpu || 8);
const RUNS = Math.max(1, Number(args.runs || 3));
const VIEW = String(args.view || "390x844");

/* puppeteer-core / chromium は、このリポジトリの外（/tmp/browser など）にも置ける */
function load(name) {
  const roots = [process.cwd(), path.resolve(process.cwd(), ".."), "/tmp/browser"];
  for (const root of roots) {
    try { return createRequire(path.join(root, "noop.js"))(name); } catch (_) { /* 次 */ }
  }
  throw new Error(`${name} が見つかりません（npm i --no-save puppeteer-core @sparticuz/chromium）`);
}
const puppeteer = load("puppeteer-core");
const chromiumMod = load("@sparticuz/chromium");
const chromium = chromiumMod.default || chromiumMod;

const [w, h] = VIEW.split("x").map(Number);

async function once(browser) {
  const page = await browser.newPage();
  const cdp = await page.createCDPSession();
  const events = [];
  cdp.on("Tracing.dataCollected", e => { for (const v of e.value || []) events.push(v); });
  const traced = new Promise(r => cdp.on("Tracing.tracingComplete", r));
  await page.setCacheEnabled(false);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
  await cdp.send("Performance.enable");
  await cdp.send("Tracing.start", { categories: "devtools.timeline,blink,cc,v8,blink.user_timing", transferMode: "ReportEvents" });
  await page.goto(URL_, { waitUntil: "load", timeout: 120000 });
  await new Promise(r => setTimeout(r, 400));
  await cdp.send("Tracing.end");
  await traced;
  const { metrics } = await cdp.send("Performance.getMetrics");
  const m = Object.fromEntries(metrics.map(x => [x.name, x.value]));
  const nav = await page.evaluate(() => {
    const n = performance.getEntriesByType("navigation")[0] || {};
    const fcp = (performance.getEntriesByType("paint").find(p => p.name === "first-contentful-paint") || {}).startTime || 0;
    return { nodes: document.querySelectorAll("*").length, dcl: Math.round(n.domContentLoadedEventEnd || 0), load: Math.round(n.loadEventEnd || 0), fcp: Math.round(fcp) };
  });
  /* EvaluateScript をファイル別に */
  const byUrl = new Map();
  let sum = 0;
  for (const e of events) {
    if (e.ph !== "X" || e.name !== "EvaluateScript" || !e.dur) continue;
    const url = ((e.args && e.args.data && e.args.data.url) || "").replace(/^https?:\/\/[^/]+/, "") || "(inline)";
    byUrl.set(url, (byUrl.get(url) || 0) + e.dur / 1000);
    sum += e.dur / 1000;
  }
  const top = [...byUrl].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${Math.round(v)}ms`);
  await page.close();
  return {
    ...nav,
    layout: Math.round(m.LayoutDuration * 1000), style: Math.round(m.RecalcStyleDuration * 1000),
    script: Math.round(m.ScriptDuration * 1000), task: Math.round(m.TaskDuration * 1000),
    evaluate: Math.round(sum), top: top.join(" / "),
  };
}

const med = list => { const s = [...list].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };

const exe = await chromium.executablePath();
const browser = await puppeteer.launch({
  executablePath: exe, args: [...chromium.args, "--no-sandbox"], headless: "shell",
  defaultViewport: { width: w, height: h },
});
const rows = [];
try {
  for (let i = 0; i < RUNS; i++) {
    const r = await once(browser);
    rows.push(r);
    console.log("  " + JSON.stringify(r));
  }
} finally {
  await browser.close();
}
const keys = ["nodes", "dcl", "load", "fcp", "layout", "style", "script", "task", "evaluate"];
const summary = Object.fromEntries(keys.map(k => {
  const vals = rows.map(r => r[k]);
  return [k, { median: med(vals), min: Math.min(...vals), max: Math.max(...vals) }];
}));
console.log(`\n── 中央値（CPU×${CPU}・${VIEW}・${RUNS} 回）  url=${URL_}`);
for (const k of keys) console.log(`  ${k.padEnd(9)} ${String(summary[k].median).padStart(6)}  （${summary[k].min}〜${summary[k].max}）`);
if (args.json) {
  const out = String(args.json);
  fs.writeFileSync(out, JSON.stringify({ url: URL_, cpu: CPU, view: VIEW, runs: rows, summary }, null, 1));
  console.log(`\n── 書き出し: ${out}`);
}
