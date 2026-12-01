/* 🗣 trk346（M6-b）：**危ない操作**の `confirm()` を、このアプリの窓に置き換えた版の見張り。

   置き換えの約束（trk345 で決めた土台の上）：
     1. 消す・上書きする操作は `danger: true`（危ない側が赤くなる）＝ **取り返しがつかないと見た目で分かる**
     2. **流れは変えない**：`async` の関数は `await`、同期の関数は `confirmThen`（答えのあと続き）
     3. **返り値の約束を変えない**（`true`／`false`・`{ ok, cancelled }`）
     4. 文言の見出し（title）と本文（body）を分ける＝ 読み上げで「何の窓か」が先に来る
     5. `confirm()` の残りは、まだ触っていない画面（trk347）だけ

   ここは「動かす」ではなく「**形と約束**」を読み取って見張ります（動きは browser smoke で）。 */

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const custom = read("js/custom.js"), game = read("js/game.js"), library = read("js/library.js");
const i18n = read("js/i18n.js");

/* 行内・ブロックのコメントを落としてから数える（説明文の `confirm(` を拾わない） */
const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); return i < 0 || j < 0 ? "" : s.slice(i, j); };

describe("trk346 置き換えた窓は、どれも「危ない側」が分かる", () => {
  const sites = [
    ["js/custom.js", "skinDelete", "自作スキンの削除"],
    ["js/custom.js", "packDelete", "パック 1 個の削除"],
    ["js/custom.js", "packDeleteMany", "選んだパックの削除"],
    ["js/custom.js", "packWipe", "パックの全消し（1 回目）"],
    ["js/custom.js", "packWipeType", "パックの全消し（2 回目・合言葉）"],
    ["js/custom.js", "skinImportClear", "取り込んだスキンの全消し"],
    ["js/game.js", "recReset", "この曲の記録の消去"],
    ["js/library.js", "ghostClear", "参照の全消し"],
    ["js/library.js", "mediaDelete", "保存した曲の削除"],
    ["js/library.js", "mediaClear", "保存した曲の全消し"],
  ];

  for (const [file, mark, label] of sites) {
    test(`${label}（${mark}）は danger: true`, () => {
      const src = read(file);
      const i = src.indexOf(`mark: "${mark}"`) >= 0 ? src.indexOf(`mark: "${mark}"`) : src.indexOf(`mark:"${mark}"`);
      assert.ok(i > 0, `${mark} が見つからない`);
      const block = src.slice(i, i + 400);
      assert.match(block, /danger:\s*true/, `${label} が「危なくない」見た目になっている`);
    });
  }

  test("消さない確認（容量の問い合わせ・VRM パックの利用条件）は danger にしない", () => {
    for (const mark of ["mediaQuota", "packActivate"]) {
      const src = read(mark === "mediaQuota" ? "js/library.js" : "js/custom.js");
      const i = src.indexOf(`mark:"${mark}"`) >= 0 ? src.indexOf(`mark:"${mark}"`) : src.indexOf(`mark: "${mark}"`);
      assert.ok(i > 0, mark);
      assert.doesNotMatch(src.slice(i, i + 300), /danger:\s*true/, `${mark} は消さないので赤くしない`);
    }
  });
});

