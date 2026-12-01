# modern-web-guidance で見た、画面（UX）と安全性の棚卸し（trk331・2026-11-30）

**元：** [`GoogleChrome/modern-web-guidance-src`](https://github.com/GoogleChrome/modern-web-guidance-src)
（main **`f224d83e1732b136ce4290efee8ff52660bf5514`**・2026-11-30 時点／`guides/` 18 分類 265 本・`features/` 17 本）。
**これは何：** trk274（[`UX-GUIDANCE-TRK274-2026-11-03.md`](UX-GUIDANCE-TRK274-2026-11-03.md)）と同じ物差しで、
**いまの trk（trk330）に残っている UX と安全性の改善候補**を洗い出し、**マイルストーンに割った**記録です。
**これは何ではない：** 部品集でもライブラリでもありません。**写しは同梱しません・実行時に取りに行きません**。
**対象外（意図的に）：** 設定の情報量の多さ。段（simple〜wizard）・⚙ の検索・`details` の折りたたみで既に手当て済みで、
「多いこと」自体は仕様です。ここでは**それ以外**（読みやすさ・触りやすさ・安全さ・重さ）だけを見ます。

---

## 0. 3 行まとめ

1. **安全性は良好**。外部の `script`/`link`・インラインの `on*`・`eval`/`new Function` はいずれも 0 件、
   通信は同一オリジンの同梱物だけ、HTML を組むのは結果画面 1 か所で**外部由来の値は必ず `core.esc()` を通している**。
2. **効きそうな UX は 5 点**（§3）：OS の文字サイズへの追随・指の当たり判定・下のバーに隠れる焦点・
   手作りの確認ダイアログ 3 つの `<dialog>` 化・見出し/本文の折り返しと通知の焦点。
3. **マイルストーン**（§4）：M1（小・低リスク）→ M2（中・見た目に触れる）→ M3（中・操作の土台）→
   M4（判断が要る：性能）。M1 だけで「読む・押す」の底上げが終わります。

---

## 1. 読んだ版と範囲

| 項目 | 値 |
|---|---|
| 版 | main **`f224d83`**（2026-11-30） |
| 読んだ分類 | `guides/security`（17）・`guides/privacy`（1）・`guides/user-experience`（5）・`guides/pwa`（10）・`guides/accessibility`（4）・`guides/ui-components/dialog`・`toolbar`・`tabs`・`guides/ui-behaviors/content-first` 周辺 |
| 機械の目 | `npx -y modern-web-guidance@latest legacy-scan .`（決まった形の 38 ガイドだけを見る静的走査） |
| 写し | **置かない**（`/tmp/mwg` は作業用の clone） |
| 実行時 | **読まない・取りに行かない** |

---

## 2. 安全性：いまの状態（trk330 の実測）

| 見たこと | ガイド | いまの trk | 判定 |
|---|---|---|---|
| 外部オリジンの script / stylesheet / font | `security/secure-external-subresources` | **0 件**（`index.html` の `<script>` 84 本はすべて同梱の相対パス） | ✅ SRI 不要（そもそも外を読まない） |
| 出ていく通信 | `security/restrict-outbound-connections`・`privacy/privacy` | `fetch` はすべて**相対 URL**（`./assets/…`・`js/addons/example.js`・`verified.json`・`sw.js` の更新確認）。外部への送信なし | ✅ |
| `Referrer`（外部リンクを踏んだとき） | `security/secure-external-subresources` §2 | `<meta name="referrer">` は無いが、**外部リンクはすべて `rel="noopener noreferrer"`**（`index.html` 5 か所・`core.js` の `extLink`・`custom.js`・`title-font.js`・`library.js` の `window.open(…,"noopener,noreferrer")`） | ✅（必要なら M2 で 1 行のメタを足すだけ） |
| 信頼できない HTML | `security/sanitize-untrusted-html` | `innerHTML` は `js/game.js` の**結果画面だけ**。曲名・作者・譜面作者・ライセンスは `core.esc()` を通す。ほかは `textContent`/`core.el` | ✅（`setHTML()` に替える必要は薄い＝入力が自分由来のみ） |
| インラインスクリプト・`on*` 属性・`eval` | `security/security` | **0 件** | ✅ |
| アドオンのコード実行 | `security/security`（供給網） | 同意ダイアログ＋SHA-256 の指紋＋`MAX_CODE` 上限＋セーフモード。`eval` 不使用（`<script>` の Blob） | ✅ 設計として妥当。M3 で `<dialog>` 化のときに**同意の文面を読み上げ**に含める |
| origin の比較 | `security/validate-origins` | `postMessage` は **AudioWorklet の port と BroadcastChannel だけ**で、`window` の `message` は受けていない | ✅ 対象外 |

**結論：** 脆弱性として「これは直すべき」と言えるものは見つかりませんでした。
`legacy-scan` の指摘も（`JSON.parse(JSON.stringify())` 9・`slice().sort()` 17 など）は
**互換性のための意図的な書き方**（file: で動く・古い端末を切らない）なので採りません。

---

## 3. 効きそうな UX の候補（採るもの）

### U-1 OS の文字サイズに追随する（`accessibility/respect-os-text-scale`）— **M1**

- **いま**：`css/style.css` の `font-size` は **px が 353 か所**、`rem`/`clamp()` は 18 か所。
  `<meta name="text-scale">` は無し＝Android/iOS の「文字を大きく」に**追随しない**。
- **やること**：`<meta name="text-scale" content="scale">` を足し、**画面の文章（設定の説明・案内・一覧の行）**から
  `px` → `rem`/`em` へ寄せる。ゲームのスコアや HUD など**寸法が意味を持つ所は px のまま**（触らない）。
- **素通り**：`text-scale` を知らないブラウザは属性を無視するだけ。レイアウトは今のまま。
- **確かめ方**：Chrome DevTools の端末エミュレートで文字サイズ 200%／320 CSS px 幅で
  「内容が欠けない・横スクロールが出ない」ことを確認（ガイドの合格線）。

### U-2 指の当たり判定を 1 か所で保証する（`user-experience/form-factor-adaptation`）— **M1**

- **いま**：44px の指定は**個別に 13 か所**（モバイルのヘッダー・エフェクト・EQ など）。`@media (pointer: coarse)` は 0 か所。
- **やること**：`@media (pointer: coarse)` の中だけで、`button, select, [role="button"], label:has(input)` に
  `min-block-size/min-inline-size: 44px` を一括で当てる（**指の端末だけ**。マウスの PC は今のまま）。
  小さなアイコンボタンは `::after` で当たり判定だけ広げる。
- **素通り**：`pointer: coarse` を知らない環境は当たらない＝今のまま。
- **注意**：ゲームの入力（ノーツ・パッド）は対象外。**操作パネルと一覧の行だけ**。

### U-3 下の固定バーに焦点が隠れないようにする（`form-factor-adaptation` §Keep UI clear）— **M1**

- **いま**：下に `trk-playerbar`（min 60px）と `trk-mobile-nav`（min 56px＋セーフエリア）が固定。
  `scroll-padding-bottom` は **0 か所**＝キーボードや読み上げで下の項目へ移るとバーに隠れる（WCAG 2.4.11）。
- **やること**：`html { scroll-padding-bottom: calc(<バーの高さ> + env(safe-area-inset-bottom)) }`。
  バーの出し入れ（設定で消える）に合わせて `:root` の変数を切り替えるだけ。
- **素通り**：`scroll-padding` 非対応でも**効かないだけ**。

### U-4 手作りの確認ダイアログを、素の `<dialog>` に（`ui-components/dialog` Rule 1）— **M2**

- **いま**：`role="dialog" aria-modal="true"` を**手で**付けたオーバーレイが 3 系統ある。
  1. ♻️ 全設定リセットの確認（`js/core.js` の `askFactoryReset`。Esc と外側クリックを自前で）
  2. アドオンの同意（`js/addons.js` の `askConsent`。同上）
  3. 📋 プレイリストの小ダイアログ（`js/library.js` の `plDialog`。同上・10 か所から使う）
- **やること**：`<dialog>` ＋ `showModal()` ＋ `closedby="any"`（未対応は `js/cli.js` と同じ `in` 判定で自前の外側クリック）。
  `aria-modal`/`role`/Esc/フォーカスの閉じ込め/戻しは**ブラウザに任せる**（cli.js で実証済みの形）。
- **効くところ**：フォーカスの閉じ込めと**戻し**が確実になる・`Esc` の二重処理が消える・背景スクロールの停止が標準の作法になる。
- **素通り**：`closedby` を知らないブラウザは自前の外側クリックが受け持つ（いまと同じ）。
- **見張り**：`tests/` の既存の `role="dialog"` 前提（`mobile-shell.js` のモーダル判定・`player-bar.js`・`ios-pwa.js`）を
  **`dialog[open]` も見る**ように直す（ここを忘れると「バーの位置がずれる」）。

### U-5 折り返しと通知の焦点 — **M2**

- **`text-wrap: balance`（見出し）・`pretty`（本文）**（`form-factor-adaptation` §Balance headings）。
  いまは 0 か所。`*` には付けない（ガイドの禁止）。対象は設定の見出し・案内文・結果画面の見出し。
- **終わった曲の通知カード**（`js/game.js` の結果画面）は**出したときに焦点を奪わない**ことを確認し、
  必要なら `aria-live="polite"` の領域に置く（`accessibility/accessible-error-announcement` の作法に合わせる）。

---

## 4. マイルストーン

| # | 名前 | 中身 | 触る所 | 危険度 | 合格線 |
|---|---|---|---|---|---|
| **M1**<br>読みやすさと触りやすさ | **文字と指** | U-1（`text-scale` ＋ 文章の `rem` 化）・U-2（`pointer: coarse` の 44px）・U-3（`scroll-padding-bottom`） | `index.html`・`css/*.css`（主に `style.css`・`mobile-shell.css`・`player-bar.css`） | 低（見た目のみ・JS の判断は変えない） | `npm run check` 緑＋320px 幅/200% 文字で欠けなし＋`check-a11y` 緑 |
| **M2**<br>作法の底上げ | **ダイアログと折り返し** | U-4（確認 3 つを `<dialog>` へ）・U-5（`text-wrap`・結果画面の焦点） | `js/core.js`・`js/addons.js`・`js/library.js`・`js/mobile-shell.js`・`js/player-bar.js`・`js/ios-pwa.js`・`css/style.css` | 中（焦点とモーダル判定に触れる） | 3 つの確認が Esc/外側/戻るで閉じる・キーボードだけで完了・`role="dialog"` 前提の 5 か所を更新 |
| **M3**<br>再生まわり | **メディアの作法** | `media-player-controls` 系（コントロールの状態同期・`:focus-visible` の確認）と trk330 の受け口の仕上げ | `js/media-player-mode.js`・`css/player-bar.css` | 中（trk330 で触ったばかり） | 既存の `tests/trk1xx`〜`trk330` が緑のまま・実機（Android/iOS）で再生ボタンの絵が合う |
| **M4**<br>重さ | **初期読み込み** | `performance/identify-heavy-scripts`（JS 4.6MB・`<script>` 84 本・`defer` 0） | `index.html`・`sw.js` | 判断が要る（`file:` と古い端末を切らない） | 「効果がある」と言える測り方（INP/LCP）を先に決めてから |

**進め方：** M1 → M2 を 1 版ずつ。M3 は trk330 の実機確認（Android 実機・`APK debug preset` のスモーク）と**同じ回**にまとめると安い。
M4 は測り方を決めるまで着手しない（体感の変わらない最適化は入れない）。

### 4.1 済んだこと（2026-11-30）

| 回 | マイルストーン | 何をしたか | 見張り |
|---|---|---|---|
| trk332 | M1（U-1〜U-3） | `text-scale` と px→rem（読む・押すの画面）・`pointer: coarse` の 44px・`scroll-padding-bottom` | `tests/trk332-m1-type-targets.test.mjs` 15 件 |
| trk333 | M2（U-4・U-5） | 確認 3 系統を素の `<dialog>`＋`showModal()` に・モーダル判定 5 か所・`text-wrap: balance/pretty`・結果画面の読み上げ | `tests/trk333-m2-dialogs-and-wrap.test.mjs` 22 件 |
| trk334 | M3 | 焦点があるあいだは操作パネルを隠さない（全画面・プレイヤー）・映像の上の `:focus-visible`・消音とつまみの状態 | `tests/trk334-m3-media-controls.test.mjs` 23 件 |
| trk335 | M4 | **測り方を先に決めた**（下の 4.2）。そのうえで、削るのではなく**2 つの配布**に分けた（全部入り／軽量） | `tests/trk335-m4-two-builds.test.mjs` 20 件 |

### 4.2 M4 の「測り方」と、出した答え（trk335）

**測り方（先に決めたこと）**

1. **測るのは ZIP の大きさと、最初の画面が出るまでの転送量**。アプリの中の INP／LCP は、
   この配布（`file://` で開く人がいる・DJ 端末のような古い端末も含む）では**同じ条件で測れない**ので、
   「数字を良くするための最適化」は入れない。まず**要らない重さを配らない**。
2. **比べる物**：`node tools/pack-standalone.mjs --check-only` が出す「集めるファイル数と MB」、
   および実際に作った ZIP の大きさ。どちらも **同じ入力なら同じ数字**になる（時刻をそろえる）。
3. **合格線**：軽量版が全部入りの**半分未満**であること＋**どちらの版も起動に要る物がそろっている**こと
   （`index.html` が読む JS・CSS・アイコンを 1 つずつ突き合わせ、`js/` の中で先頭 import を禁じる）。

**出した答え**：コードは削らない。重いのは **3D の部品（`assets/vendor`・5.0MB）** と
**同梱モデル（`assets/mmd/lat-miku`・19MB）** とデモ曲（0.7MB）なので、**配る／配らないを選べる**ようにした。

| 版 | 中身 | 集めるファイル | 素の合計 | ZIP |
|---|---|---|---|---|
| 全部入り（`--variant=full`） | いまのまま（3D・同梱モデル・デモ曲） | 419 | 31.4MB | 8.1MB |
| 軽量（`--variant=slim`） | 上の 3 つを配らない（2D はそのまま） | 295 | 7.1MB | 2.9MB |

- **形は同じ**（`index.html`＋`README.txt`＋`trk-files/`）。作るのは同じ道具（`tools/pack-standalone.mjs`）。
- **軽量版でも JS は全部入れる**。`js/mmd.js`／`js/vrm.js`／`js/frame-interp.js` は `index.html` が読むので、
  落とすと 3D を使わない人まで起動しなくなる（最初にそう書いて、検査で止まった）。3D の部品を読むのは
  **関数の中の `import()`** だけなので、部品が無ければ「理由の分かる文言」になる（`mmdNoEngine`／`vrmNoEngine`）。
- **無い物は「無い」と言う**：同梱モデルの `preset.json` は `files:[]` ＋ `guide`（入手先）に置き換え、
  デモ曲の `manifest.json` は `enabled:false` に（欠けた曲を一覧に出さない）。そのうえで
  `00-NOT-INCLUDED.txt`（中身は 4 言語）を **アプリの外**（`trk-files/` の直下）に 4 言語で置く。
- **やらないこと**：`defer` の一括付与・スクリプトの結合・`content-visibility` の追加など、
  **測ってからでないと良し悪しが言えない**ものは入れない（M4 の合格線が「測り方を先に決める」なので）。

---

## 5. 採らないもの（と理由）

| 候補 | ガイド | なぜ採らないか |
|---|---|---|
| `JSON.parse(JSON.stringify())` → `structuredClone()`（9 か所） | `js/structured-clone` | file: で開いたときの**古い端末**を切らないため。`structuredClone` は 2022 年以降。差し替えても体感は変わらない |
| `slice().sort()` → `toSorted()`（17 か所） | `js/copying-array-methods` | 同上（Safari 15 以前を切る）。**見た目も速さも変わらない** |
| `while (firstChild) removeChild()` → `replaceChildren()` | `js/replace-children` | 1 か所だけで、**要素を作り直す**都合上いまの形が読みやすい。直す価値より差分の方が高い |
| `dialog` の外側クリックを `closedby` だけに任せる | `ui-behaviors/declarative-dialog-popover-control` | `closedby` 非対応のブラウザで**閉じられなくなる**。U-4 では `in` 判定の併用を条件にする |
| `light-dark()`／`color-scheme` | `visual-design/dark-mode` | trk274 §3-4 で見送り済み（**スキンが色を持つ**設計なので、標準の明暗と衝突する） |
| View Transitions で画面を切り替える | `ui-behaviors/same-document-transitions` | trk274 §3-1 で見送り済み（ゲーム画面の再描画と相性が悪い） |
| Trusted Types / nonce の CSP | `security/security` | **配信側（GitHub Pages）でヘッダを足せない**。`meta` で書ける範囲は既に守っている（`docs/SECURITY.md` §4 に記載済み） |
| Connection-Allowlist | `security/restrict-outbound-connections` | 同上（HTTP ヘッダが要る）。**そもそも外へ出ていない**ので得るものが無い |

---

## 6. 運用（trk274 と同じ 4 手）

1. 画面を触る前に、**この表**で「採る／採らない」を引く（無ければガイドを読み、ここに 1 行足す）。
2. 採るのは**素通りする**ものだけ。素通りしないものは JS で出し分けるか採らない。
3. 版（sha）を記録する。**写しは同梱しない・実行時に取りに行かない**。
4. 見張りは `tests/` に置く（文言・属性・CSS の存在を 1 つずつ）。

```sh
# 読み直すとき（作業用。リポジトリには入れない）
git clone --depth 1 https://github.com/GoogleChrome/modern-web-guidance-src.git /tmp/mwg
npx -y modern-web-guidance@latest legacy-scan .        # 形の決まった指摘だけ
npx -y modern-web-guidance@latest search "<やりたいこと>"  # どのガイドを見るか決める
```
