# ブラウザー確認（smoke）の立て方

`npm run check` には入っていません（Chromium が要るため）。手で動かす確認です。

## 1. 準備（一度だけ。リポジトリの外に入れる）

```bash
mkdir -p /tmp/browser && cd /tmp/browser
npm install --silent @sparticuz/chromium@141 puppeteer-core@24
```

Chromium の共有ライブラリ（libnspr4・libnss3 など）は、`@sparticuz/chromium` に同梱の `al2023.tar.br` を展開して得る。

```bash
mkdir -p /tmp/al2023x && cd /tmp/al2023x
node -e 'const fs=require("fs"),z=require("zlib");fs.writeFileSync("al2023.tar",z.brotliDecompressSync(fs.readFileSync("/tmp/browser/node_modules/@sparticuz/chromium/bin/al2023.tar.br")))'
tar -xf al2023.tar        # → /tmp/al2023x/lib/libnspr4.so など
```

## 2. アプリを配る（別のプロセスで、起動したままにする）

```bash
cd /home/user/trk
python3 -m http.server 8770 --bind 0.0.0.0
```

（この環境では `start_process` で起動すると、プレビューとしても見られる。）

## 3. 確認を走らせる

```bash
cp /home/user/trk/tools/smoke/remodern-dialog-smoke.mjs /tmp/browser/smoke.mjs
cd /tmp/browser
LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 170 node smoke.mjs
```

- 所要時間は約 30 秒。
- 期待される結果：`base dialog` と `study dialog` の `open` が `true`・`modal` が `true`・幅と高さが 0 より大きい。`after close` は `open: false`。`page errors` は 0。
- スクリーンショットは `/home/user/smoke-1280.png` と `/home/user/smoke-390.png` に出る。

## 注意（つまずいた点）

- `cwd` に指定したフォルダーが存在しないと、ツールが `shell_error` を返す（コマンドは動いていない）。先に作る。
- `/tmp` の中身は途中で消えることがある。消えたら 1 からやり直す。
- Chromium が「libnspr4.so が無い」と言う → `LD_LIBRARY_PATH` の指定を忘れている。
- 日本語が□に化ける → この環境に CJK フォントが無いだけ。レイアウトの確認には影響しない（文字の見た目は実機で見る）。
- 1 つのブラウザーで 2 ページ目を開くとクラッシュすることがあるので、画面サイズごとに起動し直す（smoke.mjs はそうしている）。
- 学習室を開くと「キー操作のヘルプ」が出る場合がある。スクリーンショットに映ったら、ダイアログとは別の画面。

## 4. 作品の色（trk305・共通の題字）

`tools/smoke/remodern-paint-smoke.mjs` を使う。手順は 3 と同じ（`cp` して `/tmp/browser` で `LD_LIBRARY_PATH=/tmp/al2023x/lib node` で動かす）。

- 期待される結果：`before` は色が空、`applied` は `text` の色（`rgb(224, 232, 255)`）、「!」（span）は空（対比が足りないので当てない）、`cleared` は両方空。`errors` は 0。
- 実行は数秒〜数分。ブラウザーの終了待ちで止まる問題は、スクリプトの末尾で直接止めて避けている（trk306）。
- スクリーンショットは `/home/user/smoke-paint.png`。

## 5. スキンを変えたときの題字（trk306）

`tools/smoke/remodern-paint-skin-smoke.mjs`。作品を選んでから、明るい通常のスキン（最初に見つかったもの）に変え、暗いスキンに戻す。

- 期待される結果：`applied` は文字色が当たる。`afterLight` は文字色が空（読めないので既定へ戻る）。「!」の色は、明るい背景で対比が足りるなら残ってよい。`backDark` は文字色がもう一度当たる。`errors` は 0。
- 手順は 3 と同じ（`cp` して `/tmp/browser` で `LD_LIBRARY_PATH=/tmp/al2023x/lib node` で動かす）。

## 6. 登録簿との照合（trk307）

`tools/smoke/remodern-registry-smoke.mjs`。作品の ID が登録簿（同梱の写し）に無いときは「未確認」、有るときは「登録済み」になるかを見る。

- 期待される結果：`A_empty_registry` は `label` に「（unverified）」（日本語では「（未確認）」）が付き、`title` は空。`B_registered` は `label` に印が付かず、`title` に色が入る。`errors` は 0。
- 登録簿の差し替えは、ページの読み込み時だけ（同梱の写し `data/re-modern-registry.json` は変えない）。
- 手順は 3 と同じ（`cp` して `/tmp/browser` で `LD_LIBRARY_PATH=/tmp/al2023x/lib node` で動かす）。


