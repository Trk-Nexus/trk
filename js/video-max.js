// SPDX-License-Identifier: GPL-3.0-or-later
/* ============================================================================
   trk! video-max.js — 🖥 動画の全画面表示（最大化ビューア）
   ・📺 TVドックの ⛶（＝「次の曲」の右のボタン）と、メディアプレーヤーの
     「全画面で表示」から開きます。
   ・いま流れている動画を、画面いっぱいに映します（縦横比は変えません）。
     音声だけの曲は、曲パックの背景画像を映します。
   ・閉じる：✕ ／ ESC ／ 黒いところのクリック。音の設定は変えません。
   ・ゲームが始まったら自動で閉じます（判定や記録には影響しません）。
   ============================================================================ */
"use strict";
(() => {
  const core = window.Trk.core;

/* ============ 文章（接頭辞 videoMax…） ============ */
Object.assign(TEXT.ja, {
  videoMaxTitle: "🖥 動画の全画面表示",
  videoMaxToast: "🖥 動画を全画面で表示します",
  videoMaxClose: "✕ 閉じる",
  videoMaxPlay: "▶ 再生", videoMaxPause: "⏸ 一時停止",
  videoMaxFull: "⛶ ブラウザーの全画面", videoMaxExitFull: "⛶ ブラウザーの全画面を終了",
  videoMaxNoVideo: "まだ動画がありません。曲を選ぶと、ここに全画面で映します。",
  videoMaxHint: "左右を長押し：巻き戻し／早送り（徐々に加速）　動画をクリック：再生／一時停止　←→：10秒　ホイール：ポインターの位置で拡大・縮小（100〜500%）　ドラッグ：表示位置を動かす　🔍：100%に戻す　⛶：ブラウザーの全画面　ESC か ✕ で閉じます",
  /* 🎛 trk330：プレイヤーで長押しシークがオフのときの説明（長押しの一文だけを抜く） */
  videoMaxHintNoHold: "動画をクリック：再生／一時停止　←→：10秒　ホイール：ポインターの位置で拡大・縮小（100〜500%）　ドラッグ：表示位置を動かす　🔍：100%に戻す　⛶：ブラウザーの全画面　ESC か ✕ で閉じます",
  videoMaxZoomReset: "🔍 拡大率 {n}%（クリックで100%に戻す）",
  videoMaxSeek: "再生位置", videoMaxBack10: "10秒戻す", videoMaxForward10: "10秒進む",
  videoMaxPrev: "前の曲", videoMaxNext: "次の曲",
  videoMaxChromeShown: "操作を表示（3秒）",
  videoMaxZoomHint: "ホイールで拡大・縮小（1回あたりの量は ⚙ 設定 → 🎨 見た目）"
});
Object.assign(TEXT.en, {
  videoMaxTitle: "🖥 Full-screen video",
  videoMaxToast: "🖥 Showing the video full screen",
  videoMaxClose: "✕ Close",
  videoMaxPlay: "▶ Play", videoMaxPause: "⏸ Pause",
  videoMaxFull: "⛶ Browser full screen", videoMaxExitFull: "⛶ Exit browser full screen",
  videoMaxNoVideo: "No video yet. Pick a song and it plays here full screen.",
  videoMaxHint: "Hold left / right: rewind / forward (accelerates) · Click the video: play / pause · ←→: 10 s · Wheel: zoom at the pointer (100–500%) · Drag: move the view · 🔍: back to 100% · ⛶: browser full screen · ESC or ✕ closes",
  /* 🎛 trk330：プレイヤーで長押しシークがオフのときの説明（長押しの一文だけを抜く） */
  videoMaxHintNoHold: "Click the video: play / pause · ←→: 10 s · Wheel: zoom at the pointer (100–500%) · Drag: move the view · 🔍: back to 100% · ⛶: browser full screen · ESC or ✕ closes",
  videoMaxZoomReset: "🔍 Zoom {n}% (click to go back to 100%)",
  videoMaxSeek: "Position", videoMaxBack10: "Back 10 seconds", videoMaxForward10: "Forward 10 seconds",
  videoMaxPrev: "Previous song", videoMaxNext: "Next song",
  videoMaxChromeShown: "Showing controls (3 s)",
  videoMaxZoomHint: "Wheel to zoom in and out (the step size is in Settings → 🎨 Appearance)"
});
Object.assign(TEXT.zh, {
  videoMaxTitle: "🖥 视频全屏显示",
  videoMaxToast: "🖥 正在全屏显示视频",
  videoMaxClose: "✕ 关闭",
  videoMaxPlay: "▶ 播放", videoMaxPause: "⏸ 暂停",
  videoMaxFull: "⛶ 浏览器全屏", videoMaxExitFull: "⛶ 退出浏览器全屏",
  videoMaxNoVideo: "还没有视频。选择歌曲后会在这里全屏播放。",
  videoMaxHint: "长按左侧／右侧：快退／快进（逐渐加速）　点击视频：播放／暂停　←→：10秒　滚轮：以指针位置为中心放大／缩小（100〜500%）　拖动：移动画面　🔍：回到100%　⛶：浏览器全屏　按 ESC 或 ✕ 关闭",
  /* 🎛 trk330：プレイヤーで長押しシークがオフのときの説明（長押しの一文だけを抜く） */
  videoMaxHintNoHold: "点击视频：播放／暂停　←→：10秒　滚轮：以指针位置为中心放大／缩小（100〜500%）　拖动：移动画面　🔍：回到100%　⛶：浏览器全屏　按 ESC 或 ✕ 关闭",
  videoMaxZoomReset: "🔍 缩放 {n}%（点击回到100%）",
  videoMaxSeek: "播放位置", videoMaxBack10: "后退 10 秒", videoMaxForward10: "前进 10 秒",
  videoMaxPrev: "上一首", videoMaxNext: "下一首",
  videoMaxChromeShown: "显示操作（3 秒）",
  videoMaxZoomHint: "用滚轮放大／缩小（每次的量在 ⚙ 设置 → 🎨 外观）"
});
Object.assign(TEXT.ko, {
  videoMaxTitle: "🖥 영상 전체 화면",
  videoMaxToast: "🖥 영상을 전체 화면으로 보여 줍니다",
  videoMaxClose: "✕ 닫기",
  videoMaxPlay: "▶ 재생", videoMaxPause: "⏸ 일시정지",
  videoMaxFull: "⛶ 브라우저 전체 화면", videoMaxExitFull: "⛶ 브라우저 전체 화면 끝내기",
  videoMaxNoVideo: "아직 영상이 없습니다. 곡을 고르면 여기 전체 화면으로 보여 줍니다.",
  videoMaxHint: "왼쪽／오른쪽 길게 누르기: 되감기／빨리 감기 (점점 가속)　영상을 클릭: 재생／일시정지　←→: 10초　휠: 포인터 위치를 중심으로 확대·축소 (100〜500%)　드래그: 화면 이동　🔍: 100%로 되돌리기　⛶: 브라우저 전체 화면　ESC 또는 ✕ 로 닫습니다",
  /* 🎛 trk330：プレイヤーで長押しシークがオフのときの説明（長押しの一文だけを抜く） */
  videoMaxHintNoHold: "영상을 클릭: 재생／일시정지　←→: 10초　휠: 포인터 위치를 중심으로 확대·축소 (100〜500%)　드래그: 화면 이동　🔍: 100%로 되돌리기　⛶: 브라우저 전체 화면　ESC 또는 ✕ 로 닫습니다",
  videoMaxZoomReset: "🔍 확대율 {n}% (클릭하면 100%로)",
  videoMaxSeek: "재생 위치", videoMaxBack10: "10초 되감기", videoMaxForward10: "10초 빨리 감기",
  videoMaxPrev: "이전 곡", videoMaxNext: "다음 곡",
  videoMaxChromeShown: "조작 표시 (3초)",
  videoMaxZoomHint: "휠로 확대·축소 (1회당 양은 ⚙ 설정 → 🎨 모양)"
});

const videoEl = document.getElementById("video");
if (!videoEl) return;

let root = null, canvas = null, ctx = null, stage = null;
let topBar = null, titleNode = null, playNode = null, fsNode = null, closeNode = null;
/* 🎬 trk262：下のバー（操作）と、その中身 */
let bottomBar = null, backNode = null, fwdNode = null, seekRange = null, timeNode = null;
let chromeShownKey = "", revealUntil = 0, seekDragging = false;
let noteNode = null, hintNode = null, seekNode = null;   /* ⏩ 長押しシークの中央表示（trk188） */
let subsNode = null;   /* 💬 字幕オーバーレイ（trk169・映像は canvas 描画なので字幕は DOM で重ねる） */
let raf = 0, isOn = false, playedByUs = false, idleTimer = 0;
const watchers = new Set();

/* core.js のグローバル（let 宣言）は、読み込み前・初期化前だと参照できないので必ず守る */
const songTitle = () => { try { const song = core.currentSong; return (song && (typeof songDisplayTitle === "function" ? songDisplayTitle(song) : (song.title || song.name))) || ""; } catch (_) { return ""; } };
const hasFrames = () => { try { return !!videoEl.videoWidth && videoEl.readyState >= 2 && !!videoEl.src; } catch (_) { return false; } };
const packImage = () => { try { return (core.bgImage && core.bgImage.naturalWidth) ? core.bgImage : null; } catch (_) { return null; } };

function notify() { for (const fn of [...watchers]) { try { fn(isOn); } catch (_) {} } }
function setI18n(node, key) { if (!node) return; node.textContent = tr(key); node.dataset.i18n = key; }

/* ---- ブラウザーの全画面（対応しているときだけ） ---- */
const fsSupported = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const fsCurrent = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function toggleBrowserFullscreen() {
  try {
    if (fsCurrent()) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) { const p = exit.call(document); if (p && p.catch) p.catch(() => {}); }
      return;
    }
    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (!req) return;
    const p = req.call(root);
    if (p && p.catch) p.catch(() => {});   /* 許可されなくても、アプリ内の全画面はそのまま使える */
  } catch (_) {}
}
function syncFsLabel() {
  if (!fsNode) return;
  const on = !!fsCurrent();
  fsNode.classList.toggle("selected", on);
  fsNode.textContent = "⛶";
  fsNode.title = tr(on ? "videoMaxExitFull" : "videoMaxFull");
  fsNode.setAttribute("aria-label", fsNode.title);
  fsNode.setAttribute("aria-pressed", String(on));
}

