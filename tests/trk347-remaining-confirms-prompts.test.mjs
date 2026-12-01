/* 🗣 trk347（M6-c）：残りの画面の `confirm()`／`prompt()` を、このアプリの窓に置き換えた版の見張り。

   この版で置き換えた 4 画面（＝素の `confirm(`／`prompt(` が 0 か所）：
     ・`js/study-room.js`  … 取り込みの上書き ×3（`confirmDialog`）・本の削除（`confirmDialog`・危ない側）・
                            フォルダー作成／名前変更・本の名前変更（`promptDialog`）
     ・`js/tv-dock.js`    … 自作 TV スキンの削除（`confirmThen`）・共有リンクの見せ方（`promptDialog`）
     ・`js/synth-mode.js` … 自作の音色の削除（`confirmThen`）
     ・`js/addons.js`     … アドオンの削除（`confirmThen`。OS 任せの 1 行 → 見出し＋本文）

   見るのは「動き」ではなく **形と約束**（動きは browser smoke）：
     1. `async` の中は `await`。**やめたときの返り値は今までどおり**
     2. 同期の聴取関数は `confirmThen`（`await` を入れない）
     3. 消す操作だけ `danger: true`。上書き・名前の変更は赤くしない
     4. 入力の窓は、今までの `prompt()` と同じ「最初の値」と「上限」を持つ
     5. `skipDeleteConfirm`（本の削除を飛ばす設定）は**今までどおり効く**
     6. 文言は 4 言語
*/

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const study = read("js/study-room.js"), tv = read("js/tv-dock.js"), synth = read("js/synth-mode.js"), addons = read("js/addons.js");

const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); return i < 0 || j < 0 ? "" : s.slice(i, j); };

