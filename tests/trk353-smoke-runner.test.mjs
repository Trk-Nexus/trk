/* 🧪 trk353：ブラウザ確認（smoke）を 1 本ずつ流す道具と、配布 ZIP の「作りすぎ」防止の見張り。
 *
 * ここで守るのは **道具の約束**（Chromium はこの環境では動かないので、振る舞いは文字で見る）：
 *   ① 1 本ずつ・時間切れつき・残りを掃除・失敗は読める形で出す
 *   ② その本が要る env を、渡されていなければ **skip**（落とさない）
 *   ③ 配布物は SMOKE_BASE と**別の根**（SMOKE_DIST_BASE）で見る（混ぜると全部落ちる）
 *   ④ 版を名乗る物が変わっていない回は、ZIP を作り直さない（作り直すと中身と版が食い違う）
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const runner = read("tools/smoke/run-all.mjs");
const packer = read("tools/pack-standalone.mjs");
const dist = read("tools/smoke/dist-smoke.mjs");
const smokeReadme = read("tools/smoke/README.md");

describe("trk353 流す道具（tools/smoke/run-all.mjs）", () => {
  test("1 本ずつ・時間切れつき・残りは群ごと殺す", () => {
    assert.match(runner, /const TIMEOUT = Number\(process\.env\.SMOKE_TIMEOUT \|\| 300\) \* 1000/);
    assert.match(runner, /detached: true/, "プロセス群で起こす");
    assert.match(runner, /function killTree\(child\)/, "群ごと止める関数がある");
    assert.match(runner, /process\.kill\(-child\.pid, "SIGKILL"\)/, "群の先頭へ送る");
    assert.match(runner, /killTree\(child\);\s*\n\s*resolve\(\{ file, state: "timeout"/, "時間切れで群ごと止める");
  });

  test("Chromium と使い捨てプロファイルを片付ける（前の本の残りで次の本が固まる）", () => {
    assert.match(runner, /pkill/);
    assert.match(runner, /puppeteer_dev_chrome_profile-/);
    assert.ok(runner.indexOf("sweepChromium();\n  process.stdout.write") > 0, "各本の前に掃除する");
  });

  test("要る env が無い本は skip（落とさない）・配布物は別の根", () => {
    assert.match(runner, /state: "skip"/);
    assert.match(runner, /base: "SMOKE_DIST_BASE"/);
    assert.match(runner, /SMOKE_BASE: needBase/, "その本だけ SMOKE_BASE を差し替える");
    assert.match(runner, /index\.html が読めません/, "アプリの根を先に確かめる");
  });

  test("失敗は「NG の行 → 例外の文 → 出力の末尾」で見せる（スタックの底だけにしない）", () => {
    assert.match(runner, /NG \|not ok \|✗ /);
    assert.match(runner, /errFirst/);
    assert.match(runner, /\.slice\(0, 200\)/, "長い行は切る");
  });

  test("そのまま流すと重いと書いてある（まず --only で 1〜2 本）", () => {
    assert.match(runner, /--only=/);
    assert.match(runner, /数十分/);
    assert.match(smokeReadme, /## 27\. 24 本をまとめて流す/, "README §27 がある");
    assert.match(smokeReadme, /run-all\.mjs/);
  });
});

describe("trk353 配布 ZIP を「作りすぎない」", () => {
  test("版を名乗る物が変わっていない回は作らない口がある", () => {
    assert.match(packer, /export function versionMarksChanged/);
    assert.match(packer, /args\["skip-if-docs-only"\]/);
    assert.match(packer, /版を名乗る物（sw\.js・index\.html・js\/・css\/）が変わっていないので作りません/);
    assert.match(packer, /const marks = \["sw\.js", "index\.html", "package\.json", "manifest\.webmanifest"\]/);
  });

  test("判定の材料は git の差分（追跡ファイルだけ・HEAD と比べる）", () => {
    assert.match(packer, /git", \["-C", ROOT, "diff", "--name-only", from, "--"\]/);
    assert.match(packer, /return \{ known: true, changed, marked/);
  });

  test("dist-smoke は「前の版のまま」を、表示したうえで許せる", () => {
    assert.match(dist, /SMOKE_ALLOW_OLDER/);
    assert.match(dist, /前の版 \$\{boot\.build\} も可/, "許したことは必ず出す");
    assert.match(smokeReadme, /SMOKE_ALLOW_OLDER=1/);
  });
});

describe("trk353 見つけて直した本物の不具合", () => {
  test("head-tools の close は見切りをつける（2 回目の close が返らない）", () => {
    const src = read("tools/smoke/head-tools-smoke.mjs");
    assert.match(src, /async function closeQuietly\(browser\)/);
    assert.match(src, /setTimeout\(res, 5000\)/, "5 秒で見切る");
    assert.ok(!/  await browser\.close\(\);/.test(src), "待ち続ける close は残っていない");
    assert.match(src, /trk353/, "なぜ足したかが書いてある");
  });

  test("README に、つまずいた 3 つが書いてある（次に同じ穴を踏まない）", () => {
    for (const key of ["Node is not clickable", "puppeteer_dev_chrome_profile-", "browser.close()\` が返らない"]) {
      assert.ok(smokeReadme.includes(key), `${key} が README にある`);
    }
  });
});
