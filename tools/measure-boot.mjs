#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔬 trk358：初期読み込みを**測る**（BACKLOG M5 の「まず計測」）。

   `npm run check` には入れません（Chromium が要るため）。数字だけを出し、判定はしません。

   何を測るか（人が待つ時間に効く順）:
     ① 殻の重さ＝index.html が**そのまま**読む CSS・JS（合計・gzip・上位 15 個）
     ② 実際の通信＝本物のブラウザで、初回に落ちてくる物の数とバイト数（種別ごと）
     ③ 人が待つ時間＝DOMContentLoaded／load／**画面に最初の絵が出るまで**（FCP）
     ④ 起動の内訳＝どのファイルの実行に何 ms かかったか（PerformanceResourceTiming の duration）
     ⑤ 重い順＝実際に落ちてきた物を転送量の多い順（Content-Length）

   走らせ方（tools/smoke/README.md §1 の準備が済んでいれば、そのまま）:
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \
       node /path/to/repo/tools/measure-boot.mjs --url=http://127.0.0.1:8770/index.html
     --runs=3 で中央値を取れます（既定 1）。--json=out.json で書き出し。
     --cpu=4 で CPU を 4 倍遅く見る（trk361。既定は 1＝絞らない）。**安い端末の代わり**の物差しです。
       ⚠ この機械の CPU は速いので、そのまま測ると「大きいファイルを分けても差が出ない」ことがあります
         （trk361 で実測：library.js 347 KB のコンパイル 8 ms・i18n.js 269 KB で 8 ms）。
         絞ると、**同じ差が何倍にも見える**ので、分ける値打ちがあるかを先に見られます。
     --repo=<リポジトリの根>（既定はこの道具の親。cwd から走らせても殻を数えられる）

   ⚠ この環境の数字は**この機械のもの**です（2 コア・ヘッドレス Chromium・localhost）。
     実機（iPhone）の数字とは違いますが、**どのファイルが重いか**は同じように出ます。
*/
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const hit = args.find(a => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return dflt;
  return hit.includes("=") ? hit.slice(hit.indexOf("=") + 1) : true;
};
const URL_ = String(opt("url", "http://127.0.0.1:8770/index.html"));
const RUNS = Math.max(1, Number(opt("runs", 1)) || 1);
const CPU_RATE = Math.min(20, Math.max(1, Number(opt("cpu", 1)) || 1));   /* trk361：1＝絞らない */
const JSON_OUT = opt("json", null);
/* 殻を数える根は「index.html がある所」を順に探す（cwd から走らせても当たるように） */
const SELF_DIR = path.dirname(fs.realpathSync(process.argv[1] || ""));
function pickRoot() {
  const cands = [String(opt("repo", "")), process.env.MEASURE_REPO || "", process.cwd(), path.resolve(SELF_DIR, ".."), SELF_DIR]
    .filter(Boolean);
  for (const c of cands) { try { if (fs.existsSync(path.join(c, "index.html"))) return c; } catch (_) {} }
  return "";
}
const ROOT = pickRoot();
if (!ROOT) {
  console.error("index.html が見つかりません。--repo=<リポジトリの根> か MEASURE_REPO で教えてください。");
  process.exit(2);
}
const HTML = path.join(ROOT, "index.html");

/* ---------- ① 殻の重さ（静的に読む） ---------- */
function shellWeight() {
  const html = fs.readFileSync(HTML, "utf8");
  /* コメントアウトされた読み込み（`<!-- <script src="…"> -->`）は数えない */
  const live = html.replace(/<!--[\s\S]*?-->/g, "");
  const refs = new Set();
  for (const m of live.matchAll(/<script\b[^>]*\bsrc=["']([^"'#?]+)["']/gi)) refs.add(m[1]);
  for (const m of live.matchAll(/<link\b[^>]*\bhref=["']([^"'#?]+)["']/gi)) {
    if (/\.(css|woff2?|png|svg)$/i.test(m[1])) refs.add(m[1]);
  }
  const rows = [];
  for (const ref of refs) {
    const file = path.join(ROOT, ref);
    if (!fs.existsSync(file)) continue;
    const buf = fs.readFileSync(file);
    rows.push({
      file: ref,
      raw: buf.length,
      gzip: zlib.gzipSync(buf, { level: 9 }).length,
    });
  }
  rows.sort((a, b) => b.raw - a.raw);
  const sum = k => rows.reduce((n, r) => n + r[k], 0);
  return { count: rows.length, raw: sum("raw"), gzip: sum("gzip"), top: rows.slice(0, 15), htmlRaw: Buffer.byteLength(html) };
}