describe("trk347 この版で、残り 4 画面から素の窓が消えた", () => {
  for (const [name, src] of [["study-room.js", study], ["tv-dock.js", tv], ["synth-mode.js", synth], ["addons.js", addons]]) {
    test(`${name}：confirm( も prompt( も 0 か所`, () => {
      assert.doesNotMatch(bare(src), /[^.\w](confirm|prompt)\(/, `${name} に素の窓が残っている`);
      assert.doesNotMatch(bare(src), /window\.(confirm|prompt)\(/, `${name} に window.confirm／window.prompt が残っている`);
    });
  }
});

describe("trk347 async の関数は await、やめたときの返り値は今までどおり", () => {
  test("取り込みの上書き確認 ×3 は await で、やめたら false 相当（今までどおり）", () => {
    const hits = study.match(/const replace = !replaceCount \|\| await core\.confirmDialog\(\{/g) || [];
    assert.equal(hits.length, 3, "3 か所（画像・書庫・テキスト）そろっている");
    assert.match(study, /mark:"studyImport", title:tr\("studyImportTitle"\),\s*\n\s*body:tr\("studyImportAsk"/);
  });

  test("本の削除は await で、`skipDeleteConfirm` の設定が今までどおり効く", () => {
    assert.match(study, /if \(!studyPrefs\.skipDeleteConfirm && !await core\.confirmDialog\(\{/);
    assert.match(study, /mark:"studyDeleteBook", danger:true/);
    assert.match(study, /body:tr\("studyDeleteConfirm", \{ title:book\.title \}\)/);
  });

  test("名前を変える 3 つは await core.promptDialog（同期の関数は async に変えた）", () => {
    assert.match(study, /async function studyCreateFolder\(\)/);
    assert.match(study, /async function studyRenameFolder\(folder\)/);
    assert.match(study, /async function studyRenameBook\(book\)/);
    assert.equal((study.match(/await core\.promptDialog\(\{/g) || []).length, 3);
  });

  test("TV スキンの削除と共有リンクは、聴取関数の中で待たない（confirmThen／then）", () => {
    assert.match(tv, /core\.confirmThen\(\{\s*\n\s*mark:"tvmDelete", danger:true/);
    assert.match(tv, /const showShare = \(\) => core\.promptDialog\(\{/);
    assert.doesNotMatch(tv, /addEventListener\("click", async/, "共有ボタンは async にしていない（今までの形のまま）");
  });

  test("音色とアドオンの削除は confirmThen（答えのあと続き）", () => {
    assert.match(synth, /core\.confirmThen\(\{\s*\n\s*mark:"instDelete", danger:true/);
    assert.match(addons, /addEventListener\("click", \(\) => core\.confirmThen\(\{\s*\n\s*mark:"addonDelete", danger:true/);
  });
});

describe("trk347 入力の窓は、今までの prompt() と同じ約束", () => {
  test("最初の値と上限を持つ（今までの切り詰めと同じ長さ）", () => {
    assert.match(study, /mark:"studyNewFolder",[\s\S]{0,160}?maxlength:120/);
    assert.match(study, /mark:"studyRenameFolder",[\s\S]{0,200}?initial:folder\.name, maxlength:120/);
    assert.match(study, /mark:"studyRenameBook",[\s\S]{0,200}?initial:book\.title, maxlength:160/);
  });

  test("TV の共有リンクは全部選んだ状態で出す（打ち直させない）", () => {
    assert.match(tv, /mark:"tvShare",[\s\S]{0,200}?initial:text/);
    assert.match(tv, /maxlength:2000/);
  });

  test("やめた（null）ときは、何もしない", () => {
    assert.match(study, /if \(value == null\) return;/);
    assert.match(study, /if \(next == null\) return;/);
  });

  test("入力欄の読み上げ名（label）を、すべての窓に渡している", () => {
    const dialogs = study.match(/core\.promptDialog\(\{[\s\S]*?\}\)/g) || [];
    assert.equal(dialogs.length, 3);
    for (const d of dialogs) assert.match(d, /label:/, d.slice(0, 60));
  });
});

describe("trk347 消す操作だけが「危ない側」", () => {
  test("消す：本・TV スキン・音色・アドオンは danger: true", () => {
    for (const [src, mark] of [[study, "studyDeleteBook"], [tv, "tvmDelete"], [synth, "instDelete"], [addons, "addonDelete"]]) {
      const i = src.indexOf(`mark:"${mark}"`);
      assert.ok(i > 0, mark);
      assert.match(src.slice(i, i + 200), /danger:\s*true/, `${mark} が赤くない`);
    }
  });

  test("上書き・名前の変更・共有リンクは danger にしない（消さないので）", () => {
    for (const [src, mark] of [[study, "studyImport"], [study, "studyRenameBook"], [study, "studyNewFolder"], [tv, "tvShare"]]) {
      const i = src.indexOf(`mark:"${mark}"`);
      assert.ok(i > 0, mark);
      assert.doesNotMatch(src.slice(i, i + 200), /danger:\s*true/, `${mark} を赤くしている`);
    }
  });
});

describe("trk347 文言は 4 言語そろっている", () => {
  const keys = [
    ["study-room.js", "studyImportTitle"], ["study-room.js", "studyCreateFolderTitle"],
    ["study-room.js", "studyRenameFolderTitle"], ["study-room.js", "studyRenameTitle"],
    ["study-room.js", "studyDeleteTitle"], ["study-room.js", "studyFolderCreate"],
    ["tv-dock.js", "tvShareTitle"], ["tv-dock.js", "tvmDeleteTitle"],
    ["synth-mode.js", "instDeleteTitle"], ["addons.js", "addonDeleteTitle"], ["addons.js", "addonDeleteConfirm"],
  ];
  for (const [file, key] of keys) {
    test(`${key}（${file}）は 4 言語`, () => {
      const src = read(`js/${file}`);
      assert.equal((src.match(new RegExp(`\\b${key}:"`, "g")) || []).length, 4, key);
    });
  }

  test("アドオンの本文は {name} を差し込む形（名前に何が入っても壊れない）", () => {
    assert.equal((addons.match(/addonDeleteConfirm:"[^"]*\{name\}[^"]*"/g) || []).length, 4);
  });

  test("足した言葉が、既にある言葉と二重になっていない", () => {
    for (const key of ["studyRename", "studyDelete", "studyImportAsk"]) {
      assert.ok((study.match(new RegExp(`\\b${key}:"`, "g")) || []).length <= 4, `${key} が二重定義`);
    }
  });
});
