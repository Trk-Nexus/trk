// SPDX-License-Identifier: GPL-3.0-or-later
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = p => fs.readFileSync(`${ROOT}/${p}`, "utf8");
const video = read("js/video-max.js"), css = read("css/style.css"), library = read("js/library.js");
const html = read("index.html"), media = read("js/media.js"), i18n = read("js/i18n.js");

function gesture(mode = "down") {
  const begin = video.indexOf("/* ---- 上端からのフリック"), end = video.indexOf("/* 動画を描く位置", begin);
  assert.ok(begin >= 0 && end > begin);
  let time = 1000, closed = 0;
  const stageTarget = {};
  const ctx = vm.createContext({
    isOn:true, core:{ settings:{ videoMaxCloseGesture:mode } }, window:{},
    root:{ getBoundingClientRect:() => ({top:0, height:800}) },
    stage:{ contains:t => t === stageTarget }, zoomPointers:new Set(), zoomView:{zoom:1},
    Date:{ now:() => time }, suppressHoldClick:false, closeMax:() => { closed++; ctx.isOn = false; },
  });
  vm.runInContext(video.slice(begin, end) + "\nglobalThis.api = {startCloseSwipe, moveCloseSwipe, endCloseSwipe, cancelCloseSwipe, closeGesture};", ctx);
  const event = (x, y, overrides = {}) => ({pointerType:"touch", pointerId:1, isPrimary:true, target:stageTarget, clientX:x, clientY:y, ...overrides});
  return { ctx, api:ctx.api, event, tick:ms => { time += ms; }, closed:() => closed };
}

test("top-edge swipe closes in the selected direction without accepting slow or diagonal movement", () => {
  for (const [mode, dx, dy, expected] of [["down",0,65,1],["right",65,0,1],["both",65,0,1],["none",0,100,0],["down",65,0,0],["down",60,70,0]]) {
    const g = gesture(mode); g.api.startCloseSwipe(g.event(30,80)); g.tick(100);
    g.api.moveCloseSwipe(g.event(30+dx,80+dy)); g.api.endCloseSwipe(g.event(30+dx,80+dy));
    assert.equal(g.closed(), expected, mode);
  }
  const slow = gesture(); slow.api.startCloseSwipe(slow.event(30,80)); slow.tick(500);
  slow.api.moveCloseSwipe(slow.event(30,120)); slow.api.endCloseSwipe(slow.event(30,180)); assert.equal(slow.closed(),0);
  const late = gesture(); late.api.startCloseSwipe(late.event(30,80)); late.tick(100); late.api.moveCloseSwipe(late.event(30,110));
  late.tick(801); late.api.endCloseSwipe(late.event(30,180)); assert.equal(late.closed(),0);
});

test("swipe ignores mouse, controls, lower screen, cancellation, second touch and APK handler", () => {
  for (const overrides of [{pointerType:"mouse"}, {target:{}}, {clientY:200}]) {
    const g=gesture(); g.api.startCloseSwipe(g.event(20,80,overrides)); g.tick(100); g.api.moveCloseSwipe(g.event(20,150)); g.api.endCloseSwipe(g.event(20,150)); assert.equal(g.closed(),0);
  }
  const g=gesture(); g.api.startCloseSwipe(g.event(20,80)); g.api.startCloseSwipe(g.event(30,90,{pointerId:2,isPrimary:false}));
  g.api.moveCloseSwipe(g.event(20,150)); g.api.endCloseSwipe(g.event(20,150)); assert.equal(g.closed(),0);
  const cancelled=gesture(); cancelled.api.startCloseSwipe(cancelled.event(20,80)); cancelled.api.cancelCloseSwipe(); cancelled.api.endCloseSwipe(cancelled.event(20,150)); assert.equal(cancelled.closed(),0);
  const zoomed=gesture(); zoomed.ctx.zoomView.zoom=2; zoomed.api.startCloseSwipe(zoomed.event(20,80));
  zoomed.api.moveCloseSwipe(zoomed.event(20,150)); zoomed.api.endCloseSwipe(zoomed.event(20,150)); assert.equal(zoomed.closed(),0);
  const apk=gesture(); apk.ctx.window.TrkApkUx={setSwipe(){}}; assert.equal(apk.api.closeGesture(),"none");
  apk.api.startCloseSwipe(apk.event(20,80)); apk.api.moveCloseSwipe(apk.event(20,150)); apk.api.endCloseSwipe(apk.event(20,150)); assert.equal(apk.closed(),0);
});

