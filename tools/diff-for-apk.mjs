#!/usr/bin/env node
// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔀 trk-apk（Android 版）へ渡す「差分の地図」を、2 つの作業ツリーから作る（trk366）
 *
 * なぜ要るか：
 *   trk-apk は trk220（1.1.4 相当）を土台にした**別系統**です（`js/apk-*.js` を持ち、下部ナビと
 *   Capacitor の設定が違う）。こちらは trk366 なので、まるごと写すと**あちらが足した物が消えます**。
 *   かといって「HANDOFF を読んでください」だけでは、どこから手を付けるか分かりません。
 *   git は相手のリポジトリを持っていないので、**2 つのチェックアウトを並べて**数えます。
 *
 * 使い方：
 *   node tools/diff-for-apk.mjs --apk=/tmp/trk-apk                 # 人が読む
 *   node tools/diff-for-apk.mjs --apk=/tmp/trk-apk --out=/tmp/x.md # 文面に貼る形で書き出す
 *   node tools/diff-for-apk.mjs                                    # 既定は ../trk-apk を探す
 *
 * 見るのは **js/ と css/ と index.html の `<script src>`** だけです（相手が持っているかが要点のため）。
 * ⚠ これは「どちらが正しいか」を決める道具ではありません。**同じ内容・こちらだけ・違い・あちらだけ**を
 *   分けて数えるだけで、取り込むかどうかは人が決めます（§4 の約束＝確かめていないことを書かない）。
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/* 差分の読み方（この 4 つで全部を言い切る） */
export const STATES = ["same", "onlyOurs", "changed", "onlyTheirs"];

/* テーマ分け（`js/` の中の名前で決める。上から順に見て、最初に当たった所へ入れる）。
   名前は **こちら（trk366）のファイル名**で書く。相手にも在る物は「違い」として同じ所に出る。 */
export const THEMES = [
  { key: "boot", label: "起動の重さ・読み込み方", note: "M5（速さ）の本体。trk358〜365",
    match: [/^js\/lazy-script\.js$/, /^js\/cli-open\.js$/, /^js\/frame-interp\.js$/, /^js\/spectrum\.js$/, /^js\/settings-level\.js$/] },
  { key: "a11y", label: "読み上げ・焦点・ダイアログ（M1〜M3・M6）", note: "trk332〜334・345〜348",
    match: [/^js\/ui-prefs\.js$/, /^js\/viewer-chrome\.js$/, /^js\/head-tools\.js$/] },
  { key: "settings", label: "設定の画面（段・検索・ことば）", note: "trk279〜281・337・338・364",
    match: [/^js\/settings-find\.js$/, /^js\/i18n\.js$/, /^js\/i18n-options\.js$/] },
  { key: "skins", label: "スキンの棚（巻別 291 種・Wizard）", note: "trk270〜274・281",
    match: [/^js\/skins-volumes\.js$/, /^js\/skins-wizard\.js$/, /^js\/lib-skins\.js$/] },
  { key: "remodern", label: "作品ごとの題字（trk-re-modern）", note: "trk297〜314",
    match: [/^js\/remodern-/, /^js\/title-font\.js$/, /^js\/typography\.js$/, /^js\/title-match\.js$/, /^js\/remodern-ui\.js$/] },
  { key: "shell", label: "画面の形と再生バー（PC型／スマホ型）", note: "trk221・222・225・329",
    match: [/^js\/mobile-shell\.js$/, /^js\/mobile-settings-panels\.js$/, /^js\/player-bar\.js$/, /^js\/player-panel\.js$/] },
  { key: "library", label: "曲の取り込み・カタログ・プレイリスト", note: "trk217・235・239・339・349",
    match: [/^js\/library\.js$/, /^js\/library-receiver\.js$/, /^js\/pack-catalog\.js$/, /^js\/catalog\.js$/, /^js\/favs\.js$/] },
  { key: "terminal", label: "⌨ ターミナル・シンセ", note: "trk261・283〜288",
    match: [/^js\/cli\.js$/, /^js\/cli-pure\.js$/, /^js\/synth-mode\.js$/, /^js\/midi-/] },
  { key: "media", label: "再生・映像・歌詞・画中画", note: "trk262〜268・326・330",
    match: [/^js\/media-player-mode\.js$/, /^js\/media\.js$/, /^js\/video-max\.js$/, /^js\/lyrics\.js$/, /^js\/subtitles\.js$/, /^js\/audio-keep\.js$/] },
  { key: "study", label: "書斎・TV ドック", note: "trk275〜278・298",
    match: [/^js\/study-room\.js$/, /^js\/tv-dock\.js$/, /^js\/tv-/] },
  { key: "pwa", label: "PWA・更新・インストール", note: "trk242・295",
    match: [/^js\/sw-update\.js$/, /^js\/app-install\.js$/, /^js\/ios-pwa\.js$/] },
  { key: "misc", label: "その他（データ・共通部品）", note: "",
    match: [/.*/] },
];