/* ---- 操作まわり ---- */
function togglePlay() {
  try {
    if (videoEl.paused) { const p = videoEl.play(); if (p && p.catch) p.catch(() => {}); }
    else videoEl.pause();
    playedByUs = false;   /* 自分で操作したあとは、閉じるときに勝手に止めない */
  } catch (_) {}
}
function seekBy(delta) {
  try {
    if (!Number.isFinite(videoEl.duration)) return;
    videoEl.currentTime = Math.max(0, Math.min(videoEl.duration, (videoEl.currentTime || 0) + delta));
  } catch (_) {}
}
async function stepTrack(dir) {
  try {
    const mp = window.TrkMediaPlayer;
    if (mp && typeof mp.isOpen === "function" && mp.isOpen() && typeof mp.step === "function") {
      await mp.step(dir);
      return;
    }
    const lib = window.Trk && window.Trk.library;
    if (!lib) return;
    const next = dir < 0 ? (typeof lib.prevSong === "function" ? lib.prevSong() : null)
                         : (typeof lib.nextSong === "function" ? lib.nextSong() : null);
    if (next && typeof lib.selectSong === "function") await lib.selectSong(next);
  } catch (_) {}
}

/* ---- ⏩ 全画面の左右長押しシーク（trk188）----
   映像エリア（stage）の左半分＝巻き戻し、右半分＝早送り。負の playbackRate は使わず
   currentTime の移動だけで行う。450ms 後に 2 秒/回で開始し、250ms ごとに、8 回（＝2 秒）
   ごとに 2 秒/回ずつ加速して 20 秒/回で頭打ち。上部のボタンは長押し対象外。 */
let holdPointer = null, holdStartX = 0, holdStartY = 0, holdDirection = 0;
let holdTimer = 0, holdTicks = 0, suppressHoldClick = false;
function holdSeekStep(ticks) {
  return Math.min(20, 2 + Math.floor(Math.max(0, ticks) / 8) * 2);
}
function stopHoldSeek() {
  clearTimeout(holdTimer); holdTimer = 0;
  holdPointer = null;
  if (seekNode) seekNode.hidden = true;
}
/* 🎛 trk330：プレイヤー（メディアプレイヤーの中の全画面）では、長押しシークは既定オフ。
   ❓謎設定 videoMaxHoldSeek で使えるようにする。プレイヤーの外（TV ドックの全画面）は今までどおり。
   加えて、プレイヤーでは約15秒（250ms × 60 回）で必ず止める（解除イベントが失われたときの保険）。 */
const HOLD_LIMIT_TICKS = 60;
const holdSeekAllowed = () => window._trkMediaPlayerMode !== true || !!(core.settings && core.settings.videoMaxHoldSeek === true);
function tickHoldSeek() {
  if (!isOn || holdPointer === null || document.hidden || !holdSeekAllowed()
      || (window._trkMediaPlayerMode === true && holdTicks >= HOLD_LIMIT_TICKS)) { stopHoldSeek(); return; }
  suppressHoldClick = true;   /* 離したときに出る click で画面を閉じさせない */
  const seconds = holdSeekStep(holdTicks++);
  seekBy(holdDirection * seconds);
  playedByUs = false;
  if (seekNode) { seekNode.hidden = false; seekNode.textContent = `${holdDirection < 0 ? "⏪ −" : "⏩ +"}${seconds}s`; }
  pokeChrome();
  holdTimer = setTimeout(tickHoldSeek, 250);
}
function startHoldSeek(e) {
  if (!isOn || !holdSeekAllowed()) return;   /* 🎛 trk330：プレイヤーでは既定オフ */
  if (holdPointer !== null) { stopHoldSeek(); suppressHoldClick = true; return; }   /* 2本目：増やさない */
  suppressHoldClick = false;
  if (e.isPrimary === false || (e.button != null && e.button !== 0) || !Number.isFinite(videoEl.duration) || videoEl.duration <= 0) return;
  const rect = stage.getBoundingClientRect();
  holdPointer = e.pointerId; holdStartX = e.clientX; holdStartY = e.clientY;
  holdDirection = e.clientX < rect.left + rect.width / 2 ? -1 : 1;
  holdTicks = 0;
  holdTimer = setTimeout(tickHoldSeek, 450);
}
function moveHoldSeek(e) {
  if (e.pointerId !== holdPointer) return;
  if (Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 24) {   /* 指を大きく動かしたら中止 */
    suppressHoldClick = true; stopHoldSeek();
  }
}
function endHoldSeek(e) {
  if (e.pointerId === holdPointer) stopHoldSeek();
}
/* ---- 🎬 trk262：操作パネルの出かた（full／bottom／always／none） ----
   判断そのものは js/viewer-chrome.js（純粋な計算）が持つ。ここは「触れた・止まっている・
   端に触れて出している」を渡して、上の帯（曲名）と下のバー（操作）を出し入れするだけ。
   暗くする膜は作らない（CSS も半透明の帯だけ）。none でも ESC・映像の外のクリック・
   画面の上下 24px に触れたとき（3秒）・一時停止中は操作を出せる。 */
