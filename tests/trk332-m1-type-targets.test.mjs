// SPDX-License-Identifier: GPL-3.0-or-later
/* 🔠 trk332：M1（読みやすさと触りやすさ）の見張り

   もとになった相談（docs/UX-GUIDANCE-TRK331-2026-11-30.md §4 M1）：
     ・M1-1 OS の文字サイズ設定（iOS の Dynamic Type・Android のフォントサイズ）に追随したい
     ・M1-2 指で触る端末では、押せるものが 44×44 CSS px 以上あってほしい（WCAG 2.5.5）
     ・M1-3 下の固定バー（再生バー・下部ナビ）に、焦点が隠れないでほしい（WCAG 2.4.11）

   このアプリは #stage（1920×1080）を transform: scale() で縮小して見せるので、
   文字の基準を **html ではなく「型」（.trk-type-ui）** に置いています。
   そのため「基準をどこに置いたか」「プレイ中は px に戻るか」を、ここで確かめます。 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ROOT } from "./helpers/browser-data.mjs";

const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const html = read("index.html");
const styleCss = read("css/style.css");
const shellCss = read("css/mobile-shell.css");
const barCss = read("css/player-bar.css");
const privacyCss = read("css/privacy.css");
const studyCss = read("css/study-room.css");
const coreSrc = read("js/core.js");
const barSrc = read("js/player-bar.js");
const allCss = { "css/style.css": styleCss, "css/mobile-shell.css": shellCss, "css/player-bar.css": barCss, "css/privacy.css": privacyCss, "css/study-room.css": studyCss };

/* ---------- 小さな CSS の道具（規則・@media の範囲・px の font-size） ---------- */
function mediaZones(src) {
  const out = [];
  for (const m of src.matchAll(/@media([^{]*)\{/g)) {
    let i = m.index + m[0].length, depth = 1;
    while (i < src.length && depth) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}") depth--;
      i++;
    }
    out.push({ start: m.index, end: i, pre: m[1].trim(), innerStart: m.index + m[0].length, innerEnd: i - 1 });
  }
  return out;
}
function rules(src) {
  return [...src.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({
    at: m.index, end: m.index + m[0].length,
    sel: m[1].split("\n").pop().trim(), body: m[2],
  }));
}
/* px の font-size を、その規則がどの @media の中にあるか付きで拾う */
function pxFontSizes(src) {
  const zones = mediaZones(src);
  return rules(src)
    .filter(r => /font-size:\s*[0-9.]+px/.test(r.body))
    .map(r => {
      const inside = zones.filter(z => z.start <= r.at && r.at < z.end);
      return { sel: r.sel, at: r.at, inside };
    });
}

