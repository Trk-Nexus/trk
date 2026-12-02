/* ✨ trk364：ことばの辞書を**2 か所に書かない**ための見張り。
 *
 * ことばは `TEXT.ja/en/zh/ko` に `Object.assign` で足していく形（`js/i18n.js` が土台、
 * 各モードが自分の分を足す）。同じキーを 2 つのファイルが足すと、**後から読まれた側が勝ち**、
 * 片方だけ直しても画面に出ない罠になります。
 *
 * 実際に在りました：`dockCast*`（キャストアンテナの設定）を `js/fx-dock.js` が使い、
 * `js/media-player-mode.js` も同じ値で持っていました（読まれる順は fx-dock → media）。
 * 値が同じなので今は無害でしたが、**fx-dock 側だけ直しても出ない**状態でした。
 * ここでは「使い手のあるキーは、使い手のファイルだけが持つ」ことを守ります。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const jsFiles = fs.readdirSync("js").filter(f => f.endsWith(".js"));

/** 辞書に足しているキー。`Object.assign(TEXT.ja|en|zh|ko, { … });` の**中だけ**を見る
    （辞書の外にも `type:"…"` のような同じ形の行はいくらでもあるので、範囲を限る）。 */
function dictKeys(src) {
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const keys = new Set();
  for (const block of clean.matchAll(/Object\.assign\(TEXT\.(?:ja|en|zh|ko)\s*,\s*\{([\s\S]*?)^\s*\}\);/gm)) {
    for (const m of block[1].matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"/g)) {
      if (/^[a-z][A-Za-z0-9_$]{2,}$/.test(m[1])) keys.add(m[1]);
    }
  }
  return keys;
}
/** そのキーを「使っている」か（tr("k")・tx(el, "k")・data-i18n="k" のどれか） */
function usesKey(src, key) {
  const re = new RegExp(`(?:tr|tx)\\([^)]*["']${key}["']|data-i18n(?:-aria|-placeholder)?=["']${key}["']`);
  return re.test(src);
}

const sources = new Map(jsFiles.map(f => [f, read(`js/${f}`)]));
const indexHtml = read("index.html");

describe("trk364 ことばの辞書は 2 か所に書かない", () => {
  test("どのキーも、辞書に足しているファイルは 1 つだけ", () => {
    const owners = new Map();          /* key → ファイルの集合 */
    for (const [f, src] of sources) for (const k of dictKeys(src)) {
      if (!owners.has(k)) owners.set(k, new Set());
      owners.get(k).add(f);
    }
    const dup = [...owners].filter(([, files]) => files.size > 1)
      .map(([k, files]) => `${k}（${[...files].sort().join("・")}）`);
    assert.deepEqual(dup, [], `同じキーを 2 か所で足している: ${dup.slice(0, 6).join(" / ")}`);
  });

  test("キャストアンテナのことばは、使っている fx-dock.js だけが持つ", () => {
    const dock = sources.get("fx-dock.js");
    const media = sources.get("media-player-mode.js");
    /* ④ 実際に画面で使っているキー（`tr()` で引くもの）だけで見る（選択肢の文言は
       <select> の組み立てで使うので、辞書にあること自体が役目） */
    for (const k of ["dockCastPolicy", "dockCastHint", "dockCastButton"]) {
      assert.ok(dictKeys(dock).has(k), `fx-dock.js が ${k} を持つ`);
      assert.ok(!dictKeys(media).has(k), `media-player-mode.js は ${k} を持たない（使っていないので）`);
      assert.ok(usesKey(dock, k), `fx-dock.js が ${k} を使っている`);
    }
    /* 持ち主でない側に残っていないこと（キャストの設定はドックの持ち物） */
    assert.ok(![...dictKeys(media)].some(k => k.startsWith("dockCast")), "media 側に dockCast* は 1 つも無い");
  });

  test("画面（index.html）が使うキーは、どこかのファイルが持っている", () => {
    const all = new Set();
    for (const src of sources.values()) for (const k of dictKeys(src)) all.add(k);
    /* `js/i18n.js` の土台の辞書だけは、`Object.assign` ではなく `const TEXT = { ja:{…}, … }`。
       1 行に何十個も並ぶので、行の中で `key:"…"` をそのまま拾って足す
       （土台を外すと 400 件以上が「無い」と誤って出る）。 */
    for (const m of sources.get("i18n.js").matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"/g)) {
      if (/^[a-z][A-Za-z0-9_$]{2,}$/.test(m[1])) all.add(m[1]);
    }
    const used = new Set([...indexHtml.matchAll(/data-i18n(?:-aria|-placeholder)?="([^"]+)"/g)].map(m => m[1]));
    const missing = [...used].filter(k => !all.has(k)).sort();
    assert.deepEqual(missing, [], `辞書に無いキー: ${missing.slice(0, 8).join(", ")}`);
  });
});
