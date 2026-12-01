/* ✨ trk360（M5 の②）：起動のいちばん重い所を外した回の見張り。
 *
 * trk358 で計測 → trk359 で 2 本を後回し → そのあと **DOMContentLoaded の処理をファイル別に測って**
 * 分かったこと：`js/frame-interp.js` が 1 本で **約 1.2 秒**（この機械）。既定は「オフ」なのに、
 * 起動のたびに WebGL2 の面とフラグメントシェーダー 5 本を作っていました。
 *
 * ここは静的に守れる約束:
 *   ① 起動の処理（DOMContentLoaded）で本物の面を作らない
 *   ② 「使えるか」の問い合わせ（supported）は、本物を作らない軽い見方だけ
 *   ③ 使うときには必ず作る（モードを入れたとき・映像の面に付いたとき）＝ 機能を殺していない
 *   ④ 記録（BACKLOG M5・HANDOFF §7）と数字が合っている
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const fi = read("js/frame-interp.js");
const media = read("js/media-player-mode.js");
const backlog = read("docs/BACKLOG-2026-11-02.md");
const handoff = read("docs/HANDOFF.md");
const sw = read("sw.js");
const html = read("index.html");

describe("trk360 起動の処理で WebGL の面を作らない", () => {
  test("DOMContentLoaded では tryInit() を呼ばない", () => {
    const at = fi.indexOf('addEventListener("DOMContentLoaded"');
    assert.ok(at > 0, "DOMContentLoaded の登録がある");
    const line = fi.slice(at, fi.indexOf("\n", at));
    assert.ok(!/tryInit\(\)/.test(line), `起動で tryInit を呼んでいない: ${line}`);
    assert.match(line, /rvfcOn = useRvfc\(\)/, "軽い準備（requestVideoFrameCallback の有無）だけ");
  });

  test("「使えるか」は本物を作らない見方（probe）で答える", () => {
    assert.match(fi, /function probe\(\) \{/, "probe がある");
    assert.match(fi, /supported: \(\) => !blocked && \(ok2 \|\| probe\(\)\)/, "supported は probe");
    assert.match(fi, /supported: ok2 \|\| probe\(\), blocked/, "stats も probe");
    const probeBody = fi.slice(fi.indexOf("function probe()"), fi.indexOf("function tryInit()"));
    assert.ok(!/makeProgram|createVertexArray|glc = document\.createElement/.test(probeBody), "probe は面もシェーダーも作らない");
  });

  test("使うときには作る（モードを入れたとき・面に付いたとき）", () => {
    const setMode = fi.slice(fi.indexOf("function setMode("), fi.indexOf("function stats()"));
    assert.match(setMode, /if \(tryInit\(\)\)/, "モードを入れたら作る");
    const attach = fi.slice(fi.indexOf("function attach("), fi.indexOf("function detach("));
    assert.match(attach, /if \(mode\(\) === "off"\) return true;/, "off のときは作らない");
    assert.match(attach, /if \(!tryInit\(\)\) return false;/, "off 以外なら作る");
  });

  test("メディアプレーヤーの設定欄は、開いただけで重い処理を走らせない", () => {
    const render = media.slice(media.indexOf("function renderInterp()"), media.indexOf("function drawMediaStage()"));
    assert.ok(!/FI && FI\.supported\(\)/.test(render), "supported() を直に呼ばない");
    assert.match(render, /const supported = !!FI && \(m !== "off" \|\| !!FI\.supported\(\)\);/);
  });
});

describe("trk360 記録", () => {
  test("BACKLOG M5 に、②の結果（frame-interp）が数字つきで残っている", () => {
    const row = backlog.split("\n").find(l => l.startsWith("| **M5**"));
    assert.ok(row.includes("frame-interp"), "frame-interp を名指ししている");
    assert.ok(row.includes("trk360"), "trk360 の回だと分かる");
    assert.ok(/1\.2 秒|1191 ms|約 1\.2/.test(row), "実測の重さが残っている");
  });

  test("HANDOFF §7 に trk360 の節がある", () => {
    assert.match(handoff, /- \*\*✨ trk360：/);
    const at = handoff.indexOf("- **✨ trk360：");
    const sec = handoff.slice(at, handoff.indexOf("\n- **", at + 10));
    assert.match(sec, /frame-interp\.js/);
    assert.match(sec, /既定が「?オフ/);
  });

  test("版の印はそろっている（trk360 以降ずっと）", () => {
    const v = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    assert.ok(Number(v.slice(3)) >= 360, `版は trk360 以降（いま ${v}）`);
    assert.equal(build, v, "trk-build と CACHE の版が同じ");
  });
});