## 7. 書斎への適用と「戻す」（trk308）

手で動かす（`npm run check` には入れない）。`tools/smoke/remodern-apply-smoke.mjs`。

```sh
mkdir -p /tmp/browser && cd /tmp/browser   # 6 の手順で @sparticuz/chromium と puppeteer-core を入れておく
cp /home/user/trk/tools/smoke/remodern-apply-smoke.mjs /tmp/browser/apply-smoke.mjs
LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 170 node apply-smoke.mjs
```

見ること：選んだだけでは変わらない → 適用で書斎が変わる → 他の領域は変わらない → 戻すで直前へ → 適用後に変えていれば戻さず競合 → リセットで直前の記録も消える。エラーなし。期待は **11 OK / 0 NG**。

## 8. 未確認の作品の題字（開発用の受け子・trk309）

手で動かす（`npm run check` には入れない）。`tools/smoke/remodern-dev-paint-smoke.mjs`。

```sh
cp /home/user/trk/tools/smoke/remodern-dev-paint-smoke.mjs /tmp/browser/dev-smoke.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 170 node dev-smoke.mjs
```

見ること：既定では未確認の作品は題字に当たらない → `window.TrkReModernDev.setUnverifiedPaint(true)` で当たる → `false` で戻る。期待は **14 OK / 0 NG**（trk310 で印の表示とオフのボタン、trk311 で保存失敗の二つの場合、trk313 で背景に実画像があれば当てない・背景色だけなら当たる、を足した）。

## 9. 読書テーマ 30 種の読みやすさ（trk312）

手で動かす（`npm run check` には入れない）。`tools/smoke/study-theme-contrast-smoke.mjs`。

```sh
cp /home/user/trk/tools/smoke/study-theme-contrast-smoke.mjs /tmp/browser/theme-smoke.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 170 node theme-smoke.mjs
```

見ること：30 テーマを順に切り替え、読書面の文字と背景の対比を測る（グラデーションは停止点すべてで見て、最も弱い値）。期待は **30 テーマ / 4.5:1 未満 0**、errors 0。

## 10. 全画面ビューアの焦点（trk336）

**trk334 の時点では壊れていた**ものを、実際の Chromium で見張ります。

```sh
cp /home/user/trk/tools/smoke/viewer-focus-smoke.mjs /tmp/browser/viewer-focus.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node viewer-focus.mjs
```

見ること：`Tab` が画面の外へ抜けない → 中で回る → 映像の上でも金の輪 → 焦点が中にあるあいだは 8 秒待っても帯が消えない → ポインターで開いて放置すると idle になる → 閉じたら開く前の場所へ戻る。期待は **9 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-viewer-focus.png`。

なぜ `inert` を使わないか：この画面はプレイヤーの上に**重ねて**開くので、後ろを止めると閉じたあとに戻す先まで止まる。並びは画面の中だけから作り、`js/viewer-chrome.js` の `tabTarget` で次／前を決める（テストは `tests/trk336-viewer-focus.test.mjs`）。

## 11. 2 つの配布（全部入り／軽量）をブラウザで開く（trk335・trk336）

`npm run pack:full` と `npm run pack:slim` で `dist/` に出したものを、そのまま配信して開きます（`file://` ではなく `http://` で見るのが確実）。

```sh
cd /home/user/trk && node tools/pack-standalone.mjs --variant=full && node tools/pack-standalone.mjs --variant=slim
# 別のプロセスで: python3 -m http.server 8770 --bind 0.0.0.0
# SMOKE_BASE=http://127.0.0.1:8770/dist で 2 つの index.html を開く
```

見ること：どちらも選曲画面まで行き、ページのエラー 0・失敗した取得 0。**軽量版の MMD 欄はボタンではなく入手先のリンク**（`preset.json` の `guide` が効いている）。全部入りは同梱モデルのボタンが出て、MMD の「チェック」が `three=180 loader=true`。軽量版は `three=NG` と**理由の分かる一文**（`mmdNoEngine`）で、起動は止まらない。

## 12. ことばの切替と初回の案内（trk337）

```sh
cp /home/user/trk/tools/smoke/welcome-language-smoke.mjs /tmp/browser/welcome-language.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node welcome-language.mjs
```

