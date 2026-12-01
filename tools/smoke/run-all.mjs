#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
/* 🧪 trk353：`tools/smoke/*.mjs` を**順に 1 本ずつ**流して、結果だけを並べる。

   なぜ要るか
     ブラウザ確認（smoke）は 24 本に増えましたが、1 本ずつコピーして `node` を叩いていました。
     ・どの本が要る env（SMOKE_BASE／BUILD／VARIANT_DATE…）を知らないと落ちる
     ・**前の本が残した Chromium がこの環境（2 コア）を塞ぎ、次の本が固まる**（実際に踏みました）
     ・結果が各本の標準出力に散らばる
   ここでは**1 本ずつ別の node で**流し、間で残りを掃除し、`OK`／`NG`／`timeout`／`skip` と所要秒だけを並べます。

   使い方（puppeteer と Chromium が入っている `/tmp/browser` から）
     cp /home/user/trk/tools/smoke/run-all.mjs /tmp/browser/run-all.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \\
       SMOKE_REPO=/home/user/trk SMOKE_BASE=http://127.0.0.1:8770 timeout 3000 node run-all.mjs

   選択肢
     --only=a,b            この本だけ（ファイル名の一部でよい）
     --skip=a,b            この本を除く
     --list                何を流すかだけ出す（流さない）
     --keep-going          途中で落ちても最後まで流す（既定）。`--stop` で最初の NG で止める
     SMOKE_TIMEOUT=秒      1 本あたりの上限（既定 300）
     SMOKE_LOG=1          各本の標準出力もそのまま出す

   ⚠ そのまま流すと**数十分**かかります（Chromium を 24 回起動するため）。まず `--only=` で 1〜2 本試してください。
*/
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

const REPO = path.resolve(process.env.SMOKE_REPO || "/home/user/trk");
const SMOKE_DIR = path.join(REPO, "tools/smoke");
const TIMEOUT = Number(process.env.SMOKE_TIMEOUT || 300) * 1000;
const SHOW_LOG = process.env.SMOKE_LOG === "1";

/* その本が要る env と、要らなければ流さない理由。
   ここに無い本は「SMOKE_BASE だけ」で流せる物として扱う。 */
const NEEDS = {
  "dist-smoke.mjs": {
    env: ["BUILD", "VARIANT_DATE"],
    why: "配布 ZIP を展開した先を配信していること（SMOKE_DIST_BASE）",
    hint: "README §26 の手順で ZIP を作り、`--name=…-2026-12-01g` で展開した先を配ること",
    /* 配布物は**別の根**（例：8781）で配る。SMOKE_BASE をそちらへ向けると、
       ソースを見る本が全部「アプリが無い」で落ちる（trk353 で実際に踏んだ）。 */
    base: "SMOKE_DIST_BASE",
  },
  "lightweight-guide-smoke.mjs": {
    env: ["VARIANT_DATE"],
    why: "配布 ZIP（軽量版）を展開した先を配信していること（SMOKE_DIST_BASE）",
    hint: "README §29。ZIP を作り、`--name=…-2026-12-01g` で /tmp/g/{full,slim} に展開して配る",
    base: "SMOKE_DIST_BASE",
  },
};
/* 既定で流さない本（理由つき）。--only= で名指しすれば流す */
const OPTIONAL = {
  "remodern-dev-paint-smoke.mjs": "開発用の切り替え（未確認の作品に色を当てる）を入れた状態が要る",
  "remodern-paint-skin-smoke.mjs": "スキンを当てた状態が要る（trk305 以降の見た目）",
};

const args = process.argv.slice(2);
const opt = name => {
  const hit = args.find(a => a === `--${name}` || a.startsWith(`--${name}=`));
  return hit ? (hit.includes("=") ? hit.slice(hit.indexOf("=") + 1) : true) : null;
};
const only = opt("only") ? String(opt("only")).split(",").map(s => s.trim()).filter(Boolean) : null;
const skip = opt("skip") ? String(opt("skip")).split(",").map(s => s.trim()).filter(Boolean) : [];
const listOnly = opt("list") === true;
const stopOnFirst = opt("stop") === true;

if (!fs.existsSync(SMOKE_DIR)) {
  console.error(`smoke の置き場が見つかりません: ${SMOKE_DIR}（SMOKE_REPO を渡してください）`);
  process.exit(2);
}

/* pupetter と Chromium は**リポジトリの外**（例：/tmp/browser）に入れる約束（README §1）。
   各本は `import "puppeteer-core"` するので、**この道具の居る所**（＝cwd）から解決できる必要があります。
   そこで各本を cwd/.smoke-run/ に写してから流します（README の `cp … /tmp/browser/x.mjs` と同じ事）。 */
