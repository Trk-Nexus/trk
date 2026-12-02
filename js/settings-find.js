// SPDX-License-Identifier: GPL-3.0-or-later
/* ============ 🔍 設定のさがす（trk243） ============

   ⚙ 設定のパネルが 19 枚になりました（🎨 見た目・🎮 操作・📦 パック・💾 端末の保存・
   📤 共有・🔊 音・🎭 キャラクター・🧺 お気に入り・🛟 緊急復旧…）。
   「あの設定はどこだったか」を目で探すしかなく、**探すための仕組みがありませんでした**。

   このファイルが受け持つこと：

   1. 設定のいちばん上に **🔍 設定をさがす** を置き、**言葉でパネルを絞る**。
   2. 当たったパネルは**開いて**出す（閉じたまま「見つかりません」に見えないように）。
   3. 当たらなかったパネルは**その場では隠す**（消しません。空にすると元の開閉に戻ります）。

   決めたこと（変えない）：

   ・**探す相手は、いま画面に出ている言葉**（`textContent`）。日本語・英語・中国語・韓国語の
     どれでも当たります。辞書のキーを別に持たないので、文言を足しても検索が置いていかれません。
   ・**もともと隠れているものは、検索でも出さない**（🍎 iPhone のパネル・開発用・条件付きのパネル）。
   ・**保存は増やさない**（検索語も残しません。設定を開くたび、まっさらから）。
   ・空白（全角も）で区切った語は **すべて含むもの**（AND）。 */
