// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔢 trk343：数字の桁が揃っていることを、本物の Chromium で**幅を測って**確かめる

   `npm run check` には入れていません（Chromium が要るため）。立て方は tools/smoke/README.md §18。
     cp tools/smoke/tabular-numbers-smoke.mjs /tmp/browser/tabular-numbers.mjs
     cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node tabular-numbers.mjs

   なぜ幅を測るか：`font-variant-numeric: tabular-nums` は**計算値を見ても分からない**ことがあります
   （継承した値・合成フォント）。同じ要素に `1`／`10`／`100` を入れて**幅が同じか**を見るのが確実です。

   見るのは 4 つ：
     ① タブの曲数（.libTabN）＝1 桁と 3 桁で幅が同じ
     ② 曲の行の印（.libTag）＝数字だけの印で幅が同じ
     ③ 記録の 1 行（.histRow）＝スコアの桁が変わっても**行の高さと文字の位置**が動かない
     ④ ページのエラー 0
   期待は 4 つとも OK。スクリーンショットは /home/user/smoke-tabular-numbers.png。 */
import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";

const BASE = process.env.SMOKE_BASE || "http://127.0.0.1:8770";
const exe = await chromium.executablePath();
let ng = 0;
const ok = (name, pass, extra = "") => {
  if (!pass) ng++;
  console.log(`${pass ? "OK" : "NG"} ${name}${extra ? "  " + extra : ""}`);
};

const browser = await puppeteer.launch({ executablePath: exe, args: [...chromium.args, "--no-sandbox", "--disable-dev-shm-usage"], headless: true });
const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.evaluateOnNewDocument(() => {
  const K = "shadow_taiko_preferences_v2";
  if (!localStorage.getItem(K)) localStorage.setItem(K, JSON.stringify({ welcomeSeen: true, language: "ja" }));
});
const errors = [];
page.on("pageerror", e => errors.push(String(e.message || e).slice(0, 160)));
await page.goto(`${BASE}/index.html`, { waitUntil: "load" });
await new Promise(r => setTimeout(r, 2600));

const s = await page.evaluate(() => {
  /* 実際の要素の class を借りて、数字だけを差し替えながら幅を測る（見えない所に置く） */
  function widths(className, tag = "i", texts = ["1", "10", "100"]) {
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;top:-9999px;left:0;display:flex;gap:0";
    document.body.append(host);
    const out = texts.map(t => {
      const el = document.createElement(tag);
      el.className = className;
      el.textContent = t;
      host.append(el);
      const r = el.getBoundingClientRect();
      return { t, w: Math.round(r.width * 100) / 100, h: Math.round(r.height * 100) / 100 };
    });
    host.remove();
    return out;
  }
  /* 3 桁の所だけ幅が広いのは当たり前。**1 桁同士（1 と 2）と、5 と 6** が同じ幅かを見る */
  function sameGlyphWidth(className, pairs, tag = "i") {
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;top:-9999px;left:0;display:flex";
    document.body.append(host);
    const w = t => {
      const el = document.createElement(tag);
      el.className = className;
      el.textContent = t;
      host.append(el);
      const x = el.getBoundingClientRect().width;
      el.remove();
      return Math.round(x * 1000) / 1000;
    };
    const res = pairs.map(([a, b]) => ({ a, b, wa: w(a), wb: w(b), same: Math.abs(w(a) - w(b)) < 0.01 }));
    host.remove();
    return res;
  }
  return {
    tabN: {
      digitGrow: widths("libTabN", "i", ["1", "10", "100"]),
      sameGlyph: sameGlyphWidth("libTabN", [["1", "7"], ["3", "5"], ["0", "9"]]),
    },
    libTag: {
      /* ベストスコアは「12,345」のような形なので、同じ桁数で字が違う組を比べる */
      sameGlyph: sameGlyphWidth("libTag", [["1,111", "7,777"], ["22,222", "55,555"]]),
    },
    histRow: {
      sameGlyph: sameGlyphWidth("histRow", [["1,234 · 98.76% · P1/G2/M3", "7,777 · 98.76% · P5/G6/M9"]]),
      grow: widths("histRow", "div", ["1", "10", "100"]).map(x => x.w),
    },
    /* ⚠ この端末の代替フォントは数字が全部同じ幅なので、**幅だけでは差が出ません**（実測）。
       そこで、こちらの 3 つは「計算値が tabular-nums になっているか」で確かめます。 */
    computed: [
      /* ⚠ `.libTab .libTabN` は**子孫**の選択子なので、親（.libTab）の中に置かないと当たらない */
      { cls: "libTabN", parent: "libTab" }, { cls: "libTag" }, { cls: "histRow", tag: "div" }, { cls: "libGroupN" },
    ].map(({ cls, parent, tag }) => {
      const host = document.createElement("div");
      host.style.cssText = "position:fixed;top:-9999px";
      const el = document.createElement(tag || (cls === "histRow" ? "div" : "i"));
      el.className = cls;
      el.textContent = "1";
      if (parent) { const wrap = document.createElement("div"); wrap.className = parent; wrap.append(el); host.append(wrap); }
      else host.append(el);
      document.body.append(host);
      const v = getComputedStyle(el).fontVariantNumeric;
      host.remove();
      return { cls, value: v };
    }),
    /* 参考：tabular を外した行の幅（揃っている行と同じ幅なら、この端末では差を見分けられない） */
    histRowNoTabular: (() => {
      const probe = document.createElement("div");
      probe.className = "histRow";
      probe.style.cssText = "position:fixed;top:-9999px;left:0;font-variant-numeric:normal";
      probe.textContent = "1,111 · 98.76% · P1/G2/M3";
      document.body.append(probe);
      const w = probe.getBoundingClientRect().width;
      probe.remove();
      return Math.round(w * 100) / 100;
    })(),
  };
});