const vcApi = () => (window.Trk && window.Trk.viewerChrome) || null;
function chromeMode() {
  const vc = vcApi();
  return vc ? vc.mode(core.settings && core.settings.videoMaxChrome) : "full";
}
function momentarilyRevealing() { return Date.now() < revealUntil; }
function syncChrome() {
  if (!root) return;
  const vc = vcApi();
  const m = chromeMode();
  const idle = root.classList.contains("idle");
  const want = vc
    ? vc.bars(m, { touched: !idle, revealing: momentarilyRevealing(), paused: !!videoEl.paused })
    : { top: !idle, bottom: false };
  /* 🎯 trk334：焦点が中にあるバーは隠さない（`hidden` にすると、その中のボタンはタブ順から
     消えて焦点が body へ落ちる＝WCAG 2.4.11）。full は「触れた」でしか出さないので、
     キーボードで中を辿っているあいだも見えている必要がある。 */
  const show = vc ? vc.holdForFocus(want, { top: focusInside(topBar), bottom: focusInside(bottomBar) }) : want;
  const key = m + "|" + (show.top ? 1 : 0) + "|" + (show.bottom ? 1 : 0) + "|" + (idle ? 1 : 0);
  if (key === chromeShownKey) return;
  chromeShownKey = key;
  root.dataset.chrome = m;
  if (topBar) topBar.hidden = !show.top;
  if (bottomBar) bottomBar.hidden = !show.bottom;
  if (hintNode) hintNode.hidden = m !== "full" || !show.bottom;
  root.classList.toggle("chromeShown", !!show.bottom);
}
/* その帯の中に焦点があるか（帯が無い・隠れているときは false） */
function focusInside(barEl) {
  if (!barEl || barEl.hidden || !document.activeElement) return false;
  return barEl.contains(document.activeElement);
}
/* 🎯 trk336：帯の中に焦点があるあいだは「触っていない」ことにしない。
   時計だけで idle にすると、キーボードで操作している人の足元で帯が消える（WCAG 2.4.11）。
   trk334 は「焦点が入った瞬間に出す」までで、**入りっぱなしでも時間で消える**のが残っていた
   （Chromium 141 で実測：開いて 8 秒で idle になり、Chrome からバーが隠れた）。 */
let returnTo = null;      /* trk336：開く前に焦点があった場所（閉じたら戻す） */
let byPointer = false;    /* trk336：最後に触れたのがポインターか（キーボードなら帯を消さない） */
function focusInChrome() { return focusInside(topBar) || focusInside(bottomBar); }
function pokeChrome() {
  if (!root) return;
  root.classList.remove("idle");
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (!isOn || !root) return;
    /* 🎯 trk336：帯の中に焦点があるあいだは消さない（隠すと、そのボタンはタブ順から消えて
       焦点が body へ落ちる＝WCAG 2.4.11）。ただしポインターで触った人には今までどおり消す
       ＝消す前に焦点を画面そのもの（余白）へ戻しておく。こうすれば焦点は画面の中に残り、
       バーが居座ることもない（マウスで ⏩ を押したあと、何もしないのに帯が残る、を避ける）。 */
    if (focusInChrome()) {
      if (!byPointer) { pokeChrome(); return; }
      if (root && document.activeElement !== root) { try { root.focus({ preventScroll: true }); } catch (_) {} }
    }
    root.classList.add("idle"); syncChrome();
  }, (vcApi() ? vcApi().IDLE_MS : 2600));
  syncChrome();
}
/* 端（上下 24px）に触れたら、3秒だけ操作を出す（none の逃げ道） */
function revealChrome() {
  if (!root) return;
  const vc = vcApi();
  revealUntil = Date.now() + (vc ? vc.REVEAL_MS : 3000);
  root.classList.remove("idle");
  chromeShownKey = "";   /* 同じ見た目でも、出し直しを1回通す */
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    revealUntil = 0;
    if (isOn && root) { root.classList.add("idle"); syncChrome(); }
  }, vc ? vc.REVEAL_MS : 3000);
  syncChrome();
}
function insideEdgeZone(clientY) {
  if (!root) return false;
  const rect = root.getBoundingClientRect();
  if (!rect || !rect.height) return false;
  const edge = vcApi() ? vcApi().EDGE_PX : 24;
  const y = clientY - rect.top;
  return y >= 0 && (y <= edge || y >= rect.height - edge);
}
function onViewerMove(e) {
  if (!isOn) return;
  const m = chromeMode();
  if (m === "none") { if (insideEdgeZone(e.clientY)) revealChrome(); return; }
  pokeChrome();
}
/* 時間の表示（0:00） */
function vcTime(sec) {
  const n = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(n / 60), r = n % 60;
  return m + ":" + String(r).padStart(2, "0");
}

/* ---- 🔍 拡大・縮小（trk212） ----
   全画面の動画を、**マウスホイール**（ポインターの位置を中心）・**ドラッグ**（つまんで移動）・
   **2本指のピンチ**で拡大・縮小する。100%＝動画の全体が入る大きさ（従来どおり）、上限は500%。
   trk214：ドラッグ中・ピンチ中はポインターを捕まえて、画面の外へ出てもずらしを続ける。
   ピンチのあとに1本だけ残ったときは、そのまま「つまんで移動」に切り替える。
   1ホイールあたりの量は ⚙ 設定 → 🎨 見た目 →「全画面の拡大・縮小（ホイール1回）」の
   2%／5%（既定）／10%。表示位置（ずらし）は「画面の幅・高さに対する割合」で持つので、
   ウィンドウの大きさが変わっても同じ見え方になる。 */
const ZOOM_MIN = 1, ZOOM_MAX = 5;                 /* 100%〜500% */
const ZOOM_STEP_CHOICES = [2, 5, 10];             /* 設定に出す3択（%） */
const WHEEL_NOTCH = 100;                          /* 1ノッチとみなすホイールの量（px 相当） */
const DRAG_START = 6;                             /* これ以上動いたら「つまんで移動」（px） */
let zoomChip = null;                              /* 上部の「🔍 125%」ボタン（押すと100%へ） */
const zoomView = { zoom:1, panX:0, panY:0 };      /* panX/panY は画面の幅・高さに対する割合 */
let wheelAcc = 0;                                 /* ホイールの積み上げ（トラックパッドの細かい動き用） */
let dragState = null, pinchState = null;
const zoomPointers = new Map();
const capturedPointers = new Set();               /* trk214：捕まえているポインター（画面の外でも追う） */

