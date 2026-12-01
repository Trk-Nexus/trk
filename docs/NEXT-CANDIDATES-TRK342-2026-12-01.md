# これから着手できる候補とマイルストーン（trk342・2026-12-01）

> ご指示「これから着手できる候補を書き出してマイルストーンを立て、丁寧に実装」への答え。
> 物差しは trk274／trk331 と同じ：**今日のブラウザで効き、効かないブラウザでは黙って素通りする**ものだけ採る。
> 写しは同梱しない・実行時に取りに行かない（この文書は読むためだけ）。

## 0. 3 行まとめ

1. trk332〜trk341 で guidance の M1〜M4 と「ダイアログの作法」は**もう済んでいる**。残っているのは
   **OS の設定への追随（色・白黒・動き・数字）**、**ネイティブの確認に預けている 30 か所**、**軽い操作の手触り**の 3 群。
2. 危険度の低い順に **M5（4 版・見た目と数字）→ M6（3 版・確認の置き換え）→ M7（2 版・手触り）** と並べた。
   M6 は**影響範囲が広い**ので、先に「置き換えの土台」を 1 版かけて作り、**1 画面ずつ**移す。
3. どの版も「**変えないこと**」を先に決め、見張り（`tests/`）とブラウザ確認（`tools/smoke/`）を付ける。計 **9 版**（trk342〜trk350 見込み）。

## 1. いまの状態（実測・2026-12-01）

| 見た所 | いま | 出典 |
|---|---|---|
| 文字の大きさ・指の当たり・下バーの余白 | 済（`text-scale`・`pointer: coarse` の 44px・`scroll-padding-bottom`） | trk332 |
| 確認と小ダイアログの作法（素の `<dialog>`・理由の読み上げ） | 済（3 系統＋初回案内） | trk333／trk340／trk341 |
| 再生まわり（操作パネル・焦点・消音の状態） | 済 | trk334 |
| 重さ（測り方と 2 配布） | 済 | trk335 |
| **明暗（`prefers-color-scheme`／`color-scheme`）** | **未**（`color-scheme` は `css/privacy.css` の 1 か所だけ・アプリ本体は宣言なし） | 実測 |
| **強制色（白黒・ハイコントラスト）** | **未**（`forced-colors` は 0 か所。焦点の輪は `box-shadow` だけの所が 1 つ＝`study-room.css:200`） | 実測 |
| **数字の桁（スコア・時刻）** | 一部だけ（`#hud b`・`.bigScore`・プレイヤーの時刻は済。**曲リストのスコア・記録画面の表・バックアップの日付は未**） | 実測 |
| **並び順と日付のことば（`Intl`）** | **未**（`ja` のままだと氏名・日付の並びが英語のまま。`toLocaleString()` が 14 か所・`Intl.Collator` は 0） | 実測 |
| **ネイティブの `confirm`／`alert`／`prompt`** | **30 か所**（`confirm` 23・`prompt` 6・`alert` 1）。見た目が OS 任せ・**Esc と焦点の作法がまちまち**・ことばの切替に追随しない | 実測 |
| 曲・プレイリストの並べ替え（キーボード・読み上げ） | **未**（並べ替えは長押しのドラッグだけ） | 実測 |

## 2. 候補（guidance との対応・採る／採らない）

### M5：OS の設定に合わせる（`user-experience/preference-aware-ui`・`accessibility/accessibility`）

| # | 候補 | いま | やること | 素通り |
|---|---|---|---|---|
| A-1 | **明暗に合わせる** | 宣言なし | `:root { color-scheme: dark }` を明示（このアプリは**暗い画面が持ち味**なので「暗い」と宣言するだけ）。`prefers-color-scheme: light` のときに**本文のコントラストをわずかに上げる**（`--ui-text` 系の 2〜3 個の変数だけ） | 未対応のブラウザは宣言を無視するだけ。**スキンの色は触らない**（trk274 §3-4 の見送りを守る） |
| A-2 | **強制色（白黒）でも焦点が見える** | `forced-colors: active` で `box-shadow` の輪が消える | `@media (forced-colors: active)` を 1 か所だけ足し、**焦点は `outline` で描く**（`box-shadow` だけの 1 か所に `outline` の控えを足す） | 条件に合わない環境では当たらない |
| A-3 | **数字の桁を揃える** | 曲リストのスコア・記録の表・日付がびくつく | `font-variant-numeric: tabular-nums` を**数字を出す行**に（`#hud`／`.bigScore` と同じ考え方）。**ゲームの HUD は触らない**（もう済み） | 非対応でも字が揃わないだけ |
| A-4 | **並び順と日付を、その言語の作法で** | `Intl.Collator` 0・`toLocaleString()` 14 か所 | `core.collator()`（`Intl.Collator(lang, {numeric:true, sensitivity:"base"})`）と `core.fmtDate`／`fmtNumber` を 1 か所にまとめ、**曲名・プレイリスト名の並べ替えと日付の表示**から使う。無い環境は今までどおり `localeCompare()` | 非対応でも今までどおり |

