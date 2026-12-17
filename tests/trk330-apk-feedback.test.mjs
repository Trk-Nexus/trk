// SPDX-License-Identifier: GPL-3.0-or-later
/* 🎛 trk330：Android 実機（trk-apk）の確認で見つかった再生まわりの扱いを、上流の trk にも入れる。

   もとになった報告（trk-apk の PR #22 / #23・docs/上流向け_再生操作とエフェクト改善_文案.txt）：
     ・イヤホンの再生／一時停止で、画面や状況によって再開できないことがある
     ・全画面の左右の長押し（巻き戻し／早送り）が、指を置いたまま触れて誤作動する
     ・再生タブ → エフェクトタブの移動で、簡略な画面になり通常のタブと見た目が違う

   上流での決め方（この回の約束）：
     1. プレイヤーの中の全画面の長押しシークは **既定オフ**。❓謎設定 videoMaxHoldSeek で使える。
        プレイヤーの外（TVドック）は今までどおり（この設定を見ない）。止める条件（指を離す・
        捕捉喪失・画面非表示・設定オフ・約15秒）をそろえる。
     2. 再生 → エフェクトは **既定で通常のエフェクトタブ**（プレイヤーを閉じ、再生・位置・速度・
        音量はそのまま）。❓謎設定 playerExitEffects で従来の簡略画面に戻せる。
     3. 通常のエフェクトタブに曲名と再生／一時停止（effectsNow・既定オン）。プレイヤーの外でも
        共有の再生要素を直接動かす（画面のハンドラ登録に頼らない・ゲーム中は何もしない）。
     4. 設定は core.settings に持つ（APK の localStorage ではない）＝書き出し・読み込み・全リセットに乗る。
     5. 文言は 4 言語（ja/en/zh/ko）。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const coreSrc = read("js/core.js");
const mainSrc = read("js/main.js");
const prefsSrc = read("js/ui-prefs.js");
const playerSrc = read("js/media-player-mode.js");
const shellSrc = read("js/mobile-shell.js");
const videoSrc = read("js/video-max.js");
const librarySrc = read("js/library.js");
const fxDockSrc = read("js/fx-dock.js");
const audioKeepSrc = read("js/audio-keep.js");
const html = read("index.html");
const i18nSrc = read("js/i18n.js");
const optionsSrc = read("js/i18n-options.js");

const pick = (src, re, label) => {
  const m = src.match(re);
  assert.ok(m, `${label} を抜き出せる`);
  return m[0];
};

/* ---------- 1. 設定の値（core.settings） ---------- */
describe("trk330：設定の値と、工場出荷状態", () => {
  test("既定は 通常タブ・曲名あり・長押しオフ（画面の意味と値の向きを取り違えない）", () => {
    assert.match(coreSrc, /playerExitEffects: prefs\.playerExitEffects !== false/, "playerExitEffects の既定は true");
    assert.match(coreSrc, /effectsNow: prefs\.effectsNow !== false/, "effectsNow の既定は true");
    assert.match(coreSrc, /videoMaxHoldSeek: prefs\.videoMaxHoldSeek === true/, "videoMaxHoldSeek の既定は false");
    /* 既定オンの 2 つは === true で読まない（未保存の端末で勝手にオフにならない） */
    assert.ok(!/playerExitEffects: prefs\.playerExitEffects === true/.test(coreSrc));
    assert.ok(!/effectsNow: prefs\.effectsNow === true/.test(coreSrc));
  });

  test("全リセットで工場出荷状態へ戻る（1 か所だけ・3 つとも）", () => {
    const resets = coreSrc.match(/settings\.playerExitEffects = true; settings\.effectsNow = true; settings\.videoMaxHoldSeek = false;/g) || [];
    assert.equal(resets.length, 1, "3 つの初期値を戻す行は 1 か所");
  });

  test("保存は core.settings（APK の localStorage ではない）", () => {
    for (const id of ["playerExitEffects", "effectsNow"]) {
      assert.ok(!new RegExp(`localStorage\\.setItem\\("[^"]*${id}`).test(prefsSrc + mainSrc + shellSrc), `${id} を localStorage へ直接書かない`);
    }
    /* 書き出し・読み込みに乗る＝settings のキーとして保存される（prefsForSave は settings をそのまま書く） */
    assert.ok(coreSrc.includes("function prefsForSave()"));
    assert.ok(coreSrc.includes("localStorage.setItem(PREFS_KEY, JSON.stringify(out))"));
  });
});