/* trk214：ドラッグ・ピンチが始まったら**そのポインターを stage に捕まえる**。
   捕まえている間は、指やマウスが動画の外（ウィンドウの外）へ出ても pointermove /
   pointerup が stage に届くので、ずらしが途中で止まらない。
   押しただけ（長押しシーク）のときは捕まえない＝外へ出たら長押しシークを止める
   従来の動き（trk188）をそのまま残す。 */
function captureZoomPointer(id) {
  if (id == null || capturedPointers.has(id)) return;
  if (!stage || typeof stage.setPointerCapture !== "function") return;
  try { stage.setPointerCapture(id); capturedPointers.add(id); } catch (_) {}
}
function releaseZoomPointer(id) {
  if (!capturedPointers.has(id)) return;
  capturedPointers.delete(id);
  try { if (stage && typeof stage.releasePointerCapture === "function") stage.releasePointerCapture(id); } catch (_) {}
}

/* 設定の値を 2／5／10 のどれかに寄せる（未設定・壊れた値は既定の5） */
function zoomStepPercent(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 5;
  let best = 5, gap = Infinity;
  for (const step of ZOOM_STEP_CHOICES) { const d = Math.abs(step - n); if (d < gap) { gap = d; best = step; } }
  return best;
}
/* 画面に対する、映像を「全体が入る」大きさで映したときの縦横の割合（contain） */
function containSize(aspect, frameAspect) {
  if (!(aspect > 0) || !(frameAspect > 0)) return { w:1, h:1 };
  return aspect >= frameAspect ? { w:1, h:frameAspect / aspect } : { w:aspect / frameAspect, h:1 };
}
/* ずらしてよい量の上限（covered＝画面に対する映像の大きさ）。
   映像が枠より大きいときは端に黒が出ない範囲、小さいときは枠からはみ出さない範囲。 */
function panLimit(covered) {
  const n = Number(covered);
  const free = Math.abs(1 - (Number.isFinite(n) ? n : 1)) / 2;   /* 大きさが分からないときは動かさない */
  return Number.isFinite(free) ? free : 0;
}
function clampPan(value, covered) {
  const limit = panLimit(covered);
  const n = Number(value);
  return Math.max(-limit, Math.min(limit, Number.isFinite(n) ? n : 0));
}
/* ホイールの量を「ノッチ」に直して積み上げる。細かい動き（トラックパッド）も
   合計が1ノッチぶんになったら1段動かす。1回のイベントで動かすのは4段まで。 */
function accumulateWheel(acc, delta) {
  const d = Number(delta);
  const base = Number.isFinite(acc) ? acc : 0;
  if (!Number.isFinite(d) || !d) return { notches:0, acc:base };
  const next = (base === 0 || Math.sign(base) === Math.sign(d)) ? base + d : d;
  const raw = Math.trunc(next / WHEEL_NOTCH);
  const notches = Math.max(-4, Math.min(4, raw)) || 0;   /* -0 を 0 にそろえる */
  return { notches, acc:next - raw * WHEEL_NOTCH };
}
/* ポインターの位置 (fx, fy)＝画面に対する 0〜1 を動かさずに倍率を変える */
function zoomAround(view, next, fx, fy, size) {
  const before = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(view && view.zoom) || ZOOM_MIN));
  const zoom = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(next) || ZOOM_MIN));
  const k = zoom / before;
  const x = Number.isFinite(fx) ? fx : .5, y = Number.isFinite(fy) ? fy : .5;
  /* 100% まで戻したら、ずらしも 0 に戻す（100%＝従来の全体表示を保証する） */
  if (zoom <= ZOOM_MIN + 1e-9) return { zoom, panX:0, panY:0 };
  const panX = (x - .5) - k * ((x - .5) - (Number(view && view.panX) || 0));
  const panY = (y - .5) - k * ((y - .5) - (Number(view && view.panY) || 0));
  const cw = (size && size.w > 0 ? size.w : 1) * zoom, ch = (size && size.h > 0 ? size.h : 1) * zoom;
  return { zoom, panX:clampPan(panX, cw), panY:clampPan(panY, ch) };
}