見ること：初回は「ようこそ」が出て焦点は**ことばの欄** → 裏の画面は触れない（`elementFromPoint` が dialog を返す）→ Tab が後ろの画面へ抜けない → ようこそで English を選ぶとその場で切り替わり設定の欄もそろう → Esc で閉じる（`welcomeSeen`）→ 2 回目からは出ない → 設定のいちばん上に「ことば」（段をシンプルにしても出る）→ 320px 幅ではみ出さない。期待は **15 OK / 0 NG**。

⚠ Chromium はモーダルの端から端へ回るとき、**1 回だけ `body` を経由**します（同じアプリの確認ダイアログでも同じ）。後ろの画面は inert なので、`body` は「抜けた」と数えません。

## 13. ダイアログを閉じたあとの焦点（trk337）

確認ダイアログ（`buildDialog`）と曲リストのダイアログ（`plDialog`）は、`close()` の**同じ処理**で `remove()` すると、ブラウザが開いた人へ焦点を戻す前に要素が消えて**焦点が body に落ちます**（Chromium 141 で実測）。消すのは次のタスクへ回しています。見張りは `tests/trk337-language-and-modals.test.mjs`（静的な目印）。ブラウザで見るときは、ダイアログを Esc・「はい」・「やめる」で閉じて、`document.activeElement` が**開く前に触っていたボタン**に戻ることを確かめてください。

## 13. 設定の「さがす」は 1 本（trk338）

`tools/smoke/settings-search-smoke.mjs`。trk198 と trk243 の 2 つの欄を `<search>` の中の 1 つに統合したのを、本物の Chromium で確かめます。

```sh
cp /home/user/trk/tools/smoke/settings-search-smoke.mjs /tmp/browser/settings-search.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node settings-search.mjs
```

見ること：`<search>` は 1 つ・`role="search"` は無い・可視の見出しと結ばれている → 打つと欄が絞られ（実測 24 → 6 欄）、当たった欄は開いて**中の行まで**絞られる → 0 件で「見つかりません」 → 空に戻すと**行まで含めて**元どおり → Esc と ✕（焦点は欄へ） → `/` で欄へ（段が「シンプル」でも、絞っているあいだは段を無視） → ことばを変えるとその場で引き直す → 開き直すと絞り込みは残っていない → 320px ではみ出さない。期待は **19 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-settings-search.png` と `/home/user/smoke-settings-search-320.png`。

⚠ Puppeteer の `keyboard.press("/")` は `code: "NumpadDivide"`（動画のキー）として届きます。本物の `/` を押すには **`press("Slash")`**。

## 14. 見出しの道具箱を登録で並べる（trk339）

`tools/smoke/head-tools-smoke.mjs`。選曲画面の右上（`.headTools`）を、3 か所からの差し込みから**登録**へ変えたのを確かめます。

```sh
cp /home/user/trk/tools/smoke/head-tools-smoke.mjs /tmp/browser/head-tools.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node head-tools.mjs
```

見ること：既定は role を名乗らない・4 つが order の順（📡 → ⚙ → ⛶ → 📱）・4 つとも Tab の列 → 画面を開いたまま `Trk.headTools.register()` すると ⚙ と ⛶ の間に入り、押すと動き、`unregister` で消える → 設定の 1 行でツールバーにすると `role="toolbar"`・読み上げ名・**Tab は箱に 1 回だけで次の欄へ抜ける** → ← → が端で折り返す・Home/End・0 は常に 1 つ・Esc は横取りしない → ことばを変えると箱の名前も変わる（4 言語）→ 外すと role も tabindex も残らない → 320px ではみ出さない。期待は **14 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-head-tools.png`。

## 15. 小ダイアログの説明が読み上げに渡るか（trk340）

`tools/smoke/dialog-description-smoke.mjs`。確認ダイアログが「見出し」だけでなく**理由（本文と補足）**まで読み上げに渡るかを見ます。

```sh
cp /home/user/trk/tools/smoke/dialog-description-smoke.mjs /tmp/browser/dialog-description.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node dialog-description.mjs
```