const WORK = path.join(process.cwd(), ".smoke-run");
async function preflight() {
  const missing = [];
  for (const pkg of ["puppeteer-core", "@sparticuz/chromium"]) {
    let ok = false;
    try { await import(pkg); ok = true; } catch (_) { ok = false; }
    if (!ok) missing.push(pkg);
  }
  if (!missing.length) return true;
  console.error(`⚠ ${missing.join(" / ")} が見つかりません（この道具は ${process.cwd()} から解決します）。`);
  console.error("  tools/smoke/README.md §1 の準備をしてから、/tmp/browser などで流してください:");
  console.error("    mkdir -p /tmp/browser && cd /tmp/browser && npm install --silent @sparticuz/chromium@141 puppeteer-core@24");
  console.error("    LD_LIBRARY_PATH=/tmp/al2023x/lib node run-all.mjs …");
  return false;
}

const files = fs.readdirSync(SMOKE_DIR).filter(f => f.endsWith(".mjs") && f !== "run-all.mjs").sort();
const wanted = files.filter(f => {
  if (only) return only.some(s => f.includes(s));
  if (skip.some(s => f.includes(s))) return false;
  return !(f in OPTIONAL);
});
if (!wanted.length) {
  console.error("流す本がありません（--only= の綴りを確かめてください）");
  process.exit(2);
}

/* 前の本が残した Chromium を落とす。⚠ この環境（2 コア）では残ると**次の本が固まる**。
   自分自身のコマンド行に当たらないよう、文字クラスで書く（`pkill -f` の定番）。

   trk353 で分かったこと：**時間切れで子を殺しても、孫の Chromium は生き残る**。
   96 個の使い捨てプロファイル（`/tmp/puppeteer_dev_chrome_profile-*`）と `/tmp` 5.9GB が溜まり、
   そのあとの本が「起動はするが `browser.close()` が返らない」形で固まりました。
   なので ①子は**自分のプロセス群**で起こし、時間切れは**群ごと**殺す ②使い捨てプロファイルも消す。 */
function sweepChromium() {
  try { spawnSync("pkill", ["-9", "-f", "tmp/chromiu[m]"], { stdio: "ignore" }); } catch (_) {}
  /* puppeteer が作った使い捨てプロファイル（終了時に消えるはずの物）を片付ける */
  try {
    const dir = "/tmp";
    for (const name of fs.readdirSync(dir)) {
      if (!name.startsWith("puppeteer_dev_chrome_profile-")) continue;
      try { fs.rmSync(path.join(dir, name), { recursive: true, force: true }); } catch (_) {}
    }
  } catch (_) {}
}
/* 子の**プロセス群ごと**止める（Chromium は孫で動いている） */
function killTree(child) {
  try { process.kill(-child.pid, "SIGKILL"); } catch (_) {}
  try { child.kill("SIGKILL"); } catch (_) {}
}

function runOne(file) {
  return new Promise(resolve => {
    const started = Date.now();
    /* cwd に写してから流す（依存の解決先を cwd にそろえる） */
    fs.mkdirSync(WORK, { recursive: true });
    const copy = path.join(WORK, file);
    fs.copyFileSync(path.join(SMOKE_DIR, file), copy);
    /* その本だけ別の配信根を使う（dist-smoke → SMOKE_DIST_BASE） */
    const needBase = NEEDS[file] && NEEDS[file].base ? process.env[NEEDS[file].base] : "";
    const env = needBase ? { ...process.env, SMOKE_BASE: needBase } : { ...process.env };
    const child = spawn(process.execPath, [copy], {
      cwd: process.cwd(),
      env,
      stdio: ["ignore", "pipe", "pipe"],
      detached: true,     /* 群ごと止められるように（killTree） */
    });
    let out = "", err = "";
    const cap = (buf, into) => { const s = buf.toString(); return into.length > 200_000 ? into : into + s; };
    child.stdout.on("data", d => { out = cap(d, out); if (SHOW_LOG) process.stdout.write(d); });
    child.stderr.on("data", d => { err = cap(d, err); if (SHOW_LOG) process.stderr.write(d); });
    const timer = setTimeout(() => {
      killTree(child);
      resolve({ file, state: "timeout", ms: Date.now() - started, out, err });
    }, TIMEOUT);
    child.on("close", code => {
      clearTimeout(timer);
      const state = code === 0 ? "OK" : "NG";
      resolve({ file, state, code, ms: Date.now() - started, out, err });
    });
    child.on("error", error => {
      clearTimeout(timer);
      resolve({ file, state: "error", ms: Date.now() - started, out, err: String(error) });
    });
  });
}

/* 各本のまとめ行（`OK ① …` や `1 NG`）から、OK/NG の数を拾う */
function tally(text) {
  const okN = (text.match(/^OK /gm) || []).length;
  const ngN = (text.match(/^NG /gm) || []).length;
  return { okN, ngN };
}