/* ---------- 2. 設定の画面と配線 ---------- */
describe("trk330：設定の画面（⚙）と配線", () => {
  test("3 つのチェックが index.html にあり、id が重複しない", () => {
    for (const id of ["playerExitEffects", "effectsNow", "videoMaxHoldSeek"]) {
      const hits = html.match(new RegExp(`id="${id}"`, "g")) || [];
      assert.equal(hits.length, 1, `${id} は 1 つ`);
      assert.ok(html.includes(`data-i18n="${id}"`), `${id} の見出しの文言がある`);
      assert.ok(html.includes(`data-i18n="${id}Hint"`), `${id} の説明がある`);
    }
    /* 置き場所：長押しは 🎨 見た目（全画面の設定の隣）、曲名は 🖥 画面、移動先は ❓謎設定 */
    const holdAt = html.indexOf('id="videoMaxHoldSeek"'), gestureAt = html.indexOf('id="videoMaxCloseGestureField"');
    assert.ok(gestureAt >= 0 && holdAt > gestureAt, "長押しは全画面の設定のそば");
    const nowAt = html.indexOf('id="effectsNow"'), fxAt = html.indexOf('id="fxInLibrary"');
    assert.ok(fxAt >= 0 && nowAt > fxAt, "曲名は 🖥 画面のパネル");
    const exitAt = html.indexOf('id="playerExitEffects"'), mysteryAt = html.indexOf('data-i18n="secMystery"');
    assert.ok(mysteryAt >= 0 && exitAt > mysteryAt, "移動先は ❓謎設定の中");
    assert.ok(html.indexOf('id="mediaReloadOnExit"') < exitAt, "謎設定の並びは mediaReloadOnExit の次");
  });

  test("main.js は値を写し、変えたら保存して知らせる（画面では逆の意味で見せる 1 つを除く）", () => {
    assert.ok(mainSrc.includes('core.$("playerExitEffects").checked = core.settings.playerExitEffects === false;'),
      "playerExitEffects は「従来の簡略画面」のチェックなので、値は逆に見せる");
    assert.ok(mainSrc.includes('core.$("effectsNow").checked = core.settings.effectsNow !== false;'));
    assert.ok(mainSrc.includes('core.$("videoMaxHoldSeek").checked = core.settings.videoMaxHoldSeek === true;'));
    assert.ok(/\["playerExitEffects", "playerExitEffects"\]/.test(mainSrc), "謎設定の一覧に配線がある");
    /* 長押しは options を出して、開いている全画面へ知らせる */
    const block = mainSrc.slice(mainSrc.indexOf('const hold = core.$("videoMaxHoldSeek")'));
    assert.ok(block.includes("core.settings.videoMaxHoldSeek = e.target.checked === true;"));
    assert.ok(block.slice(0, 400).includes('core.emit("options")'));
  });

  test("🖥 画面の設定（ui-prefs）は既定オンを取り違えない・変えたらエフェクトタブへ知らせる", () => {
    assert.ok(prefsSrc.includes('effectsNow: "effectsNow"'));
    const on = pick(prefsSrc, /const DEFAULT_ON = new Set\(\[[^\]]*\]\);/, "DEFAULT_ON");
    assert.ok(on.includes('"effectsNow"'), "既定オンに入れる");
    assert.ok(prefsSrc.includes('if (id === "effectsNow" && window.Trk.mobileShell && window.Trk.mobileShell.sync) window.Trk.mobileShell.sync();'));
  });
});