見ること：`?reset=all` で開く**本物の確認**が素の `<dialog>`（`:modal`・`role`／`aria-modal` は無し）→ 名前は見出し・説明は `aria-describedby` → `#trkAskInfo`（本文＋補足）→ 最初の焦点は「やめる」（`autofocus` の印）→ Esc で閉じ、窓も URL の合図も片付く → 📋 プレイリストの小ダイアログは見出しだけを結び、**中身の無い説明の箱は指さない** → Esc で押した ＋ へ焦点が戻る（こちらで戻すコードは無い）→ 320px ではみ出さない。期待は **9 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-dialog-description.png`。

⚠ この確認は URL を見て**自動で開く**ので、「開いた人へ焦点を戻す」相手がいません（Esc のあと body に残るのが正しい）。押したボタンから開く窓（📋 の ＋）で「戻る」を確かめています。
⚠ `element.click()` はボタンに焦点を当てません。「押した所へ戻る」を見るには **`page.click()`**（本物のマウス）を使ってください。

## 16. 初回の「ようこそ」の説明が読み上げに渡るか（trk341）

`tools/smoke/welcome-description-smoke.mjs`。初回の案内が「見出し」だけでなく**案内の文**まで読み上げに渡るかを見ます。

```sh
cp /home/user/trk/tools/smoke/welcome-description-smoke.mjs /tmp/browser/welcome-description.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node welcome-description.mjs
```

見ること：素の `<dialog>`（`:modal`・`role`／`aria-modal` は無し）→ 名前は見出し・説明は `welcomeLead welcomeList welcomeHint` の順（リード文 → できることの 6 行 → ヒント）→ **ことばの欄は説明に入っていない** → 焦点はことばの欄（今までどおり）→ Esc で閉じ「もう出さない」が残り**読み込み直しても出ない** → 英語に切り替えると説明も英語。期待は **9 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-welcome-description.png`。

⚠ 初回の案内は「まだ見ていない」ことを保存で覚えるので、確かめる前の初期値は**最初の 1 回だけ**置いてください（読み込みのたびに `welcomeSeen:false` を置くと、開き直しで戻ってしまう）。

## 17. OS の「暗い」「白黒」に合っているか（trk342・M5-a）

`tools/smoke/color-scheme-smoke.mjs`。`color-scheme:dark` の宣言と、白黒（強制色）での焦点の見え方を見ます。

```sh
cp /home/user/trk/tools/smoke/color-scheme-smoke.mjs /tmp/browser/color-scheme.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node color-scheme.mjs
```

見ること：`color-scheme` の計算値が `dark` → 部品ごとに明るい宣言をしていない（上書き 0 件）→ スキンの色（`--ui-accent`／`--don`／`--ui-text`）が今までどおり → **`forced-colors: active` で焦点の輪が `outline` で残り、`box-shadow` が消える** → 横スクロール 0。期待は **8 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-color-scheme.png`。

⚠ Puppeteer の `emulateMediaFeatures` は `forced-colors` を知りません（`Unsupported media feature`）。**CDP の `Emulation.setEmulatedMedia`** で当ててください。
⚠ `color-scheme` は**継承**するので、子要素の `getComputedStyle(el).colorScheme` は空文字です。「上書きが 0 件か」で見ます。

## 18. 数字の桁が揃っているか（trk343・M5-b）

`tools/smoke/tabular-numbers-smoke.mjs`。タブの曲数・曲の行のベスト・記録の 1 行・見出しの件数で、数字の幅が動かないかを見ます。

```sh
cp /home/user/trk/tools/smoke/tabular-numbers-smoke.mjs /tmp/browser/tabular-numbers.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node tabular-numbers.mjs
```

見ること：同じ桁数なら**字が変わっても幅が同じ**（1/7・3/5・0/9）→ 桁が増えれば幅も増える（1 < 10 < 100）→ **計算値が `tabular-nums`**（4 か所）→ エラー 0。期待は **8 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-tabular-numbers.png`。

⚠ **この環境の代替フォントは数字が元から同じ幅**なので、幅の実測だけでは差が出ません（`tabular` を外しても同じ幅になる）。計算値と併せて見てください。
⚠ `.libTab .libTabN` のような**子孫の選択子**は、親（`.libTab`）の中に置かないと当たりません。

## 19. 並び順・日付・数字が「いまのことば」に追随するか（trk344・M5-c）

`tools/smoke/locale-intl-smoke.mjs`。ことばを en に切り替えて、並び・日付・数字が変わるかを見ます。

```sh
cp /home/user/trk/tools/smoke/locale-intl-smoke.mjs /tmp/browser/locale-intl.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node locale-intl.mjs
```

