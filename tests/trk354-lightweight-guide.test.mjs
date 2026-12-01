/* 🩷 trk354（②）：軽量版の「3D が無い」案内を、**読み上げでも手順として分かる**形にした回の見張り。
 *
 * ブラウザでの実測は tools/smoke/lightweight-guide-smoke.mjs（6 OK）。ここは静的に守れる約束だけ：
 *   ① 案内はリスト（ol/li）で、`<br>` の羅列に戻さない
 *   ② 3D の部品が無い版では「この版では動きません」を**先に**言う（モデルを入手してから知る、を作らない）
 *   ③ リンクに title と aria-describedby（焦点が当たったとき手順まで読む）
 *   ④ 軽量版のデータ（preset.json）が `engine:false` を名乗る＝画面が推測しない
 *   ⑤ 軽量版では 🩷 MMD の欄を段で隠さない（隠すと理由ごと消える）
 *   ⑥ 4 言語そろっている
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const mmd = read("js/mmd.js");
const css = read("css/style.css");
const packer = read("tools/pack-standalone.mjs");
const smoke = read("tools/smoke/lightweight-guide-smoke.mjs");
const smokeReadme = read("tools/smoke/README.md");

describe("trk354 案内の形（読み上げでも手順として分かる）", () => {
  test("リストで書く（<br> の羅列に戻さない）", () => {
    assert.match(mmd, /const list = document\.createElement\("ol"\)/);
    assert.match(mmd, /list\.className = "mmdGuideList"/);
    assert.match(mmd, /list\.id = "mmdGuideSteps"/);
    assert.match(mmd, /document\.createElement\("li"\)/);
    assert.ok(!/hint\.append\(document\.createElement\("br"\)\)/.test(mmd), "br で並べる古い形は残っていない");
    /* 見た目は .hint のまま（字も色も変えない） */
    assert.match(css, /#mmdPresetHint \.mmdGuideList\{[^}]*list-style:decimal/);
  });

  test("3D の部品が無い版では「この版では動きません」を先に言う", () => {
    assert.match(mmd, /mmdEngineMissing/);
    assert.match(mmd, /noEngine\s*\n?\s*\? \[tr\("mmdEngineMissing"\)/, "noEngine のとき先頭に置く");
    assert.match(mmd, /mmdGuideBetter/);
  });

  test("リンクに title と aria-describedby・別タブのまま", () => {
    assert.match(mmd, /a\.setAttribute\("aria-describedby", "mmdGuideSteps"\)/);
    assert.match(mmd, /a\.title = tr\("mmdGuideLinkTitle"\)/);
    assert.match(mmd, /mmdGuideLinkTitle:"外部サイト（別のタブで開きます）"/);
  });

  test("言語を替えたら作り直す（前のリストを持ち越さない）", () => {
    assert.match(mmd, /hint\.removeAttribute\("data-i18n"\)/, "自分で書くときは data-i18n を外す");
    assert.match(mmd, /row\.__trkGuideIds/, "前回の見張りを外す");
  });
});

describe("trk354 軽量版のデータが「動かない」と言う", () => {
  test("pack の道具が preset.json に engine:false を入れる", () => {
    assert.match(packer, /files: \[\], engine: false, guide:/);
    assert.match(packer, /データに言わせる/);
  });

  test("画面はその印を読む（推測しない）", () => {
    assert.match(mmd, /guides\.some\(g => g\.man && g\.man\.engine === false\)/);
    assert.match(mmd, /document\.documentElement\.dataset\.trkNoEngine/);
  });
});