/* ---------- 3. 全画面の長押しシーク（既定オフ） ---------- */
describe("trk330：プレイヤーの中の全画面の長押しシーク", () => {
  const body = pick(videoSrc, /let holdPointer = null[\s\S]*?function endHoldSeek\(e\) \{[\s\S]*?\n\}/, "長押しシークの本体");

  /* 本体を vm で動かす（DOM は使わない。タイマーだけ差し替える） */
  function harness({ playerMode = false, holdSeek = false, hidden = false } = {}) {
    const log = { seeks: [], timers: 0 };
    const sandbox = {
      window: { _trkMediaPlayerMode: playerMode },
      core: { settings: { videoMaxHoldSeek: holdSeek } },
      document: { hidden },
      Number, Math, Date: { now: () => 1000 },
      stage: { getBoundingClientRect: () => ({ left: 0, width: 1000 }) },
      videoEl: { duration: 100 },
      seekNode: { hidden: true, textContent: "" },
      seekBy: s => log.seeks.push(s),
      pokeChrome: () => {},
      setTimeout: fn => { log.timers += 1; return log.timers; },
      clearTimeout: () => {},
      console
    };
    sandbox.window.core = sandbox.core;
    vm.createContext(sandbox);
    vm.runInContext(`let isOn = true, playedByUs = false;
${body}
globalThis.api = { tickHoldSeek, startHoldSeek, moveHoldSeek, endHoldSeek, stopHoldSeek, holdSeekAllowed,
  state: () => ({ ticks: holdTicks, pointer: holdPointer, timer: holdTimer, suppressed: suppressHoldClick }) };`,
    sandbox);
    const event = (x = 800, overrides = {}) => ({ pointerId: 7, isPrimary: true, button: 0, clientX: x, clientY: 10, ...overrides });
    return { api: sandbox.api, log, event, sandbox };
  }

  test("プレイヤーの中では、設定がオフなら押しても動かず、タイマーも作らない", () => {
    const h = harness({ playerMode: true, holdSeek: false });
    assert.equal(h.api.holdSeekAllowed(), false);
    h.api.startHoldSeek(h.event());
    assert.equal(h.log.timers, 0, "長押しのタイマーを作らない");
    assert.equal(h.api.state().pointer, null);
    h.api.tickHoldSeek();
    assert.deepEqual(h.log.seeks, [], "勝手にシークしない");
  });

  test("プレイヤーの外（TVドック）は、設定に関係なく今までどおり動く", () => {
    for (const holdSeek of [false, true]) {
      const h = harness({ playerMode: false, holdSeek });
      assert.equal(h.api.holdSeekAllowed(), true);
      h.api.startHoldSeek(h.event(800));   /* 右半分＝早送り */
      assert.equal(h.api.state().pointer, 7);
      h.api.tickHoldSeek();
      assert.ok(h.log.seeks.length === 1 && h.log.seeks[0] > 0, "右半分は早送り");
    }
  });

  test("設定をオンにしたプレイヤーの中では、右＝早送り・左＝巻き戻しで加速する", () => {
    const h = harness({ playerMode: true, holdSeek: true });
    h.api.startHoldSeek(h.event(800)); h.api.tickHoldSeek(); h.api.tickHoldSeek();
    assert.deepEqual(h.log.seeks, [2, 2], "最初は 2 秒ずつ");
    for (let i = 0; i < 8; i++) h.api.tickHoldSeek();
    assert.equal(h.log.seeks[h.log.seeks.length - 1], 4, "8 回ごとに 2 秒ずつ加速");
    const left = harness({ playerMode: true, holdSeek: true });
    left.api.startHoldSeek(left.event(100)); left.api.tickHoldSeek();
    assert.deepEqual(left.log.seeks, [-2], "左半分は巻き戻し");
  });

  test("止める条件：指を離す・捕捉喪失・画面非表示・設定オフ・約15秒", () => {
    const h = harness({ playerMode: true, holdSeek: true });
    h.api.startHoldSeek(h.event()); h.api.tickHoldSeek();
    h.api.endHoldSeek(h.event());
    assert.equal(h.api.state().pointer, null, "指を離したら止まる");

    const lost = harness({ playerMode: true, holdSeek: true });
    lost.api.startHoldSeek(lost.event());
    lost.sandbox.window.TrkApkUiPrefs = undefined;
    lost.api.stopHoldSeek();   /* lostpointercapture の処理と同じ関数 */
    assert.equal(lost.api.state().pointer, null);

    const hidden = harness({ playerMode: true, holdSeek: true, hidden: true });
    hidden.api.startHoldSeek(hidden.event()); hidden.api.tickHoldSeek();
    assert.deepEqual(hidden.log.seeks, [], "画面が隠れていたらシークしない");

    const off = harness({ playerMode: true, holdSeek: true });
    off.api.startHoldSeek(off.event()); off.api.tickHoldSeek();
    off.sandbox.core.settings.videoMaxHoldSeek = false;   /* 設定を切った */
    off.api.tickHoldSeek();
    assert.equal(off.api.state().pointer, null, "設定オフで止まる");

    const long = harness({ playerMode: true, holdSeek: true });
    long.api.startHoldSeek(long.event());
    for (let i = 0; i < 61; i++) long.api.tickHoldSeek();
    assert.equal(long.log.seeks.length, 60, "60 回（約15秒）で打ち切る");
    assert.equal(long.api.state().pointer, null);
  });

  test("捕捉喪失・画面非表示・設定の合図が、実際のイベントに配線されている", () => {
    assert.ok(videoSrc.includes('stage.addEventListener("lostpointercapture", e => {'));
    assert.ok(videoSrc.includes('if (e.pointerId === holdPointer) stopHoldSeek(); });'), "捕捉を失ったら止まる");
    assert.ok(videoSrc.includes('document.addEventListener("visibilitychange", () => { if (document.hidden) stopHoldSeek(); });'));
    assert.ok(videoSrc.includes('on("options", () => { chromeShownKey = ""; if (!holdSeekAllowed()) stopHoldSeek();'));
    /* 指を離すのは window の pointerup（stage の外で離しても止まる） */
    assert.ok(videoSrc.includes("addEventListener(\"pointerup\", endHoldSeek);"));
  });

  test("プレイヤーの中では、ヒントの「長押し」の一文だけを出さない（4 言語）", () => {
    assert.ok(videoSrc.includes('setI18n(hintNode, "videoMaxHintNoHold");'));
    assert.ok(videoSrc.includes("applyTexts();   /* 🎛 trk330：プレイヤーの中か外かで、長押しの一文を出し入れする */"));
    const counts = (videoSrc.match(/videoMaxHintNoHold:/g) || []).length;
    assert.equal(counts, 4, "videoMaxHintNoHold は 4 言語");
  });
});

