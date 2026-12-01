#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
/* 🧪 trk356：axe-core を**実ブラウザ**で当てて、読み上げ・色の点検をやり直す道具。

   `npm run check` には**入れません**（Chromium と axe-core が要るため）。点検は「毎回」ではなく
   「ときどき」なので、`docs/QUALITY-CHECKS.md` の記録と一緒に使います。

   準備（リポジトリの外に置く＝依存ゼロを保つ）:
     mkdir -p /tmp/axe && cd /tmp/axe && npm pack axe-core && tar xzf axe-core-*.tgz
     cp package/axe.min.js /tmp/browser/axe.min.js
     # puppeteer-core と @sparticuz/chromium は tools/smoke/README.md §1 と同じ物を使います

   走らせる:
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \
       node /path/to/repo/tools/axe-audit.mjs --url=http://127.0.0.1:8770/index.html
     # axe.min.js の場所は AXE_PATH、結果の JSON は --json=out.json で変えられます

   何を見るか:
     ① 起動したままの画面（`--main-only` で設定画面を飛ばす）
     ② ⚙ 設定を開き、中の `<details>` を**全部開いて**から（axe は閉じた中身を飛ばすため）
   出た違反は、`docs/QUALITY-CHECKS.md` §2（直したもの）／§3（直さないと決めたもの）に照らします。
   「直さない」と決めた規則は `--allow=region,landmark-one-main` で外せます（結果には残ります）。
*/
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const hit = args.find(a => a === `--${name}` || a.startsWith(`--${name}=`));
  if (!hit) return dflt;
  return hit.includes("=") ? hit.slice(hit.indexOf("=") + 1) : true;
};

const URL_ = String(opt("url", "http://127.0.0.1:8770/index.html"));
const AXE_PATH = String(process.env.AXE_PATH || "/tmp/browser/axe.min.js");
const JSON_OUT = opt("json", null);
const MAIN_ONLY = opt("main-only", false) === true;
const ALLOW = String(opt("allow", "") || "").split(",").map(s => s.trim()).filter(Boolean);

let puppeteer, chromium;
try {
  puppeteer = (await import("puppeteer-core")).default;
  chromium = (await import("@sparticuz/chromium")).default;
} catch (_) {
  console.error("puppeteer-core / @sparticuz/chromium が要ります（tools/smoke/README.md §1 の準備）。");
  process.exit(2);
}
if (!fs.existsSync(AXE_PATH)) {
  console.error(`axe が見つかりません: ${AXE_PATH}（--axe=… か AXE_PATH で指定。上の「準備」を参照）`);
  process.exit(2);
}
const AXE = fs.readFileSync(AXE_PATH, "utf8");
const axeVersion = (AXE.match(/axe\.version\s*=\s*"([^"]+)"/) || JSON.parse(
  fs.readFileSync(path.join(path.dirname(AXE_PATH), "axe-version.json"), "utf8").trim() || "{}") || {}).toString?.() || "";
const version = (() => {
  const m = AXE.match(/version\s*:\s*"([0-9]+\.[0-9]+\.[0-9]+)"/);
  return m ? m[1] : (axeVersion || "(不明)");
})();

const exe = await chromium.executablePath();
const browser = await puppeteer.launch({
  executablePath: exe,
  args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"],
  headless: true,
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 1000 });
/* 最初の案内（welcome）は邪魔なので消しておく（消せなくても点検は続く） */
await page.evaluateOnNewDocument(() => {
  try { localStorage.setItem("shadow_taiko_preferences_v2", JSON.stringify({ welcomeSeen: true, language: "ja" })); } catch (_) {}
});
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));

await page.goto(URL_, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 3000));

const out = await page.evaluate(async (axeSrc, mainOnly) => {
  await new Promise(resolve => {
    const s = document.createElement("script");
    s.textContent = axeSrc;
    s.onload = resolve;
    document.head.append(s);
    setTimeout(resolve, 800);
  });
  if (!window.axe) return { error: "axe を読み込めませんでした" };

  const brief = r => r.violations.map(v => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.length,
    samples: v.nodes.slice(0, 4).map(n => ({
      target: (n.target || []).join(" ").slice(0, 120),
      message: (n.any[0]?.message || n.all[0]?.message || "").slice(0, 260),
      data: n.any[0]?.data || null,
    })),
  }));

  const res = { axeVersion: window.axe.version, main: brief(await window.axe.run(document, { resultTypes: ["violations"] })) };
  if (!mainOnly) {
    try { window.Trk.core.openSettings(); } catch (_) {}
    await new Promise(r => setTimeout(r, 700));
    for (const d of document.querySelectorAll("#settingsScreen details")) d.open = true;
    await new Promise(r => setTimeout(r, 500));
    res.settings = brief(await window.axe.run(document, { resultTypes: ["violations"] }));
  }
  return res;
}, AXE, MAIN_ONLY);

if (out.error) {
  console.error(out.error);
  process.exit(2);
}

/* ---- 並べて出す ---- */
const summarize = (name, list) => {
  if (!list) return;
  const hitting = list.filter(v => !ALLOW.includes(v.id));
  console.log(`\n${name}: ${list.length} 種類の違反（うち許容していないもの ${hitting.length}）`);
  for (const v of list) {
    const tag = ALLOW.includes(v.id) ? "（許容）" : "";
    console.log(`  ${ALLOW.includes(v.id) ? "·" : "!"} ${v.id} — ${v.impact}${tag}・${v.nodes} か所`);
    for (const s of v.samples) {
      console.log(`      ${s.target}`);
      if (s.message) console.log(`        ${s.message}`);
    }
  }
};
console.log(`🧪 axe-core ${out.axeVersion}（実ブラウザ）／${URL_}`);
summarize("起動したままの画面", out.main);
summarize("⚙ 設定（中の details を全部開いた状態）", out.settings);
if (errors.length) console.log(`\n⚠ ページのエラー ${errors.length} 件: ${errors.join(" | ")}`);

if (JSON_OUT && JSON_OUT !== true) {
  fs.writeFileSync(String(JSON_OUT), JSON.stringify({ url: URL_, axe: out.axeVersion, allow: ALLOW, ...out, pageErrors: errors }, null, 1) + "\n");
  console.log(`\n結果を書き出しました: ${JSON_OUT}`);
}

await browser.close();
const bad = [out.main, out.settings].filter(Boolean)
  .flatMap(l => l.filter(v => !ALLOW.includes(v.id))).length;
process.exit(bad ? 1 : 0);
