/* 🔬 trk358（M5）：初期読み込みを測った回の見張り。
 *
 * 計測そのものは Chromium が要るので `npm run check` には入らない（`tools/measure-boot.mjs`・
 * `docs/QUALITY-CHECKS.md` §6）。ここは**静的に守れる約束**だけ:
 *   ① 道具がそろっていて、走らせ方が分かる（--url / --runs / --json / --repo）
 *   ② 「測る」と「軽くする」を混ぜていない（`index.html` の読み込み順は変えていない・defer は足していない）
 *   ③ 記録（HANDOFF §7・QUALITY-CHECKS §6・BACKLOG M5）の数字が、実物と合っている
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const read = rel => fs.readFileSync(rel, "utf8");
const tool = read("tools/measure-boot.mjs");
const html = read("index.html");
const quality = read("docs/QUALITY-CHECKS.md");
const handoff = read("docs/HANDOFF.md");
const backlog = read("docs/BACKLOG-2026-11-02.md");
const sw = read("sw.js");

/* `index.html` がそのまま読む物（コメントの中は数えない）＝道具①と同じ数え方 */
function shellRefs() {
  const live = html.replace(/<!--[\s\S]*?-->/g, "");
  const refs = new Set();
  for (const m of live.matchAll(/<script\b[^>]*\bsrc=["']([^"'#?]+)["']/gi)) refs.add(m[1]);
  for (const m of live.matchAll(/<link\b[^>]*\bhref=["']([^"'#?]+)["']/gi)) {
    if (/\.(css|woff2?|png|svg)$/i.test(m[1])) refs.add(m[1]);
  }
  /* ★ 折り返しの注記（template literal などではなく素直な読み） */
  return { live, refs: [...refs] };
}

describe("trk358 計測の道具", () => {
  test("道具があり、5 つの測り方と引数がそろっている", () => {
    for (const key of ["--url", "--runs", "--json", "--repo"]) {
      assert.ok(tool.includes(`opt("${key.slice(2)}"`), `${key} が読める`);
    }
    for (const head of ["① 殻の重さ", "② 実際の通信", "③ 人が待つ時間", "④ 起動の内訳", "⑤ 重い順"]) {
      assert.ok(tool.includes(head), `${head} がある`);
    }
    /* 置き場所に依存しない（cwd や /tmp/browser から走らせても index.html を見つける） */
    assert.match(tool, /index\.html が見つかりません/);
    assert.match(tool, /MODULES|"\/tmp\/browser"/);
  });

  test("数字は「この機械のもの」と断ってある（実機の数字と混ぜない）", () => {
    assert.match(tool, /2 コア・ヘッドレス/);
    assert.match(quality, /2 コア・ヘッドレス・localhost/);
  });

  test("npm run check には入れていない（Chromium が要るため）", () => {
    const pkg = JSON.parse(read("package.json"));
    assert.ok(!pkg.scripts.check.includes("measure-boot"), "check に入れない");
    assert.match(quality, /`npm run check` には入れません（Chromium が要るため）/);
  });
});

describe("trk358 は測っただけで、読み込み順を変えていない", () => {
  test("`<script>` に defer / async は 1 つも無い（defer 化を見送った記録どおり）", () => {
    const { live } = shellRefs();
    const tags = [...live.matchAll(/<script\b[^>]*\bsrc=[^>]*>/gi)].map(m => m[0]);
    assert.ok(tags.length >= 80, `script の数（${tags.length}）`);
    const lazy = tags.filter(t => /\b(defer|async)\b/i.test(t));
    assert.deepEqual(lazy, [], "defer / async は付けていない（見送りの判断が戻っていない）");
  });

  test("殻の数と記録の数字が合っている（trk359 も 91 本＝2 本外して 2 本足した）", () => {
    const { refs } = shellRefs();
    const onDisk = refs.filter(r => fs.existsSync(r));
    assert.equal(onDisk.length, 91, "殻のファイル数（trk359 は 2 本外して 2 本足した＝同じ）");
    assert.equal(onDisk.filter(r => r.endsWith(".js")).length, 82, "script の数（コメントの例は数えない）");
    assert.equal(onDisk.filter(r => r.endsWith(".css")).length, 4, "CSS の数");
    /* 記録の側：trk358 の計測（4.82 MB）と trk359 の①（4.63 MB）が両方残っている */
    assert.match(handoff, /91 ファイル・4\.82 MB・gzip 1\.54 MB/);
    assert.match(backlog, /91 ファイル・4\.82 MB（gzip 1\.54 MB）/);
    assert.match(quality, /91 ファイル・4\.82 MB（gzip 1\.54 MB）/);
    assert.match(backlog, /4\.82 → 4\.63 MB/);
  });

  test("見送った理由が残っている（次にやる人が同じ道を試さないように）", () => {
    assert.match(handoff, /全部に `defer` を付けた写しを作って測った/);
    assert.match(handoff, /ほぼ誤差/);
    assert.match(quality, /全部 `defer` を付ける案は、測ったら \*\*FCP 816 ms でほぼ誤差\*\*/);
    assert.match(quality, /FCP 816 ms でほぼ誤差/);
  });

  test("次の一手（順番つき）が BACKLOG M5 に残っている", () => {
    const row = backlog.split("\n").find(l => l.startsWith("| **M5**"));
    assert.ok(row, "M5 の行");
    assert.match(row, /①済/);
    for (const step of ["tv-dock.js", "library.js", "i18n.js"]) assert.ok(row.includes(step), step);
    /* 外せなかった理由（次の人が同じ道を試さないように） */
    assert.ok(row.includes("tvDockSkin"), "tv-dock を外すと落ちる理由");
  });
});

describe("trk358 の版の印", () => {
  test("trk-build と CACHE がいまの版でそろっている（trk359 以降ずっと）", () => {
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    const cache = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    assert.ok(Number(build.slice(3)) >= 359, `版は trk359 以降（いま ${build}）`);
    assert.equal(cache, build, "trk-build と CACHE の版が同じ");
  });
});
