/* ✨ trk365：起動の重さを測る道具と、M5 を打ち切った記録の見張り。
 *
 * 数字そのものは機械しだいなので固定しない（測り直すたびに変わる）。
 * ここでは「道具があり・動き・同じ物差しで比べられる」「打ち切りの根拠が記録に残っている」
 * という、**古くなっても嘘にならない**ことだけを見ます。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const tool = read("tools/measure-boot-cpu.mjs");
const handoff = read("docs/HANDOFF.md");
const backlog = read("docs/BACKLOG-2026-11-02.md");
const sw = read("sw.js");
const html = read("index.html");

describe("trk365 起動を測る道具", () => {
  test("道具がある・倍率と回数と画面を決め打ちできる", () => {
    assert.match(tool, /--cpu=/, "倍率");
    assert.match(tool, /--runs=/, "回数");
    assert.match(tool, /args\.view/, "画面の大きさ");
    assert.match(tool, /args\.json/, "書き出し");
  });

  test("1 回の数字ではなく、中央値と幅で出す（この環境は振れる）", () => {
    assert.match(tool, /const med = list =>/, "中央値");
    assert.match(tool, /min: Math\.min\(\.\.\.vals\), max: Math\.max\(\.\.\.vals\)/, "幅");
    assert.match(tool, /RUNS = Math\.max\(1, Number\(args\.runs \|\| 3\)\)/, "既定は 3 回");
  });

  test("測る項目が決まっている（要素数・DCL・レイアウト・スタイル・スクリプト・本処理・評価）", () => {
    for (const k of ["nodes", "dcl", "load", "fcp", "layout", "style", "script", "task", "evaluate"]) {
      assert.match(tool, new RegExp(`"${k}"`), `${k} を測る`);
    }
  });

  test("道具は npm run check に入れない（ブラウザとサーバーが要る）", () => {
    const pkg = JSON.parse(read("package.json"));
    assert.ok(!/measure-boot-cpu/.test(pkg.scripts.check || ""), "check には入れない");
  });
});

describe("trk365 打ち切りの記録", () => {
  test("HANDOFF §7 に trk365 の節があり、打ち切りと次の候補が書いてある", () => {
    const from = handoff.indexOf("## 7. ");
    const to = handoff.indexOf("\n## 8. ", from);
    const sec = handoff.slice(from, to);
    assert.match(sec, /trk365：/, "節がある");
    assert.match(sec, /打ち切/, "打ち切りと書いてある");
    assert.match(sec, /3〜8%|3〜5%/, "残りが小さいことを数字で");
    assert.match(sec, /tools\/measure-boot-cpu\.mjs/, "道具への案内");
    assert.match(sec, /実機（iPhone／Android）は未確認/, "実機は未確認と書く");
  });

  test("BACKLOG M5 は「打ち切り」で締めてある（次の回に蒸し返さない）", () => {
    const row = backlog.split("\n").find(line => line.startsWith("| **M5**")) || "";
    assert.match(row, /trk365＝打ち切り/, "打ち切り");
    assert.match(row, /3〜8%/, "残りの大きさ");
    assert.match(row, /構造変更|開いたときに作る/, "次に効くのは構造の話だと書いてある");
  });

  test("版の印は trk365 でそろっている", () => {
    const v = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    assert.ok(Number(v.slice(3)) >= 365, `版は trk365 以降（いま ${v}）`);
    assert.equal(build, v, "trk-build と CACHE の版が同じ");
  });
});
