/* 🏁 trk357：**どれが安定版か**を1か所に決めた回の見張り（2026-12-01・依頼者の判断）。
 *
 * ここが崩れると「trk で作って鏡で trk へ写す」時代の記述が復活し、
 * 配る前に**どちらを直せばよいか分からない**状態に戻ります。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const handoff = fs.readFileSync("docs/HANDOFF.md", "utf8");
const sw = fs.readFileSync("sw.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");

describe("trk357 安定版はこの main", () => {
  test("§0.2 があって、main が安定版だと読める", () => {
    assert.match(handoff, /## 0\.2 どれが安定版か（2026-12-01/);
    const sec = handoff.slice(handoff.indexOf("## 0.2"), handoff.indexOf("### 0.1 版の要約"));
    assert.match(sec, /このリポジトリ（`Trk-Nexus\/trk`）の `main` が安定版/);
    assert.match(sec, /もう実行しない/);
  });

  test("目次から §0.2 にたどれる（最初に読む所）", () => {
    assert.match(handoff, /\| \*\*§0\.2\*\* \| \*\*どれが安定版か（2026-12-01 の決定）\*\*/);
    /* 目次（§0 の中の 1 行）と、本文の見出し。順番は「目次 → … → §0 の見出し → 本文」 */
    const toc = handoff.indexOf("| **§0.2**");
    const body = handoff.indexOf("## 0.2 どれが安定版か");
    assert.ok(toc > 0 && body > 0, "どちらも見つかる");
    assert.ok(toc < body, `目次が本文より前にある（toc=${toc} body=${body}）`);
  });

  test("§1.5 の「安定版」の行が、鏡ではなく main を指す", () => {
    const s15 = handoff.slice(handoff.indexOf("## 1.5 "), handoff.indexOf("\n## 2. "));
    const line = s15.split("\n").find(l => l.startsWith("| 安定版 |"));
    assert.ok(line, "行がある");
    assert.match(line, /このリポジトリの `main`/);
    assert.ok(!/鏡で写したもの/.test(line), "古い「鏡で写した」は残っていない");
  });

  test("冒頭の要約は main を公開元とし、現在の版を示す", () => {
    assert.match(handoff, /このリポジトリの `main`（Pages）で、安定版の決定は §0\.2 を参照/);
    assert.match(handoff, /最終更新：2026-12-17（trk368）/);
  });

  test("版の印（trk-build と cache）がそろっている", () => {
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    const cache = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    assert.equal(build, cache, "index.html と sw.js が同じ版を名乗る");
    assert.ok(handoff.includes(`trk-build=${build}`), "HANDOFF も同じ版");
  });

  test("配る前の線が書いてある（fail 0・22 本・実機は「確認済み」と書かない）", () => {
    const sec = handoff.slice(handoff.indexOf("## 0.2"), handoff.indexOf("### 0.1 版の要約"));
    assert.match(sec, /fail 0/);
    assert.match(sec, /22 本 OK/);
    assert.match(sec, /確認済みと書かない/);
  });
});
