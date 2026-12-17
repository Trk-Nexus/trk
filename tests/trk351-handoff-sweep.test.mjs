/* 📦 trk351：HANDOFF の棚卸し（大きくなりすぎた §7 を、いま効く記録だけに戻す）の見張り。
 *
 * なぜ要るか：§7「最近の変更」は版ごとに増え続け、trk350 の時点で **2017 行・601KB** になっていました。
 * いま効いている記録（直近の版）に届くまでが遠いので、古い記録は `docs/HANDOFF-ARCHIVE.md` へ移しました。
 * ここでは「移した先にちゃんと在る」「README の一覧が壊れていない」「§1.5 の数字が古いままになっていない」を見ます。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const handoff = read("docs/HANDOFF.md");
const archive = read("docs/HANDOFF-ARCHIVE.md");
const readme = read("release/README-standalone.txt");

/** §7 の中だけを取り出す（`## 7.` から次の `## ` まで） */
function section7(text) {
  const at = text.indexOf("## 7. 最近の変更");
  assert.ok(at >= 0, "§7 がある");
  const rest = text.slice(at + "## 7. 最近の変更".length);
  /* 見出しの直後（改行）から次節まで。trk330 の見出しは「📦 1.1.8：trk219…」ではなく trkN 形式でない版もあるため番号は拾える物だけ */
  const end = rest.search(/\n## \d/);
  return end < 0 ? rest : rest.slice(0, end);
}

/** 見出しの行（`- **…trkN：…**`）から版番号を拾う */
const entryNumbers = text => [...text.matchAll(/^- \*\*.+?trk(\d+)：/gm)].map(m => Number(m[1]));

describe("trk351 HANDOFF §7 の棚卸し", () => {
  test("§7 は直近（trk276 以降）だけを持つ", () => {
    const nums = entryNumbers(section7(handoff));
    assert.ok(nums.length > 0, "見出しがある");
    assert.deepEqual(nums.filter(n => n < 276), [], "trk276 より前の記録は残っていない（trk366 の棚卸し）");
    /* 版番号の順は「大きい方が上」＝降順（trk328〜330 は追補で並びが前後するので、その 3 つだけは順不問） */
    const sorted = [...nums].sort((a, b) => b - a);
    const relaxed = (arr) => arr.filter(n => n < 328 || n > 330);
    assert.deepEqual(relaxed(sorted), relaxed(nums), "新しい順に並んでいる");
    assert.ok(nums.includes(350), "いまの版（trk350）が先頭側にある");
  });

  test("本体は前より小さく、アーカイブは大きくなっている（移した先が在る）", () => {
    /* 移す前は 2017 行・約 601KB あった。ここでは「育ちすぎていない」ことだけ見る（行数に余裕を持たせる） */
    const lines = handoff.split("\n").length;
    assert.ok(lines < 1900, `docs/HANDOFF.md は 1900 行未満（いま ${lines} 行）`);
    assert.ok(archive.length > 150_000, `アーカイブは中身を持つ（いま ${archive.length} 文字）`);
    assert.match(archive, /## §7 の続き（trk211〜trk246/, "移した先の見出しがある");
  });

  test("移した記録はアーカイブに在る（trk211・trk246・📦 1.1.8）", () => {
    const moved = archive.slice(archive.indexOf("## §7 の続き（trk211〜trk246"));
    for (const want of ["trk211：", "trk246：", "📦 1.1.8："]) {
      assert.ok(moved.includes(want), `${want} がアーカイブに在る`);
    }
    /* 本体には無い（二重に持たない） */
    assert.ok(!section7(handoff).includes("**📦 1.1.8：trk219 を配る版"), "本体には残っていない");
  });

  test("移した先の案内が §7 の末尾にあり、アーカイブを指している", () => {
    const sec = section7(handoff);
    assert.match(sec, /HANDOFF-ARCHIVE\.md/, "アーカイブへのリンクがある");
    assert.match(sec, /当時の状態のまま/, "数字が当時のものだと書いてある");
    assert.match(sec, /trk(255|258|261|276|291) 以降はここに残します/, "残す範囲を書いてある");
  });

  test("README の一覧（§7 にある版）は §7 の見出しと一致したまま", async () => {
    const { handoffVersions, versionLines, readmeBlock } = await import("../tools/readme-versions.mjs");
    assert.deepEqual(readmeBlock(readme), versionLines(handoffVersions(handoff)));
    assert.ok(readmeBlock(readme).length >= 50, "一覧が痩せていない（§7 の版が全部ある）");
  });
});

describe("trk351 §1.5「いまの状態」が古い数字を言っていない", () => {
  const sec15 = (() => {
    const from = handoff.indexOf("## 1.5 ");
    const to = handoff.indexOf("\n## 2. ", from);
    return handoff.slice(from, to);
  })();

  test("見出しの日付とテスト件数がいまのもの", () => {
    assert.match(sec15, /## 1\.5 .*（2026-12-17）/, "現在の更新日");
    assert.match(handoff, /trk368 の `npm run check` \*\*2626 pass \/ 0 fail\*\*/, "最新の検査件数を記録");
    assert.ok(!/1762 pass/.test(sec15), "trk289 時点の古い件数は残っていない");
  });

  test("配り方の行が、ZIP を配ると読めない", () => {
    assert.ok(!/配布ZIPは作りません/.test(sec15), "古い言い方は消してある");
    assert.match(sec15, /2 つの版（全部入り／軽量）/, "何のための ZIP かを書いてある");
  });

  test("Service Worker の行は sw.js の cache と同じ（trk351）", () => {
    const cache = (read("sw.js").match(/const CACHE = "([^"]+)"/) || [])[1];
    assert.equal(cache, "trk-v2026.12.17-trk368");
    assert.ok(sec15.includes(cache), "§1.5 が同じ cache 名を名乗る");
  });
});

describe("trk351 配布物（全部入り／軽量）の作り方", () => {
  test("道具は版ごとに名前と日付を渡せる（trk273 から同じ）", () => {
    const tool = read("tools/pack-standalone.mjs");
    assert.match(tool, /args\.name/, "--name を受ける");
    assert.match(tool, /args\.date/, "--date を受ける");
    assert.match(tool, /--check-only/, "作らずに見るだけの口がある");
  });

  test("smoke の手順が README にあり、両方の版を見ると書いてある", () => {
    const smoke = read("tools/smoke/README.md");
    assert.match(smoke, /## 26\. 配布物/, "§26 が在る");
    assert.match(smoke, /trk-standalone-full-/, "全部入りの ZIP 名");
    assert.match(smoke, /trk-standalone-slim-/, "軽量の ZIP 名");
    assert.match(smoke, /dist-smoke\.mjs/, "道具の名前");
  });

  test("軽量版は 3D のモデルを配らず、入手先の案内に切り替わる（trk190 のまま）", () => {
    const mmd = read("js/mmd.js");
    assert.match(mmd, /guides\.push/);
    assert.match(mmd, /const showGuides = !presets\.length && guides\.length > 0/);
  });
});