test("mobile player retains a single scrollable body and a reachable exit", () => {
  assert.match(css, /\.mediaDialog\{width:100%;height:100%;max-height:100%;min-height:0/);
  assert.match(css, /\.mediaBody\{flex:1 1 0;min-height:0;overflow-y:auto/);
  assert.match(css, /\.mediaExitBtn\{min-height:44px/);
  assert.match(css, /@media\(orientation:landscape\) and \(max-height:480px\)/);
});

test("audio extensions are accepted, have MIME hints and remain audio", () => {
  const list = library.match(/const MEDIA_EXT = \[([^\]]+)\]/)[1];
  for (const ext of ["mka","weba","m4b"]) {
    assert.ok(list.includes(`\"${ext}\"`));
    assert.ok(html.match(/id="mediaFile"[^>]*/)[0].includes(`.${ext}`));
    assert.ok(read("js/title-match.js").includes(ext));
  }
  assert.match(media, /mka:"audio\/x-matroska"/);
  assert.match(media, /weba:"audio\/webm"/);
  for (const key of ["videoMaxCloseGesture","videoGestureDown","videoGestureRight","videoGestureBoth","videoGestureNone"]) {
    assert.equal((i18n.match(new RegExp(`${key}:`, "g")) || []).length, 4);
  }
});

test("gesture setting validates imported values and synchronizes reset and APK visibility", () => {
  const core = read("js/core.js"), main = read("js/main.js");
  const constants = core.match(/const TRK_ENUM_VALUES = \{[\s\S]*?\n\};/)[0];
  const validate = core.slice(core.indexOf("function validImportedSettingEnum("), core.indexOf("\n}\n", core.indexOf("function validImportedSettingEnum(")) + 2);
  const run = vm.runInNewContext(`(()=>{${constants}; const LITE_ENUM_VALUES={}; ${validate}; return validImportedSettingEnum;})()`, {window:{}});
  for (const value of ["down","right","both","none"]) assert.equal(run("videoMaxCloseGesture",value),true);
  for (const value of ["off","bogus","constructor"]) assert.equal(run("videoMaxCloseGesture",value),false);
  assert.match(core, /const SETTING_ENUM_KEYS = \[[\s\S]*?"videoMaxCloseGesture"[\s\S]*?\]/);
  const source = main.slice(main.indexOf("function showVideoMaxCloseGesture()"),main.indexOf('core.$("videoMaxCloseGesture").addEventListener'));
  const nodes = {videoMaxCloseGesture:{},videoMaxCloseGestureField:{}};
  const handlers = {};
  const context = {window:{}, core:{settings:{videoMaxCloseGesture:"right"}, $:id => nodes[id], on:(name, cb) => {handlers[name]=cb;}}};
  vm.runInNewContext(source,context);
  handlers.settings(); assert.equal(nodes.videoMaxCloseGesture.value,"right"); assert.equal(nodes.videoMaxCloseGestureField.hidden,false);
  context.window.TrkApkUx={setSwipe(){}}; handlers.settings(); assert.equal(nodes.videoMaxCloseGestureField.hidden,true);
  context.core.settings.videoMaxCloseGesture="down"; handlers.videoPrefsReset(); assert.equal(nodes.videoMaxCloseGesture.value,"down");
});
