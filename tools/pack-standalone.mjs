#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
/* 📦 trk! の「手渡し用」ZIPを作る（2026-10-31・レビュー③の再発防止）

   なぜ要るか：
   2026-10-31 の手渡し用ZIPは、作業ディレクトリを .gitignore のつもりで除外しながら集めたため、
   `assets/vendor/@yohawing/three-mmd-loader@0.8.4/dist/` が丸ごと抜けた（`dist/` を除外する規則に
   引っかかった）。main と Pages には入っていたので、ZIPだけMMDが読めない状態だった。

   この道具は **git が追跡しているファイルだけ** を集める（`git ls-files`）。
   .gitignore の規則は関係しないので、`dist/` のような名前でも、追跡されていれば必ず入る。
   さらに、tools/vendor-lock.json の全ファイルと、index.html が参照するファイルが
   そろっているかを検査してからZIPにする。

   使い方：
     node tools/pack-standalone.mjs [--out=dist] [--date=2026-10-31T21:00:00Z] [--name=trk-standalone-2026-10-31]
     node tools/pack-standalone.mjs --check-only     （集める一覧と検査だけ。ZIPは作らない）

   ・形は配布ZIPと同じ「index.html＋README.txt＋trk-files/」（tools/prepare-release.mjs の
     LAUNCHER_HTML をそのまま使う）。
   ・開発用（tests/・tools/・.github/・package*.json・capacitor.config.ts・CONTRIBUTING.md）と、
     開発者向けの引き継ぎ文書（HANDOFF*・MIGRATIONS・REVIEW-REQUEST*・IPHONE-PWA-BRAINSTORM*）は入れない。
   ・音源は入れない（リポジトリにも入れていない）。 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { LAUNCHER_HTML, writeZip, checkLayout } from "./prepare-release.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* 入れないもの（リポジトリには在るが、使う人には要らない）。前後の / は付けない。
   ⚠ ここは **リポジトリの根からの名前** で見ること。`dist` を「どこかの階層の名前」で除外すると、
   assets/vendor/@yohawing/three-mmd-loader@0.8.4/dist/ のような **必要な dist まで落ちる**
   （2026-10-31 レビュー③がまさにこれだった）。 */
export const EXCLUDE_ROOTS = [".github", "tests", "tools", "node_modules", "dist", "release", "_site", "mobile-web", "variants"];
export const EXCLUDE_ANY_DIR = ["node_modules"];
export const EXCLUDE_FILES = ["package.json", "package-lock.json", "capacitor.config.ts", "CONTRIBUTING.md"];
export const EXCLUDE_DOCS = [
  "docs/HANDOFF.md", "docs/HANDOFF-ARCHIVE.md", "docs/HANDOFF-TRK.md", "docs/HANDOFF-TRK-STANDALONE.md",
  "docs/MIGRATIONS.md", "docs/REVIEW-REQUEST-2026-10-31.md", "docs/REVIEW-REQUEST-TRK258-2026-11-02.md",
  "docs/IPHONE-PWA-BRAINSTORM-2026-10-30.md"
];

/** そのファイルを配布物に入れるか（純粋な判断。テストで確かめる） */
export function includeRel(rel) {
  const clean = String(rel || "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (!clean || clean.endsWith("/")) return false;
  if (EXCLUDE_FILES.includes(clean)) return false;
  if (EXCLUDE_DOCS.includes(clean)) return false;
  const parts = clean.split("/");
  if (EXCLUDE_ROOTS.includes(parts[0])) return false;
  if (parts.slice(0, -1).some(part => EXCLUDE_ANY_DIR.includes(part))) return false;
  return true;
}

/* 🔎 trk353：配る ZIP が、**その版の中身**と食い違っていないか。
   版を上げる回は `sw.js`（CACHE）・`index.html`（trk-build）・`js/`・`css/` のどれかが必ず変わります。
   文書と見張りだけの回（例：trk352）は逆に**どれも変わりません**。そのときに ZIP を作り直すと、
   中身は前の版のまま `trk-build` だけ新しい番号になり、「配った物がその版」と嘘をつきます。
   ここでは「最初に変わったファイル」を git から読み、版を名乗る物が変わっているかを返します。
   ZIP は作りません（--check-only と同じ扱い）。 */
export function versionMarksChanged(from = "HEAD") {
  let out = "";
  try {
    out = execFileSync("git", ["-C", ROOT, "diff", "--name-only", from, "--"], { encoding: "utf8" });
  } catch (_) { return { known: false, changed: [] }; }
  const changed = out.split("\n").map(s => s.trim()).filter(Boolean);
  const marks = ["sw.js", "index.html", "package.json", "manifest.webmanifest"];
  return { known: true, changed, marked: changed.filter(rel => marks.includes(rel) || rel.startsWith("js/") || rel.startsWith("css/")) };
}

/** git が追跡しているファイルの一覧（.gitignore に左右されない） */
export function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return out.split("\0").filter(Boolean);
}

