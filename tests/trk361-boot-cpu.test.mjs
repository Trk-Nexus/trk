/* ✨ trk361（M5 の③）：起動の重さを「ファイルの大きさ」ではなく **CPU の行き先**で測って直した回の見張り。
 *
 * trk360 までの計測は「どのファイルの取得＋実行が何 ms」でした。それだと `library.js`（422 KB）が
 * 2 ms・`i18n.js`（407 KB）が 102 ms で、「大きいファイルを分ける」値打ちが見えませんでした。
 * そこで **CPU サンプリング**（起動中にどの関数が CPU を使ったか）で見たところ、上位は
 *   ・`mobile-shell.js: setView`（＝`dataset` と `scrollTop` の書き込みでレイアウトを取り直す）
 *   ・`spectrum.js: seeable`（＝毎フレーム `clientWidth` を読んでいた）
 *   ・`querySelectorAll`（`visibleModal` と `player-bar: modalOpen` が起動で 10 回）
 * でした。ここは静的に守れる形を残します。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const shell = read("js/mobile-shell.js");
const bar = read("js/player-bar.js");
const spec = read("js/spectrum.js");
const fi = read("js/frame-interp.js");
const measure = read("tools/measure-boot.mjs");
const handoff = read("docs/HANDOFF.md");
const backlog = read("docs/BACKLOG-2026-11-02.md");
const sw = read("sw.js");
const html = read("index.html");

/** コメント（行頭の // と、かたまりの注記）を落とす（説明文に反応しないため） */
const noComments = src => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** 関数の中身を取り出す（`function name(` から次の `\nfunction ` まで） */
function bodyOf(src, name) {
  const start = src.indexOf(`function ${name}(`);
  assert.ok(start >= 0, `${name}() がある`);
  /* 波かっこの対応で本体だけを切り出す（次の関数までの切り方だと、間の共通処理まで混ざる） */
  const open = src.indexOf("{", src.indexOf(")", start));
  let depth = 0, i = open;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (!depth) break; }
  }
  return src.slice(start, i + 1);
}

describe("trk361 起動の重さは「CPU の行き先」で測る", () => {
  test("measure-boot に --cpu がある（絞らないと差が見えない）", () => {
    assert.match(measure, /--cpu=N/);
    assert.match(measure, /opt\("cpu", 1\)/);
    assert.match(measure, /Emulation\.setCPUThrottlingRate/);
    assert.match(measure, /CPU \$\{CPU_RATE\} 倍遅く/);
  });

  test("記録に、絞らないと差が出ない理由（大きさ≠重さ）が残っている", () => {
    const at = backlog.split("\n").find(l => l.startsWith("| **M5**"));
    assert.ok(at.includes("--cpu"), "物差しの名前");
    assert.ok(/2 ms|大きさ/.test(at), "大きいファイルが軽いという実測");
  });
});

describe("trk361 画面の切り替えでレイアウトを取り直さない", () => {
  test("setView は「変わったときだけ」書く", () => {
    const body = noComments(bodyOf(shell, "setView"));
    assert.match(body, /if \(next === view && document\.body\.dataset\.trkView === next\) return;/);
    assert.match(body, /if \(card && card\.scrollTop\) card\.scrollTop = 0;/);
    assert.ok(!/^\s*if \(card\) card\.scrollTop = 0;$/m.test(body), "無条件には書かない（既に 0 でもレイアウトが走る）");
  });
});

describe("trk361 毎フレーム レイアウトを読まない", () => {
  test("spectrum の見えているかの判定は、その場でレイアウトを読まない（trk362 でさらに）", () => {
    assert.match(spec, /function refreshVisibility\(now = performance\.now\(\)\)/);
    assert.match(spec, /function visibleQuick\(cv\)/);
    const frame = noComments(bodyOf(spec, "frame"));
    assert.ok(!/filter\(drawable\)/.test(frame), "毎フレーム drawable() を呼ばない");
    assert.ok(!/\bdrawable\(/.test(frame), "frame では読まない（確かめるのは refreshVisibility）");
  });

  test("TV の缶も同じ（400 ms・resize では待たない）", () => {
    assert.match(spec, /if \(now - tvVisAt > 400\)/);
    assert.match(spec, /addEventListener\("resize", \(\) => \{ markStale\(\); tvVisAt = -1e9; \}/);
  });
});

describe("trk361 窓が開いているかの判定を安くする", () => {
  test("visibleModal は最初の 1 つで止まる（毎回集めない）", () => {
    const body = noComments(bodyOf(shell, "visibleModal"));
    assert.ok(/let node = document\.querySelector\(MODAL_SEL\)/.test(body), "最初の 1 つだけ取る（querySelector）");
    assert.ok(!/querySelectorAll/.test(body), "集めない");
    assert.ok(body.includes('node.closest("[hidden]")'), "隠れている親の中は数えない（今までどおり）");
  });

  test("player-bar の modalOpen も配列に広げない", () => {
    const body = noComments(bodyOf(bar, "modalOpen"));
    assert.ok(!/\[\.\.\.nodes\]/.test(body), "スプレッドしない");
    assert.ok(!/\bsome\(/.test(body), "some() を作らない");
    assert.match(body, /for \(const node of nodes\)/);
  });
});

describe("trk361 試すのは 1 回だけ", () => {
  test("frame-interp の probe() は答えを覚える", () => {
    const body = noComments(bodyOf(fi, "probe"));
    assert.match(body, /if \(probeOk !== null\) return probeOk;/);
    assert.match(body, /probeOk = /);
  });
});

describe("trk361 記録と版", () => {
  test("HANDOFF §7 に trk361 の節がある", () => {
    const at = handoff.indexOf("- **✨ trk361：");
    assert.ok(at > 0, "trk361 の見出しがある");
    const sec = handoff.slice(at, handoff.indexOf("\n- **", at + 10));
    assert.match(sec, /CPU/);
    assert.match(sec, /実機|未確認/, "確かめていないことを書く");
  });

  test("版の印はそろっている（trk361 以降ずっと）", () => {
    const v = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];
    const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
    assert.ok(Number(v.slice(3)) >= 361, `版は trk361 以降（いま ${v}）`);
    assert.equal(build, v, "trk-build と CACHE の版が同じ");
  });
});
