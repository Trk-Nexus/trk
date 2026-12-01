# 🔍 設定の検索を 1 本に統合する（trk338・調査と設計）

作成: 2026-12-01 ／ 対象: `main`（`f5a0a97`・trk337）
きっかけ: trk337 の PR で「次に guidance で見る候補」として挙げた 2 つ（`<search>` の統合・見出しの道具箱）のうち、**先に `<search>` の統合**。ガイドは `modern-web-guidance` @ `48ba143` の `guides/html/html` §1（`<search>` は検索と絞り込みを囲む。`role="search"` は要らない）。

---

## 1. いまの状態（2 つの検索欄）

⚙ 設定の上部に、**同じことをする欄が 2 つ並んでいます**。trk198 と trk243 が別々に足したためです。

| | ① `#settingsSearch`（trk198） | ② `#setFindInput`（trk243） |
|---|---|---|
| 置き場所 | 設定の上部（段のすぐ下） | その**すぐ下**（`#setFind`） |
| 囲み | `div.setSearch` | `div.setFind`（`label.skinFindBox`） |
| ラベル | 無し（`placeholder` と `aria-label` だけ） | `🔍 設定をさがす`（可視の見出し） |
| 探し方 | **1 語の部分一致**（語で AND にしない） | 空白（全角も）で分けた語の **AND** |
| 当たる範囲 | パネル → サブパネル → **行**（`details.panel` の直下の子） | **パネル単位**だけ |
| もともと隠れている物 | 当たっても出す（`panel.hidden` を見ない） | 出さない（`hidden` を見る） |
| 件数の言い方 | `settingsSearchCount`（欄が見つかりました） | `setFindCount`（`{n} 件`） |
| 0 件のとき | `settingsSearchNoResults` | `setFindNothing` |
| ✕ ボタン | 無し（Esc で解除） | `#setFindClear`（Esc でも解除） |
| `/` で飛ぶ（trk255） | 無し | **あり**（`#setFindInput` へ） |
| 設定を閉じたら | 元に戻す（`screen` イベント） | 元に戻す（`settings` / `settingsClose`） |
| 段（setLevel）との関係 | 絞っているあいだは段を無視（`wholeView`） | パネルの `hidden` だけ触る（段の `display:none` はそのまま） |
| モバイルの開閉記憶 | 絞っているあいだは覚えない（`searching()`） | — |

**なぜ統合するか**：同じ画面に同じ用途の入力が 2 つあると、(a) どちらに打てばよいか分からない、(b) 片方に打ってももう片方は効いていないように見える、(c) 当たる範囲と語の扱いが違うので結果が食い違う、(d) 読み上げでも行き先が 2 つある。guidance の `<search>` は「検索と絞り込みを 1 つの領域に」なので、**1 つに寄せて `<search>` で囲む**のが筋です。

## 2. 影響範囲（コード・テスト・文書・配布）

**触るコード**

| ファイル | 何が |
|---|---|
| `index.html` | 2 つの欄（`#setFind` と `.setSearch`）→ **1 つの `<search>`**（`#settingsSearch` の id は残す＝保存キーではありませんが、外部の見張りが多い） |
| `js/main.js` | `applySettingsSearch` / `setSearchClear` / 配線（trk198 の一式を**外す**） |
| `js/settings-find.js` | `#setFindInput` を読む → 統合した欄を読む。**語の扱い（AND）・行までの絞り込み・もともと隠れている物を出さない**をここへ寄せる |
| `js/settings-level.js` | `searchBoxes` が 2 つ → **1 つ**（`wholeView` の判断はそのまま） |
| `js/mobile-settings-panels.js` | `searching()` の見る欄は同じ id なので**変更なし**（確認済み） |
| `css/style.css` | `.setSearch` と `.setFind` を 1 つに（`search` 要素の見た目） |
| `js/i18n.js` | 使う文言を 1 組に（`setFind*` に寄せる）。`settingsSearch*` は**消さずに残す**（古い版の画面・テストが参照しているため。未使用キーは害がない） |

**見張り（テスト）**

| テスト | どうなるか |
|---|---|
| `tests/trk198-settings-search.test.mjs` | **書き換える**（trk198 の「2 つ目」を前提にしている）。統合後の 1 本の欄で、行までの絞り込み・元へ戻す・閉じたら戻す・4 言語を確かめる形へ |
| `tests/trk243-settings-find.test.mjs` | 純粋関数（`setFindTerms`/`Hit`/`Plan`）は**そのまま**。画面の配線の目印を統合後へ |
| `tests/trk255-polish.test.mjs` | `/` で飛ぶ先（`#setFindInput` → 統合した欄） |
| 新規 `tests/trk338-search-merge.test.mjs` | `<search>` が 1 つだけ・欄が 1 つだけ・**2 つ目の入力が無い**・語の AND と行までの絞り込み・段との関係・4 言語・Esc・✕・`/` |