const videoAspectNow = () => {
  try { return videoEl.videoWidth > 0 && videoEl.videoHeight > 0 ? videoEl.videoWidth / videoEl.videoHeight : 0; } catch (_) { return 0; }
};
const frameAspectNow = () => {
  const w = (canvas && canvas.clientWidth) || window.innerWidth || 1;
  const h = (canvas && canvas.clientHeight) || window.innerHeight || 1;
  return h > 0 ? w / h : 1;
};
const zoomSizeNow = frameAspect => containSize(videoAspectNow(), frameAspect || frameAspectNow());
function syncZoomChip() {
  const zoomed = zoomView.zoom > 1.0001;
  if (root) root.classList.toggle("zoomed", zoomed);
  if (!zoomChip) return;
  const pct = Math.round(zoomView.zoom * 100);
  const text = `🔍 ${pct}%`;
  if (zoomChip.textContent !== text) zoomChip.textContent = text;
  zoomChip.classList.toggle("selected", zoomed);
  /* 100% のときは操作の説明、拡大中は「押すと100%」の説明にする */
  const label = zoomed ? tr("videoMaxZoomReset", { n:pct }) : tr("videoMaxZoomHint");
  if (zoomChip.title !== label) { zoomChip.title = label; zoomChip.setAttribute("aria-label", label); }
}
function resetZoomView() {
  zoomView.zoom = ZOOM_MIN; zoomView.panX = 0; zoomView.panY = 0; wheelAcc = 0;
  syncZoomChip();
}
/* 表示位置を、いまの映像と画面の大きさに合わせて直す（ウィンドウの大きさが変わったとき） */
function reclampZoomView(frameAspect) {
  const size = zoomSizeNow(frameAspect);
  zoomView.panX = clampPan(zoomView.panX, size.w * zoomView.zoom);
  zoomView.panY = clampPan(zoomView.panY, size.h * zoomView.zoom);
}
function zoomTo(next, fx, fy) {
  if (!hasFrames()) return false;
  const before = zoomView.zoom;
  const out = zoomAround(zoomView, next, fx, fy, zoomSizeNow());
  if (Math.abs(out.zoom - before) < 1e-6) return false;
  zoomView.zoom = out.zoom; zoomView.panX = out.panX; zoomView.panY = out.panY;
  syncZoomChip();
  return true;
}
/* 画面に対するポインターの位置（0〜1） */
function zoomFraction(clientX, clientY) {
  const rect = stage ? stage.getBoundingClientRect() : null;
  const w = (rect && rect.width) || window.innerWidth || 1;
  const h = (rect && rect.height) || window.innerHeight || 1;
  return {
    fx: ((Number(clientX) || 0) - (rect ? rect.left : 0)) / (w > 0 ? w : 1),
    fy: ((Number(clientY) || 0) - (rect ? rect.top : 0)) / (h > 0 ? h : 1)
  };
}
function wheelDeltaValue(e) {
  /* deltaMode: 0=px、1=行（Firefox のマウスは 3行＝1ノッチ）、2=ページ。
     34 は「3行で1ノッチ」になるように選んだ値（3×34＝102）。 */
  const unit = e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? WHEEL_NOTCH : 1;
  return (Number(e.deltaY) || 0) * unit;
}
function onZoomWheel(e) {
  if (!isOn) return;
  e.preventDefault();                       /* ページのスクロールやブラウザーのズームへ渡さない */
  const res = accumulateWheel(wheelAcc, wheelDeltaValue(e));
  wheelAcc = res.acc;
  if (!res.notches || !hasFrames()) return;
  const step = zoomStepPercent(core.settings && core.settings.videoMaxWheelStep) / 100;
  const { fx, fy } = zoomFraction(e.clientX, e.clientY);
  /* ホイールを上（画面では deltaY < 0）へ回すと拡大 */
  if (zoomTo(zoomView.zoom - res.notches * step, fx, fy)) pokeChrome();
}
function startZoomGesture(e) {
  if (!isOn) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;   /* 左ボタンだけ */
  zoomPointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (zoomPointers.size === 2) {
    const [a, b] = [...zoomPointers.values()];
    pinchState = { dist:Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), zoom:zoomView.zoom };
    dragState = null;
    if (stage) stage.classList.remove("panning");
    for (const id of zoomPointers.keys()) captureZoomPointer(id);   /* trk214：2本とも捕まえる */
    stopHoldSeek();                 /* 2本指：長押しシークは止める */
    suppressHoldClick = true;       /* ピンチのあとの click で再生／停止しない */
    return;
  }
  if (zoomPointers.size > 2) return;
  dragState = { id:e.pointerId, x:e.clientX, y:e.clientY, panX:zoomView.panX, panY:zoomView.panY, active:false };
}
function moveZoomGesture(e) {
  if (!zoomPointers.has(e.pointerId)) return;
  zoomPointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (pinchState && zoomPointers.size >= 2) {
    const [a, b] = [...zoomPointers.values()];
    const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const { fx, fy } = zoomFraction((a.x + b.x) / 2, (a.y + b.y) / 2);
    if (zoomTo(pinchState.zoom * (dist / pinchState.dist), fx, fy)) pokeChrome();
    return;
  }
  if (!dragState || dragState.id !== e.pointerId || !hasFrames()) return;
  const dx = e.clientX - dragState.x, dy = e.clientY - dragState.y;
  if (!dragState.active) {
    if (zoomView.zoom <= 1.0001) return;          /* 100% では動かせない（左右長押しシークを邪魔しない） */
    if (Math.hypot(dx, dy) < DRAG_START) return;
    dragState.active = true;
    captureZoomPointer(e.pointerId);              /* trk214：掴んだら画面の外へ出ても追う */
    stopHoldSeek();
    suppressHoldClick = true;                     /* 離したときの click で再生／停止しない */
    if (stage) stage.classList.add("panning");
  }
  const rect = stage ? stage.getBoundingClientRect() : { width:1, height:1 };
  const size = zoomSizeNow();
  zoomView.panX = clampPan(dragState.panX + dx / Math.max(1, rect.width), size.w * zoomView.zoom);
  zoomView.panY = clampPan(dragState.panY + dy / Math.max(1, rect.height), size.h * zoomView.zoom);
  pokeChrome();
}
function endZoomGesture(e) {
  if (!zoomPointers.has(e.pointerId)) return;
  const wasPinching = !!pinchState;
  zoomPointers.delete(e.pointerId);
  releaseZoomPointer(e.pointerId);
  if (zoomPointers.size < 2) pinchState = null;
  if (dragState && dragState.id === e.pointerId) {
    if (dragState.active && stage) stage.classList.remove("panning");
    dragState = null;
  }
  /* trk214：ピンチのあとに1本だけ残ったら、そのまま「つまんで移動」に切り替える
     （指を置き直さなくても、残った1本でずらせる）。 */
  if (wasPinching && zoomPointers.size === 1 && zoomView.zoom > 1.0001) {
    const [id, p] = [...zoomPointers.entries()][0];
    dragState = { id, x:p.x, y:p.y, panX:zoomView.panX, panY:zoomView.panY, active:true };
    if (stage) stage.classList.add("panning");
    captureZoomPointer(id);
    suppressHoldClick = true;                     /* 離したときの click で再生／停止しない */
  }
}
function clearZoomGesture() {
  for (const id of [...capturedPointers]) releaseZoomPointer(id);
  zoomPointers.clear(); dragState = null; pinchState = null;
  if (stage) stage.classList.remove("panning");
}
/* ---- 上端からのフリックで戻る（タッチだけ。操作ボタンやピンチは横取りしない） ---- */
let closeSwipe = null;
function closeGesture() {
  /* APK が独自設定と処理を持つ間は二重処理せず、APK のオフ設定も尊重する。 */
  if (window.TrkApkUx && typeof window.TrkApkUx.setSwipe === "function") return "none";
  const mode = core.settings && core.settings.videoMaxCloseGesture;
  return ["down", "right", "both", "none"].includes(mode) ? mode : "down";
}
function startCloseSwipe(e) {
  if (!isOn || e.pointerType !== "touch") return;
  if (closeSwipe || e.isPrimary === false || zoomPointers.size) { closeSwipe = null; return; }
  /* 拡大中は上端でも移動を優先する。 */
  if (!stage.contains(e.target) || zoomView.zoom > 1.0001 || closeGesture() === "none") return;
  const rect = root.getBoundingClientRect();
  const y = e.clientY - rect.top;
  if (rect.height <= 0 || y < 0 || y > rect.height * .18) return;
  closeSwipe = { id:e.pointerId, x:e.clientX, y:e.clientY, t:Date.now(), moved:false };
}
function moveCloseSwipe(e) {
  if (!closeSwipe || e.pointerId !== closeSwipe.id) return;
  const dx = e.clientX - closeSwipe.x, dy = e.clientY - closeSwipe.y;
  /* 長押しシークが始まった後は、フリックとして扱わない。 */
  if (!closeSwipe.moved && Math.hypot(dx, dy) > 24) {
    if (Date.now() - closeSwipe.t >= 450) { closeSwipe = null; return; }
    closeSwipe.moved = true;
  }
}
function endCloseSwipe(e) {
  if (!closeSwipe || e.pointerId !== closeSwipe.id) return;
  const swipe = closeSwipe; closeSwipe = null;
  if (!isOn || !swipe.moved || Date.now() - swipe.t > 900) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y, mode = closeGesture();
  if (((mode === "down" || mode === "both") && dy >= 64 && dy >= Math.abs(dx) * 1.35) ||
      ((mode === "right" || mode === "both") && dx >= 64 && dx >= Math.abs(dy) * 1.35)) {
    suppressHoldClick = true;
    closeMax();
  }
}
function cancelCloseSwipe() { closeSwipe = null; }

/* 動画を描く位置（ズームとずらしを反映）。100%・ずらし無しなら従来どおり中央。 */
function zoomFrame(W, H) {
  if (!hasFrames()) return null;
  const size = containSize(videoAspectNow(), W / H);
  const z = zoomView.zoom;
  const baseW = size.w * W, baseH = size.h * H;
  const w = baseW * z, h = baseH * z;
  return {
    zoom:z, size, baseX:(W - baseW) / 2, baseY:(H - baseH) / 2, w, h,
    x:(W - w) / 2 + zoomView.panX * W, y:(H - h) / 2 + zoomView.panY * H,
    panX:zoomView.panX, panY:zoomView.panY
  };
}