### M6：ネイティブの確認を、アプリの作法に（`ui-components/dialog`・`accessibility/accessible-error-announcement`）

| # | 候補 | いま | やること | 素通り |
|---|---|---|---|---|
| B-1 | **置き換えの土台** | trk340 の `buildDialog` は「はい／やめる」の 2 択だけ | `core.confirmDialog({ title, body, hint, yes, no, danger })`＝`buildDialog` の薄い包み（`Promise<boolean>`）と、`core.promptDialog({ title, body, label, value, ok })`（入力 1 つ・`maxlength`・`inputmode`）。**見た目は trk340 のまま**（新しい CSS を書かない） | — |
| B-2 | **破壊的な確認から移す** | `confirm()` 23 か所 | `custom.js`（パック削除・全消し・スキン取り込み）・`game.js`（記録リセット）・`library.js`（ゴースト全消し）・`study-room.js`（本の削除）・`tv-dock.js`（TV の削除）・`synth-mode.js`（楽器削除）・`addons.js`（アドオン削除）から**1 画面ずつ**。`prompt()` 6 か所は B-3 で | 置き換えた所だけ。**残りは今までどおり**（半端な状態を作らない＝版ごとに「移した所」を一覧で残す） |
| B-3 | **名前を打たせる確認と、入力の促し** | `prompt()` 6（フォルダ作成・改名・全消しの合言葉） | `promptDialog` へ。**全消しの合言葉**は `danger` の見た目で | 同上 |
| — | **採らない**：`alert()` 1 か所 | `tv-dock.js` の「コピーしました」 | トースト（`plToast`）で足りる。版を作るほどではない（気づいたときに直す） | — |

### M7：軽い操作の手触り（`ui-components/menu`・`ui-behaviors/viewport-aware-dropdowns`§only what's needed・`js/drag-and-drop`）

| # | 候補 | いま | やること | 素通り |
|---|---|---|---|---|
| C-1 | **並べ替えをキーボードでも** | 長押しのドラッグだけ | 曲・プレイリストの行に「上へ／下へ」（読み上げ名つき）。**ドラッグは残す**（`focusgroup` は採らない＝trk339 と同じ判断） | 足すだけ |
| C-2 | **メニューの出入り** | `@starting-style` はスキン棚と CLI でだけ | 曲の右クリックメニュー（`favs.js`）に、**同じ形**の出入り（`@starting-style` ＋ `transition-behavior: allow-discrete`）。`prefers-reduced-motion` では動かさない | 非対応は瞬間に開くだけ（今までどおり） |

## 3. マイルストーン（危険度の低い順・1 版ずつ）