/* ---------- 4. 再生 → エフェクトの移動（通常タブ・再生を保つ） ---------- */
describe("trk330：再生 → エフェクトの移動", () => {
  test("closeMedia は keepPlayback で、止めない・速度を戻さない・位置を書かない", () => {
    const body = pick(playerSrc, /function closeMedia\(restore = true, keepPlayback = false\) \{[\s\S]*?\n\}/, "closeMedia");
    assert.ok(body.includes("if (!keepPlayback) saveMediaPosition();"), "移動では「続きの位置」を書かない");
    assert.ok(body.includes("if (!keepPlayback) core.video.playbackRate = 1;"), "移動では速度を戻さない");
    assert.ok(body.includes('if (keepPip || keepPlayback) exitPlan = "keep";'), "移動では止めない");
    assert.ok(body.includes("if (keepPlayback) window._trkKeepTitlePlayback = true;"), "タイトル画面の自動停止を 1 回だけ止める");
    assert.ok(body.includes("window.Trk.library.previewContinue(keepPlayback)"), "音量も触らない（keepVolume）");
    assert.ok(/if \(keepPlayback\) setTimeout\(\(\) => \{ window\._trkKeepTitlePlayback = false; \}, 0\);/.test(body), "印は必ず外す");
  });

  test("stopPreview は印があるときだけ止めない・印は読み込み直しでも外れる", () => {
    const fn = pick(librarySrc, /function stopPreview\(\) \{[\s\S]*?\n\}/, "stopPreview");
    assert.ok(fn.includes("if (window._trkKeepTitlePlayback) return;"));
    assert.ok(librarySrc.includes('video.addEventListener("emptied", () => { window._trkKeepTitlePlayback = false; });'));
    assert.ok(librarySrc.includes('video.addEventListener("loadstart", () => { window._trkKeepTitlePlayback = false; });'));
  });

  test("previewContinue(keepVolume) は音量を下げず、位置も動かさない", () => {
    const fn = pick(librarySrc, /function previewContinue\(keepVolume = false\) \{[\s\S]*?\n\}/, "previewContinue");
    assert.ok(fn.includes("if (keepVolume) { video.muted = false; return true; }"));
    assert.ok(!/currentTime\s*=/.test(fn), "位置を書き換えない");
  });

  test("mobile-shell の navigate は、既定で通常のエフェクトタブへ（謎設定で従来の簡略画面）", () => {
    const body = pick(shellSrc, /function navigate\(name\) \{[\s\S]*?\n  \}/, "navigate");
    assert.ok(body.includes('if (name === "effects" && open && core.settings.playerExitEffects !== false) {'));
    assert.ok(body.includes("window.TrkMediaPlayer.close(true, true);"), "再生を保ったまま閉じる");
    assert.ok(body.includes('setView("effects");'));
    assert.ok(body.includes('if (name === "effects" && open) mediaEffects = true;'), "謎設定のときは従来の簡略画面");
  });
});

