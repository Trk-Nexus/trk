/* 🔀 trk367：trk-apk へ渡す「差分の地図」を作る道具の見張り。
 *
 * trk366 の配布のあと、trk-apk（別系統・土台 trk220）へ**何をどの順で渡すか**を、
 * 手で数えずに作れるようにした回です（`tools/diff-for-apk.mjs`）。
 *
 * ここで見るのは、**道具が黙って間違えないこと**です：
 *   ① 4 つの状態（同じ・こちらだけ・中身が違う・あちらだけ）を取り違えない
 *   ② テーマ分けが、こちらのファイル名で当たる（知らない名前も落とさない）
 *   ③ `<script src>` は出てくる順・相対だけ（`https://` は数えない）
 *   ④ 文面に「あちらだけは消さない」「cli.js と synth-mode.js は書かない」が必ず入る
 *   ⑤ 順番の注意は、そのときの `index.html` の並びから作る（手書きしない）
 *   ⑥ このリポジトリ自身を数えても、cli.js / synth-mode.js は `<script src>` に無い
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import {
  ROOT,
  STATES,
  THEMES,
  themeOf,
  compareTrees,
  scriptList,
  treeHashes,
  renderReport,
} from "../tools/diff-for-apk.mjs";

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "trk367-"));

describe("① 4 つの状態を取り違えない", () => {
  test("同じ・こちらだけ・中身が違う・あちらだけを、名前ごとに分ける", () => {
    const ours = { "js/a.js": "1", "js/b.js": "2", "js/c.js": "3" };
    const theirs = { "js/b.js": "9", "js/c.js": "3", "js/apk-native.js": "4" };
    const c = compareTrees(ours, theirs);
    const at = rel => c.rows.find(r => r.rel === rel).state;
    assert.equal(at("js/a.js"), "onlyOurs");
    assert.equal(at("js/b.js"), "changed");
    assert.equal(at("js/c.js"), "same");
    assert.equal(at("js/apk-native.js"), "onlyTheirs");
    // 4 つの数は必ず全部そろう（0 件でも鍵は在る）
    for (const s of STATES) assert.ok(Array.isArray(c.byState[s]), `${s} の入れ物が無い`);
    assert.equal(c.byState.same.length + c.byState.onlyOurs.length + c.byState.changed.length + c.byState.onlyTheirs.length, c.rows.length);
  });

  test("並びは名前順で、重複しない（両方に在る物を 2 回数えない）", () => {
    const c = compareTrees({ "js/a.js": "1", "css/x.css": "1" }, { "js/a.js": "2", "css/x.css": "1" });
    const rels = c.rows.map(r => r.rel);
    assert.deepEqual(rels, [...new Set(rels)]);
    assert.deepEqual(rels, [...rels].sort());
    assert.equal(c.rows.length, 2);
  });

  test("片方が空でも落ちない（trk-apk をまだ clone していないとき）", () => {
    const c = compareTrees({ "js/a.js": "1" }, {});
    assert.equal(c.byState.onlyOurs.length, 1);
    assert.equal(c.byState.same.length, 0);
  });
});

describe("② テーマ分け", () => {
  test("こちら（trk366）のファイル名で当たる", () => {
    assert.equal(themeOf("js/lazy-script.js").key, "boot");
    assert.equal(themeOf("js/cli-open.js").key, "boot");
    assert.equal(themeOf("js/remodern-ui.js").key, "remodern");
    assert.equal(themeOf("js/skins-volumes.js").key, "skins");
    assert.equal(themeOf("js/study-room.js").key, "study");
    assert.equal(themeOf("js/sw-update.js").key, "pwa");
  });

  test("知らない名前は「その他」へ落とす（どこにも入らない物を作らない）", () => {
    assert.equal(themeOf("js/知らない.js").key, "misc");
    assert.equal(themeOf("css/知らない.css").key, "misc");
    for (const rel of ["js/a.js", "css/a.css", "js/zzz.js"]) {
      assert.ok(THEMES.some(t => t.key === themeOf(rel).key), `${rel} の行き先が無い`);
    }
  });

  test("テーマ別の一覧は「同じ内容」を出さない（読む量を増やさない）", () => {
    const c = compareTrees({ "js/a.js": "1", "js/b.js": "1" }, { "js/a.js": "1", "js/b.js": "2" });
    for (const { rows } of c.byTheme) for (const r of rows) assert.notEqual(r.state, "same");
  });
});

describe("③ `<script src>` の読み取り", () => {
  test("出てくる順に返し、絶対 URL・空・# 付きは数えない", () => {
    const dir = tmp();
    fs.writeFileSync(path.join(dir, "index.html"), [
      "<script src=\"js/core.js\"></script>",
      "<script src='./js/lazy-script.js'></script>",
      "<script src=\"https://cdn.example.com/x.js\"></script>",
      "<script src=\"\"></script>",
      "<script src=\"js/cli-open.js?v=1\"></script>",
      "<script>inline()</script>",
    ].join("\n"));
    assert.deepEqual(scriptList(dir), ["js/core.js", "js/lazy-script.js", "js/cli-open.js"]);
  });

  test("index.html が無い木は空（落ちない）", () => {
    assert.deepEqual(scriptList(tmp()), []);
  });

  test("js/ と css/ だけを、木の相対パスで返す", () => {
    const dir = tmp();
    fs.mkdirSync(path.join(dir, "js", "lib"), { recursive: true });
    fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
    fs.writeFileSync(path.join(dir, "js", "a.js"), "a");
    fs.writeFileSync(path.join(dir, "js", "lib", "b.js"), "b");
    fs.writeFileSync(path.join(dir, "assets", "c.js"), "c");
    const h = treeHashes(dir);
    assert.deepEqual(Object.keys(h).sort(), ["js/a.js", "js/lib/b.js"]);
    assert.equal(h["js/a.js"].length, 64); // sha256 の hex
  });
});

describe("④⑤ 文面（renderReport）", () => {
  const ours = { "js/core.js": "1", "js/lazy-script.js": "2", "js/cli-open.js": "3", "js/synth-mode.js": "4", "js/new.js": "5" };
  const theirs = { "js/core.js": "9", "js/lazy-script.js": "8", "js/cli-open.js": "7", "js/apk-native.js": "6", "css/apk-mobile.css": "6" };
  const base = {
    oursRoot: "/tmp/ours",
    theirsRoot: "/tmp/theirs",
    oursLabel: "trk366",
    theirsLabel: "trk-v2026.10.29-trk220",
    compare: compareTrees(ours, theirs),
    oursScripts: ["js/core.js", "js/lazy-script.js", "js/cli-open.js", "js/new.js"],
    theirsScripts: ["js/core.js", "js/apk-native.js"],
    sizes: { onlyOursJs: 1024, perFile: { "js/new.js": 2048 } },
  };

  test("あちらだけの物は「1 本も消さない」と書く（Android の層）", () => {
    const md = renderReport(base);
    assert.match(md, /あちらだけの物は 1 本も消さないでください/);
    assert.match(md, /`js\/apk-native\.js`/);
    assert.match(md, /`css\/apk-mobile\.css`/);
    assert.match(md, /下部ナビの見た目（Android）/); // APK_ONLY_NOTE のひとこと
  });

  test("cli.js と synth-mode.js は `<script src>` に書かない、と必ず書く", () => {
    const md = renderReport(base);
    assert.match(md, /`js\/cli\.js` と `js\/synth-mode\.js` は \*\*`<script src>` に書きません\*\*/);
  });

  test("順番の注意は index.html の並びから作る（入れ替えたら言い方を変える）", () => {
    const md = renderReport(base);
    assert.match(md, /`js\/core\.js` → `js\/lazy-script\.js` → `js\/cli-open\.js`\*\* の順です/);
    const swapped = renderReport({ ...base, oursScripts: ["js/cli-open.js", "js/lazy-script.js", "js/core.js"] });
    assert.match(swapped, /`index\.html` の並びをそのまま写してください/);
    assert.doesNotMatch(swapped, /の順です/);
  });

  test("4 つの数を表に出す／数えていないことを明記する", () => {
    const md = renderReport(base);
    for (const label of ["同じ内容", "こちらだけ", "名前は同じで中身が違う", "あちらだけ（触らない）"]) {
      assert.ok(md.includes(label), `${label} の行が無い`);
    }
    assert.match(md, /実機で動くかどうか（この環境では見られません）/);
    assert.match(md, /どちらが正しいか/);
  });

  test("版ごとのひとことが、あてはまる行だけに出る", () => {
    const md = renderReport(base);
    assert.match(md, /trk359 で起動の列から外しました/); // synth-mode.js
    assert.doesNotMatch(md, /trk360 で\*\*要るまで作らない\*\*/); // frame-interp.js は今回の木に無い
  });
});