/* trk-apk だけが持つファイル（**触らない**。あちらの Android 向けの層） */
export const APK_ONLY_NOTE = {
  "js/apk-audio-safety.js": "音声の安全側ロック（Android）",
  "js/apk-background.js": "背景での再生継続（Android）",
  "js/apk-mobile.js": "下部ナビの画面シェル（Android）",
  "js/apk-native.js": "Capacitor の受け口（Android）",
  "js/apk-settings-panels.js": "設定欄の出し入れ（Android）",
  "css/apk-mobile.css": "下部ナビの見た目（Android）",
};

/* 版で分かれたもの（こちら（trk366）のファイル名で「相手にも同じ名前がある」物）。
   ⚠ 一つずつでも表を出しすぎないよう、**だけ**を書く（長い説明は文面の本文へ）。 */
export const NOTES = {
  "js/cli.js": "あちらの上部は 1.1.7 までの版。こちらは trk283〜288 の作り直しと trk359 の遅延読み込みが載っています。",
  "js/synth-mode.js": "trk359 で起動の列から外しました（⏻ の長押しで読む）。あちらは起動で読んでいます。",
  "js/settings-level.js": "「段」（trk279〜281）と trk363 の**開いたときに作る**が入っています。",
  "js/spectrum.js": "trk362 で毎フレームのレイアウト読み取りを外した版です。",
  "js/frame-interp.js": "trk360 で**要るまで作らない**形にしました（既定オフでも起動で WebGL を作っていた）。",
  "js/i18n.js": "trk337・338・364（ことばの辞書を 1 か所に・設定の検索）。",
  "js/library.js": "trk217・235・239・339・349（カタログとプレイリスト）。",
  "js/media-player-mode.js": "trk262〜268・326・330（ロック画面・画中画・曲送り）。",
  "js/core.js": "trk340〜348（小ダイアログ）・trk356（色）・trk365（先読みの絞り込み）。",
  "js/main.js": "trk341（初回の案内）・trk365（`welcomeShow` の計測）。",
  "js/mmd.js": "trk354・355（軽量版の「3D が無い」案内）。",
  "js/tv-dock.js": "trk298（書斎・基地の置き場所）。",
  "js/study-room.js": "trk275〜278（連読・キー操作）・trk312（読書テーマの対比）。",
  "js/index.html": "あちらは下部ナビと `js/apk-*.js` の 6 本を持っています。**行を足すだけ**にしてください。",
};

export function themeOf(rel) {
  for (const t of THEMES) if (t.match.some(re => re.test(rel))) return t;
  return THEMES[THEMES.length - 1];
}

export function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

/** ある木の `js/` と `css/` を { rel: sha256 } で返す（無い木は空） */
export function treeHashes(root, subdirs = ["js", "css"]) {
  const out = {};
  for (const sub of subdirs) {
    const base = path.join(root, sub);
    if (!fs.existsSync(base)) continue;
    const walk = dir => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.(js|css)$/.test(e.name)) out[path.relative(root, p).split(path.sep).join("/")] = sha256(p);
      }
    };
    walk(base);
  }
  return out;
}

/** index.html の `<script src>` を、出てくる順に返す（相対だけ）
 *  `?v=` や `#` は落として**同じファイルとして数える**（落とすと、その 1 本だけ順番の検査から消える）。 */