(() => {
  "use strict";
  const core = window.Trk && window.Trk.core;
  if (!core) return;

  const pane = document.getElementById("settingsScreen");
  /* 🔍 trk338：欄は 1 つ（`<search id="setFind">` の中）。trk198 の `#settingsSearch` と
     trk243 の `#setFindInput` が同じ画面に 2 つ並んでいたのを、`settingsSearch` に寄せました。 */
  const input = document.getElementById("settingsSearch");
  const clearBtn = document.getElementById("setFindClear");
  const countEl = document.getElementById("setFindCount");
  const nothingEl = document.getElementById("setFindNothing");
  if (!pane || !input) return;

  /* ---------- 判定（純粋関数・テストから同じものを動かす） ---------- */

  /* 検索語を分ける（空白・全角空白で区切り、小文字にそろえる）。純粋関数。 */
  function setFindTerms(query) {
    return String(query == null ? "" : query).toLowerCase().split(/[\s\u3000]+/).filter(Boolean);
  }

  /* その文が当たるか（すべての語を含む＝AND・空の検索語はすべてに当たる）。純粋関数。 */
  function setFindHit(text, query) {
    const terms = setFindTerms(query);
    if (!terms.length) return true;
    const hay = String(text == null ? "" : text).toLowerCase();
    return terms.every(term => hay.includes(term));
  }

  /* ⌨ trk255：`/` で検索欄へ飛んでよいか。純粋関数。
     入力中の欄・選択・IME の変換中・修飾キー付きは横取りしない（文字を打つ邪魔をしない）。 */
  function slashAllowed(event) {
    const e = event || {};
    if (e.key !== "/") return false;
    if (e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.isComposing) return false;
    const target = e.target || {};
    const tag = String(target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return false;
    if (target.isContentEditable) return false;
    return true;
  }

  /* パネルの一覧から、出すもの・隠すものを決める。純粋関数。
     panels = [{ id, title, text, hidden, children }]（title＝見出し（summary）の言葉）（hidden＝もともと隠れている＝🍎 iPhone・開発用・条件付き）
       children … そのパネルの中の入れ子（{ id, text, hidden, children }）。trk338 で 2 段目を足した。
     戻り値 = { active, show:[id], hide:[id], count, children:[{ id, show, hide, count }] }
       active:false … 検索していない（すべて元のまま）
     🔍 trk338：trk243 の「パネル単位」と trk198 の「行まで」を 1 つに。
       ・もともと隠れているものは出さない（trk243 の規則。🍎 iPhone・開発用）
       ・語は空白（全角も）で分けた AND（trk243）
       ・当たったパネルは開いて見せる。その中の入れ子も語で絞る（当たらなければ隠す）。
         見出し（summary）が当たっているときは、中身を全部見せる（探している物が欄そのもの）。
       🔍 trk338：当たり判定に使う「見出し」は `title`（summary の言葉）。`text` は中身込みなので、
       それで見ると **中身のどれかが当たれば見出しも当たったことになり**、行が絞れなくなる。 */
  function setFindPlan(panels, query) {
    const list = Array.isArray(panels) ? panels : [];
    const terms = setFindTerms(query);
    if (!terms.length) {
      const keep = nodes => (Array.isArray(nodes) ? nodes : []).filter(n => !n.hidden).map(n => n.id);
      return {
        active: false,
        show: keep(list),
        hide: list.filter(p => p.hidden).map(p => p.id),
        count: 0,
        children: list.map(p => ({ id: p.id, show: keep(p.children), hide: (p.children || []).filter(n => n.hidden).map(n => n.id), count: 0 })),
      };
    }
    const show = [], hide = [], children = [];
    for (const panel of list) {
      if (panel.hidden) { hide.push(panel.id); continue; }        /* もともと隠れているものは出さない */
      const hitSelf = setFindHit(panel.title != null ? panel.title : panel.text, query);
      const kids = Array.isArray(panel.children) ? panel.children : [];
      const kidShow = [], kidHide = [];
      for (const kid of kids) {
        if (kid.hidden) { kidHide.push(kid.id); continue; }       /* 中身も、もともと隠れているものは出さない */
        if (hitSelf || setFindHit(kid.text, query)) kidShow.push(kid.id); else kidHide.push(kid.id);
      }
      children.push({ id: panel.id, show: kidShow, hide: kidHide, count: kidShow.length });
      if (hitSelf || kidShow.length) show.push(panel.id); else hide.push(panel.id);
    }
    return { active: true, show, hide, count: show.length, children };
  }

  /* ---------- 画面 ---------- */
  /* 絞る前の hidden / open を、**パネルとその中の行**の両方で覚える（trk338 で行まで広げた）。
     取りこぼすと、空に戻したときに隠れたままの行が残る。 */
  let saved = null;            /* Map<要素, {open, hidden}> */

  /* ✨ trk362：中身を「開いたときに作る」欄（`data-set-find-defer`）は、まだ空なので数えない
     （スペクトラムの欄。作られたら印が外れ、ふつうに検索できます）。 */
  function panels() { return [...pane.querySelectorAll("details.panel")].filter(el => !el.dataset.setFindDefer); }

  /* パネルの見出し（summary）の言葉。行の絞り込みではなく「欄そのもの」に当たったかを見るため。 */
  function titleOf(el) {
    const summary = [...el.children].find(child => child.tagName === "SUMMARY");
    return summary ? summary.textContent : el.textContent;
  }

  /* パネルの中の「行」＝中身の要素（summary 以外は何でも＝見出し・hint・ボタンの列・入れ子の details）。
     入れ子の details は中身まで 1 段だけ辿ります（この画面は 2 段まで）。
     ⚠ 要素そのものを絞るので、**p.hint のような「まとめの文」が当たっても、中身の行は隠しません**
       （trk338 まで trk198 は `:scope > label` 等に限っていて、間に挟まる文は絞っていませんでした。
         行の種類を数え上げると、新しい行を足したときに絞り漏れるので、要素で見ます）。 */
  function rowsOf(panel) {
    const out = [];
    for (const child of panel.children) {
      if (child.tagName === "SUMMARY") continue;
      if (child.tagName === "P") continue;                       /* まとめの文は行ではない */
      out.push(child);
      if (child.tagName === "DETAILS") for (const sub of child.children) if (sub.tagName !== "SUMMARY") out.push(sub);
    }
    return out;
  }

  function snapshot() {
    saved = new Map();
    panels().forEach((el, index) => {
      el.dataset.setFindId = String(index);
      saved.set(el, { open: el.open, hidden: el.hidden });
      rowsOf(el).forEach((row, rowIndex) => {
        row.dataset.setFindRow = String(rowIndex);
        saved.set(row, { open: row.tagName === "DETAILS" ? row.open : undefined, hidden: row.hidden });
      });
    });
  }

  function restore() {
    if (!saved) return;
    for (const [el, state] of saved) {
      el.hidden = state.hidden;
      if (state.open !== undefined) el.open = state.open;
    }
    saved = null;
  }

  function showMeta(plan) {
    if (countEl) {
      countEl.hidden = !plan.active;
      countEl.textContent = plan.active ? tr("setFindCount", { n: plan.count }) : "";
    }
    if (nothingEl) nothingEl.hidden = !(plan.active && plan.count === 0);
  }

  function apply(raw) {
    const query = String(raw == null ? "" : raw);
    if (clearBtn) clearBtn.hidden = !query.trim();
    const terms = setFindTerms(query);
    if (!terms.length) {                       /* 空に戻したら、元の開閉へ */
      restore();
      showMeta({ active:false, count:0 });
      return;
    }
    /* ✨ trk362：中身を「開いたときに作る」欄は、絞る前に作らせてから数えます
       （作らないまま数えると、見出しだけの欄が「見つかりません」のときにも残ってしまいます）。 */
    if (typeof core.buildDeferredSettings === "function") core.buildDeferredSettings();
    if (!saved) snapshot();
    const els = panels();
    const list = els.map(el => ({
      id: el.dataset.setFindId, title: titleOf(el), text: el.textContent, hidden: saved.get(el).hidden,
      children: rowsOf(el).map(row => ({ id: row.dataset.setFindRow, text: row.textContent, hidden: saved.get(row).hidden })),
    }));
    const plan = setFindPlan(list, query);
    const hit = new Set(plan.show);
    const byPanel = new Map(plan.children.map(child => [child.id, child]));
    for (const el of els) {
      const panelId = el.dataset.setFindId;
      if (!hit.has(panelId)) { el.hidden = true; continue; }   /* 当たらなかった欄は隠す（消さない） */
      el.hidden = false; el.open = true;                       /* 当たった欄は開いて見せる */
      const childPlan = byPanel.get(panelId);
      const kidHit = new Set(childPlan ? childPlan.show : []);
      for (const row of rowsOf(el)) {
        if (kidHit.has(row.dataset.setFindRow)) { row.hidden = false; if (row.tagName === "DETAILS") row.open = true; }
        else row.hidden = true;
      }
    }
    showMeta(plan);
  }

  function clear() {
    if (input.value) input.value = "";
    apply("");
  }

  input.addEventListener("input", () => apply(input.value));
  input.addEventListener("keydown", event => {
    if (event.key === "Escape") { event.preventDefault(); clear(); }
  });
  if (clearBtn) clearBtn.addEventListener("click", () => { clear(); try { input.focus(); } catch (_) {} });

  /* ⌨ trk255：設定を開いているあいだ、`/` で「設定をさがす」へ飛ぶ。
     入力欄の中では何もしない（`/` を打ちたいときの邪魔をしない）。 */
  document.addEventListener("keydown", event => {
    if (!pane || pane.hidden || pane.offsetParent === null) return;   /* 別の画面の上にいる（学習室・ビューア） */
    if (!slashAllowed(event)) return;
    event.preventDefault();
    try { input.focus(); input.select(); } catch (_) {}
  });

  /* 設定を開くたび、まっさらから（前の検索語を残さない）。
     🔍 trk338：trk198 は `screen`（設定以外の画面へ移ったら戻す）で見ていましたが、統合後は
     `settings`（開いた）と `settingsClose`（閉じた）で足ります。`screen` は学習室・ビューアなど
     設定の**上に重ねる**画面へ移ったときにも飛ぶので、そこで絞り込みを捨てないようにしています。 */
  try { core.on("settings", () => { clear(); }); } catch (_) {}
  try { core.on("settingsClose", () => { clear(); }); } catch (_) {}
  /* 言葉を変えたら、出ている文言も変わる。当たっているものは、新しい言葉で引き直す */
  try { core.on("language", () => { if (input.value.trim()) apply(input.value); }); } catch (_) {}

  window.Trk = window.Trk || {};
  window.Trk.setFind = Object.freeze({
    apply,
    clear,
    terms: setFindTerms,
    hit: setFindHit,
    plan: setFindPlan,
    slash: slashAllowed,
  });
})();