見ること：`core.localeOf()` が `<html lang>` → ことばを変えると `localeOf` も変わる → **並びが変わる**（漢字 3 つで ja＝王李张 / en＝张李王）→ `曲2 < 曲10` は どちらでも → **日付が変わる** → Collator は作り直さない → エラー 0。期待は **8 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-locale-intl.png`。

⚠ **並びが ことばで変わる組**は漢字（ピンイン順か字の順か）。ローマ字や「あ」は、どの ことばでも同じ順でした（実測）。
⚠ **桁区切りは ja／en／zh-CN／ko の 4 つとも同じ**（`1,234,567`）。数字で差を見ようとしないでください。
⚠ vm の文脈には `Intl` が最初から生えています。「Intl が無い環境」は**明示的に `Intl: undefined`** を入れて作ります。

## 20. confirm()／prompt() の置き換えの土台（trk345・M6-a）

`tools/smoke/confirm-prompt-smoke.mjs`。`core.confirmDialog`／`confirmThen`／`promptDialog` が trk340 の作法どおりに動くかを見ます。

```sh
cp /home/user/trk/tools/smoke/confirm-prompt-smoke.mjs /tmp/browser/confirm-prompt.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 200 node confirm-prompt.mjs
```

見ること：素の `<dialog>`・`:modal`・名前は見出し・説明を結ぶ・危ない側に焦点 → Esc で `false` → 二度押しでも 1 回 → 入力欄に焦点・今の値・上限・読み上げ名 → **IME の変換中の Enter では閉じない** → 390px ではみ出さない。期待は **9 OK / 0 NG**、errors 0。スクリーンショットは `/home/user/smoke-confirm-prompt.png`。

⚠ `confirm()` は**同期**です。`await` に書き換えると**呼び出し側の流れが全部変わる**ので、移すときは `core.confirmThen(opt, accept)` の形（返事が来たら accept を呼ぶ）を使ってください。

## 21. 危ない操作の `confirm()` が、このアプリの窓になっているか（trk346・M6-b）

`tools/smoke/destructive-confirms-smoke.mjs`。trk345 が「窓そのもの」を見たのに対して、ここは**置き換えた画面**を見ます。

```sh
cp /home/user/trk/tools/smoke/destructive-confirms-smoke.mjs /tmp/browser/destructive.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node destructive.mjs
```

見ること：スキンの削除で**OS の `confirm` が 0 回**・アプリの窓が出る・危ない側が赤・焦点は安全側 → Esc で消えない → 「消す」で本当に消える → 記録のリセットもアプリの窓（`confirmThen`）→ 上限「無制限」は**答え待ちの間 `1g` のまま**、はいで揃う → 言語 en で窓の言葉も en → エラー 0。期待は **8 OK / 0 NG**。スクリーンショットは `/home/user/smoke-destructive-confirms.png`。

⚠ `window.confirm`／`window.prompt` を**数える形で包んで**から開きます（OS の窓が出たら 1 以上になる）。「置き換えた」を**目で見ずに**判定するためです。

## 22. 残り 4 画面の窓（書斎・TV ドック・音色・アドオン）が、アプリの窓になっているか（trk347・M6-c）

`tools/smoke/remaining-confirms-smoke.mjs`。

```sh
cp /home/user/trk/tools/smoke/remaining-confirms-smoke.mjs /tmp/browser/remaining.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node remaining.mjs
```

見ること：書斎のフォルダー作成（入力の窓・入力欄に焦点・読み上げ名）→「作る」で閉じる → 本の削除は見出しと本文が分かれ危ない側が赤 →「やめる」で `false` →「削除の確認を飛ばす」設定の入口 → TV スキンの削除（`confirmThen`）→「やめる」で accept は呼ばれない → アドオンの削除は見出し＋本文 → **OS の `confirm`／`prompt` は 0 回** → エラー 0。期待は **10 OK / 0 NG**。スクリーンショットは `/home/user/smoke-remaining-confirms.png`。

⚠ この環境の headless では `keyboard.press("Escape")` が modal の `cancel` に届かないことがあります（trk347 で実測）。**Esc の道は §20／§21 の smoke が見ている**ので、ここはボタンで確かめています。
⚠ `keyboard.type` は ASCII しか「キー」として送れません（日本語の文字は入りません）。

## 23. 残りの小窓がアプリの窓になっているか（trk348・M6-d）

`tools/smoke/remaining-small-windows-smoke.mjs`。

```sh
cp /home/user/trk/tools/smoke/remaining-small-windows-smoke.mjs /tmp/browser/small.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node small.mjs
```

見ること：タイトルへ戻る（赤くない・「はい」で `true`）→ プレイヤーを閉じる（赤くない）→ プレイリストの名前（入力欄・上限 40・今までの初期値・焦点）→ バックアップを戻す（**赤い**・本文に日付と冊数）→ **セーフモードの脱出口は素の `confirm` のまま 3 か所**（理由の注記つき）→ OS の `confirm`／`prompt` は 0 回 → エラー 0。期待は **8 OK / 0 NG**。スクリーンショットは `/home/user/smoke-remaining-small-windows.png`。

⚠ `js/core.js` のセーフモードの 3 か所は**わざと素のまま**です。アプリの窓が壊れているときにも開ける道なので、置き換えません（文言も 4 言語に通しません）。

## 24. プレイリストの曲順をキーボードだけで変えられるか（trk349・M7-a）

`tools/smoke/keyboard-reorder-smoke.mjs`。

```sh
cp /home/user/trk/tools/smoke/keyboard-reorder-smoke.mjs /tmp/browser/reorder.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node reorder.mjs
```

見ること：プレイリストのタブを開くと曲の行に ↑／↓（**ボタン・44px 以上**）→ 一番上の ↑ は押せない → 読み上げ名に「曲名（1/3）」→ **キーボードの Enter だけ**で 1 つ下へ動く → **同じ曲の同じ向きのボタンへ焦点が戻る** → 「すべての曲」のタブには出ない → エラー 0。期待は **7 OK / 0 NG**。スクリーンショットは `/home/user/smoke-keyboard-reorder.png`。

⚠ このビルドの同梱曲は 1 本だけなので、**行は 1 つ（ボタン 2 つ）**しか描かれません。2 行以上のときの「一番下の ↓ は押せない」は `tests/trk349-keyboard-reorder.test.mjs` の `plMoveSong` と行の作りで見ています（smoke は 1 行の実測）。

## 25. ⭐ のメニューが滑らかに出入りするか（trk350・M7-b）

`tools/smoke/menu-transition-smoke.mjs`。

```sh
cp /home/user/trk/tools/smoke/menu-transition-smoke.mjs /tmp/browser/menu.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib timeout 240 node menu.mjs
```

見ること：開いた直後**透明から**始まる（0 < opacity < 1 の途中がある＝`@starting-style` が効いている）→ 出切ると opacity 1・変形なし → 品書きを押すと `isClosing` が付き**すぐには消えない** → 少し待つと消え、**焦点が body に落ちない** → `prefers-reduced-motion: reduce` では途中の濃さを作らない → エラー 0。期待は **6 OK / 0 NG**。スクリーンショットは `/home/user/smoke-menu-transition.png`。

⚠ 品書きを選ぶと**一覧そのものが作り直され**、押した ⋯ボタンは消えます（実測）。`js/favs.js` は「同じ読み上げ名の ⋯ボタン → 一覧の中の押せるもの」の順で焦点を探し直し、**body に落とさない**ようにしています。

## 26. 配布物（全部入り／軽量）が、そのまま配って動くか（trk351）

`tools/smoke/dist-smoke.mjs`。**ソースではなく、ZIP を展開した先**を配信して開きます（trk350 までの変更が本当に ZIP に入っているか）。

```sh
cd /home/user/trk
node tools/pack-standalone.mjs --variant=full --name=trk-standalone-full-2026-12-02a --date=2026-12-02T09:00:00Z
node tools/pack-standalone.mjs --variant=slim --name=trk-standalone-slim-2026-12-02a --date=2026-12-02T09:00:00Z
cd dist && sha256sum trk-standalone-*-2026-12-02a.zip > SHA256SUMS-2026-12-02a.txt
rm -rf /tmp/g && mkdir -p /tmp/g && for v in full slim; do unzip -q trk-standalone-$v-2026-12-02a.zip -d /tmp/g/$v; done
# 別のプロセスで: python3 -m http.server 8781 --bind 0.0.0.0 --directory /tmp/g
cp /home/user/trk/tools/smoke/dist-smoke.mjs /tmp/browser/dist.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib SMOKE_BASE=http://127.0.0.1:8781 BUILD=trk366 VARIANT_DATE=2026-12-02a timeout 300 node dist.mjs
```

見ること（各 7 つ・2 版で **14 OK / 0 NG**）：起動して `trk-build` が期待どおり → ⭐ のメニューが開き、**外側を押すと遷移を待たずに消える**（trk350 が ZIP に入っている）→ プレイリスト以外では ↑／↓ を出さない（trk349）→ ことばを変えるとその場で切り替わる（⭐ の読み上げ名が ja→en で変わる）→ **MMD の欄が版どおり**（全部入り＝同梱モデルのボタン 1 つ／軽量＝入手先のリンク 1 つ・ボタンは出さない）→ ページのエラー 0 → 失敗した取得 0。

⚠ つまずいた所（どちらも**見張り側の誤り**で、アプリは正しかった）：
- `window.THREE` では版を見分けられません（3D を使うまで遅延で読むので**どちらも false**）。MMD の欄（`#mmdPresetRow`）の中身で見ます。
- `.favDots` は DOM に 10 個ほど居ますが、**画面に出ているのは曲の行の 1 つだけ**。出ていない物を `page.click()` すると `Node is not clickable` で落ちるので、`evaluate` の中で `click()` します。
- 古い Chromium のプロセスが残っていると 2 コアのこの環境では**別のスモークが固まります**。`pkill -9 -f 'tmp/chromiu[m]'` で掃除してから流してください。

