// SPDX-License-Identifier: GPL-3.0-or-later
/* 🧩 trk335：M4（重さ）＝ 2 つの配布（全部入り／軽量）を 1 つの道具で作る

   もとになった相談（docs/UX-GUIDANCE-TRK331-2026-11-30.md §4 M4）：
     ・`index.html` が読む JS は 84 本・4.6MB、`defer` は 0、`assets/vendor` は 5MB、同梱モデルは 19MB。
     ・ただし「体感の変わらない最適化は入れない」＝**測り方を決めてから**。
   この回の結論：**コードは削らない**。重いのは「3D の部品」と「同梱モデル」なので、
     ・全部入り（full）… いまのまま（3D・同梱モデル・自分のモデル）
     ・軽量（slim）   … 3D の部品と同梱モデル・デモ曲を配らない（ZIP 8.1MB → 2.9MB）
   を **同じ道具・同じ形**（index.html＋README.txt＋trk-files/）で作れるようにします。
   ここでは「判断」（純粋な関数）と「出来上がった箱」を確かめます。ZIP は一時ディレクトリに作ります。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ROOT } from "./helpers/browser-data.mjs";

const pack = await import("../tools/pack-standalone.mjs");
const release = await import("../tools/prepare-release.mjs");
const files = pack.trackedFiles();

/* ---------- 1. ファイルの選び方 ---------- */
describe("trk335 版ごとのファイル選び", () => {
  test("知らない版は作らない（事故を先に止める）", () => {
    assert.throws(() => pack.pickVariantFiles("medium", files), /知らない版/);
    assert.deepEqual(pack.VARIANTS, ["full", "slim"]);
  });

  test("full は今までどおり（3D の部品・同梱モデル・デモ曲が入る）", () => {
    for (const rel of [
      "assets/vendor/three@0.180.0/build/three.module.js",
      "assets/vendor/@pixiv/three-vrm@3.5.5/lib/three-vrm.module.min.js",
      "assets/vendor/@yohawing/three-mmd-loader@0.8.4/dist/index.js",
      "assets/mmd/lat-miku/LatMiku_Ver2.31_Normal.pmd",
      "assets/optional-demo-audio/first-spark-tutorial.mp3"
    ]) assert.equal(pack.variantFile(rel, "full"), true, rel);
  });

  test("slim は 3D の部品・同梱モデル本体・デモ曲を入れない", () => {
    for (const rel of [
      "assets/vendor/three@0.180.0/build/three.module.js",
      "assets/vendor/@pixiv/three-vrm@3.5.5/lib/three-vrm.module.min.js",
      "assets/vendor/@yohawing/three-mmd-loader@0.8.4/dist/index.js",
      "assets/mmd/lat-miku/LatMiku_Ver2.31_Normal.pmd",
      "assets/mmd/lat-miku/kami.bmp",
      "assets/optional-demo-audio/first-spark-tutorial.mp3",
      "assets/optional-demo-audio/first-spark-tutorial.easy.json"
    ]) assert.equal(pack.variantFile(rel, "slim"), false, rel);
  });

  test("slim でも「遊ぶのに要るもの」は全部入る（JS・CSS・アイコン・デモ譜面の仕組み）", () => {
    for (const rel of ["index.html", "sw.js", "js/core.js", "js/library.js", "css/style.css", "icons/icon-512.png",
      "assets/mmd/lat-miku/preset.json", "assets/optional-demo-audio/manifest.json"]) {
      assert.equal(pack.variantFile(rel, "slim"), true, rel);
    }
    /* ⚠ js/ は落とさない：index.html が読むので、落とすと起動が止まる（最初にこう書いて失敗した） */
    for (const rel of ["js/mmd.js", "js/vrm.js", "js/frame-interp.js"]) assert.equal(pack.variantFile(rel, "slim"), true, rel);
  });

  test("開発用のものは、どちらの版にも入らない", () => {
    for (const rel of ["tests/trk335.mjs", "tools/pack-standalone.mjs", "docs/HANDOFF.md", "package.json",
      "variants/x.zip", "node_modules/three/index.js"]) {
      assert.equal(pack.variantFile(rel, "slim"), false, rel);
      assert.equal(pack.variantFile(rel, "full"), false, rel);
    }
  });

  test("軽いほうが必ず小さい（同じ一覧から選んでいる）", () => {
    const full = pack.pickVariantFiles("full", files);
    const slim = pack.pickVariantFiles("slim", files);
    assert.ok(slim.length < full.length, `${slim.length} < ${full.length}`);
    const size = list => list.reduce((sum, rel) => sum + fs.statSync(path.join(ROOT, rel)).size, 0);
    assert.ok(size(slim) < size(full) / 2, `${(size(slim) / 1048576).toFixed(1)}MB は全部入りの半分未満`);
    assert.ok(!slim.includes("assets/vendor/three@0.180.0/build/three.module.js"));
    assert.ok(!full.some(rel => rel.startsWith("variants/")), "出力先は配布物に入れない");
  });
});

