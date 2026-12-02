// SPDX-License-Identifier: GPL-3.0-or-later
/* ⌨ trk359：⌨ ターミナルの**入口**だけを持つ小さなファイル。

   なぜ要るか
     cli.js は 105 KB あり、起動の列に置くと**開かない人にも必ず 105 KB の取得と実行**が要る
     （trk358 の計測＝起動 91 本 4.93 MB のうち）。開く操作は 2 つしかない:
       (1) ⚙ の「⌨ ターミナルを開く」（#cliOpenBtn）
       (2) 呼び出しキー（既定はオフ。設定で決めた人だけ。Ctrl／⌘ など + 1 キー）
     そこで**入口の判定だけ**をここに残し、cli.js 本体は押された瞬間に js/lazy-script.js で読む。

   ここが持つもの
     ・#cliOpenBtn の配線（押したら読み終えてから開く。連打はまとめる）
     ・呼び出しキーの判定（`core.settings.cliKey`／`cliMod`／`cliShift` を cli.js と同じ規則で読む）
     ・読めなかったときの一言（押しても何も起きない、を作らない）

   ここが持たないもの（cli.js 側に残す）
     ・⚙ の各欄の配線（cli.js を読んだときに `wireSettings()` が同じことをする）
     ・本体の開閉・呪文・辞書

   注意
     ・cli.js を読むのは**開く時だけ**なので、呼び出しキーの判定は cli.js の `cliModPressed` と
       同じ規則をここにも書く（`tests/trk359-lazy-scripts.test.mjs` が 2 か所の一致を見張る）。
     ・呼び出しキーが未設定（""＝既定）のときは、キーの listener を張らない（起動の仕事を増やさない）。
*/
"use strict";
(() => {
  const src = "js/cli.js";
  const READY = () => !!(window.Trk && window.Trk.cli && typeof window.Trk.cli.open === "function");

  let pending = null;    /* 読み込み中の Promise（連打をまとめる） */

  /* 本体を読み終えて、cli.js があれば開く。失敗は握りつぶさず、画面に一言出す。 */
  function openWhenReady(closeSettingsFirst) {
    if (READY()) { openNow(closeSettingsFirst); return Promise.resolve(true); }
    if (pending) return pending;
    const core = window.Trk && window.Trk.core;
    const LS = window.LazyScript;
    if (!LS || typeof LS.load !== "function") { note("ターミナルを読み込めませんでした"); return Promise.resolve(false); }
    pending = LS.load(src).then(() => {
      pending = null;
      if (!READY()) return false;
      openNow(closeSettingsFirst);
      return true;
    }).catch(() => {
      pending = null;
      note("ターミナルを読み込めませんでした");
      return false;
    });
    /* core を使わないので未使用警告は出ない（将来の差し替え用に残す） */
    void core;
    return pending;
  }

  function openNow(closeSettingsFirst) {
    if (closeSettingsFirst) {
      try { if (window.Trk.core && typeof window.Trk.core.closeSettings === "function") window.Trk.core.closeSettings(); } catch (_) {}
    }
    try { window.Trk.cli.open(); } catch (_) {}
  }

  function note(text) {
    try {
      if (window.Trk.play && typeof window.Trk.play.showToast === "function") { window.Trk.play.showToast(text); return; }
    } catch (_) {}
    try { if (typeof window.showToast === "function") window.showToast(text); } catch (_) {}
  }

  /* ── 呼び出しキー（cli.js の cliModPressed と同じ規則） ───────────────── */
  const CLI_MODS = ["ctrlOrMeta", "meta", "ctrl", "alt"];
  const modOf = core => (CLI_MODS.includes(core.settings.cliMod) ? core.settings.cliMod : "ctrlOrMeta");
  function modPressed(core, e) {
    const m = modOf(core);
    if (m === "meta") return e.metaKey === true && !e.ctrlKey && !e.altKey;
    if (m === "ctrl") return e.ctrlKey === true && !e.metaKey && !e.altKey;
    if (m === "alt") return e.altKey === true && !e.ctrlKey && !e.metaKey;
    return (e.ctrlKey === true || e.metaKey === true) && !e.altKey;
  }
  const keyCodeOf = core => (core.validCode(core.settings.cliKey) ? core.settings.cliKey : "");

  function onKey(e) {
    const core = window.Trk && window.Trk.core;
    if (!core) return;
    const code = keyCodeOf(core);
    if (!code || e.code !== code) return;
    if (e.shiftKey !== (core.settings.cliShift === true)) return;
    if (!modPressed(core, e)) return;
    /* 本体が読み込まれていて「開いている」なら、閉じるのは本体に任せる（同じキーで開閉） */
    if (READY() && typeof window.Trk.cli.isOpen === "function" && window.Trk.cli.isOpen()) return;
    e.preventDefault();
    e.stopPropagation();
    openWhenReady(false);
  }

  function wire() {
    /* ✨ trk364：⚙ の ⌨ 欄は、**開いたときに読む**（cli.js は使うときに読む＝trk359 なので、
       読むまで `data-i18n` のキーが生で見えていました）。開いたら先に読み込みだけ済ませ、
       ボタン（⌨ ターミナルを開く）の行き先はそのまま `openWhenReady` です。 */
    const panel = document.getElementById("cliPanel");
    if (panel && !panel.dataset.cli314Wired) {
      panel.dataset.cli314Wired = "1";
      panel.addEventListener("toggle", () => {
        if (!panel.open) return;
        const LS = window.LazyScript;
        if (READY() || !LS || typeof LS.load !== "function") return;
        if (pending) return;
        pending = LS.load(src).then(() => { pending = null; return true; }).catch(() => { pending = null; return false; });
      });
    }
    const btn = document.getElementById("cliOpenBtn");
    if (btn && !btn.dataset.cliOpenWired) {
      btn.dataset.cliOpenWired = "1";
      btn.addEventListener("click", () => {
        /* ⚙ は開いたままにして、板を上に重ねる（cli.js 側の配線と同じ振る舞い） */
        openWhenReady(true);
      });
    }
    /* ✨ trk364：設定を開いたら（⚙ の ⌨ 欄が生のキーのままで見えないよう）、**1 回だけ**
       先に読み込みます。読むと cli.js が自分で `data-i18n` を埋めます（そのあとは
       ここで何もしません＝クリックや呼び出しキーは今までどおり）。 */
    const settings = document.getElementById("settingsScreen");
    if (settings && !settings.dataset.cli314Prefetch) {
      settings.dataset.cli314Prefetch = "1";
      const prefetch = () => {
        const LS = window.LazyScript;
        if (READY() || pending || !LS || typeof LS.load !== "function") return;
        pending = LS.load(src).then(() => { pending = null; return true; }).catch(() => { pending = null; return false; });
      };
      /* 入口：設定の画面が「出た」とき（`core.openSettings` は `stage.dataset.screen` を
         `settingsScreen` にする）。携帯の下のバーの `data-trk-view` も見ますが、**中身が
         変わったときだけ**（`class` の付け外しでも属性の通知が来るので、それでは読みません）。 */
      const onScreen = () => { if ((document.getElementById("stage") || {}).dataset?.screen !== "settingsScreen") return; prefetch(); };
      const core = window.Trk && window.Trk.core;
      if (core && typeof core.on === "function") core.on("screen", onScreen);
      if (window.MutationObserver) {
        let lastView = document.body.dataset.trkView || "";
        new MutationObserver(() => {
          const now = document.body.dataset.trkView || "";
          if (now === lastView) return;
          lastView = now;
          prefetch();
        }).observe(document.body, { attributes: true, attributeFilter: ["data-trk-view"] });
      }
    }
    const core = window.Trk && window.Trk.core;
    if (core && keyCodeOf(core)) addEventListener("keydown", onKey, true);
  }

  if (document.readyState === "loading") addEventListener("DOMContentLoaded", wire, { once: true });
  else wire();

  /* テストと、ほかのファイルからの確認用 */
  window.TrkCliOpen = { open: openWhenReady, modPressed, keyCodeOf, CLI_MODS, src };
})();