export function scriptList(root) {
  const p = path.join(root, "index.html");
  if (!fs.existsSync(p)) return [];
  const html = fs.readFileSync(p, "utf8");
  return [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
    .map(m => m[1].split(/[?#]/)[0].replace(/^\.\//, ""))
    .filter(rel => rel && !/^[a-z][a-z0-9+.-]*:/i.test(rel));
}

/** 2 つの木を突き合わせる（純粋な計算。テストで確かめる） */
export function compareTrees(ours, theirs) {
  const rels = [...new Set([...Object.keys(ours), ...Object.keys(theirs)])].sort();
  const rows = rels.map(rel => {
    const a = ours[rel], b = theirs[rel];
    const state = a && b ? (a === b ? "same" : "changed") : a ? "onlyOurs" : "onlyTheirs";
    return { rel, state, theme: themeOf(rel) };
  });
  const byState = Object.fromEntries(STATES.map(s => [s, rows.filter(r => r.state === s)]));
  const byTheme = [];
  for (const t of THEMES) {
    const list = rows.filter(r => r.theme.key === t.key && r.state !== "same");
    if (list.length) byTheme.push({ theme: t, rows: list });
  }
  return { rows, byState, byTheme };
}

/* ---------- 文面（Markdown） ---------- */

const kb = n => `${Math.max(1, Math.round(n / 1024))} KB`;

export function renderReport({ oursRoot, theirsRoot, oursLabel, theirsLabel, compare, oursScripts, theirsScripts, sizes }) {
  const { byState, byTheme } = compare;
  const L = [];
  L.push(`# trk-apk へ渡す差分の地図（${oursLabel} → 土台 ${theirsLabel}）`);
  L.push("");
  L.push(`- こちら（Web 版）：\`${oursRoot}\`（${oursLabel}）`);
  L.push(`- 相手（Android 版）：\`${theirsRoot}\`（\`sw.js\` の CACHE が ${theirsLabel}）`);
  L.push("- 数えるのは `js/`・`css/`・`index.html` の `<script src>` だけです（それ以外は数えていません）。");
  L.push("");
  L.push("## 1. まずこれだけ");
  L.push("");
  L.push("| 何 | js | css |");
  L.push("| --- | --- | --- |");
  const count = (sub, st) => byState[st].filter(r => r.rel.startsWith(sub)).length;
  for (const [label, st] of [["同じ内容", "same"], ["こちらだけ", "onlyOurs"], ["名前は同じで中身が違う", "changed"], ["あちらだけ（触らない）", "onlyTheirs"]]) {
    L.push(`| ${label} | ${count("js/", st)} | ${count("css/", st)} |`);
  }
  L.push("");
  L.push(`こちらだけの \`js/\` は **${byState.onlyOurs.filter(r => r.rel.startsWith("js/")).length} 本・${kb(sizes.onlyOursJs)}** です（読む順は \`index.html\` の並びが正）。`);
  const onlyTheirsJs = byState.onlyTheirs.filter(r => r.rel.startsWith("js/"));
  if (onlyTheirsJs.length) {
    L.push("");
    L.push("**あちらだけの物は 1 本も消さないでください**（Android の層です）。");
    L.push("");
    L.push("| ファイル | 何 |");
    L.push("| --- | --- |");
    for (const r of byState.onlyTheirs) L.push(`| \`${r.rel}\` | ${APK_ONLY_NOTE[r.rel] || "あちら側の持ち物"} |`);
  }
  L.push("");
  L.push("## 2. 読み込みの順（`index.html`）");
  L.push("");
  const onlyOursScripts = oursScripts.filter(s => !theirsScripts.includes(s));
  const onlyTheirsScripts = theirsScripts.filter(s => !oursScripts.includes(s));
  L.push(`- こちらの \`<script src>\` **${oursScripts.length} 本**／あちら **${theirsScripts.length} 本**`);
  L.push(`- あちらだけ: ${onlyTheirsScripts.length ? onlyTheirsScripts.map(s => `\`${s}\``).join("・") : "なし"}（**そのまま残す**）`);
  L.push(`- こちらだけ: ${onlyOursScripts.length} 本（下の「テーマ別」に在ります）`);
  L.push("");
  /* 順番の注意は、**実際の index.html から作る**（手で書くと版が進んだときに嘘になる） */
  const pos = rel => oursScripts.indexOf(rel);
  const ordered = ["js/core.js", "js/lazy-script.js", "js/cli-open.js"].filter(rel => pos(rel) >= 0);
  if (ordered.length === 3 && pos("js/core.js") < pos("js/lazy-script.js") && pos("js/lazy-script.js") < pos("js/cli-open.js")) {
    L.push("⚠ 順番には意味があります（trk358 の計測）。いまの `index.html` では **`js/core.js` → `js/lazy-script.js` → `js/cli-open.js`** の順です。");
    L.push("この 3 本の前後を入れ替えると、**起動中に cli.js を先読みする**・`LazyScript` が無い、のどちらかになります（trk365 で確定）。");
  } else {
    L.push("⚠ 順番には意味があります（trk358 の計測）。`index.html` の並びをそのまま写してください。");
  }
  L.push("また、`js/cli.js` と `js/synth-mode.js` は **`<script src>` に書きません**（使うときに `js/lazy-script.js` が読みます）。");
  L.push("");
  L.push("## 3. テーマ別（取り込む順の目安）");
  L.push("");
  L.push("| テーマ | こちらだけ | 中身が違う | 目安 |");
  L.push("| --- | --- | --- | --- |");
  for (const { theme, rows } of byTheme) {
    const o = rows.filter(r => r.state === "onlyOurs").length;
    const c = rows.filter(r => r.state === "changed").length;
    L.push(`| ${theme.label} | ${o} | ${c} | ${theme.note || "—"} |`);
  }
  L.push("");
  for (const { theme, rows } of byTheme) {
    L.push(`### ${theme.label}${theme.note ? `（${theme.note}）` : ""}`);
    L.push("");
    L.push("| ファイル | 状態 | 大きさ（こちら） | ひとこと |");
    L.push("| --- | --- | --- | --- |");
    for (const r of rows) {
      const size = r.state === "onlyOurs" ? kb(sizes.perFile[r.rel] || 0) : "（両方にある）";
      const note = NOTES[r.rel] || "";
      L.push(`| \`${r.rel}\` | ${r.state === "onlyOurs" ? "こちらだけ" : "中身が違う"} | ${size} | ${note} |`);
    }
    L.push("");
  }
  L.push("## 4. 取り込みの手順（案）");
  L.push("");
  L.push("1. **まず `npm run check` と `cap:sync` が通る状態を保つ**（あちらの CI と同じ順）。");
  L.push("2. テーマは **上から 1 つずつ**。1 つ写したら `npm run check` → debug APK を 1 回。");
  L.push("3. `index.html` は**行を足すだけ**にする（あちらの 6 本と、下部ナビの並びを消さない）。");
  L.push("4. 写したら、その回の `trk-build` を**あちらの `index.html` に写さない**（あちらは `sw.js` の CACHE を自前で持っています）。");
  L.push("");
  L.push("## 5. 数えていないこと（この地図の外）");
  L.push("");
  L.push("- `assets/`・`data/`・`docs/`・`tests/` の差分（別に数えてください）。");
  L.push("- 実機で動くかどうか（この環境では見られません）。");
  L.push("- どちらが正しいか（取り込むかどうかは人が決めます）。");
  L.push("");
  return L.join("\n");
}

/* ---------- 実行 ---------- */

function findApk(arg) {
  /* `--apk=` を渡したなら、その 1 つだけを見る（別の木へ黙って逃げると、違う相手の地図になります）。
     渡していないときだけ、隣と /tmp を探します。 */
  const candidates = arg ? [arg] : [path.join(ROOT, "..", "trk-apk"), "/tmp/trk-apk"];
  for (const c of candidates) {
    const abs = path.resolve(String(c));
    if (fs.existsSync(path.join(abs, "index.html"))) return abs;
  }
  return null;
}

function versionOfIndex(root) {
  const p = path.join(root, "index.html");
  if (!fs.existsSync(p)) return "?";
  const m = fs.readFileSync(p, "utf8").match(/<meta name="trk-build" content="([^"]+)"/);
  return m ? m[1] : "?";
}

function cacheOfSw(root) {
  const p = path.join(root, "sw.js");
  if (!fs.existsSync(p)) return "?";
  const m = fs.readFileSync(p, "utf8").match(/const CACHE = "([^"]+)"/);
  return m ? m[1] : "?";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = {};
  for (const raw of process.argv.slice(2)) {
    const m = raw.match(/^--([\w-]+)(?:=(.*))?$/);
    if (!m) continue;
    args[m[1]] = m[2] === undefined ? true : m[2];
  }
  const theirsRoot = findApk(args.apk);
  if (!theirsRoot) {
    console.error("❌ trk-apk のチェックアウトが見つかりません。--apk=<path> で教えてください。");
    console.error("   git clone --depth 30 https://github.com/TonbokiriRaikiriMuramasa-Taikoubou/trk-apk.git /tmp/trk-apk");
    process.exitCode = 1;
  } else {
    const ours = treeHashes(ROOT), theirs = treeHashes(theirsRoot);
    const compare = compareTrees(ours, theirs);
    const sizes = {
      onlyOursJs: compare.byState.onlyOurs.filter(r => r.rel.startsWith("js/"))
        .reduce((s, r) => s + (fs.statSync(path.join(ROOT, r.rel)).size), 0),
      perFile: Object.fromEntries(Object.keys(ours).map(rel => {
        try { return [rel, fs.statSync(path.join(ROOT, rel)).size]; } catch (_) { return [rel, 0]; }
      })),
    };
    const report = renderReport({
      oursRoot: ROOT, theirsRoot,
      oursLabel: versionOfIndex(ROOT),
      theirsLabel: cacheOfSw(theirsRoot),
      compare,
      oursScripts: scriptList(ROOT), theirsScripts: scriptList(theirsRoot),
      sizes,
    });
    if (args.out) {
      fs.writeFileSync(String(args.out), report);
      console.log(`✓ ${args.out} に書きました（${report.split("\n").length} 行）`);
    } else {
      process.stdout.write(report);
    }
    /* 人が最初に見る 4 つの数（--out でも出す） */
    const c = st => compare.byState[st].length;
    console.error(`\n🔀 同じ ${c("same")}・こちらだけ ${c("onlyOurs")}・中身が違う ${c("changed")}・あちらだけ ${c("onlyTheirs")}`);
  }
}