**文書**：`docs/HANDOFF.md`（§7 に trk338・§111/§165 の版）・`release/README-standalone.txt`（版の一覧）・`docs/UX-GUIDANCE-TRK331-2026-11-30.md` §5（採る／採らないの表に 1 行）。

**配布**：`index.html` と `js/` と `css/` を差し替えるだけ。ZIP の形（`index.html`＋`README.txt`＋`trk-files/`）は変わりません。`file://` でも同じに動きます（`<search>` は素の HTML）。

## 3. 統合の設計（どう寄せるか）

**形**（guidance：`<search>` で囲む・ラベルは可視・`role="search"` は書かない）

```html
<search id="setFind" class="setFind" aria-labelledby="setFindLabel">
  <span id="setFindLabel" class="setFindLabel" data-i18n="setFindLabel"></span>
  <label class="skinFindBox">
    <input id="settingsSearch" type="search" autocomplete="off" spellcheck="false"
           data-i18n-placeholder="setFindHint" data-i18n-aria="setFindLabel">
  </label>
  <button id="setFindClear" type="button" class="miniBtn" data-i18n-aria="setFindClear" hidden>✕</button>
  <span id="setFindCount" class="hint status" role="status" aria-live="polite" hidden></span>
</search>
<p class="hint" id="setFindNothing" hidden data-i18n="setFindNothing"></p>
```

- id は **`settingsSearch` を残す**（`mobile-settings-panels.js`・`trk198` の見張り・外部の道具が参照）。`setFindInput` は**廃止**（重複の元）。
- `aria-labelledby` で可視の見出しと結ぶ（trk337 で「ことば」の欄にしたのと同じ作法）。`role="search"` は書かない（`<search>` が持っている）。

**振る舞い（良いとこ取り）**

1. **語の扱い**は trk243（空白・全角空白で AND）＝`setFindTerms` / `setFindHit` をそのまま使う。
2. **当たる範囲**は trk198 の「行まで」を残す。パネルが当たらなければ隠す、当たったパネルは開き、**その中の行も語で絞る**（trk243 の「パネル単位」だけだと、当たった欄の中身が多すぎる）。実装は `setFindPlan` を「パネル → 子（subPanel・行）」の 2 段に広げる（純粋関数のまま＝テストしやすい）。
3. **もともと隠れている物は出さない**（trk243 の規則。🍎 iPhone の欄・開発用）。trk198 は出していたので、ここは trk243 に寄せる。
4. **件数**は「当たった欄の数」（trk243 の数え方）に統一。0 件の案内は `setFindNothing`。
5. **Esc で解除・✕ で解除して欄へ戻す・`/` で欄へ飛ぶ**（trk255）を残す。`/` の対象は統合した欄。
6. **設定を閉じたら元に戻す**（`screen` と `settingsClose` の両方＝どちらでも戻る）。
7. **段（setLevel）との関係**：絞っているあいだは段を無視（trk198 の `wholeView`）。統合後も `settings-level.js` は「統合した欄が空でないか」だけ見る。
8. **言語を変えたら引き直す**（両方にあった。統合後は 1 回）。

**やらないこと**：検索語を保存しない（今までどおり、開くたびまっさら）・新しい保存キーを作らない・`settingsSearch*` の文言を消さない（古い版との混在で欠けないように）。

## 4. 手順（この順で）

1. この設計で `index.html` を 1 つの `<search>` に。
2. `js/settings-find.js` に「行までの絞り込み」を足し、`setFindPlan` を 2 段に（純粋関数のテストを先に）。
3. `js/main.js` の trk198 一式を外す（`applySettingsSearch`・`setSearchClear`・配線）。
4. `js/settings-level.js` の `searchBoxes` を 1 つに。
5. `css/style.css` を 1 つに。
6. 見張りを書き換え＋新規（`tests/trk338-…`）。
7. ブラウザで、**1 つの欄に打つと行まで絞れる・0 件の案内・Esc・✕・`/`・段・4 言語・320px** を確認（`tools/smoke/` に 1 本）。
8. 版を上げる（`trk338`・`trk-v2026.12.01-trk338`）・HANDOFF・README の一覧。

## 5. リスクと戻し方

- **リスク**：行までの絞り込みを足すので、`hidden` の付け外しが増える（元へ戻す取りこぼしが出やすい）。→ 「絞る前の `hidden`/`open` を**全部**覚える」今の trk243 の `snapshot()` を、行まで広げて使う。空に戻したら**必ず** `restore()`。
- **リスク**：`#setFindInput` を消すので、外から触っている道具があれば壊れる。→ リポジトリ内は `js/settings-find.js` と `js/settings-level.js` と `tests/trk243` だけ（確認済み）。`window.Trk.setFind` の公開（`apply`/`clear`/`terms`/`hit`/`plan`/`slash`）は**そのまま残す**。
- **戻し方**：1 コミットで「欄を 1 つに」だけを行う。振る舞いを変える部分（行までの絞り込み・もともと隠れている物）は**同じコミットの中で純粋関数とテストを先に**入れる。
