// SPDX-License-Identifier: GPL-3.0-or-later
/* 🧰 見出しの道具箱（trk339）

   選曲画面の見出しの右上（`.headTools`）には、⚙ 設定・⛶ 全画面・📱 画面の形・📡 アンテナが並びます。
   ところがこの 4 つは**3 つのファイルから、それぞれ別のやり方**で差し込まれていました：

     ・`index.html`      に ⚙ と ⛶ がベタ書き
     ・`js/fx-dock.js`   が `headTools.prepend(cornerAnt)`（先頭）
     ・`js/mobile-shell.js` が `tools.append(modeButton)`（末尾）

   並びが「どのファイルが先に走ったか」で決まり、増やすたびに 3 か所を直す形でした。
   このファイルを**唯一の持ち主**にして、**登録（register）で並べる**形にします。

   決めたこと（docs/HEAD-TOOLS-PLAN-TRK339-2026-12-01.md）：
     ・並びは `order`（小さいほど左）。同じ値なら登録した順。**走る順に左右されません**。
     ・`role="toolbar"` と矢印キーは**設定で選ぶ**（既定は今までどおり、ただのボタンの並び）。
       guidance（ui-components/toolbar）は「toolbar を名乗るなら矢印キーの作法が要る」としているので、
       入れるときは**作法ごと**（Tab は箱に 1 回・←→/Home/End・端で折り返す）入れます。
     ・保存するのは `headToolbar` の入切だけ。検索語のような一時状態は持ちません。
     ・見出し（`<h1>trk!</h1>`）と `.headTools` の関係は変えません。 */
