/* 🗣 trk349（M7-a）：**キーボードでも並べ替えられる**ようにした版の見張り。

   いままで（＝この版の前）：プレイリストの曲順は**長押しのドラッグだけ**で変えられました。
   指の無い人・支援技術では順番を変えられない、という穴です（guidance の
   「操作はポインタだけに寄せない」に反していました）。

   この版で足したもの：
     ・`plMoveSong(p, key, dir)` … 1 曲を上／下へ動かす（保存まで 1 か所・端では何もしない）
     ・プレイリストのタブを開いているときだけ、曲の行に **↑／↓**（`.libMove`）
     ・端では `disabled`（押しても何も起きないより、押せないと分かる方がよい）
     ・押したあとは**同じ曲の同じボタンへ焦点を戻す**（行が作り直されるため）
     ・読み上げ（`core.announce`）で「どの曲が・どこへ動いたか」
     ・**ドラッグはそのまま残す**（今まで使えていた人を壊さない）

   ここは「形」と「plMoveSong の中身」を読み取って見張ります（見た目は browser smoke）。 */

import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const lib = read("js/library.js");
const css = read("css/style.css");

const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); return i < 0 || j < 0 ? "" : s.slice(i, j); };

/** 本物の plMoveSong を、最小の道具だけで動かす（コピーではなく、読んだ本文をそのまま評価） */
function makeMove(songs, { frozen = false } = {}) {
  const fnSrc = lib.match(/function plMoveSong\(p, key, dir\) \{[\s\S]*?\n\}/)[0];
  const toasts = [];
  const saved = [];
  const run = new Function("core", "tr", "plToast", `${fnSrc}; return plMoveSong;`)(
    { saveUserPrefs: () => saved.push(1) },
    (k, v) => `${k}:${v && v.name}`,
    msg => toasts.push(msg),
  );
  const p = { id: "p1", name: "リスト", frozen, songs: songs.slice() };
  return { p, run, toasts, saved };
}

describe("trk349 plMoveSong：並びだけを動かす（曲は消さない）", () => {
  test("上へ：1 つ前と入れ替わる", () => {
    const { p, run, saved } = makeMove(["a", "b", "c"]);
    assert.equal(run(p, "b", -1), true);
    assert.deepEqual(p.songs, ["b", "a", "c"]);
    assert.equal(saved.length, 1, "保存は 1 回");
  });

  test("下へ：1 つ後ろと入れ替わる", () => {
    const { p, run } = makeMove(["a", "b", "c"]);
    assert.equal(run(p, "b", 1), true);
    assert.deepEqual(p.songs, ["c", "b", "a"].slice(0, 0).concat(["a", "c", "b"]));
  });

  test("端では何もしない（一番上で上へ・一番下で下へ）＝保存もしない", () => {
    const { p, run, saved } = makeMove(["a", "b"]);
    assert.equal(run(p, "a", -1), false);
    assert.equal(run(p, "b", 1), false);
    assert.deepEqual(p.songs, ["a", "b"]);
    assert.equal(saved.length, 0, "端では保存しない（余計な書き込みをしない）");
  });

  test("知らない曲・空・配列でないときも安全（例外にしない）", () => {
    const { p, run } = makeMove(["a"]);
    assert.equal(run(p, "zzz", 1), false);
    assert.equal(run({ songs: [] }, "a", 1), false);
    assert.equal(run(null, "a", 1), false);
    assert.equal(run({ songs: "nope" }, "a", 1), false);
  });

  test("凍結リストは今までどおり断る（並びも変えない）", () => {
    const { p, run, toasts } = makeMove(["a", "b"], { frozen: true });
    assert.equal(run(p, "b", -1), false);
    assert.deepEqual(p.songs, ["a", "b"]);
    assert.equal(toasts.length, 1, "断った理由を今までの言い方で伝える");
    assert.match(toasts[0], /plFrozenNo/);
  });

  test("同じ曲を何度も動かしても、曲は 1 つも増えない・消えない", () => {
    const { p, run } = makeMove(["a", "b", "c", "d"]);
    run(p, "d", -1); run(p, "d", -1); run(p, "d", -1);
    assert.deepEqual(p.songs, ["d", "a", "b", "c"]);
    assert.equal(p.songs.length, 4);
    assert.deepEqual([...p.songs].sort(), ["a", "b", "c", "d"]);
  });
});