/** 集めた一覧から、配布物に入れるものを選ぶ */
export function pickFiles(files = trackedFiles()) {
  return files.filter(includeRel).sort();
}

/** index.html が参照しているファイル（相対のみ）を返す */
export function indexRefs(rel = "index.html") {
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const refs = new Set();
  for (const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"'#?]+)["']/gi)) refs.add(m[1]);
  for (const m of html.matchAll(/<link\b[^>]*\bhref=["']([^"'#?]+)["']/gi)) refs.add(m[1]);
  return [...refs].filter(ref => !/^[a-z][a-z0-9+.-]*:/i.test(ref) && !ref.startsWith("//"));
}

/* ---------- 🧩 trk335：2 つの配布（フル／軽量）を 1 つの道具で作る ----------
   M4（重さ）の結論は「コードを削る」ではなく「**選べるようにする**」でした。
     ・full … いまの配布（3D の部品と Lat式ミク同梱・自分のモデルも読める）＝25MB
     ・slim … 3D まわりを配らない＝約 6MB。2D のゲーム・プレイヤー・書斎はそのまま
   同じ道具・同じ形（index.html＋README.txt＋trk-files/）のまま、**入れる物だけ**を変えます。
   判断は下の 2 つの純粋な関数（variantFile / payloadProblems）に閉じ込めて、テストで確かめます。

   ⚠ slim では 3D の JavaScript も抜きます（`assets/vendor/three@…`・`@pixiv/…`・`@yohawing/…`）。
     そのぶん `index.html` の importmap は、**存在しない住所を指したまま**になりますが、害はありません：
     `three` を読むのは MMD／VRM の機能で、その import は必要になったときだけ走り（js/mmd.js・js/vrm.js）、
     失敗は理由の分かる文言（mmdNoEngine／vrmNoEngine）になります。トップレベルで import する
     ファイルがあると起動そのものが止まるので、**そこだけは検査で禁じます**（payloadProblems）。 */
export const VARIANTS = ["full", "slim"];
export const VARIANT_NOTES = {
  full: "全部入り（3D の部品と Lat式ミク同梱・自分のモデルも読める）",
  slim: "3D なし（約 6MB。2D のゲーム・プレイヤー・書斎はそのまま。同梱モデルと 3D の部品を配らない）"
};
/* 軽量配布で配らない「3D の部品」（vendor の中だけ）。mmd.js／vrm.js／frame-interp.js は
   **関数の中で** import() するので、部品が無くても起動は止まらない（理由の分かる文言になる）。
   ⚠ `js/` のファイルは落とさない（index.html が読むので、落とすと起動が止まる）。 */
export const SLIM_VENDOR_PREFIXES = ["assets/vendor/three@", "assets/vendor/@pixiv/", "assets/vendor/@yohawing/"];
/* 互換のための別名（見張り・説明で「3D の部品」を指すときに使う） */
export const SLIM_JS_PREFIXES = SLIM_VENDOR_PREFIXES;
/* 軽量配布で「データだけ」になるもの（同梱モデルとデモ音源）。JS は残す。 */
export const SLIM_DATA_PREFIXES = ["assets/mmd/lat-miku/", "assets/optional-demo-audio/"];
/* データを配らない版で、代わりに入れる案内（入手先・できないこと）。4 言語。 */
export const VARIANT_NOTICES = {
  mmd: {
    ja: { name: "Lat式ミク（assets/mmd/lat-miku/）", url: "https://piapro.jp/license/character_guideline",
      text: "この版には同梱モデルを入れていません。規約（PCL＝非営利など）を読んだうえで、配布元から自分で入手し、📦 モデル／📁 フォルダ で読み込んでください。" },
    en: { name: "Lat Miku (assets/mmd/lat-miku/)", url: "https://piapro.jp/license/character_guideline",
      text: "This build does not bundle the model. Read the terms (PCL: non-commercial, and so on), get it from the distributor yourself, and load it with Model / Folder." },
    zh: { name: "Lat 式初音未来（assets/mmd/lat-miku/）", url: "https://piapro.jp/license/character_guideline",
      text: "此版本没有内置模型。请先阅读条款（PCL＝非商业等），自行从发布方获取，再用「模型／文件夹」读取。" },
    ko: { name: "Lat식 미쿠(assets/mmd/lat-miku/)", url: "https://piapro.jp/license/character_guideline",
      text: "이 판에는 모델을 넣지 않았습니다. 약관(PCL＝비영리 등)을 읽고 배포처에서 직접 받아 모델／폴더로 불러오세요." }
  },
  demoAudio: {
    ja: { name: "FIRST SPARK（assets/optional-demo-audio/）", url: "",
      text: "この版にはデモ曲を入れていません。手持ちの曲を読み込めば、そのまま遊べます。" },
    en: { name: "FIRST SPARK (assets/optional-demo-audio/)", url: "",
      text: "This build does not include the demo song. Load one of your own songs and you can play right away." },
    zh: { name: "FIRST SPARK（assets/optional-demo-audio/）", url: "",
      text: "此版本没有内置示范曲。读取自己的曲目即可开始游戏。" },
    ko: { name: "FIRST SPARK(assets/optional-demo-audio/)", url: "",
      text: "이 판에는 데모 곡이 없습니다. 가지고 있는 곡을 불러오면 바로 즐길 수 있습니다." }
  }
};
/** その版で配らないデータの案内。届ける先は 2 か所：
     ・ZIP のルート（外側）の README.txt（ダブルクリックする前に読める）
     ・trk-files/ の直下に置く 00-この版に入っていないもの.txt（開いたあとでも読める）
    ⚠ 配らないフォルダの中（assets/mmd/lat-miku/README.md など）には置かない。
      そのフォルダごと配らないので、案内も一緒に消える（trk335 で踏んだ落とし穴）。 */
/* 名前は ASCII にする（古い解凍ツールで名前が化けないように）。中身は 4 言語で書く。 */
export const NOTICE_FILE = "00-NOT-INCLUDED.txt";
export function missingDataNotices(variant) {
  if (variant !== "slim") return [];
  return ["mmd", "demoAudio"].map(kind => ({ kind, ...VARIANT_NOTICES[kind] }));
}
/* 同梱モデル（規約の原文ごと置いてあるもの）。軽量配布では preset.json だけ残す。 */
export const SLIM_MODEL_DIRS = ["assets/mmd/lat-miku/"];

/** その版に、そのファイルを入れるか（純粋な判断。full は今までどおり includeRel だけ）
    ⚠ slim でも **JS は落とさない**（vrm.js・mmd.js・frame-interp.js は index.html が読む。
    落とすと 3D をまったく使わない人まで起動しなくなる）。落とすのは「重いデータ」だけ。 */
export function variantFile(rel, variant = "full") {
  const clean = String(rel || "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (!includeRel(clean)) return false;
  if (variant !== "slim") return true;
  /* 同梱モデル：preset.json（＋同梱しないことを伝える README）だけ残す */
  if (clean.startsWith("assets/mmd/lat-miku/")) return clean === "assets/mmd/lat-miku/preset.json" || clean === "assets/mmd/lat-miku/README.md";
  /* デモ音源：同じフォルダの README と「入れていない」ことを書いた manifest だけ残す
     （manifest の enabled を false に書き換えるので、曲リストには出ません） */
  if (clean.startsWith("assets/optional-demo-audio/")) return clean === "assets/optional-demo-audio/README.md" || clean === "assets/optional-demo-audio/manifest.json";
  /* 3D の部品（vendor）は配らない */
  if (SLIM_VENDOR_PREFIXES.some(prefix => clean.startsWith(prefix))) return false;
  return true;
}

/* 同梱しない版で案内する入手先（ピアプロのキャラクターガイドライン＝PCL の原文） */
export const GUIDE_MMD_URL = "https://piapro.jp/license/character_guideline";

/** 置いたあとの書き換え（その版で「無い」ことを、データ自身に言わせる）。
    slim では同梱モデルの preset.json から `files` を空にし、`guide`（入手先）に切り替える
    ＝ js/mmd.js の「軽量配布」の分岐（trk190）がそのまま働き、ボタンではなく案内が出る。 */
export function placeVariantFile(rel, text, variant) {
  if (variant !== "slim") return text;
  if (rel === "assets/optional-demo-audio/manifest.json") {
    try {
      const manifest = JSON.parse(text);
      return JSON.stringify({ ...manifest, enabled: false, charts: false }, null, 2) + "\n";
    } catch (_) { return text; }
  }
  if (rel === "assets/mmd/lat-miku/preset.json") {
    try {
      const preset = JSON.parse(text);
      /* trk354：`engine:false` を**データに言わせる**（js/mmd.js はこれを見て「この版では動きません」を出す）。
         これが無いと、利用者はモデルを入手してから初めて「動かない」を知ることになる。 */
      return JSON.stringify({ ...preset, files: [], engine: false, guide: [{ name: preset.label || "Lat式ミク", url: GUIDE_MMD_URL }] }, null, 2) + "\n";
    } catch (_) { return text; }
  }
  return text;
}

/** 集めた一覧から、その版に入るものを選ぶ */
export function pickVariantFiles(variant, files = trackedFiles()) {
  if (!VARIANTS.includes(variant)) throw new Error(`知らない版です: ${variant}（${VARIANTS.join(" / ")}）`);
  return files.filter(rel => variantFile(rel, variant)).sort();
}

/** index.html が「画面を出す前に」読む JS のうち、その版に入らないもの（＝起動が止まる組み合わせ） */
export function payloadProblems(files, rel = "index.html") {
  const set = new Set(files);
  const problems = [];
  const html = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const readBeforePaint = [];   /* 版に入らないと「起動が止まる」JS */
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1], body = m[2];
    /* 本体に書いてある import（importmap の控えではないもの）も起動の条件 */
    for (const im of body.matchAll(/\bimport\s*(?:\(\s*)?["']([^"']+)["']/g)) readBeforePaint.push(im[1]);
    const src = /\bsrc=["']([^"'#?]+)["']/.exec(attrs);
    if (src) readBeforePaint.push(src[1].replace(/^\.\//, ""));
  }
  /* index.html からたどる JS（mmd.js・vrm.js など）。トップレベルで部品を import していると、
     入っていない版では**起動そのものが止まる**（関数の中の import() は、使うときだけ走るので安全）。 */
  const seen = new Set();
  const queue = readBeforePaint.slice();
  while (queue.length) {
    const ref = queue.shift();
    if (!ref || seen.has(ref)) continue;
    if (ref.includes("○○")) continue;   /* index.html に書いてある「MOD の記入例」。実在しないのが正しい */
    seen.add(ref);
    if (!set.has(ref)) problems.push(`index.html から読む ${ref} が入っていません（起動が止まります）`);
    if (!ref.endsWith(".js") || ref.startsWith("assets/vendor/")) continue;
    let text = "";
    try { text = fs.readFileSync(path.join(ROOT, ref), "utf8"); } catch (_) { continue; }
    for (const m of text.matchAll(/^\s*import\s+[^;]*?["']([^"']+)["']/gm)) problems.push(`${ref} が先頭で ${m[1]} を読んでいます（入っていない版だと起動が止まります）`);
    for (const m of text.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) queue.push(m[1].replace(/^\.\//, ""));
  }
  /* 同梱モデルの preset.json は、モデル本体を配らない版でも入れる（入手先の案内に切り替わるため）。
     full：preset.json が指すファイルが全部そろっていること（1 つでも欠けると読み込みに失敗する）。
     slim：`files` を空にし、`guide`（入手先）を持たせる（書き換えは placeVariantFile が行う）。 */
  const manifest = path.join(ROOT, "assets/mmd/lat-miku/preset.json");
  const withModels = set.has("assets/mmd/lat-miku/preset.json");
  const hasModelBody = [...set].some(rel => rel.startsWith("assets/mmd/lat-miku/") && rel !== "assets/mmd/lat-miku/preset.json" && rel !== "assets/mmd/lat-miku/README.md");
  if (withModels && !hasModelBody) {
    if (!GUIDE_MMD_URL) problems.push("軽量版の案内（guide）の宛先が空です");
  }
  if (withModels && hasModelBody && fs.existsSync(manifest)) {
    let preset = null;
    try { preset = JSON.parse(fs.readFileSync(manifest, "utf8")); } catch (_) {}
    if (preset) for (const name of Array.isArray(preset.files) ? preset.files : []) {
      if (!set.has("assets/mmd/lat-miku/" + name)) problems.push(`同梱モデルの ${name} が入っていません`);
    }
  }
  /* デモ音源を配らない版は、置くときに manifest を「無い」に書き換える。
     書き換えが効かない（欠けた曲が一覧に出る）組み合わせを、ここで先に落とす。 */
  if (set.has("assets/optional-demo-audio/manifest.json") && !set.has("assets/optional-demo-audio/first-spark-tutorial.mp3")) {
    const src = fs.readFileSync(path.join(ROOT, "assets/optional-demo-audio/manifest.json"), "utf8");
    let placed = null;
    try { placed = JSON.parse(placeVariantFile("assets/optional-demo-audio/manifest.json", src, "slim")); } catch (_) {}
    if (!placed || placed.enabled !== false || placed.charts !== false) problems.push("デモ音源を配らない版で、manifest を enabled:false に書き換えられません");
  }
  return problems;
}

/** 版ごとの説明文（ZIP の README.txt の冒頭に差し込む。4 言語そろえる） */
export function variantHeading(variant) {
  const lines = {
    full: {
      ja: "trk! — 全部入り（3D の部品と Lat式ミク同梱・ZIP 約 8MB）",
      en: "trk! — Full build (3D parts and Lat Miku bundled, about 8 MB zipped)",
      zh: "trk! — 完整版（内含 3D 部件与 Lat 式初音未来，约 8 MB）",
      ko: "trk! — 전체판(3D 부품과 Lat식 미쿠 동봉, 약 8MB)"
    },
    slim: {
      ja: "trk! — 軽量版（3D なし・ZIP 約 3MB）",
      en: "trk! — Light build (no 3D, about 3 MB zipped)",
      zh: "trk! — 精简版（无 3D，约 3 MB）",
      ko: "trk! — 경량판(3D 없음, 약 3MB)"
    }
  };
  return lines[VARIANTS.includes(variant) ? variant : "full"];
}

/** その版で本当に入れるべき vendor（lock の全部を、top の名前で包む）。
    👀 見張り用。slim では 3D の 3 つの名前（three／@pixiv／@yohawing）だけが対象から外れ、
    **ロック自体は減らさない**（full の検査は今までどおり全部を見る）。 */
export function vendorScope(lock, variant = "full") {
  const top = new Set();
  for (const entry of Object.values(lock.entries || {})) {
    if (!entry || !entry.local) continue;
    const parts = entry.local.split("/");
    top.add(parts.length > 2 ? parts.slice(0, 2).join("/") : parts[0]);
  }
  const all = [...top].sort();
  if (variant !== "slim") return all;
  return all.filter(name => name === "assets/vendor" ? false : !SLIM_JS_PREFIXES.some(prefix => (name + "/").startsWith(prefix) || prefix.startsWith(name + "/")));
}

/** vendor-lock.json の全ファイルが一覧に入っているか（レビュー③の再発防止） */
export function vendorProblems(files, variant = "full") {
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/vendor-lock.json"), "utf8"));
  const set = new Set(files);
  const problems = [];
  const skip = variant === "slim" ? SLIM_JS_PREFIXES : [];
  for (const entry of Object.values(lock.entries || {})) {
    if (!entry || !entry.local) continue;
    if (skip.some(prefix => entry.local.startsWith(prefix))) continue;
    if (!set.has(entry.local)) problems.push(`vendor が見つかりません: ${entry.local}`);
  }
  return problems;
}

/** index.html の参照先が一覧に入っているか */
export function refProblems(files) {
  const set = new Set(files);
  const problems = [];
  for (const ref of indexRefs()) {
    /* 自作キャラのMODの記入例（js/characters/○○.js）は、実在しないのが正しい */
    if (ref.includes("○○")) continue;
    if (!set.has(ref.replace(/^\.\//, ""))) problems.push(`index.html の参照が見つかりません: ${ref}`);
  }
  return problems;
}

function fail(message) {
  console.error(`❌ ${message}`);
  process.exitCode = 1;
}

/* `00-この版に入っていないもの.txt`（trk-files/ の直下＝アプリの外に置く）。4 言語で同じことを書く。 */
export function noticeText(variant) {
  const notices = missingDataNotices(variant);
  if (!notices.length) return "";
  const head = variantHeading(variant);
  const out = [];
  out.push("trk! — この版に入っていないもの / Not included in this build");
  out.push("（このファイル: trk-files/" + NOTICE_FILE + "）");
  out.push("=".repeat(60));
  out.push("");
  out.push(`${head.ja} ／ ${head.en}`);
  out.push("");
  notices.forEach((n, i) => {
    out.push(`■ ${i + 1}. ${n.ja.name}`);
    out.push(`  ${n.ja.text}`);
    if (n.ja.url) out.push(`  ${n.ja.url}`);
    out.push("");
    out.push(`■ ${i + 1}. ${n.en.name}`);
    out.push(`  ${n.en.text}`);
    if (n.en.url) out.push(`  ${n.en.url}`);
    out.push("");
    out.push(`■ ${i + 1}. ${n.zh.name}`);
    out.push(`  ${n.zh.text}`);
    out.push("");
    out.push(`■ ${i + 1}. ${n.ko.name}`);
    out.push(`  ${n.ko.text}`);
    out.push("");
  });
  out.push("3D の部品（three.js など）も、この版には入っていません。");
  out.push("The 3D parts (three.js and friends) are not included either.");
  out.push("此版本也没有内置 3D 部件（three.js 等）。");
  out.push("이 판에는 3D 부품(three.js 등)도 들어 있지 않습니다.");
  return out.join("\n") + "\n";
}

/** README.txt の先頭に、その版の名前を差し込む（本文は release/ の 1 枚をそのまま使う） */
export function headedReadme(text, variant) {
  const head = variantHeading(variant);
  const lines = [`${head.ja} / ${head.en}`, "", text.replace(/^\uFEFF/, "")];
  return lines.join("\n");
}

async function main() {
  const args = {};
  for (const raw of process.argv.slice(2)) {
    const m = raw.match(/^--([\w-]+)(?:=(.*))?$/);
    if (!m) continue;
    args[m[1]] = m[2] === undefined ? true : m[2];
  }
  const out = path.resolve(args.out || path.join(ROOT, "dist"));
  const variant = String(args.variant || "full");
  if (!VARIANTS.includes(variant)) { fail(`--variant は ${VARIANTS.join(" / ")} のどれかです（受け取った値: ${variant}）`); return; }
  const suffix = variant === "full" ? "" : `-${variant}`;
  const name = String(args.name || `trk-standalone${suffix}-${new Date().toISOString().slice(0, 10)}`).replace(/[^\w.@-]+/g, "-");
  const date = String(args.date || new Date().toISOString());

  /* 版を名乗る物が変わっていないなら、作り直さない（今ある ZIP の `trk-build` と食い違うため） */
  if (args["skip-if-docs-only"]) {
    const v = versionMarksChanged(String(args["from"] || "HEAD"));
    if (v.known && v.marked.length === 0) {
      console.log(`⏭ [${variant}] 版を名乗る物（sw.js・index.html・js/・css/）が変わっていないので作りません。`);
      console.log("   （いまの dist/ の ZIP は前の版の中身のまま。文書だけの回は ZIP を作り直さない）");
      return;
    }
  }
  const files = pickVariantFiles(variant, trackedFiles());
  const problems = [...vendorProblems(files, variant), ...refProblems(files), ...payloadProblems(files)];
  if (problems.length) {
    for (const p of problems) console.error(`  - ${p}`);
    fail(`配布物に要るファイルが欠けています（${problems.length}件）。ZIPは作りません。`);
    return;
  }
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/vendor-lock.json"), "utf8"));
  const scope = vendorScope(lock, variant);
  const sourceBytes = files.reduce((sum, rel) => { try { return sum + fs.statSync(path.join(ROOT, rel)).size; } catch (_) { return sum; } }, 0);
  const vendorNote = variant === "slim" ? "3D の部品（vendor）は入れません" : `vendor ${Object.keys(lock.entries || {}).length} 件をすべて含みます`;
  console.log(`✅ [${variant}] 集めるファイル: ${files.length}（${(sourceBytes / 1024 / 1024).toFixed(1)} MB・${vendorNote}・index.html の参照も欠けなし）`);
  if (args["check-only"]) return;

  const stage = path.join(out, name);
  fs.rmSync(stage, { recursive: true, force: true });
  const appDir = path.join(stage, "trk-files");
  for (const rel of files) {
    const to = path.join(appDir, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(path.join(ROOT, rel), to);
    if (variant !== "full" && rel.endsWith(".json")) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
      const placed = placeVariantFile(rel, src, variant);
      if (placed !== src) fs.writeFileSync(to, placed);
    }
  }
  /* 配らない物の案内は、**アプリの外**（trk-files/ の直下）に置く。
     配らないフォルダの中に置くと、そのフォルダごと消えて案内も消える（trk335）。 */
  const notice = noticeText(variant);
  if (notice) fs.writeFileSync(path.join(appDir, NOTICE_FILE), notice);
  fs.writeFileSync(path.join(stage, "index.html"), LAUNCHER_HTML);
  const readme = args.readme ? path.resolve(args.readme) : path.join(ROOT, "release", "README-standalone.txt");
  if (fs.existsSync(readme)) fs.writeFileSync(path.join(stage, "README.txt"), headedReadme(fs.readFileSync(readme, "utf8"), variant));
  else console.warn(`⚠ README が見つからないので入れませんでした: ${readme}`);

  /* 時刻をそろえる（同じ入力なら同じZIPになる） */
  const stamp = new Date(date);
  if (!Number.isFinite(stamp.getTime())) { fail(`--date を読めません: ${date}`); return; }
  const touch = p => { try { fs.utimesSync(p, stamp, stamp); } catch (_) {} };
  const walk = (dir, prefix = "") => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const rel = prefix ? `${prefix}/${e.name}` : e.name;
    return e.isDirectory() ? walk(path.join(dir, e.name), rel) : [rel];
  });
  const all = walk(stage);
  for (const rel of all) touch(path.join(stage, rel));
  for (const rel of all) {
    const parts = rel.split("/"); parts.pop();
    while (parts.length) { touch(path.join(stage, ...parts)); parts.pop(); }
  }

  const entries = all.map(rel => ({ name: `${name}/${rel}`, abs: path.join(stage, rel) }));
  const bytes = await writeZip(entries, date);
  fs.mkdirSync(out, { recursive: true });
  const zipPath = path.join(out, `${name}.zip`);
  fs.writeFileSync(zipPath, bytes);
  console.log(`📦 ${path.relative(ROOT, zipPath)}（${entries.length} ファイル・${(bytes.length / 1024 / 1024).toFixed(1)} MB）`);
  /* 出来上がったものも、その版の規則でもう一度見る（作りながら壊していないか） */
  const shape = checkLayout(stage, { docLinks: false, requireManifest: false });   /* 手渡し用は CONTRIBUTING/HANDOFF も release-manifest.json も入れない（意図的） */
  if (!shape.ok) { for (const p of shape.problems) console.error(`  - ${p}`); fail(`出来上がった ${name} の形が違います`); }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main().catch(error => { console.error(error); process.exitCode = 1; });