describe("trk346 流れと返り値の約束は、置き換えの前と同じ", () => {
  test("async の関数は「答えを待ってから」続きを書いている（await）", () => {
    const delOne = between(custom, "async function deletePackById(id, opts) {", "async function deletePacksByIds");
    assert.match(delOne, /await core\.confirmDialog\(/);
    assert.match(delOne, /if \(!ok\) return false;/, "やめたら false（今までと同じ）");
    const delMany = between(custom, "async function deletePacksByIds(ids, opts) {", "/* 💾 trk234");
    assert.match(delMany, /await core\.confirmDialog\(/);
    assert.match(delMany, /cancelled:true/, "やめたら cancelled:true（今までと同じ）");
    const media = between(library, "async function deleteSavedMedia(it) {", "async function clearSavedMedia() {");
    assert.match(media, /await mediaKeepAsk\(/);
    assert.match(library, /async function clearSavedMedia\(\) \{[\s\S]*?await mediaKeepAsk\(/);
  });

  test("同期の関数は confirmThen（答えのあと続き）＝ 呼び出し側の形を変えない", () => {
    const rec = between(game, 'core.$("recResetBtn")', "core.video.addEventListener");
    assert.match(rec, /core\.confirmThen\(/);
    assert.doesNotMatch(bare(rec), /await /, "聴取関数は同期のまま（await を入れない）");
    const skin = between(custom, 'core.$("makerDeleteBtn")', "/* ============ ZIP");
    assert.match(skin, /core\.confirmThen\(/);
    assert.doesNotMatch(bare(skin), /await /);
  });

  test("全部消すは、今までどおり 2 段（確認 → DELETE と入力）で、その順番", () => {
    const wipe = between(custom, "async function wipeAllPacks() {", "async function renderPackList() {");
    const a = wipe.indexOf("core.confirmDialog"), b = wipe.indexOf("core.promptDialog");
    assert.ok(a > 0 && b > a, "1 回目の確認のあとに合言葉");
    assert.match(wipe, /typed !== "DELETE"/);
    assert.match(wipe, /return \{ ok:0, cancelled:true \}/);
  });

  test("無制限にする窓は、答えが来るまで選択を「無制限」に見せない", () => {
    const block = between(library, 'if (mediaKeepLimitSelect) mediaKeepLimitSelect.addEventListener("change"', "const mediaKeepClearBtn");
    assert.match(block, /mediaKeepLimitSelect\.value = prev;/);
    assert.ok(block.indexOf("value = prev") < block.indexOf("await mediaKeepAsk"), "先に戻してから尋ねる");
    assert.match(block, /async \(\) =>/, "聴取関数を async にして待つ");
  });
});

describe("trk346 文言は 4 言語そろっている（見出しと本文を分ける）", () => {
  const titles = ["skinDeleteTitle", "packDeleteTitle", "packDeleteManyTitle", "packWipeTitle",
    "packWipeTypeTitle", "skinImportClearTitle", "recResetTitle", "ghostClearTitle",
    "mediaKeepDeleteOneTitle", "mediaKeepClearTitle", "mediaKeepQuotaTitle",
    "mediaKeepUnlimitedTitle", "packConfirmTitle"];
  const buttons = ["confirmDeleteYes", "confirmWipeAll", "confirmWipeGo", "packWipeTypeLabel"];

  for (const key of [...titles, ...buttons]) {
    test(`${key} は 4 言語`, () => {
      assert.equal((i18n.match(new RegExp(`\\b${key}:`, "g")) || []).length, 4, key);
    });
  }

  test("見出しは本文と別の言葉（同じことを二度読ませない）", () => {
    for (const key of titles) {
      const m = i18n.match(new RegExp(`\\b${key}:"([^"]*)"`));
      assert.ok(m && m[1].length >= 2 && m[1].length <= 24, `${key} の見出しが長すぎる／短すぎる`);
    }
  });
});

describe("trk346 置き換えの残りは、まだ触っていない画面だけ", () => {
  test("custom・game・library に素の confirm( は 0 か所", () => {
    for (const [name, src] of [["custom.js", custom], ["game.js", game], ["library.js", library]])
      assert.doesNotMatch(bare(src), /[^.\w]confirm\(/, `${name} に confirm( が残っている`);
  });

  /* 🗣 trk347 で study-room・tv-dock・synth-mode・addons も置き換え済み（素の confirm は 0 か所） */
  test("trk347 の 4 画面も置き換え済み（素の confirm( は 0 か所）", () => {
    for (const f of ["js/study-room.js", "js/tv-dock.js", "js/synth-mode.js", "js/addons.js"])
      assert.doesNotMatch(bare(read(f)), /[^.\w]confirm\(/, `${f} に confirm( が残っている`);
  });

  test("deleted の確認は危ない側の言い方（「消す」）にしてある", () => {
    for (const lang of ["消す", "Delete", "删除", "삭제"]) {
      assert.ok(i18n.includes(`confirmDeleteYes:"${lang}"`), lang);
    }
  });
});
