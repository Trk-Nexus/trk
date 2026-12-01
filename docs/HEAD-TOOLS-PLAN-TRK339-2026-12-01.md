# 🧰 見出しの道具箱（`headTools`）をツールバーにする — 設計と登録（trk339）

2026-12-01。trk338 の続き。ユーザーの指示：**「選曲画面の見出しの道具箱は、作って設定に登録する形からはじめる」**。
この文書は、**何を・どこに登録し・どう設定から入切するか**を決めるところまで。画面を差し替えるのは次の版。

## 1. いま何が並んでいるか（2026-12-01 実測）

`#selectScreen header.head .headTools` の中身（DOM の順）：

| 順 | 要素 | 出どころ | 備考 |
|---|---|---|---|
| 1 | `button#cornerAnt` | `js/fx-dock.js:411` `headTools.prepend()` | エフェクト（アンテナ）の入口。**JS が先頭に差し込む** |
| 2 | `button#openSettingsBtn` | `index.html` | ⚙ 設定 |
| 3 | `button#fullBtnTitle` | `index.html` | ⛶ 全画面 |
| 4 | `button#uiModeBtn` | `js/mobile-shell.js:508` `tools.append()` | 📱／🖥。**JS が末尾に足す** |

- 見た目：`css/style.css:216` `.headTools{display:flex;gap:12px;align-items:flex-end}`、`css/mobile-shell.css:30` で折り返し＋44px。
- 読み上げ：いまは **ただのボタンの並び**（`role` も `aria-label` のまとめも無い）。ユーザーは Tab だけで全部に届く。

## 2. guidance は何と言っているか

`ui-components/toolbar`（`/tmp/mwg` @ `48ba143`）:

- ツールバーは `role="toolbar"` の合成部品。**入れた瞬間から「矢印キーで中を移動する」作法が要る**
  （Tab はツールバーに 1 回だけ止まり、中は ←→/Home/End で回る）。実装しないと、**キーボードの人が今より不便になる**。
- 区切り（`role="separator"`）・`aria-orientation`・`aria-label` を付ける。
- 標準の `role="toolbar"` は「アプリのメニューバー」向け。**見出しの片隅の 4 つのボタン**には過剰なことも多い（ガイド自身が
  「数が少なく、Tab で十分なら、ただのボタンの並びのままでよい」としている）。

→ **採る／採らないを分ける**：ツールバーの**見た目と登録**は採る。`role="toolbar"` ＋矢印キーは**設定で選べる形**にして、
既定は**いまのまま**（ただのボタン・Tab で移動）。理由：矢印キーの作法は「入れたら最後まで正しくやる」必要があり、
既定を変えると既存の指の動き（Tab 1 回で設定へ）が変わる。ユーザーの指示（登録する形から）とも合う。

## 3. 登録の形（新しい 1 か所）

`js/head-tools.js`（新規）を**唯一の持ち主**にする。

```js
window.Trk.headTools = {
  register(def),        // { id, labelKey, icon, order, onActivate, hidden, role } → 登録（同じ id は置き換え）
  unregister(id),
  list(),               // いまの並び（order 昇順・同値は登録順）＝テストとブラウザから見る
  refresh(),            // 登録の内容を DOM へ反映（差分だけ）
  toolbar(on),          // role="toolbar" ＋矢印キーの入切（設定から）
  isToolbar(),
};
```

決めたこと：

1. **登録駆動にする**。`index.html` にベタ書きの ⚙ / ⛶ も、`fx-dock.js` の `cornerAnt`、`mobile-shell.js` の `uiModeBtn` も、
   **register 経由**にする。DOM を直接 `prepend`/`append` しない（並びが「誰が先に走ったか」で決まる今の弱さを消す）。
2. **並びは `order`**（10 刻み）。`cornerAnt`=10・`openSettingsBtn`=20・`fullBtnTitle`=30・`uiModeBtn`=40。
   `mobile-shell.js` が後から来ても、順番が変わらない。
3. **見出しは変えない**。`<h1>trk!</h1>` と `.headTools` の関係はそのまま。`role="toolbar"` を付けるときだけ
   `aria-label`（`headToolsLabel`・4 言語）を足す。
4. **入切は設定に 1 行**：「見出しの道具箱をツールバーとして使う（矢印キーで移動）」既定**オフ**。
   オフのときは `role` を付けず、矢印キーの処理もしない（＝今と同じ）。
5. **矢印キーを入れたときの作法**（ツールバー時のみ）：
   - Tab は箱に 1 回だけ止まる（中のボタンは `tabindex="-1"`、いまのボタンは `tabindex="0"`）。
   - ←→ で次／前（端は回り込む）、Home/End で最初／最後、Enter/Space は活性化。
   - **`/` や Esc など、他の画面のキーは横取りしない**（`keydown` は箱の中のときだけ効かせる）。
6. **状態は保存しない**（`role` の入切だけ `core.settings.headToolbar` に残す。検索語のような一時状態は持たない）。

## 4. 触るファイル（見込み）

| ファイル | 何を |
|---|---|
| `js/head-tools.js`（新規） | 登録・並び・描画・`toolbar(on)`・矢印キー（純粋関数 `nextIndex` を分けてテスト） |
| `index.html` | `.headTools` の中を空にし（登録で作る）・`js/head-tools.js` を読む・設定に 1 行 |
| `js/fx-dock.js` | `headTools.prepend(cornerAnt)` → `Trk.headTools.register(...)` |
| `js/mobile-shell.js` | `tools.append(modeButton)` → `register(...)` |
| `js/core.js` | `core.settings.headToolbar = false`・保存／復元 |
| `css/style.css` | `.headTools [role=toolbar]` の焦点の輪・区切り |
| `js/i18n.js` | `headToolsLabel`（4 言語） |
| `tests/` | `trk339-head-tools.test.mjs`（登録・順番・置き換え・入切・矢印キーの純粋関数・4 言語） |

## 5. 見張り（ブラウザ）

`tools/smoke/head-tools-smoke.mjs`：

- 既定：`.headTools` の中身が **4 つ**（アンテナ・設定・全画面・画面の形）で、`role` は無い。Tab で 4 つとも届く。
- 登録：`Trk.headTools.register({id:"x",…})` を足すと**その場で**増え、`order` の位置に入る。`unregister` で消える。
- ツールバー ON：`role="toolbar"`・`aria-label`・Tab は 1 回・←→/Home/End で回る・端で折り返す・Esc で外へ出ない。
- ツールバー OFF に戻すと、元の並びと Tab の動きに戻る（`role` も `tabindex` も残らない）。

## 6. 順番と戻し方

1. `js/head-tools.js` と `tests/trk339-head-tools.test.mjs`（純粋関数から）
2. `index.html` の空箱＋スクリプト＋設定 1 行
3. `fx-dock.js` / `mobile-shell.js` を register へ（**同じ id・同じ並び**になることをテストで固定）
4. ブラウザ smoke（既定が今と同じこと・ON のときの矢印・OFF で戻ること）
5. 版（`trk-build` = `trk339`・`sw.js` CACHE・HANDOFF §111／§165／§7）

**戻し方**：`js/head-tools.js` を外し、`index.html` の 2 つのボタンを戻す。`fx-dock.js` / `mobile-shell.js` の
`register` を元の `prepend`/`append` に戻す（各 1 行）。設定の 1 行は残しても害は無い（読む人がいなくなるだけ）。