describe("trk349 曲の行に ↑／↓（プレイリストのタブのときだけ）", () => {
  /* ⚠ 同じ `tabId.startsWith("pl:")` が別の所にもあるので、**行を描く所**から切り出す */
  const blockStart = lib.indexOf("    b.draggable = true;   /* 🎧 プレイリストタブへドラッグして追加 */");
  const block = lib.slice(blockStart, lib.indexOf('    b.addEventListener("dragstart"', blockStart + 1));

  test("プレイリストのタブでだけ出す（他のタブの行は今までどおり）", () => {
    assert.match(block, /if \(tabId\.startsWith\("pl:"\)\)/);
    assert.match(block, /const mv = plById\(tabId\.slice\(3\)\)/);
    assert.match(block, /mv\.songs\.includes\(it\.key\)/, "そのリストに入っている曲だけ");
  });

  test("凍結リストには出さない（押せるのに断られる、を作らない）", () => {
    assert.match(block, /mv && !mv\.frozen/);
  });

  test("端では押せない（disabled）", () => {
    assert.match(block, /btn\.disabled = dir === -1 \? at === 0 : at === total - 1;/);
  });

  test("読み上げ名に、曲名・いま何曲目・全何曲が入る", () => {
    assert.match(block, /setAttribute\("aria-label", `\$\{label\}: \$\{displayTitle\}（\$\{at \+ 1\}\/\$\{total\}）`\)/);
  });

  test("押したあと、同じ曲の同じボタンへ焦点を戻す（行が作り直されるため）", () => {
    assert.match(block, /renderLib\(\);/);
    assert.match(block, /querySelectorAll\("\.libMove"\)/);
    /* ⚠ 正規表現だと `(...)` の入れ子で読みにくいので、そのままの綴りで見る */
    assert.ok(block.includes("n.dataset.songKey === it.key && n.dataset.dir === String(dir)"),
      "同じ曲・同じ向きのボタンを印で探し直している");
    assert.match(block, /again\.focus\(\)/);
    assert.match(block, /core\.announce\(/, "読み上げにも新しい位置を伝える");
  });

  test("↑↓ はボタン（div ではない）で、行の選択を横取りしない", () => {
    assert.match(block, /const btn = el\("button", "libMove moreBtn", glyph\); btn\.type = "button";/);
    assert.match(block, /e\.stopPropagation\(\)/);
  });

  test("ドラッグは残す（今まで使えていた人を壊さない）", () => {
    assert.match(lib, /b\.draggable = true;   \/\* 🎧 プレイリストタブへドラッグして追加 \*\//);
  });
});

describe("trk349 見た目と公開", () => {
  test("押せる大きさ（44px）・端は薄く出す", () => {
    const block = between(css, ".libMove{", "}");
    assert.match(block, /min-width:44px/);
    assert.match(block, /min-height:44px/);
    assert.match(css, /\.libMove:disabled\{opacity:\.38;cursor:default\}/);
  });

  test("plMoveSong は window.Trk.library から読める（見張り・smoke の入口）", () => {
    assert.match(lib, /\{[^}]*\bplMoveSong\b[^}]*\}\);/);
  });

  test("言葉は 4 言語（上へ／下へ）", () => {
    for (const [lang, up, down] of [["ja", "上へ", "下へ"], ["en", "Up", "Down"], ["zh", "上移", "下移"], ["ko", "위로", "아래로"]])
      assert.match(lib, new RegExp(`libMoveUp:"${up}", libMoveDown:"${down}"`), lang);
  });
});
