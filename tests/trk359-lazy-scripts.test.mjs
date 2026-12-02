/* 🪶 trk359（M5 の①）：起動直後に要らない 2 本を、**使うときに読む**ようにした回の見張り。
 *
 * 実ブラウザの確認は `tools/smoke`（Chromium が要る）で行うので、ここは**静的に守れる約束**だけ:
 *   ① 2 本は index.html の列から外れている（＝起動の仕事から外れた）
 *   ② 外した分は、必ず**開く操作から**読まれる（押しても何も起きない、を作らない）
 *   ③ オフラインでも開ける（sw.js の先読みに 2 本が入っている）
 *   ④ 呼び出しキーの判定が cli.js と入口で食い違っていない（同じ規則を 2 か所に書いているため）
 *   ⑤ 成否の扱い（二重読み込みをしない・失敗は覚えない・失敗は黙らない）
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const html = read("index.html");
const sw = read("sw.js");
const lazy = read("js/lazy-script.js");
const cliOpen = read("js/cli-open.js");
const cli = read("js/cli.js");
const dock = read("js/fx-dock.js");
const synth = read("js/synth-mode.js");
const core = read("js/core.js");

/* index.html が起動の列で読む JS（コメントの中は数えない） */
const bootScripts = [...html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<script\b[^>]*\bsrc=["']([^"'#?]+)["']/gi)].map(m => m[1]);

describe("trk359 起動の列から外した 2 本", () => {
  test("cli.js と synth-mode.js は index.html に書かない", () => {
    assert.ok(!bootScripts.includes("js/cli.js"), "cli.js は起動の列に無い");
    assert.ok(!bootScripts.includes("js/synth-mode.js"), "synth-mode.js は起動の列に無い");
    /* 純粋な計算（cli-pure.js）は起動時に要る（core.js の設定の検証が使う）ので残す */
    assert.ok(bootScripts.includes("js/cli-pure.js"), "cli-pure.js は残す");
    assert.ok(bootScripts.includes("js/lazy-script.js"), "読む道具は起動時に読む");
    assert.ok(bootScripts.includes("js/cli-open.js"), "⌨ の入口は起動時に読む");
  });

  test("外した分は、確実に「開く操作」から読まれる", () => {
    /* ⌨：入口のファイルが cli.js を読む（⚙ のボタン・呼び出しキー） */
    assert.ok(cliOpen.includes('const src = "js/cli.js"'), "入口が読む先");
    assert.ok(cliOpen.includes('getElementById("cliOpenBtn")'), "⚙ のボタン");
    assert.ok(cliOpen.includes('addEventListener("keydown", onKey, true)'), "呼び出しキー");
    /* 🎹：⏻ の長押しを持つ fx-dock が読む */
    assert.ok(dock.includes('LazyScript.load("js/synth-mode.js")'), "⏻ の長押しで読む");
    assert.ok(synth.includes("openOnce"), "読み終えたら開く入口がある");
  });

  test("オフラインでも開ける（先読みに 2 本が入っている）", () => {
    assert.match(sw, /const PRECACHE_LAZY = \["js\/cli\.js", "js\/synth-mode\.js"\];/);
    assert.ok(sw.indexOf("PRECACHE_LAZY") < sw.indexOf("for (const rel of PRECACHE_LAZY) urls.add(rel);"), "先読みの一覧に足している");
  });
});

describe("trk359 読む道具（js/lazy-script.js）", () => {
  test("同じ URL を 2 回読まない・失敗は覚えない", () => {
    assert.match(lazy, /if \(loaded\.has\(src\)\) return loaded\.get\(src\);/);
    assert.match(lazy, /el\.onerror = \(\) => \{[\s\S]*?loaded\.delete\(src\);/, "失敗したら覚えない（もう一度試せる）");
    assert.match(lazy, /el\.async = false;/, "呼んだ順に走らせる");
  });

  test("イベントの文字列を HTML として差し込まない", () => {
    assert.ok(!/onload\s*=\s*["']/.test(lazy), "属性文字列ではなく addEventListener／プロパティで繋ぐ");
    assert.match(lazy, /document\.head\.append\(el\)/);
  });
});

describe("trk359 呼び出しキーの規則は 2 か所で同じ", () => {
  /* cli.js の cliModPressed と、入口の modPressed。条件の並びを取り出して比べる */
  const rules = src => {
    /* 関数の本体だけを見る（cli.js には "ctrlOrMeta" が別の文字列でも出てくる） */
    const at = src.indexOf("function " + (src === cliOpen ? "modPressed(core, e)" : "cliModPressed(e)"));
    const seg = src.slice(at, at + 900);
    const out = {};
    for (const m of seg.matchAll(/if \(m === "(meta|ctrl|alt)"\) return ([^;]+);/g)) out[m[1]] = m[2].replace(/\s+/g, " ").trim();
    const last = /return \((e\.ctrlKey[^;]+);/.exec(seg);
    if (last) out.default = last[1].replace(/\s+/g, " ").trim();
    return out;
  };
  test("meta／ctrl／alt／既定の 4 つが一致する", () => {
    const a = rules(cli);
    const b = rules(cliOpen);
    assert.deepEqual(Object.keys(a).sort(), ["alt", "ctrl", "default", "meta"], `cli.js の規則（${JSON.stringify(a)}）`);
    assert.deepEqual(b, a, "入口の規則が cli.js と同じ");
  });

  test("修飾キーの一覧と、呼び出しキーの読み方も同じ", () => {
    assert.ok(cli.includes('const CLI_MODS = ["ctrlOrMeta", "meta", "ctrl", "alt"];'));
    assert.ok(cliOpen.includes('const CLI_MODS = ["ctrlOrMeta", "meta", "ctrl", "alt"];'));
    assert.ok(cliOpen.includes('core.validCode(core.settings.cliKey) ? core.settings.cliKey : ""'), "cli.js の cliKeyCode と同じ");
  });
});

describe("trk359 設定の読み込み（⌨ の呪文）が遅れて読んでも効く", () => {
  test("cli.js が居なければ、その場で読んでから手当てする", () => {
    const at = core.indexOf('attempt("cliAdvance"');
    const before = core.slice(Math.max(0, at - 900), at);
    assert.ok(before.includes('window.LazyScript.load("js/cli.js")'), "読み終えてから cliAdvance を手当てする");
    assert.ok(before.includes('!(window.Trk && window.Trk.cli)'), "すでに居るときは読まない");
  });

  test("cli.js 側は、読まれた時点で ⚙ の配線をする（読み込みの順に依存しない）", () => {
    assert.match(cli, /wireSettings\(\);/);
    /* ✨ trk364：`wireSettings` のあとにことばを入れる（`fillText`）ので、呼び出しの形は
       `() => { wireSettings(); fillText(); }`。**wireSettings が含まれること**だけを見る。 */
    assert.match(cli, /document\.readyState === "loading"\) addEventListener\("DOMContentLoaded", \(\) => \{ wireSettings\(\);/);
  });
});

describe("trk359 版の印", () => {
  test("trk-build と CACHE はそろっている（trk359 以降ずっと）", () => {
    const v = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    assert.ok(Number(v.slice(3)) >= 359, `版は trk359 以降（いま ${v}）`);
    assert.equal(build, v, "trk-build と CACHE の版が同じ");
  });
});