if (listOnly) {
  console.log(`流す本: ${wanted.length}`);
  for (const f of wanted) console.log(`  ${f}${NEEDS[f] ? `（要 ${NEEDS[f].env.join("・")}）` : ""}`);
  const rest = files.filter(f => !wanted.includes(f));
  if (rest.length) { console.log("\n流さない本:"); for (const f of rest) console.log(`  ${f}${OPTIONAL[f] ? `（${OPTIONAL[f]}）` : ""}`); }
  process.exit(0);
}

if (!(await preflight())) process.exit(2);

/* SMOKE_BASE の根に **アプリ（index.html）** が居るか。居ないまま流すと、20 本が一斉に
   「アプリが無い」で落ちて、原因が分かりにくい（trk353 で実際に踏んだ）。 */
const APP_BASE = (process.env.SMOKE_BASE || "http://127.0.0.1:8770").replace(/\/$/, "");
if (!listOnly) {
  let ok = false;
  try {
    const res = await fetch(`${APP_BASE}/index.html`, { method: "GET" });
    ok = res.ok;
  } catch (_) { ok = false; }
  if (!ok) {
    console.error(`⚠ ${APP_BASE}/index.html が読めません。アプリを配っている根を SMOKE_BASE にしてください。`);
    console.error("  cd /home/user/trk && python3 -m http.server 8770 --bind 0.0.0.0   （別のプロセスで）");
    console.error("  配布 ZIP を見る dist-smoke は SMOKE_DIST_BASE で別に渡します（README §26）。");
    process.exit(2);
  }
}

const results = [];
console.log(`🧪 ${wanted.length} 本を順に流します（1 本 ${TIMEOUT / 1000} 秒まで・repo=${REPO}）\n`);
for (const file of wanted) {
  const need = NEEDS[file];
  const missing = need ? need.env.filter(k => !process.env[k]) : [];
  if (need && need.base && !process.env[need.base]) missing.push(need.base);
  if (missing.length) {
    results.push({ file, state: "skip", why: `${missing.join("・")} が無い（${need.why}）`, hint: need.hint });
    console.log(`⏭  ${file} — skip（${missing.join("・")} が無い）`);
    continue;
  }
  sweepChromium();
  process.stdout.write(`▶  ${file} … `);
  const r = await runOne(file);
  sweepChromium();
  const t = tally(r.out);
  const secs = (r.ms / 1000).toFixed(0);
  const note = r.state === "OK" ? "" : `（${t.ngN} NG${r.state === "timeout" ? "・時間切れ" : ""}）`;
  console.log(`${r.state === "OK" ? "✅" : r.state === "timeout" ? "⏱" : "❌"} ${secs}s${note}`);
  results.push({ ...r, ...t });
  if (r.state !== "OK" && !SHOW_LOG) {
    /* 失敗した本だけ、**読むべき数行**を出す（全文は SMOKE_LOG=1）。
       trk353：最初は stderr の末尾（＝スタックの底）だけを出していたので、
       肝心の**例外の文**が見えませんでした。NG の行 → 例外の文 → 出力の末尾、の順に出します。 */
    const lines = [];
    const ngLines = r.out.split("\n").filter(l => /^(NG |not ok |✗ )/.test(l)).slice(0, 6);
    if (ngLines.length) lines.push(...ngLines);
    const errFirst = r.err.split("\n").filter(l => l.trim() && !/^\s+at /.test(l)).slice(0, 3);
    if (r.state === "NG" && errFirst.length) lines.push(...errFirst);
    const outTail = r.out.trim() ? r.out.trim().split("\n").slice(-3) : [];
    if (!ngLines.length && outTail.length) lines.push(...outTail);
    if (lines.length) console.log([...new Set(lines)].map(l => "    " + l.slice(0, 200)).join("\n"));
  }
  if (r.state !== "OK" && stopOnFirst) break;
}

const bad = results.filter(r => ["NG", "error", "timeout"].includes(r.state));
const skipped = results.filter(r => r.state === "skip");
console.log("\n──────── まとめ ────────");
for (const r of results) {
  const marks = r.okN != null ? `  OK ${r.okN} / NG ${r.ngN}` : "";
  console.log(`  ${r.state.padEnd(7)} ${r.file}${marks}${r.why ? `  — ${r.why}` : ""}`);
}
console.log(`\n${results.length - bad.length - skipped.length} 本 OK・${bad.length} 本 NG・${skipped.length} 本 skip`);
if (skipped.length) for (const r of skipped) console.log(`  ⏭ ${r.file}: ${r.why}${r.hint ? `\n     → ${r.hint}` : ""}`);
try { fs.rmSync(WORK, { recursive: true, force: true }); } catch (_) {}
console.log(`\n${bad.length ? "❌ 失敗あり" : "✅ 全部通りました"}`);
process.exit(bad.length ? 1 : 0);