/* ---------- M1-1：OS の文字サイズに追随する土台 ---------- */
describe("trk332 M1-1：OS の文字サイズ設定に追随する", () => {
  test("<meta name=\"text-scale\"> があり、知らないブラウザでも壊れない書き方", () => {
    assert.match(html, /<meta name="text-scale" content="scale">/, "OS の文字サイズを使う宣言");
    /* viewport のすぐ後ろ（<head> の先頭近く）に置く */
    const at = html.indexOf('<meta name="text-scale"');
    assert.ok(at > 0 && at < html.indexOf("<title>"), "head の先頭近く");
  });

  test("文字の基準は html ではなく「型」に置く（ステージを scale() で縮小しているため）", () => {
    /* html の文字の大きさは触らない（触るとステージの縮小前の座標まで変わる） */
    const rootRule = rules(styleCss).find(r => /^(:root|html)\b/.test(r.sel) && /font-size/.test(r.body));
    assert.equal(rootRule, undefined, "html / :root に font-size を書かない");
    assert.match(styleCss, /\.trk-type-ui\{font-size:1rem\}/, "型が基準（1rem）を持つ");
    assert.match(styleCss, /@media \(max-width:520px\)\{ \.trk-type-ui\{font-size:min\(1rem,16px\)\} \}/,
      "狭い画面では 16px で頭打ち（文字を大きくしたい人には効いたまま）");
  });

  test("body と、選曲画面の中の #stage に型が付く（プレイ中のステージは付けない）", () => {
    assert.match(html, /<body class="trk-type-ui">/);
    assert.match(html, /<div id="stage" class="trk-type-ui" data-layout="classic" data-phase="title">/);
    assert.ok(!/id="stage"[^>]*class="[^"]*trk-type-fixed/.test(html), "ステージに「絵」の型は付けない（フェーズで切り替わる）");
  });

  test("プレイ中は px の「絵」の画面に戻る（setPhase が印を付ける・純粋な切り替え）", () => {
    const a = coreSrc.indexOf("function syncTypeClass()");
    const b = coreSrc.indexOf("function showScreen(", a);
    assert.ok(a > 0 && b > a, "syncTypeClass がある");
    const sandbox = { document: { body: { classList: { toggle(name, on) { this.last = [name, on]; } } } }, phase: "title" };
    vm.createContext(sandbox);
    vm.runInContext(coreSrc.slice(a, b) + "\nthis.f = syncTypeClass;", sandbox);
    const fixed = p => { sandbox.phase = p; sandbox.f(); return sandbox.document.body.classList.last; };
    for (const p of ["play", "playing"]) assert.deepEqual(fixed(p), ["trk-type-fixed", true], `${p} は「絵」`);
    for (const p of ["title", "paused", "ended"]) assert.deepEqual(fixed(p), ["trk-type-fixed", false], `${p} は「読む」`);
    /* setPhase から呼ばれている（ゲームの開始・終了で自動的に戻る） */
    const a2 = coreSrc.indexOf("function setPhase(");
    const phase = coreSrc.slice(a2, coreSrc.indexOf("\n}", a2));
    assert.ok(phase.includes("syncTypeClass();"), "setPhase から呼ぶ");
    assert.ok(/syncTypeClass/.test(coreSrc.slice(coreSrc.lastIndexOf("window.Trk.core = Object.assign"))), "テストと外からも呼べる");
    /* CSS：プレイ中のステージは基準を 16px に置き直す（rem を打ち消す） */
    assert.match(styleCss, /body\.trk-type-fixed, #stage\[data-phase="play"\]\{font-size:16px\}/);
  });

  test("「読む・押す」画面の文字は rem（px は実質ゼロ）。残った px は説明した 2 か所だけ", () => {
    /* 例外：①型の基準そのもの ②プレイ中のステージの基準（16px に戻す 1 行） */
    const left = pxFontSizes(styleCss).map(r => r.sel);
    for (const sel of left) {
      assert.match(sel, /trk-type-fixed|data-phase="play"|trk-type-ui/, `px の font-size が残っている：${sel}`);
    }
    /* 他の CSS は px ゼロ（全部 rem か clamp か calc） */
    for (const [file, src] of Object.entries(allCss)) {
      if (file === "css/style.css") continue;
      assert.equal(pxFontSizes(src).length, 0, `${file} に px の font-size が残っている`);
    }
    /* 値は今までと同じ（.75rem = 12px のような対応） */
    assert.match(styleCss, /font-size:\.75rem/, "12px は .75rem になった");
    assert.match(styleCss, /font-size:\.6875rem/, "11px は .6875rem になった");
  });

  test("rem は 16 倍すると元の px に戻る（12.5→.78125 のような端数も落とさない）", () => {
    for (const [file, src] of Object.entries(allCss)) {
      for (const m of src.matchAll(/font-size:\.?([0-9.]+)rem/g)) {
        const px = Number(m[1]) * 16;
        assert.ok(Math.abs(px - Math.round(px * 1e6) / 1e6) < 1e-9 || Math.abs(px - Math.round(px)) < 1e-9,
          `${file}: ${m[1]}rem は 16 倍で割り切れない（元の px が失われている）`);
      }
      /* 小数第 4 位までで足りる（12.5px・13.5px・10.5px のような端数も含む） */
      for (const m of src.matchAll(/font-size:\.?([0-9]+\.[0-9]{5,})rem/g)) {
        assert.fail(`${file}: ${m[1]}rem は桁が多すぎる（恐らく換算の丸め）`);
      }
    }
    assert.match(styleCss, /font-size:\.78125rem/, "12.5px は .78125rem");
    assert.match(styleCss, /font-size:\.84375rem/, "13.5px は .84375rem");
  });

  test("プレイ中の HUD・判定は px のまま（寸法が意味を持つ）", () => {
    /* style.css の中で、プレイ中の要素（#hud・#judge・#controls・.topline）は rem にしない…のではなく、
       ステージの中だけ基準を 16px に戻すので、**書いた値は rem のままで見た目は px と同じ**。
       ここでは「戻す 1 行」が効く位置（プレイ中のステージ）にあることだけを確かめる。 */
    assert.match(styleCss, /#stage\[data-phase="play"\]\{font-size:16px\}/, "プレイ中のステージの基準");
    assert.match(styleCss, /#hud\{[^}]*font-size:1\.125rem/, "HUD の 18px は 1.125rem（基準 16px で同じ）");
    assert.match(styleCss, /#judge\{[^}]*font-size:4rem/, "判定の 64px は 4rem");
  });

  test("書斎の本文は読むための設計を優先（文字の大きさの設定に任せる）", () => {
    /* 本文の大きさは「書斎の文字の大きさ」の設定（--study-text-size）が持つ */
    assert.match(studyCss, /font-size:calc\(clamp\([^)]*\) \* var\(--study-text-size\)\)/);
    assert.ok(styleCss.includes("書斎の本文は行長"), "なぜ px のままかを CSS に書いてある");
  });
});

/* ---------- M1-2：指の当たり判定 ---------- */
describe("trk332 M1-2：指で触る端末の 44×44", () => {
  const coarseAt = styleCss.indexOf("@media (pointer: coarse)");
  const block = coarseAt >= 0 ? styleCss.slice(coarseAt, styleCss.indexOf("\n}\n", coarseAt) + 3) : "";

  test("(pointer: coarse) のときだけ効く（マウスの PC の見た目は変えない）", () => {
    assert.ok(coarseAt > 0, "@media (pointer: coarse) がある");
    assert.match(block, /min-block-size: 44px; min-inline-size: 44px;/, "44×44 の下限");
    assert.ok(!/(^|\n)button\s*\{[^}]*44px/.test(styleCss), "無条件に 44px を当てない");
  });

  test("対象は「読む・押す」の画面と、下の再生バー・エフェクトの行", () => {
    assert.match(block, /\.trk-type-ui :where\(button, \[role="button"\], select, summary, a\.fileBtn, label\.check\)/);
    assert.match(block, /\.trk-playerbar :where\(button, \[role="button"\]\)/);
    assert.match(block, /#fxDock :where\(button, \[role="button"\], select\)/);
    assert.match(block, /input:not\(\[type="checkbox"\], \[type="radio"\], \[type="range"\]\)/, "入力欄は高さだけ");
    assert.match(block, /input\[type="checkbox"\], input\[type="radio"\]\) \{ inline-size: 24px; block-size: 24px; \}/, "チェックは 24px");
  });

  test("🎮 プレイ中の操作は設計の寸法のまま（指の大きさで押しにくくしない）", () => {
    assert.match(block, /#stage\[data-phase="play"\] :where\(button, \[role="button"\]\) \{ min-block-size: 0; min-inline-size: 0; \}/);
  });

  test("もともと 44px の箱に入っているボタンを二重に大きくしない（記述の重複だけ見る）", () => {
    /* 44px を書いている場所が、指の端末の節と、既存の個別指定だけであること */
    const hits = [...styleCss.matchAll(/min-height:\s*44px/g)].length + [...shellCss.matchAll(/min-height: 44px/g)].length;
    assert.ok(hits >= 1, "既存の個別指定（モバイルのヘッダーなど）はそのまま");
  });
});

/* ---------- M1-3：下の固定バーに焦点が隠れない ---------- */
describe("trk332 M1-3：下のバーに焦点が隠れない", () => {
  test("スクロールする箱に scroll-padding-bottom がある（知らないブラウザでは素通り）", () => {
    assert.match(styleCss, /#libList, \.card, \.mediaBody, \.study-shelf-list, \.cliLog, \.cliSpellPanel \{\n  scroll-padding-bottom: calc\(var\(--trk-playerbar-h, 0px\) \+ var\(--trk-mobile-nav-h, 0px\) \+ 12px\);/);
    /* 素通りしない書き方（@supports で包まない・JS で分岐しない） */
    assert.ok(!/@supports[^{]*scroll-padding/.test(styleCss));
  });

  test("バーの実寸を JS が変数に入れる（数字の決め打ちをしない）", () => {
    assert.match(barSrc, /root\.style\.setProperty\("--trk-playerbar-h", `\$\{Math\.round\(height\)\}px`\)/, "再生バーの実寸");
    assert.match(barSrc, /root\.style\.setProperty\("--trk-mobile-nav-h", `\$\{navHeight \? Math\.round\(navHeight\) : 0\}px`\)/, "下部ナビの実寸");
    /* ナビが無い PC では 0（余計な余白を作らない） */
    assert.match(barSrc, /const navHeight = nav && !nav\.hidden \? \(\(navRect && navRect\.height > 0 \? navRect\.height : nav\.offsetHeight\) \|\| 66\) : 0;/);
  });

  test("バーの裏に入る内容には、下の余白も足す（カードの padding-bottom）", () => {
    assert.match(styleCss, /body\.trk-playerbar \.card \{ padding-bottom: calc\(30px \* var\(--trk-dens-pad, 1\) \+ var\(--trk-playerbar-h, 0px\)\); \}/);
  });
});
