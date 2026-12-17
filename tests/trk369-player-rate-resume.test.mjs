// SPDX-License-Identifier: GPL-3.0-or-later
/* trk369: プレイヤーで聴いている曲を一時停止→再開しても、ゲームの速度（settings.rate）へ書き換えない。
   以前は speed.js が title の play のたびに settings.rate を当てていたため、
   通知・イヤホン・ロック画面からの再開で曲の途中から音が速くなった（trk-apk の実機報告）。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const speedSrc = fs.readFileSync(`${ROOT}/js/speed.js`, "utf8");
const block = speedSrc.match(/let titleRateOwner = "preview";[\s\S]*?\n\}\);\n/)?.[0];
assert.ok(block, "the title-rate block can be isolated");

function harness() {
  const listeners = {};
  const video = { playbackRate: 1, paused: true, addEventListener: (t, f) => { (listeners[t] ||= []).push(f); } };
  const fire = t => (listeners[t] || []).forEach(f => f());
  const sandbox = { window: { _trkMediaPlayerMode: false }, core: { phase: "title", settings: { rate: 1.5 }, video } };
  vm.createContext(sandbox);
  vm.runInContext(`${block}\nthis.isPreview = titleRateIsPreview;`, sandbox);
  return { sandbox, video, fire };
}

test("選曲中のプレビューには選んだ速度を当てる", () => {
  const { video, fire, sandbox } = harness();
  fire("loadstart"); fire("play");
  assert.equal(video.playbackRate, 1.5);
  assert.equal(sandbox.isPreview(), true);
});

test("プレイヤーで鳴らした曲は、再開しても閉じて流し続けても速度を変えない", () => {
  const { video, fire, sandbox } = harness();
  fire("loadstart");
  sandbox.window._trkMediaPlayerMode = true;
  video.playbackRate = 1;            /* mediaRate */
  fire("play");                       /* プレイヤーで再生 */
  fire("play");                       /* 通知から一時停止→再開 */
  assert.equal(video.playbackRate, 1);
  assert.equal(sandbox.isPreview(), false, "speed bar must not retarget the player");
  sandbox.window._trkMediaPlayerMode = false;   /* プレイヤーを閉じてそのまま流す */
  fire("play");                       /* イヤホンで再開 */
  assert.equal(video.playbackRate, 1);
  assert.equal(sandbox.isPreview(), false);
});

test("曲を読み込み直すとプレビュー扱いに戻る", () => {
  const { video, fire, sandbox } = harness();
  sandbox.window._trkMediaPlayerMode = true; fire("play");
  sandbox.window._trkMediaPlayerMode = false;
  fire("loadstart"); video.playbackRate = 1; fire("play");
  assert.equal(video.playbackRate, 1.5);
});

test("速度バーはプレビューのときだけ鳴っている曲に当てる", () => {
  assert.match(speedSrc, /core\.phase === "title" && !core\.video\.paused && titleRateIsPreview\(\)\) core\.video\.playbackRate = r;/);
  assert.doesNotMatch(speedSrc, /addEventListener\("play", \(\) => \{ if \(core\.phase === "title"\) core\.video\.playbackRate = core\.settings\.rate; \}\);/);
});