/* ---- 描画 ---- */
function paint() {
  raf = requestAnimationFrame(paint);
  if (!ctx || !canvas) return;
  const w = canvas.clientWidth || window.innerWidth || 0, h = canvas.clientHeight || window.innerHeight || 0;
  if (!w || !h) return;
  const dpr = typeof TrkLite === "object" ? TrkLite.pixelRatio(2) : Math.min(2, window.devicePixelRatio || 1);   // 🪶 軽量化は描画解像度の上限
  const W = Math.max(2, Math.round(w * dpr)), H = Math.max(2, Math.round(h * dpr));
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  /* 🪶 軽量化：全屏の canvas 書き出しは負荷が大きいので、メニューと同じ上限で間引く
     （描かないフレームは前の絵が残るだけ＝コマ落ちに見える。曲の再生・操作はそのまま） */
  if (typeof TrkLite === "object" && !TrkLite.allow("max", performance.now())) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  let drew = false;
  /* 🔍 trk212：動画は 100%＝全体が入る大きさ。ズーム・ずらしを掛けた位置に描く */
  reclampZoomView(W / H);
  const frame = zoomFrame(W, H);
  const zoomed = !!(frame && (frame.zoom > 1.0001 || frame.panX || frame.panY));
  /* ✨ フレーム補完（js/frame-interp.js）：設定がオンのときは、作った中間フレームを映す */
  const fi = (typeof settings !== "undefined" && core.settings.frameInterp !== "off" && window.TrkFrameInterp) ? window.TrkFrameInterp : null;
  if (fi) {
    /* FI は「画面いっぱい（contain）」で描くので、同じ大きさで描かせてから
       ctx の変換で拡大・移動を掛ける（描き直しを増やさない） */
    try {
      if (zoomed) {
        ctx.save();
        ctx.setTransform(frame.zoom, 0, 0, frame.zoom,
          frame.x - frame.zoom * frame.baseX, frame.y - frame.zoom * frame.baseY);
      }
      drew = fi.drawTo(ctx, W, H);
    } catch (_) { drew = false; }
    finally { if (zoomed) { try { ctx.restore(); } catch (_) {} } }
  }
  if (!drew && frame) {
    try { ctx.drawImage(videoEl, frame.x, frame.y, frame.w, frame.h); drew = true; } catch (_) {}
  }
  if (!drew) {
    const img = packImage();
    if (img) {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      try { ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh); drew = true; } catch (_) {}
    }
  }
  if (noteNode) noteNode.hidden = drew;
  const t = songTitle();
  if (titleNode) {
    if (t) { if (titleNode.textContent !== t) { titleNode.textContent = t; titleNode.dataset.i18n = ""; } }
    else if (titleNode.dataset.i18n !== "videoMaxTitle") setI18n(titleNode, "videoMaxTitle");
  }
  const key = videoEl.paused ? "videoMaxPlay" : "videoMaxPause";
  if (playNode && playNode.dataset.i18n !== key) setI18n(playNode, key);
  /* 💬 字幕（trk169）：いまの再生位置のキューをオーバーレイに出す。文言は subtitles.js（読み込みはメディアプレーヤー側） */
  if (subsNode) {
    const api = window.Trk.subtitles;
    const texts = api ? api.currentTexts(videoEl.currentTime || 0).join("\n") : "";
    if (subsNode.textContent !== texts) subsNode.textContent = texts;
    subsNode.hidden = !texts;
  }
  /* 🎬 trk262：下のバー（シーク線・時間）と、字幕の置き場所・大きさ、バーの出かたを合わせる。
     描画の切り出し（テスト）でも paint をそのまま動かせるように、本体は別の関数へ置く。 */
  if (typeof updateViewerHud === "function") updateViewerHud();
}
/* 🎬 trk262：paint のたびに、設定から見た目を合わせる（下のバー・字幕・バーの出し入れ） */
function updateViewerHud() {
  /* 描画だけを切り出して動かすテスト（tests/trk212-…）では、下のバーや字幕の部品が無い。
     そのときは何もしない（typeof で見るので、未定義でも落ちない）。 */
  if (typeof vcApi !== "function") return;
  const vc = vcApi();
  if (typeof subsNode !== "undefined" && subsNode) {
    const pos = vc ? vc.subsPos(core.settings && core.settings.mediaSubsPos) : "bottom";
    const size = vc ? vc.subsSize(core.settings && core.settings.mediaSubsSize) : "normal";
    if (subsNode.dataset.pos !== pos) subsNode.dataset.pos = pos;
    if (subsNode.dataset.size !== size) subsNode.dataset.size = size;
  }
  const dur = Number(videoEl.duration);
  if (typeof seekRange !== "undefined" && seekRange && typeof timeNode !== "undefined" && timeNode) {
    if (Number.isFinite(dur) && dur > 0) {
      if (!seekDragging) {
        const v = String(Math.round(Math.min(1, Math.max(0, (videoEl.currentTime || 0) / dur)) * 1000));
        if (seekRange.value !== v) seekRange.value = v;
        const t = `${vcTime(videoEl.currentTime)} / ${vcTime(dur)}`;
        if (timeNode.textContent !== t) timeNode.textContent = t;
      }
      if (seekRange.disabled) seekRange.disabled = false;
    } else if (!seekRange.disabled) {
      seekRange.disabled = true;
    }
  }
  if (typeof syncChrome === "function") syncChrome();
}
function startLoop() { if (!raf) raf = requestAnimationFrame(paint); }
function stopLoop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

