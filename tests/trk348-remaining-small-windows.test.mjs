/* 🗣 trk348（M6-d）：**残りの小窓**の `confirm()`／`prompt()` を、このアプリの窓に置き換えた版の見張り。

   この版で置き換えた 10 か所（＝`confirm(`／`prompt(` が 0 か所になった file）：
     `title-font.js`（書体の作品を消す・作品の指定を消す）・`fx.js`（マイプリセットを消す）・
     `share-inbox.js`（共有されたファイル）・`main.js`（タイトルへ戻る）・
     `media-player-mode.js`（プレイヤーを閉じる・キューからプレイリストの名前）・
     `backup.js`（バックアップを戻す）・`pack-catalog.js`（名前違いの確認・セットを入れる確認）

   見るのは **形と約束**（動きは browser smoke）：
     1. `async` の中は `await`。**今までの分岐（やめたら何もしない）は変えない**
     2. 同期の聴取関数は `confirmThen`（`await` を入れない）
     3. `core` の束縛が無い file（`fx.js`・`pack-catalog.js`）は**その場で取る**（trk177 の落とし穴を再び踏まない）
     4. 消す・入れ替える操作だけ `danger: true`（問い合わせ・戻す前の確認は赤くしない…戻すは赤）
     5. 文言は 4 言語。**片方の言語にしか無い言葉を作らない**
*/

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const files = ["title-font", "fx", "share-inbox", "main", "media-player-mode", "backup", "pack-catalog"];
const src = Object.fromEntries(files.map(f => [f, read(`js/${f}.js`)]));
const i18n = read("js/i18n.js");

const bare = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); return i < 0 || j < 0 ? "" : s.slice(i, j); };

