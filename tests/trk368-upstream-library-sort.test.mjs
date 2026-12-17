// SPDX-License-Identifier: GPL-3.0-or-later
/* trk368: trk-apk 由来の上流改善を、既存のスマート棚・グループ棚と衝突させずに取り込む。
   並べ替えの従来動作を初期値として保ち、追加日・長さと方向反転を純粋関数で確認する。 */
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const librarySrc = fs.readFileSync(`${ROOT}/js/library.js`, "utf8");
const coreSrc = fs.readFileSync(`${ROOT}/js/core.js`, "utf8");
const htmlSrc = fs.readFileSync(`${ROOT}/index.html`, "utf8");
const i18nSrc = fs.readFileSync(`${ROOT}/js/i18n.js`, "utf8");
const levelSrc = fs.readFileSync(`${ROOT}/js/settings-level.js`, "utf8");

const fn = librarySrc.match(/function libSortComparator\(sort, order = 1\) \{[\s\S]*?\n\}/)?.[0];
assert.ok(fn, "libSortComparator() can be isolated");
function comparator() {
  const sandbox = {
    core: { cmpText: (a, b) => String(a).localeCompare(String(b), "ja", { numeric: true }) },
    songDisplayTitle: it => it.title || "",
    Number,
  };
  vm.createContext(sandbox);
  vm.runInContext(`${fn}\nthis.compare = libSortComparator;`, sandbox);
  return sandbox.compare;
}
const entry = (key, { title = key, plays = 0, last = 0, best = 0, addedAt = 0, duration = 0 } = {}) => ({
  it: { key, title, addedAt, duration }, info: { plays, last, best },
});
const keys = (list, cmp) => list.slice().sort(cmp).map(x => x.it.key);

test("旧来の4種類は初期方向を保ち、反転で逆順になる", () => {
  const compare = comparator();
  const items = [
    entry("b", { title: "B", plays: 2, last: 20, best: 300 }),
    entry("a", { title: "A", plays: 8, last: 10, best: 100 }),
  ];
  assert.deepEqual(keys(items, compare("name", 1)), ["a", "b"]);
  assert.deepEqual(keys(items, compare("name", -1)), ["b", "a"]);
  const defaults = { plays: ["a", "b"], recent: ["b", "a"], best: ["b", "a"] };
  for (const sort of Object.keys(defaults)) {
    assert.deepEqual(keys(items, compare(sort, 1)), defaults[sort], `${sort} retains descending default`);
    assert.deepEqual(keys(items, compare(sort, -1)), defaults[sort].slice().reverse(), `${sort} reverses`);
  }
});

test("追加日は新しい順、長さは短い順が既定。逆順でも材料不足の曲は末尾", () => {
  const compare = comparator();
  const items = [
    entry("old", { addedAt: 100, duration: 180 }),
    entry("new", { addedAt: 300, duration: 90 }),
    entry("unknown"),
  ];
  assert.deepEqual(keys(items, compare("added", 1)), ["new", "old", "unknown"]);
  assert.deepEqual(keys(items, compare("added", -1)), ["old", "new", "unknown"]);
  assert.deepEqual(keys(items, compare("duration", 1)), ["new", "old", "unknown"]);
  assert.deepEqual(keys(items, compare("duration", -1)), ["old", "new", "unknown"]);
});

test("方向ボタンは、既存設定と新規値の初期順を変えずに保存される", () => {
  assert.match(coreSrc, /libSort: pick\(prefs\.libSort, \["name", "plays", "recent", "best", "added", "duration"\], "name"\)/);
  assert.match(coreSrc, /libSortOrder: prefs\.libSortOrder === -1 \? -1 : 1/);
  assert.match(htmlSrc, /<button id="libSortOrderBtn" type="button"/);
  assert.match(librarySrc, /core\.settings\.libSortOrder = core\.settings\.libSortOrder === -1 \? 1 : -1/);
  assert.match(librarySrc, /core\.saveUserPrefs\(\); syncLibSortOrderButton\(\); renderLib\(\);/);
  assert.match(htmlSrc, /<option value="added" data-i18n="sortAdded"><\/option>/);
  assert.match(htmlSrc, /<option value="duration" data-i18n="sortDuration"><\/option>/);
});

test("Sort labels and the order toggle have all four locales", () => {
  for (const key of ["sortAdded", "sortDuration", "sortOrderLabel", "sortOrderAsc", "sortOrderDesc"]) {
    assert.equal((i18nSrc.match(new RegExp(`${key}:`, "g")) || []).length, 4, `${key} is translated in ja/en/zh/ko`);
  }
  assert.match(librarySrc, /button\.setAttribute\("aria-label", `\$\{tr\("sortOrderLabel"\)\}: \$\{label\}`\)/);
});

test("Typography and mode settings are separate from Appearance; APK-only recovery preset is not upstream", () => {
  const appearance = htmlSrc.indexOf('<summary data-i18n="secDisplay"></summary>');
  const fonts = htmlSrc.indexOf('<summary data-i18n="secFontsLogos"></summary>');
  const modes = htmlSrc.indexOf('<details id="modeViewPanel" class="panel" open>');
  assert.ok(appearance >= 0 && fonts > appearance && modes > fonts);
  assert.ok(htmlSrc.indexOf('id="typoPairing"') > fonts, "typography controls live in the new panel");
  assert.ok(htmlSrc.indexOf('id="titleFontPanel"') > fonts, "title font controls live in the new panel");
  assert.match(htmlSrc, /<details id="titleFontSettingsPanel" class="subPanel">\s*<summary data-i18n="tfHeading"><\/summary>/,
    "verbose title-font setup stays collapsed until requested");
  assert.ok(!/id="modeViewPanel"[^>]*class="subPanel"/.test(htmlSrc), "mode settings are a top-level panel");
  assert.match(levelSrc, /secFontsLogos: 2/);
  assert.doesNotMatch(htmlSrc, /trkApkPresetTrk1/, "the APK-specific emergency preset remains out of upstream");
});
