/* 📱 trk352：実機の記入式 1 枚が、いまの版と噛み合っているかの見張り。
 *
 * この 1 枚は「人が端末で試して書き込む」ための物なので、コードは変わりません。
 * 代わりに **中身が古いままにならない** ことを見ます（版・cache・元の版・必須の 8 件）。
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const doc = read("docs/DEVICE-CHECK-TRK352-2026-12-01.md");
const sw = read("sw.js");
const handoff = read("docs/HANDOFF.md");

/** 表の行を数える（`| 1 | … |` の形） */
const rowsOf = text => [...text.matchAll(/^\| (\d+) \| .*\|$/gm)].map(m => Number(m[1]));

describe("trk352 実機の 1 枚", () => {
  /* ⚠ この 1 枚は trk352 時点の**配付物**。版が進んでも中身（試す項目）は変わらないので、
     「いまの版」と一致することは求めない（求めると毎回赤くなる）。代わりに **古びていないこと** だけ見る：
     版が trk352 以降で、cache の形が正しい。 */
  test("版と cache の形が正しい（古びていない）", () => {
    const build = (read("index.html").match(/name="trk-build" content="([^"]+)"/) || [])[1];
    const cache = (sw.match(/const CACHE = "([^"]+)"/) || [])[1];
    assert.match(doc, /trk-build=trk\d{3}/, "trk-build の形が書いてある");
    assert.match(doc, /trk-v\d{4}\.\d{2}\.\d{2}-trk\d{3}/, "cache 名の形が書いてある");
    assert.ok(Number(build.replace(/\D/g, "")) >= 352, `版が trk352 以降（いま ${build}）`);
    assert.match(cache, /^trk-v\d{4}\.\d{2}\.\d{2}-trk\d+$/, "sw.js の cache も同じ形");
    assert.match(doc, /# 実機の記入式 1 枚 — trk330〜trk35\d/);
  });

  test("必須は 8 件・できたらは 10 件で、番号が重ならない", () => {
    const must = doc.slice(doc.indexOf("## 2. 必須"), doc.indexOf("## 3. "));
    const rest = doc.slice(doc.indexOf("## 3. "), doc.indexOf("## 4. "));
    assert.deepEqual(rowsOf(must), [1, 2, 3, 4, 5, 6, 7, 8], "必須は 1〜8");
    assert.deepEqual(rowsOf(rest), [9, 10, 11, 12, 13, 14, 15, 16, 17, 18], "できたらは 9〜18");
  });

  test("必須の行に、元になった版が書いてある（あとから経緯をたどれる）", () => {
    const must = doc.slice(doc.indexOf("## 2. 必須"), doc.indexOf("## 3. "));
    for (const v of ["trk332", "trk342", "trk350", "trk340・341", "trk334", "trk349"]) {
      assert.ok(must.includes(v), `${v} が必須の中にある`);
    }
  });

  test("4 つの列（日付・端末・結果）がどの表にもある", () => {
    for (const head of doc.match(/^\| # \| .*\|$/gm)) {
      assert.match(head, /日付/); assert.match(head, /端末/); assert.match(head, /結果/);
    }
    assert.ok((doc.match(/\| 日付 \| 端末 \| 結果 \|/g) || []).length >= 3, "表は 3 つ以上");
  });

  test("「確認済みと書かない」約束が残っている（HANDOFF §4 の決まり）", () => {
    assert.match(doc, /確認した」とは書きません/);
    assert.match(doc, /HANDOFF §4/);
    assert.match(handoff, /実機で確かめていないことを「確認済み」と書かない/);
  });

  test("HANDOFF §4 から、この 1 枚へたどれる", () => {
    assert.ok(handoff.includes("DEVICE-CHECK-TRK352-2026-12-01.md"), "§4 にリンクがある");
  });
});