## 27. 24 本をまとめて流す（trk353）

`tools/smoke/run-all.mjs`。**1 本ずつ別の node で**流し、間で残りを掃除して、`OK`／`NG`／`timeout`／`skip` と所要秒だけを並べます。

```sh
cp /home/user/trk/tools/smoke/run-all.mjs /tmp/browser/run-all.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \
  SMOKE_REPO=/home/user/trk SMOKE_BASE=http://127.0.0.1:8770 \
  SMOKE_DIST_BASE=http://127.0.0.1:8781 BUILD=trk366 VARIANT_DATE=2026-12-02a \
  timeout 1700 node run-all.mjs > /tmp/runall.log 2>&1; echo "exit=$?"
```

- `--list` で何を流すかだけ見る／`--only=menu,head` で名指し／`--skip=dist` で除く／`--stop` で最初の NG で止まる。何も付けなければ `remodern-dev-paint` と `remodern-paint-skin`（どちらも**状態を先に作る**本）は流しません。
- `SMOKE_TIMEOUT=秒`（既定 300）で 1 本の上限。`SMOKE_LOG=1` で各本の出力もそのまま出します。
- **実測（この環境・2 コア）**：21 本で **約 4 分**。最初は 8 分かかり、しかも途中で固まりました（下の 2 つを直す前）。
- ⚠ **そのまま流すと数十分かかります**（Chromium を 21 回起動するため）。まず `--only=` で 1〜2 本試してください。