/* ---------- 2. 起動が止まる組み合わせを、作る前に見つける ---------- */
describe("trk335 作る前の検査（起動が止まらないか）", () => {
  test("どちらの版も、index.html が読む JS はそろっている", () => {
    for (const variant of pack.VARIANTS) {
      assert.deepEqual(pack.payloadProblems(pack.pickVariantFiles(variant, files)), [], variant);
    }
  });

  test("読む JS が欠けていたら止める（落とすと起動しない、を実演）", () => {
    const slim = pack.pickVariantFiles("slim", files);
    const broken = slim.filter(rel => rel !== "js/core.js");
    assert.ok(pack.payloadProblems(broken).some(m => m.includes("js/core.js")), "欠けた JS を名指しする");
  });

  test("vendor の見張りは、版ごとの範囲で見る（ロックは減らさない）", () => {
    const lock = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/vendor-lock.json"), "utf8"));
    assert.deepEqual(pack.vendorScope(lock, "full"), ["assets/vendor"]);
    assert.deepEqual(pack.vendorScope(lock, "slim"), [], "軽量版には 3D の束を求めない");
    assert.deepEqual(pack.vendorProblems(pack.pickVariantFiles("full", files), "full"), []);
    assert.deepEqual(pack.vendorProblems(pack.pickVariantFiles("slim", files), "slim"), []);
    assert.ok(Object.keys(lock.entries).length >= 100, "ロック自体は今までどおり");
  });

  test("index.html の参照（CSS・JS・アイコン）は、どちらの版にもある", () => {
    for (const variant of pack.VARIANTS) assert.deepEqual(pack.refProblems(pack.pickVariantFiles(variant, files)), [], variant);
  });
});

/* ---------- 3. データの書き換え（無い物は「無い」と言う） ---------- */
describe("trk335 軽量版のデータ", () => {
  test("同梱モデルは files:[] ＋ guide（入手先）に切り替わる＝ js/mmd.js の軽量配布の分岐が働く", () => {
    const src = fs.readFileSync(path.join(ROOT, "assets/mmd/lat-miku/preset.json"), "utf8");
    const placed = JSON.parse(pack.placeVariantFile("assets/mmd/lat-miku/preset.json", src, "slim"));
    assert.deepEqual(placed.files, []);
    assert.equal(placed.guide.length, 1);
    assert.match(placed.guide[0].url, /^https:\/\//, "https だけ（core.safeLink が通す形）");
    assert.equal(placed.label, "Lat式ミク", "名前は残す");
    /* 全部入りでは触らない（モデル本体と一緒に配る） */
    assert.equal(pack.placeVariantFile("assets/mmd/lat-miku/preset.json", src, "full"), src);
    const mmdSrc = fs.readFileSync(path.join(ROOT, "js/mmd.js"), "utf8");
    assert.match(mmdSrc, /Array\.isArray\(man\.files\) && man\.files\.length\) presets\.push/, "files があるときだけボタン");
    assert.match(mmdSrc, /man\.guide\.length\) guides\.push/, "guide のときは案内");
  });

  test("デモ曲は manifest を enabled:false にする＝曲リストに欠けた曲を出さない", () => {
    const src = fs.readFileSync(path.join(ROOT, "assets/optional-demo-audio/manifest.json"), "utf8");
    const placed = JSON.parse(pack.placeVariantFile("assets/optional-demo-audio/manifest.json", src, "slim"));
    assert.equal(placed.enabled, false);
    assert.equal(placed.charts, false);
    const lib = fs.readFileSync(path.join(ROOT, "js/library.js"), "utf8");
    assert.match(lib, /manifest\.version !== 1 \|\| manifest\.enabled !== true/, "enabled でないと読み込まない");
  });

  test("案内（00-この版に入っていないもの.txt）は 4 言語。ZIP の外側にも同じことを書く", () => {
    const notice = pack.noticeText("slim");
    for (const word of ["Lat式ミク", "この版には同梱モデルを入れていません", "Lat Miku", "此版本没有内置模型", "Lat식 미쿠", "FIRST SPARK", "3D の部品"]) {
      assert.ok(notice.includes(word), word);
    }
    assert.equal(pack.noticeText("full"), "", "全部入りには出さない");
    assert.equal(pack.NOTICE_FILE, "00-NOT-INCLUDED.txt", "名前は ASCII（古い解凍ツールで化けないように）");
  });

  test("README.txt の先頭に版の名前を差し込む（本文は 1 枚をそのまま使う）", () => {
    const head = pack.variantHeading("slim");
    for (const lang of ["ja", "en", "zh", "ko"]) assert.ok(head[lang].includes("trk!"), lang);
    const out = pack.headedReadme("本文\n", "slim");
    assert.ok(out.startsWith(head.ja));
    assert.ok(out.includes("本文"));
    assert.ok(!out.includes("undefined"));
  });
});