describe("trk355 理由を書いた案内を、段で隠さない（trk354 の CSS 上書きを撤回）", () => {
  /* trk354 は CSS 1 本で段の規則を上書きしたが、**いちばん簡素な段でも 3D の設定が全部出た**（実測）。
     trk355 で、隠す・出すの判断は**段**に返した（表示の上書きは置かない）。 */
  const level = read("js/settings-level.js");

  test("表示を CSS で上書きしない（段で解決する）", () => {
    assert.ok(!/data-no-engine/.test(css.slice(css.indexOf("#mmdPanel") - 400, css.indexOf("#mmdPanel") + 400)) ||
      !/details#mmdPanel\[data-no-engine/.test(css), "CSS で表示を上書きする規則は置かない");
    assert.match(css, /details\.subPanel\[data-level-hidden\]/, "入れ子の欄も見出しごと隠せる");
  });

  test("軽量版だけ、🩷 MMD の段をスタンダード（2）に下げる", () => {
    assert.match(level, /function applyNoEngine\(\)/);
    assert.match(level, /dataset\.trkNoEngine === "1"/);
    assert.match(level, /r\.panel !== "mmdPanel"/);
    /* 開くたびに走る paint() から呼ぶ（build() は読み込み時の 1 回だけで、印がまだ無い） */
    assert.match(level, /applyNoEngine\(\);\s*\n\s*\/\* 行が全部隠れるパネルは/);
  });

  test("入れ子の details も 1 つのパネルとして数える（名は見出しの data-i18n で引く）", () => {
    assert.match(level, /querySelectorAll\("details\.panel, details\.subPanel"\)/);
    assert.match(level, /mmdTitle: 3, mmdPanel: 3/);
    assert.match(level, /if \(panel\.id && PANEL_TIER\[panel\.id\]\) return panel\.id;/,
      "id があっても PANEL_TIER に無ければ、見出しの名で引き直す");
  });
});

describe("trk354 ブラウザでの見張り", () => {
  test("スモークは 6 つを見て、軽量版と全部入りを分けて確かめる", () => {
    assert.match(smoke, /listTag === "OL"/);
    assert.match(smoke, /この版には3Dの部品/);
    assert.match(smoke, /mmdGuideSteps/);
    assert.match(smoke, /全部入りでは、この案内は出ない/);
    assert.match(smokeReadme, /## 29\./);
  });

  test("runner から流せる（ソースと配布 ZIP を別々に受け取る）", () => {
    assert.match(smoke, /process\.env\.SMOKE_DIST_BASE/);
    assert.match(smoke, /process\.env\.SMOKE_BASE \|\| "http:\/\/127\.0\.0\.1:8770"/);
    /* 展開先が無い回で落ちない（runner の他の 21 本を巻き添えにしない） */
    assert.match(smoke, /スキップ|SKIP/);
    assert.match(smokeReadme, /SMOKE_SKIP_MISSING=1/);
    /* runner 側にも「この本は配布 ZIP と VARIANT_DATE が要る」と登録する */
    const runner = fs.readFileSync("tools/smoke/run-all.mjs", "utf8");
    const block = runner.slice(runner.indexOf('"lightweight-guide-smoke.mjs":'));
    assert.ok(block.length > 0, "runner に登録がある");
    const body = block.slice(0, block.indexOf("base:"));
    assert.ok(body.includes('"VARIANT_DATE"'), "VARIANT_DATE が要ると書いてある");
    assert.match(block, /^"lightweight-guide-smoke\.mjs":[\s\S]{0,600}?base: "SMOKE_DIST_BASE"/, "配布 ZIP は SMOKE_DIST_BASE から");
    assert.match(smoke, /V !== "dist"/, "ソースの木では案内が出ないのが正しい（飛ばす）");
  });

  test("スモークは段の付き合い方も見る（軽量版で出る・全部入りでは今までどおり）", () => {
    assert.match(smoke, /⑦ 軽量版：スタンダードで出て、いちばん簡素な段では隠れる/);
    assert.match(smoke, /⑦ 全部入り：段は今までどおり/);
    assert.match(smokeReadme, /8 OK/);
  });

  test("スモークは「閉じた details には焦点を当てられない」を踏まえている", () => {
    assert.match(smoke, /panel\.open = true|el\.tagName === "DETAILS"\) el\.open = true/);
    assert.match(smoke, /link\.focus\(\)/);
  });
});
