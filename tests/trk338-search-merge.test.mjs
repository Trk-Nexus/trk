// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔍 trk338：設定の検索を 1 本に統合（`<search>`）

   trk198 の `#settingsSearch` と trk243 の `#setFindInput` が同じ画面に 2 つ並んでいました。
   guidance（modern-web-guidance `guides/html` §1）は「検索と絞り込みは `<search>` で囲む・
   `role="search"` は要らない」。そこで 1 つに寄せ、良いとこ取りをしました：
     ・語は空白（全角も）で分けた AND（trk243）
     ・当たった欄は開いて見せ、**中の行まで**語で絞る（trk198）
     ・もともと隠れている物は出さない（trk243。🍎 iPhone・開発用）
     ・空に戻したら、**行まで含めて**元の hidden / open に戻す
   ここでは js/settings-find.js を**まるごと**偽の DOM で動かして確かめます。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const html = read("index.html");
const markup = html.replace(/<!--[\s\S]*?-->/g, "");   /* コメントの中の書きかけは数えない */
const src = read("js/settings-find.js");
const css = read("css/style.css");
const i18n = read("js/i18n.js");
const mainSrc = read("js/main.js");

/* ---------- 偽の DOM（settings-find.js が触る所だけ） ---------- */
function node(tagName, text, children = []) {
  const el = {
    tagName, textContent: text, children, hidden: false, open: tagName === "DETAILS",
    dataset: {}, listeners: {},
    addEventListener(type, fn) { (el.listeners[type] = el.listeners[type] || []).push(fn); },
    fire(type, event = {}) { for (const fn of el.listeners[type] || []) fn({ target: el, preventDefault() {}, ...event }); },
    focus() { el.focused = true; }, select() {},
    querySelectorAll() { return []; },
  };
  for (const child of children) child.parent = el;
  return el;
}

function harness() {
  /* サウンド：音量（行）・キー（行）・MIDI（サブパネル＋その行）
     表示：明るさ（行）  開発用：もともと隠れている欄 */
  const midiGain = node("LABEL", "MIDI 音量");
  const midi = node("DETAILS", "MIDI 音色", [node("SUMMARY", "MIDI 音色"), midiGain]);
  const rowVolume = node("LABEL", "音量");
  const rowKey = node("LABEL", "キー");
  const sound = node("DETAILS", "サウンド 音量 キー MIDI 音色 MIDI 音量", [node("SUMMARY", "サウンド"), rowVolume, rowKey, midi]);
  const rowBright = node("LABEL", "明るさ");
  const display = node("DETAILS", "表示 明るさ", [node("SUMMARY", "表示"), rowBright]);
  const dev = node("DETAILS", "開発用 デバッグ 明るさ", [node("SUMMARY", "開発用"), node("LABEL", "デバッグ")]);
  dev.hidden = true;                       /* もともと隠れている（🍎 iPhone・開発用と同じ扱い） */
  const panels = [sound, display, dev];
  sound.open = true; display.open = false;   /* 元の開閉 */

  const input = { value: "", listeners: {}, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }, fire(t, e = {}) { for (const f of this.listeners[t] || []) f({ target: input, preventDefault() {}, ...e }); }, focus() { this.focused = true; }, select() {} };
  const clearBtn = { hidden: true, listeners: {}, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }, fire(t) { for (const f of this.listeners[t] || []) f({}); } };
  const countEl = { hidden: true, textContent: "" };
  const nothingEl = { hidden: true };
  const pane = {
    hidden: false,
    querySelectorAll: sel => (sel === "details.panel" ? panels : []),
    addEventListener() {},
  };
  const byId = { settingsScreen: pane, settingsSearch: input, setFindClear: clearBtn, setFindCount: countEl, setFindNothing: nothingEl };
  const events = {};
  const sandbox = {};
  sandbox.window = sandbox;                 /* ブラウザと同じく window.Trk が外から見える */
  sandbox.document = {
      getElementById: id => byId[id] || null,
      addEventListener() {},
  };
  const core = { on: (name, fn) => { (events[name] = events[name] || []).push(fn); } };
  sandbox.Trk = { core };                   /* core.js が先に作っている入れ物 */
  sandbox.core = core;
  sandbox.tr = (key, vars) => (vars && vars.n !== undefined ? `${key}:${vars.n}` : key);
  const ctx = vm.createContext(sandbox);
  vm.runInContext(src, ctx, { filename: "js/settings-find.js" });
  const api = ctx.window.Trk.setFind;
  return { panes: { sound, display, dev }, rows: { rowVolume, rowKey, midi, midiGain, rowBright }, input, clearBtn, countEl, nothingEl, api, events };
}