/* ---------- ②〜④ 実ブラウザ ---------- */
/* puppeteer は**置いてある所**から読む（リポジトリは依存ゼロのまま）。MODULES= で上書き可。 */
async function loadPuppeteer() {
  const dirs = [process.env.MODULES, "/tmp/browser", SELF_DIR, ROOT].filter(Boolean);
  for (const d of dirs) {
    try {
      return {
        puppeteer: (await import(pathToFileURL(path.join(d, "puppeteer-core/lib/esm/puppeteer/puppeteer-core.js")).href)).default,
        chromium: (await import(pathToFileURL(path.join(d, "@sparticuz/chromium/build/esm/index.js")).href)).default,
      };
    } catch (_) {}
  }
  for (const d of dirs) {
    try {
      const { createRequire } = await import("node:module");
      const req = createRequire(path.join(d, "noop.js"));
      return { puppeteer: req("puppeteer-core"), chromium: req("@sparticuz/chromium") };
    } catch (_) {}
  }
  return null;
}
const loaded = await loadPuppeteer();
const puppeteer = loaded && loaded.puppeteer;
const chromium = loaded && loaded.chromium;
if (!puppeteer || !chromium) {
  console.error("puppeteer-core / @sparticuz/chromium が見つかりません（tools/smoke/README.md §1。MODULES=/tmp/browser でも可）。");
  process.exit(2);
}

const exe = await chromium.executablePath();
const runs = [];
for (let i = 0; i < RUNS; i++) {
  const browser = await puppeteer.launch({
    executablePath: exe,
    args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"],
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    /* 🔬 trk361：--cpu=N で CPU を N 倍遅く見る（安い端末の代わり）。既定は絞らない */
    if (CPU_RATE > 1) { const cdp = await page.createCDPSession(); await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_RATE }); }
    /* 毎回まっさら（キャッシュ無し）で測る */
    await page.setCacheEnabled(false);
    await page.evaluateOnNewDocument(() => {
      try { localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify({ welcomeSeen: true, language: "ja" })); } catch (_) {}
    });
    const transfers = [];
    const sizeOf = new Map();
    page.on("response", async res => {
      try {
        const req = res.request();
        const headers = res.headers();
        const len = Number(headers["content-length"] || 0);
        const short = res.url().replace(/^https?:\/\/[^/]+/, "").replace(/^\/?(trk-files\/)?/, "");
        sizeOf.set(short, len);
        transfers.push({ url: res.url(), type: req.resourceType(), status: res.status(), bytes: len });
      } catch (_) {}
    });
    const t0 = Date.now();
    await page.goto(URL_, { waitUntil: "load" });
    const loadMs = Date.now() - t0;
    await new Promise(r => setTimeout(r, 1200));

    const inPage = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0] || {};
      const paint = performance.getEntriesByType("paint").map(p => ({ name: p.name, at: Math.round(p.startTime) }));
      const res = performance.getEntriesByType("resource").map(r => ({
        name: r.name.replace(location.origin, "").replace(/^\/?(trk-files\/)?/, ""),
        type: r.initiatorType,
        start: Math.round(r.startTime),
        dur: Math.round(r.duration),
        size: r.transferSize || 0,
        decoded: r.decodedBodySize || 0,
      }));
      /* サイズは response の Content-Length を後で重ねる（decoded は cache 無効時に 0） */
      for (const r of res) r.bytes = (window.__trkSizes && window.__trkSizes[r.name]) || r.decoded || 0;
      return {
        domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0),
        load: Math.round(nav.loadEventEnd || 0),
        paint,
        resources: res,
        heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
      };
    });

    /* response の実サイズをページへ渡してから、もう一度まとめ直す（遅れて届く物があるため） */
    const sizes = {}; for (const [k, v] of sizeOf) sizes[k] = v;
    await page.evaluate(m => { window.__trkSizes = m; }, sizes);
    const sized = await page.evaluate(() => performance.getEntriesByType("resource").map(r => {
      const name = r.name.replace(location.origin, "").replace(/^\/?(trk-files\/)?/, "");
      return { name, dur: Math.round(r.duration), bytes: (window.__trkSizes && window.__trkSizes[name]) || r.decodedBodySize || 0 };
    }));
    const byType = {};
    for (const t of transfers) {
      const k = t.type || "other";
      byType[k] = byType[k] || { n: 0, bytes: 0 };
      byType[k].n += 1;
      byType[k].bytes += t.bytes;
    }
    const slowest = [...sized].sort((a, b) => b.dur - a.dur).slice(0, 12);
    const biggest = [...sized].sort((a, b) => b.bytes - a.bytes).slice(0, 12);
    runs.push({
      loadMs,
      domContentLoaded: inPage.domContentLoaded,
      load: inPage.load,
      fcp: (inPage.paint.find(p => p.name === "first-contentful-paint") || {}).at ?? null,
      requests: transfers.length,
      transferredBytes: transfers.reduce((n, t) => n + t.bytes, 0),
      byType,
      slowest,
      biggest,
      heap: inPage.heap,
    });
  } finally {
    try { browser.process()?.kill("SIGKILL"); } catch (_) {}
  }
}

