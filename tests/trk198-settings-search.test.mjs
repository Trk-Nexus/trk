// SPDX-License-Identifier: GPL-3.0-or-later
/* trk198: 🔍 設定の検索（絞り込み）。
   ⚙ 設定は details 13個・入力 104個まで増えたので、言葉で絞れるようにする。
   隠したものは「元の hidden / open」を覚えておき、空にしたら元どおりに戻すこと。

   🔍 trk338：trk198 の欄と trk243 の欄が同じ画面に 2 つ並んでいたので 1 つに統合しました。
   この見張りは **統合後の 1 本の欄**を見ます（絞り方の本体は js/settings-find.js）。
   ここで動かすのは settings-find.js の `setFindPlan`（パネル → 行の 2 段）です。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const src = fs.readFileSync(`${ROOT}/js/settings-find.js`, "utf8");
const coreSrc = fs.readFileSync(`${ROOT}/js/core.js`, "utf8");
const html = fs.readFileSync(`${ROOT}/index.html`, "utf8");
const i18nSrc = fs.readFileSync(`${ROOT}/js/i18n.js`, "utf8");
const cssSrc = fs.readFileSync(`${ROOT}/css/style.css`, "utf8");

/* ---------- 置き場所 ---------- */
test("trk198/trk338: the search box sits at the top of the settings screen — and there is only one", () => {
  const box = html.match(/<input id="settingsSearch"[^>]*>/)[0];
  assert.ok(box.includes('type="search"'), "検索欄");
  assert.ok(box.includes('data-i18n-placeholder="setFindHint"'), "説明は4言語");
  assert.ok(box.includes('data-i18n-aria="setFindLabel"'), "読み上げ名（可視の見出しと同じ言葉）");
  assert.ok(html.includes('id="setFindCount"'), "件数の表示");
  const settingsScreen = html.slice(html.indexOf('id="settingsScreen"'), html.indexOf('id="setFindNothing"'));
  assert.equal((settingsScreen.match(/<input[^>]*type="search"/g) || []).length, 1, "設定の検索の入力は 1 つだけ（trk338）");
  assert.ok(html.indexOf('id="settingsSearch"') > html.indexOf('id="settingsScreen"'), "設定の中");
  assert.ok(html.indexOf('id="settingsSearch"') < html.indexOf('class="grid"', html.indexOf('id="settingsScreen"')), "一覧より前");
  assert.ok(cssSrc.includes(".setFind .skinFindBox input{"), "見た目");
  assert.ok(!cssSrc.includes(".setSearch input{"), "旧 .setSearch の見た目は残さない");
});

test("trk198/trk338: placeholders and labels follow the selected language too", () => {
  assert.ok(/\[data-i18n-placeholder\]/.test(coreSrc), "data-i18n-placeholder を訳す");
  assert.ok(/n\.placeholder = tr\(n\.dataset\.i18nPlaceholder\)/.test(coreSrc));
  for (const key of ["setFindLabel", "setFindHint", "setFindCount", "setFindNothing"])
    assert.equal((i18nSrc.match(new RegExp(`\\b${key}:"`, "g")) || []).length, 4, `${key} は4言語`);
});