(() => {
  "use strict";
  const core = window.Trk && window.Trk.core;
  if (!core) return;

  const box = document.querySelector("#selectScreen .headTools");

  /* ---------- 判定（純粋関数・テストから同じものを動かす） ---------- */

  /* 登録を並べる。`order` 昇順・同じ値は登録順（Array.prototype.sort は安定なので元の順が残る）。純粋関数。 */
  function headToolsOrder(list) {
    return (Array.isArray(list) ? list : [])
      .filter(item => item && typeof item.id === "string" && item.id)
      .slice()
      .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  }

  /* 矢印キーで、どの位置へ移るか。純粋関数。
       count 枚・いま i 番目・key（ArrowLeft/ArrowRight/ArrowUp/ArrowDown/Home/End）・
       rtl（日本語など右から左の言語）・vertical（縦並び）。
     端は折り返します（ガイドの作法）。関係ないキーは -1（「動かない」）。 */
  function headToolsNext(i, count, key, opts) {
    const n = Number(count) || 0;
    if (n <= 0) return -1;
    const at = Number(i) >= 0 && Number(i) < n ? Number(i) : 0;
    const o = opts || {};
    const forward = o.rtl ? "ArrowLeft" : "ArrowRight";
    const backward = o.rtl ? "ArrowRight" : "ArrowLeft";
    const main = o.vertical ? ["ArrowDown", "ArrowUp"] : [forward, backward];
    if (key === main[0]) return (at + 1) % n;
    if (key === main[1]) return (at - 1 + n) % n;
    if (!o.vertical && !o.onlyMain) {            /* 横並びでは、上下も「行」として使える（ガイドの任意） */
      if (key === "ArrowDown") return o.rtl ? (at - 1 + n) % n : (at + 1) % n;
      if (key === "ArrowUp") return o.rtl ? (at + 1) % n : (at - 1 + n) % n;
    }
    if (key === "Home") return 0;
    if (key === "End") return n - 1;
    return -1;
  }

  /* ---------- 登録 ---------- */

  const registry = new Map();       /* id → { id, order, labelKey, icon, onActivate, hidden, el, key } */

  function trOr(key, fallback) {
    try { const t = window.tr ? window.tr(key) : ""; return t && t !== key ? t : fallback; } catch (_) { return fallback; }
  }

  /* 1 つ登録する（同じ id は置き換え）。el を渡すと、その要素をそのまま使う
     （fx-dock の 📡 のように、中身を自分で作り込んでいるボタン）。 */
  function register(def) {
    if (!def || typeof def.id !== "string" || !def.id) return null;
    const prev = registry.get(def.id);
    if (prev && prev.el && prev.el !== def.el && prev.el.isConnected) prev.el.remove();
    const item = {
      id: def.id,
      order: Number(def.order) || 0,
      labelKey: def.labelKey || "",
      icon: def.icon || "",
      onActivate: typeof def.onActivate === "function" ? def.onActivate : null,
      hidden: def.hidden === true,
      el: def.el || null,
      key: def.key || "",
    };
    registry.set(item.id, item);
    refresh();
    return item;
  }

  function unregister(id) {
    const item = registry.get(id);
    if (!item) return false;
    if (item.el && item.el.isConnected) item.el.remove();
    registry.delete(id);
    refresh();
    return true;
  }

  /* 出す／隠す（全画面が使えない端末の ⛶ など。登録はそのままで、見え方だけ変える） */
  function setHidden(id, hidden) {
    const item = registry.get(id);
    if (!item) return false;
    item.hidden = hidden === true;
    if (item.el) item.el.hidden = item.hidden;
    applyToolbar();
    return true;
  }

  function list() {
    return headToolsOrder([...registry.values()].map(item => ({ ...item, el: undefined })));
  }

  /* 登録から DOM のボタンを作る（el を渡されたものはそのまま） */
  function elementFor(item) {
    if (item.el) return item.el;
    const b = document.createElement("button");
    b.type = "button";
    b.id = item.id;
    if (item.icon) b.textContent = item.icon;
    if (item.labelKey) {
      b.dataset.i18nAria = item.labelKey;
      b.setAttribute("aria-label", trOr(item.labelKey, item.id));
    }
    if (item.onActivate) b.addEventListener("click", () => item.onActivate(b));
    return b;
  }

  /* 登録の内容を DOM へ反映する（差分だけ。毎回作り直すと、押した瞬間に焦点が飛ぶ） */
  function refresh() {
    if (!box) return;
    const ordered = headToolsOrder([...registry.values()]);
    const keep = new Set();
    let cursor = box.firstElementChild;
    for (const item of ordered) {
      const el = elementFor(item);
      item.el = el;
      keep.add(el);
      el.hidden = item.hidden;
      if (el !== cursor) box.insertBefore(el, cursor);
      else cursor = cursor.nextElementSibling;
    }
    for (const child of [...box.children]) if (!keep.has(child)) child.remove();
    applyToolbar();
  }

  /* ---------- ツールバー（入切） ---------- */

  function isToolbar() { return !!(core.settings && core.settings.headToolbar === true); }

  function applyToolbar() {
    if (!box) return;
    const on = isToolbar();
    const label = trOr("headToolsLabel", "Tools");
    if (on) {
      box.setAttribute("role", "toolbar");
      box.setAttribute("aria-label", label);
      box.setAttribute("aria-orientation", "horizontal");
    } else {
      box.removeAttribute("role");
      box.removeAttribute("aria-label");
      box.removeAttribute("aria-orientation");
    }
    /* Tab は箱に 1 回だけ。中は矢印キー（ツールバーの作法＝roving tabindex）。
       0 にできるのは**常に 1 つだけ**。隠れているボタンも -1 にしておき、あとで出たときに揃うようにします。 */
    const all = [...box.children].filter(el => el.tagName === "BUTTON");
    for (const el of all) {
      if (on) {
        if (el.dataset.headToolsTabindex === undefined) el.dataset.headToolsTabindex = String(el.tabIndex);
        el.tabIndex = -1;
      } else if (el.dataset.headToolsTabindex !== undefined) {
        const saved = Number(el.dataset.headToolsTabindex);
        delete el.dataset.headToolsTabindex;
        el.tabIndex = Number.isFinite(saved) ? saved : 0;
      }
    }
    if (on) {
      if (box.getAttribute("tabindex") !== "0") box.tabIndex = 0;
      const kids = all.filter(el => !el.hidden);
      if (kids.length) {
        if (!kids.includes(document.activeElement)) {
          const at = Math.max(0, Math.min(kids.length - 1, current));
          kids[at].tabIndex = 0;
        }
      }
    } else if (box.hasAttribute("tabindex")) {
      box.removeAttribute("tabindex");
    }
  }

  /* 設定の入切（保存もしない。呼ぶ側が core.saveUserPrefs() する） */
  function toolbar(on) {
    if (!core.settings) return false;
    const next = on === true || on === "true" || on === 1;
    if (core.settings.headToolbar === next) { applyToolbar(); return next; }
    core.settings.headToolbar = next;
    applyToolbar();
    if (next) focusIndex(0);
    return next;
  }

  let current = 0;          /* ツールバーで「いま 0 にしておく」ボタン（roving tabindex） */

  function buttons() {
    return box ? [...box.children].filter(el => el.tagName === "BUTTON" && !el.hidden) : [];
  }

  function focusIndex(i) {
    const kids = buttons();
    if (!kids.length) return;
    const at = Math.max(0, Math.min(kids.length - 1, i));
    kids[at].tabIndex = 0;
    try { kids[at].focus(); } catch (_) {}
  }

  /* 箱の中にいるときだけ、矢印キーを扱う（他の画面のキーは横取りしない） */
  if (box) {
    box.addEventListener("keydown", event => {
      if (!isToolbar()) return;
      const kids = buttons();
      if (!kids.length) return;
      const i = kids.indexOf(document.activeElement);
      const rtl = document.documentElement.dir === "rtl" || core.settings.language === "ar";
      const next = headToolsNext(i, kids.length, event.key, { rtl });
      if (next < 0) return;
      event.preventDefault();
      if (i >= 0) kids[i].tabIndex = -1;
      current = next;
      focusIndex(next);
    });
    box.addEventListener("focusin", event => {
      if (!isToolbar()) return;
      /* 箱そのものに焦点が入ったら、覚えているボタン（初めは先頭）へ渡す */
      if (event.target === box) focusIndex(current);
      else { const at = buttons().indexOf(event.target); if (at >= 0) { current = at; buttons().forEach(el => { el.tabIndex = -1; }); event.target.tabIndex = 0; } }
    });
  }

  /* ---------- 設定の 1 行（⚙ → 🖥 画面と再生バー） ---------- */
  /* 画面の形やバーの欄と同じ場所にあります。入切は即座に効き、保存は core.saveUserPrefs()。 */
  const chk = document.getElementById("headToolbarChk");
  function syncCheck() {
    if (chk && chk.checked !== isToolbar()) chk.checked = isToolbar();
  }
  if (chk) {
    chk.checked = isToolbar();
    chk.addEventListener("change", () => {
      toolbar(chk.checked === true);
      try { core.saveUserPrefs(); } catch (_) {}
      if (chk.checked) {
        /* 入れたことが分かるように、見出しの先頭へ焦点を運ぶ（読み上げでも位置が分かる） */
        try { document.getElementById("selectScreen").scrollIntoView({ block: "start" }); } catch (_) {}
      }
    });
  }
  try { core.on("settings", syncCheck); } catch (_) {}

  /* ことばを変えたら、読み上げ名を貼り直す（data-i18n-aria は core が訳すが、箱の名前はこちら） */
  try { core.on("language", () => { applyToolbar(); syncCheck(); }); } catch (_) {}

  window.Trk = window.Trk || {};
  window.Trk.headTools = Object.freeze({
    register, unregister, list, refresh, setHidden, toolbar, isToolbar,
    order: headToolsOrder, next: headToolsNext,
  });

  applyToolbar();
})();