const median = key => {
  const v = runs.map(r => r[key]).filter(x => typeof x === "number").sort((a, b) => a - b);
  if (!v.length) return null;
  return v[Math.floor(v.length / 2)];
};
const kb = n => `${(n / 1024).toFixed(1)} KB`;
const mb = n => `${(n / 1048576).toFixed(2)} MB`;

const shell = shellWeight();
console.log(`🔬 初期読み込みの計測（${URL_}${CPU_RATE > 1 ? `・CPU ${CPU_RATE} 倍遅く` : ""}）`);
console.log(`\n① 殻の重さ（index.html がそのまま読む物・静的）`);
console.log(`   ファイル ${shell.count} 本・${mb(shell.raw)}（gzip ${mb(shell.gzip)}）＋ index.html ${kb(shell.htmlRaw)}`);
for (const r of shell.top) {
  console.log(`     ${kb(r.raw).padStart(9)}  gzip ${kb(r.gzip).padStart(9)}  ${r.file}`);
}
const r0 = runs[Math.floor(runs.length / 2)];
console.log(`\n② 実際の通信（初回・キャッシュ無し・${RUNS} 回の中央値）`);
console.log(`   要求 ${r0.requests} 本・転送 ${mb(r0.transferredBytes)}`);
for (const [k, v] of Object.entries(r0.byType).sort((a, b) => b[1].bytes - a[1].bytes)) {
  console.log(`     ${k.padEnd(10)} ${String(v.n).padStart(3)} 本・${mb(v.bytes)}`);
}
console.log(`\n③ 人が待つ時間（FCP＝最初の絵が出るまで）`);
console.log(`   FCP ${median("fcp")} ms ／ DOMContentLoaded ${median("domContentLoaded")} ms ／ load ${median("load")} ms ／ JS ヒープ ${r0.heap} MB`);
console.log(`\n④ 起動の内訳（実行に時間がかかった順・同じ回）`);
for (const r of r0.slowest) {
  console.log(`   ${String(r.dur).padStart(5)} ms  ${kb(r.bytes).padStart(9)}  ${r.name}`);
}
console.log(`\n⑤ 重い順（転送量・同じ回）`);
for (const r of r0.biggest) {
  console.log(`   ${kb(r.bytes).padStart(9)}  ${r.name}`);
}

if (JSON_OUT && JSON_OUT !== true) {
  fs.writeFileSync(String(JSON_OUT), JSON.stringify({ url: URL_, runs: RUNS, shell, measured: runs }, null, 1) + "\n");
  console.log(`\n結果を書き出しました: ${JSON_OUT}`);
}
