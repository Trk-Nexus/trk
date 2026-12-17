// SPDX-License-Identifier: GPL-3.0-or-later
/* 🌏 trk344：並び順と日付を「いまのことば」で（M5-c）

   きっかけ：並べ替えは `localeCompare(..., undefined)`（＝**OS のことば**）と `'ja'` 固定が混ざり、
   数字の表示も `toLocaleString()`（＝OS のことば）でした。英語の画面にしても並びは OS のまま、
   日本語の画面でも OS が英語なら日付が英語、という食い違いが起きます。

   決めたこと：
     ・`core.localeOf()`＝**アプリで選んだことば**（`<html lang>`）を 1 か所で返す
     ・`core.cmpText(a, b)`＝いまのことばの並べ方（`Intl.Collator`・数字を数として見る）。
       `Intl` が無い環境は `localeCompare` に素通り
     ・`core.fmtNumber(n)`＝いまのことばの桁区切り
     ・**既定は「数字を数として見る」だけ**（`sensitivity` などは指定しない＝今までの並びを変えない）
     ・置き換えるのは「OS のことば任せ」「'ja' 固定」だった所だけ。**今まで `'ja'` で正しかった所は変えない** */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(`${ROOT}/${rel}`, "utf8");
const coreSrc = read("js/core.js");
const library = read("js/library.js");
const game = read("js/game.js");
const catalog = read("js/pack-catalog.js");
const custom = read("js/custom.js");
const extras = read("js/extras.js");
const backup = read("js/backup.js");
const addons = read("js/addons.js");

/* core.js の「ことば」の 4 つだけを取り出して動かす（DOM も設定も要らない） */
function runCore({ lang = "ja", withIntl = true } = {}) {
  const src = coreSrc;
  const at = src.indexOf("function localeOf()");
  const end = src.indexOf("function fmtDate(t)", at);
  const block = src.slice(at, end) + src.slice(end, src.indexOf("\n}\n", end) + 3);
  /* ⚠ vm の文脈には Intl が最初から生えている（実測）。「無い環境」を作るには、明示的に undefined を入れる */
  const sandbox = { document: { documentElement: { lang } }, JSON, String, Number, Object };
  sandbox.Intl = withIntl ? Intl : undefined;
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(`${block}\nthis.localeOf = localeOf; this.cmpText = cmpText; this.fmtNumber = fmtNumber; this.collator = collator; this.fmtDate = fmtDate;`, sandbox);
  return sandbox;
}

describe("trk344 ことばの扱いが 1 か所にある", () => {
  test("localeOf は <html lang> を返す（OS のことばではない）", () => {
    assert.equal(runCore({ lang: "en" }).localeOf(), "en");
    assert.equal(runCore({ lang: "zh-CN" }).localeOf(), "zh-CN");
  });

  test("cmpText は数字を数として見る（曲2 < 曲10）", () => {
    const c = runCore({ lang: "ja" });
    assert.ok(c.cmpText("曲2", "曲10") < 0, "2 は 10 より前");
    assert.ok(c.cmpText("track 2", "track 10") < 0);
    assert.equal(c.cmpText("同じ", "同じ"), 0);
  });

  test("cmpText は英語のことばで並べる（日本語のことばと結果が変わる例）", () => {
    const en = runCore({ lang: "en" });
    /* 大文字・小文字の扱いは今までどおり（sensitivity を指定していない＝'variant'） */
    assert.ok(en.cmpText("a", "B") < 0);
    assert.ok(en.cmpText("apple", "banana") < 0);
  });

  test("Intl が無い環境では、今までどおり localeCompare へ素通りする", () => {
    const c = runCore({ lang: "ja", withIntl: false });
    assert.equal(c.collator(), null, "Collator は作らない");
    assert.ok(c.cmpText("曲2", "曲10") < 0, "素通りしても数として見る指定は残す");
    assert.equal(typeof c.cmpText("a", "b"), "number");
  });

  test("collator はことばごとに 1 つだけ作る（毎回作らない）", () => {
    const c = runCore({ lang: "ja" });
    const a = c.collator(), b = c.collator();
    assert.equal(a, b, "同じものを返す");
  });

  test("fmtNumber はことばの桁区切り・数字でない値は素の文字列", () => {
    const ja = runCore({ lang: "ja" });
    assert.equal(ja.fmtNumber(1234567), (1234567).toLocaleString("ja"));
    assert.equal(ja.fmtNumber("—"), "—");
    assert.equal(ja.fmtNumber(null), "");
  });

  test("fmtDate は ことばの日付（月・日・時・分）", () => {
    const en = runCore({ lang: "en" });
    const t = Date.UTC(2026, 11, 1, 3, 4);
    assert.match(en.fmtDate(t), /\d/, "数字が出る");
  });
});

describe("trk344 OS のことば任せ・'ja' 固定を、いまのことばへ", () => {
  test("並べ替えは core.cmpText を使う（undefined 任せを残さない）", () => {
    for (const [name, src] of [["library.js", library], ["custom.js", custom], ["pack-catalog.js", catalog]])
      assert.doesNotMatch(src, /localeCompare\([^)]*,\s*undefined/, `${name} に OS 任せが残っていない`);
    assert.match(library, /const byName = \(x, y\) => core\.cmpText\(x, y\)/);
    assert.match(library, /if \(sort === "name"\) return core\.cmpText\(songDisplayTitle\(a\.it\), songDisplayTitle\(b\.it\)\) \* direction;/);
  });

  test("'ja' 固定の並べ替えを残さない（ことばを変えたら並びも変わる）", () => {
    for (const [name, src] of [["library.js", library], ["pack-catalog.js", catalog], ["custom.js", custom]])
      assert.doesNotMatch(src, /localeCompare\([^)]*,\s*['"]ja['"]/, `${name} に 'ja' 固定が残っていない`);
  });

  test("数字の表示は core.fmtNumber（OS のことば任せを残さない）", () => {
    for (const [name, src] of [["game.js", game], ["library.js", library], ["extras.js", extras]])
      assert.doesNotMatch(src, /\bNumber\([^)]*\)\.toLocaleString\(\)|\.best\.toLocaleString\(\)/, `${name} に素の toLocaleString() が残っていない`);
    assert.match(game, /core\.fmtNumber\(score\)/);
    assert.match(game, /score: core\.fmtNumber\(score\)/);
  });

  test("日付は core.localeOf で（OS のことば任せを残さない）", () => {
    assert.match(addons, /toLocaleDateString\(core\.localeOf\(\)\)/);
    assert.match(backup, /toLocaleString\(core\.localeOf\(\)\)/);
  });

  test("core の外へ 4 つを公開している（ほかのファイルから使える）", () => {
    const exported = coreSrc.slice(coreSrc.indexOf("window.Trk.core = Object.assign"));
    for (const name of ["localeOf", "collator", "cmpText", "fmtNumber"])
      assert.match(exported, new RegExp(`\\b${name}\\b`), `${name} を公開する`);
  });
});