/* ---- 開く・閉じる ---- */
function openMax() {
  if (!root) build();
  if (!root || isOn) return false;
  if (window.TrkSafeMode && TrkSafeMode()) return false;
  isOn = true; playedByUs = false;
  resetZoomView();   /* 🔍 trk212：開くたびに 100%（全体が入る大きさ）から */
  if (window.TrkFrameInterp) { try { window.TrkFrameInterp.attach("max", canvas); } catch (_) {} }
  root.hidden = false;
  applyTexts();   /* 🎛 trk330：プレイヤーの中か外かで、長押しの一文を出し入れする */
  document.body.classList.add("videoMaxOpen");
  try {
    if (videoEl.paused && videoEl.src) { const p = videoEl.play(); if (p && p.catch) p.catch(() => {}); playedByUs = true; }
  } catch (_) {}
  byPointer = true;   /* 開いた直後は「ポインターで来た」とみなす（Tab を押せば切り替わる） */
  chromeShownKey = ""; revealUntil = 0; startLoop(); pokeChrome(); syncFsLabel();
  /* 🎯 trk336：閉じたあと、開く前に触っていた場所へ焦点を戻す（開く前が body なら何もしない） */
  const before = document.activeElement;
  returnTo = before && before !== document.body && before !== root && !root.contains(before) ? before : null;
  /* 🎯 trk336：焦点は「画面そのもの」へ（✕ ではない）。aria-modal の画面ではこれが正しい作法で、
     かつ「焦点がバーの中にある」状態から始めないので、ポインターで開いた人にはいつもどおり
     2.6 秒で帯が消える。キーボードの人は Tab で中へ入り、そこからは帯が保たれる。 */
  if (root.tabIndex < 0) root.tabIndex = -1;
  try { root.focus({ preventScroll: true }); } catch (_) {}
  notify();
  if (typeof showToast === "function") window.Trk.play.showToast(tr("videoMaxToast"));
  return true;
}
function closeMax() {
  if (!isOn) return;
  isOn = false;
  stopHoldSeek();   /* ⏩ 長押しシークも止める（trk188） */
  cancelCloseSwipe();
  clearZoomGesture();   /* 🔍 trk212：つまんで移動の途中でも後始末する */
  if (window.TrkFrameInterp) { try { window.TrkFrameInterp.detach("max"); } catch (_) {} }
  stopLoop();
  clearTimeout(idleTimer);
  if (root) { root.hidden = true; root.classList.remove("idle"); root.classList.remove("chromeShown"); }
  chromeShownKey = ""; revealUntil = 0;
  document.body.classList.remove("videoMaxOpen");
  if (fsCurrent()) { try { const exit = document.exitFullscreen || document.webkitExitFullscreen; if (exit) { const p = exit.call(document); if (p && p.catch) p.catch(() => {}); } } catch (_) {} }
  if (playedByUs) { try { videoEl.pause(); } catch (_) {} }
  playedByUs = false;
  /* 🎯 trk336：焦点を開く前の場所へ戻す（戻れなければ何もしない＝body に落とさない） */
  const back = returnTo;
  returnTo = null;
  if (back && back.isConnected && back.getClientRects().length && !back.disabled) { try { back.focus({ preventScroll: true }); } catch (_) {} }
  notify();
}
function toggleMax() { if (isOn) closeMax(); else openMax(); }