/* ---------- 4. 出来上がった箱（ZIP まで作って、中を数える） ---------- */
describe("trk335 2 つの ZIP を実際に作って確かめる", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "trk335-"));
  const date = "2026-11-30T10:00:00Z";
  const build = variant => {
    execFileSync(process.execPath, [path.join(ROOT, "tools/pack-standalone.mjs"), `--out=${out}`, `--variant=${variant}`, `--date=${date}`, "--name=box-" + variant], { cwd: ROOT, stdio: "pipe" });
    const dir = path.join(out, "box-" + variant);
    return { dir, zip: path.join(out, "box-" + variant + ".zip") };
  };
  const full = build("full");
  const slim = build("slim");

  const walk = (dir, prefix = "") => fs.readdirSync(path.join(dir, prefix), { withFileTypes: true }).flatMap(e => {
    const rel = prefix ? prefix + "/" + e.name : e.name;
    return e.isDirectory() ? walk(dir, rel) : [rel];
  });

  test("どちらも「index.html＋README.txt＋trk-files/」の形で、ZIP ができている", () => {
    for (const { dir, zip } of [full, slim]) {
      assert.deepEqual(fs.readdirSync(dir).sort(), ["README.txt", "index.html", "trk-files"]);
      assert.ok(fs.statSync(zip).size > 100000, "ZIP がある");
      assert.ok(fs.readFileSync(path.join(dir, "index.html"), "utf8").includes("trk-files/index.html"));
    }
  });

  test("軽量版は 3D の部品・同梱モデル・デモ曲が入っていない（箱の中を数える）", () => {
    const inside = walk(path.join(slim.dir, "trk-files"));
    /* assets/vendor/README.md（「ここは同梱物の置き場」の 1 枚）は残す。部品そのものは 1 つも無い */
    assert.deepEqual(inside.filter(rel => rel.startsWith("assets/vendor/")), ["assets/vendor/README.md"], "3D の部品を配らない");
    assert.ok(!inside.some(rel => rel.startsWith("assets/mmd/lat-miku/") && rel.endsWith(".pmd")), "モデル本体を配らない");
    assert.ok(!inside.some(rel => rel.endsWith(".mp3")), "デモ曲を配らない");
    /* 遊ぶのに要るものはある */
    for (const rel of ["js/core.js", "js/mmd.js", "css/style.css", "index.html", "sw.js", "assets/mmd/lat-miku/preset.json"]) {
      assert.ok(inside.includes(rel), rel);
    }
  });

  test("全部入りは今までどおり（Models・3D・デモ曲がそろっている）", () => {
    const inside = walk(path.join(full.dir, "trk-files"));
    for (const rel of ["assets/vendor/three@0.180.0/build/three.module.js", "assets/mmd/lat-miku/LatMiku_Ver2.31_Normal.pmd",
      "assets/optional-demo-audio/first-spark-tutorial.mp3"]) assert.ok(inside.includes(rel), rel);
    assert.ok(!inside.includes(pack.NOTICE_FILE), "全部入りには「入っていないもの」の案内を置かない");
  });

  test("ZIP は軽量版のほうが小さい（測って出す）", () => {
    const zf = fs.statSync(full.zip).size, zs = fs.statSync(slim.zip).size;
    assert.ok(zs < zf / 2, `${(zf / 1048576).toFixed(1)}MB → ${(zs / 1048576).toFixed(1)}MB`);
  });

  test("軽量版の箱に、4 言語の案内と版の名前が入っている", () => {
    const notice = fs.readFileSync(path.join(slim.dir, "trk-files", pack.NOTICE_FILE), "utf8");
    assert.ok(notice.includes("Lat式ミク") && notice.includes("Lat Miku"));
    const readme = fs.readFileSync(path.join(slim.dir, "README.txt"), "utf8");
    assert.ok(readme.startsWith(pack.variantHeading("slim").ja), "ダブルクリックする前に版が分かる");
    const preset = JSON.parse(fs.readFileSync(path.join(slim.dir, "trk-files/assets/mmd/lat-miku/preset.json"), "utf8"));
    assert.deepEqual(preset.files, [], "置いたあとに書き換わっている");
    const manifest = JSON.parse(fs.readFileSync(path.join(slim.dir, "trk-files/assets/optional-demo-audio/manifest.json"), "utf8"));
    assert.equal(manifest.enabled, false);
  });

  test("出来上がった箱は、配布版と同じ形の検査を通る（手渡し用の例外だけ外して）", () => {
    for (const { dir } of [full, slim]) {
      const shape = release.checkLayout(dir, { docLinks: false, requireManifest: false });
      assert.deepEqual(shape.problems, [], dir);
      assert.equal(shape.ok, true);
    }
  });
});