/* ---------- 5. 通常のエフェクトタブの曲名と再生／一時停止 ---------- */
describe("trk330：通常のエフェクトタブの「いまの曲」", () => {
  test("effectsNow がオフでもプレイヤーの中では出す（既定オンの向き）", () => {
    const body = pick(shellSrc, /function syncEffects\(\) \{[\s\S]*?\n  \}/, "syncEffects");
    assert.ok(body.includes("const showNow = open || core.settings.effectsNow !== false;"));
    assert.ok(body.includes("now.hidden = !showNow;"));
    /* 曲名は、プレイヤーの題名 → タグ込みの表示名 → 曲名 → ファイル名 の順 */
    assert.ok(body.includes('(meta && meta.title) || song.title || core.baseName(core.mediaName) || "trk!"'));
    assert.ok(body.includes("songDisplayMeta(song)"));
  });

  test("プレイヤーの外の再生ボタンは、共有の再生要素を直接動かす（ハンドラ登録に頼らない）", () => {
    assert.ok(shellSrc.includes("if (!isMediaOpen()) { toggleSharedPlayback(); syncEffects(); return; }"));
    const fn = pick(shellSrc, /function toggleSharedPlayback\(\) \{[\s\S]*?\n  \}/, "toggleSharedPlayback");
    assert.ok(fn.includes('if (!core.videoReady || !video || core.phase !== "title") return false;'), "ゲーム中は何もしない");
    assert.ok(fn.includes("video.muted = false;"));
    assert.ok(fn.includes("video.volume = core.settings.musicVolume;"));
    assert.ok(fn.includes("Promise.resolve(video.play()).catch(() => {});"));
    assert.ok(fn.includes("else video.pause();"));
  });

  test("設定を変えたら開き直さずに反映する（options を聞く）", () => {
    assert.ok(shellSrc.includes('core.on("options", syncEffects);'));
  });
});

/* ---------- 5b. イヤホン・ロック画面の再生／一時停止（1 か所の受け口） ---------- */
describe("trk330：イヤホン・ロック画面の再生／一時停止", () => {
  function dispatch() {
    const body = pick(playerSrc, /const DISPATCH_ACTIONS = \[[^\]]*\];\nfunction dispatchPlan\(action, state\) \{[\s\S]*?\n\}/, "dispatchPlan");
    const sandbox = {};
    vm.createContext(sandbox);
    vm.runInContext(`${body}\nglobalThis.plan = dispatchPlan;`, sandbox);
    return sandbox.plan;
  }

  test("1 回の押下で 1 回だけ切り替える（toggle は状態から決める）", () => {
    const p = dispatch();
    assert.equal(p("toggle", { ready: true, phase: "title", playing: false }), "play");
    assert.equal(p("toggle", { ready: true, phase: "title", playing: true }), "pause");
    assert.equal(p("toggle", { ready: true, phase: "title", playing: false, ended: true }), "play", "終わった曲は頭から");
    /* 明示の play／pause は、もうその状態なら何もしない（2 回動かさない） */
    assert.equal(p("play", { ready: true, phase: "title", playing: true }), "none");
    assert.equal(p("pause", { ready: true, phase: "title", playing: false }), "none");
    assert.equal(p("pause", { ready: true, phase: "title", playing: false, ended: true }), "none");
  });

  test("曲がないときは何もしない・遊んでいる最中はプレイ側へ渡す（記録のため）", () => {
    const p = dispatch();
    assert.equal(p("toggle", { ready: false, phase: "title", playing: false }), "none");
    assert.equal(p("play", { ready: false }), "none");
    assert.equal(p("toggle", { ready: true, phase: "playing", playing: true }), "pauseGame");
    assert.equal(p("toggle", { ready: true, phase: "paused", playing: false }), "resumeGame");
    assert.equal(p("pause", { ready: true, phase: "paused", playing: false }), "none", "一時停止中に pause を重ねない");
  });

  test("受け口は 1 つで、画面のハンドラ登録に頼らず共有の再生要素を動かす", () => {
    /* trk370：外側（APK のブリッジなど）が先に置いた受け口は捨てない。上流が扱わない操作はそちらへ渡す */
    assert.ok(playerSrc.includes("window.TrkMediaDispatch = trkMediaDispatch;"), "窓口は 1 つ");
    assert.equal(playerSrc.split("window.TrkMediaDispatch = ").length - 1, 1, "受け口を置くのは 1 か所だけ");
    const fn = pick(playerSrc, /function mediaDispatch\(action\) \{[\s\S]*?\n\}/, "mediaDispatch");
    assert.ok(fn.includes("window.Trk.audioKeep.cancel()"), "予約した自動の再開を取り消す");
    assert.ok(fn.includes("core.video.play()"));
    assert.ok(fn.includes("core.video.pause()"));
    assert.ok(fn.includes("wakeAudioContexts();"), "音の出口も起こす");
    assert.ok(!/nexttrack|previoustrack|stepMedia|sessionSong/.test(fn), "ダブルタップの次へ／前へは奪わない");
    /* プレイヤーの中の操作性（速度・逆再生）は今までどおり playPause が持つ */
    assert.ok(playerSrc.includes("function playPause() {"));
  });

  test("Media Session の play／pause は、プレイヤーの内外とも同じ受け口へ", () => {
    assert.ok(playerSrc.includes('act("play", () => { window.TrkMediaDispatch("play"); if (mediaActive()) renderMedia(); });'));
    assert.ok(playerSrc.includes('act("pause", () => { window.TrkMediaDispatch("pause"); if (mediaActive()) renderMedia(); });'));
    assert.ok(playerSrc.includes('act("nexttrack", () => mediaActive() ? stepMedia(1) : sessionSong(1));'), "次へ／前へはそのまま");
    /* fx-dock は、まだ受け口が無いときだけ従来の動き（読み込み順で壊れない） */
    assert.ok(fxDockSrc.includes('if (typeof window.TrkMediaDispatch === "function") { window.TrkMediaDispatch("play"); return; }'));
    assert.ok(fxDockSrc.includes('if (typeof window.TrkMediaDispatch === "function") { window.TrkMediaDispatch("pause"); return; }'));
  });

  test("押しっぱなし・離したときに余計に切り替えない（keyup を見ない）", () => {
    const fn = pick(playerSrc, /function mediaDispatch\(action\) \{[\s\S]*?\n\}/, "mediaDispatch");
    assert.ok(!/keyup|keydown|repeat/i.test(fn), "キーの離し・繰り返しは受け取らない");
    /* Media Session に play と pause を両方出しても、状態を見て 1 回だけ動く（上の plan で確認済み） */
    assert.ok(!/setAct\("playpause"/.test(playerSrc + fxDockSrc), "playpause を二重に登録しない");
  });

  test("audio-keep は「利用者の操作で予約を取り消す」を出している", () => {
    assert.ok(audioKeepSrc.includes("function cancel() {"));
    assert.ok(audioKeepSrc.includes("cancel,   /* 🎧 trk330：利用者の操作で、予約した自動の再開を取り消す */"));
  });
});

