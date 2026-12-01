// SPDX-License-Identifier: GPL-3.0-or-later
/* 🪶 trk359：起動直後に要らない画面の JS を、**使うとき**に読む（BACKLOG M5 の①）。

   なぜ要るか
     初期読み込みは 91 本・4.93 MB（trk358 の計測）。うち ⌨ ターミナル（cli.js 105 KB）と
     🎹 シンセ（synth-mode.js 99 KB）は、**開かない人には一度も要らない**。両方で 204 KB。
     起動の列に残すと、その 204 KB の取得と実行が `DOMContentLoaded` の前に必ず入る。

   どう読むか
     `<script src>` を index.html から外し、**開く操作が起きた瞬間**にこの道具が読む
     （`document.createElement("script")`・`async=false`＝読む順は呼んだ順）。
     読み終わるまで操作は**待つ**（open() は Promise を返す）。2 回目からは読み終えた物を返す。

   約束
     ・同じ URL を 2 回読まない（`loaded` に覚える。失敗した物は覚えない＝もう一度試せる）
     ・失敗は握りつぶさない（`onerror` をそのまま返し、呼んだ側が「開けませんでした」と言える）
     ・`defer` を付けた写し（trk358 で測った）とは別の話。**起動の列から外す**のが要点
     ・`sw.js` の先読み一覧は index.html の `<script src>` から作っているので、
       ここへ移した物は**先読みからも外れる**（開いたときにオフラインでも読めるよう、
       `LazyScript.prefetch()` を `sw.js` の install から呼べる形にしてある）

   使い方
     LazyScript.load("js/cli.js").then(() => window.Trk.cli.open());
     LazyScript.prefetch(["js/cli.js"])   // SW の install などで、あとから静かに取る
*/
"use strict";
(() => {
  const loaded = new Map();     /* src → Promise（読み終えた／読み込み中） */
  const prefetched = new Set();

  function urlOf(src) {
    try { return new URL(src, document.baseURI).href; } catch (_) { return src; }
  }

  /* 1 本読む。返す Promise は「そのファイルのトップレベルが走り終えた」時点で解決する。 */
  function load(src) {
    if (loaded.has(src)) return loaded.get(src);
    const p = new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = false;                       /* 呼んだ順に走らせる（依存の順を保つ） */
      el.dataset.lazy = "1";
      el.onload = () => resolve();
      el.onerror = () => {
        loaded.delete(src);                   /* 失敗は覚えない＝もう一度試せる */
        reject(new Error(`読み込めませんでした: ${src}`));
      };
      document.head.append(el);
    });
    loaded.set(src, p);
    return p;
  }

  /* 順に読む（前の 1 本が走り終えてから次を読む）。 */
  function loadInOrder(list) {
    return list.reduce((p, src) => p.then(() => load(src)), Promise.resolve());
  }

  /* すでにページにある `<script src>` なら、読み込み済みとして覚える（二重に読み直さない）。 */
  function adopt() {
    for (const el of document.querySelectorAll("script[src]")) {
      if (el.dataset.lazy) continue;
      const src = el.getAttribute("src");
      if (src && !loaded.has(src)) loaded.set(src, Promise.resolve());
    }
  }

  /* 先に静かに取っておく（SW の install などから）。失敗しても何もしない。 */
  function prefetch(list) {
    for (const src of list || []) {
      if (prefetched.has(src)) continue;
      prefetched.add(src);
      try {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.as = "script";
        link.href = src;
        document.head.append(link);
      } catch (_) {}
    }
  }

  /* テストと、ほかのファイルからの確認用 */
  window.LazyScript = { load, loadInOrder, prefetch, adopt, loaded: () => [...loaded.keys()] };
  adopt();
})();
