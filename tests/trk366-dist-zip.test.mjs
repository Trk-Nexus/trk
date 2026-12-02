/* 📦 trk366：配布 ZIP を `-2026-12-02a` に作り直した回の見張り。
 *
 * 数字（ファイル数・大きさ・sha256）は ZIP を **作るたびに変わる**ので固定しません。
 * ここで見るのは、**作り直した回に必ずそろう物**と、**次に作るときに迷わない手順**です：
 *   ① 版の印（`sw.js` の CACHE と `index.html` の trk-build）がそろっていて trk366 以降
 *   ② §1.5 が同じ cache 名を名乗る（trk256 の約束）
 *   ③ §7 の先頭に trk366 の節があり、「何を作り・どう確かめたか」と「実機は未確認」が書いてある
 *   ④ smoke の手順（README §26・§29）の例が、いまの ZIP 名・版に追いついている
 *   ⑤ §7 の棚卸しで移した trk270〜trk275 が、アーカイブに在る（二重に持たない）
 *   ⑥ 配布 ZIP は Git に入れない（`dist/` は `.gitignore`。控えは `SHA256SUMS-*.txt`）
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const sw = read("sw.js");
const html = read("index.html");
const handoff = read("docs/HANDOFF.md");
const archive = read("docs/HANDOFF-ARCHIVE.md");
const smokeReadme = read("tools/smoke/README.md");
const runner = read("tools/smoke/run-all.mjs");
const distSmoke = read("tools/smoke/dist-smoke.mjs");
const guideSmoke = read("tools/smoke/lightweight-guide-smoke.mjs");

const build = (html.match(/<meta name="trk-build" content="(trk\d+)">/) || [])[1];
const cacheVersion = (sw.match(/const CACHE = "trk-v[\d.]+-(trk\d+)"/) || [])[1];

/** §1.5 の中だけ */
function section15(text) {
  const from = text.indexOf("## 1.5 ");
  const to = text.indexOf("\n## 2. ", from);
  return text.slice(from, to);
}
/** §7 の中だけ */
function section7(text) {
  const at = text.indexOf("## 7. 最近の変更");
  const rest = text.slice(at);
  const end = rest.search(/\n## \d/);
  return end < 0 ? rest : rest.slice(0, end);
}

describe("trk366 版の印", () => {
  test("trk-build と CACHE がそろっている（trk366 以降）", () => {
    assert.equal(build, cacheVersion, "trk-build と CACHE の版が同じ");
    assert.ok(Number(build.slice(3)) >= 366, `版は trk366 以降（いま ${build}）`);
  });

  test("§1.5 が同じ cache 名を名乗る", () => {
    const cache = (sw.match(/const CACHE = "([^"]+)"/) || [])[1];
    assert.ok(section15(handoff).includes(cache), `§1.5 に ${cache} がある`);
  });
});

describe("trk366 配布 ZIP の記録", () => {
  const sec7 = section7(handoff);
  const at = sec7.indexOf("trk366：");
  const next = sec7.indexOf("\n- **", at + 1);
  const entry = sec7.slice(at, next < 0 ? undefined : next);

  test("§7 の先頭に trk366 の節がある（新しい順）", () => {
    assert.ok(at >= 0, "trk366 の節がある");
    assert.ok(at < sec7.indexOf("trk365："), "trk365 より前（＝先頭側）");
  });

  test("作った物と、確かめた結果が書いてある", () => {
    assert.match(entry, /trk-standalone-full-2026-12-02a\.zip/, "全部入りの名前");
    assert.match(entry, /trk-standalone-slim-2026-12-02a\.zip/, "軽量の名前");
    assert.match(entry, /SHA256SUMS-2026-12-02a\.txt/, "控えの名前");
    assert.match(entry, /fd28dcb2…d559bae/, "全部入りの sha256（先頭と末尾）");
    assert.match(entry, /2 回作っています/, "作り直した理由と、どちらの値かを書く");
    assert.match(entry, /14 OK \/ 0 NG/, "dist-smoke の結果");
    assert.match(entry, /8 OK \/ 0 NG/, "lightweight-guide の結果");
    assert.match(entry, /22 本 OK \/ 0 NG \/ 0 skip/, "run-all の結果");
  });

  test("skip されていた 2 本が実際に走ったことと、実機は未確認であることが書いてある", () => {
    assert.match(entry, /skip だった 2 本/, "skip が解けたことを書く");
    assert.match(entry, /実機（iPhone／Android）は未確認/, "確かめていないことを「確認済み」と書かない");
  });

  test("「前の版のまま」ではなく、中身の印を展開して見たと書いてある", () => {
    assert.match(entry, /trk-build=trk366/, "ZIP の中の印");
    assert.match(entry, /attributeFilter/, "trk365 の変更が入っていること（先読みの絞り込み）");
  });
});

describe("trk366 smoke の手順がいまの ZIP を指す", () => {
  test("README §26・§29 の例が 2026-12-02a と trk366", () => {
    assert.match(smokeReadme, /## 26\. 配布物/);
    assert.match(smokeReadme, /--name=trk-standalone-full-2026-12-02a/);
    assert.match(smokeReadme, /--name=trk-standalone-slim-2026-12-02a/);
    assert.match(smokeReadme, /VARIANT_DATE=2026-12-02a/);
    assert.match(smokeReadme, /BUILD=trk366/);
  });

  test("道具の既定値と hint も同じ名前（次に作る人が古い名前で流さない）", () => {
    assert.match(distSmoke, /const DATE = process\.env\.VARIANT_DATE \|\| "2026-12-02a"/);
    assert.match(guideSmoke, /const DATE = process\.env\.VARIANT_DATE \|\| "2026-12-02a"/);
    assert.match(runner, /--name=…-2026-12-02a/);
  });
});

describe("trk366 HANDOFF の棚卸し", () => {
  test("本体は 1900 行未満・§7 に移した版は残っていない", () => {
    const lines = handoff.split("\n").length;
    assert.ok(lines < 1900, `docs/HANDOFF.md は 1900 行未満（いま ${lines} 行）`);
    const nums = [...section7(handoff).matchAll(/^- \*\*.+?trk(\d+)：/gm)].map(m => Number(m[1]));
    assert.deepEqual(nums.filter(n => n < 276), [], "trk276 より前の記録は本体に残さない");
    assert.ok(nums.includes(366), "いまの版が先頭側にある");
  });

  test("移した trk270〜trk275 はアーカイブに在る", () => {
    const moved = archive.slice(archive.indexOf("## §7 の続き 7（trk270〜trk275"));
    assert.ok(moved.length > 0, "「§7 の続き 7」の見出しがある");
    for (const v of ["trk270：", "trk271：", "trk274：", "trk275："]) {
      assert.ok(moved.includes(v), `${v} がアーカイブに在る`);
    }
    assert.ok(!section7(handoff).includes("**🧙 trk270："), "本体には残っていない");
  });

  test("§7 末尾の案内が、いまの切り口（trk276）を名乗る", () => {
    assert.match(section7(handoff), /trk276 以降はここに残します/);
    assert.match(section7(handoff), /「§7 の続き 7」（trk366）/);
  });
});

describe("trk366 配布 ZIP は Git に入れない", () => {
  test("dist/ は .gitignore に在り、控えは SHA256SUMS に置く", () => {
    assert.match(read(".gitignore"), /^dist\/$/m, "dist/ は追跡しない");
    assert.match(handoff, /ZIP は `dist\/` に置くだけ/, "置き場所の約束が書いてある");
  });
});
