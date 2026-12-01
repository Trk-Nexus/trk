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

describe("trk354 理由を書いた案内を、段で隠さない", () => {
  test("欄に印を付け、CSS が段の規則を上書きする（!important は使わない）", () => {
    assert.match(mmd, /pnl\.dataset\.noEngine = "1"/);
    assert.match(css, /#settingsScreen details#mmdPanel\[data-no-engine="1"\]\{display:block\}/);
    assert.ok(!/!important/.test(css.slice(css.indexOf("data-no-engine"), css.indexOf("data-no-engine") + 200)), "!important は使わない");
  });

  test("全部入り（3D あり）では印が付かない＝段は今までどおり", () => {
    /* 印は noEngineHere のときだけ。コードの形で守る（ブラウザ実測はスモークが持つ） */
    assert.match(mmd, /if \(noEngineHere\) pnl\.dataset\.noEngine = "1"; else delete pnl\.dataset\.noEngine/);
  });

  test("4 言語そろっている（日本語・英語・中国語・韓国語）", () => {
    for (const key of ["mmdEngineMissing", "mmdGuideBetter", "mmdGuideLinkTitle"]) {
      const n = (mmd.match(new RegExp(`\\b${key}:`, "g")) || []).length;
      assert.equal(n, 4, `${key} は 4 言語（いま ${n}）`);
    }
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

  test("スモークは「閉じた details には焦点を当てられない」を踏まえている", () => {
    assert.match(smoke, /panel\.open = true|el\.tagName === "DETAILS"\) el\.open = true/);
    assert.match(smoke, /link\.focus\(\)/);
  });
});