describe("⑥ このリポジトリ自身で", () => {
  test("cli.js と synth-mode.js は `<script src>` に無い（遅延読み込みの約束）", () => {
    const scripts = scriptList(ROOT);
    assert.ok(scripts.length > 50, "<script src> が少なすぎます");
    assert.ok(!scripts.includes("js/cli.js"));
    assert.ok(!scripts.includes("js/synth-mode.js"));
    assert.ok(scripts.includes("js/lazy-script.js"));
    assert.ok(scripts.indexOf("js/core.js") < scripts.indexOf("js/lazy-script.js"));
    assert.ok(scripts.indexOf("js/lazy-script.js") < scripts.indexOf("js/cli-open.js"));
  });

  test("地図を作れて、こちらの js/ を数えられる", () => {
    const h = treeHashes(ROOT);
    assert.ok(h["js/core.js"]);
    assert.ok(Object.keys(h).filter(r => r.startsWith("js/")).length > 50);
  });
});

describe("⑦ コマンドとして動く（--apk / --out）", () => {
  test("別の木を指して、文面をファイルに書ける", () => {
    const theirs = tmp();
    fs.mkdirSync(path.join(theirs, "js"), { recursive: true });
    fs.writeFileSync(path.join(theirs, "index.html"), "<meta name=\"trk-build\" content=\"trk220\">\n<script src=\"js/core.js\"></script>");
    fs.writeFileSync(path.join(theirs, "sw.js"), "const CACHE = \"trk-v2026.10.29-trk220\";");
    fs.writeFileSync(path.join(theirs, "js", "core.js"), "old");
    const out = path.join(tmp(), "map.md");
    execFileSync(process.execPath, ["tools/diff-for-apk.mjs", `--apk=${theirs}`, `--out=${out}`], { cwd: ROOT, stdio: "pipe" });
    const md = fs.readFileSync(out, "utf8");
    assert.match(md, /trk-v2026\.10\.29-trk220/);
    assert.match(md, /こちらだけ/);
  });

  test("相手が見つからなければ、終了コード 1 で理由を出す", () => {
    assert.throws(
      () => execFileSync(process.execPath, ["tools/diff-for-apk.mjs", "--apk=/nonexistent-trk-apk"], { cwd: ROOT, stdio: "pipe" }),
      err => {
        assert.equal(err.status, 1);
        assert.match(String(err.stderr), /trk-apk のチェックアウトが見つかりません/);
        return true;
      }
    );
  });
});