/* ---------- 6. 文言（4 言語） ---------- */
describe("trk330：文言は 4 言語", () => {
  test("i18n.js：videoMaxHoldSeek・effectsNow が 4 言語そろう", () => {
    const block = i18nSrc.match(/const TEXT = \{[\s\S]*?\n\};/);
    assert.ok(block, "辞書のブロックを抜き出せる");
    const sandbox = {};
    vm.createContext(sandbox);
    vm.runInContext(`${block[0]}\nthis.T = TEXT;`, sandbox);
    const T = sandbox.T;
    for (const lang of ["ja", "en", "zh", "ko"]) {
      for (const key of ["videoMaxHoldSeek", "videoMaxHoldSeekHint", "effectsNow", "effectsNowHint"]) {
        assert.ok(T[lang][key] && T[lang][key].length > 10, `${lang}.${key}`);
      }
      /* 言語ごとのキーの数がそろう（片方の言語だけ足さない） */
      assert.equal(Object.keys(T[lang]).length, Object.keys(T.ja).length, `${lang} のキー数`);
    }
  });

  test("i18n-options.js の謎設定も 4 言語そろう", () => {
    const sandbox = { window: {}, TEXT: { ja: {}, en: {}, zh: {}, ko: {} } };
    vm.createContext(sandbox);
    vm.runInContext(optionsSrc, sandbox);
    const T = sandbox.TEXT;
    for (const lang of ["ja", "en", "zh", "ko"]) {
      assert.ok(T[lang].playerExitEffects, `${lang}.playerExitEffects`);
      assert.ok(T[lang].playerExitEffectsHint, `${lang}.playerExitEffectsHint`);
    }
    assert.ok(!/trk330_i18n|add_i18n\.py|TODO|XXX/.test(i18nSrc + optionsSrc), "作業用の置き土産を残さない");
  });
});