describe("trk348 残りの 10 か所から素の窓が消えた", () => {
  for (const f of files) {
    test(`${f}.js：confirm( も prompt( も 0 か所`, () => {
      assert.doesNotMatch(bare(src[f]), /[^.\w](confirm|prompt)\(/, `${f}.js に素の窓が残っている`);
      assert.doesNotMatch(bare(src[f]), /window\.(confirm|prompt)\(/, `${f}.js に window.confirm／window.prompt が残っている`);
    });
  }

  /* ❗ 例外は **`core.js` の緊急の脱出口だけ**（セーフモードの 3 か所）。あそこは「アプリの窓が壊れているとき」に
     開く道なので、あえて素の `confirm()` のまま・文言も 4 言語に通さない（ことばの表が壊れていても読めるように）。
     それ以外の画面では 1 か所も残っていない、というのをここで数えます。 */
  test("画面の file では、素の confirm(／prompt( は 0 か所（例外は core.js の緊急の脱出口 3 か所だけ）", () => {
    const pages = ["custom", "game", "library", "study-room", "tv-dock", "synth-mode", "addons", ...files];
    const left = pages.filter(f => /[^.\w](confirm|prompt)\(/.test(bare(read(`js/${f}.js`))));
    assert.deepEqual(left, [], `残っている: ${left.join(", ")}`);
    /* core.js は 3 か所だけ（増えたら気づく） */
    const coreHits = bare(read("js/core.js")).match(/[^.\w]confirm\(/g) || [];
    assert.equal(coreHits.length, 3, "core.js の素の confirm( はセーフモードの 3 か所だけ");
    assert.match(read("js/core.js"), /ここの `confirm\(\)` は\*\*わざと素のまま\*\*/);
  });
});

describe("trk348 core の束縛が無い file は、その場で取る（trk177 を再び踏まない）", () => {
  test("fx.js：`core` の束縛が無いので window.Trk.core をその場で取る", () => {
    assert.doesNotMatch(src.fx, /^const core = window\.Trk\.core;/m, "fx.js に core の束縛を作らない（既存の作法）");
    const block = between(src.fx, 'delBtn.addEventListener("click"', "acts.append(expBtn");
    assert.match(block, /const c0 = window\.Trk && window\.Trk\.core;/);
    assert.match(block, /c0\.confirmThen\(/);
    assert.match(block, /if \(!c0 \|\| typeof c0\.confirmThen !== "function"\) return;/);
  });

  test("pack-catalog.js：同じく、その場で取る（窓が無い環境は今までどおり止める）", () => {
    assert.doesNotMatch(src["pack-catalog"], /^const core = window\.Trk\.core;/m);
    assert.match(src["pack-catalog"], /const cAsk = core\(\);/);
    assert.match(src["pack-catalog"], /typeof cAsk\.confirmDialog !== "function"\) return false;/);
  });
});

describe("trk348 流れと分岐は置き換えの前と同じ", () => {
  test("main.js：遊んでいる途中で止めてから尋ね、やめたら再開（今までの順番）", () => {
    const block = between(src.main, "function requestMenuReturn()", "/* ---------- 🧭");
    assert.match(block, /if \(wasPlaying\) window\.Trk\.play\.pauseGame\(\);/);
    assert.ok(block.indexOf("pauseGame()") < block.indexOf("confirmDialog({"), "止めてから尋ねる");
    assert.match(block, /\.then\(ok => \{ if \(ok\) go\(\); else if \(wasPlaying\) window\.Trk\.play\.resumeGame\(\); \}\)/);
  });

  test("media-player-mode.js：閉じる確認は「はい」だけ閉じる。設定で切っていれば今までどおり尋ねない", () => {
    const block = between(src["media-player-mode"], "function requestMediaExit()", "function captureVideoKey(");
    assert.match(block, /if \(core\.settings\.mediaExitConfirm === false \|\| typeof core\.confirmDialog !== "function"\) \{ go\(\); return; \}/);
    assert.match(block, /\.then\(ok => \{ if \(ok\) go\(\); \}\)/);
  });

  test("キューからプレイリスト：名前が null なら作らない（今までどおり）", () => {
    const block = between(src["media-player-mode"], "qSaveBtn.addEventListener", "qhead.append(qSaveBtn)");
    assert.match(block, /qSaveBtn\.addEventListener\("click", async \(\) => \{/);
    assert.match(block, /maxlength:40/);
    assert.match(block, /if \(name === null\) return;/);
  });

  test("backup.js：戻さないなら何もしない（今までどおり）・危ない側を赤く", () => {
    assert.match(src.backup, /if \(!await core\.confirmDialog\(\{\s*\n\s*mark:"backupRestore", danger:true/);
    assert.match(src.backup, /body:ask, yes:window\.tr\("backupRestoreYes"\)/);
  });

  test("share-inbox.js：尋ねる前に中身を消し、断ったら -1（F-38 の約束）", () => {
    const block = between(src["share-inbox"], "async function drainShareInbox()", "\n}\nfunction shareStartup");
    assert.ok(block.indexOf("await cache.delete(req)") < block.indexOf("confirmDialog({"), "消してから尋ねる");
    assert.ok(block.indexOf("confirmDialog({") < block.indexOf("await routeInboundFiles(files)"), "尋ねてから振り分ける");
    assert.match(block, /if \(!ok\) return -1;/);
  });
});

describe("trk348 危ない側の色", () => {
  const danger = [["title-font.js", "titleFontRemove"], ["title-font.js", "titleFontWorksRemove"],
    ["fx.js", "sfxDeletePreset"], ["backup.js", "backupRestore"]];
  const calm = [["main.js", "menuReturn"], ["media-player-mode.js", "mediaExit"],
    ["media-player-mode.js", "mediaQueuePlaylist"], ["share-inbox.js", "shareInbound"],
    ["pack-catalog.js", "catalogNameBad"], ["pack-catalog.js", "catalogSet"]];

  for (const [file, mark] of danger) {
    test(`${mark} は danger: true`, () => {
      const i = src[file.replace(".js", "")].indexOf(`mark:"${mark}"`);
      assert.ok(i > 0, mark);
      assert.match(src[file.replace(".js", "")].slice(i, i + 160), /danger:\s*true/, `${mark} が赤くない`);
    });
  }
  for (const [file, mark] of calm) {
    test(`${mark} は danger にしない（消さない・問い合わせ）`, () => {
      const i = src[file.replace(".js", "")].indexOf(`mark:"${mark}"`);
      assert.ok(i > 0, mark);
      assert.doesNotMatch(src[file.replace(".js", "")].slice(i, i + 220), /danger:\s*true/, `${mark} を赤くしている`);
    });
  }
});

describe("trk348 文言は 4 言語そろっている", () => {
  const keys = ["tfRemoveTitle", "tfRemoveConfirmYes", "tfWorksRemoveTitle", "sfxDeleteTitle",
    "shareInboundTitle", "menuReturnTitle", "mediaExitTitle", "mediaExitYes",
    "mediaQueuePlaylistNameTitle", "mediaQueuePlaylistCreate", "backupRestoreTitle",
    "backupRestoreYes", "catalogNameBadTitle", "catalogSetTitle"];

  for (const key of keys) {
    test(`${key} は 4 言語`, () => {
      assert.equal((i18n.match(new RegExp(`\\b${key}:`, "g")) || []).length, 4, key);
    });
  }

  test("足した言葉が、既にある言葉と二重になっていない", () => {
    for (const key of ["mediaExitConfirm", "menuReturnConfirm", "backupRestoreAsk", "catalogNameBad", "catalogSetConfirm"])
      assert.ok((i18n.match(new RegExp(`\\b${key}:`, "g")) || []).length <= 4, `${key} が二重定義`);
  });
});