**つまずいた 3 つ**（どれも「確認の道具」側の穴で、アプリは正しかった）

1. **`browser.close()` が返らない**：`head-tools` の 2 回目の close が 300 秒待っても戻りませんでした（単体だと 33 秒かかって戻る）。
   直し方＝`closeQuietly()`（5 秒で見切り、`browser.process()?.kill("SIGKILL")`）。**画面はもう閉じているので、確かめた内容は変わりません**。
2. **時間切れで子を殺しても、孫の Chromium が生き残る**：使い捨てプロファイルが 96 個・`/tmp` が 5.9GB 溜まり、そのあとの本が「起動はするが close で固まる」形で連鎖しました。
   `run-all.mjs` は**プロセス群ごと**起こして**群ごと**止め、毎回 `puppeteer_dev_chrome_profile-*` を消します。
3. **`SMOKE_BASE` を配布物の根に向けると、ソースを見る本が全部落ちる**（アプリが無い）。配布物は **`SMOKE_DIST_BASE`** で別に渡し、`SMOKE_BASE/index.html` が読めるかを**先に**確かめます。

**失敗の見せ方**：最初は stderr の末尾（スタックの底）だけを出していたので、肝心の**例外の文**が見えませんでした。いまは「**NG の行 → 例外の文 → 出力の末尾**」の順に出します（全文は `SMOKE_LOG=1`）。

## 28. 配布 ZIP は「版を名乗る物が変わった回」だけ作り直す（trk353）

`tools/pack-standalone.mjs --skip-if-docs-only`。`sw.js`・`index.html`・`js/`・`css/` が `HEAD` から変わっていなければ、**ZIP を作らずに終わります**（終了コード 0）。

```sh
node tools/pack-standalone.mjs --variant=full --skip-if-docs-only
# ⏭ [full] 版を名乗る物（sw.js・index.html・js/・css/）が変わっていないので作りません。
```

なぜ要るか：文書と見張りだけの回（trk352）で ZIP を作り直すと、**中身は前の版のまま `trk-build` だけ新しい番号**になり、「配った物がその版」と嘘をつきます。逆に `trk350` のような回は必ず `sw.js` と `index.html` が変わるので、作り忘れは起きません。