/* ---------- 1. 置き場所：`<search>` は 1 つ・欄も 1 つ ---------- */
describe("trk338 置き場所", () => {
  test("設定の絞り込みは `<search>` 1 つで囲む（role=\"search\" は書かない）", () => {
    assert.equal((markup.match(/<search\b/g) || []).length, 1, "<search> は 1 つ");
    const block = markup.slice(markup.indexOf("<search"), markup.indexOf("</search>"));
    assert.match(block, /id="setFind"/);
    assert.doesNotMatch(block, /role="search"/, "素の <search> が役割を持つ");
    assert.match(block, /aria-labelledby="setFindLabel"/, "可視の見出しと結ぶ");
    assert.match(block, /<span id="setFindLabel"[^>]*data-i18n="setFindLabel">/, "見出しは翻訳する（4 言語）");
  });

  test("検索の入力は設定の中で 1 つだけ（2 つ目の #setFindInput は無い）", () => {
    const settings = html.slice(html.indexOf('id="settingsScreen"'), html.indexOf('id="setFindNothing"'));
    assert.equal((settings.match(/<input[^>]*type="search"/g) || []).length, 1);
    assert.doesNotMatch(markup, /id="setFindInput"/);
    assert.equal((markup.match(/id="settingsSearch"/g) || []).length, 1);
  });

  test("欄は `<search>` の中・一覧より前", () => {
    const settingsAt = html.indexOf('id="settingsScreen"');
    const inputAt = html.indexOf('id="settingsSearch"');
    assert.ok(inputAt > html.indexOf("<search"), "search の中");
    assert.ok(inputAt < html.indexOf('class="grid"', settingsAt), "一覧より前");
  });

  test("旧 trk198 の欄の CSS は残らない（見た目は 1 つ）", () => {
    assert.doesNotMatch(css, /\.setSearch\s*\{/);
    assert.match(css, /\.setFind \.skinFindBox input\{/);
    assert.match(css, /\.setFindLabel\{/);
  });

  test("trk198 の絞り込みの実装は main.js から外した（1 か所だけ）", () => {
    assert.doesNotMatch(mainSrc, /function applySettingsSearch/);
    assert.doesNotMatch(mainSrc, /function setSearchClear/);
    assert.match(src, /function apply\(raw\)/);
  });
});

/* ---------- 2. 語の扱い（trk243 の良いところ） ---------- */
describe("trk338 語の扱いは trk243 のまま（AND）", () => {
  test("空白・全角空白で分けた語は、すべて含むものを当てる", () => {
    const { api } = harness();
    const panels = [{ id: "p1", text: "音量 キー", hidden: false }];
    assert.equal(api.hit("音量 キー", "音量　キー"), true, "全角空白でも AND");
    assert.equal(api.hit("音量 キー", "音量 明るさ"), false);
  });
});

/* ---------- 3. 絞る（パネル → 行） ---------- */
describe("trk338 絞ると、欄も中の行も隠れる", () => {
  test("当たった欄だけ出し、当たらない欄は hidden（消さない）", () => {
    const h = harness();
    h.api.apply("音量");
    assert.equal(h.panes.sound.hidden, false);
    assert.equal(h.panes.display.hidden, true);
  });

  test("当たった欄は開き、当たった行だけを出す（行まで絞る）", () => {
    const h = harness();
    h.api.apply("音量");
    assert.equal(h.panes.sound.open, true);
    assert.equal(h.rows.rowVolume.hidden, false, "音量の行は出る");
    assert.equal(h.rows.rowKey.hidden, true, "キーの行は隠れる");
    assert.equal(h.rows.midi.hidden, true, "MIDI の入れ子も隠れる");
  });

  test("サブパネルは開き、その中の行も絞る", () => {
    const h = harness();
    h.api.apply("MIDI");
    assert.equal(h.rows.midi.hidden, false);
    assert.equal(h.rows.midi.open, true, "見つけた入れ子は開く");
    assert.equal(h.rows.midiGain.hidden, false, "入れ子の中の行も出る");
    assert.equal(h.rows.rowVolume.hidden, true, "関係ない行は隠れる");
  });

  test("もともと隠れている欄・行は、言葉が当たっても出さない", () => {
    const h = harness();
    h.api.apply("明るさ");
    assert.equal(h.panes.dev.hidden, true, "開発用の欄は出さない");
    assert.equal(h.panes.display.hidden, false);
  });

  test("0 件なら、欄を全部隠して「見つかりません」を出す", () => {
    const h = harness();
    h.api.apply("zzz");
    assert.equal(h.panes.sound.hidden, true);
    assert.equal(h.panes.display.hidden, true);
    assert.equal(h.countEl.hidden, false);
    assert.equal(h.countEl.textContent, "setFindCount:0");
    assert.equal(h.nothingEl.hidden, false);
  });

  test("件数は「当たった欄の数」", () => {
    const h = harness();
    h.api.apply("音量");
    assert.equal(h.countEl.textContent, "setFindCount:1");
    h.api.apply("音");
    assert.ok(/^setFindCount:\d+$/.test(h.countEl.textContent));
  });
});

/* ---------- 4. 元に戻す（行まで含めて） ---------- */
describe("trk338 空に戻すと、行まで含めて元どおり", () => {
  test("hidden も open も、絞る前へ戻る", () => {
    const h = harness();
    h.api.apply("音量");
    assert.equal(h.rows.rowKey.hidden, true);
    h.api.apply("");
    assert.equal(h.panes.sound.hidden, false);
    assert.equal(h.panes.display.hidden, false);
    assert.equal(h.rows.rowVolume.hidden, false);
    assert.equal(h.rows.rowKey.hidden, false);
    assert.equal(h.rows.midi.hidden, false);
    assert.equal(h.rows.midiGain.hidden, false);
    assert.equal(h.panes.display.open, false, "元から閉じていた欄は閉じたまま");
    assert.equal(h.panes.sound.open, true, "元から開いていた欄は開いたまま");
  });

  test("もともと隠れている欄は、戻したあとも隠れたまま", () => {
    const h = harness();
    h.api.apply("音量");
    h.api.apply("");
    assert.equal(h.panes.dev.hidden, true);
  });

  test("✕ は欄を空にして、焦点を欄へ返す", () => {
    const h = harness();
    h.api.apply("音量");
    assert.equal(h.clearBtn.hidden, false, "何か打つと ✕ が出る");
    h.clearBtn.fire("click");
    assert.equal(h.input.value, "");
    assert.equal(h.input.focused, true);
    assert.equal(h.panes.display.hidden, false);
  });

  test("Esc で解除する", () => {
    const h = harness();
    h.api.apply("音量");
    h.input.fire("keydown", { key: "Escape" });
    assert.equal(h.input.value, "");
    assert.equal(h.panes.display.hidden, false);
  });
});

/* ---------- 5. 設定を閉じたら戻す・言語を変えたら引き直す ---------- */
describe("trk338 画面を離れたら元に戻す", () => {
  test("settings と settingsClose のどちらでも、まっさらから", () => {
    const h = harness();
    assert.ok(h.events.settings || h.events.settingsClose, "どちらかは登録されている");
    for (const name of ["settings", "settingsClose"]) for (const fn of h.events[name] || []) fn();
    assert.equal(h.input.value, "");
    assert.equal(h.panes.sound.hidden, false);
  });

  test("言語を変えたら、いまの言葉で引き直す", () => {
    const h = harness();
    h.api.apply("音量");
    assert.equal(h.rows.midi.hidden, true);
    h.input.value = "MIDI";
    for (const fn of h.events.language || []) fn();
    assert.equal(h.rows.midi.hidden, false, "新しい言葉で引き直す");
    assert.equal(h.rows.rowVolume.hidden, true);
  });
});

/* ---------- 6. 段（setLevel）との関係・`/` ---------- */
describe("trk338 段と `/`", () => {
  test("絞っているあいだは段を無視する（見る欄は 1 つ）", () => {
    const level = read("js/settings-level.js");
    assert.match(level, /const searchBoxes = \[document\.getElementById\("settingsSearch"\)\]\.filter\(Boolean\);/);
    assert.doesNotMatch(level, /setFindInput/);
  });

  test("`/` で飛ぶ先は統合した欄（入力中は横取りしない）", () => {
    assert.match(src, /if \(!slashAllowed\(event\)\) return;/);
    assert.match(src, /try \{ input\.focus\(\); input\.select\(\); \} catch \(_\) \{\}/);
  });

  test("公開している関数は今までどおり（外から使う道具を壊さない）", () => {
    const h = harness();
    for (const name of ["apply", "clear", "terms", "hit", "plan", "slash"]) assert.equal(typeof h.api[name], "function", name);
  });

  test("4 言語そろっている（見出し・説明・件数・0 件）", () => {
    for (const key of ["setFindLabel", "setFindHint", "setFindCount", "setFindNothing", "setFindClear"])
      assert.equal((i18n.match(new RegExp(`\\b${key}:"`, "g")) || []).length, 4, `${key} は 4 言語`);
  });
});
