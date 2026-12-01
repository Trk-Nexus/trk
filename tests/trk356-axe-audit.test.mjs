/* 🧪 trk356（M4）：axe-core を実ブラウザで当て直した回の見張り。
 *
 * 点検そのものは Chromium が要るので `npm run check` には入れない（`tools/axe-audit.mjs`・
 * `docs/QUALITY-CHECKS.md` §5）。ここは**静的に守れる約束**だけ:
 *   ① 見つけた 2 件の色の不具合が戻っていない（`--ui-accent-ink` の定義・押されている段の色）
 *   ② 道具と手順書がそろっている（`--allow=` で「直さないと決めたもの」を外せる）
 *   ③ 記録（QUALITY-CHECKS §2/§3）が、いまの状態と合っている
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = rel => fs.readFileSync(rel, "utf8");
const css = read("css/style.css");
const mobile = read("css/mobile-shell.css");
const quality = read("docs/QUALITY-CHECKS.md");
const tool = read("tools/axe-audit.mjs");

/* WCAG の比（2 色） */
const lum = hex => {
  const h = hex.replace("#", "");
  const ch = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe("trk356 見つけた色の不具合が戻っていない", () => {
  test("--ui-accent-ink が定義されている（未定義だと accent の上に accent が乗る）", () => {
    assert.match(css, /--ui-accent-ink:#[0-9a-f]{6}/i, ":root に定義がある");
    /* 未定義だと var(--ui-accent-ink, var(--ui-accent)) が accent に落ちて 1.08:1 になる */
    assert.ok(!/--ui-accent-ink:\s*var\(--ui-accent\)/.test(css), "accent 自身に戻さない");
  });

  test("暗い面での読みやすさ（10:1 以上）", () => {
    const ink = (css.match(/--ui-accent-ink:(#[0-9a-f]{6})/i) || [])[1];
    assert.ok(ratio(ink, "#07080d") >= 10, `背景 ${ratio(ink, "#07080d").toFixed(2)}:1`);
    assert.ok(ratio(ink, "#262b3b") >= 10, `ボタン hover ${ratio(ink, "#262b3b").toFixed(2)}:1`);
  });

  test("押されている段のボタンは、暗い文字で 4.5:1 以上", () => {
    const m = css.match(/\.setLevelBtns button\[aria-pressed="true"\]\{[^}]*color:(#[0-9a-f]{6})/i);
    assert.ok(m, "規則がある");
    const accent = (css.match(/--ui-accent:(#[0-9a-f]{6})/i) || [])[1];
    const r = ratio(m[1], accent);
    assert.ok(r >= 4.5, `accent の上で ${r.toFixed(2)}:1`);
    /* 白は 3.49:1 で足りない（実測） */
    assert.notEqual(m[1].toLowerCase(), "#ffffff");
  });

  test("下のナビの「いまいる所」に、読みにくい背景を重ねない", () => {
    const rule = (mobile.match(/\.trk-mobile-nav button\[aria-current="page"\]\s*\{[^}]*\}/) || [])[0];
    assert.ok(rule, "規則がある");
    assert.ok(!/background:\s*var\(--ui-button-hover\)/.test(rule), "背景を重ねない（実測 4.35:1 だった）");
  });
});

describe("trk356 道具と記録", () => {
  test("axe-audit は実ブラウザで・設定も開いて・許容を分けて見る", () => {
    assert.match(tool, /puppeteer-core/);
    assert.match(tool, /--allow=/);
    assert.match(tool, /openSettings\(\)/);
    assert.match(tool, /details\}\) d\.open = true|d\.open = true/);
    assert.match(tool, /resultTypes: \["violations"\]/);
    /* 依存ゼロ（npm run check には入れない） */
    assert.match(tool, /npm run check` には\*\*入れません\*\*/);
  });

  test("記録が今の状態と合っている", () => {
    assert.match(quality, /axe-core 4\.14/);
    assert.match(quality, /最終更新: 2026-12-01/);
    assert.match(quality, /tools\/axe-audit\.mjs/, "手順書から道具を指している");
    assert.match(quality, /--ui-accent-ink/, "直したことを書いてある");
    /* 「直さない」と決めた物は理由つきで残す（蒸し返さない） */
    assert.match(quality, /axe の `region`/, "region は同じ判断であることを書いてある");
    assert.match(quality, /landmark-one-main/, "main を足さない判断が残っている");
  });
});