⚠ そのとき古い ZIP を新しい `BUILD` で見ると `dist-smoke` は**正直に NG** を出します。文書だけの回で通したいときは `SMOKE_ALLOW_OLDER=1`（**表示に「前の版 trkNNN も可」と出ます**。黙って緩めません）。

## 29. 軽量版の「3D が無い」案内（trk354）

`tools/smoke/lightweight-guide-smoke.mjs`。配布 ZIP を展開した先で、**軽量版の案内が読み上げでも手順として分かるか**を見ます。

```sh
cp /home/user/trk/tools/smoke/lightweight-guide-smoke.mjs /tmp/browser/lg.mjs
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \
  SMOKE_DIST_BASE=http://127.0.0.1:8781 SMOKE_VARIANT=dist VARIANT_DATE=2026-12-02a timeout 200 node lg.mjs
```

見ること（**8 OK / 0 NG**）：①案内は `<ol>` の **3 項目**で、`<br>` の羅列ではない → ②1 項目目が「**この版には 3D の部品が入っていません**（入手しても動きません・全部入りで）」→ ③入手先リンクに `title`「外部サイト（別のタブで開きます）」と `aria-describedby` → ④⚙ を開いて欄を開くとリンクに焦点が当たり、そのとき**手順 3 項目が結ばれている** → ⑤エラー 0 → ⑥**全部入りでは案内が出ない**（同梱モデルのボタンだけ）→ ⑦**段の付き合い方**（軽量版はスタンダードで出て、いちばん簡素な段では隠れる／全部入りは今までどおりスタンダードで隠れ、プロで出る）。

**見つけて直したこと**（どれも**アプリ側**の不具合）
1. 軽量版の `preset.json` は `engine` を名乗っていなかったので、「この版では動きません」の行が**一度も出たことがなかった**（出る条件が満たされない）。`--variant=slim` の道具が `engine:false` を入れるようにしました。
2. 🩷 MMD の欄は段 3 なので、**スタンダード（既定）では欄ごと隠れて**、理由を書いた案内にたどり着けませんでした。**trk355**：軽量版だけ段を **2（スタンダード）に下げ**（`applyNoEngine()`）、隠す・出すの判断は段に任せます。表示を CSS で上書きすると、**いちばん簡素な段でも死んだ 3D の設定が全部出た**（trk354 の実測・撤回済み）。
3. **段は `details.panel` しか数えていなかった**ので、🩷 MMD（入れ子の `details.subPanel`）は「行が全部隠れるパネル」に入らず、親（🎨 表示）の段で親ごと隠れていました。**trk355**：入れ子の欄も 1 つのパネルとして数え、`panelKey()` は `PANEL_TIER` に載っている名（`mmdTitle`）で引くようにしました。

`run-all.mjs` からも流れます（`SMOKE_BASE`＝ソース、`SMOKE_DIST_BASE`＝配布 ZIP を**別々**に受け取る）。展開先が無いときは `SMOKE_SKIP_MISSING=1` でその回だけ飛ばせます。

⚠ 案内は `<details id="mmdPanel">` の中です。**閉じている間はリンクに焦点を当てられません**（`focus()` が効かず `body` が残る）。人が見るときと同じく、⚙ → 欄を開いてから確かめます。

## 30. 読み上げ・色の点検（axe-core・trk356）

`tools/axe-audit.mjs`。jsdom ではなく**本物の Chromium** で axe を当てます（点検は「ときどき」なので `npm run check` には入れません）。

```sh
mkdir -p /tmp/axe && cd /tmp/axe && npm pack axe-core && tar xzf axe-core-*.tgz
cp package/axe.min.js /tmp/browser/axe.min.js
cd /tmp/browser && LD_LIBRARY_PATH=/tmp/al2023x/lib \
  node /home/user/trk/tools/axe-audit.mjs --url=http://127.0.0.1:8770/index.html \
       --allow=region --json=/tmp/axe.json
```

- 見るのは ①**起動したままの画面** ②⚙ 設定を開き、中の `<details>` を**全部開いた**状態（axe は閉じた中身を飛ばすため）。
- `--allow=region,landmark-one-main` のように書くと、[`docs/QUALITY-CHECKS.md`](../QUALITY-CHECKS.md) §3 で**直さないと決めたもの**だけを「許容」にできます（結果には残ります）。終了コードは、許容していない違反が 1 つでもあれば 1。
- 2026-12-01 の結果：**`region` のみ**（`<main>` が無い＝§3 の判断どおり）。色のコントラストは 2 件見つけて直しました（`--ui-accent-ink` の未定義・下のナビの 4.35:1）。