/* ---- 組み立て ---- */
function applyTexts() {
  if (!root) return;
  syncZoomChip();   /* 🔍 trk212：拡大率のボタン（言語が変わっても読み上げを合わせる） */
  if (!songTitle()) setI18n(titleNode, "videoMaxTitle");
  setI18n(noteNode, "videoMaxNoVideo");
  setI18n(hintNode, "videoMaxHint");
  /* 🎛 trk330：長押しが使えないとき（プレイヤーで既定オフのとき）は、その一文だけを言わない。
     残りの説明は今までどおり（操作を覚え直させない）。 */
  if (hintNode && !holdSeekAllowed()) {
    setI18n(hintNode, "videoMaxHintNoHold");
    hintNode.dataset.i18n = "videoMaxHintNoHold";
  }
  if (playNode) setI18n(playNode, videoEl.paused ? "videoMaxPlay" : "videoMaxPause");
  if (closeNode) { closeNode.title = tr("videoMaxClose"); closeNode.setAttribute("aria-label", closeNode.title); }
  if (backNode) { backNode.title = tr("videoMaxPrev"); backNode.setAttribute("aria-label", backNode.title); }
  if (fwdNode) { fwdNode.title = tr("videoMaxNext"); fwdNode.setAttribute("aria-label", fwdNode.title); }
  if (seekRange) seekRange.setAttribute("aria-label", tr("videoMaxSeek"));
  root.setAttribute("aria-label", tr("videoMaxTitle"));
  syncFsLabel();
}
function build() {
  root = core.el("div", "videoMaxView"); root.id = "videoMaxView"; root.hidden = true;
  root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true");

  topBar = core.el("div", "videoMaxTop");
  titleNode = core.el("strong", "videoMaxTitle", tr("videoMaxTitle")); titleNode.dataset.i18n = "videoMaxTitle";
  playNode = core.el("button", "videoMaxBtn", tr("videoMaxPlay")); playNode.type = "button"; playNode.dataset.i18n = "videoMaxPlay";
  fsNode = core.el("button", "videoMaxBtn videoMaxFs", "⛶"); fsNode.type = "button";
  fsNode.hidden = !fsSupported();
  zoomChip = core.el("button", "videoMaxBtn videoMaxZoom", "🔍 100%"); zoomChip.type = "button";
  zoomChip.addEventListener("click", () => { resetZoomView(); pokeChrome(); });   /* 🔍 trk212：押すと100%へ */
  closeNode = core.el("button", "videoMaxBtn videoMaxClose", "✕"); closeNode.type = "button";
  const tools = core.el("div", "videoMaxTools"); tools.append(playNode, zoomChip, fsNode, closeNode);
  topBar.append(titleNode);

  /* 🎬 trk262：下のバー（操作）。触れたときだけ／常に／出さない を設定で選べる。
     操作の中身は 1 か所だけ（上のバーと二重に持たない）＝どの設定でも同じボタンが使える。 */
  bottomBar = core.el("div", "videoMaxBottom");
  backNode = core.el("button", "videoMaxBtn videoMaxSkip", "⏪"); backNode.type = "button";
  fwdNode = core.el("button", "videoMaxBtn videoMaxSkip", "⏩"); fwdNode.type = "button";
  seekRange = document.createElement("input");
  seekRange.type = "range"; seekRange.min = "0"; seekRange.max = "1000"; seekRange.step = "1"; seekRange.value = "0";
  seekRange.className = "videoMaxSeekRange"; seekRange.disabled = true;
  timeNode = core.el("span", "mono videoMaxTime", "0:00 / 0:00");
  bottomBar.append(backNode, fwdNode, seekRange, timeNode, tools);

  stage = core.el("div", "videoMaxStage");
  canvas = document.createElement("canvas"); canvas.className = "videoMaxCanvas";
  noteNode = core.el("p", "videoMaxNote hint", tr("videoMaxNoVideo")); noteNode.dataset.i18n = "videoMaxNoVideo";
  subsNode = core.el("div", "videoMaxSubs"); subsNode.hidden = true;   /* 💬 クリックは通す（pointer-events:none） */
  seekNode = core.el("div", "videoMaxSeek"); seekNode.hidden = true;   /* ⏩ 長押しの方向と秒数（trk188） */
  stage.append(canvas, subsNode, noteNode);
  stage.append(seekNode);

  hintNode = core.el("p", "videoMaxHint hint", tr("videoMaxHint")); hintNode.dataset.i18n = "videoMaxHint";

  root.append(topBar, stage, bottomBar, hintNode);
  document.body.append(root);

  ctx = canvas.getContext("2d");
  root.addEventListener("pointerdown", startCloseSwipe, true);
  addEventListener("pointermove", moveCloseSwipe);
  addEventListener("pointerup", endCloseSwipe);
  addEventListener("pointercancel", cancelCloseSwipe);
  addEventListener("blur", cancelCloseSwipe);
  /* ⏩ 左右長押しシーク（trk188）。pointerdown でいきなり pointer capture は取らない：
     短タップの click target が stage になり「黒いところをクリックで閉じる」と衝突し得るため、
     window 側の pointerup / pointerleave で掃除する。
     🔍 trk214：**ドラッグ・ピンチが始まったときだけ**（captureZoomPointer）捕まえる。
     そのときは suppressHoldClick が立っているので click の取り違えは起きない。 */
  stage.addEventListener("pointerdown", startHoldSeek);
  stage.addEventListener("pointermove", moveHoldSeek);
  /* 🔍 trk212：ホイールで拡大・縮小（ポインターの位置が中心）、つまんで移動、2本指のピンチ。
     passive:false ＝ preventDefault でページのスクロールへ渡さない。 */
  stage.addEventListener("wheel", onZoomWheel, { passive:false });
  stage.addEventListener("pointerdown", startZoomGesture);
  stage.addEventListener("pointermove", moveZoomGesture);
  stage.addEventListener("pointerleave", () => { if (holdPointer !== null) { suppressHoldClick = true; stopHoldSeek(); } });
  stage.addEventListener("contextmenu", e => e.preventDefault());
  stage.addEventListener("click", e => {
    if (!suppressHoldClick || e.detail === 0) return;   /* e.detail===0 はキーボード等の click なので通す */
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  stage.addEventListener("lostpointercapture", e => { capturedPointers.delete(e.pointerId); if (e.pointerId === holdPointer) stopHoldSeek(); });
  addEventListener("pointerup", endHoldSeek);
  addEventListener("pointerup", endZoomGesture);
  addEventListener("pointercancel", endZoomGesture);
  addEventListener("blur", clearZoomGesture);
  addEventListener("pointercancel", e => {
    if (e.pointerId === holdPointer) { suppressHoldClick = true; stopHoldSeek(); }
  });
  addEventListener("blur", stopHoldSeek);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopHoldSeek(); });
  videoEl.addEventListener("emptied", stopHoldSeek);
  videoEl.addEventListener("loadstart", stopHoldSeek);
  canvas.addEventListener("click", togglePlay);
  stage.addEventListener("click", e => {
    /* 動画の外側（黒いところ）をクリックしたら閉じる。動画が無いときは画面のどこでも閉じる */
    if (e.target === stage || e.target === noteNode) { closeMax(); return; }
    if (e.target === canvas && !hasFrames()) closeMax();
  });
  topBar.addEventListener("click", e => { if (e.target === topBar) closeMax(); });
  playNode.addEventListener("click", togglePlay);
  backNode.addEventListener("click", () => { stepTrack(-1); pokeChrome(); });
  fwdNode.addEventListener("click", () => { stepTrack(1); pokeChrome(); });
  seekRange.addEventListener("pointerdown", () => { seekDragging = true; });
  seekRange.addEventListener("pointerup", () => { seekDragging = false; });
  seekRange.addEventListener("pointercancel", () => { seekDragging = false; });
  seekRange.addEventListener("input", () => {
    const dur = Number(videoEl.duration);
    if (!Number.isFinite(dur) || dur <= 0) return;
    try { videoEl.currentTime = dur * Number(seekRange.value) / 1000; } catch (_) {}
    playedByUs = false;
    pokeChrome();
  });
  closeNode.addEventListener("click", () => closeMax());
  fsNode.addEventListener("click", toggleBrowserFullscreen);
  root.addEventListener("pointermove", onViewerMove);
  /* 🎯 trk334：キーボードで帯へ入ったら出したままにする（出る／消えるで焦点を落とさない）。
     focusin／focusout はバブルのを 1 つずつ。chromeShownKey を空にして、次の判断を通す。 */
  root.addEventListener("focusin", () => { chromeShownKey = ""; syncChrome(); });
  root.addEventListener("focusout", () => { chromeShownKey = ""; setTimeout(() => { if (isOn) syncChrome(); }, 0); });
  root.addEventListener("pointerdown", e => { if (chromeMode() === "none" && insideEdgeZone(e.clientY)) revealChrome(); else pokeChrome(); });
  /* 🎯 trk336：最後の入力がポインターかキーボードか（帯を消すかどうかの判断に使う） */
  root.addEventListener("pointerdown", () => { byPointer = true; }, true);
  root.addEventListener("pointermove", () => { byPointer = true; }, { passive:true, capture:true });
  root.addEventListener("keydown", e => { if (["Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "Space"].includes(e.code)) byPointer = false; }, true);
  document.addEventListener("fullscreenchange", syncFsLabel);
  document.addEventListener("webkitfullscreenchange", syncFsLabel);
  applyTexts();
}

/* 🎯 trk336：Tab を画面の中に閉じ込める。
   `aria-modal="true"` は読み上げに「ここだけ」と伝えるが、ブラウザのタブ順は後ろの画面まで
   歩いてしまう（Chromium 141 で実測＝1 回の Tab で body へ、次で後ろの「言語」ボタンへ抜けた）。
   `inert` で後ろを止める手もあるが、この画面はプレイヤーの上に**重ねて**開くので、閉じたあとに
   戻す先まで止めてしまう。並びは画面の中だけから作り、次／前の 1 つを自分で決める。 */
function chromeFocusables() {
  if (!root) return [];
  return [...root.querySelectorAll("button, input, select, textarea, a[href]")]
    .filter(n => !n.disabled && !n.hidden && n.tabIndex >= 0 && n.getClientRects().length);
}
function trapTab(e) {
  byPointer = false;   /* キーボードで来た＝帯は保つ */
  if (root && root.classList.contains("idle")) pokeChrome();   /* 帯を出してから並びを作る */
  const vc = vcApi();
  const list = chromeFocusables();
  if (!list.length) return;
  const next = vc ? vc.tabTarget(list, document.activeElement, e.shiftKey) : null;
  if (!next) return;
  e.preventDefault(); e.stopImmediatePropagation();
  next.focus({ preventScroll: true });
  pokeChrome();   /* 帯が出たばかりでも、入った先は隠さない */
}
/* ---- キー（開いている間だけ、先に受け取る） ---- */
addEventListener("keydown", e => {
  if (!isOn || window.Trk.overlay.is("study")) return;
  if (e.code === "Tab") { trapTab(e); return; }
  if (e.code === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); closeMax(); return; }
  if (e.code === "Space") { e.preventDefault(); e.stopImmediatePropagation(); togglePlay(); return; }
  if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
    e.preventDefault(); e.stopImmediatePropagation();
    seekBy(e.code === "ArrowRight" ? 10 : -10);
  }
}, true);

/* ゲームが始まったら閉じる（判定や記録には影響しない） */
on("songSelected", stopHoldSeek);   /* ⏩ 曲が替わったら長押しシークを止める（trk188） */
on("songSelected", resetZoomView);  /* 🔍 trk212：曲が替わったら 100% に戻す（長押しシークは止める） */
on("phase", p => { if (p === "playing" && isOn) closeMax(); });
on("language", () => { if (isOn || root) applyTexts(); });
on("options", () => { chromeShownKey = ""; if (!holdSeekAllowed()) stopHoldSeek(); if (isOn) { pokeChrome(); } });

window.TrkVideoMax = Object.freeze({
  version: 1,
  open: openMax,
  close: closeMax,
  toggle: toggleMax,
  isOpen: () => isOn,
  chromeMode,
  closeGesture,
  chromeBars: () => {
    const vc = vcApi();
    return vc ? vc.bars(chromeMode(), { touched: !root.classList.contains("idle"), revealing: momentarilyRevealing(), paused: !!videoEl.paused }) : null;
  },
  onChange(fn) { if (typeof fn === "function") watchers.add(fn); return () => watchers.delete(fn); }
});

})();
/* ✅ video-max.js 完了 */