| 版 | 名前 | 中身 | 触る所 | 危険度 | 合格線 | 見張り |
|---|---|---|---|---|---|---|
| **trk342** ✅ | M5-a 明暗 | A-1・A-2 | `index.html`（`color-scheme`）・`css/style.css`（変数 3 個と `forced-colors` 1 か所） | 低 | 暗いままで、白黒でも焦点が見える。**スキンの色は 1 つも変えない** | `tests/trk342-*` 8 件＋smoke |
| **trk343** ✅ | M5-b 数字 | A-3 | `css/style.css`・`css/player-bar.css`・`js/library.js`（クラスを 1 つ足すだけ） | 低 | スコアと時刻が**幅でびくつかない** | `tests/trk343-*` 6 件＋smoke（幅の実測） |
| **trk344** ✅ | M5-c ことば | A-4 | `js/core.js`（`collator`／`fmtNumber`）・`js/library.js`（並べ替え）・`js/game.js`（記録の並び） | 中 | 4 言語で並びと日付が変わる。無い環境は今までどおり | `tests/trk344-*` 10 件＋smoke |
| **trk345** ✅ | M6-a 土台 | B-1 | `js/core.js`（`confirmDialog`／`promptDialog`）・`css/style.css`（入力欄の 1 行だけ） | 中 | trk340 と同じ見た目・Esc は「やめる」・`Promise` が 1 回だけ解決 | `tests/trk345-*` 12 件＋smoke |
| **trk346** ✅ | M6-b 破壊的な確認① | B-2（`custom.js`・`game.js`・`library.js`） | 3 ファイル | 中 | 移した所だけが変わる・**素の `confirm(` が 0 か所**（12 か所を移した） | `tests/trk346-*` **36 件**＋smoke 8 OK |
| **trk347** ✅ | M6-c 破壊的な確認② | B-2 の残り・B-3 | `study-room.js`・`tv-dock.js`・`synth-mode.js`・`addons.js`（12 か所） | 中 | 同上＋**打たせた文字が合わなければ消さない**（合言葉は trk346 で `promptDialog` に移し済み） | `tests/trk347-*` **28 件**＋smoke 10 OK |
| **trk348** ✅ | M6-d 残りの小窓（危なくない `confirm`／`prompt`） | B-2 の残り | `title-font.js`（2）・`share-inbox.js`・`main.js`・`fx.js`・`media-player-mode.js`（2）・`backup.js`・`pack-catalog.js`（2）＝10 か所 | 中 | 同じ約束（`await`／`confirmThen`・危ない側だけ赤）・**画面の file から素の窓は 0**（例外は `core.js` の脱出口 3 か所） | `tests/trk348-*` **40 件**＋smoke 8 OK |
| **trk349** ✅ | M7-a 並べ替え | C-1 | `js/library.js`（`plMoveSong` と行の ↑／↓）・`css/style.css`・言葉 2 個 ×4 言語 | 中 | キーボードだけで並べ替えられる・読み上げ名が変わる・端は押せない・ドラッグは残す | `tests/trk349-*` **16 件**＋smoke 7 OK（同梱曲が 1 本なので行は 1 つ） |
| **trk350** ✅ | M7-b メニュー | C-2 | `js/favs.js`・`css/style.css` | 低 | 出るとき・消えるときに滑らか・`reduced-motion` では動かない・**焦点は body に落とさない** | `tests/trk350-*` **14 件**＋smoke 6 OK |
| **trk351** ✅ | まとめ | 配布の作り直し（`-2026-12-01g`）と HANDOFF の棚卸し | `dist/`・HANDOFF・§7 の切り分け | 低 | 2 配布の smoke が **14 OK / 0 NG**・§7 は trk255 以降だけ | `tests/trk351-*` **11 件**＋smoke 14 OK |

**進め方**：1 版＝1 PR。版ごとに「**変えた範囲と理由**」「**変えていないこと**」「**ブラウザで見たこと**」を HANDOFF §7 に残す（trk338〜trk341 と同じ形）。
危険度が中の版（trk344〜trk348）は、**先にこの文書の該当節へ「触る関数の一覧」を書き足してから**コードを触る。

## 4. 採らないもの（と、もう一度考える条件）

| 候補 | ガイド | なぜ採らないか | もう一度考える条件 |
|---|---|---|---|
| `light-dark()` で明暗を切り替える | `preference-aware-ui` | **スキンが色を持つ**設計（trk274 §3-4 で見送り済み）。標準の明暗と二重になる | スキンを「明暗の 2 版を持つ」形に作り直すとき |
| `focusgroup` 属性でメニューを 1 つの widget に | `ui-components/menu` | 今日のブラウザでは**まだ既定で使えない**（素通りしない）＝物差しに合わない。trk339 で `role="toolbar"` を**設定で選ぶ形**にしたのと同じ判断 | 主要 3 ブラウザで使えるようになったとき |
| `role="menu"` を手で書く | `ui-components/menu` | 書かないのが guidance（`<div focusgroup>` か素のボタン群）。**役割を名乗るなら矢印キーを最後まで**やる必要がある | 実際にメニューの中を矢印で歩く必要が出たとき |
| `Intl.Segmenter` で曲名の折り返し | `preference-aware-ui` | `text-wrap: pretty` と `overflow-wrap` で足りている（trk333）。効果を測れない | 長い中国語・韓国語の曲名で折り返しの不具合が出たとき |
| 明暗・動きの設定を**アプリ内の設定**として持つ | — | OS の設定に追随するのが guidance。**設定を増やすと「どちらが正か」が分かられる**（trk335 の判断と同じ） | 利用者から「OS と別に選びたい」と言われたとき |
| `alpha()`／`color-mix()` への一括置換 | `css` | 見た目が変わらない置換は差分だけ増える（trk274 の `toSorted` と同じ判断） | 色を計算で作る必要が出たとき |

## 5. 戻し方（どの版も同じ）

1. `git revert <版のコミット>`（1 版＝1 コミットにしておく）。
2. `sw.js` の `CACHE` と `index.html` の `trk-build` を 1 つ前へ戻す（**版を戻したのに cache が新しいままだと、古い画面が残る**）。
3. `npm run check` と `tools/smoke/` の該当 smoke を流す。

## 6. この文書の更新

- 版を 1 つ進めるたびに、§3 の表の「済」と、§1 の実測を書き換える。
- 新しく guidance を読んだときは §2 に 1 行足す（**採る／採らないと、その理由**を必ず書く）。