/* ---------- 動かす（偽の DOM・統合後の js/settings-find.js を丸ごと） ---------- */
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
  const subMidRow = node("LABEL", "MIDI 音色を選ぶ");
  const subMidi = node("DETAILS", "MIDI 音色 MIDI 音色を選ぶ", [node("SUMMARY", "MIDI 音色"), subMidRow]);
  const rowVolume = node("LABEL", "音量");
  const rowKey = node("LABEL", "キー");
  const sound = node("DETAILS", "サウンド 音量 キー MIDI 音色 MIDI 音色を選ぶ", [node("SUMMARY", "サウンド"), rowVolume, rowKey, subMidi]);
  const rowBright = node("LABEL", "明るさ");
  const display = node("DETAILS", "表示 明るさ", [node("SUMMARY", "表示"), rowBright]);
  const panels = [sound, display];
  sound.open = true; display.open = false;   /* 元の開閉：サウンドは開いている、表示は閉じている */

  const box = { value: "", listeners: {}, addEventListener(t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }, fire(t) { for (const f of this.listeners[t] || []) f({ target: box, key: "Escape", preventDefault() {} }); }, focus() { this.focused = true; }, select() {} };
  const countEl = { hidden: true, textContent: "" };
  const nothingEl = { hidden: true };
  const byId = { settingsScreen: { hidden: false, querySelectorAll: sel => (sel === "details.panel" ? panels : []), addEventListener() {} }, settingsSearch: box, setFindCount: countEl, setFindNothing: nothingEl };
  const events = {};
  const sandbox = {};
  sandbox.window = sandbox;
  const core = { on: (name, fn) => { (events[name] = events[name] || []).push(fn); } };
  sandbox.Trk = { core }; sandbox.core = core;
  sandbox.document = { getElementById: id => byId[id] || null, addEventListener() {} };
  sandbox.tr = (key, vars) => (vars && vars.n !== undefined ? `${key}:${vars.n}` : key);
  const ctx = vm.createContext(sandbox);
  vm.runInContext(src, ctx, { filename: "js/settings-find.js" });
  const api = ctx.window.Trk.setFind;
  const apply = () => api.apply(box.value);
  return { sound, display, rowVolume, rowKey, subMidi, subMidRow, rowBright, box, countEl, nothingEl, api, apply, clear: api.clear, events };
}

test("trk198: typing narrows the panels and rows, and opens what matched", () => {
  const h = harness();
  h.box.value = "MIDI";
  h.apply();
  assert.equal(h.sound.hidden, false);
  assert.equal(h.display.hidden, true, "関係ない欄は閉じる");
  assert.equal(h.subMidi.hidden, false);
  assert.equal(h.subMidi.open, true, "見つけた中身は開く");
  assert.equal(h.subMidRow.hidden, false, "入れ子の中の行も出る");
  assert.equal(h.rowVolume.hidden, true, "関係ない行も隠す");
  assert.equal(h.rowKey.hidden, true);
  assert.equal(h.countEl.textContent, "setFindCount:1");
  assert.equal(h.countEl.hidden, false);
});

test("trk198: clearing the box restores everything exactly as it was", () => {
  const h = harness();
  h.box.value = "明るさ";
  h.apply();
  assert.equal(h.sound.hidden, true);
  assert.equal(h.display.hidden, false);
  assert.equal(h.display.open, true);
  h.box.value = "";
  h.apply();
  assert.equal(h.sound.hidden, false, "隠した欄は戻す");
  assert.equal(h.display.hidden, false);
  assert.equal(h.subMidi.hidden, false);
  assert.equal(h.rowVolume.hidden, false);
  assert.equal(h.rowKey.hidden, false);
  assert.equal(h.display.open, false, "元から閉じていた欄は閉じたままに戻す");
  assert.equal(h.countEl.textContent, "", "件数も消す");
  assert.equal(h.countEl.hidden, true);
  h.box.value = "zzz";
  h.apply();
  assert.equal(h.nothingEl.hidden, false, "見つからないときの案内");
  assert.equal(h.countEl.textContent, "setFindCount:0");
  h.clear();
  assert.equal(h.box.value, "", "クリアは入力も消す");
  assert.equal(h.display.hidden, false);
  assert.equal(h.nothingEl.hidden, true);
});

test("trk198: closing the settings screen throws the filter away", () => {
  const findSrc = fs.readFileSync(`${ROOT}/js/settings-find.js`, "utf8");
  const h = harness();
  h.box.value = "MIDI";
  h.apply();
  assert.equal(h.display.hidden, true);
  for (const name of ["settings", "settingsClose"]) for (const fn of h.events[name] || []) fn();
  assert.equal(h.box.value, "", "開き直したら前の検索語を残さない");
  assert.equal(h.display.hidden, false, "隠した欄は戻す");
  assert.ok(/core\.on\("settingsClose", \(\) => \{ clear\(\); \}\)/.test(findSrc), "閉じたら戻す");
  assert.ok(/input\.addEventListener\("input"/.test(findSrc), "打つたびに絞る");
  assert.ok(/event\.key === "Escape"/.test(findSrc), "Esc で解除");
  assert.ok(/core\.on\("language"/.test(findSrc), "言語を変えたら新しい言葉でやり直す");
  assert.ok(/\[hidden\]\{display:none!important\}/.test(cssSrc), "hidden は確実に消える（他の display 指定に負けない）");
});