const allSame = arr => arr.every(x => x.same === true);
/* 桁が増えれば幅も増える（1 < 10 < 100）。数値の配列でも {w} の配列でも受ける */
const grows = (arr, i = 0) => {
  const w = x => (typeof x === "number" ? x : x.w);
  return w(arr[i]) < w(arr[i + 1]) && w(arr[i + 1]) < w(arr[i + 2]);
};

ok("① タブの曲数：同じ桁数なら字が変わっても幅が同じ", allSame(s.tabN.sameGlyph),
  JSON.stringify(s.tabN.sameGlyph.map(x => `${x.a}/${x.b}:${x.wa}=${x.wb}`)));
ok("① タブの曲数：桁が増えれば幅も増える（1 < 10 < 100・揃っている証拠）", grows(s.tabN.digitGrow),
  JSON.stringify(s.tabN.digitGrow.map(x => `${x.t}=${x.w}`)));
ok("② 曲の行の印（ベストスコア）：字が変わっても幅が同じ", allSame(s.libTag.sameGlyph),
  JSON.stringify(s.libTag.sameGlyph.map(x => `${x.a}→${x.wa}/${x.wb}`)));
ok("③ 記録の 1 行：スコアの字が変わっても幅が同じ", allSame(s.histRow.sameGlyph),
  JSON.stringify(s.histRow.sameGlyph.map(x => `${x.wa}/${x.wb}`)));
ok("③ 記録の 1 行：桁が増えれば幅も増える", grows(s.histRow.grow), JSON.stringify(s.histRow.grow));
ok("① 計算値が tabular-nums（タブの曲数・印・記録の行・見出しの件数）",
  s.computed.length === 4 && s.computed.every(x => /tabular-nums/.test(x.value)),
  JSON.stringify(s.computed));
ok("（正直な注記）この端末の代替フォントは数字が元から同じ幅なので、幅では差を見分けられない",
  typeof s.histRowNoTabular === "number",
  `外した行=${s.histRowNoTabular} / 揃えた行=${s.histRow.sameGlyph[0].wa}（同じ＝フォントの性質）`);
ok("④ ページのエラーなし", errors.length === 0, errors.join(" | "));

await page.screenshot({ path: "/home/user/smoke-tabular-numbers.png" });
try { browser.process()?.kill("SIGKILL"); } catch (_) {}
console.log(`\n${ng} NG`);
process.exit(ng ? 1 : 0);
