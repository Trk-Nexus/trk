# trk! 開発履歴アーカイブ（HANDOFF「最近の変更」の旧記録）

> `docs/HANDOFF.md` から移した過去の変更履歴・検証記録です（trk189までの詳細記録を収録）。各記録は当時の状態であり、古いテスト件数やブラウザ用スタブの手順を現在の結果・推奨手順として扱わないでください。現在の仕様・未確認事項は [`HANDOFF.md`](HANDOFF.md) を正とします。最新の変更は同ファイルの「最近の変更」に要点を記し、詳細な履歴は本書に保管します。

## trk114〜118 の検証記録（trk118のマージ前に HANDOFF §6 から移動）

- trk118のCreator-Safeリスト検査（`check-repo.mjs` の🛡️ブロック）：新しい12リスト・539曲の全曲が、記録したSpotifyトラックIDの曲名・アーティストと一致し（各100曲以下・重複なし・公式プレイリストが出典）、記録した927行のすべてが LoL・VALORANT・Riot Games のどれかのリストにあることを確認。曲名の書き換え、Riot Gamesリストの状態の変更、記録に無いトラックID、どのリストにも無い行、の4通りでFAILすることを確認済み。自動作成のtrkリストは65（上限100）。トラックIDは、VALORANTの36件が別の一覧と1件ずつ一致し、3件を公式のSpotify埋め込み表示で開いて確認。ブラウザ確認（Chromium 153 headless）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK。使い捨てのe2e（41項目・リポジトリ外）で、LoLの新しい4リストが自動作成され（29／53／17／59曲・`plGuideRiotLinksVerified`・入手先は公式プレイリスト）、🛒公式カタログから「VALORANT Creator-Safe」（39曲）・「2XKO」（45曲）・「Ruined King」（60曲）を取り込むと全曲Creator-Safeの文言になり、Riot Gamesのリストは専用フォルダに入ること、既存のLoL・VALORANTの表示とページエラーが無いことを確認。
- trk117のVALORANT Creator-Safe照合（`check-repo.mjs` の🎯VALORANTほかの検査）：`tools/valorant-creator-safe.json` に記録した公式VALORANT Creator-Safe Playlistの40曲から、各リストの見つかった曲数・見当たらない曲を計算し直し、`VAL_CREATOR_SAFE` とシリーズ説明に一致することを確認。記録の1曲をカタログの曲名に変える、記録を39曲にする、見当たらない曲の順番を入れ替える、カタログ側の状態を変える、シリーズ説明の文言を変える、の5通りでFAILすることを確認済み。`tests/trk-playlists.test.mjs` で VALORANT の2リストが共通の文言（`plGuideRiotLinksAbsent`）になることも確認。ブラウザ確認（Chromium 153 headless）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK。使い捨てのe2e（30項目・リポジトリ外）で、LoL 12リストのガイドの鍵と4言語の表示に加え、📚すべての⚙→「🛒 公式カタログ」から VALORANT の2リストを実際に取り込み、入手先ガイドが `plGuideRiotLinksAbsent`（Creator-Safeガイドへのリンク付き）で表示されること、ページエラーが無いことを確認。
- trk116のLoL Creator-Safe照合（`check-repo.mjs` のLoLアルバム検査）：LoLの18リストすべてで、`LOL_CREATOR_SAFE` と3つのfixture（SoundCloudアルバム・公式リンク集・Sessions）の `creatorSafe` が一致し、曲数・見当たらない曲（`notFound` はそのリストの曲名だけ）・根拠（embed／mirror）が矛盾しないことを確認。見当たらない曲の名前の取り違え、見当たらない状態なのに曲数1、K/DAの照合記録の削除、Dianaの曲数の食い違い、カタログ側の状態の食い違い、シリーズ説明の曲数の変更、廃止したSessions文言の復活、見当たらない状態を一部の文言に取り違えの8通りでFAILすることを確認済み。照合（songdata.io の51〜977行目の転記と曲名の突き合わせ）はリポジトリ外の作業メモで行い、結果をfixtureと台帳に記録した。ブラウザ確認（Chromium 153 headless）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK。使い捨てのe2e（22項目・リポジトリ外）で、LoL 12リストのガイドの鍵（Season・Sessions・公式リンク集・人気曲）、タブ帯の⚙→プレイリスト設定の「📄 入手先」が ja/en/zh/ko で切り替わること、trk115までに保存された廃止鍵（`plGuideLolSessions`）のガイドは保存した控えを表示し、起動時の更新で verified の鍵と文言に置き換わること、ページエラーが無いことを確認。
- trk115のLoL Creator-Safe照合（`check-repo.mjs` のLoLアルバム検査）：Season 1〜9＝verified・Warsongs＝partial（10/11、未照合は「Silver Scrapes」）が `LOL_CREATOR_SAFE` とfixtureで一致し、照合済みの各アルバムが根拠（embed／mirror）を持ち、mirror の記録（songdata.io・確認日）があることを確認。根拠の削除・mirror URLの改変・Warsongsの未照合曲の取り違え・カタログ側の状態の食い違い・シリーズ説明の文言欠落・likely文言の復活・partial文言の過大表現の7通りでFAILすることを確認済み。照合そのもの（51〜300番目の転記と区画ごとの突き合わせ）はリポジトリ外の作業メモで行い、結果をfixtureと台帳に記録した。ブラウザ確認（Chromium 153 headless・リポジトリ外の `puppeteer-core`）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK。使い捨てのe2e（17項目・リポジトリ外）で、自動作成されたLoLリストのガイドの鍵（Season 1〜9＝verified・Warsongs＝partial）、タブ帯の⚙→プレイリスト設定の「📄 入手先」が ja/en/zh/ko で切り替わること、trk114までに保存された廃止鍵（`plGuideLolCsLikely`）のガイドは保存した控えを表示し、起動時の更新で verified の鍵と文言に置き換わること、ページエラーが無いことを確認。
- trk114のブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium 153 headless）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK。`tools/smoke-game-end.mjs` PASS。加えて一時スクリプトで23項目（ガイドの鍵と英語表示、削除→再起動で戻らない→♻で復元、移したOSTが戻らない、3スキンのaxe、MIDIの `midiLoaded`／`midiTooDense`、ページエラー0）を確認。半透明カードのスキンはaxeが「判定不能」になるため、16スキンの数値はNodeの計算（`tests/skin-contrast.test.mjs`）で確認。

## trk119〜124 の検証記録（trk127のときに HANDOFF §6 から移動）

- **trk119の書斎キー送り**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218。`tools/check-study-room.mjs` に、`js/study-room.js` から `studyZoomScrollNodes`／`studyScrollZoomedImage` を取り出して動かすVM検査を追加：1回押し＝84%、押しっぱなし＝6%、上下の端で `false` を返してページ送りにゆずること、見開きは左右が同じだけ動くこと、縦読み・等倍・文章の本では動かないこと）。わざと壊す3通り（配線の削除・送り幅の変更・縦読み／等倍の除外の削除）でFAILすることを確認。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless）：①900×600の窓と全画面（`F`）で、ズーム2倍の画像が `↑`／`↓` で送られ（48px／504px＝そのときの表示高の84%）、ページ番号が動かないこと、②見開きは左右のページが同じだけ動き、`↑` で両方が戻ること、③「画像ページを ↑ / ↓ で移動する」設定では、端まで送った次の押下でページが進み、その続きを送れること、④拡大していないときは、この設定がオフなら何も起きない（従来どおり）こと、⑤マウスホイールの動き（送り先・ページ番号不変）とページエラー0を確認。`docs/guide/study-room.md`・`docs/guide/en.md` の画像・キー操作の項に追記。
- **trk120の拡大の送り幅**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-study-room.mjs` のVM検査を追加：`studyZoomPercentStep`（未設定・不正値は5%）、`studySnapZoom`（5%＝1.14→1.15／1.12→1.1、25%＝2.2→2.25、上下限0.5〜4）、`studyStepZoom`（5%＝100→105→110→105%、刻みに乗らない1.37は10%で140%→130%、25%は20回で400%止まり・30回戻して50%止まり）。⚙のセレクトが1／2／5／10／25%を並び順どおりに持つこと、ariaラベル、配線、言語切替の文言同期、初期化も検査。**わざと壊す10通りでFAILを確認**（既定値・選択肢の変更、刻みの無視、配線／初期化／言語同期の削除、HTMLの選択肢の削除・並び順の変更、aria属性の削除）。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless、1100×760）：Ctrl+ホイール1回＝100→105→110→105%、`+`／`-`キーも同じ、`0`で100%。⚙で25%にすると1回＝125%（戻して100%）、1%にすると101→102%。25%で20回＝400%止まり、30回戻して50%止まり。リロード後も送り幅（25%）と倍率（50%）が残る。ja／en／zh／koで行ラベル・選択肢・ヒント・キーの説明（`studyHelpZoom`）が4言語で出る。**trk119の ↑／↓ は変わらず**：200%で ↓1回＝357px（表示高425の84%）→ ↑で0、「↑ / ↓でページ移動する」設定ONでも ↓×3＝1,071px（ページ番号は不変）、全画面（`F`）↓＝638px（表示高760の84%）、Ctrlなしホイールは300pxのネイティブスクロール。ページエラー0。`docs/guide/study-room.md`・`docs/guide/en.md` の画像の項に追記。
- **trk121の書斎キー／マウス**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-study-room.mjs` のVM検査を追加：`studyJumpZoomEdge`（下端へ→下端の次は上端、上端で `PageUp`→下端、見開きは左右とも、縦読み・等倍・文本書・画面に収まる画像は `false`＝ページ送りにゆずる）と、⚙の2つのチェックボックスの初期値（端ジャンプ＝オン、中クリック＝オフ）、配線・既定値の読み戻し。わざと壊す7通りでFAILを確認。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless）：①200%で `PageDown`＝下端（11,330px＝いちばん下）→もう一度で上端（0px）、`PageUp` も対称に動く（上端→下端→上端）、全画面（`F`）でも下端（16,592px）へ、②100%（等倍）では従来どおり次のページ／前のページ、③中クリック（`page.mouse.click({button:"middle"})`）は初期オフではページが動かず、⚙で入れると1回で2ページ目へ（`mousedown` での自動スクロール抑止も確認）、④ページエラー0。文言（`studyHelpNav`／`studyHelpPg`／`studyZoomEdgeKeys`／`studyZoomEdgeKeysHint`／`studyMiddleClickNext`／`studyMiddleClickNextHint`）は4言語。
- **trk122の書斎ページ送り**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-study-room.mjs` のVM検査を更新：`studyJumpZoomEdge` が「端では次の／前のページへ（`studyJumpZoomPage` 相当の `studyJumpToPage` 呼び出しと、開く位置 `top`／`bottom`）」「見開きは2ページずつ」「片側だけスクロールしている見開きは端へ送るだけ」「本の端では反対の端へ」「縦読み・等倍・文本書・画面に収まる画像は `false`」、そして `studyApplyZoomLand` が新しいページの高さで開くこと（`top`/`bottom`）。**わざと壊す6通りでFAILを確認**。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless、1100×760、高さの違う4枚の画像）：200%で `PageDown`＝下端（11,330px＝1枚目の高さ）→もう一度で2ページ目の上端（0）→下端（14,258px＝**2枚目の高さ**。続きの端が新しい画像の高さで当たっている証拠）→3ページ目の上端、`PageUp` は逆に（前のページの下端→上端→さらに前のページの下端）。見開き（300%）は左右が同じだけ動き、見開きごとに2ページ送り、戻ると前の見開きの下端。2ページの本では最終ページの下端で `PageDown` が上端へ戻る（本の端）。等倍では従来どおりページ送り。ページエラー0。文言（`studyZoomEdgeKeys`／`studyZoomEdgeKeysHint`／`studyHelpPg`）は4言語、ガイド（ja／en）も更新。
- **trk124のPCマウス操作**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-study-room.mjs` のVM検査を追加：`studyMouseClickPage`（**マウスの左クリック＝次へ・右クリック＝前へ**、`pointerdown` で覚えた種類は1回で消費＝合成 click では送らない、**反転**で右＝進む・左＝戻る、設定オフ／縦読み／文本書／書斎の外では `false`。指・ペンのタップは左右の半分のまま）と中クリックの3択（何もしない／次のページへ／閉じて本棚へ。`mousedown` は自動スクロールを止めるだけ、閉じるは `studyCloseToShelf()` を呼びページは送らない）。**わざと壊す9通りでFAILを確認**（マウス以外でも送る／種類を消費しない／左右の割り当てを逆／縦読みでも送る／旧・中クリックの引き継ぎを消す／反転の有効／無効を切り替えない／「閉じる」を次ページにする／右クリックの配線を消す／HTMLのチェックボックスを消す）。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless、1100×760・タッチ対応、高さの違う4枚の画像）：初期値は左右クリック＝オフ（反転は選べない）・中クリック＝何もしないで、左クリックはこれまでどおり**左半分＝次へ（1→2ページ）・右半分＝前へ（2→1）**、右クリックは何も起きない。左右クリックをオンにすると**右半分をクリックしても次へ**（1→2）、**左半分を右クリックしても前へ**（2→1）。反転をオンにすると右クリック＝進む（1→2）・左クリック＝戻る（2→1）。設定オンのままでも**指のタップは左右の半分**（左半分＝次へ、右半分＝前へ）。中クリックは「何もしない」＝ページが動かず、「次のページへ」＝1回で進み（1→2）、「閉じて本棚へ」＝**全画面（`F`＝実 `document.fullscreenElement`）からも**本が閉じて本棚へ戻り全画面が終わる（`.study-fullimage` が外れ `fullscreenElement` が `null`）。リロード後も**オン／反転／中クリックの選択**が残る（左右クリックはオフに戻す）。ページエラー0。`docs/guide/study-room.md`・`docs/guide/en.md` の画像の項、`sw.js` cache名（`trk-v2026.10.12-trk124`）を更新。
- **trk123の本の端の閉じる動作**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-study-room.mjs` のVM検査を更新：`studyJumpZoomEdge` が本の端（1ページ目の上端・最終ページの下端）でページを送らず `studyCloseAtBookEdge` を1回だけ呼び、途中の位置では呼ばないこと（6項目）、`studyCloseAtBookEdge` が「全画面なら `study-fullimage` を外して `document.exitFullscreen()` を呼び、コントロールを直してから `studyBackToShelf()` を呼ぶ」「CSSだけの全画面（`studyFullscreenFallback`）ではブラウザAPIを呼ばない」「他の要素が全画面のときは触らない」「全画面でなければ本棚へ戻るだけ」の9項目。**わざと壊す9通りでFAILを確認**。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless、1100×760）：通常表示では200%で最終ページの下端→`PageDown` で本が閉じて本棚（メニュー）へ、全画面（`F`＝実際に `requestFullscreen` が通る）では1ページ目の上端→`PageUp`、最終ページの下端→`PageDown` のどちらでも `.study-fullimage` が外れ、`document.fullscreenElement` が `null`（全画面も終了）になり、`#studyBookView` が隠れて本棚が残ること。ページエラー0。

## trk125〜127 の検証記録（trk131のときに HANDOFF §6 から移動）

- **trk127のレビュー対応（2026-10-12）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`git diff --check` 成功。`tools/check-study-room.mjs` に押しっぱなしの検査4件（端で止まる・本の端で閉じない・描画中のリピート・単発は従来どおり）を追加し、わざと壊す2通り（repeatの分岐の削除／描画中の `!!repeat` の除外）でFAILを確認。`tools/check-repo.mjs` の⏯ブロックに説明文の10通り（押せる時・押せない理由3種）と4言語の数を追加。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium 153 headless、1100×760、ヘッドレスではChromiumの共有ライブラリを空のスタブで補った）：①⏯は曲未選択で「Choose a song…」・押せない、デモ曲を選ぶと ⏸、プレビューをオフにすると「Previews are off…」で押せず、オンに戻すと ⏸。ページエラー0（英語表示。ja／zh／koは自動検査のみ）。②書斎で3枚の画像（高さ1200／1600／900px）の本を200%で開き、単発の PageDown は下端→次のページの上端。**押しっぱなしは2ページ目の下端・最後のページの下端で止まり、本は閉じない**（PageUpも上端で止まる）。同じ手順を修正前（trk126）の版で実行すると、押しっぱなしで次のページへ進み、最後は本棚へ戻る（指摘の再現）。ページエラー0。
- **trk126のバナーの再生／一時停止（2026-10-12）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-repo.mjs` に `bannerPlayAction`（純粋関数）のVM検査を追加：プレイ中＝一時停止、一時停止中＝再開、選曲中はプレビューの停止／再生、プレビューオフ・曲未選択・メディアプレーヤー中・ended では何もしない（8通り）。あわせて、**音量ボタンの左に同じ大きさで並ぶこと**（`bannerMediaBar.append(bannerPlayBtn, bannerVolBtn)`）、アイコンと説明が状態に合うこと、押せない状態（`disabled`）を持つこと、押したときの4動作（ゲームの一時停止／再開・プレビューの停止／再開）が**そのボタンの中だけ**に書かれていること、`video` の play／pause と `phase`／`language` で表示が追随すること、曲名に触れたときの再開（`bannerPreviewRestart`）、共通の大きさのCSS、曲名の右の余白（96px以上）、4言語のヒントを検査。**わざと壊す11通りでFAIL**（左右の順番／アイコンの状態合わせ／`aria-label`／`disabled`／プレビューオフの除外／再開の配線／再生を鳴らさない／共通サイズのCSS／余白／韓国語の文言／並びに入れない）。ボタンは**選曲画面（曲名バナー）の中**にあるので、実際に見えるのは選曲中のプレビュー操作です（プレイ中は選曲画面ごと隠れるため。プレイ中の一時停止はこれまでどおり⌨や下の一時停止ボタン）。 この開発コンテナのChromiumには絵文字フォントが無いので、確認は**アイコンが豆腐（□）にならないかの字形依存**を避けるため、Noto Color Emoji をその場で当てて撮った写真でも行った（▶／⏸／🔊 とも色つきで出る。実機ではOSの絵文字フォントで同じ形になる）。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless、1100×760）：初期状態は曲未選択で押せず（`▶`・薄い色）、デモ曲を選ぶと `⏸` になり、押すと止まり（`video.paused`）、もう一度押すと**止めた位置から**鳴ります。**同じ曲名に触れても、別の曲名に触れても一時停止は解除されて鳴り**（止まったままにならない）、一時停止のままプレイ（▶スタート）すると再生されます（`phase`＝playing・`video.paused`＝false）。ボタンは音量ボタンと同じ大きさ（17×18px）で**すぐ左**に並び、曲名とは重なりません。音量ボタンの短押し（スライダー表示）はこれまでどおり。ja／en で説明が変わり、ページエラー0。
- **trk125の書斎ボタンと長押しの強化（2026-10-12）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`tools/check-study-room.mjs` に、2つの長押し（書斎の起動と本棚のフォルダ作成）が共有する `studyBindHoldPress`（650ms・14px超の移動で取り消し）のVM検査14通りを追加：押しっぱなしで1回だけ発火、長押しの直後のクリックを飲み込める、650ms未満は離しても発火しない、ドラッグで取り消し、**動いていない `pointercancel` では取り消さない**、離した時点で650ms経っていればタイマーが消えていても発火、右ボタンでは始まらない、タッチの `pointerleave` では取り消さない、フラグが自分で消える、など。新設のCSS検査も含め、**わざと壊す9通りでFAILを確認**。`tools/check-repo.mjs` の項目6は、📚 書斎ボタンが `studyHeadBtn` を持ち `moreBtn` を持たないこと（設定で隠れないこと）と、`studyOpenBtnHint` が4言語そろっていることを検査。ブラウザ確認（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium headless、1100×760・タッチ対応）：ボタンは初期状態から見え（`📚 Study`／`📚 書斎`、ヒント付き）、クリックで開く。**設定「長押しの代わりのボタンを出す」をオフにすると他の `moreBtn` 4つは隠れるのに、このボタンは出たまま**で開ける。曲リストの見出しの長押しはマウス・タッチとも開き、**動かないまま届いた `pointercancel` でも開き**、動かしてから取り消すと開かず、短いタップでも開かない。本棚の見出しは長押し・`pointercancel`・タップのいずれでもフォルダができる（1→2→3）。ページエラー0。**「長押しで書斎に行かない」という報告は、自動化ではタイトル／再生中／一時停止中・開いて閉じた後・ライトモードのオン／オフ・マウス／タッチのいずれでも再現しなかった**（Chromium）。実機でまだ起きるなら端末とブラウザを教えてほしい。

## 旧 HANDOFF §11「最近の変更」

### trk129 の記録（2026-10-12。trk132のときに HANDOFF §7 から移動）

- **trk129（2026-10-12）**：trk127・trk128の再レビューと外部コードレビューへの対応。①**F-33＝共有譜面JSONの `bpm` の範囲検証**（高）：有限数かどうかしか見ておらず、負の値で小節線の描画ループ（`render.js` の `drawMeasureLines`・`stage.js`・`modes.js` の ORBIT 拍線）が終わらず、1e9 でも毎フレーム数百万回回っていました。`validateChartData` で **0（小節線なし。bpmの無い譜面を書き出すと0）か1〜1000** に限定し、3つのループ側でも範囲を確かめます（`tests/chart-import-bpm.test.mjs`、`docs/SECURITY.md` のF-33）。②**フォルダ上限13→40（`PL_FOLDER_MAX`）**（中〜高）：上限13では、利用者のフォルダが4個以上あると末尾の🎭棚が起動のたびに切り捨てられ、キャラクターテーマ4リストがトップへ落ちていました（利用者のフォルダも末尾から消えていました）。上限を40にし、**作るときに**上限を確かめてトースト（`plFolderLimit`・4言語）で知らせ（`plFolderCreate`・`plCatalogFolder`）、上限を超えた配列は `plFolderTrim` が固定棚を先に残します。すでに落ちた配置は一回限りの `trkEndfieldShelfRestoreOnce`（`settings.trkEndfieldTidy2`）が、**こわれた形のときだけ**戻します（消えた利用者のフォルダは戻せません）。③**初号指令OSTの表示名を24文字に**：trk128の長い名前は保存時に語の途中で切れていたため「初号指令 (上) ZD OST Vol.1」／「(下) ZD OST Vol.2」へ改名（旧名の一覧は `ENDFIELD_FIRSTORDER_OLD_NAMES`）。④**記録・ゴーストのキーから MOD を外す**：`chartKeyOf` を `n.origLane ?? n.lane` にし、MIRROR／RANDOM で同じ譜面が同じ行に入るように（MOD 無しの既存記録のキーは不変。MIRRORの古い記録は行が分かれたまま）。⑤**index.html の重複を整理**：`og:*`・`twitter:card`・`rel="manifest"`・`rel="icon"` が2回あり、SNSが先の方の説明文を拾っていたため1回に（説明文は「手持ちの曲で、すぐ遊べるブラウザ音ゲー。譜面は自動生成、叩く・走る・回る・舞台・荷物運びの5モード。」）。⑥その他：`docs/SECURITY.md` §2の信頼表の jsDelivr 行を自前ホスティング（`assets/vendor/`・`tools/vendor-lock.json` のSHA-384照合）へ修正、`check-security.mjs` の説明コメントも追随、ショートプレイの体力が曲全体のノーツ数で決まることを `js/modes.js` に明記。`sw.js` cache名（`trk-v2026.10.12-trk129`）を更新。**実機・実ブラウザでの確認は未実施**（§4-12）。

### trk128 の記録（2026-10-12。trk131のときに HANDOFF §7 から移動）

- **trk128（2026-10-12）**：Endfieldプレイリストの整頓（利用者指示）。①**初号指令OST 上下2巻をEndfieldタブの最上へ**し、表示名を「初号指令 (上) ― Zeroth Directive Original Soundtrack Vol.1」／「初号指令 (下) ― … Vol.2」に変更（ユーザー提示のSpotifyアルバムリンク 5qK87ACnKVHYKUWozTtXOA／4msN2gQVhoyeSNxH5fp6RW はfixtureの `spotifyAlbumUrl` と一致を確認。旧既定名からの改名はセーフリフレッシュ。表示は24文字上限で「初号指令 (上) ― Zeroth Direct」に切れる＝従来どおり）。②**公式アルバム6作をリリース順に**（2026-04-11→09-10。既にその順だったことを公式Spotify配信日で再確認）。③**キャラクターテーマ4リストをネスト棚「Endfield Character Theme」（`trk-endfield-character`・🎭）にまとめ**、紹介リスト ef-signal を最後に。Talos Wiki（コミュニティ）で Blurring・ASHEN REMAINS＝Laevatein、The Floaty Envelope＝Gilberta、MAKER'S LUV＝Yvonne のOperatorテーマと確認（公式ページでの再確認は次段階）。Thunder's Legacy／Eve of Departure はリリース順優先でアルバム一覧に残す（利用者指示）。④**一回限りの整頓 `trkEndfieldTidyOnce`**（`settings.trkEndfieldTidy1`）で既存取り込みを新順へ並べ替え（配列・playlistOrder・createdAtの3系統）し、キャラクターテーマを既定場所にあるものだけ棚へ移動（利用者の配置・手動並べ替えは印付き後に二度と触らない）。`ensureTrkSubfolder` に親フォルダ引数を追加、フォルダ上限12→13（plTighten・core.js）、🐔階層メニューで一段深い棚を表示、フォルダ設定ダイアログにcharacter棚を追加。⑤**実ブラウザe2e（20項目）で発見した2つの実害を修正**：(a) 実アプリでは保存名が24文字に切られるためtrk110名は**「Endfield — Zeroth Direct」に切り上がっている**（上下で同一文字列）——フル名のみの照合では改名が永遠に命中しない欠陥を、上下とも切り上がった形の照合を追加して修正（最古の旧名「Endfield — 初号指令 OST」は別実行で検査）。(b) **サブフォルダビューの既存欠陥**（ベースラインで再現確認）——フォルダ内のサブフォルダを開くとタブ帯に無いため表示が「すべて」へフォールバックしていた。`libTabsOf` に見ているサブフォルダのタブ追加（`plNested`・見なくなったら消える）を修正として追加。fixture（`seriesPlaylistOrder`・新名）・check-repo（並び・改名・棚・印・ネストタブ。改変検知5通り）・台帳・ガイドja/enを更新。`sw.js` cache名（`trk-v2026.10.12-trk128`）を更新。

### trk127 の記録（2026-10-12。trk131のときに HANDOFF §7 から移動）

- **trk127（2026-10-12）**：trk126の再レビューへの対応。①**書斎の拡大中の PageDown／PageUp を押しっぱなし（キーリピート）にしても、端で止まる**（`studyJumpZoomEdge(direction, repeat)`）。押しっぱなしは画像の端まで送るだけで、次のページへの送りと本を閉じる動作は押し直したときだけ。次のページを描画している間（scrollHeightがまだ0）のリピートもページ送りに落とさない。②**⏯ の説明文を押せない理由に合わせた**：曲未選択＝「曲を選ぶと、ここで再生・一時停止できます」、プレビューオフ＝「プレビューがオフなので押せません（設定の「選曲中に曲のプレビューを再生する」をオンに）」、それ以外（メディアプレーヤー中など）＝「今は再生・一時停止できません」（`bannerPlayTipKey`、4言語の `bannerPlayNoSongTip`／`bannerPlayPreviewOffTip`／`bannerPlayIdleTip`）。③**レビューの指摘2（止めたプレビューは選曲画面に戻ると鳴り直す）は意図どおり**として、仕様を §2 とガイドに明記（止めた状態を保つ変更はしない）。`docs/guide/study-room.md`・`docs/guide/en.md`（押しっぱなし）、`docs/guide/appearance.md`・`docs/guide/en.md`（説明文・鳴り直し）を更新、`sw.js` cache名（`trk-v2026.10.12-trk127`）を更新。**2026-10-12の確認**：自動検査（§6）とヘッドレスChromiumのみ。⏯の説明文は英語表示で確認し、日本語・中国語・韓国語は文言の数の検査だけです。実機での確認は未実施。

### trk126 の記録（2026-10-12。trk131のときに HANDOFF §7 から移動）

- **trk126（2026-10-12）**：曲名バナーの**右下に再生／一時停止のボタン**を足した（**音量ボタンの左**。アイコンだけの同じ大きさのボタン）。**選曲中＝プレビューの音を止める／鳴らす**（止めたところから鳴り直します）。ゲームの再生中・一時停止中は同じボタンが一時停止／再開（ゲームの一時停止と同じ）に働きますが、**プレイ中は選曲画面ごと隠れる**ので、ふだん見えるのは選曲中のプレビュー操作です。**曲名に触れて曲を選び直すと一時停止は解除され、新しい曲のプレビューが鳴ります**（止まったままにならない）。止める音がないとき（曲未選択・プレビューオフ）は押せない状態にしてあります。文言（`bannerPlayPauseTip`／`bannerPlayResumeTip`）は4言語。`docs/guide/appearance.md`・`docs/guide/en.md` を更新、`sw.js` cache名（`trk-v2026.10.12-trk126`）を更新。**2026-10-12に実機で動作確認済み**（空さん。配置も了承。§4-11）。

### trk125 の記録（2026-10-12。trk131のときに HANDOFF §7 から移動）

- **trk125（2026-10-12）**：①曲リストの右側の **📚 書斎** ボタンを**常時表示**にした（`#studyOpenBtn`。件数の隣。trk73のボタンは設定「👆 長押しの代わりのボタンを出す」で隠れていたので、そこから外した。ラベルは4言語、ヒント付き）。②書斎を開く長押しと本棚のフォルダを作る長押しを**同じヘルパー**（`studyBindHoldPress`、650ms・14px超の移動で取り消し）にまとめ、**ブラウザ都合の `pointercancel`（指が動いていないのに届くもの）では取り消さず**、離した時点で650ms経っていればタイマーが消えていても開くようにした（「長押しで書斎に行かなくなった」という報告への備え。自動化では再現しませんでした）。`docs/LONG-PRESS-AUDIT.md`・`docs/guide/study-room.md`・`docs/guide/en.md` を更新、`sw.js` cache名（`trk-v2026.10.12-trk125`）を更新。

### trk124 の記録（2026-10-12。trk127のときに HANDOFF §7 から移動）

- **trk124（2026-10-12）**：書斎の画像リーダーに**PCのマウス操作の設定**を足した。①**左右クリックでページを送る**（初期オフ。左＝次へ・右＝前へ。ページのどこをクリックしても送れ、**左右の反転**＝右＝進む・左＝戻るも選べる。トラックボールや左利き向け）②**中クリック**を「**何もしない／次のページへ／閉じて本棚へ（全画面を終了）**」から選ぶ選択式にした（初期値＝何もしない。trk121の「中クリック＝次のページ」のオンは「次のページへ」として引き継ぐ）。どちらも**マウスのボタンだけ**に働き、指のタップはこれまでどおり左右の半分で送る（画像の本のときだけ）。⚙上級者向けで、文言は4言語。`docs/guide/study-room.md`・`docs/guide/en.md` の画像の項、`sw.js` cache名（`trk-v2026.10.12-trk124`）を更新。

### trk123 の記録（2026-10-12。trk126のときに HANDOFF §7 から移動）

- **trk123（2026-10-12）**：書斎の**本の端での「閉じる動作」**を追加した。拡大中の `PageDown`／`PageUp` は、画像の端→端でさらに押すと次の／前のページを続きの端から開き（trk122）、**本の端（1ページ目の上端・最終ページの下端）では折り返さず、閉じる動作**＝画像の全画面を終了して本棚（書斎のメニュー）へ戻る。次の本を選びやすくするため。拡大していないときはこれまでどおりページ送り。⚙の説明文は「本の端では、閉じる動作を行います」と簡略化した（4言語）。`docs/guide/study-room.md`・`docs/guide/en.md` の画像の項、`sw.js` cache名（`trk-v2026.10.12-trk123`）を更新。

### trk122 の記録（2026-10-12。trk125のときに HANDOFF §7 から移動）

- **trk122（2026-10-12）**：書斎の拡大中の `PageDown`／`PageUp` を、**「画像の端まで送り、端でさらに押したら次の／前のページを続きの端から開く」**動きにした（`PageDown`＝次のページの上端、`PageUp`＝前のページの下端。trk121の「端の次は反対の端」から変更）。`PageDown` を押し続けるだけで1冊を読み進め、`PageUp` で読み返せます。本の端（1ページ目の上端・最終ページの下端）では反対の端へ戻り、拡大していないときはこれまでどおりページ送り。ページを移ったあとは、**画像の高さが決まってから**続きの端を当てます（`studyImageReady` で読み込みを待ち、`studyApplyZoomLand` で位置を決める）。見開きは1回で2ページぶん進み、開く位置は左右それぞれの端です。文言（`studyZoomEdgeKeys`／`studyZoomEdgeKeysHint`／`studyHelpPg`）4言語とガイド（ja／en）、`sw.js` cache名（`trk-v2026.10.12-trk122`）を更新。

### trk121 の記録（2026-10-12。trk124のときに HANDOFF §7 から移動）

- **trk121（2026-10-12）**：書斎の画像リーダーに、**2つの設定**を足した。①**拡大中の `PageDown`／`PageUp` は、画像の下端／上端へ一度に飛ぶ**（初期オン。端に着いていたら反対の端へ。拡大していないときはこれまでどおり次のページ／前のページ）。②**マウスの中クリック＝次のページ**（初期オフ。オンにするとブラウザの自動スクロールも止める。画像の本のときだけ）。どちらも⚙上級者向けで切り替えられ、文言は4言語。`docs/guide/study-room.md`・`docs/guide/en.md` の画像の項に追記。`sw.js` cache名（`trk-v2026.10.12-trk121`）を更新。

### trk120 の記録（2026-10-12。trk123のときに HANDOFF §7 から移動）

- **trk120（2026-10-12）**：書斎の**拡大の送り幅を％で選べるようにした**（−／＋ボタン・`Ctrl+ホイール`・ピンチで同じ幅を使う）。初期値は **5%**（100%→200%が20回）で、⚙上級者向けの「拡大の送り幅」から **1／2／5／10／25%** を選べる（1%＝細かく、25%＝大きく）。以前は決め打ちの倍率（100→125→150→200→300→400%）だったので、マウスホイールで1回に大きく飛んでいた。倍率の刻みに乗っていないピンチ直後の倍率からは、進む向きの次の目盛りへ動く。`studyZoomStepLabel`／`studyZoomStepOption`／`studyZoomStepHint` と `studyHelpZoom` を4言語で更新し、ガイド（ja／en）にも追記。`sw.js` cache名（`trk-v2026.10.12-trk120`）を更新。

### trk119 の記録（2026-10-12。trk122のときに HANDOFF §7 から移動）

- **trk119（2026-10-12）**：📚 書斎の画像リーダーで、**拡大した画像を `↑`／`↓` で送れる**ようにした（マウスホイールが動かすのと同じ場所＝1枚ずつの台紙・見開きの各ページ）。1回押し＝表示高の84%、押しっぱなし（キーリピート）＝6%ずつ。上下の端に着いたらキーを返し、上級者向け設定「画像ページを ↑ / ↓ で移動する」のページ送り（既定はオフ）や既存のページ操作はそのまま効く。縦読みは台紙そのものがスクロールするので対象外。送りは滑らせず、押した回数どおりに動く（連打・長押しでも取りこぼさない）。`studyHelpZoom`／`studyZoomHint` の文言4言語と、ガイド（ja／en）を更新。`sw.js` cache名（`trk-v2026.10.12-trk119`）を更新。

### trk118 の記録（2026-10-12。trk121のときに HANDOFF §7 から移動）

- **trk118（2026-10-12）**：Creator-Safe Playlistの曲から、誰でも使いやすいリストを作った（新しい12リスト・539曲。全曲 links-verified＝「全曲がCreator-Safe対象（照合済み）」）。LoL（自動作成）：Pentakill 29曲・ログイン／イベント／スキンのテーマ 53曲・eスポーツのテーマ 17曲・2025〜26年のサウンドトラック 59曲。VALORANT：VALORANT Creator-Safe 39曲。新シリーズ「🛡️ Riot Games — LoL関連ゲーム」（🛒から取り込み）：Ruined King 60・The Mageseeker 57・Hextech Mayhem 30・Teamfight Tactics Vol.1／Vol.2 各68・2XKO 45・Wild Rift & Runeterra 14。各曲はプレイリストにあるSpotifyトラックIDへリンク（`tools/riot-games-creator-safe-playlist.json` に51〜977行目を記録、VALORANTのfixtureにIDを追加）。文言 `plGuideRiotLinksVerified` を4言語で追加。台帳・ガイド（ja／en）・NOTICE・`sw.js` cache名（`trk-v2026.10.12-trk118`）を更新。

### trk117 の記録（2026-10-12。trk120のときに HANDOFF §7 から移動）

- **trk117（2026-10-12）**：VALORANTのリストもCreator-Safeと照合。VALORANT公式Creator-Safe Playlist（Spotify）の全40曲を公式の埋め込み表示で読み（`tools/valorant-creator-safe.json` に記録）、LoLで読んだRiot Games Creator-Safe Playlistの977行とも照らした結果、Championsアンセム6曲・エージェント関連曲3曲はどちらにも見当たらない（`VAL_CREATOR_SAFE`＝links-absent）。公式リンク集の文言を LoL と共通の `plGuideRiotLinksPartial`／`plGuideRiotLinksAbsent` に改名し（特定のゲーム名を含まない文言に）、`LOL_GUIDE_KEYS` を `RIOT_GUIDE_KEYS` に。台帳 `docs/VALORANT-MUSIC.md` を新設。LoLで見当たらなかった4曲は、空さんの判断で追加確認をしない。ガイド（ja／en）・`sw.js` cache名（`trk-v2026.10.12-trk117`）を更新。

### trk116 の記録（2026-10-12。trk119のときに HANDOFF §7 から移動）

- **trk116（2026-10-12）**：LoLの残りのリストもRiot公式Creator-Safe Playlistと照合。songdata.io が表示する全977行（公式979曲。出ない2曲は701〜750番目）を読み、Sessions: Vi・Star Guardian Taliyahは全曲（verified）、Sessions: Dianaは42/43（「Oh Baby」が見当たらない）、Champion Themeは39/41（Smolder・Yunara）、Worlds/WCSアンセムは「Worlds Collide」（2015）だけ、人気曲は7/30、MSIアンセムとK/DAは見当たらない。Warsongs「Silver Scrapes」も全行に無かった。状態に links-partial／links-absent を足し（公式リンク集の文言 `plGuideLolLinksPartial`／`plGuideLolLinksAbsent` を4言語で追加）、Playlistと未照合だった sessions 状態とその文言を廃止。一部の文言は「残りはPlaylistに見当たらない・要確認」、人気曲は「一部だけ対象、共同制作曲などは対象外・要確認」に。`notYetMatched` を `notFound` に改め、公式リンク集・Sessionsのfixtureにも `creatorSafe` を追加し、`check-repo` で18リストを検査（8通りの改変でFAILを確認）。台帳・ガイド（ja／en）・`sw.js` cache名（`trk-v2026.10.12-trk116`）を更新。

### trk115 の記録（2026-10-12。trk118のときに HANDOFF §7 から移動）

- **trk115（2026-10-12）**：LoLのCreator-Safe照合を101曲目以降へ広げた。公式の埋め込み表示は先頭100曲までなので、プレイリスト全体を表示する第三者サイトsongdata.ioで51〜300番目を読み、Season 7の残り7曲・Season 1〜6の全136曲・Warsongs 10曲を照合（51〜100番目は公式の埋め込みと完全一致することを確認）。Season 1〜9を照合済み（verified）、Warsongsを一部照合済み（partial・10/11、「Silver Scrapes」は未照合）にし、推測で「可能性が高い」とした likely 状態と文言（4言語）を廃止。partialの文言は「一部の曲は対象（照合済み）、残りは未照合・要確認」に変更。fixtureに根拠（embed／mirror）と第三者サイトの記録、公式SoundCloudのCreator-Safe Playlist Pt. I／IIを追加し、`check-repo` で一致・曲数・根拠を検査（7通りの改変でFAILを確認）。台帳・ガイド（ja／en）・`sw.js` cache名（`trk-v2026.10.12-trk115`）を更新。

### trk114 の記録（2026-10-11。trk117のときに HANDOFF §7 から移動）

- **trk114（2026-10-11）**：再レビュー（3a3a3db→2380d8b）への対応。①LoLのCreator-Safe表示を照合状態ごとに分けた（照合済み＝Season 9・8、一部照合済み＝Season 7、可能性が高い・未照合＝Season 1〜6、未照合＝Warsongs、人気曲＝共同制作曲は対象外・要確認）。公式埋め込み表示の先頭100件でSeason 8全曲とSeason 7の41曲を新たに照合し、台帳・fixture・ガイドの過大な記述を訂正。②`js/fx.js`／`js/fx-presets.js` の凍結を空さんの判断で解除し、NAMESPACE-PLAN・ADDONS・REVIEW記録の記述をそろえた。③MIDIの処理量：聞こえない余韻を数えず・描かず、合成ループを高速化、上限を2億に、`midiTooDense` の専用文言・進み具合・中止、`tools/midi-budget.mjs`。④消した自動リストを作り直さない印（`trkRemoved`）と♻復元ボタン、OSTの移動を守る。⑤入手先ガイドを4言語の辞書キーで表示。⑥`TrkEnsureTrkOstPlaylist`・`TrkOstPlaylistId`・`TrkTouhouThemeData` を `window.Trk.library`／`window.Trk.touhouThemeData` へ。⑦入れ子の見出しなど小さなアクセント文字に `--ui-accent-ink`（全スキン4.5:1）。`sw.js` cache名を `trk-v2026.10.11-trk114` に更新。

### trk113 の記録（2026-10-11。trk116のときに HANDOFF §7 から移動）

- **trk113（2026-10-11）**：🎓 trk's OST Vol.1 用の手続き作曲スクリプト `tools/make-trk-ost.mjs` を追加。コード進行／確率・統計（マルコフ・ランダムウォーク）／進化的アルゴリズム（GA）／深層学習（tiny MLPを勾配降下で訓練）／自由作曲 の5ルール×2曲＝10曲を依存なしで合成し `assets/trk-ost/` へWAV出力（.gitignore でGit外・生成スクリプトのみ同梱）。試聴は `assets/trk-ost/index.html`。音源はアプリ未組込（将来 trk's OST Vol.1 へ追加予定）。

### trk112 の記録（2026-10-11。trk115のときに HANDOFF §7 から移動）

- **trk112（2026-10-11）**：タブ挙動の改善。①デモ曲を🎓 trk's OST Vol.1 プレイリストへ移設（🐔 trk's playlist 内・Game Vol.1 の下、`js/library.js` の `ensureTrkOstPlaylist`／`TRK_OST_ID`。旧版の最上位タブからの移行あり）。②開いたフォルダ内プレイリストのタブを `settings.libOpenTabs` で永続化し、中クリックはタブを閉じるのみに（`plCloseOpenTab`）。ガイド（`appearance.md`・`en.md`）と `sw.js` cache名（`trk-v2026.10.11-trk112`）を更新。`npm run check` 全件通過・VMで新関数の挙動を確認。

### trk111 の記録（2026-10-11。trk114のときに HANDOFF §7 から移動）

- **trk111（2026-10-11）**：エンドフィールド公式カタログにMetal Scar Radioの公式アルバム6作・計81曲を追加（Eve of Departure 5曲・Thunder's Legacy 9曲・At the Wake of Spring OST 17曲・Contingency Contract Re-Ignition OST 4曲・Homecoming OST 30曲・Dreamscape of Wind and Snow OST 16曲、いずれも公式Spotify収録順）。各曲は公式Spotify個別曲、各アルバムは公式Spotifyアルバムページへリンクし、取り込み時に `trk-ef-*` を自動作成。この6作の中国語公式曲名・ffm.to告知リンク（Homecoming 以外）・VGMdb照合は未確認（照合別名なし）。台帳 `docs/ARKNIGHTS-ENDFIELD-MUSIC.md`、fixture `tools/endfield-msr-albums-tracklist.json`、検査は `tools/check-repo.mjs` の🛰️MSR albumsブロックに追加。ガイド（`appearance.md`・`en.md`）とNOTICEを更新し、`sw.js` cache名を `trk-v2026.10.11-trk111` に更新。

### trk109〜trk110 の記録（2026-10-10。trk113のときに HANDOFF §7 から移動）

- **trk109 — Touhouローカル曲名・MIDI音色・MIX**：TouhouThemeDBのローカル曲名カタログとID形式名の表示、実サンプルを使わない24種のコード生成MIDI音色、通常音声用・初期オフのTRK MIDI MIXを追加。詳細な権利・抽出注意は [`guide/touhou-midi.md`](guide/touhou-midi.md)。
- **trk110 — Endfield 初号指令OST**：公式カタログに「初号指令OST」Zeroth Directive Vol.1（37曲）・Vol.2（23曲）を公式収録順で追加。各曲は公式Spotify個別曲、各巻は公式ffm.to配信一覧へリンクし、中国語公式曲名を照合別名に登録。旧4パート紹介版プレイリストは永続ID `ef-firstorder` を保ったまま安全更新。権利調査は [`ARKNIGHTS-ENDFIELD-MUSIC.md`](ARKNIGHTS-ENDFIELD-MUSIC.md)、fixtureは `tools/endfield-zeroth-directive-tracklist.json`、検査は `tools/check-repo.mjs` の🛰️ブロックに追加。ガイド（`appearance.md`・`en.md`）とNOTICEを更新し、`sw.js` cache名を `trk-v2026.10.10-trk110` に更新。

### trk106〜trk108 の記録（2026-10-10。trk109のときに旧HANDOFF §8 から移動）

- **trk106 — 譜面中のジャケット配置**：選曲中は従来どおり動画枠中央、譜面演奏中は右上タイマーの下（160×160px枠）へ配置。右余白とタイマー間隔を固定し、各レイアウトでレーン・ノーツに重ねない。元画像は拡大せず、全画面設定オンも従来どおり。実機確認は現行HANDOFF §4を参照。
- **trk107 — LoLプレイリストの整理**：公式SoundCloudアルバムを1アルバム＝1プレイリストにし、Season 1〜9のゲームOST 243曲、Warsongs 11曲、公式人気曲30曲を追加。LoLは計18プレイリスト・456曲。音源は同梱せず、アルバムは公式SoundCloud、曲別は公式Spotify（人気曲は公式SoundCloud）へリンク。詳細と未確認事項は `docs/LEAGUE-OF-LEGENDS-MUSIC.md` とfixtureを参照。
- **trk108 — LoL Creator-Safe対象の確認**（※trk114で訂正：実際に照合したのはSeason 9だけだった。trk114でSeason 8全曲とSeason 7の41曲を追加照合し、残りは「可能性が高い・未照合／未照合」と表示。trk115で101曲目以降も照合し、Season 1〜9全曲を照合済み・Warsongsを10/11にした）：Riot公式Creator-Safe Playlistへの掲載を確認し、Season 1〜9のOST 243曲とWarsongs 11曲を対象として扱う。人気曲の共同制作曲、K/DA、Worlds 2026「Know My Name」等は対象外・要確認のまま。根拠と制限はLoL調査台帳を参照。

### trk100〜trk105 の記録（2026-10-10。trk108 のときに HANDOFF §8 から移動）

- **trk100 — 選曲画面TVの状態修正**：画面状態を `core.screen` 経由に統一。利用者確認済み条件は §3 に記録。
- **trk101／102 — 音源ジャケット**：端末内抽出・縮小・表示先と設定を追加。画像・処理量を制限し、通信・永続画像保存はしない。
- **trk103／104 — LoLカタログ**：Worlds 2026「Know My Name」とK/DA 6曲を追加。Creator-Safe・二次利用条件は未確認。
- **trk105 — ジャケット表示調整**：既定を原寸以下の中央表示にし、全画面設定は既存 `artWallpaperBg` を再利用。TVドックの静止カバーにもTVのCSSフィルターを適用。実機確認は §7 に残す。

### trk97〜trk98 の記録（2026-10-09。trk99 のときに HANDOFF §11 から移動）

- **trk97 — Esc長押しで選曲へ戻る**：プレイ中・一時停止中・リザルトで Esc を約1秒押すと、確認なしで選曲画面へ戻る（`js/main.js` の `escHoldStart`）。短押しは従来どおり。❓謎設定の「Esc長押しで曲選択画面に戻らない」（`escNoReturn`、既定オフ＝戻る）で止められる。合成キー（パッドの戻る）と、書斎などの開いている間は対象外。検査は `tests/esc-hold.test.mjs`。
- **trk97 — ランク判定の検査**：ゆるめ判定・1.00x未満は練習扱い（プレイ回数は増えるがハイスコアは更新しない）、きびしめ・1.05x以上は記録対象、AUTO は記録しない、を実ソースの `recordPlay` で確かめる（`tests/ranked-option.test.mjs`）。ヘッドレスのブラウザは環境になく、画面上での確認は §7 に残す。
- **trk98 — 曲の終わりで結果画面が出ない不具合（回帰）を修正**：`game.js` の `runMods` が、IIFE の中にある `lifeTags` を裸の名前で呼んでいたため ReferenceError になり、`phase` だけ `ended` になって結果画面が空のままだった（trk95・96 の修正は正しく、その後の名前の整理で `lifeTags` が公開されなくなった）。`js/modes.js` で `window.Trk.modes.lifeTags` として公開し、`game.js` はそれを呼ぶ。既存の検査はスタブで `runMods` を置き換えていたため見逃していた。検査：`tests/game-end.test.mjs` に配線の検査を追加。実ブラウザの検査として `tools/smoke-game-end.mjs`（下記）を追加。
- **trk98 — 実ブラウザの終端検査**：`SMOKE_CHROME=… SMOKE_PUPPETEER=… node tools/smoke-game-end.mjs` で、20秒の合成音声を MANUAL と AUTO の両方で最後まで流し、結果画面の表示と pageerror 0 を確かめる。`npm run check` には入れない。

### trk99 の記録（2026-10-09。trk100 のときに HANDOFF §11 から移動）

- **trk99 — 密な連打で横のノーツを巻き込む問題（MANUAL）**：打鍵とノーツの対応づけを `js/judge-match.js`（純関数・`window.Trk.judge`）に切り出し、既定を新方式 `"smart"` にした（HANDOFF §2.3）。❓謎設定「🥁 判定を昔のやり方にする」（`judgeOrdered`、既定オフ、4言語、リセット・Export／Import 対応、`?safe=1` は触らない）で旧方式 `"ordered"` に戻せる。読込順 `js/media.js` → `js/judge-match.js` → `js/game.js`、`tools/check-repo.mjs` の `TRK_REGISTRARS` に `judge`、検査 `tests/judge-match.test.mjs`（26件）、`tests/fixtures/globals-baseline.json` を再生成（trk97〜98 のずれも取り込み）。文書：`JUDGE-MATCH.md`（設計メモ）、`guide/play.md`・`guide/en.md` に「🥁 MANUAL の判定のしくみ」、`guide/credits.md`・`en.md` の着想元に osu!lazer・太鼓・IIDX、`guide/files.md`・`NAMESPACE-PLAN.md` に新ファイル。実機確認は HANDOFF §7。

### 作業要約（2026-10-09時点・trk75〜97）

- **Esc長押しで選曲へ戻る（trk97）**：プレイ中・一時停止中・リザルト画面で Esc を約1秒押し続けると、確認なしで選曲画面へ戻る（`js/main.js` の `escHoldStart`）。短押しは従来どおり（一時停止・設定を閉じる）。❓謎設定（🎯プレイオプション内）の「Esc長押しで曲選択画面に戻らない」（`escNoReturn`、既定オフ＝戻る）で止められる。合成キー（パッドの戻る）は `isTrusted` で除外。書斎・メディアプレーヤー・シンス等の開いている間は対象外。`tests/esc-hold.test.mjs`。実機の体感は未確認（§7）。
- **trk96 — リザルトのランク・称号が消える問題**：画面を出す前に結果を描いていなかったため、聞き手の出力（判定の平均・称号など）が消えていた。順序を「結果を描く → 画面を出す → 記録 → 記録に依る行を埋める → `resultRecorded`」に直した（`js/game.js`・`js/modes.js`）。検査は `tests/game-end.test.mjs`。
- **trk95 — 終端・リザルト遷移**：終端判定を `game.js` に一元化（§2.3）。
- **（trk96 の記録）**：
- **リザルトのランク・称号が消える問題（trk96）**：
  - 原因：`endGame()` が `showScreen("endScreen")` を結果の描画より前に呼んでいたため、画面の `screen` 聞き手（判定の平均・公認・称号）が描く先の結果がまだなく、後の `innerHTML` 代入で消えていた。称号（🏅のランク表示）は、記録より前に呼ばれていたため直前の曲の履歴も見ていた。
  - 順序を「①結果を描く → ②画面を出す → ③記録を保存（try）→ ④自己ベスト行・クレジットの⭐を埋める → `resultRecorded` を emit」に変更。称号は `modes.js` で `resultRecorded` を聞く。自動微調整の文言も、画面を出す前に消すよう直した（従来は後で消えていた）。
  - `tests/game-end.test.mjs` に順序の検査を追加。`npm run check` 成功（テスト 110/110）。`sw.js` のキャッシュ名は `trk-v2026.10.9-trk96`。ヘッドレスのブラウザは環境になく、実機・実ブラウザの表示は未確認（§7）。

- **（trk95 の記録）**：
- **リザルト画面が出ない問題の再修正（trk95）**：
  - 原因：`tickClock()` の終端ガードが、`video.paused`／`seeking` の早期 return より後にあり、終端付近で video が pause 済みだと実行されなかった。`main.js` のイベント側も `phase === "playing"` の場合だけを見ており、終端・pause・時計の判定が分散していた。
  - 終端・pause の処理を `game.js` に一元化。終端判定を早期 return より前に行い、ブラウザの `ended` 通知が欠落しても終端時刻を検知する。AUTO／MANUAL／TRUCK／ORBIT／STAGE／CATCH 共通。手動一時停止中は、実際に `video.ended` になった場合だけ結果へ進む。極端に短い音源を開始直後に終了扱いしないよう、終端許容幅は曲長に比例させる。
  - リザルト画面を記録保存より先に表示し、記録・履歴の保存に失敗してもスコア結果を描画する。短い無音区間終了・FAILEDも、phase を終端へ移した後で video を pause し、pause 合図との競合を避ける。
  - `tests/game-end.test.mjs` を追加し、pause 済みの終端・ended 通知・通常 pause・短い曲・全5モード／AUTO／MANUALを検査。`npm run check` 成功（`npm test` 109/109、Static 0 failure／0 warning）。実ブラウザ／実機の再確認は未実施（§7）。`sw.js` のキャッシュ名を `trk-v2026.10.9-trk95` に更新。
- **リザルト終端ガードの初回対応／軽量化設定欄の配置変更（trk94、終端処理はtrk95で再修正）**：
  - `tickClock` と `main.js` に終端ガードを追加したが、`tickClock` 側は `video.paused`／`seeking` の早期 return より後にあり、停止状態では実行されない欠陥が残っていた。trk95で処理を共通化し、動作を伴う回帰テストへ置き換えた。
  - 設定画面の右下にあった「🪶 軽量化設定（`#litePanel`）」を左列の「🩷 MMDマスコット（`#mmdPanel`）」のすぐ上に移動（この配置変更は維持）。
- **設定画面プルダウンと棚カウンターのコントラスト改善（trk94）**：
  - `.field` の外にある `#displayMode`（表示モード）と `#shortMode`（短縮）を含む全 `select` 要素に素の `select` スタイル（`padding:8px 10px;border-radius:10px;background:var(--ui-field);color:var(--ui-text);border:1px solid var(--ui-border);font-size:16px`）を適用し、暗いスキン28種で白地に白文字になる視認性問題を根本解消。
  - `#skinShelfCount` の `opacity:.6` を廃止し、`color:var(--ui-muted);font-weight:600` に変更して明るいスキンでのコントラスト低下（2.2〜3.2）を解消。
  - `tests/skin-contrast.test.mjs` に全 select 要素のスタイル適用および shelf counter のコントラスト回帰テストを追加。
  - `sw.js` キャッシュ名を `trk-v2026.10.9-trk94` に更新。
- **追補（trk93）**：SWの初回safeナビゲーション判定を強化し、キャッシュ名を `trk-v2026.10.9-trk93` に更新。汚染 `index.html`＋HTTPサーバー停止を使うオフライン回帰と360×800／800×360のstage幾何検査をブラウザースモークへ追加（実行はブラウザ未搭載のため未確認）。`#stage` をfixedに変更。軽量化中だけ音声解析の上限を10分にし、96MiB／通常20分と `liteNoAnalyze` を分離、スキップ理由を4言語化。44スキンのボタン／曲一覧補助文字とカスタムアクセントを静的WCAG計算で検査するテストを追加。`npm run check` 成功（Static 0 failure、Security 56、a11y 8、vendor 8、lite 123 assertions、node:test 101/101）、`git diff --check` 成功。axeの実DOM再現・実機測定ではない。
- **英語ガイド・3D部品（trk92）**：英語ガイドの全節を整備し、three.js系の3D部品をローカル同梱へ移行。CDN参照を除き、エラー文言も4言語で更新。英語の母語話者確認と実機での3D表示は未確認（§7）。
- **再レビュー対応（trk75〜77、trk90）**：IndexedDB・解析キャッシュ・名前空間・譜面生成・実行動作テスト。詳細は下の項目。
- **スキンの増量（trk78〜89）**：ゲーム画面 27 → 40、TVドック 30 → 36、棚 16 → 30、書斎 24 → 30、映像フィルター 65 → 70。見やすさ・生活・色覚配慮・ビビットの系統を追加。**✨ TRKエフェクト**（映像フィルターの 20 種）は固定（`tests/trk-effects-fixed.test.mjs`）。映像フィルターの分類「エフェクト」は「ムード・場面」に改名。**スキン数は減らしていない。**
- **最終検査（trk91・2026-10-09）**：`npm run check` 成功（Static 0 failure／0 warning、Security 55、a11y 8、vendor 8、node:test 94/94）、`node tools/globals-audit.mjs --compare` 成功、`git diff --check` 成功。ブラウザースモークは trk91 では未実行（§7）。
- **最終検査（trk90・2026-10-09）**：`npm run check` 成功（Static 0 failure／0 warning、Security 55、a11y 8、vendor 8、MMD・Study・lite checks passed）、`npm test` 93/93、`node tools/globals-audit.mjs --compare` 成功（classic scripts 45・宣言 1189・private 1009・public 180・衝突 0・global names 288・window経由の連携 25）、`node tools/check-repo.mjs`・`git diff --check` 成功。ブラウザースモーク `--write`／`--compare` とも成功。`--compare` は合成譜面10件のhash／キー集合が完全一致、実WAV譜面10件のキー集合一致・件数±5%、boot／未解決名／decode／page／click errors 0（84 clicks・6 scenarios）。
- **未確認**：実ブラウザでの見た目（§7 に記録）。中国語・韓国語の訳は、母語話者の確認をしていない。自然さに問題があれば issue で指摘してもらう方針。
- **次の候補**（§9）：棚・TVドックの自由な発想の案、実機での確認。

- **2026-10-09 — 4回目レビュー（48f4550・trk90）の残り3件への対応（trk91）：**
  - ① 静かな区間の上限を、density 比例式から難易度順の表へ変更（`CG_QUIET_CAPS`：初級15%・中級20%・上級25%・達人34%・RUSH40%）。初級が中級を上回る逆転が解消し、`DIFFS` の density と揃える必要もなくなった。
    - 実測：contrast の総数は 115→100（初級のみ）／212／459／514／894。静かな区間（0〜90秒）は 0.44／1.03／2.47／3.08／7.30 nps で、難易度順に厳密増加。
    - 旧方式、introChorus・flat の初級・中級、longRamp の±10% は変わらない。
    - テスト：density 一致の assert を外し、静かな区間の密度の単調増加を追加（`npm test` 94件）。初級の静かな区間の比の下限は 0.15→0.10（上限15%の表で約0.13。0 にならないことの確認で、仕様の数値ではない）。
  - ② 互換名の一覧を `tools/compat-names.json` へ移し、`check-repo` は文書の見出し・文言を読まないようにした。JSON を壊すと FAIL、文書の文言だけを変えても通ることを確認。`docs/ADDONS.md` は一覧を JSON 参照に変更。
  - ③ 静かな曲で上級と達人の Lv が並ぶ件は仕様どおりとし、`docs/guide/play.md` に「難易度名と Lv」の節を追加（Lv は峰の難しさ）。
  - ブラウザースモーク：合成譜面10件は node で同じ手順により再計算し、変わった `gen2/easy`（115→100、hash `18df8242…`）の1件だけを基準に反映した。他の9件は一致。Chromium がないため、`smoke-browser.mjs --compare` と実 WAV のデコード経路（gen2/easy の件数 ±5%）は未実行。
  - `sw.js` のキャッシュ名は trk91。
- **2026-10-08〜09 — 再レビュー（6150725→95c8afb）への対応（trk90）：** ① 静かな区間の候補上限を Hard density 基準の25%から難易度比例へ変更（formula は§2.3）。合成曲 `contrast` は Easy〜RUSHで115／212／459／514／894ノーツ、すべて隣接難易度で増加する回帰テストを追加。Master はLv10のままで、Lv12〜15の回復は別途未対応と明記。② ブラウザスモークの譜面比較を `synthAnalysis` 注入に分離し、実WAVのデコード／解析はエラーなし・件数±5%だけを検査。`--write`／`--compare` はともに成功（boot 0・未解決 0・合成譜面10件のhash／キー集合が完全一致・実WAV10件のキー集合一致と件数±5%・デコードエラー0・click error 0）。③ 古いwindow別名の全consumerを調べ、28件を削除、5件（`chartMeta`・`phase`・`prefs`・`stats`・`videoReady`）は凍結 `js/fx.js` の読者として保留。`docs/ADDONS.md` に期限超過（trk89）と段階削除（trk90）を記録し、`check-repo` が削除・保留・core正規名を照合。`docs/NAMESPACE-PLAN.md` はD/Eの現状・最新audit数・smokeの比較方式を更新。`spectrum.js`／`tv-dock.js` 等も正規の `core.*` accessor へ移行。④ `tests/core-safety.test.mjs` で実際のcore.jsから抽出したURLコマンド／safe-modeをVM実行し、`force=1`、確認・取消、`?factory`、設定とFXラック保存を検査。`check-security` の該当する綴り依存チェックをbehaviorテスト存在確認へ置換。`restoreCoreAlias` を使う他の静的検査は段階移行として残る。

- **2026-10-08 — 映像フィルターの分類名を変更（trk89）：** 「エフェクト」→「ムード・場面」（英：Mood & scenes／中：氛围·场景／韓：분위기·장면）。TRKエフェクトと紛らわしいため。分類の中身（ナイト・監視カメラ・ドリーム・フェード・ポスター・ソフト＋生活の 5 種）と内部 ID（`effect`）は変えない。TRKエフェクトの 20 種は変更なし。
- **2026-10-08 — ④映像フィルターの見直しと TRKエフェクトの固定（trk88）：** 計画書の④を見直し（水彩・墨は実装、既存と重なる 3 案は見送り、規則を追加）。**✨ TRKエフェクト**（`tv-rich.js` の 20 種、人物・アニメ・質感・スタジオ）は固定と決定。`tests/trk-effects-fixed.test.mjs`（新規 3 件）で ID・並び順・分類の人数を守る。棚の整合性（定義・並び順・CSS が同じ 30 種、かんたん表示の上位 6 種が並びに含まれる）を `tests/shelf-skins.test.mjs` に追加（テスト 88 件）。映像フィルターの分類名は trk89 で「ムード・場面」に変更済み。
- **2026-10-08 — 棚スキン 6 種（trk87）：** 色覚配慮の 3 種（青×橙＝Okabe-Ito の基本色、模様で見分ける＝縞・点・格子・破線、黄×黒の案内サイン）とビビットの 3 種（ポップアート、虹色ネオン、トロピカル）を追加。棚は 24 → 30 種。色だけに頼らない（模様・枠の太さ・外枠で区別）。`tests/shelf-skins.test.mjs`（新規 7 件）で、6 種の単色の文字と背景を 4.5:1 以上で検査。模様の指定は目視で確認が必要。`tools/check-repo.mjs` の期待値を 30 に更新。**未確認**：実ブラウザでの見た目、かんたん表示の並び。
- **2026-10-08 — 書斎の文字スキン 6 種（trk86）：** 付箋・便箋・日記帳・俳句の短冊・新聞の紙面（文筆・読書に追加）、楽譜の余白（自由な発想に追加）。書斎は 24 → 30 種。定義（`STUDY_THEMES`）、画面の選択肢（`index.html`）、4 言語の名前、CSS（`.study-text-stage[data-theme]`）を揃えた。`tools/check-study-room.mjs` の期待値を 30 に更新し、`tests/study-themes.test.mjs`（新規 6 件）で 6 種の本文と編集欄の対比を 4.5:1 以上で検査（テスト 75 件）。**未確認**：実ブラウザでの見た目（特に新聞の段の罫線と、楽譜の五線の間隔が文字の行と合うか）。
- **2026-10-08 — 棚スキン 3 種・映像フィルター 5 種（trk85）：** 棚に駅の伝言板（message）・郵便の仕分け棚（postal）・楽譜棚（score）を追加（棚 21 → 24）。映像フィルターに水彩のにじみ・墨の滲み・雨の窓ガラス・銭湯の湯気・障子越しの光を追加（70 種、分類は effect）。\n  **計画からの変更：** 計画書の映像案のうち「褪せたフィルム」「サーマル風」「夜間の撮影」は、既存の faded・thermal・night／nightvision と役割が重なるため見送り、代わりに生活の場面の 5 種を選んだ。`tools/check-repo.mjs` の期待値を 70／24 に更新。文字と背景の対比は 4.5:1 以上。**未確認**：実ブラウザでの見た目（特に映像フィルターの見た目と、伝言板の回転したタブ）。
- **2026-10-08 — 棚スキン 5 種（trk84）：** 工具箱・植物標本箱・薬箪笥・旅館の下駄箱・駄菓子屋の棚を追加（棚 16 → 21）。見た目は CSS の `#libPanel[data-lib-skin]` だけで作り、定義（`LIB_SKINS`）と並び順（`LIB_SKIN_ORDER`）に入れた。文字と背景の対比は 4.5:1 以上（最も低い薬箪笥のタブで 4.83）。`tools/check-repo.mjs` の期待値を 21 に更新。**未確認**：実ブラウザでの見た目、かんたん表示での並び。
- **2026-10-08 — TVドックのスキン残り 3 種（trk83）：** 冷蔵庫の扉（fridge）・金魚鉢（bowl）・洗濯機の窓（washer）を追加（TVドック 33 → 36、飾り 31 → 34）。
  **重要な訂正：** 飾り（`.tvDeco`）は機器の全体ではなく、画面と操作ボタンの間の高さ約 44px の帯です。trk82 の 3 種（車内モニター・船の丸窓・提灯）は全体に重なる想定で書いていたため、trk83 で帯の中に収まるように直しました（車内モニターの扉の飾りは削除）。今回の 3 種も帯の中の形で作りました。**未確認**：実ブラウザでの見た目。
- **2026-10-08 — TVドックのスキン 3 種（trk82）：** 車内モニター（train）・船の丸窓（porthole）・提灯（lantern）を追加（TVドック 30 → 33）。飾りは既存の仕組み（`buildDeco` の分岐＋ CSS の `#tvDock[data-skin]`）に足し、カスタムTVの飾りの選択肢にも入る（飾りは 28 → 31）。権利：色と図形だけの自作。特定の鉄道・船・製品の意匠は使わない。**未確認**：実ブラウザでの見た目（提灯の紐と飾りの位置は、`.tvDeco` の overflow で欠けないよう調整したが、見た目の確認が必要）。`npm run check` 通過（テスト 69 件）。
- **2026-10-08 — ゲーム画面スキンの残り＋ UX の 4 か国語確認（trk81）：** 水墨・楽譜・ドット絵の夜・霧の森を追加（総数 40 → 44）。`tests/skins-access.test.mjs` に追加分のコントラスト検査（テスト 69 件）。
  4 か国語の確認（機械的な検査、約 1,617 キー × 4 言語）：キー数は全言語で揃った。英語の欠落 6 件（音色プリセット名）を追加。中国語・韓国語の文中の「・」（日本語の中点）を「·」に置換（111 箇所）。中国語の仮名の残り（「Lat式ミク」「あいうえお」）を訂正。差し込み記号（{n} など）は全言語で一致。抜き取り約 90 件を読んだ範囲では概ね自然。韓国語の引用符の一部が直線の ' のまま（未修正）。**母語話者による全件の確認は未実施**。
- **2026-10-08 — 生活のスキン 2回目（trk80）：** 駅のホーム（夕暮れ）・台所の朝・商店街の夕暮れを追加（生活系は計6種、総数 37 → 40）。`tests/skins-access.test.mjs` の生活系の期待一覧を更新（新規の検査は追加なし。npm test は 68 件のまま）。
- **2026-10-08 — 生活のスキン（trk79）：** 生活場面のテーマを 3 種追加（カテゴリ `life`・表示名「生活」を4言語で追加）：雨の窓・夜の銭湯・障子の光。すべて自作の配色（素材・画像なし）。総数 34 → 37（`check-repo` の期待値を更新）。`tests/skins-access.test.mjs` が生活系の文字のコントラストを同じ基準で検査（形と輝度の検査は色覚配慮の要件なので生活系は対象外）。**未確認**：実ブラウザでの見た目、韓国語・中国語の文言の母語話者による確認。
- **2026-10-08 — 見やすさのスキン（trk78）：** ゲーム画面スキンに 3 種を追加（`js/data.js`、カテゴリ `access`・表示名「見やすさ」を4言語で追加）。ハイコントラスト（黒地・黄とシアン）、色覚にやさしい暗め／明るめ（Okabe & Ito の青と朱色の組み。明るめは輝度の差を広げた）。ノーツは丸と菱形で形も変え、色だけに頼らない。総数 31 → 34（`check-repo` の期待値を更新）。`tests/skins-access.test.mjs`（6件）が WCAG のコントラスト（本文 4.5:1、ハイコントラストは 7:1）、ノーツの形の違い、輝度の差、4言語の表示名を検査。テストの検査で、明るめの2色が白黒で区別しにくいと分かり、配色を直した。**未確認**：実ブラウザでの見た目（この環境に Chromium がない）、韓国語・中国語の文言の母語話者による確認。
- **2026-10-08 — 名前空間：IIFE 冒頭の別名（レビュー4・trk77）：** 各 IIFE の先頭に `const core = window.Trk.core;` を置き、本文の `window.Trk.core.X` を `core.X` にした（32 ファイル、約 6,000 箇所。`core.js`・凍結の `fx.js`／`fx-presets.js` は対象外）。別名は同じオブジェクトを指すので、getter／setter の挙動は変わらない。読み込み順は `core.js` が先（別名を作るのは IIFE 実行時で、`core.js` より前に読まれるファイルは使わない）。構文・AST で置換したので、コメント・文字列には触れていない。**静的検査は別名を元の綴りへ戻して照合する**（`tools/lib/js-source.mjs` の `restoreCoreAlias`。check-repo／check-security／check-a11y／check-lite／check-study-room／check-mmd／globals-audit が使う）。戻した結果は変換前の HEAD と 32 件すべてビット一致（`/tmp` の往復検査）。棚卸しの数（1188／182／316、重複 0）は変わらない。**未確認**：実ブラウザでの起動（この環境に Chromium がない。`tools/smoke-browser.mjs` で別途確認）。
- **2026-10-08 — 再レビュー（b7d88ad→6150725）の対応（trk75・trk76）：** ① 解析キャッシュを LRU 化（読み出しで `savedAt` を更新。テスト2件追加）。② `media.js` のコメント2件を修正（既定は `"2"`、decodeAudioData は再サンプル後の長さは減るがピークは減らない）。③ 静かな長い区間（レビュー1）：絶対音量ゲート（区間の平均音量が曲の最大の6%未満なら候補数の25%まで）を `chart-gen.js` に追加。合成曲 contrast の上級の静かな区間は 3.9→2.5 nps（Lv 10→9）。導入部（introChorus の 0〜30秒）・flat・silentLead は変わらない。**副作用**：contrast の上級・名人の総数が 562→459、768→459 に減る（盛り上がり側が候補の上限 7.9 nps に張り付くため）。テスト3件追加・1件の判定を変更（静かな区間の方が低いことを方向と下限で判定）。④ 互換名の廃止予定（レビュー4）：`docs/ADDONS.md` に 33 件を予告（trk76 から。trk76 から公開版を2回重ねた版で削除）。`tools/check-repo.mjs` が core.js の互換名と一覧の一致を検査。`const core` の別名導入は後回し（§9）。
- **2026-10-08 — 今回の作業のまとめ（マージ前）：** ① IndexedDB：容量計算の索引の取り違えを修正（`5c93ef5`、`tests/idb.test.mjs` 13件）。② 解析結果のキャッシュを確定（`0761f72`、ヘッドレスで2回目のデコード0回・譜面一致・セーフモードは書かない）。③ 項目6：「📁 開く／📤 共有」の説明行（`15ea669`）。④ Loop Lab：区間の 🎬 で映像を書き出し（`e8fae4d`、開発者表示の中だけ）。⑤ 📺 TVドックの設定：壁掛け・並び替え・5枠化の3チェック、既定はくわしいが開いた状態、3つとも OFF（`04fb26e`）。⑥ Issue：#21・#22・#24・#25 を修正済みとして閉じ、#23 は安定版の追跡項目として閉じた。
- **2026-10-08 — 残りの低優先（レビュー低）と軽量化の確認：** ① 見出しの飛び h1→h3 を解消（曲リストの見出しを h2、見た目は同じ）。② devDependency の typescript は削除せず注記（Capacitor CLI が `capacitor.config.ts` を読むのに必要。`docs/android.md`）。③ 実機確認の Issue フォーム（`device_check.yml`）。④ 軽量化の一通りの確認で、PC の自動モードでプリセットを選んでも働かなかった不具合を直した（プリセットを選んだら「オン」）。⑤ 解析キャッシュ（IndexedDB `trk_analysis_cache_v1`）を追加：保存は rms・onset・ratio の配列と数値だけ（PCM なし）。ratio を入れたのは、既定の譜面作り方が ratio を使い、外すと譜面が変わるため（利用者が選んだ）。
- **2026-10-08 — Service Worker（レビュー7・trk74）：** ハッシュ固定の vendor（`assets/vendor/`、100 ファイル）だけを cache-first にした。キャッシュの中身は、`sw.js` の `VENDOR_PINS`（`tools/vendor-lock.json` の SHA-384、`tools/sw-vendor-pins.mjs` で生成）と合うものだけ使う。合わなければ通信し、オフラインでは 503。セーフモード（`?safe=1`）はキャッシュを読まない（従来どおり）。あわせて、セーフモードの判定が効いていなかった既存の欠陥（当時の `SECURITY.md` ではF-20、2026-10-09の現行一覧ではF-19に統合）を直した：ナビゲーションの要求の `event.clientId` は空なので、`event.resultingClientId` を使う。確認：check-repo の検査（逆検証 5 件とも失敗）、headless（SW の CDP で通信件数）：2回目の取得は通信 0、偽物は拒否して取り直し、オフラインの偽物は 503、オフラインの正しいキャッシュは 200、セーフモードは通信し、オフラインは 503。修正前の 1 行に戻すと、セーフモードのオフラインが 200 になることも確認。
- **2026-10-08 — 入口の整理 その3（レビュー6・trk73）：** 「一部／要確認」の4件を判断した。タブ帯の ⚙（`tabSettingsMenu`、長押しと同じメニュー）、スキンツールの「⚙ くわしい設定」（`openSpecSettings`、長押しの判定 `typeof openSettings` を除去して、長押しでも設定を開くようにした）、曲リストの見出しの「📚 書斎を開く」（`studyOpenBtn`）を付けた。3つとも `moreBtn`（設定 showMoreBtns で隠せる）。Esc は設定の「🛟 緊急復旧」→「セーフモード」が既存なので変えない。check-repo に検査を追加（逆検証 3 件とも失敗を確認）。headless の probe（⚙ でメニュー、書斎ボタンで開く、⚙ くわしい設定で specPanel が開く、設定オフで3つ消える）、ページエラーなし。
- **2026-10-09 — 英語ガイドの全節（trk92）：** `docs/guide/en.md` に、日本語版の全節（start・play・controls・appearance・sound・spectrum・study-room・packs・mobile・environment・mods・files・security・credits）の英訳を追加した。目次つき。リンクは全件解決を確認。`appearance.md` の MMD 確認の文言（CDN）も同梱の表現に直した。英語版は日本語版の翻訳で、正は日本語版（§10 の項目）。**未確認**：英語の表現の母語話者による確認。
- **2026-10-09 — 残りの注意点の整理（trk92）：** ① 英語ガイド `docs/guide/en.md` に「Difficulty names and Lv」の節を追加（日本語版 play.md と同内容）。② 3D部品（three.js・three-vrm・three-mmd-loader）は `assets/vendor/` に同梱し、importmap もローカルを指す（CDN へ接続しない）。古い記述を直した：`js/mmd.js` の注釈、`docs/android.md` の制限4、MMD の確認・エラー文言（4言語。「CDN」→「3Dの部品」、オンラインへの案内を削除）。③ `sw.js` のキャッシュ名を `trk-v2026.10.9-trk92` に更新。確認：`npm run check` 全件通過（テスト 94/94）、`git diff --check`。ヘッドレスのブラウザは環境にないため、文言の表示と MMD の読込は実機で未確認（§7）。
- **2026-10-08 — 入口の整理 その2（レビュー6・trk72）：** 表示の段階を入れた。設定「表示の並び」（かんたん＝既定・おすすめ順／全部＝従来の順）で、棚スキンの上位6つ（プレーヤー・カセット・レコード・ノート・カラオケ・レトロ）を先頭にし、映像フィルターはカテゴリとプリセットの並びを変える（`libSkinOrder()`・`tvGroups()`・`tvPresetsOf()`。数は変えない）。映像フィルターは起動時に組み立てるので次の読み込みで反映。設定「🔧 開発者表示」（既定オフ）で、Loop Lab（クイック・保存・プリセット。A-B の基本操作は残す）と投稿者ツールの行を隠す。**trk71 の欠陥を修正**：▶ が `window.openMedia`（存在しない名前）を呼んでいた → `window.TrkMediaPlayer.open()`。check-repo に「表示の並び・開発者表示」の検査を追加（逆検証 3 件とも失敗を確認）。ガイド `appearance.md` を更新。`globals-baseline` を宣言 1173 に更新（意図した追加 1 件）。確認：npm run check、smoke --compare（boot 0・未解決 0・譜面 10 一致・クリックエラー 0）、headless の probe（表示の並び・開発者表示・再読み込み保持・投稿者ツールの行・ループ・ラボ・▶ の実クリック、ページエラーなし）。**カスタムラボの2入口を開発者表示へ**（「🎨 カスタムTVスキンを作る」・「＋ スキンを追加・編集」）。**譜面作成は既存の入口ではなく新機能の案**（§9）。英語ガイド `en.md` は未更新（※ 2026-10-09 に「難易度名と Lv」の節を追加し、2026-10-09 の後続作業で全節を追加した）。実機未確認（§7）。
- **2026-10-08 — 入口の整理 その1（レビュー6・trk71）：** 長押しでしか開けなかった2つに、見えるボタンを付けた。① 曲の行の 🎶（`js/library.js`：曲のプロフィール）、② テレビの「くわしく」欄の「▶ メディアプレーヤーを開く」（`js/tv-dock.js`：電源の長押しと同じ `openMedia`）。長押しは残す。設定「👆 長押しの代わりのボタンを出す」（`showMoreBtns`、既定はオン）で両方を隠せる（`body.noMoreBtns`）。文言は4言語。ヘッドレス確認：🎶でプロフィールが開く・▶で `openMedia` が呼ばれる・設定で隠れる／戻る（ページエラーなし）。検査：配線の有無（逆テストで失敗を確認）。洗い出しは `docs/LONG-PRESS-AUDIT.md`。
- **2026-10-08 — README の分割（レビュー5）：** README を約 98KB から約 6KB に絞った（3ステップ・5つのプレイ方法・関連資料・感想・ライセンスの要点・英語の要約）。くわしい説明は `docs/guide/`（目次 `index.md` ＋ 14 ファイル、英語全文 `en.md`）へ移した。移動の際は、見出しを一段上げ、相対リンクを直し、全リンク（108件）が解決することを確認した。検査：内容を見る検査は README と `docs/guide/` を合わせて読む（`readReadme()`）。リンクの有無を見る検査（privacy・credits・pack-format・SECURITY・QUALITY-CHECKS）は README 本体で見る。新しい検査：README は 12KB 以下、`docs/guide/` の全ファイルは目次に載る（両方とも逆テストで失敗を確認）。GIF は未追加（録画が必要）。公開コードは変えていないため、キャッシュ名は trk70 のまま。
- **2026-10-08 — 名前空間 段階 E（レビュー4）：** `docs/ADDONS.md` §0 に、使ってよい窓口（`api`・`TrkAddons`・`TrkFX`）と内部（`window.Trk.*`・旧来の大域名・即時関数の中の名前・内部イベント）を分けて明記。`api` の鍵が文書に全て載っているかを `tools/check-repo.mjs` で検査（逆テストで失敗を確認）。文書の誤り（`tvSkin`→`skin`）と不足（`api.id`・`api.apiVersion`・`TrkAddons.register`・`docs`）を修正。公開コードは変えていないため、キャッシュ名は trk70 のまま。
- **2026-10-08 — 名前空間 `screen` の決定（レビュー4・trk70）：** 利用者の選択（c）により、`window.screen`（ブラウザ標準）の定義を `js/core.js` から外した。`window.Trk.core.screen` は残す（内部の画面状態の読み書き先）。検査 `tools/check-repo.mjs` に「`js/core.js` が `window.screen` を定義しない」を追加（定義を戻す逆テストで失敗を確認）。大域の名前は 317→316。監査の `public` 316→181 は、D の書き換えで裸の参照が `window.Trk.<領域>.X` に移ったための見え方の変化（宣言数は変わらず 1171）。スモーク OK、`npm test` 44/44、overlay・regress のヘッドレス確認 OK。
- **2026-10-08 — 譜面生成（レビュー1）：** 自動譜面を `js/chart-gen.js` の純関数へ分離。旧方式はca84a19の出力と140件ビット一致（ゴールデン）、新方式（`chartGen` "2"）は局所正規化・8小節区間配分・冒頭無音の判定の改善。`npm test` を追加。既定を新方式へ変更し、旧方式の記録に印を付けた。
- **2026-10-08 — 名前空間 D 段階（レビュー4）：** 領域ごとに `window.Trk.<領域>` へ登録し、呼び出し側を書き換える（AST で判定、凍結ファイルは書き換えない）。旧名の `window.X` は別名として残す。第 1 段階は chart（`buildChartNotes`・`cgEstimateLevel`・`cgAllocate` を登録、`js/media.js` の 2 箇所を書き換え、`trk57`）。第 2 段階は pad（`padBack`・`updatePadUI`、書き換えなし、`trk58`）。第 3〜5 段階は lite（`trk59`）・main（`trk60`）・custom（`trk61`）。custom の追補（`trk62`）：代入の左辺が書き換えられていなかった分（`verified.js` の 4 箇所）を直した。第 6〜9 段階は media（`trk64`）・data（`trk65`）・play（`trk66`、登録は render.js の末尾）・modes（`trk67`、登録は catch.js の末尾）。第 10 段階は core（`trk68`、116 名・書き換え 6013 箇所）。Study の別名 `window.Trk.study`（`trk69`）。11 領域の登録は完了。`screen` の扱いは未決（利用者に確認）。登録の検査は `tools/check-repo.mjs` の `TRK_REGISTRARS`。
- **2026-10-08 — 名前空間の回帰修正（レビュー4・B段階の欠陥）：** 後から読み込まれるファイルが代入で差し替える関数（`renderLib`・`installPackFile`・`chartToData`・`showJudge`・`activeMods` など計14件）は、B段階で窓に値のコピーとして載っていたため、ファイル内部の呼び出しに差し替えが届かなかった（例：`verified.js` の `renderLib` 差し替え＝一覧の ✔ 表示は、ライブラリ内部の再描画では働かなかった）。窓の名前を get/set のアクセサにして解消（`trk55`：5件、`trk56`：残り9件。計14件の関数）。ヘッドレスChromiumで、窓の差し替えが内部の `renderLib` 呼び出しに届くこと（旧版 `ca84a19` と同じ 1 回）を確認。`tools/check-repo.mjs` に検査を追加し、アクセサを値のコピーへ戻すと落ちることを確認。
- **2026-10-08 — 名前空間 B 段階（レビュー4）：** 他から使われない名前を、ファイルごとに即時関数で包んだ（18ファイル、コミット `14393f9`〜`dc6ec0f`・`c322526`〜`1122f98` の間）。公開名は `window` に据え置き（`let` は get/set）。包んだあと、スモーク `--compare`（譜面10件・未解決の名前0）、`npm run check`・`npm test` はすべて通した。監査は包みの中の宣言も数えるように直した（大域に残る名前：1169→317）。**未確認（HANDOFF §7 へ）：** 実機（Android Chrome）での実曲の操作・音・画面は未確認。スモークは押したボタンの経路だけ。`screen` は標準の `window.screen` と同じ名前で、段階 D で改名する。
- **2026-10-08 — 名前空間 C 段階（レビュー4）：** 書斎・メディアプレーヤー・シンスの開閉の旗（旧 `window._trk*Open`）を `window.Trk.overlay`（`set`・`is`・`any`）に集約。読み手21箇所・書き手7箇所を書き換えた。凍結の `js/fx.js` は書き換えず、読み取り専用の互換アクセサ `window._trkStudyRoomOpen` を core.js に残した（fx.js の 1 箇所が読む）。検査（`check-study-room`・`check-repo`）を新しい書き方に合わせ、旧い旗が残ると落ちる検査を追加（旧コードで落ちることを確認）。ヘッドレス Chromium で開閉の反映を確認。**未確認（HANDOFF §7）：** 実機での書斎・シンスの鍵止めの体感。
- **2026-10-08 — 名前空間の準備（レビュー4）：** 棚卸し `tools/globals-audit.mjs`（宣言1169件、private 853／public 316、衝突0、window 経由の連携26）、実ブラウザのスモーク `tools/smoke-browser.mjs`（譜面10ケースのハッシュ・未解決の名前・ボタンのクリック）の基準を作成。計画は `docs/NAMESPACE-PLAN.md`。コードの動きは変えていない。
- **2026-10-08 — 曲名の照合（レビュー3）：** `plTitleKeys` などを `js/title-match.js` に切り出し、`tests/title-match.test.mjs`（14件）で `08_sometimes.fla`↔`08 sometimes`、SEARCH LIGHT↔SEARCH RIGHT、メモ照合、同名の取り違えを入出力で検査。変異テストで検出を確認。
- **2026-10-08 — 解析の上限（レビュー2）：** 音声解析の省略に長さ（20分）の条件を追加（`ANALYZE_MAX_SEC`）。容量超過の表示キー `analysisSkipped` が未定義だったため、4言語で定義し直した。
- **2026-10-08 — 書斎：** 本棚フォルダ／ドラッグ移動／手動順序／表示状態／ナビゲーションキー、テキストのコピー編集・自動保存・安全な新規コピー書き出し、24種の文字スキンを追加。4言語と静的回帰検査を更新。実ブラウザ・タッチ確認は未実施。
- **2026-10-08 — 公式カタログ：** VALORANT、Arknights、Genshin、OJ／SAM、Gakumas、LoL、Blue Archiveの公式リンク・権利注記・fixture／回帰検査を更新。各一覧の範囲と権利条件は§2.1を参照。
- **2026-10-07：** PR #31で集める棚・trk階層プレイリストを整備。PR #32でFIRST SPARK手づくり譜面と軽量化拡張を追加。
- **2026-10-06〜07：** PR #18/#19/#26/#27でvendor同梱、セキュリティ／アクセシビリティ検査、設定・パック容量検証を拡張。

長い旧 `NEXT_SESSION_HANDOFF.md` は本書へ統合済み。過去の細かな実装履歴・PR差分はGit履歴、検収記録は `docs/SECURITY.md`／`docs/QUALITY-CHECKS.md`、利用者向け仕様は `README.md`（概要）と `docs/guide/`（くわしい説明）を参照する。


## trk158整理時に移した検証記録

2026-10-14にHANDOFF §6の旧記録を移動。節番号（§2／§4／§6／§7）は記録当時のHANDOFFを指します。最新検証はHANDOFF §6を参照してください。

- **trk158（ミカのAria・日本語ソロ／参加曲、2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **369/369**）、`git diff --check` 成功。Ariaの3項目、日本語の4項目、公式名・媒体・URL・全員の簡略クレジット、4言語ガイド、保存／再読込・削除尊重を検査。`tools/e2e-title-match.mjs` はChromium 153で全項目成功：Classic・既存BA・kiss angelに加え、Ariaの音源2曲（韓国語名でも一致）、伴奏と本編名WAVの拒否、再起動後の条件保持、日本語3曲の所持行化とShort／同名音声でMVが埋まらないことを確認。ページ例外0。未生成の任意OST manifestの404は4件を別記録。**合成WAVを使った照合・保存の検査であり、実曲の聴取や実動画再生、Android実機の確認ではない。**

- **trk157（ミカ曲の5項目・2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **362/362**）、`git diff --check` 成功。`tests/bluearchive-mika.test.mjs` と `tests/trk-playlists.test.mjs` で公式ページ記録との5項目の一致、既存OST225曲の維持、言語・媒体・Short・無印の取り違え防止、媒体条件の保存／再読込・不正型の除去、4言語ガイド、カスタム情報保持・削除尊重を確認。`tools/e2e-title-match.mjs` はヘッドレスChromium 153で成功：新リストの5灰色行、合成WAV3曲だけが所持行になること、PV名を付けたWAVがPVを埋めないこと、再起動後の媒体条件維持。ページ例外0（未生成の任意OST manifestの404は別記録）。**実曲の聴取・実動画の取り込み／再生・全地域でのリンク利用は未確認**。

- **trk156（ブルアカの曲名照合・2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **351/351**）、`git diff --check` 成功。追加30テストで実カタログ225曲に対して対象だけに当たること、別曲・数字・作者・編曲・版の違いを拾わないこと、複数候補の拒否、元の曲名優先、照合メモ、共有取り込みへの非波及を確認。`tools/e2e-title-match.mjs` もヘッドレスChromium 153で成功：Classicの既存確認に加え、ブルアカVol.1で装飾付きのConstant Moderato／Daily Routine 247だけが灰色→所持行になること、作者違いの拒否、元のファイル名維持・選曲／デコードを確認。ページ例外0（未生成の任意OST manifestの想定内404は2件を別記録）。合成WAVを用いた検査であり、購入音源・YouTube由来の実ファイル・m4aデコード・スマホ実機・聴取は未確認。

- **trk155（曲名照合・2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **321/321**）、`git diff --check` 成功。追加26テストで、Musopenの利用者提供名と空白・句読点・短調表記、作品番号・楽章・調違いの拒否、Classic全体で対象1項目だけに当たること、新規／保存済みClassicへの別名反映、保存済みwish更新→照合→所持曲への重複なし追加、共有取り込みの一意性・サイズ条件を確認。**ヘッドレスChromium 153**でも `tools/e2e-title-match.mjs` 成功。利用者提示名を付けた合成WAVを曲追加の経路へ入れ、保存済みClassicの別名更新、灰色→所持行、選曲・デコード、別作品番号／別楽章の拒否、フリーズ尊重、モバイル幅360×800、再起動後の照合・重複なしを確認。ページ例外0（未生成の任意OST manifestの想定内404は2件を別記録）。**Musopenの実ダウンロード音源・PC／Android実機・実際のフォルダ選択は未確認**。

- **trk133〜135のマージ前確認（2026-10-14）**：書斎の設定ボタン3か所（上部 `studyHeaderSettingsBtn`／本棚 `studyShelfSettingsBtn`／読書見出し `studySettingsBtn`）をヘッドレスChromium 153で実際にクリック／タップし、**83/83項目成功・ページエラー0**。
  - **PC 1200×850**：未選択（上部・本棚）、画像と文章の閲覧中（3入口すべて）、本棚非表示（未選択では上部、閲覧中では上部・読書見出し）、Enter／Spaceでの起動、Esc／閉じるボタン／背景クリックでの終了を確認。
  - **モバイルエミュレーション 360×800／800×360**：実際のブラウザのタップイベントで同じ入口の開閉を確認。全サイズで設定中の背面 inert、閉じた後の起動ボタンへのフォーカス復帰、別の入口から開き直してもチェック状態を共有することを確認。
  - **最終再実行**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **250/250**）、`git diff --check` 成功。`tools/smoke-browser.mjs --compare` 成功（boot・未解決・decode/click error 0、譜面10件一致、mobile/safe-offline OK）。ブラウザのテストはローカルHTTP＋NSS/NSPRスタブ、生成したテスト用画像・文章と使い捨てe2eはリポジトリ外。**スマホ実機でのタップ・ピンチや端末固有の全画面動作まで確認済みとは扱わない**（§4-9）。

- **trk135（全画面フィット）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **250/250**）。`git diff --check` 成功。`tools/smoke-browser.mjs --compare` 成功（boot・未解決・decode/click error 0、譜面10件一致、mobile/safe-offline OK）。`tests/study-settings.test.mjs` に2件追加（先頭・初期オフ・厳密boolean・保存／表示倍率と保存倍率の分離・強制中の倍率変更抑止・終了後の復帰・縦読みの同期）。ヘッドレスChromium 153のe2eで、初期オフ、235%の拡大維持、オンで縦長・横長・小画像がはみ出さず表示、キー・Ctrl+ホイールでもフィット維持、ネイティブ全画面終了で235%へ復帰、CSS代替の見開き、縦横リサイズ（360×800／800×360）、縦読みの各ページフィットとスクロール、再読込で設定保持・保存倍率235%のまま、ページエラー0を確認。**実機のピンチ・回転・全画面切り替えは未確認**。

- **trk134（未選択でも設定・最後で閉じる選択）**：`tests/study-settings.test.mjs` に2件追加（未選択・本棚非表示でも上部から設定／閉じる設定の既定値・型検証・両方向の保存）。`tools/check-study-room.mjs` のVM検査に単ページ・見開きの閉じるオン／オフ、オフでも途中はページ送り・先頭PageUpは閉じる、オンでもrepeatでは閉じないことを追加。
  - `npm run check` 成功（Static 0 failure／0 warning、`node:test` **248/248**）。`git diff --check` 成功。`tools/smoke-browser.mjs --compare` 成功（boot・未解決・decode/click error 0、譜面10件一致、mobile/safe-offline OK）。
  - ヘッドレスChromium 153のe2eで、上部入口（未選択＋本棚非表示）、初期オン、オフ時に最後の下端で停止して全画面維持、オンへ戻して押し直すと本棚へ、押しっぱなし停止、再読込でオフを保持、360×800／800×360の設定表示を確認。ページエラー0。実機での新しいチェックボックスの操作は未確認。

- **trk133（書斎の設定パネル・等倍でも画像の端へ）**：`tools/check-study-room.mjs` のVM検査に100%／50%／見開きでの端移動と着地を追加。`tests/study-settings.test.mjs` に4件（既定値・旧設定移行・型検証・保存／キーの振り分け／設定中の操作遮断・Tab・Esc・フォーカス復帰／項目の単一性とボタン位置）。`npm run check` 成功（Static 0 failure／0 warning、`node:test` **246/246**）。`git diff --check` 成功。
  - **ヘッドレスChromium 153（ローカルHTTP、NSS/NSPRスタブ）**：使い捨てe2eで、本棚入口・設定の位置・等倍の縦長画像で端へ→次ページ上端→前ページ下端・押しっぱなし停止・本の最後で押し直して全画面を終了し本棚へ・設定内のキー割り当てとEscで割り当て待ちだけ解除・設定オンで直接ページ送り・本棚を隠したまま設定・再読込で設定保持・360×800／800×360でパネル内スクロールと閉じるボタンの可視性を確認。ページエラー0。`tools/smoke-browser.mjs --compare` も成功（boot 0・未解決0・譜面10件一致・decode/click error 0・mobile/safe-offline OK）。**実機未確認**（§4-9）。

- **trk132（外部レビュー第4弾への対応。📦パックの切り替えと、MOD付きで遊んだ後の書き出し）**：`npm run check` 成功（**Static 0 failure／0 warning、Security 58 check、a11y 8 check、vendor 100 module、`node:test` 242/242**）。`git diff --check` 成功。内容は①スキンを持つパックAからスキンを持たないパックBへ切り替えたときの復元②Aを使っている間に自分で変えた値の引き継ぎ（`packRebase`）③MOD付きで遊んだ後の書き出し（`chartToData` の `origLane`）④`packSnapshot` のコメント訂正（§7）。
  - 新しい回帰テストは4本（`tests/chart-key-mods.test.mjs` 1本・`tests/pack-unapply.test.mjs` 3本）で **238→242件（+4件）**。
  - **どれも修正前のコードでFAILすることを確認**：`n.origLane ?? n.lane` を `n.lane` に戻すと1件（書き出し）／旧 `deactivatePack`（無条件に `shadow` へ移す形）をVMで動かすと、切り替えの場面で `sakura` を期待したテストが落ちる（旧関数の結果は `shadow` のまま・`applied.skin` が残る＝レビューの指摘どおり）／`packRebase` を呼ばない形では切り替えの2件が落ちる。
  - `tools/check-security.mjs` の配線検査（`packPrev` の形）を `if (!restore) { packSnapshot(); packRebase(); }` に追随（58 check のまま）。
  - `tools/check-repo.mjs`：trk132のブロック（`packRebase` が「利用者が自分で変えた項目だけ」を `prev` へ取り込んで `applied` から外すこと・切り替えの前に呼ぶ配線・パックのスキンを消すときは退避したスキンへ戻して `applied.skin` を外すこと・`chartToData` と `chartKeyOf` が同じ `origLane` を読むこと・`meta name="description"`（検索結果）と `og:description`（SNSカード）が同じ文面であること）を追加し、**わざと壊す4通りでFAIL**。
  - **実ブラウザ（Chromium 153 headless）でも確認済み**（このコンテナで NSS/NSPR のスタブを作って実行。手順は下の「ブラウザ」の行）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK、`tools/smoke-game-end.mjs` は MANUAL・AUTO とも PASS。使い捨てe2e（リポジトリ外・17項目・**17/17 PASS**）で、①MIRROR／RANDOM の後に `chartToData` が元のレーンを書き出す（`fx.js` の包みを通した実経路）②利用者が sakura を選んでいる状態でスキン付きパックA→スキン無しパックBへ切り替えると **sakura へ移り**、Bを外しても sakura のまま・触っていないエフェクトの強さは 1.5 へ戻る・`packPrev` は使い切って消える（旧版 `custom.js` で走らせると ②-4〜②-7 がFAIL＝レビューの指摘どおり `shadow` へ飛ぶ）③Aを使っている間に自分で選んだ daylight が「戻る先」になる（旧版は `shadow` のまま＝FAIL）——を確認。①も旧版 `media.js` ではFAILすることを確認。**実機（PC・Android）での確認は未実施**（§4-12の⑧⑨）。
  - main へは **PR #59** で反映（2026-10-13）。
- **trk129〜131（外部レビュー第1〜3弾への対応。中心は安全・堅牢化）**：`npm run check` 成功（**Static 0 failure／0 warning、Security 58 check、a11y 8 check、vendor 100 module、`node:test` 238/238**）。`git diff --check` 成功。**他者のファイルでタブが固まる問題の除去**（trk129＝F-33：共有譜面JSONの `bpm` を 0 か 1〜1000 に限定し、描画ループ3か所でも確認。trk130＝F-34：📥共有プレイリストを**読む前に**4MiB上限）が中心で、ほかに ↕の並べ替え・共有プレイリストの曲名照合・📦パックを外したときの復元を行いました（内容は §7）。trk131は文面（`og:description`）の差し替えだけで、検査結果は同じ。main へは PR #58 で反映。
  - 新しい回帰テストは5本：trk129が `tests/chart-import-bpm.test.mjs`・`tests/chart-key-mods.test.mjs`、trk130が `tests/trk-move-order.test.mjs`（5件）・`tests/playlist-import.test.mjs`（4件）・`tests/pack-unapply.test.mjs`（7件）で、**222→238件（+16件）**。
  - **どれも修正前のコードでFAILすることを確認**：media.js／render.js を戻すと2件（bpm）／`n.origLane ?? n.lane` を `n.lane` に戻すと2件／↕の旧版に戻すと3件／取り込みの上限判定を消すと1件／ゆるい照合を「最初の候補」にすると1件／`packRestoreSettings()` の呼び出しを消すと1件。
  - `tools/check-repo.mjs`：trk129のブロック（`PL_FOLDER_MAX`＝40と `core.js` の `slice(0, 40)` の一致、`plFolderRoom` の境界＝40個で不可／39個で可、`plFolderTrim` が固定棚を残すこと、作成の3か所の上限チェック、`plFolderLimit` の4言語、🎭棚の戻し＝こわれた形だけ・一度きり・利用者の配置を守る・`trkEndfieldTidy1` 前は触らない。Endfieldの改名検査＝旧名4種から改名・利用者が付けた名前は触らない・fixtureの名前が24文字以内）を追加し、**わざと壊す4通りでFAIL**。trk130のブロック（↕の中身と挟み込み・呼び出し6か所・ボタンの端/ABC・📥の上限→読み込みの順・4言語・表記ゆれの一意照合）を追加し、**わざと壊す5通りでFAIL**。
  - `tools/check-security.mjs`：F-33（`bpm` の範囲と3か所のループ）・F-34（プレイリストの上限→読み込みの順と4言語）・`packPrev` の形を追加（**わざと壊す3通りでFAIL**。58 check）。`docs/SECURITY.md` に F-33・F-34 の行と「各形式にそろっている」行を追加。
  - **実機・実ブラウザでの確認は未実施**（§4-12）。
- **trk128（Endfield整頓）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` 218/218）。`git diff --check` 成功。`tools/check-repo.mjs` の🛰️ブロックに、シリーズ全13リストの並び検査（`seriesPlaylistOrder`）、旧名の改名検査（Vol.1＝最古名＋24文字切り名＋trk110フル名／Vol.2＝trk110フル名＋24文字切り名）、一回限りの整頓の3系統（配列の並べ替え・キャラクター棚への移動と利用者の配置保持・`trkEndfieldTidy1` の印）検査、MSRブロックにキャラクター棚の自動作成検査（tidyをスキップして作成パス単体で検査）、ネストフォルダタブ追加の静的検査を追加。**わざと壊す5通り（ef-eve／ef-thunderの順序交換・キャラクター棚の作成分岐削除・印の付与削除・24文字切り名の照合削除・ネストフォルダタブ削除）でFAILを確認済み**。**実ブラウザe2e（Chromium headless・20項目）で全項目PASS**：新規取り込み（13リストの新順作成・キャラクター棚・改名・印・Endfieldタブのチップ行＝🎭棚→初号指令(上)(下)→リリース順6作→signal）、既存取り込みの移行（24文字切り旧名からの改名・並び直し・既定場所のキャラクターリストだけ棚へ・利用者の配置・所持曲・手動リストの保持・2度目の起動で並びが変わらない）、ページエラー0。このe2eで**24文字切り名への改名不発**と**サブフォルダビューが「すべて」へフォールバックする既存欠陥**を発見し修正（§2・§7）。実端末での確認は未実施（§4-5と台帳のtrk128未確認事項）。
- trk119〜127の検証記録（ページ送り・マウス・書斎ボタン・長押しの強化・⏯の説明文・押しっぱなしの停止）は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) に移しました。
- `npm run check`：成功。Static 0 failure／0 warning、`node:test` **238/238**（リポジトリ、Security、a11y、vendor、MMD、Study Room、lite-mode検査を含む）。`git diff --check`：成功。
- **Creator-Safe（`check-repo.mjs`）**：LoL 22リストの状態・曲数・見当たらない曲・根拠の一致、VALORANT（記録した40曲から状態を計算し直す）、trk118の12リスト・539曲（全曲が記録したトラックIDの曲名・アーティストと一致、各100曲以下・重複なし）と記録した927行の網羅を検査。各ブロックとも、わざと壊すとFAILすること（改変検知）を確認済み（trk115：7通り、trk116：8通り、trk117：5通り、trk118：4通り）。自動作成のtrkリストは65（上限100）。照合作業そのもの（songdata.io の51〜977行目の転記と突き合わせ）はリポジトリ外で行い、結果をfixtureと台帳に記録した。トラックIDは、VALORANTの36件が別の一覧と1件ずつ一致し、3件を公式のSpotify埋め込み表示で開いて確認。
- **ブラウザ**（リポジトリ外の `@sparticuz/chromium`＋`puppeteer-core`、Chromium 153 headless。trk132で**このコンテナでも動く手順を確立**：この開発コンテナにはNSPR／NSSが無いので、`objdump -T /tmp/chromium` の未定義シンボルから**スタブのCソースとバージョン定義**（`NSS_3.2`〜`NSS_3.30`・`NSSUTIL_3.12.3`・`Base`。記号の一覧は各名の後ろに `;` が要る）を作り、`gcc -shared -fPIC … -Wl,--version-script=… ` で `libnspr4.so`／`libnss3.so`／`libnssutil3.so` を作って `LD_LIBRARY_PATH` で通します（空のライブラリだけでは `symbol lookup error` で起動しない）。実行は `LD_LIBRARY_PATH=/tmp/nss-shim SMOKE_CHROME=/tmp/chromium SMOKE_PUPPETEER=<puppeteer-coreの絶対パス> node tools/smoke-…`）：`tools/smoke-browser.mjs --compare` は boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK。`tools/smoke-game-end.mjs` PASS（trk114）。使い捨てのe2e（最新41項目）で、LoLリストの入手先ガイドの鍵と ja/en/zh/ko の表示、廃止した鍵（`plGuideLolCsLikely`・`plGuideLolSessions`）の保存データが起動時に置き換わること、LoLの新しい4リストの自動作成、🛒公式カタログからの VALORANT・LoL関連ゲームのリストの取り込みとガイド、ページエラー0を確認。trk114では削除の印・♻復元・OSTの移動・3スキンのaxe・MIDIの文言も確認（23項目）。各回の詳細は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) の「trk114〜118 の検証記録」。
- trk114のMIDI計測（開発コンテナのNode、`studio_gm`）：4和音・3分（2,880音）は7.9秒→3.3秒、合成した密な3分の曲（平均約37音）は36.3秒→21.3秒。4和音・9分半は8,650万（旧上限8,000万で拒否→可）、密な4分は1.96億（可）、密な5分は2.46億（不可）。実際の東方MIDIでは未計測（§4-1）。
- 🎼 手続き生成（`tools/make-trk-ost.mjs`）：10曲すべて生成でき、WAVの peak 0.62〜0.72・RMS 0.08〜0.29（無音でもクリップでもない）。打楽器ノイズとMLPサンプリングをシード済みPRNG化したため **2回生成して全ファイルのmd5一致**を確認（決定的ビルド）。**実際に聴いての良否は未確認**（§4-6）。
- 自動検査でローカル参照・構文・Stageの幾何・選曲画面のoverflowを確認。新しいMIDIの音質、通常ブラウザ上での聞こえ方、実機操作はまだ確認していません。
- **利用者の実機確認（2026-10-12、trk125・trk126）**：曲リスト右の 📚 書斎 ボタン（常時表示）と、曲名バナーの右下の ⏯ 再生／一時停止（音量ボタンの左）が実機で動作（空さん）。一時停止＝プレビューが止まり、曲名に触れると鳴り直すこと、書斎ボタンで書斎に入れることを確認。配置も了承。Endfieldの配信リンク（Spotify・ffm.to・网易云音乐）の実ブラウザ表示も未確認です（§4-5）。バッチ2の曲順・曲名・アーティストは 2026-10-11 に公式Spotifyのアルバム埋め込みページで6作すべてを再確認し、Homecoming は公式ffm.toスマートリンクでも照合しましたが、個別曲IDの全数確認と実ブラウザ確認は未実施です。

## trk130〜154の変更履歴（trk158〜159で移動）

2026-10-14にHANDOFF §7から移動。下記の暫定仕様や未確認事項は後続変更で更新されている場合があります。

- **trk154（2026-10-14）**：プレイリストの「入れ物」（フォルダ）まわりの整理。**🐔 の中のリストを別の入れ物（またはルート）へ入れるときは、移動せず複製**（`plMenu` の保存。判定は `plIsTrkManaged`＝`TRK_AUTO_ID` の id、または 🐔 のフォルダ内）。元のリストは 🐔 に残り、複製は利用者のリスト（`cat`・`wish` の自動更新は付けない。`guide` と `wish` は控えとして写す）。入れ物は1つに限らず、複製で何か所にも置ける。`sw.js` は trk154。
- **trk153（2026-10-14）**：🐔 の階層（Vol 一覧）を、フォルダ中心の操作に変更。①**見出しのタイトルを押すと、そのフォルダを開く**（右の「フォルダを開く」も同じ）。②▸／▾ の開閉は外し、中の Vol は常に並べる（`folderBlock`）。③**Vol の名前を押すと、その Vol のフォルダを開く**。④**右の ✓ で、プレイリストの詳細（`pl:` の画面）を開く**（文言 `trkMenuOpenList`、4言語）。`sw.js` は trk153（後に trk154）。
- **trk152（2026-10-14）**：①**チュートリアル完了時に Game Vol.1・Classic Vol.1 を自動で作らない**。`TRK_AUTO_GAME_CLASSIC = false`（`js/library.js`）と、`js/main.js` の自動作成ブロックの削除で止めた。手動の作成・🐔 の ♻ 戻しは残す。既に作られている利用者のリストは消さない（⚙ から削除できる）。②🐔 の階層の初版（▸▾の開閉）。`sw.js` は trk152。
- **trk151（2026-10-14）**：古い名前（「trk Agent's Orig. Vol.1」）で保存されたプレイリストを、起動時に「trk Agent's OST Vol.1」へ直す（`renameAgentOstPlaylist`。音源マニフェストの有無に関係なく実行）。`sw.js` は trk151。
- **trk150（2026-10-14）**：①初期の「すべて」一覧は **FIRST SPARK だけ**。手続き生成10曲（Original 01〜10）は「🎼 trk Agent's OST Vol.1」の中にだけ出す（`trkOnly` 印。すべて・件数・検索からは除外）。②プレイリスト名は **「trk Agent's OST Vol.1」**（起動時に既存の名前も直す）。③「開けない」の原因は、フォルダ（🐔）を作る前に一覧を描いていたため 🐔 タブが出ていなかったこと。起動時にプレイリストを先に作り、そのあと描き直すよう修正。④🐔 タブを押すと Vol の階層（一覧）が開き、Vol を選ぶと以前の形（曲の一覧）で開く。sw.js は trk150。
- **trk149（2026-10-14）**：①**Silver Scrapes** は公式のオーケストラ版（LoL Esports 公式チャンネル `21hQsnpdNpA`、原曲 Danny McCarthy & Patrick Cunningham）に差し替え。第三者の League of Leaks 版（`VPZFRvMRY20`）は使わない。②**trk Agent's Original Vol.1**：`tools/make-trk-ost.mjs` が `assets/trk-ost/manifest.json` も書く（Git外）。`js/library.js` の `initAgentOstTracks()` が、あれば10曲を builtin として登録し、trk フォルダにプレイリストを作る（無ければ何もしない）。音源は選んだときに読み込み（上限4MB/曲、`materializeAgentOst`）。音源は Git に入れない。③**ぶっ飛ばしの重なり**：ぶっ飛ばし中にニトロ缶を取ったら、画面に見えている荷物（`core.travelMs()` の範囲）を取った扱い（perfect・★）で消して、ぶっ飛ばしを終える。AUTO では荷物は消さずニトロ缶と終了だけ。文言 `blastOverlapToast` を4言語。テスト：`tests/catch-judge.test.mjs` 11 pass。
- **trk149 の追補（同日）**：プレイリスト名は24文字まで（`plSanitize`・入力欄）のため、「trk Agent's Original Vol.1」（26文字）は **「trk Agent's Orig. Vol.1」** で登録（正式名は `AGENT_OST_NAME` の注釈）。ブラウザ確認 `tools/e2e-trk149.mjs` を新設（ようこそ・10曲・CBZ/ZIP・CATCH設定・エラー無し）。Chromium は `@sparticuz/chromium`（npm、`/tmp` 展開）を使い、`LD_LIBRARY_PATH=/tmp/libs/lib` が要る。実行結果は全項目 OK。`tools/smoke-browser.mjs --compare` も OK。途中で `js/library.js` のコメント（`/* 📤 …まわりの状態 */`）を壊していた（`node --check` は通るが実行時に落ちる）→ smoke で検出して修正。
- **trk148（2026-10-14）**：TRUCK の A（上）・Space（下）。ユーザー回答は「追加しない、説明だけ分かりやすくする」。既存の「通常の叩くキーでもレーンを移動する」（既定オン）で、通常キーが既定（A＝ドン、Space＝カッ）のとき TRUCK では既に A・Space で動くため、文言を「（既定は A・Space）」に直した（4言語）。追加のチェックは作っていない。
- **trk147（2026-10-14）**：①CATCH の「ぶっ飛ばしは次の荷物を取る（落とす）まで」（既定オフ＝10秒）。オンのとき発動は `blastUntil = Infinity`、次の荷物を判定した時点で終わり、判定ループを抜ける（同じフレームの残りは次のフレームで通常判定）。ゲージは無限のとき満タン表示。設定は `settings.catchBlastNext`（core.prefs で正規化）。4言語の文言・操作ガイド（controls・en）を更新。②「Silver Scrapes」（Danny McCarthy・Worlds 2012 Anthem）を WCS アンセムに追加。リンクは NCS Release の YouTube（第三者投稿、Riot公式チャンネルではない）。Creator-Safe 一覧では未確認（`notFound` に記録）。`tools/leagueoflegends-music-tracklist.json` と check-repo（14曲・合計65）を合わせた。検査：npm run check 293 pass、0 fail。`tests/catch-judge.test.mjs` 9 pass。
- **trk146（2026-10-14）**：**すぐできるもの**。①§4 の項目7 にオフライン確認（利用者の実機確認）を記録。②ガイド（ja・en）に「ようこそ」を反映。③緊急復旧に「👋 ようこそをもう一度」を追加（4言語）。ようこそは**セーフモード（`core.safeModeOn`）のときは出さない**。④4言語の文言レビュー一覧 `docs/I18N-REVIEW.md`（46キー）を作成。検査：npm run check 290 pass、0 fail。ブラウザE2Eは環境の都合で未実行。
- **trk145（2026-10-14）**：**CATCHの判定・ぶっ飛ばし・既定キー**（実機テストの指摘）。①CATCHの判定から good を消した（捕まえたら必ず perfect）。②ぶっ飛ばし中は常に★（精度完璧＝delta 0）。③ぶっ飛ばし時間は 8拍（138BPMで約3.5秒）→ **10秒（固定。重なると足される）**。④CATCHの既定キーは 左＝A（ドン）、右＝Space（カッ）。← → は別の割り当てとして残す（操作ヒント・既定に戻すボタンの文言も4言語で更新）。参考：osu!catch のハイパーダッシュは時間では切れず、次の果物を取る（落とす）まで続く。今回は時間制（ご希望どおり）。検査：tests/catch-judge.test.mjs（vm で js/catch.js を動かす・6件 pass）。既存のブラウザE2Eは環境の都合（/tmp/pp・ブラウザ）で再実行できず、未確認。注意：保存済みの catchKeys は変えていない（既定に戻す操作、または初期化で新しい既定になる）。TRUCKの既定は ↑↓ のまま（利用者の判断）。A（上）・Space（下）は、TRUCK設定の「通常の叩くキーでもレーンを移動する」（truckHitKeys、既定オン。既存の機能）で使える。
- **trk144（2026-10-14）**：**初回の入口：「trk!にようこそ！」**。初回だけ出る案内（index.html `#welcomeBox`）。5つの強み（音ゲー・再生プレイヤー・動画・書斎・インターネット接続なしで遊べ、曲や記録は外へ送られない）と、「チュートリアルを開く」「閉じて遊ぶ」。保存は `settings.welcomeSeen`（保存データ。移行ではないので登録簿の対象外）。チュートリアルを済ませた人・スキップした人には出さない。4言語をそろえた。README に「ひとつの箱で、いろいろ遊べます」の節を追加。E2E（/tmp/pp/e2e-guide.cjs）18件 pass ×2。注意：「インターネットに繋がなくても遊べる」は、外部への通信がないこと（SECURITY.md）と、SW の仕組みに基づく。オフライン動作の実機確認は §4 の7で未了。未決：ギミックボックス（意図して残す仕掛けの範囲と見つけ方）は、利用者の判断待ち。
- **trk143（2026-10-14）**：**一回限りの移行・印の整理**。`docs/MIGRATIONS.md` を登録簿にした（`trkEndfieldTidy1`・`trkEndfieldTidy2`・旧名の表は削除予定日 2027-01-14。3か月後の提案）。`trkRemoved` は利用者の操作を覚える保存データなので対象外。`tools/check-repo.mjs` に登録簿の検査を追加（表とコードのずれ＝失敗、期限切れ＝警告）。コードは消していない（期限まで残す）。コメントの参照先を登録簿へ。
- **trk142（2026-10-14）**：**保守の三点**。①§4を一覧表にした（原文は §4.1 に一字も変えずに残した。状態：11は実機で確認済み（2026-10-12）、ほかは未確認）。②一回限りの移行の一覧を §4.2 に追加し、削除予定（trk150以降、条件つき）を関数のコメントに書いた。③30秒デモの残骸を削除：`window.TrkSelectTutorialSong`（呼び出しはなくなっていた）と、ボタンを触る処理。同梱の FIRST SPARK 曲（`optional-demo-audio/`）と、その読み込みは残す（曲リストに出る）。`tests/fixtures/globals-baseline.json` を `node tools/globals-audit.mjs --write` で更新（以前の変更の分もまとめて反映）。`smoke-baseline.json` から該当名を1つ削除。注意：監査の「重複宣言 1（api）」は誤検出（midi-profiles・midi-player・midi-settings の `api` はどれも IIFE の中）。監査ツールの改善は未着手。検査：npm run check 284 pass、0 fail。
- **trk141（2026-10-14）**：**保守①（文字列一致の検査を、動きの検査へ）の最初の一件**。チュートリアルのスタンプ読み込みを `tutorialStampsFrom(raw)`（js/core.js）として切り出し、`tests/tutorial-stamps.test.mjs`（4件）で入出力を確かめる。動作は変えない（旧 `song`→`play`、重複除去、8つ以外を捨てる）。残り：`tools/check-repo.mjs`（約2800行・文字列検査が多い）、`check-security.mjs`、`check-study-room.mjs` の文字列検査は未着手。次は、保存値の読み込み・移行の関数から順に、同じ形（区切り文字で切り出し＋vm）へ置き換える。
- **trk140（2026-10-14）**：**初回入口の整理**（利用者の指示：仕組みを減らし、いろいろな機能に一通り触れてもらう）。①ガイドを1行のバーにした（左＝「▶ チュートリアルを開始」、右＝「スキップ」）。手順は開いたときだけ出す（以前は大きなカードが常に開いていた）。②手順を8つにした：🎵曲を流す（旧「曲を選ぶ」と「1曲遊ぶ」を統合。保存済みの `song` は `play` へ移す）・🎨見た目を変える・⚙設定を開く・←メイン画面に戻る（設定を閉じる）・🔥TRKアンプをON（`#ampUseInp`）・📚書斎に行く・📚書斎から戻る・🌱trk!と打つ（完了）。③30秒デモのボタンを外した（ガイドから曲を遊ばせる部分をなくした）。デモ機構（`library.js` の `TrkSelectTutorialSong`・`initOptionalTutorialDemo`）は呼び出し元がなくなったが残してある（保守候補）。④ごほうび「グラデュエーション」は8つ全部で解禁（残す、の判断）。Seed欄の skip／cheat／god mode の演出（🥚）は残した。文言は4言語（`guide*` キー。旧キー14個は削除）。README の案内文も新しい名前に。検査：`/tmp/pp/e2e-guide.cjs` 17件 pass（検査は `npm run check` 280 pass。`tools/check-repo.mjs` の30秒デモの確認は、ボタンを外したので開始・スキップの確認に置き換えた）（初回の状態、開閉、設定・書斎・TRKアンプ・スキン・曲を流す・trk!の各スタンプ、旧保存値の移行、8つ目でのごほうび）。ページエラー0。
- **trk139（2026-10-14）**：**画像フォルダの上限を実際に確かめるようにした**。ガイドは「アルバム最大3000枚・合計600MB・1ファイル100MB」と書いていたが、画像フォルダの取り込みはこの上限を確かめておらず（`studyTooMany`・`studyFileTooBig` は文言だけで未使用）、読み込み時に3000ページで切るだけだった。判定を `STUDY_UTIL.albumProblem`（純粋関数）にまとめ、画像フォルダと CBZ/ZIP の両方で使う。超えたアルバムは作らず、ほかのアルバムは続けて取り込む。「容量の上限を無視」をオンのときは外れる。**取り込みの結果の表示を直した**：全部が上限で止まったとき、理由が状態欄に出ていなかった（取り込みの開始が状態欄を空にし、本を開く処理もそうするため）。1冊も入らなければ理由だけを、途中まで入ればその集計の後ろに理由を添えて出す。検査：`tests/study-archive.test.mjs` 7件（判定の境界：3000枚・600MB・100MB、無視時の無制限）。実ブラウザ（`/tmp/pp/e2e-folder-limit.cjs`）：3001枚は拒否（本なし・文言あり）、3000枚は取り込み、100MB超の1枚は拒否（ファイル名入りの文言）、無視オンの3001枚は取り込み。CBZ/ZIP の E2E 13件も pass（理由の表示を含む）。`npm run check` 280 pass。**確認の注意**：この Chromium では `uploadFile` がフォルダ選択の入力欄で change を発火しないため、E2E は `DataTransfer` で File を入れて実際の change ハンドラを動かした（フォルダの選択窓だけを省いている）。
- **trk138（2026-10-14）**：**書斎のCBZ／ZIP取り込み**（📚 書斎の取り込み欄の「🗜 CBZ/ZIPを取り込む」）。1ファイル＝1冊（題名はファイル名）。中の画像（`jpg/jpeg/png/webp/gif/avif/bmp`）だけを自然順のページにし、`__MACOSX/` と「.」で始まる名前は除く（`study-room-utils.js` の `archivePages`）。保存は画像フォルダと同じ `pages` の Blob。ページごとに `zip-io` で1枚ずつ解凍し、CRC と大きさを確かめてから、40枚ずつバッチで保存する。取り込み前に、ページ数（3000）・合計（600MB）・1ページ（100MB）を確かめる（上限は「容量の上限を無視」で外れる）。壊れた・暗号化された・画像のないファイルは、そのファイルだけ失敗にして続行する。途中で失敗したときは、そのファイルのページを消す。置き換え・残す・中止は画像フォルダと同じ。画像の保存と置き換えの後片付けは `studyWriteImageRecord` に共通化した（フォルダ取り込みの挙動は変えていない）。検査：`tests/study-archive.test.mjs`（4件）。実ブラウザ（Chromium headless・`/tmp/pp/e2e-archive.cjs`）で、4ファイル同時の取り込み（正常・画像なし・壊れた・CRC不一致）→本1冊・3ページ・PNGとして復元できる・失敗3件の表示と「Done: 1 added · 0 kept · 3 failed」・再取り込みで置き換えを聞く・キャンセルで残る、を確認（ページエラー0）。`npm run check` 277 pass。
- **trk137（2026-10-14）**：**まるごとバックアップ／復元**（設定の「💾 端末の保存」の下）。対象は設定・記録・プレイリスト・書斎（本・画像・栞・メモ）・カスタムパック。曲・VRM・MMDなどのメディアは既定で除外し、チェックで含められる（曲は参照のまま ZIP へ書き、読み取り専用）。形式は ZIP（`js/zip-io.js`：ZIP64・deflate・CRC・展開上限）。復元は確認ダイアログのあとに、既知のキーと型だけを書き戻す（`js/backup.js`）。**「容量の上限を無視」**（設定・既定オフ・保存は `settings.ignoreStorageLimits`）：アプリ側の上限（書斎の本棚500・1冊3000ページ・テキスト12MB、パックの合計と1件）を外す。ブラウザ側の割り当て（IndexedDB・保存の固定）は回避できないため、画面に明記。凍結防止のガードは残す。書斎の上限は `window.Trk.studyLimits`（読み取り専用）へ公開し、復元とパックで同じ判定を使う。検査：`tests/zip-io.test.mjs`（6）・`tests/backup-codec.test.mjs`（6）・`tests/storage-limits.test.mjs`（4）。実ブラウザ（Chromium headless）で、書き出し→外部 Python `zipfile` の検査（13エントリ・testzip OK）→全消去→復元（localStorage・本・Blob画像・曲・ライブラリ・パック）が戻ること、上限オフの3001ページは拒否（書き込みなし）・上限オンで復元、不正ファイルは拒否されることを確認（ページエラー0）。UI（作成ボタン・上限の切り替えの保存・ファイル選択→確認ダイアログ）も確認。**未確認**：実機（Android Chrome・Safari）での大きい書き出し、書斎の読み込み（UI経路）の上限の実機確認、復元時に途中で容量が尽きた場合の表示。**既知の注意**：localStorageの値は許可リストのキーだけを文字列のまま書き戻す。中身の型・範囲は Import の検証関数を通さず、各機能の読み込み側に任せている（Import と同じ検証へ寄せるかは次の候補として未決定）。
- **trk136（2026-10-14）**：①外部レビュー（trk135）の**PageDown長押し**の指摘を反映。収まる画像（全画面フィット中を含む）では押しっぱなしでもページ送りへ戻し、止めるのは「端からの送りの着地待ち（`studyZoomLand`）」と「台紙の高さが0（描画中）」だけに。`check-study-room` に回帰2件（配線を含め `npm run check` 250 pass）。②**💾 端末の保存**（設定の新しい欄）：`navigator.storage.persist()` で保存の固定を求め、状態（固定済み／固定されていない／このブラウザでは確認できない）を表示。書斎の取り込み開始時・パックの取り込み成功時に静かに要求し、`?safe=1` では要求しない（表示のみ）。`tests/storage-persist.test.mjs` 7件。4言語・日英ガイド（`environment.md`）・`sw.js` cache名（trk136）を更新。③レビューの「製品の顔」のうち `meta description` と `og:description` は trk132・131 で既に同じ文面。残る `manifest.webmanifest` と README の音ゲー主語は trk131 の利用者判断どおり据え置き。
- **実ブラウザ（trk136）**：Chromium 153 headless（`@sparticuz/chromium` を `/tmp` へ取得し、NSS／NSPR のスタブ共有ライブラリで起動）。`tools/smoke-browser.mjs --compare` は OK（boot 0・未解決0・譜面10件一致・decode error 0・click error 0・mobile/safe-offline OK）。設定の「💾 端末の保存」欄の表示と押下後の再描画を確認（ページエラー0）。
> trk130〜132は外部コードレビューへの対応で、中心は**安全・堅牢化**（他者のファイル1つでタブが固まる問題の除去＝F-33・F-34）と、↕の並べ替え・📦パックの後始末です。trk129以前の詳細は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) に移しました（新しい変更はここに短く記録し、増えたらアーカイブへ移します）。

- **trk135（2026-10-14）**：設定の先頭に「全画面時に強制的に画面にフィットにする」（初期オフ）を追加。表示だけをフィットにし、保存倍率は上書きしません。4言語・日英ガイド・回帰テスト・SW cacheを更新。
- **trk134（2026-10-14）**：書斎上部に常時使える設定入口を追加。本の未選択・本棚非表示でも設定できるようにし、「最後のページ時PageDownで本を閉じる」（初期オン）を追加。オフなら最後の画像の下端で止まり、全画面も維持します。4言語・日英ガイド・保存と端動作の回帰テスト・SW cacheを更新。前回の操作感と最後で閉じる動作は利用者から好評（端末・ブラウザの詳細は未確認）。
- **trk133（2026-10-14）**：書斎の上級者向け項目を「⚙ 設定」パネルへ移設し、読書見出し（全画面ボタンの左）と本棚から開けるようにしました。PageDown／PageUpの端移動を倍率によらず標準にし、直接ページ送りにする設定を追加（旧選択は引き継ぐ）。4言語・日英ガイド・VM回帰テスト・`sw.js` cache名を更新。仕様は§2、確認は§6。
- **trk132（2026-10-13）**：外部レビュー第4弾（📦パックの切り替え・MOD付きの書き出し）への対応。①**スキンを持つパックAから、スキンを持たないパックBへ切り替えると、外しても元に戻らない**（中）：切り替えでは `deactivatePack(false)` がAのスキンを消して `shadow` へ移すため、`applied.skin` はAのまま・今のスキンは `shadow` で一致せず、Bを外したときに戻りませんでした。切り替えの途中でパックのスキンを消すときは、退避した `packPrev.skin`（無ければ `shadow`）へ戻し、`applied.skin` を外します（`js/custom.js` の `deactivatePack`）。②**Aを使っている間に自分で変えた値が、Bを外したときに「Aより前の値」で上書きされる**（中）：「最初の退避を上書きしない」方針と「自分で変えた項目は戻さない」方針がぶつかっていました（例：Aを当てる→スキンを forest に選び直す→スキン付きのBへ切り替える→Bを外すと forest ではなくA以前のスキンに戻る）。`packRebase()` を追加し、切り替えの直前に「`applied` と今の値が違う項目（＝利用者が変えた項目）」だけ現在の値を `prev` へ取り込み、`applied` から外します（触っていない項目はそのまま）。③**MIRROR／RANDOMで遊んだ後に書き出すと、MOD後の譜面が出る**（低〜中）：`chartToData` が `n.lane` をそのまま書いていたため（`resetRun` が書き換えた後）、一時停止画面・結果画面からの書き出しと曲パック（`custom.js` の `buildSongPack`）にMOD後の譜面が入っていました。`n.origLane ?? n.lane` に直します（`chartKeyOf` と同じ考え方）。④`packSnapshot` のコメントが実装していない動き（古い版のパックは manifest から分かる範囲を控える）を書いていたので、実際の動き（退避が無いときは外すとスキンだけ既定へ、起動時の復元 `restore:true` では退避を作らない）に直しました。⑤**検索結果に出る説明文**（`index.html` の `meta name="description"`）を、trk131で決めた `og:description` と同じ日本語の文面（「万能なブラウザ再生プレイヤー。完全無料。…」）に揃えました（別々に育つと方向がずれるので、`check-repo` が2つの一致を見張ります）。古いMIRRORの記録は、RANDOMの分が救えず数も少ないため**救わない**（利用者の判断）。`sw.js` cache名（`trk-v2026.10.13-trk132`）を更新。**実ブラウザ（Chromium 153 headless）で ①②③ を確認済み**（スモーク2本と使い捨てe2e 17/17 PASS。旧版では①②の5項目がFAIL）。**実機での確認は未実施**（§4-12の⑧⑨）。
- **trk131（2026-10-13）**：利用者の判断3件の反映。①**SNSカードの説明文**（`index.html` の `og:description`）を利用者の最終文面「万能なブラウザ再生プレイヤー。完全無料。手持ちの音楽、画像、漫画、小説、そして音ゲーを楽しめます。データは、端末の中だけ。」へ差し替え（trk129で重複を直した同じ欄。利用者の文面の「ブザウザ」はブラウザの誤記として直し、meta の content なので1行のまま。5モードの説明は `manifest.webmanifest` の説明文とREADMEに残る。やや気の大きい表現だが、画像・漫画・小説は 📚 書斎、音ゲーは5モード、端末内保存は通信なしの保存方式が受け持ち、今後も整備して実態に追いつかせる方針＝利用者了承）。②カード画像 `docs/og.png` に焼く短い一文（`tools/make-icons.html`）を「万能なブラウザ再生プレイヤー。完全無料。」へ更新。**og.png の作り直しは未実施**（生成にブラウザが必要。焼いた文字は旧文のまま残っている）。③trk130の実装（📦パックを外したときの復元＝`settings.packPrev`）と trk129 の方針（記録・ゴーストのキー＝`n.origLane ?? n.lane`）は利用者の確認済みとして §2 に印を付けた。`sw.js` cache名（`trk-v2026.10.13-trk131`）を更新。
- **trk130（2026-10-12）**：外部レビュー第2・3弾への対応。①**↕が「見えている並び」で動くようにした**（中）：`playlistOrder` は全体で1本なのに、旧`trkMovePlaylist(id, dir)` は**全体の隣**と入れ替えていたため、🐔の階層メニューのようにフォルダごとのグループで並ぶ画面では**押しても画面が変わらず**（別フォルダのVolと入れ替わるだけ）、削除済みIDが `playlistOrder` に残っていると**1回ぶん飲まれる**ことがありました（VMで再現：`A1,A2`／`B1,B2` で `A1↓` は両グループとも不変、`GHOST` 入りの並びでは無反応）。`trkMovePlaylist(id, dir, peers)` とし、**その画面の隣（peers＝表示順）の中だけで入れ替え**、消えたIDはここで落とします。端と🔤ABC順のときは `trkMoveButtonsState` が↑↓を押せなくし（薄く）、3つの一覧（🐔の階層メニュー・フォルダ設定・🐔の設定画面）すべてが `peers` を渡します（フォルダ設定は並べ替えたあと開き直して新しい並びを見せます）。②**📥共有プレイリストの取り込みに読み込み前の4MiB上限**（中、F-34）：曲数1000などの上限は**解析の後**にしか効かないため、他人の巨大なファイル1つでタブが固まりました。`PLAYLIST_IMPORT_MAX`（4MiB。2MiBでは最悪に近い日本語1000曲≈2.7MBが入らない）を `f.text()` の前に判定し、超えていれば4言語の `plImportTooBig` で案内します。③**曲名のゆるい照合を一意なときだけに**（低〜中）：`plTitleKeys` は先頭のトラック番号も外すので、そのまま採ると「01 intro」と「03 intro」を同じ曲として✅にしていました。区切り・拡張子・番号の表記ゆれは今までどおり拾いますが、**候補が1曲に絞れて、共有側に大きさがあるときは大きさも合う**ときだけ採ります（キー索引は曲リストごとに1回だけ作る `plMatchIndex`＝WeakMap）。④**📦パックを外したら、パックが変えた設定を戻す**（低〜中）：これまではスキンだけが既定へ戻り、ノーツ・エフェクトの強さ・SEのオンはパックのまま残っていました。「設定に保存される」退避 `settings.packPrev`（prev＝当てる前の値、applied＝パックが当てた値）を持ち、**外したときに、利用者がその間に変えていない項目だけ**戻します（パックを当てたまま再起動しても戻せます。A→Bの切り替えでは最初の退避を保ちます。古い版で入れたパックは applied だけ控えます）。⑤**パック切り替え時のSEの競合を修正**（低）：`deactivatePack` は読み直し、新しいパックは読み込み後に上書きするため、**音を持つパックから音を持たないパックへ素早く切り替えると順序次第で自分のSEが消えたまま**になりました。切り替え中（`persist=false`）は読み直さず、**新しいパックに音が無いときだけ**戻します。⑥その他：`docs/SECURITY.md` に F-34 の行と「各形式にそろっている」行へ共有プレイリストを追記、`docs/guide/packs.md`・`docs/guide/security.md`・`docs/guide/en.md` を追随。**外部レビューが「対応不要」とした項目は採らないまま変更なし**：パックのCRC/版の検査（ZIPのCRCはライブラリが検証）、ZIPの生のエントリ名は `safePath` 経由のみ、`1e999` は表示だけ「∞」、コピーがタグを落とすのは仕様、絵文字の4単位分割はアプリ全体の挙動、フォルダのタブの残りは許容、パックのSEを書き出さないのは再配布の権利リスク回避。`buildPack` の大きさ検査は、`vrm.js` が読み込み時に `MAX_VRM`（200MB）／`MAX_VRMA`（30MB）で同じ `>` の形で弾いており**到達しない**ことを確認（変更なし）。`sw.js` cache名（`trk-v2026.10.12-trk130`）を更新。**実機・実ブラウザでの確認は未実施**（§4-13）。
- **trk125〜128**：trk128（Endfield整頓＝初号指令最上・リリース順・🎭棚・24文字に収まる改名）／trk127（書斎の押しっぱなし停止・⏯の説明文）／trk126（バナーの⏯＝プレビューの一時停止／再開）／trk125（📚書斎ボタンの常時表示・長押しの強化）。記録は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) の各記録へ移動（trk128・trk127・trk126・trk125）。
- **trk123以前**：trk123（拡大中の端で閉じる動作＝全画面を終了して本棚へ）・trk122（端でさらに押すと次の／前のページを続きの端から開く）・trk121（拡大中の PageDown / PageUp。中クリック＝次のページの設定は trk124 で選択式へ）・trk120（拡大の送り幅を％で選ぶ）・trk119（拡大した画像を ↑ / ↓ で送る）・trk118（Creator-Safeの12リスト・539曲）・trk117（VALORANTのCreator-Safe照合・`RIOT_GUIDE_KEYS`へ改名）・trk116（LoLの残りリストのCreator-Safe照合・`notFound`・links-partial／links-absent）・trk115（LoL Creator-Safe照合を101曲目以降へ）・trk114（再レビュー対応：LoL Creator-Safe表示の訂正・MIDI処理量・削除の印ほか）・trk113（trk's OST用の手続き作曲スクリプト）・trk112（タブ挙動・デモ曲のOST移設）・trk111は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md)。Endfield初号指令OST、Touhouローカル曲名カタログと24種のコード生成MIDI音色・TRK MIDI MIX（trk109）、LoLカタログ、音源ジャケット、TV、譜面生成、名前空間等の作業履歴は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) と各設計資料を参照。


## HANDOFF §6〜§7の過去記録（2026-10-15整理）

以下は、引継ぎ本文を現行仕様・未確認事項・最新対応に集中させるため移した記録です。記述とテスト結果は移動時点のものです。実機確認の現在の状態は [`HANDOFF.md` §4](HANDOFF.md#4-未完了の確認)、最新の自動検証は [`HANDOFF.md` §6](HANDOFF.md#6-直近の検証) を参照してください。旧§6／§7の節番号は移動当時のHANDOFFを指します。

### 旧§6：trk159〜163、trk170〜177の検証記録

- **trk177（trk163〜176レビュー追補、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security 64 checks／0 warning、`node:test` 513/513）、`git diff --check` 成功。`applyNorm()` の未取得時return／正常時の補正値適用を関数VMで実動検証し、`core.*` を使うJSファイル全体の束縛走査も確認。共有受信は承認時だけルーティング（拒否・確認不能時はinbox削除）、名前の無害化・80文字上限・4言語・`launchQueue` 非重複をNode/VMとSecurity F-38で確認。バックアップは歌詞・字幕キーの許可と復元、未許可キーの除外、アドオン概要の件数・名前・無害化、復元アドオン全件 `enabled:false`、4言語の確認文をNode/VMとSecurityで確認。**実音声・実機・インストール済みPWAでの確認6項目（§4-29）と共有受信の実機確認（§4-17）は未実施**。

- **trk176（🌗 読書用フィルタ、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **506/506**）、`git diff --check` 成功。vm 抜き出しの実動検査で、クランプ（studyReadFilterPercent＝50〜150・数値以外は100）、読み込み検証（文字列の数値・範囲外・候補外の特殊フィルタは "none"・未設定は初期値）、css 構築（初期値は "none"・brightness/contrast の %・invert(1)/grayscale(1)/sepia(.8) の付加）、適用（#studyRoom の `--study-read-filter` と横の % 表示の同期）を確認。配線（スライダーの input＝見た目だけ/change＝保存、特殊フィルタの studyBindPref、studyRefreshPrefsUI の同期、CSS の対象が `.study-image-stage,.study-text-stage` だけ、HTML の2スライダー＋セレクト＋値ラベル、TEXT 8キー×4言語）は静的検査で確認。**実機での確認は未実施**（§4-28 に登録）。

- **trk175（📜 書斎の自動スクロール、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **501/501**）、`git diff --check` 成功。vm 抜き出しの実動検査で、速度の検証（候補 20/45/75/120/180・文字列も直す・外れ値/未設定は既定75）、開始条件（縦読み漫画モードだけ・それ以外は needVertical 案内で動かない）、等速の計算（px/秒×コマ時間・端数の carry を持ち越して整数 px だけ進める）、下端での自動停止＋studyAutoScrollEnd、停止/トグル（rAF キャンセル・aria-pressed/ラベル/hidden の同期・縦読みをやめたら静かに止まる）、速度の生きた変更（止まらず次のコマから）を確認。配線（Aキートグル＋移動キー停止ブロック、pointerdown/wheel の先頭、本を閉じる/本棚へ戻る/部屋のクローズ、studyBindPref とボタン click、予約 KeyA、HTML のボタン/セレクト/ヘルプ行、CSS の実行中スタイル、TEXT 13キー×4言語＋studyVerticalHint の A 追記×4）は静的検査で確認。**check-study-room.mjs のキー割り当て検査は KeyA を予約側へ更新**（A が組み込みショートカットになったため）。**実機での確認は未実施**（§4-27 に登録）。

- **trk174（📈 進捗フィルター、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **493/493**）、`git diff --check` 成功。判定（libProgressOf＝位置記憶（曲キー直撃と keyFp 指紋の両方）・0/負の位置は無視・PLAYED の manual/auto/media・records の plays・位置が回数に勝つ・未聴）と libPositions（壊れた JSON・配列・null でも {} ＝表示層は絶対に投げない）を vm 抜き出しの実動検査で確認。select（libTools・libSort の直後）・renderLib の絞り込み・設定の保存/復元・4言語（5キー×4）・core.js の既定（pick 検証＋2つのリセット一覧）を静的検査で確認。**library.js が位置記憶（trk_media_positions_v1）へ書き込む経路が無いこと**をテストと check-repo 見張りの両方で監視（表示層だけの保証）。**実機での確認は未実施**（§4-26 に登録）。

- **trk173（🌊 波形シークバー、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **487/487**）、`git diff --check` 成功。包絡計算（waveColumns＝列ごとの区間最大・maxRms 正規化・1 でのクランプ・ガンマ 0.7・IndexedDB 復元ふうのただの配列・null 分岐）と描画（drawWave＝再生位置の塗り分け本数と色、解析なし／準備前／長さ不明／設定オフで canvas を隠し吹き出しも消す、静かな曲でも 1px 以上、無音列はスキップ）を偽 canvas の vm 実動検査で確認。構築（canvas は range の上の pointer-events:none・aria-hidden）・ホバー吹き出し・ResizeObserver・tick・設定トグル・core.js の既定（初期オン＋2つのリセット一覧）・CSS・4言語（3キー×4）を静的検査で確認。**実機での見た目（濃さ・つまみの見やすさ）の確認は未実施**（§4-25 に登録）。

- **trk172（⚡ スマート棚、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **479/479**）、`git diff --check` 成功。セクションの材料と並び（libSmartLast/Plays＝records と PLAYED の大きい方＋media の二重計上回避、libSmartSections＝🕒新しい順/🔥回数順/➕追加順・各50曲・空セクション非表示）、noteMediaPlayed（PLAYED への media 追記だけ・auto/manual 不変）、noteMediaPlay（30秒/半分ルール・1曲1回・逆再生/未準備は数えない・曲変わりでリセット）を vm 抜き出しの実動検査で確認。**証明の分離**（plProof が media を知らない＝プレーヤー再生だけでは共有の ▶AUTO 印にならない）はテストと check-repo 見張りの両方で監視。addedAt の引き回し（addedItem/sharedItem・songDB からの復元・両追加経路）と配線（タブ出現・セクション描画・libView の重複排除）・4言語（4キー×4）を静的検査で確認。trk172 の変更で割れた trk164 の endedMedia harness を更新（mediaPlayNotedKey 宣言＋noteMediaPlay スタブ＋計数のアサート追加）。**実機での確認は未実施**（§4-24 に登録）。

- **trk171（💿🎤 アルバム／アーティストのグループ表示、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **473/473**）、`git diff --check` 成功。グループ並び替え（アルバム名の numeric 辞書順・トラック番号順（0/負数/NaN/99999 は番号なし扱い）・アーティスト内のアルバム順・「タグなし」最後・libSort fallback）とタグ先読み（file の曲だけ・キャッシュ済みは読み直しなし・全部片付いたらデバウンスで1回だけ描き直し・グループ棚以外では描き直さない）を vm 抜き出しの実動検査で確認。棚の出現条件（libTabsOf）・libTabMatch・renderLib の見出し行・4言語テキスト（5キー×4）・sticky CSS を静的検査で確認。**実ライブラリ・実機での確認は未実施**（§4-23 に登録。Chromium/Chrome 未導入のため実ブラウザ smoke も未実施）。

- **trk170（🔖 M4Bチャプター、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **465/465**）、`git diff --check` 成功。chpl(Nero) パース（version 0/1・100ns big-endian 時刻・空名スキップ・255個／24h上限・moov→udta と moov 直下の再帰・壊れた個数宣言でも例外なし）・MEDIA_EXT の m4b 追加と共有分類（`__classify("book.m4b")` が audio に）・💤「チャプターの終わりで止める」（setSleep(-2)・endedMedia 冒頭ガードがリピート／シャッフルより優先）・プレーヤー配線（dialog.append の並び、songSelected 別ハンドラ、250ms tick 相乗り）を合成バイナリの Node/VM 実行と静的検査で確認。trk170 の変更で割れた既存テストの固定文字列を更新（trk164 の setSleep async 化＋sleepChapterEnd 宣言、trk165 の m4b 分類、trk167 の export 行、trk166/169・check-repo の dialog.append）。**実 M4B ファイル・実機での確認は未実施**（§4-22 に登録。Chromium/Chrome 未導入のため実ブラウザ smoke も未実施）。

- **trk163（ZIP／バックアップのレビュー対応、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security **61 check**／0 warning、`node:test` **401/401**）、`git diff --check` 成功。実 Info-ZIP 3.0 の標準入力メンバー出力（`printf abc | zip - -` と時刻欄を除きバイト一致の199／203バイトfixture）の受理・CRC込み展開、嘘ロケーター・終端レコード中身の食い違い（二重解釈）の `zipBad` 拒否、書斎復元のストア書き込み順（pages→covers→books→settings）をNode/VM・静的検査で確認。この環境の Info-ZIP で生成したパイプ出力CBZ（一時ファイル経由・真のパイプの両方）も受理。**実ブラウザsmokeは未実施**（Chromium/Chrome未導入）。

- **trk162（ZIP／バックアップ容量境界、2026-10-15）**：`npm run check` 成功（Static 0 failure／0 warning、Security 59 check／0 warning、`node:test` **398/398**）、`git diff --check` 成功。ZIP64 unsafe値・偽EOCD・名前／件数／64MiB中央目録境界・256回決定的ヘッダfuzz、バックアップ復元のZIP上限案内、書斎復元の実Blob画像容量、容量上限を無視してもCBZ1ページ100MiBが残ることをNode/VM・静的検査で確認。**実ブラウザsmokeは未実施**（Chromium/Chrome未導入、`npm run check` とPages workflowにブラウザ取得処理なし）。

- **trk161（バックアップ復元結果の表示、2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、Security 58 check、`node:test` **390/390**）、`git diff --check` 成功。パック領域を含む／含まない場合の表示、導入・失敗・削除数、同一ID保護、ID不明時の整理見送りと、確認後の再読み込みをNode/VM・静的検査で確認。**実ブラウザsmokeは未実施**（この環境にChromium/ChromeとPuppeteerがない）。

- **trk160（ZIP／バックアップのレビュー対応、2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、Security 58 check、`node:test` **387/387**）、`git diff --check` 成功。ZIP CRC・サイズ確認、ZIP作成と `.stpack` の読み書き、ZIP64追加フィールド境界、パス名、バックアップ復元時の同一ID保護、`__proto__` codec、Agent OST既定manifest非取得、容量設定を無視したCBZページ100MB上限をNode/VM・静的検査で確認。**実ブラウザsmoke／PC・Android実機は未実施**（この環境にChromium/ChromeとPuppeteerがなく、`tools/smoke-game-end.mjs`／`tools/e2e-trk149.mjs`／`tools/e2e-title-match.mjs`は未実行）。

- **trk159（ミカ3リストを「🪽 聖園ミカ」1つへ統合＋メモロビ2曲追加、2026-10-14）**：`npm run check` 成功（Static 0 failure／0 warning、`node:test` **371/371**）、`git diff --check` 成功。`ba-mika`（`🪽 聖園ミカ`、色 `pink`、14項目：メモリアルロビー2曲 `Daily Routine 24/7`・`You’re My Princess` → `kiss angel` 5項目 → `Aria to the Star` 3項目 → `ソロ＆参加曲` 4項目の順）、`Daily Routine 24/7` ↔ `Daily Routine 247` の表記ゆれ照合、旧3リスト（`trk-ba-mika-kiss`／`trk-ba-mika-aria`／`trk-ba-mika-vocals`）からの所持曲・開いているタブ・ユーザー編集を引き継ぐ統合、公式名・媒体・URL・全員の簡略クレジット、4言語ガイド、保存／再読込・削除尊重をNode/VMで検査（`tools/e2e-title-match.mjs` も統合リスト `trk-ba-mika` の14項目に追随更新済み）。**実ブラウザでの再実行・実曲の聴取・実動画再生・Android実機の確認は未実施。**

過去の検証件数・個別E2E・旧ブラウザ環境の回避手順は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) の「trk158整理時に移した検証記録」へ移しました。上記が現在の結果です。利用者の実機確認済み事項と残る確認項目は§4を正とします。

### 旧§7：trk155〜177の変更記録

- **trk177（2026-10-15）**：trk163〜176のレビュー追補。①**音量の平準化**：`js/fx.js` の `applyNorm()` が `window.Trk.core` をローカルに束縛し、core未取得時は安全にreturn（未束縛 `core` の `ReferenceError` 対策）。`core.*` を使うJSファイル全体の束縛を回帰テストで見張る。②**共有受信**：`share_target` inbox のファイル名・件数・注意を示す確認を取り込み前に表示。拒否時はルーティングせず一時cacheを削除し、確認手段がない場合もfail closed。ファイル名は制御文字・双方向制御文字を除去して80文字まで。OS `launchQueue` は明示操作のため二重確認しない。③**バックアップ**：許可リストに `trk_lyrics_v1` と `trk_subs_v1`（字幕遅延を含む）を追加。復元前にアドオン名・件数（最大3名＋省略数）を表示し、コードは実行せず、復元後のアドオンは全件 `enabled:false`（コード・同意指紋は保持）。④`privacy.html`、日本語／英語モバイルガイド、`docs/SECURITY.md`（F-38）、`docs/PLAYER-ROADMAP.md`（#5／#8）、`sw.js`（`trk-v2026.10.15-trk177`）を更新。

- **trk176（2026-10-15）**：🌗 書斎の明るさ/コントラスト調整（PLAYER-ROADMAP #13・読書用フィルタ）。①**js/study-room.js**：`STUDY_READ_SPECIALS = ["none","invert","grayscale","sepia"]`、`studyReadFilterPercent`（50〜150 にクランプ・数値以外は100）、`studyReadFilterCss`（**初期値 100/100/none なら "none"**＝コストゼロ。それ以外は `brightness(X%) contrast(Y%)` ＋特殊フィルタ＝`invert(1)`/`grayscale(1)`/`sepia(.8)`）、`studyApplyReadFilter`（#studyRoom に CSS 変数 `--study-read-filter` を入れ、横の % 表示も同期）。`studyPrefs.readBrightness/readContrast/readSpecial`（既定＋studyReadPrefs のクランプ/候補検証＋studyRefreshPrefsUI の同期）。バインド＝特殊フィルタは `studyBindPref`、スライダー2本は **input（ドラッグ中＝見た目だけ・保存しない）と change（保存）** の2段。TEXT 8キー×4言語。②**index.html**：⚙ 設定（自動スクロールの速度の直後）にスライダー2本（min50/max150/step5・aria-labelledby＋aria-describedby・% 値ラベル付き）と特殊フィルタのセレクト（4候補・data-i18n）＋ヒント。③**css/study-room.css**：`.study-image-stage,.study-text-stage{filter:var(--study-read-filter,none)}`＝**読書面だけ**（本棚・メニュー・TVペインは変わらない）＋スライダー/値ラベルのスタイル。**全画面フィット・拡大率とは独立**（filter は stage 全体、拡大は中の寸法/transform なので干渉しない）。④テスト `tests/trk176-read-filter.test.mjs`（5件）＝vm 実動（クランプ・読み込み・css 構築・適用）＋配線/HTML/CSS/4言語走査。`tests/study-settings.test.mjs` の harness に `studyApplyReadFilter` スタブ追加（studyRefreshPrefsUI が新参照を持ったため）。⑤check-repo に trk176 見張り追加。⑥日英ガイド（study-room.md／en.md に 🌗 の項目）、§4-28・§4.1-28・§5（sw 行の cache 名も更新）・PLAYER-ROADMAP #13→[x]、`sw.js` cache を `trk-v2026.10.15-trk176` へ。**実機での確認は §4-28 に登録**。これで ROADMAP のプレイヤー/書斎系（#1〜#16）はすべて消化＝残りは安定版プレーヤー後の gapless+crossfade と範囲外の記録のみ。

- **trk175（2026-10-15）**：📜 書斎の自動スクロール（PLAYER-ROADMAP #12・ハンズフリー縦読み）。①**js/study-room.js**：`STUDY_AUTO_SCROLL_SPEEDS = [20, 45, 75, 120, 180]`（px/秒・既定75）と `STUDY_AUTO_SCROLL_STOP_CODES`（↑↓・Space・Enter・NumpadEnter・PageUp/PageDown・Home・End）、`STUDY_RESERVED_KEYS` に `KeyA` 追加（A＝トグルなので割り当て不可）。自動スクロール節（studyVerticalScroll の直後）＝`studyAutoScrollFrame`（rAF・コマ間の時間差は100msまでに丸める・端数の carry を持ち越して整数 px だけ stage.scrollTop に足す・`scrollTop + clientHeight >= scrollHeight - 1` で自動 Halt＋End 案内）、`studyStartAutoScroll`（縦読み漫画モード以外は needVertical 案内で動かない）、`studyStopAutoScroll`（停止そのものは無通知＝止まることが目印）／`studyToggleAutoScroll`、`studyAutoScrollHalt`（冪等・rAF キャンセルと状態リセットだけ）、`studySyncAutoScrollBtn`（対象のときだけ ⏩ ボタン表示・aria-pressed と dataset.i18n/textContent のラベル切替・対象外なら静かに Halt）、`studyAutoScrollSpeedValue`（候補検証）。`studyPrefs.studyAutoScrollSpeed`（既定＋studyReadPrefs のインライン検証＋studyRefreshPrefsUI のセレクト同期）。停止トリガー＝`studyImagePointerDown` 先頭（タップ）・wheel ハンドラ先頭（Ctrl+ホイールの拡大は停止後もそのまま）・studyKeyDown（実行中は A でトグル、移動キーと割り当ての次へ/前へは**停止だけ**して元の動作はしない）・部屋のクローズ・studyBackToShelf・studyRenderCurrentBook（別の本を開くとき）。配線＝`studyBindPref("studyAutoScrollSpeed", …)`（change で再検証＋ノード値の正規化・実行中なら次のコマから新速度）と ⏩ ボタンの click。TEXT 13キー×4言語＋`studyVerticalHint` に「Aで自動スクロール」を追記×4。②**index.html**：ツールバーに `#studyAutoScrollBtn`（studyZoomGroup の直後・初期 hidden・aria-pressed）、⚙ 設定に速度セレクト `#studyAutoScrollSpeed`（5段階＋hint・拡大の送り幅の直後）、ヘルプに `<dt>A</dt>` 行。③**css/study-room.css**：`.study-auto-scroll-btn[aria-pressed="true"]`（アンバー＝実行中）。④テスト `tests/trk175-auto-scroll.test.mjs`（8件）＝vm で状態機を実動検証（速度検証・開始条件・等速＋carry・下端停止・停止/トグル/ボタン同期・生きた速度変更）＋配線/HTML/CSS/4言語の走査。`tests/study-settings.test.mjs` の harness に自動スクロールのスタブ追加（studyKeyDown が新参照を持ったため）。`tools/check-study-room.mjs` のキー検査は KeyA を予約側へ更新。⑤check-repo に trk175 見張り追加。⑥日英ガイド（study-room.md／en.md に 📜 の項目）、§4-27・§4.1-27・§5（sw 行の cache 名も trk163→trk175 へ是正）・PLAYER-ROADMAP #12→[x]、`sw.js` cache を `trk-v2026.10.15-trk175` へ。**実機での確認は §4-27 に登録**。

- **trk174（2026-10-15）**：📈 進捗フィルター（PLAYER-ROADMAP #15・未聴/継続/完了）。①**index.html**：曲リストのツール列（検索・並べ替えの隣）に `#libProgress` セレクト（すべて／未聴／継続中／完了・data-i18n の4言語）。②**js/i18n.js**：5キー×4言語（libProgressLabel/progAll/progNew/progProgress/progDone）。③**js/core.js**：`libProgress: pick(prefs.libProgress, ["all","new","progress","done"], "all")`（既定＝すべて・検証つき）＋2つのリセット一覧に復元。④**js/library.js**：`libPositions()`（localStorage `trk_media_positions_v1` の読み取りだけ・壊れた保存/配列/null でも {} に落ちる）と `libProgressOf(x, positions)`（純粋関数）＝**継続**：位置記憶が残る曲（位置はふつう指紋 size:duration で保存されるので、選曲時に覚えた `songPrefs.keyFp` の対応も引く）。**完了**：位置が消えていて、かつ一度通して聴いた回数がある（PLAYED の manual/auto＝🎮 クリア/視聴・media＝🎧 プレーヤー計数（trk172）・records の plays）。**未聴**：どちらもない。⚠ 位置記憶は最後まで聴くと消える設計なので「完了」を位置だけでは判定できない＝回数で見る（ROADMAP メモ「位置記憶＋duration で算出」からの**意図した変更**・§4.1-26 と ROADMAP に記録）。renderLib は `progMode !== "all"` のとき items を絞るだけ＝**表示層のみ**（検索・タブ・💿🎤⚡ 棚・グループ見出しと組み合わせ可。library.js が位置記憶へ setItem したら check-repo が失敗する見張り付き）。initLibrary で選択を復元・change で保存＋再描画。⑤テスト `tests/trk174-progress-filter.test.mjs`（6件）：libPositions（壊れた保存）と libProgressOf（曲キー/指紋・0位置・PLAYED 3種・records・位置が回数に勝つ・未聴）を vm 実動検証＋select/配線/4言語/既定値走査。⑥check-repo trk174 見張り追加。日英ガイド（appearance.md／en.md の検索・並べ替えの文）・§4-26・§4.1-26・§5・PLAYER-ROADMAP #15→[x]、`sw.js` cache を `trk-v2026.10.15-trk174` へ。**実機での確認は §4-26 に登録**。

- **trk173（2026-10-15）**：🌊 波形シークバー（PLAYER-ROADMAP #14）。①**js/media-player-mode.js**：シークバー（native range）の上に **pointer-events:none の canvas** を重ね、解析キャッシュ（`core.analysis`＝trk_analysis_cache_v1・端末内）の **rms 包絡**を描く。`waveColumns(a, cols)`（純粋関数）が 1 デバイスピクセル列ごとの区間最大 rms を maxRms で正規化しガンマ 0.7 で補正（静かな部分も見える）。`drawWave()` が 250ms tick で**再生済み＝アンバー／未再生＝水色**に塗り分け（曲キー・frames・幅の sig で包絡をキャッシュ、ResizeObserver で無効化）。解析が無い曲（長い曲・大きなファイル・🪶軽量化の「解析しない」）・準備前・設定オフでは canvas を隠す＝ふつうのバーのまま。新しい解析・ファイル読み・送信はなし（既存の解析を読むだけ）。②**ホバー吹き出し**：pointermove でその位置の時刻（mm:ss）を表示（pointerleave で消す）。**ホバーサムネイル（動画フレーム）は今回見送り**＝オフスクリーンでのシーク＋描画という別デコード経路が要るため（ROADMAP #14 に注記。需要が確認できたら別建て）。③**設定「🌊 波形シークバー」**（🔆 画面を消灯させない の隣の details パネル・`settings.mediaWave` 初期オン＝core.js の既定と2つのリセット一覧に追加）。④range はそのまま＝ドラッグ・クリック・キー・AT は native の動作（canvas は aria-hidden）。TEXT 3キー×4言語。⑤**css/style.css**：`.mediaProgressWrap`（position:relative・min-height 22px）・`.mediaWave`（absolute 重ね・pointer-events:none）・`.mediaWaveTip`（吹き出し）。⑥テスト `tests/trk173-waveform.test.mjs`（8件）：waveColumns（列ごとの最大・正規化・クランプ・ただの配列＝cache 復元形・null 分岐）と drawWave（塗り分けの本数と色、解析なし/準備前/長さ不明/設定オフで隠す、静かな曲のガンマ、無音列スキップ）を偽 canvas の vm で実動検証＋配線・既定値・CSS 走査。⑦check-repo trk173 見張り追加。日英ガイド（play.md／en.md のメディアプレーヤー行）・§4-25・§4.1-25・§5・PLAYER-ROADMAP #14→[x]、`sw.js` cache を `trk-v2026.10.15-trk173` へ。**実機での見た目確認は §4-25 に登録**。

- **trk172（2026-10-15）**：⚡ スマート棚（PLAYER-ROADMAP #11・「最近追加」「よく再生」）。①**js/library.js**：曲リストのタブ帯に **⚡スマート**（⭐お気に入りの右）を追加。再生履歴（PLAYED＝🎮 リザルトの視聴/クリア記録・records）か追加日時（addedAt）の材料が1件でもあれば出る。中身は3セクション＝**🕒 最近再生**（last の新しい順）・**🔥 よく再生**（回数順）・**➕ 最近追加**（addedAt の新しい順）で各50曲まで・空セクションは非表示。見出しは trk171 の `.libGroupHead`（sticky）を再利用（`libSectionHead`）。同じ曲が2セクションに出ても libView（TV ◀▶ の順）は1曲1回。並びは `libSmartSections`（純粋関数・vm テスト済み）。🔥 の回数は「records.plays と PLAYED の manual+auto の**大きい方**＋PLAYED.media」＝🎮 の同じプレイの二重計上を避ける近似。②**🎧 プレーヤー再生の別建て計数**：`noteMediaPlayed(key)`（library・export 済み）が PLAYED に `media` を+1 と last を更新。**media-player-mode.js** の `noteMediaPlay()` が 250ms tick で「30秒（曲が60秒未満なら半分）を超えたら1曲1回だけ」計数（逆再生中・videoReady 前は数えない）。endedMedia はフラグをリセットしてから数える＝短い曲も最後まで再生すれば入り、リピートは周ごとに計上。openMedia（開き直し）と songSelected（別ハンドラ購読＝既存 pin を割らない）でもリセット。③**証明は不変**：plProof（共有プレイリストのクリア/視聴条件と ▶AUTO 印）は auto/manual だけ＝プレーヤー再生だけでは証明にならない（意図した分離・テストと check-repo で監視）。④**addedAt の引き回し**：`addedItem(file, video, addedAt)`／`sharedItem(r)` が it.addedAt を持つようになり、songDB の記録から再起動後も復元（➕最近追加の材料。フォルダスキャンの曲は日時を持たないので対象外＝既知の制限）。⑤TEXT 4キー×4言語（libTabSmart/libSmartRecent/libSmartTop/libSmartAdded）。保存への書き込みは PLAYED（shadow_taiko_played_v1）への追記だけ＝外部送信なし。⑥テスト `tests/trk172-smart-shelf.test.mjs`（6件）：libSmartLast/Plays/Sections・noteMediaPlayed・noteMediaPlay（30秒/半分ルール・1曲1回・逆再生/未準備は数えない・曲変わりで新しく計数）を vm 抜き出しで実動検証＋配線・plProof 不変・4言語走査。⑦check-repo trk172 見張り追加（plProof が media を知ったら失敗）。日英ガイド（appearance.md／en.md の曲タブ行）・§4-24・§4.1-24・§5・PLAYER-ROADMAP #11→[x]、`sw.js` cache を `trk-v2026.10.15-trk172` へ。**実機での確認は §4-24 に登録**。

- **trk171（2026-10-15）**：💿🎤 アルバム別／アーティスト別のグループ表示＋トラック番号順（PLAYER-ROADMAP #16・trk167 のタグ土台の上）。①**js/library.js**：曲リストのタブ帯に **💿アルバム／🎤アーティスト** の棚を追加（アルバム名／アーティスト名を持つ曲＝🎶曲プロフィール → 🏷タグ → カタログ の `songDisplayMeta` 由来が1つ以上あるときだけ出る。曲数は棚の全曲）。棚の中は**グループ見出し行**（`.libGroupHead`＝スクロール中 sticky・💿はアルバム名＋アーティスト名＋曲数）ごとにまとめ、並びは「グループ名の辞書順（numeric 対応・Vol.2 → Vol.10）→ アーティスト棚では中でアルバム順 → トラック番号順（`libTrackNoOf`＝TRCK 由来・1〜9999 だけ受理・番号なしは後ろ）→ 選んでいる並び順（libSort）を fallback」。**グループの無い曲は「タグなし」グループで最後**。②タグの先読み：通常タグは行が見えたとき読むが、グループ棚は分け方が決まらないので `libEnsureGroupTags` が表示行数ぶん（LIB_SHOW=300）を先に読みはじめ（`loadSongTags`＝withSongArtSlot 2並列）、1件届くごとに `libGroupRerenderSoon`（250ms デバウンス）で並び直し＝描き直し storm 防止。読み込み中は「🏷 タグを読み込み中…」の案内。③グループ化は**表示だけ**：保存データ・プレイリスト・タグは触らない（読み取り専用の trk167 経路のまま）。TEXT 5キー×4言語（libTabAlbums/libTabArtists/libNoTagsGroup/libGroupCount/libGroupTagsLoading）。④**css/style.css**：`.libGroupHead/.libGroupName/.libGroupSub/.libGroupN`（sticky 見出し）。⑤テスト `tests/trk171-album-groups.test.mjs`（8件）：`libGroupCmp` 等を vm 抜き出しで実動検証（アルバム順・トラック番号順・タグなし最後・fallback・先読みとデバウンスの1回だけ描き直し）＋配線・4言語・CSS 走査。⑥check-repo trk171 見張り追加。日英ガイド（appearance.md／en.md の曲タブ行）・§4-23・§4.1-23・§5・PLAYER-ROADMAP #16→[x]、`sw.js` cache を `trk-v2026.10.15-trk171` へ。**実ライブラリでの確認は §4-23 に登録**。

- **trk170（2026-10-15）**：🔖 M4Bチャプター（PLAYER-ROADMAP #10）。①**js/audio-art.js**：`extractChapters(file)`（拡張子ゲート m4b/m4a/mp4/mov）→ `[{t:秒,text}]` 昇順 or null。読みは **chpl(Nero) ボックスだけ**＝FFmpeg mov.c `mov_read_chpl` と同じ並び（version+flags 4B → version≠0 なら予約 4B → 個数 1B → 項目[開始 8B big-endian の100ns・名前長 1B・UTF-8名]）。`findChpl` は moov→udta 直下と moov 直下の両方を深度10・8192ボックス・2MiBスライスの上限で再帰走査（既存の MP4 箱走査の流儀）。空名は項目ごと飛ばす、t は [0, 86400) 秒だけ受理、名前は MAX_TAG_TEXT(200) で切り詰め、個数は MAX_CHAPTERS=255（`limits.chapters` で公開）。**iTunes 方式チャプタートラック（text/tx3g＋stbl）は非対応**（§4.1-22 に注記）。②**js/library.js**：`MEDIA_EXT` に `m4b` 追加＝.m4b がフォルダ取込・共有・相乗り収集の対象に（前提の修正）。③**js/media-player-mode.js**：「🔖 チャプター」折りたたみパネル（字幕パネルの直後＝dialog.append …subsBox, **chapBox**, interpBox…・**対応拡張子の曲だけ表示**）。一覧（時刻＋章名・クリックでジャンプ）、いまの章のハイライト（250ms tick に相乗り・`chapterIndexAt` は+0.25秒許容の二分探索・逆再生中は更新しない）、⏮/⏭（⏮ は今の章の3秒超→先頭、それ以外→1つ前）。読みは曲変更・起動時（`loadChapters(true)`・songSelected は**別ハンドラで購読**＝trk169 の固定文字列を割らない）とパネルを開いたとき。chapCache（曲キー→結果・50件で全消去・メモリのみ）。💤 スリープに「**チャプターの終わりで止める**」を追加（option value="chapter" → `setSleep(-2)`＝async 化。次の章の開始（+1秒ガード・最終章なら曲の終わり）を `sleepChapterEnd` に入れ、tick の `checkChapterSleep` と `endedMedia` 冒頭ガードの二重経路で `saveMediaPosition(true)`→pause→トースト。手動選曲で解除・stopSleepTimer でリセット）。TEXT 12キー×4言語。開閉は settings.mediaChapOpen に記憶。④**css/style.css**：`.mediaChapBox`/`.mediaChapList`/`.chapLine`/`.chapLineActive`（歌詞・字幕パネルを踏襲したアンバー系）。⑤テスト `tests/trk170-chapters.test.mjs`（11件）：合成 chpl バイナリ（version 0/1・moov 直下/udta 経由・空名・ソート・255個上限・24h超・壊れた個数宣言・拡張子ゲート）を vm 実行の audio-art.js で実読み＋MEDIA_EXT・配線走査。dialog.append の固定文字列3箇所（check-repo×2・tests trk166/trk169）を新しい並びへ更新。⑥check-repo 見張り追加（書き戻し・fetch 不在も監視）。日英ガイド（play.md／en.md のメディアプレーヤー行）・§4-22・§4.1-22・§5・PLAYER-ROADMAP #10→[x]、`sw.js` cache を `trk-v2026.10.15-trk170` へ。**実 M4B での確認は §4-22 に登録**。

- **trk169（2026-10-15）**：💬 字幕（SRT/VTT・PLAYER-ROADMAP #9）。①**js/subtitles.js**（新規・lyrics.js の直後に読込）：SRT/VTT 兼用パーサ `parseSubtitles`（「空行区切りの塊から `-->` 行を探す」1つの走査で両形式を吸収。SRT のカンマms・VTT のドットms/短縮時刻 MM:SS.mmm/キューID/position 指定、NOTE・STYLE 塊は自然に飛ばす、`{\an8}` 等のASS装飾と `<i>` 等のHTML風タグを掃除、end<start はクランプ、時刻順に整列）。上限（50万字・5000キュー・1キュー500字/4行）。`activeCues`（二分探索＋最大4件＝60fpsの描画ループでも軽い）。**遅延調整**は offsetMs（±5分・>0 で字幕を遅く表示）で解決し、保存は localStorage `trk_subs_v1` に曲キー単位（1曲512KB・合計1MB、古い順に追い出し＝今の曲は残る。フォルダ字幕の曲でも遅延だけ残せる）。**優先順：手で選んだファイル → フォルダの同名 .srt/.vtt**。埋め込み字幕トラックはブラウザ制約で対象外（外部ファイル優先＝ROADMAP 方針）。②**表示は DOM オーバーレイ**：映像は canvas に描くためネイティブ `<track>` は画面に出ない → メディアプレーヤーの stage と video-max の stage に `.mediaSubs`/`.videoMaxSubs`（pointer-events:none＝クリックは通す）を重ね、250ms周期（メディアプレーヤー）と毎フレーム（video-max）で `currentTexts()` から更新。**📌 画中画だけはビデオ要素そのものが出る**ので、同じ内容を WebVTT に変換（遅延を焼き込み）して `<track>` を1本だけ付け外しする（blob URL は revoke 管理）。逆再生中は隠す（時計が違うため＝歌詞と同じ扱い・pauseOverlay）。③**library.js**：フォルダのスキャン（📁開く／📤共有・再帰ピッカー）が `.srt`/`.vtt` も集め、同じフォルダの同名曲に `it.subsFile` を付ける（両方あったら .vtt 優先。💾端末に残す曲には付かない＝手動選択の保存で代替）。④**media-player-mode.js**：「💬 字幕」折りたたみパネル（歌詞パネルの直後・**動画の曲だけ表示**）＝出典表示・「📄 字幕ファイルを選ぶ」（.srt/.vtt）・「✖ 選んだ字幕を消す」・「字幕を表示する」（settings.mediaSubsOn＝初期オン）・遅延 −/↺/＋（±0.25s刻み）。読み込みは曲変更・プレーヤー起動時（パネルが閉じていてもオーバーレイのため読む）とパネルを開いたとき。開閉は settings.mediaSubsOpen に記憶。TEXT 19キー×4言語。⑤テスト `tests/trk169-subtitles.test.mjs`（8件）：subtitles.js 全体を vm 実行し、パース（両形式・掃除・上限）・toVtt（遅延焼き込み）・保存/追い出し・優先順・PiPトラックの付け外しまで実動検証＋配線走査。既存テスト2件の固定文字列を新しい並びへ更新（trk166 の dialog.append/songSelected、trk168 の sw 版数を汎用形に）。⑥check-repo 見張り追加（書き戻し・fetch 不在も監視）＋dialog.append 見張り2箇所を更新。日英ガイド（play.md／en.md のメディアプレーヤー行）・§4-21・§4.1-21・§5・PLAYER-ROADMAP #9→[x]、`sw.js` cache を `trk-v2026.10.15-trk169` へ。**実動画での確認は §4-21 に登録**。

- **trk168（2026-10-15）**：🔊 音量の平準化（ReplayGain方式・PLAYER-ROADMAP #8）。①**材料は2つ、優先順つき**：(a) ファイルの ReplayGain タグ＝trk167 の `extractTags` に `rgTrackGain` を追加（ID3 TXXX:REPLAYGAIN_TRACK_GAIN（v2.2 TXX も・UTF-16 対応）、FLAC/Ogg/Opus の Vorbis コメント（キー大小無視）、MP4 freeform `----:com.apple.iTunes:REPLAYGAIN_TRACK_GAIN`（mean/name/data 検証）。値は "-6.53 dB" 形を parseRgDb で数に、±24dB 超は壊れた値として無視）、(b) タグが無ければ**解析の loudness**＝`analyzeAudio`（js/media.js）にゲート付きRMSのdB（最大フレームの15%以上のフレームだけのエネルギー平均＝無音区間に平均を引っ張られない）と peak（最大サンプル絶対値）を追加。②**キャッシュ後方互換**：`trk_analysis_cache_v1` の記録に loudness/peak を一緒に保存するが、`analysisCacheValid` は据え置き＝**古い記録も有効のまま**（`loudnessDb()` が rms から計算し直す）。ANALYSIS_CACHE_VERSION も据え置き（一斉無効化しない）。③**適用**：fx.js の音の通り道に**常設の G.norm ゲイン**を追加（音量 → **平準化** → リミッター/出口。エフェクトがオフでも働く＝オンのときは gain 1 の素通し）。`normPlan`（純関数）で補正量を計算：目標 -16 dB（タグなし時）、−18〜+9 dB クランプ、**ピークガード**（上げるとき 0.98/peak 天井＝最大サンプルがフルスケールを超えない）、解析なしの曲は lin 2 天井。④**設定UI**：「🎛 サウンドエフェクト」のリミッターの下に「🔊 音量の平準化」見出し＋「曲ごとの音量をそろえる」チェック（初期オフ・settings.fxNorm・saveUserPrefs 自動永続）＋状態行（「いま：x.x dB（タグ/解析）」「素通し」「音を再生すると効きます」）。オンにした瞬間・mediaReady・songTags（library.js の trk167 タグ到着イベント）で `applyNorm()`＝通り道が無ければ作る。`TrkFX.normInfo()` を公開。⑤**読み取り専用**：タグ読み取りも解析も端末内だけ、書き戻し経路ゼロ（createWritable 不在を見張りで担保）。⑥テスト `tests/trk168-loudness.test.mjs`（4件）：合成バイナリ（TXXX UTF-8/UTF-16・Vorbis・MP4 freeform）からの rgTrackGain 実読＋trk167 回帰、media.js スライスを vm 実行して合成音声（無音1秒＋振幅0.5矩形波1秒）の loudness=-6.02dB・peak=0.5・古いキャッシュ追い越し、normPlan の純関数テスト（タグ優先・クランプ・ピークガード・NaN素通し）、配線走査（4言語文言・キャッシュ後方互換・sw 形状）。⑦check-repo 見張り追加。日英ガイド（sound.md／en.md「Sound effects」）・§4-20・§4.1-20・§5・PLAYER-ROADMAP #8→[x]、`sw.js` cache を `trk-v2026.10.15-trk168` へ。**実音源・実機での確認は §4-20 に登録**。

- **trk167（2026-10-15）**：🏷 埋め込みテキストタグの表示（PLAYER-ROADMAP #7）。①**audio-art.js に `extractTags`**（extract のジャケット経路・extractLyrics は無変更＝回帰テスト付き）：ID3 TIT2/TPE1/TALB/TPE2/TRCK/TCON（v2.2 の TT2/TP1/TAL/TP2/TRK/TCO も。Latin-1/UTF-16±BOM/UTF-16BE/UTF-8）、MP4 ©nam/©ART/©alb/aART/©gen＋**trkn はバイナリ**（8バイトから track/trackTotal に分解）、FLAC/Ogg/Opus の TITLE/ARTIST/ALBUM/ALBUMARTIST/TRACKNUMBER/TRACKTOTAL/GENRE（キーは大文字小文字区別なし）。`normalizeTags` でトリム・200字上限・"3/12" のトラック番号分解、全部空なら null。**読み取り専用**＝書き戻し経路なし（`createWritable` 不在を見張りで担保）。②**library.js**：`songTags`（メモリ Map・song key 単位、リロード後は読み直し＝正はファイルの中）＋`loadSongTags`（サムネイルと同じ slot 制限・pending 重複防止・負結果も記憶）＋**表示名の優先順を `songDisplayTitle` に挿入**＝「🎶 ユーザー設定名 → 🏷 タグ → カタログ曲名 → 元ファイル名」（TITLE-MATCH.md に方針を記録）。読み込みタイミング＝行が見えたとき（サムネイルと同じ IntersectionObserver）と選曲時（selectSong）。タグが届いたら `refreshRowTags` が**その行だけ**をその場で更新（`data-song-key`・全再描画しない）、選曲中の曲はバナーも更新、`core.emit("songTags")` でメディアプレーヤー側も追従。サブ行（アーティスト・アルバム）は `songDisplayMeta`（ユーザー設定 → タグ → 曲オブジェクト）でリスト・バナー・メディアプレーヤー（ヘッダ・キュー・Media Session）に統一。**カタログ照合（plWish 系）はファイル名側のまま＝タグは照合キーに関与しない**（既存行 `plNormTitle((metaOf…).artist || it.artist)` を見張りで固定）。`window.songDisplayTitle` をグローバル公開（favs.js/game.js/study-room.js/video-max.js の既存 typeof ガードが実際に届くようになった）。③テスト `tests/trk167-audio-tags.test.mjs`（6件）：audio-art.js 全体を vm で実行し合成バイナリ（ID3 v2.2/2.3・UTF-16・MP4 trkn バイナリ・FLAC/Ogg/Opus）から実読、優先順は library.js の実関数抽出で検証、ジャケット・歌詞経路の回帰付き。④check-repo 見張り追加。日英ガイド（appearance.md／en.md のジャケット項目の隣）・TITLE-MATCH.md・§4-19・§4.1-19・§5・PLAYER-ROADMAP #7→[x]（グルーピング表示・トラック番号順は #16 として起票）、`sw.js` cache を `trk-v2026.10.15-trk167` へ。**実音源での確認は §4-19 に登録**。新しい UI 文言はなし（表示だけなので 4 言語テキスト追加なし）。

- **trk166（2026-10-15）**：🎤 歌詞表示（PLAYER-ROADMAP #6）。①**js/lyrics.js**（新規・audio-art.js の直後に読込）：LRCパーサ `parseLrc`（[mm:ss.xx]／[mm:ss]／[mm:ss.xxx]／[mm:ss:xx]、1行複数時刻、時刻順不同の整列、`[offset:±N]`＝仕様どおり「+で早く」、拡張LRCの `<mm:ss.xx>` 単語タグは行単位に丸める、ti/ar/al/by/re/ve のIDタグはメタへ・知らない [xx:yy] 行は歌詞として残す、時刻タグが無ければ synced:false の素のテキスト）。上限（10万字・1000行・1行50時刻）。`activeLineIndex`（二分探索）。**解決の優先順**＝手で選んだ歌詞 → フォルダの同名 .lrc → 埋め込みタグ（`resolveLyrics`）。手で選んだ歌詞は localStorage `trk_lyrics_v1` に曲キー単位で保存（1曲256KB・合計512KB、超えたら古い順に追い出し＝今の曲は残す）。②**audio-art.js に `extractLyrics`**（extract のジャケット経路は無変更）：ID3 USLT/ULT（Latin-1/UTF-16±BOM/UTF-16BE/UTF-8）＋ SYLT/SLT（ミリ秒形式だけ→秒の `lines` に正規化・整列。MIDI形式はテンポ無しでは秒に直せないので読み飛ばし）、MP4 `©lyr`（data kind 1/0）、FLAC/Ogg Vorbisコメント LYRICS/UNSYNCEDLYRICS（大文字小文字区別なし）。歌詞は256KB上限。**読み取り専用**＝書き戻し経路は無い（createWritable 不在を見張りで担保）。③**library.js**：フォルダのスキャン（📁開く／📤共有）が `.lrc` も集め、同じフォルダの同名曲に `it.lyricsFile` を付ける（💾端末に残す曲には付かない＝手動選択の保存で代替）。④**media-player-mode.js**：🎤 パネル（`<details>`、シーークバーの直下）＝出典表示（埋め込み／フォルダ／手動＋非同期歌詞の注記）・「📄 歌詞ファイルを選ぶ」（.lrc/.txt）・「✖ 選んだ歌詞を消す」・同期リスト。ハイライトは renderMedia の250ms周期に相乗り（行が変わったときだけ class 付け替え＋`scrollIntoView(center,smooth)`）、行クリックでシーク（`seekToLyric`＝逆再生中は止めてから）。**逆再生中はハイライトを止める**（時計が違うため）。曲変更（songSelected）・プレーヤー起動（openMedia）・言語変更で作り直し。開閉は設定 `mediaLyricsOpen` に記憶。パネルを開いたときだけ歌詞を読む（埋め込みタグはファイルアクセスを伴うので）。TEXT 14キー×4言語。⑤テスト `tests/trk166-lyrics.test.mjs`（11件）：lyrics.js と audio-art.js は**実ファイル全体を vm で実行**し、合成バイナリ（ID3v2.3/2.4 USLT・UTF-16、SYLT（整列・UTF-16・MIDI形式スキップ）、MP4 ©lyr の入れ子ボックス、FLAC/Ogg/Opus コメント）から実際に読むところまで検証。ジャケット経路の回帰テスト付き。⑥`tools/check-repo.mjs` 見張り追加＋既存の dialog.append 見張りを新しい並びへ更新。日英ガイド（play.md／en.md のメディアプレーヤー行）・§4-18・§4.1-18・§5・PLAYER-ROADMAP #6→[x]、`sw.js` cache を `trk-v2026.10.15-trk166` へ。**実ファイルでの確認は§4-18に登録**。

- **trk165（2026-10-15）**：📥 OSの共有／「このアプリで開く」の受け口（PLAYER-ROADMAP #5＝🥈最優先）。①**share_target**（manifest.webmanifest）：共有シートからのPOSTを `sw.js` の `handleShareTarget` が受け、ファイルだけ（title/text/urlは無視）を CacheStorage `trk-share-inbox-v1` に一時保存して `index.html?shared=…` へ303で戻す。一時保存は1件ずつ try/catch（容量不足等は partial/error で合図）。**inboxキャッシュは activate のバージョン掃除から除外**（更新をまたいで受け取りが消えない）。②**file_handlers**（デスクトップ）：`launchQueue.setConsumer` で File を直接受け取り、同じ振り分けへ（single-client＝起動中でも届く）。③**js/share-inbox.js**（新規・backup.js の後ろで読込）：起動時（load後）に inbox を読んで File に戻し、**既存の取り込み経路だけ**へ渡す＝曲→`Trk.library.addSongFiles`／動画→`addVideoFiles`（拡張子表 MEDIA_EXT・VIDEO_EXT を library から公開）／CBZ・ZIP→`Trk.study.importArchives`（書斎の凍結APIに追加）／.stpack と **pack.json を含む ZIP**→`Trk.custom.installAndUse`（パックインストーラの入口そのまま。ZIPの判定は `/(^|\/)pack\.json$/` の存在だけを見る振り分け専用ののぞき見で、検証は既存のインストーラが行う）。**新しい検証入口は作っていない**（上限・形式検査はすべて既存経路）。受け取れない形式は「📥 受け取れないファイル：名前（先頭3件＋件数）」で案内（4言語。core.js の Import 報告と同じ作法）。処理後に inbox は削除（再処理ループ防止）、`?shared=` は history.replaceState で掃除。④テスト `tests/trk165-share-inbox.test.mjs`（10件）：実ソースvm抽出で振り分け（拡張子優先・動画MIME・音声MIME単独は正直に拒否・m4bは現行 MEDIA_EXT に無いので非対応扱い＝ROADMAP #10 領域）、pack.json のぞき見（壊れたZIPは書斎側へ）、ルーティング先、SWの一時保存とリダイレクト合図（empty/partial/error）、ページの引き取り（prefix外は触らない・壊れたX-Share-Nameの名前フォールバック・全件削除）、manifest整合、配線。⑤`tools/check-repo.mjs` に見張り追加（manifest・スクリプト順・SW分岐・公開API・4言語）。日英ガイド（mobile.md／en.md「スマホで遊ぶ」）・この引継ぎ（§4-17・§4.1-17・§5）・PLAYER-ROADMAP #5 を更新し、`sw.js` cacheを`trk-v2026.10.15-trk165`へ。**実機確認はインストール済みPWAが前提のため§4-17に登録（ヘッドレス不可）。iOS Safariは非対応＝仕様**（Capacitor側は別対応）。

- **trk164（2026-10-15）**：▶ メディアプレーヤーの強化第1弾。`docs/PLAYER-ROADMAP.md`（ユニバーサルプレーヤー調査の台帳）の🥇最優先4項目（#1〜#4）を実装。①**📌画中画（PiP）**：コントロール列の「全画面で表示」の右にボタンを追加。`document.pictureInPictureEnabled`＋`requestPictureInPicture` の実在だけを見て、非対応ブラウザでは無効化＋タイトルで理由を表示（案内は4言語）。enter/leaveイベントで表示状態を追従させ、プレーヤーを閉じるときは `exitPictureInPicture()` で浮き窓を一緒に終える。②**🔆 Screen Wake Lock**：「動画の再生中」だけ取得する（`hasVideoFrames()` があり、再生中で、タブが表で、設定オンのとき）。音声だけの再生では画面消灯を妨げない。renderMedia の250ms周期と visibilitychange 復帰で取得／解放を監視し、ブラウザ側解放（releaseイベント）にも追従、closeMedia で即解放。設定は 🎬 動画キー／壁紙パネルの隣に「🔆 画面を消灯させない」パネルを追加（`mediaWakeLock`、既定オン＝`!== false` 方式）。③**⏪スマート巻き戻し**：`mediaResumeRewind`（0/3/5/10/15/30秒、既定オフ＝プロジェクトのオプトイン慣習）。「続きから再生」の入口（プレーヤーを開いたとき・キューから曲を選んだとき）だけ保存位置からN秒戻す（`savedMediaPosition({resume:true})`）。一時停止からの再開では戻さない。あわせて openMedia の続き位置シークを「止まっている／終わっているときだけ」に変更（再生中の飛び防止）。④**💤スリープタイマー強化**：分数（15/30/60分）に「この曲の終わり」モードを追加（selectの `track` → `setSleep(-1)` → `sleepTrackMode`）。曲終わりで endedMedia がリピート／シャッフルより優先して、続き位置を消して停止する（手で別の曲を選ぶと解除）。分数モードは停止15秒前から音量をフェードアウト（`planSleepFade` が「フェードがタイマーに入りきるか」を判定。逆再生中は逆再生側の音量管理を尊重して触らない）、停止・解除時は設定音量へ戻す。設定登録は core.js サニタイザー（`mediaResumeRewind: pick(...)`・`mediaWakeLock: !== false`）＋ resetVideoPrefs／resetAllPrefs の両リセット。テストは `tests/trk164-media-controls.test.mjs`（13件）：実ソースから純関数（巻き戻しの計算・フェード計画・savedMediaPosition のガード・setSleep／stopSleepTimer のタイマー掃除・endedMedia の優先順）を vm で切り出して検証＋TEXT 4言語・core.js 登録・配線のsource-scan。新TEXTキー11個×4言語、日英ガイド（play.md／en.md）を更新し、`sw.js` cacheを`trk-v2026.10.15-trk164`へ。実機確認は§4-16に登録。

- **trk163（2026-10-15）**：trk162のレビュー対応。①**【中・回帰】**Info-ZIPが標準入力から書いたZIP（パイプで作ったCBZ・パック）を丸ごと`zipBad`で拒否していた問題を修正（F-37）：ZIP64が不要でも置かれる終端レコード＋ロケーターを、ロケーターが正しく指し終端レコードの中身（ディスク番号・件数・中央目録の大きさ／位置）がEOCDと一致するときだけ中央目録の終わりとして受理。食い違いは従来どおり拒否＝二重解釈は引き続き塞いだまま。②**【低】**書斎ストアの復元を参照される側から（pages→covers→books→settings）に組み替え、途中失敗時に「存在しないページを指す本」が残らないように。③**【低】**固定上限（backupHardLimit）の案内に「作成時に書斎などの領域を外す／範囲を分ける」、パック導入失敗の内訳に「不要なパックを削除してからもう一度復元」の逃げ道を4言語で追記。④**【情報】**ZIP作り手互換性（エクスプローラー／macOS／スマホのCBZ、`flags`完全一致）の実機確認を§4-15に登録（`flags`は緩めていない）。`tools/check-security.mjs` に見張り2ルール追加（61 check）。日英ガイド・`docs/SECURITY.md`・この引継ぎを更新し、`sw.js` cacheを`trk-v2026.10.15-trk163`へ。自動検証は§6。

- **trk162（2026-10-15）**：ZIP reader/writerの固定上限を1アーカイブ250,000項目・中央目録64MiBへ設定。バックアップ生成／復元にはJSON・レコード固定上限を追加し、無視設定でも解除しないエラー案内を4言語化。書斎復元はアルバム合計・画像単体・文章等の通常上限を、ページBlobの実サイズと合わせて検査。日本語・英語ガイドと `docs/SECURITY.md` を更新。smoke／CI容量の内訳と未計測項目は§4へ整理。`sw.js` cacheを`trk-v2026.10.15-trk162`へ更新。

- **trk161（2026-10-14）**：バックアップ復元の完了ダイアログにパックの導入・失敗・削除件数を表示し、失敗時の同一ID保護、IDを全件確認できず整理を見送った状態、パック領域をバックアップに含めていない状態も明示。確認後に再読み込み。日本語・英語ガイドを追記し、`sw.js` cacheを`trk-v2026.10.14-trk161`へ更新。

- **trk160（2026-10-14）**：ZIP書出し・CRC／実サイズ確認をストリーム化し、ZIP64フィールド長とパス名を検査。バックアップだけでなく `.stpack` の読書きも共通のZIP経路へ移し、巨大パック全体の `ArrayBuffer` 化を避ける。復元はパック導入を試してから不要IDを整理し、失敗した同一IDの既存版を保護（ID不明時はpruneしない）。`decodeValue`の`__proto__`をデータとして保持。Agent OSTの既定ビルドはmanifestを要求せず、CBZ／ZIPは「容量の上限を無視」でも展開後1ページ100MBを維持。`smoke-game-end`の`welcomeSeen`、対象の日本語・英語ガイド、`docs/SECURITY.md`、この引継ぎ、`sw.js` cache（`trk-v2026.10.14-trk160`）を更新。自動検証は§6。

- **trk159（2026-10-14）**：ブルアカのミカ3プレイリスト（`ba-mika-kiss`／`ba-mika-aria`／`ba-mika-vocals`）を1つの「🪽 聖園ミカ」（`ba-mika`、自動作成ID `trk-ba-mika`、タブ色 `pink`）に統合し、先頭にメモリアルロビー2曲（1番目：`Daily Routine 24/7`（`Daily Routine 247` でも照合）→ mora、2番目：`You’re My Princess` → 2026年10月時点で公式配信未確認のため作曲家EmoCosine氏のX 1分投稿へ案内）を追加。曲の並び順をメモロビ2曲 → `kiss angel`（5項目）→ `Aria to the Star`（3項目）→ `ソロ＆参加曲`（4項目）の計14項目とし、旧3リストの保存データも自動統合（`BA_MIKA_LEGACY_PL`）。cacheをtrk159へ。

- **trk158（2026-10-14）**：ミカのAria（2音源＋本編映像）と日本語ソロ／歌唱参加（3音源＋MV）を追加。地域・歌唱言語・媒体を区別した4言語ガイド、出典台帳、回帰テスト。cacheをtrk158へ。

- **trk157（2026-10-14）**：READMEに公式タイトル基準の自動照合方針（元名は書き換えない）を追加。`Do you wanna kiss angel` の公式PV2本＋配信3曲を調査し、利用者の選択に従いブルアカへ独立リスト「ミカ — kiss angel」を追加。Short音声2版は未収録。媒体条件 `matchMedia`、4言語ガイド、出典fixture `tools/bluearchive-mika-tracklist.json`、テストを追加。`sw.js` cacheをtrk157へ。出典と権利・地域差は `BLUEARCHIVE-MIKA-MUSIC.md`。

- **trk156（2026-10-14）**：ブルアカの例を使い、限定した装飾の除去＋カタログ作者とのクレジット照合＋一意な場合だけの救済を追加。JP／CN／Short／Instrumental等は別の版として保護。実カタログの曲や入手先・権利情報は追加変更していない。`sw.js` cacheをtrk156へ。検証は§6、方針と未対応例は `TITLE-MATCH.md`。

- **trk155（2026-10-14）**：クラシック曲名の表記ゆれ対策。Musopenの利用者提供名をカタログ別名へ、意味を保つ表記の正規化・部分一致の抑止・末尾の作品番号を拡張子と誤認する問題を修正。保存済みClassic Vol.1の別名も更新。`sw.js` cacheをtrk155へ。合成WAVでのブラウザE2Eは§6参照。Musopenの実ダウンロード音源／PC・Android実機は未確認。

## HANDOFF §6〜§7の過去記録（2026-10-16整理・マージ前）

### 旧§6：trk178〜183の検証記録

- **trk183（2026-10-16・OST ボーナス NEON DIVE）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **520/520**）。`git diff --check` も成功。
  - **作曲**：Dメジャー・240 BPM・56小節（約57秒・クリップ0・両サビが頂点・無音穴なし・末尾の無音0.29秒・16分ラン3箇所・C# は K:D の調号どおり素の C）。既存4曲の再描画＋再MP3化はバイト一致（無回帰）。
  - **`sw.js` は据え置き**：任意アセットの追加だけ（trk180 の確認どおり）。
  - **未完了**：実聴取での品質評価、実ブラウザsmoke2件（§8の条件どおりレビュー側で確認）。実機確認は§4のまま。
- **trk182（2026-10-16・OST 4曲目 CRIMSON BLAZE・Vol.1 完成）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **520/520**）。`git diff --check` も成功。
  - **作曲**：Aマイナー響き・160 BPM・32小節（約49秒・クリップ0・サビが最大の勾配・無音穴なし・末尾の無音0.58秒・G# 導音は ABC `^g` 1箇所きっかり）。
  - **`sw.js` は据え置き**：任意アセットの追加だけ（trk180 の確認どおり）。
  - **未完了**：実聴取での品質評価、実ブラウザsmoke2件（§8の条件どおりレビュー側で確認）。実機確認は§4のまま。
- **trk181（2026-10-16・OST 3曲目 MOONLIT LULLABY）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **520/520**）。`git diff --check` も成功。
  - **作曲**：Fメジャー・92 BPM・32小節（約84秒・クリップ0・再現部が最大の緩い勾配・無音穴なし・末尾の無音は0.56秒に調整・Bb は K:F の調号どおり素の B で ABC 化）。
  - **`sw.js` は据え置き**：任意アセットの追加だけ（trk180 の確認どおり）。
  - **未完了**：実聴取での品質評価、実ブラウザsmoke2件（§8の条件どおりレビュー側で確認）。実機確認は§4のまま。
- **trk180（2026-10-16・OST 2曲目 POPCORN SMILE）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **520/520**）。`git diff --check` も成功。
  - **作曲**：Gメジャー・128 BPM・32小節（約61秒・クリップ0・サビが最大のエネルギー勾配・無音穴なし・F# は K:G の調号どおり素の F で ABC 化）。1曲目の再描画は統計値まで一致（回帰なし）。
  - **`sw.js` は据え置き**：同ファイルにプリキャッシュは無く全面 network-first のため、任意アセットの追加だけでは cache 名の更新は要らない（確認済み）。
  - **未完了**：実聴取での品質評価、実ブラウザsmoke2件（§8の条件どおりレビュー側で確認）。実機確認は§4のまま。
- **trk179（2026-10-15・OST 1曲目 SUNRISE DASH）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **518/518**）。`git diff --check` も成功。
  - **作曲**：32小節の全メロディ＋コードをJSONに作曲し、決定論的シンセで描画（52.6秒・クリップ0・サビが最大のエネルギー勾配・無音穴なし・余韻は自然減衰を数値QA）。ABC 32小節と突き合わせ済み。
  - **未完了**：実聴取での品質評価（この環境に音が出ない）、実ブラウザsmoke2件（Chromiumなし・§8の条件どおりレビュー側で確認）。実機確認は§4のまま。
- **trk178レビュー対応（2026-10-15）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **513/513**）。`git diff --check` も成功。
  - **区切り文字**：復元確認の複数アドオン名が `", "` で区切られることを、確認ダイアログの実動テスト（2件のアドオン）で固定。
  - **未完了**：実ブラウザsmoke2件はこの環境にChromiumがなく未実行（§8の条件どおり、レビュー側で確認）。実機確認は§4のまま。

### 旧§7：trk178〜183の変更記録

- **trk183（2026-10-16・OST ボーナス曲）**
  - **NEON DIVE 作曲・同梱**：高速シンセ（240 BPM・Dメジャー・56小節2番形式・約57秒）。スコア（JSON＋ABC）→描画→MP3（892 KiB）を manifest へ追加。読み込み側の変更は不要。
  - **描画の拡張**：BPM上限260・Dメジャー（ABC・下方3度）・ドラム `vocaloid`・メロディ16分 grid・最終スタブ長のテンポ追従（速い曲の尻切れ防止）。既存曲は再MP3化までバイト一致。
  - **ガイド（日英）・NOTICE・フォルダ README・`.gitignore` を追補。`sw.js` は据え置き。**
- **trk182（2026-10-16・OST 4曲目・Vol.1 完成）**
  - **CRIMSON BLAZE 作曲・同梱**：短調バトルロック（160 BPM・Aマイナー響き・32小節・約49秒）。スコア（JSON＋ABC）→描画→MP3（770 KiB）を manifest へ追加。読み込み側の変更は不要。これで Vol.1 全4曲（ゲーム／Pops／ノクターン／短調ロック）がそろった。
  - **描画の拡張**：ドラム `blaze`（16分ハット・強フィル・サビ用）。既存曲の再描画は不変。
  - **ガイド（日英）・NOTICE・フォルダ README・`.gitignore` を追補。`sw.js` は据え置き。**
- **trk181（2026-10-16・OST 3曲目）**
  - **MOONLIT LULLABY 作曲・同梱**：ノクターン（92 BPM・Fメジャー・32小節・約84秒）。スコア（JSON＋ABC）→描画→MP3（1.29 MiB）を manifest へ追加。読み込み側の変更は不要。
  - **描画の拡張**：静かな曲の語彙（`soft`／`lullaby` ドラム・`soft` ベース・8分アルペジオ・`padWave`・`leadVib`・リード `sine`）、F調 ABC の冗長な臨時記号を修正。既存曲の再描画は不変（bright 既定）。
  - **ガイド（日英）・NOTICE・フォルダ README・`.gitignore` を追補。`sw.js` は据え置き。**
- **trk180（2026-10-16・OST 2曲目）**
  - **POPCORN SMILE 作曲・同梱**：Pops（128 BPM・Gメジャー・32小節・約61秒）。スコア（JSON＋ABC）→描画→MP3（960 KiB）を manifest へ追加。読み込み側の変更は不要（trk179 の manifest 駆動が複数曲対応済み）。
  - **描画の拡張**：C/G/F 長調（ABC・下方3度が調に従う）、`leadWave`（pulse/tri/square/saw＋既定の大きさ）、`--out` の絶対パス対応。描画の決定論とスコア対を `tests/ost-render.test.mjs`（2件）で固定。
  - **ガイド（日英）・NOTICE・フォルダ README・`.gitignore` を追補。`sw.js` は据え置き（上記§6の確認）。**
- **trk179（2026-10-15・OST 1曲目）**
  - **SUNRISE DASH 作曲・同梱**：ゲーム音楽風オリジナル（150 BPM・Cメジャー・32小節・約53秒）。スコア（JSON＋ABC）を Git に入れ、決定論的シンセ描画→MP3（823 KiB）を `assets/optional-ost-audio/` に同梱。YuE2 は sandbox で動かないため「記号で作曲・音で創造」の自前パイプラインとし、ABC は将来 YuE2 の `abc=` へ渡せる形。
  - **読み込み**：manifest 駆動の複数曲対応（`initTrkOstSongs`・選択時遅延読込・2 MiB上限・key/file 正規表現検証）。プレイリストへは未見キーだけ追加（`trkOstSeenKeys`・外した曲を復活させない・消したリストを作り直さない）。
  - **`sw.js`（`trk-v2026.10.15-trk179`）を更新。ガイド（日英）・NOTICE・`.gitignore` を追補。**
- **trk178（2026-10-15・1291209再レビュー追補）**
  - **復元確認のアドオン名の区切り**：`js/backup.js` の `addons.names.join("、")` を `join(", ")` に。英中韓でも「、」で区切られていた見た目の指摘。`js/share-inbox.js` の名前一覧と同じ区切りにそろえ、辞書は増やさない。確認ダイアログの区切りをテストで固定。
  - **変更時チェックリスト**：§8に実ブラウザのスモーク2件（`smoke-browser.mjs --compare`・`smoke-game-end.mjs`）の緑を**取り込みの条件**として追加。`sw.js`（`trk-v2026.10.15-trk178`）を更新。


## trk184〜189 の詳細記録（2026-10-16に整理）

> 以下は作業途中の記録です。「未着手」「ブラウザ不足」「Release未作成」などの状態はその後更新されています。最新の結果はHANDOFF §6を参照してください。

### 当時の検証記録

- **trk189（2026-10-16・PR #69の低優先度指摘を整理）**
  - **旧キー掃除**：`trkOstLegacyCleanOnce` が初回だけ、`trk-ost-v1` の `songs` と共通の `trkOstSeenKeys` から `builtin:trk-ost-song:` 参照を削除。FIRST SPARK・公式パック・ローカル曲・ほかのプレイリスト・利用者の名前/配置/削除状態は保持。曲ファイルや曲の記録は削除しない。リストが消されていても作り直さず印だけ保存。セーフモード・任意同梱ビルドでは実施も印付けもしない。
  - **永続化の補修**：`core.js` が `trkOstLegacyClean1` と `trkOstSeenKeys` を型・キー形式検証付きで読み戻す。以前は見た曲の印を起動時に読み戻していなかったので、再起動後に外した公式パック曲が復活しうる経路も修正。`docs/MIGRATIONS.md` に印と削除予定日2027-01-16を登録（削除には利用者の確認が必要）。
  - **music-library側は対応済みを確認**：GitHub APIで現行README（最終変更 `56587c66f7c91bd7110a1705f17e2841d3580262`）の日英両方に「`pack/pack.json` のname/authorを変えない」と記載済み。実際のpack.jsonも `name: "trk's OST Vol.1"` / `author: "TRMTKB"` で連携定数と一致。本作業では別Repoを変更していない。
  - **検証**：`npm run check` 成功（534 pass / 0 fail）、`git diff --check` 成功。追加テストは掃除対象の限定、一回限り、任意同梱・safe・削除済みリスト、JSON保存→core設定読み戻し→外した曲を復活させないことを検査。
  - **残る確認**：今回のUI3点と移行の実機・ブラウザsmoke2件（環境にChrome/puppeteer-coreが無く未実施）。HEVCは見送りのまま。下のtrk186〜188の「次の作業・未着手」は当時の記録で、この項が現状。

- **trk188（2026-10-16・全画面の左右長押しシーク）**
  - `video-max.js` の映像エリア：左半分を長押しで巻き戻し、右半分で早送り。450ms後に開始し250msごと、2秒/回から2秒ごとに2秒/回ずつ加速（最大20秒/回）。`currentTime` の移動だけで負の再生倍率・再生速度設定の変更はしない。中央に方向と移動秒数を表示。
  - 長押し後のclickをcaptureで遮断し、再生切替や全画面終了への誤操作を防ぐ。短いタップは従来どおり。contextmenu抑止・touch-action:none・選択/タッチコールアウト抑止は映像面に限定。
  - 指を離す／pointercancel／エリア外／24px超の移動／別pointer／blur／タブ非表示／曲切替・読み込み／全画面ビューを閉じると停止。ゲーム開始によるcloseも同じ掃除を通る。UIのボタン操作は長押し対象外。
  - Node/VMで待ち時間・左右・加速上限・曲端クランプ・短タップ・中断・タイマー掃除を検査。4言語のヒント・日英ガイド・cache名を更新。
  - `npm run check` 成功（531 pass / 0 fail）、`git diff --check` 成功。
  - ブラウザsmoke2件とPC/スマホ実機確認は未実施（Chrome/puppeteer-core不足）。取り込み前に縦横・アプリ内全画面/ブラウザ全画面で長押し、離した後の停止、短タップ、画面を離れた際の停止を確認する。
  - 今回の主な3点は実装済み。レビュー低優先度2点（旧OSTキーの移行掃除、music-libraryのname/author固定注記）はまだ未着手。HEVCは見送りのまま。

- **trk187（2026-10-16・退出入口を明確化）**
  - 「閉じる」を「← 曲リストに戻る」（4言語）へ変更。専用の強調ボタン・高さ44px以上。ヘッダーを縮まない領域とし、その下の内容を `.instBody.mediaBody` でスクロールする構造へ変更（上部の戻る入口を残す）。既存の退出処理・位置保存・フォーカス復帰は維持。明示ボタンは従来どおり即退出、Esc等は既存の確認設定を維持。
  - 日英ガイド・cache名を更新。パネル順を検査する既存テスト／静的検査は新しいbody内の順序へ更新し、ヘッダーとスクロール面の分離・4言語・確認キャンセル／無効設定を追加テスト。
  - `npm run check` 成功（528 pass / 0 fail）、`git diff --check` 成功。
  - 実ブラウザsmoke2件・実機確認は未実施（前回同様、Chromeとpuppeteer-coreが環境に無い）。スマホ縦横・PC・4言語で、戻るボタンが見えて押せること、下部までスクロールできることを取り込み前に確認する。
  - 次は③全画面の左右長押しシーク。レビュー低優先度2点は未着手、HEVCは引き続き見送り。

- **trk186（2026-10-15・🎥 基地入口）**
  - 曲リストの📚書斎の隣に🎥基地を追加（PC・スマホ共通、4言語、44px以上の高さ、狭い見出し内は折り返し）。既存の `openMedia` を使い、電源長押しも維持。閉じると実際の入口へフォーカスを戻し、重複openのタイマー増殖を防止。
  - `npm run check` 成功（525 pass / 0 fail）、`git diff --check` 成功。
  - 新規Node/VMテスト：入口の接続・4言語の表示と更新・ボタン不在時の安全性。実機の配置・タップ・フォーカスは未確認。
  - ブラウザsmokeはこの環境に `puppeteer-core` とChromeが無いため未実施（`--compare` は依存不足で停止）。取り込み前に2件とも実行する。
  - **利用者提供のPR #69レビュー結果**：523 pass、smoke `--compare` OK、game-end MANUAL/AUTO OK。公式 `.stpack` のFIRST SPARK＋s01〜s05・再読込・案内もヘッドレス確認済みとの報告（本作業での再実測ではない）。PC・スマホで確認したとの報告はあるが、個別項目の確認範囲は未特定のため§4を一括で確認済みにはしない。
  - **次の作業**：②プレーヤーからの退出操作を明確化 → ③全画面の左右長押しシーク（加速、contextmenu抑止、touch-action、終了/中断時の掃除）。レビュー低優先度2点：旧 `builtin:trk-ost-song:` キーを一回限り移行で掃除（MIGRATIONS登録）、music-library側へ公式パックのname/author固定を明記（この作業では未変更）。
  - **HEVC方針**：利用者判断で今回は対応を見送り。スマホでは再生できたとの報告あり。デコーダー同梱・変換・形式検出・未復号フラグ等は追加していない。ブラウザ/OS/端末ごとの対応差があるため、スマホ全般で必ず再生可能とは扱わない。

- **trk185（2026-10-16・OST を music-library へ分離）**
  - **全体検証**：`npm run check` 成功（Static **0 failure／0 warning**、Security **64 checks／0 warning**、`node:test` **523/523**）。`git diff --check` も成功。
  - **分離**：`assets/optional-ost-audio/`（5曲・約4.7 MiB）を削除し、`TRK_OST_MANIFEST_INCLUDED=false` で既定ビルドは manifest を取得しない。FIRST SPARK は同梱のまま。公式パック導入で `syncTrkOstPackSongs` がプレイリストへ未見キーだけ接続し、案内 `plGuideTrkOst`（4言語）を新規・既存リストへ付与。`ost-render` はスコア一覧から全曲描画を確認。README／NOTICE／ガイド／`tools/ost-scores/README.md` を別配布（CC BY 4.0）に更新し、`sw.js` cache を `trk-v2026.10.16-trk185` へ。
  - **music-library Release**：`trk-ost-vol1.stpack` の SHA256 が `SHA256SUMS.txt`（`32a5d4fd…d44fb4`）と一致し、全エントリーCRC正常・曲ID `s01`〜`s05` が連携コードと一致することを確認。ただし **Release `v1` の作成は、この作業環境のGitHub連携が trk Repo 限定のため 403 で未実施**（music-library 側で Release を作り `release-assets/` の2ファイルを添付する手作業が残る）。
  - **未完了**：実ブラウザsmoke2件（§8の条件・レビュー側で確認）。実機確認は§4のまま。

過去の検証ログは [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) に移しました。現在の仕様・実機確認状況は§2〜4を正とします。

### 当時の変更記録

- **trk185（2026-10-16・OST の music-library 分離）**
  - **曲の削除＋fetch停止**：`assets/optional-ost-audio/` を削除し `.gitignore` の例外も除去。同梱の印 `TRK_OST_MANIFEST_INCLUDED=false`（Agent OST と同じ形）で、起動時に manifest の404要求をしなくなった（smoke `--compare` の NG 対策）。同梱ビルド向けの経路自体は残す。
  - **プレイリストと案内（レビュー (b) 採用）**：プレイリスト「🎓 trk's OST Vol.1」は FIRST SPARK の受け皿として残し、別配布の案内（`plGuideTrkOst`・4言語・Releasesリンク）を新規作成時と既存リスト（ガイド無しの場合だけ）へ付与。公式OSTパックを入れると `syncTrkOstPackSongs`（パックID＝`名前|作者` ハッシュで照合）が s01〜s05 を未見だけ追加し、利用者が外した曲は戻さない。パックの曲として曲リストにも並ぶ。
  - **文書**：README（日英）・NOTICE・ガイド（start／en／files）・`tools/ost-scores/README.md` を TRK-SIDE 確定文（CC BY 4.0・© 2026 TRMTKB・クレジット例・自動通信なし）に更新。スコアは「出どころの証拠」として trk! 側にも残置。
- **trk184（2026-10-16・保存場所の案内）**
  - **README に同梱曲と保存場所を明記（日英）**：楽曲ファイル2フォルダ（計約5.3 MiB）・アプリ内プレイリスト（localStorage）・スコアの場所。プレイヤーだけ使いたい人は2フォルダ削除でOK（影響範囲つき）。ガイド（files.md の構成図・start.md／en.md の軽量版説明）は既存のまま。
  - **検査**：OST ブロックに root README の2フォルダ言及を固定。
- **過去の履歴**：trk183以前の詳細な変更・検証記録は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md) に移動しました。現在の仕様は§2、未確認事項は§4を正とします。

## trk186〜193 の検証記録（trk204のときに HANDOFF §6 から移動）

### trk190〜193・2026-10-26の確認

| 検査 | 結果 | 範囲・注意 |
|---|---|---|
| `npm run check` | **588 pass / 0 fail** | 静的・安全・a11y・vendor・MMD・書斎・軽量化＋Node/VMテスト（trk199 の7件を含む） |
| `git diff --check` | 成功 | 空白等の差分検査 |
| `tools/smoke-browser.mjs --compare` / `tools/smoke-game-end.mjs` | **未実行** | この環境にはChromium／Puppeteerが無い。下の前回手順（Repo外の `/home/user/browser-tools`）で再実行する |
| PC／スマホ実機で今回のUIを操作 | **未確認** | 長押しバーと3か所のチェックの同期は、実機のタッチ・読み上げで確認する |

- **1.0.6 slim との同期**：Google Driveの `trk-slim-win-linux-1.0.6.zip`（`release-manifest.json`＝1.0.6／`sw.js` cache `trk-v2026.10.20-1.0.6`）を展開し、リポジトリのアプリ本体と突き合わせて取り込んだ（差分のあった app 側 20ファイル）。配布ZIP向けの書き換え（`og:url`／`og:image` の削除、GitHub Issues → 夢現の作品ページ、READMEの配布文面、`.github/`・`tests/`・`tools/*.mjs` を同梱しない構成）は**リポジトリには持ち込まない**方針で、SNSカードと GitHub Issues のリンクは元のまま残した。
- **取り込んだ主な機能（trk190〜192）**：`chartGen` に方式3（Aタイプ・既定）と方式4（Bタイプ・試験中）を追加し、設定の🎼欄へ移動（旧方式1／2は再生成用に維持）、`mediaKeepLimit`（1GiB／5GiB／無制限）と📄参照のみ（ゴースト）の保存、アドオンのAPI v2（`api.on` の解除関数・`api.nowPlaying()`・`drawer` slot）、`library.js` の `addedItem(file, video, addedAt, flags)`、Service Worker のオンライン時 `cache:"no-cache"` 再検証。
- **追随した検査**：`tools/check-repo.mjs` の `addedItem` 署名と `docs/ADDONS.md`（API v2の説明）、`tools/check-security.mjs` の `readStats(os, v && v[idKey], …)`、`tests/ranked-option.test.mjs`（`core.on` と `runAutoUsed` の初期化）、`tests/trk172-smart-shelf.test.mjs`（`addedItem` 呼び出し）、`tests/trk187-media-exit.test.mjs`（2行に分かれた配線）を更新した。

### trk186〜189・2026-10-16の最終確認

| 検査 | 結果 | 範囲・注意 |
|---|---|---|
| `npm run check` | **534 pass / 0 fail** | 静的・安全・アクセシビリティ等＋Node/VMテスト |
| `git diff --check` | 成功 | 空白等の差分検査 |
| `tools/smoke-browser.mjs --compare` | **OK** | boot 0・未解決0・譜面10＋実デコード10・decode error 0・クリック86件/error 0・mobileStage/safeOffline OK |
| `tools/smoke-game-end.mjs` | **MANUAL / AUTOともPASS** | 結果画面表示・pageerror 0 |
| PC／スマホ実機で今回のUIを操作 | **未確認** | ヘッドレスsmokeは実機のタッチ・見た目・実音声の保証ではない（§4 #30） |

- **ブラウザ実行環境**：Repo外の `/home/user/browser-tools` に `puppeteer-core` と `@sparticuz/chromium` を用意し、Chromium `/tmp/chromium` と共有ライブラリ `/tmp/al2023/lib` を使用。package.json／lockfile／smoke基準値は変更していない。再実行例：
  ```sh
  LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp \
    SMOKE_CHROME=/tmp/chromium \
    SMOKE_PUPPETEER=/home/user/browser-tools/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js \
    node tools/smoke-browser.mjs --compare
  # 同じ環境変数で node tools/smoke-game-end.mjs も実行
  ```
  これらは一時的な検査環境のパスであり、別環境ではブラウザを別途用意する。
- **追加Node/VM検査**：基地入口と4言語更新、退出ボタンとスクロール面の分離、退出確認のキャンセル／無効設定、長押しの開始待ち・左右・加速・曲端・中断・タイマー掃除、旧OSTキー掃除の対象限定／一回限り、JSON保存→core読み戻し→外したパック曲を復活させないこと。
- **利用者提供のPR #69レビュー**：523 pass、smoke比較OK、game-end両モードOK。公式 `.stpack` を入れるとFIRST SPARK＋s01〜s05・案内が表示され、再読込後も維持したとのヘッドレス報告。今回の最終smokeとは別の確認。
- **music-library**：GitHubでRelease **v1（公開済み）**と添付 `trk-ost-vol1.stpack`／`SHA256SUMS.txt` を確認。README（最終変更 `56587c66f7c91bd7110a1705f17e2841d3580262`）の日英にname/author固定の注記あり。pack.jsonも `trk's OST Vol.1` / `TRMTKB` で連携定数と一致。別Repoの変更は不要・未実施。

## 1.0.8 の仕上げ（trk193〜trk205・2026-10-27）

> 2026-10-27 に `HANDOFF.md` §7 から移した記録です。1.0.8 の配布ZIP（`index.html`＋`README.txt`＋`trk-files/`）の形・時刻・セーフモードの文面・trk193〜trk204 の詳細はここにあります。現在の仕様は `HANDOFF.md` §2・§9 を正とします。

- **🕒 trk205：配布ZIPの時刻を前の版より新しくする（2026-10-27 レビューの必須）**：1.0.7 と 1.0.8 のZIPがどちらも `2026-10-27 12:00` で組まれていたため、1.0.7 を使っていた人が同じポートの `python -m http.server` で 1.0.8 を開くと、`If-Modified-Since` に **304** が返り、ブラウザーは HTTP キャッシュの **1.0.7 の `index.html`（入口ではなく旧アプリ）** を使い続けた（`/js/…` が無いので一覧が空の壊れた画面になり、入口の Service Worker 解除も走らない）。`file://` と別ポートは影響なし。
  - `tools/prepare-release.mjs` の既定時刻を **「いま（分まで）」**（`defaultReleaseDate()`）にし、`release-manifest.json` に **`built_at`** を記録する。`--newer-than=<前の版の built_at>` を渡すと、それ以前の時刻では**組み立てを止める**（同じ時刻は必ず失敗）。`--readme` を省くと **`release/README.txt`**（リポジトリ同梱のかんたん起動）を使う。
  - **1.0.8 を `2026-10-27 13:00`（UTC）で組み直した**（1.0.7 の `12:00` より新しい）。ローカルで `If-Modified-Since: 12:00` → **200**、`13:00` → 304 を確認。225ファイル・`unzip -t` 破損なし。
  - **セーフモードの案内文を実際の動きに合わせた**：`safeModeNotice`（4言語）と緊急パネルの文面が「開き直すと元の設定に戻る／保存した設定は書き換えません」と言っていたが、実際に保存を免れるのは `SAFE_SESSION_KEYS` の4項目だけで、映像スタイル・TVのお気に入り・演出の強さ・TVスキンは**安全側の値のまま保存**される（壊れた見た目から立ち直るのが役目なので挙動は変えない）。文面を「映像・TV・演出は安全側で保存／自動読み取りなどは `?safe=1` のあいだだけ」に直した（`tests/trk202-safe-mode-prefs.test.mjs` の期待も更新）。
  - 配布用の **`release/README.txt`** をリポジトリに置いた（Drive にだけあったため、ZIPを同じ内容で作り直せなかった。2026-10-27 レビューの指摘）。
  - `sw.js` cache＝**`trk-v2026.10.27-trk205`**。`tests/release-layout.test.mjs` に3件追加（既定時刻・`built_at`／`--newer-than` の拒否／`release/README.txt` が既定になること）。**617 pass / 0 fail**。
- **📦 1.0.8 の配布ZIPを「index.html・README.txt・trk-files/」の形に統一（trk204／同日の仕上げ）**：レビューで「ZIPを開いたときの見た目を 1.0.6 の試作（Drive `trk-1.0.6-layout-proto.zip`＝`10OA-XMjyJJbvdAFB6cNebO8KQLC78U0A`）にそろえる」と決めたので、**配布物の形を本番にした**。ルートは `index.html`（入口）・`README.txt`（かんたん起動）・`trk-files/`（アプリ本体）の3つだけで、OS別のZIPは作らない（同じアプリ本体で Windows・macOS・Linux が動く）。§9 に手順、`tools/prepare-release.mjs`（`npm run release`）に組み立てと検査。
  - **リポジトリの形は変えない**：GitHub Pages と開発は今までどおりルート直下の `index.html`。変えるのは配布ZIPの中だけ（`trk-files/` の中で相対URLが閉じるので、`sw.js` の `scope:"./"` も `manifest.webmanifest` もそのまま動く）。
  - 入口 `index.html` は 1.0.6 試作とほぼ同じ：meta refresh と `<a>`（JavaScript が動かないとき）＋ `location.replace(dest)`（`?safe=1` などを渡す）。**`file://` では Service Worker を触らない**、`http` のときは**ルート直下に残った 1.0.7 以前の worker だけ**を `unregister()` してから進む（新しい `trk-files/` 側の worker は外さない）。
  - `README.txt` は 1.0.6 試作の文面（かんたん起動／index.html だけでできること／ローカルサーバーで増えるもの／注意／中身／ライセンス＋English）を下敷きに 1.0.8 向けへ。**古い `00_START_HERE.html`・`01_README_*.txt` は廃止**（検査が残存を fail にする。`README-1.0.8.md` などのアプリ内 README は残す）。
  - `release-manifest.json` に `layout:"wrapper"` と `wrapper{launcher,readme,app,platforms}`・`archive:"trk-1.0.8.zip"` を記録し、`platform` は消した（OS別に分けない）。`service_worker_cache` は `sw.js` の `CACHE` を書き写す（ずれていたら検査が fail）。
  - 組み立ては `js/zip-io.js` の `zipWrite` をそのまま使う（新しいZIP実装を増やさない）。全エントリ同じ mtime。出力は `dist/`（`.gitignore` 済み）。
  - 1.0.8 のZIPは `/home/user/work/build108/dist/trk-1.0.8.zip`（225ファイル。バイト数と `sha256` は Drive の `SHA256SUMS-1.0.8.txt`）。素材のアプリ本体は `/home/user/work/build108/app`（1.0.7 slim のツリーにリポジトリの `index.html`・`sw.js`・`css/*.css`・`js/*.js` を載せ替え、`README-1.0.8.md` 化。trk206 では**直前の配布ZIPの `trk-files/` を土台に、変えた7ファイル＋配布版ガイドの該当行＋README の1項だけを載せ替えた**＝ほかの差分を混ぜない）。**Google Drive の `trk-1.0.8` フォルダー**（`1vSUJ_acZ3QR7ekIVOTG13KvqmHS8DtvD`）へ `trk-1.0.8.zip`（`12FMh4AUcqQuZwpBmZWMBho5v0iS2GW7F`）と `SHA256SUMS-1.0.8.txt`（`1kAn3Q35QdgEjLLlqXUR-MenSnUeYI_mw`）を置いた（12:00 で組んだ最初の版は `old-1.0.8-same-mtime` へ退避・trk205）。
- **trk200：🔊 「映像は出るのに音が出ない」理由を先に言う**：`.mkv` の AC3・E-AC3・DTS・TrueHD などは映像だけ流れて無音になる。`js/media.js` の `probeMatroska` が `audioCodecs`／`videoCodecs` を返し、`AUDIO_CODEC_OK`（AAC・Opus・Vorbis・MP3・FLAC・PCM）に1つも入っていないときだけ `explainAudioWarning` が `loadAudioUnsupported`（`{container}`・`{codec}`）を作る。`explainAudioFailure(file)` は先頭 2MB を読むだけ。`loadMedia` が `core.mediaLoadWarning` に残し、プレーヤーの状態行（**停止中だけ**理由を出す＝再生中に「読み込めません」と言わない）と `window.Trk.play.showToast` が出す。⚙設定「📖 再生できる形式」にも1行。4言語。`tests/trk200-audio-codec.test.mjs`（6件）。
- **trk201：🗂 フォルダー曲の📄参照を毎回保存しない＋旧版の参照を一度だけ掃除**：`rememberSongRef` が `source==="folder"` を保存しなくなった（起動のたびに最大3000件を書いていた。フォルダーは選び直せば戻るので参照は要らない）。フォルダーを替えたときに古い参照が残る問題も同時に解消。`pruneFolderRefsOnce(force)` が `songRefDB` の folder レコードだけを消し、`ghostSongs` からも外して `trkFolderRefsPrune1=1`＋`saveUserPrefs()`（失敗したら 0 に戻して次回再挑戦）。`ingestFolder` は起動直後の1回、`initLibrary` は `loadGhostSongs()` の直後に `await`。印と削除予定日（2027-01-27）は `docs/MIGRATIONS.md`。**追加した曲・動画の参照はこれまでどおり残る**。`tests/trk201-folder-refs.test.mjs`（5件・VMの偽 IndexedDB）。
- **trk202：🛟 セーフモードの安全値を保存に持ち越さない**：`?safe=1` は「そのURLのあいだだけ」にした。`saveUserPrefs()` は `prefsForSave()` を保存し、セーフモード中は `SAFE_SESSION_KEYS`（`previewEnabled`・`mediaStartFromZero`・`folderAutoRead`・`libKeepShared`）だけ**倒す前の値に戻したコピー**を書く（`settings` 自体は汚さない＝その場の安全動作は保つ）。`rememberSafePrev()` が最初の1回だけ元の値を控える（セーフモード節の中で定義＝`tests/core-safety.test.mjs` の切片でも動く）。自動リロード3箇所・緊急パネル・`trkReset("safe")` を `reloadInSafeMode()`（`safeModeHref()`＝`?safe=1` を付け直して hash を落とす→`location.replace`）に集約。`videoStyle` などの見た目は安全側のまま保存する。案内は `safeModeNotice`（4言語・`didReset==="safe"` では「URLを消すと戻る」の一文を出さない）。`tests/trk202-safe-mode-prefs.test.mjs`（5件）。
- **trk203：🎬 画面にドロップした動画も 🎬 と同じ道へ**：`js/main.js` のウィンドウ全体の `drop` が `addSongFiles` だけを呼んでいた（1.0.7 レビューの残件）。`VIDEO_EXT` か `video/` MIME で振り分け、`addVideoFiles(vids, { openViewer:false })` は**全画面ビューアを勝手に開かない**（一覧に足してから選んでもらう）。JSON のドロップ（譜面の取り込み）とタイトル画面以外のガードはそのまま。`tests/trk203-drop-video.test.mjs`（4件）。
- **📦 1.0.7 修正版の slim 配布ZIP（win/linux・mac の2本／Google Drive の `trk-1.0.7` に追加）**：Drive の id＝win/linux `1SpVyy_Bxv-atg7M5PSa8u003Wkeo5dLW`／mac `1jm03Y5jl120h7F_d0yxO0jrhgafUjP6T`／`SHA256SUMS-1.0.7-fixed.txt` `1Oe2-f8xRfIfrp55ZXjzNw4PHpYx7iZQm`、原本の退避先 `1qSnvDAI-t4apbo7SB9RlMcJLyReYgJvF`。：レビューの修正版パッチ（trk199）を当てた配布物。アプリ本体はリポジトリの `index.html`・`sw.js`・`css/*.css`・`js/*.js` とバイト同一。
  - `trk-slim-win-linux-1.0.7-fixed.zip`＝3,825,096 bytes・225ファイル・展開 10,473,822 bytes・`sha256 182f2431eba228300fa88a2b6557b7c48d3999a3f7bf937a95b2f176b8aa0d49`
  - `trk-slim-mac-1.0.7-fixed.zip`＝3,822,307 bytes・225ファイル・展開 10,473,359 bytes・`sha256 fb8c1059e243e4ea41a6cde7c306af35891a824367e4252c7b5b308d28e695b6`（1.0.6 の mac 版 `trk-slim-mac-1.0.6.zip` を土台に、win/linux と同じアプリ本体＋mac 用の `00_START_HERE.html`／`01_README_MAC.txt` を入れた）
  - 全エントリ `2026-10-27 12:00`、`unzip -t` 破損なし、`release-manifest.json` の `service_worker_cache`＝`sw.js` の `CACHE`＝`trk-v2026.10.27-trk199`（`archive` も `*-fixed.zip` に合わせた）。
  - レビュー同梱の `trk-slim-win-linux-1.0.7-fixed.zip` と中身を突き合わせ、差は **README 群・`00_START_HERE.html`／`01_README_*.txt`・`release-manifest.json`・`sw.js`（cache 名）・`js/library.js` の `typeof navigator` 1行**だけであることを確認した（他はバイト同一）。
  - レビュー指摘の README 3点も直した：①冒頭の「1.0.6 更新」2本を 1.0.7 の後ろへ移して箇条書きに整理 ②「曲・動画・**画像**の参照」→「**曲・動画**の参照」（画像の参照は実装していない）③`file://` の記述に切り分けを追加（開くだけで使えるもの／ローカルHTTPサーバーが要るもの）。同じ切り分けを `01_README_WIN_LINUX.txt`・`01_README_MAC.txt`・`00_START_HERE.html` にも入れた。
  - **原本（`trk-slim-win-linux-1.0.7.zip`・`SHA256SUMS-1.0.7.txt`）は Drive の同じフォルダー内の `old-1.0.7-original`（提出しないでください）へ移した**。レビューは「原本のまま提出は不可」のため。

- **📦 1.0.7 の slim 配布ZIP（初回配布・修正前）**：`trk-slim-win-linux-1.0.7.zip`（225ファイル・3.65 MiB・zip）を Drive の `trk-1.0.7` フォルダ（親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu`）へ、`SHA256SUMS-1.0.7.txt` と一緒に置いた。中身は 1.0.6 slim のツリーに **trk193〜198 のアプリ本体**（`index.html`・`sw.js`・`css/*.css`・`js/*.js`）を載せ替えたもの。
  - `release-manifest.json` は `version:"1.0.7"` / `service_worker_cache:"trk-v2026.10.27-trk198"` / `archive:"trk-slim-win-linux-1.0.7.zip"`。
  - 直した食い違い：`README-SLIM.md` が「1.0.4」のままだった（cache 名・archive 名・README 参照を 1.0.7 に）。`README.md` が本文だけ 1.0.4 のままだったので `README-1.0.7.md` と同じ内容に統一。`README-1.0.6.md` は `README-1.0.7.md` へ改名し、1.0.7 の更新点（⏮・🔓・🎞・⚠・📖・🔍）を追記。`privacy.html` の「1.0.4のポータブルZIP」は版に依存しない言い方へ。
  - 作らなかったもの：**mac 版**（1.0.6 の mac パッケージが手元に無く、起動案内だけが異なるため。アプリ本体は同じなので win/linux の ZIP から作れる）と **full 版**（`trk-1.0.6.zip`）。必要になったら同じツリーから。
  - ⚠ 実機での確認は未実施（§4 の 31〜33）。ZIP は `unzip -t` で破損なし、`release-manifest.json` と `sw.js` の cache 名が一致することを確認済み。

- **trk199：1.0.7 レビューの修正版パッチを取り込む（同梱 `trk107-fix.patch`）**：レビューは「原本のまま提出は不可／同梱の修正版なら提出可」だったので、パッチをそのまま当てた。`js/library.js` の5点＝①`renderLib` で `displayTitle` を**使う前**に宣言（リロードで一覧が空になっていた `ReferenceError` の原因）②選び直しの 2 経路（`ghostRelinkAll`・`relinkGhost`）から `songRefDB.del(key)` のループを撤去（参照が消えて次回以降 📄 行が戻らなかった）③新 `addRelinkFiles(files, ghost)` が参照の `video` を見て `addVideoFiles`／`addSongFiles` へ振り分け（動画を選び直すと音声として扱われていた）④`selectSong` の冒頭で `if (it.ghost) { void relinkGhost(it); return; }`（📄 行を押しても選び直しが開かなかった）⑤`disarm/armFolderAutoRead` に `pointerup`、`folderAutoKick` の冒頭に `navigator.userActivation.isActive` の待ち（タッチの `pointerdown` は「ユーザー操作」に数えられず、確認が失敗して「拒否」と誤表示＋待ちが解除されていた）。VM では `navigator` が無い場合に落ちないよう `typeof navigator !== "undefined"` を足した（パッチからの唯一の追加で、挙動は変えない）。
  - **cache 名はパッチの `trk-v2026.10.27-trk198-fix1` ではなく `trk-v2026.10.27-trk199` にした**：`tools/check-repo.mjs` と既存テスト8件が `trk-v<日付>-trk<番号>` の形を要求するため（同じくキャッシュを割る目的は満たす）。
  - `tests/trk199-relink-fix.test.mjs`（7件・宣言順・参照を消さないこと・動画／曲の振り分け・📄 行の分岐・`isActive` 待ち・`pointerup` の付け外し・cache 名）。
  - **残した穴（1.0.8 候補）**：`js/main.js` のウィンドウ全体へのドロップは今も `addSongFiles` だけを呼ぶ（🎬 判定を通らない）。
- **trk198：🔍 ⚙設定を言葉で絞り込む**：設定の上部に検索欄（`#settingsSearch`・件数 `#settingsSearchStatus`）。details（欄）と行を言葉で隠し、一致した中身は開く。隠した `hidden`/`open` は覚えておき、空にしたら元どおりに戻す（勝手に閉じたままにしない）。設定を閉じる・Esc・言語の切り替えにも追随（`data-i18n-placeholder` を `core.applyLanguage` が訳す）。文言は4言語。`tests/trk198-settings-search.test.mjs`（5件・偽のDOMで絞り込みと復元）。
- **trk197：🔓 フォルダーの読み取りが拒否されたとき、理由と直し方を出す**：`folderPermissionOf` が直近の答えを `folderLastPermission` に残し、`syncShareUI` が「自動オフ」ではなく「ブラウザーの設定で許可し直す → 🔗 再接続」と案内（フォルダー名つき・4言語 `folderPermDenied`）。起動時に拒否されていたら `libStatus` でも同じ案内（設定オフのときは黙る）。`tests/trk197-folder-perm-hint.test.mjs`（4件）。
- **trk196：🎞 形式まわりの仕上げ（trk195 の続き）**：
  - 再生できない理由をメディアプレーヤーにも出す：`loadMedia` が `core.mediaLoadFailure` に理由（i18n キー＋変数）を残し、プレーヤーの状態行と `showMediaStatus` が読む（分かる理由のときだけ差し替え）。
  - `.m2ts`/`.m2v`/`.mpe` を `MEDIA_EXT`/`VIDEO_EXT`/`VIDEO_ONLY_EXT` と accept に追加（`.ts` は TypeScript と紛れるので入れない）＋ MIME（`video/mp2t`・`video/mpeg`）。
  - 一覧の行に ⚠（`MAYBE_UNPLAYABLE_EXT`＝mpg/mpeg/mpe/m2v/m2ts/avi）。mkv は H.264＋AAC なら再生できるので対象外。
  - ⚙ 設定「🎵 サウンド」に「📖 再生できる形式」の説明（4言語・変換は元ファイルを書き換えないと明記）。
  - `tests/trk196-formats-finish.test.mjs`（7件）。
- **trk195：🎞 `.mkv`（Matroska）と `.mpg`（MPEG-PS）を扱えるようにする＋再生できない理由を言う**：
  - 取込の対象に追加：`js/library.js` の `MEDIA_EXT` に `mkv`/`mpg`/`mpeg`、`VIDEO_EXT` に `mpg`/`mpeg`（`mkv` は元から）。`index.html` の `#videoFile`・`#mediaFile` の accept にも追加。共有シート（`js/share-inbox.js`）は `MEDIA_EXT`/`VIDEO_EXT` を参照するので自動で対象になる。
  - フォルダーから取り込んだ `.mkv`/`.mpg`/`.avi` などは、重い下調べをせず拡張子だけで 🎬（`VIDEO_ONLY_EXT`）を付ける（`mp4`/`mov`/`webm` は音だけのこともあるので入れない）。
  - **取り込める＝再生できるではない**。再生できないときに黙って「読み込めませんでした」と言わないよう、`js/media.js` に先頭 2MB だけを見る下調べを追加：`probeContainer`（EBML/Matroska・MPEG-PS/TS・MP4 の ftyp・Ogg を見分ける）→ `explainProbe` が理由を i18n のキーにする（`loadMpegPsUnsupported`／`loadMpegTsUnsupported`／`loadCodecUnsupported`／`loadContainerUnreadable`・4言語）。
  - `.mkv` のコーデックは EBML の Tracks→TrackEntry→CodecID を読む（H.264・VP8/VP9・AV1・AAC・Opus・Vorbis・MP3・FLAC・PCM を「再生できる見込み」として扱い、MPEG-2/AC3/DTS/HEVC などは名前を出して非対応と伝える）。
  - `file.type` が空のファイル（フォルダー共有・ドラッグで多い）は、拡張子から MIME を補ってから `<video>` に渡す（`withMimeHint`）。動画の下調べ（`probeVideoFile`）も同じ補助を使う。
  - 曲プロフィールの音/映像の見分け（`js/title-match.js`）にも `mpg`/`mpeg` を追加。`tests/trk195-mkv-mpg.test.mjs`（12件＝合成した MKV/MPG/MP4 の先頭バイトで検証）。
  - ⚠ 実機での確認は未実施（下記§4）。ブラウザーがその場で再生できるのは、H.264＋AAC の MKV など**コーデックが対応範囲のときだけ**。`.mpg`（MPEG-1/2）は Chrome/Firefox では再生できないため、案内文で MP4 への変換を勧める。

- **trk194：🔓 覚えたフォルダーを起動したら自動で読み取る（VLCのように開けば曲がある）**：`core.settings.folderAutoRead`（初期オン・初期化でオン・セーフモードでオフ）。
  - 決め方は純関数 `folderReadPlan`（`scan`／`ask`／`none`）。起動時に `restoreFolderAccess` が `queryPermission` を見て、**granted ならそのまま読み取る**（クリック不要）、**prompt なら最初のタップ待ち**（`armFolderAutoRead`）、denied・設定オフ・セーフモードは手動の再接続だけ。
  - ブラウザーは許可の確認をクリックの中でしか出せないため、`document` の `pointerdown`／`keydown`（capture）で `folderAutoKick` を1回だけ動かし、その中で `requestPermission` を呼ぶ。確認で「**Allow on every visit**」を選べば、次回からはタップも確認も不要（Chrome 122以降。アプリとしてインストールすると自動で覚える）。3回断ると3択の確認は出なくなる（ブラウザーの仕様）。
  - 二重読み取りの防止：`folderAutoBusy`（pointerdown とボタンの click が続いても1回）、`FOLDER_MANUAL_SELECTOR`（📁/📤/再接続/いま読み取る等のボタン自身のタップはスキップ）、`openFolder`・`shareMusicFolder`・再接続ボタン・`stopSharing` で `disarmFolderAutoRead`。
  - 設定「📤 ミュージックフォルダの共有」に **チェック・説明・「いま読み取る」・いまの許可の状態**（`#folderAutoReadChk`／`#folderAutoNowBtn`／`#folderPermState`）。`📁 開く` で覚えたフォルダーも「📁 読み取り中」（`libShareStateOpened`）と表示。再接続ボタンはタップ待ちのとき「🔓 「{name}」を読み取る（タップ）」（`libReconnectAuto`）。
  - 日英ガイド（`docs/guide/appearance.md`・`docs/guide/en.md`）、`tests/trk194-folder-auto-read.test.mjs`（12件）を追加。今回の許可は「次回も自動」と言い切らず、`folderPermSession` で言い方を分ける。
- **trk190〜192：1.0.6 slim との同期**：Driveの配布ZIP（1.0.6）を正として `js/`・`css/style.css`・`index.html`・`sw.js` を取り込み。譜面生成の方式3／4（Aタイプ＝標準・既定、Bタイプ＝試験中）、保存棚の上限（`mediaKeepLimit`）、📄参照のみ（ゴースト）の保存と再リンク、アドオンAPI v2（購読解除・`nowPlaying`・`drawer`）、`sw.js` の再検証つきnetwork-first。配布ZIP専用の文面・リンク・同梱構成の変更は取り込まない（§6）。
- **trk193：⏮ 常に最初から再生する（プレビュー＋メディアプレーヤーの続きから）**：`core.settings.mediaStartFromZero`（初期オフ・初期化とセーフモードでオフ）を1つだけ持ち、**3か所**から同じ値を変えられる。
  1. ⚙ 設定 → 🎵 サウンド（`#mediaStartFromZero`＋説明 `#mediaStartFromZeroHint`）
  2. ▶ メディアプレーヤーのオプション行（`#mediaStartFromZeroPlayer`。`mediaCheckRow`）
  3. 曲名タブ右上の **⏱ ここをプレビュー開始位置にする** を**長押し（650ms・12px動いたら取りやめ）**で開く **開始位置のバー**（`#bannerStartZero`）
  オンのときは `previewStartFor()` と `savedMediaPosition()` が 0 を返す＝プレビューも「続きから」もしない。曲ごとの `previewStart` と保存位置は消さない（オフに戻せば今までどおり）。バーのつまみは 0.1秒きざみで、動かすとその位置を試せる。保存は「この位置を保存」を押したときだけ、`曲の既定に戻す` で `previewStart` を削除。長押しのあとの click は保存しない（`previewSetLongPressed`）。
- 日英ガイド、`tests/trk193-start-from-zero.test.mjs`、Service Worker cache **`trk-v2026.10.26-trk193`** を更新。

## trk206〜trk208 と 1.1.0 の配布（1.1.1 のときに HANDOFF §7 から移動）

> 2026-10-27 に `docs/HANDOFF.md` §7 から移した記録です。trk206（1.0.9）・trk208（1.1.0）の詳細と、1.1.0 の配布ZIPの組み立て・検証を収録しています。当時の状態であり、現在の仕様・未確認事項は [`HANDOFF.md`](HANDOFF.md) を正とします（trk210 の記録と 1.1.1 の配布は HANDOFF §7 にあります）。

- **📦 1.1.0：trk208 を配る版（2026-10-27）**：**アプリ本体は trk208 のまま**（コードの変更なし）。配布物の名前・アプリ内 README・`release/README.txt`・`release-manifest.json` の版を 1.1.0 にし、`sw.js` の cache は trk208 の `trk-v2026.10.27-trk208` のまま（1.0.9 のZIPは `trk207` だったので、配布物としては上がる）。
  - ZIP は **`2026-10-27 18:00`（UTC）** で組み直し（1.0.9 の `15:00` より新しい）＝**226ファイル・3,895,300 bytes・`sha256 0bf813ee…693eec`**（完全な値は Drive の `SHA256SUMS-1.1.0.txt`）。`unzip -t` 破損なし、`--check` OK、ローカルサーバーで `If-Modified-Since: 15:00` → **200**／`18:00` → **304**（§6）。
  - 素材＝`/home/user/work/build110/app`：**1.0.9 の配布ZIPの `trk-files/` を土台**に、trk208 で変えた9ファイル（`css/style.css`・`index.html`・`js/backup.js`・`js/i18n.js`・`js/library.js`・`js/shared-folders.js`（新規）・`js/study-room-utils.js`・`js/study-room.js`・`sw.js`）だけを載せ替え、配布版ガイド3ファイル（`docs/guide/appearance.md`・`study-room.md`・`en.md`）へ 📂 の項と 🎬 動画フォルダの説明を差し込んだ。開発用の `tests/`・`tools/*.mjs`・`docs/HANDOFF*` は入れない（1.0.9 と同じ切り分け）。
  - `README-1.0.9.md` → **`README-1.1.0.md`**（`README.md` も同内容）。先頭に「1.1.0 更新（今回）」＝📂 書斎はフォルダのまま読む／🎬 動画フォルダ／📤 最大8本・× で1本／ZIPの形は 1.0.9 と同じ、を追加し、1.0.9 の見出しを「前回」へ。本文に残っていた `trk-files/README-1.0.8.md` の参照も 1.1.0 に直した。`README-SLIM.md` は版・cache・archive 名・ファイル数・"What changed in 1.1.0" を更新。
  - `release/README.txt` は**版と `README-1.1.0.md` の参照**を更新し、「📚書斎（画像はフォルダのまま読めます）」「ミュージック／動画フォルダーの読み込み（共有は最大8本まで）」を足した（構成・注意書きは変えない）。
  - `tests/release-layout.test.mjs` の版の検査を **`1.x.y`** に広げた（`1.0.x` 固定だと 1.1.0 で落ちる。1.1.0 からは第2位が上がる）。
  - `npm run check` **644 pass / 0 fail**。⚠ 実機のフォルダー選択・許可・大量画像は未確認（§4 #42）。

- **📂 trk208：フォルダー共有の拡張（動画フォルダ・何本でも・書斎はフォルダのまま読む・2026-10-27）**：「ミュージックフォルダの共有が便利」という評価から、①**動画フォルダ**も同じやり方で共有したい ②書斎では**特定のフォルダ**（画像が大量）を共有対象にして読ませたい、に対応した。**1.1.0 の配布ZIPに収録**（1.0.9 のZIPは trk207 のままで、trk208 は入っていない）。
  - 新規 `js/shared-folders.js`（`index.html` で `js/library.js` の直前）。`plan`（trk194 と同じ決まり）／`uniqueLabel`（同名フォルダーは `Music (2)`）／`mergeScans`／`walk`（深さ8・3000件／`read:false` なら名前だけ）／`readFileAt`（**読み取り専用**。`create` 無し。先頭のフォルダー名は外す・`..` は捨てる）。
  - 曲リスト：`libKV` **`"folders"`** の登録簿（`kind:"music"|"video"`）へ。`startIn` は音楽 `music`／動画 `videos`。`#libShareVideoBtn` と一覧 `#libSharedFolderList`（× は1本だけ外す）を追加。**旧 `"share"` は起動時に登録簿へ移す**ので、既存の共有はそのまま使える。最初のタップの確認は `folderAutoKickShared()` が1本ずつ。
  - 書斎：`#studyShareFolderBtn`（`startIn:"pictures"`）。`STUDY_UTIL.folderBookGroups` で本に分け、`linked:true`／`sharedFolder`／`pages[].path` だけを持つ本を作る（**pages ストアに実体を入れない**）。ページとジャケットは `TrkSharedFolders.readFileAt` で毎回読む。`bookSize` は linked を0に、`checkStudyLimits` は linked を数えない、`DB_LIBRARY.skip.kv` に `"folders"`・`"studyFolders"` を追加。
  - `sw.js` の cache を **`trk-v2026.10.27-trk208`** に。`npm run check` **644 pass / 0 fail**（trk208 の22件）。⚠ 実ブラウザでのフォルダー選択・許可・大量画像の実測は未確認（§4 #42）。
- - **📦 1.0.9：配布名と文書を 1.0.9 にそろえる（2026-10-27）**：**アプリ本体は trk206 のまま**（1.0.8 の配布ZIPと同一のコード）。配布物の名前・アプリ内 README・`release/README.txt`・`release-manifest.json` の版を 1.0.9 にし、`sw.js` の cache を **`trk-v2026.10.27-trk207`** に上げた。
  - ZIP は **`2026-10-27 15:00`（UTC）** で組み直し（1.0.8 の `14:00` より新しい）＝225ファイル・3,878,131 bytes・`sha256 39153c95…83fb6`。`unzip -t` 破損なし、`--check` OK。
  - ローカルサーバーで `If-Modified-Since: 14:00` → **200**、`15:00` → 304、`/trk-files/index.html` → 200、`/trk-files/sw.js` の `CACHE` が `trk207` であることを確認（§6）。
  - `README-1.0.8.md` → **`README-1.0.9.md`**（`README.md` も同内容）。先頭に「1.0.9 更新（今回）」＝🚪 メディアプレイヤーを抜けても曲が続く／ZIPの形は 1.0.8 と同じ、を追加し、1.0.8 の見出しを「前回」へ。`README-SLIM.md` も版・cache・archive 名と "What changed in 1.0.9" を更新。
  - `release/README.txt` は**版と `README-1.0.9.md` の参照だけ**を更新（構成・注意書きは変えない）。
  - `tests/release-layout.test.mjs` の版の検査を `1.0.x` の形にし、`README-1.0.x.md` の名前も見るようにした（版を上げたら `release/README.txt` も上げる、が検査で分かる）。
  - `npm run check` **622 pass / 0 fail**。
  - Drive の `trk-1.0.9` へ `trk-1.0.9.zip`（`1nE51uWzl6W53nWlTH1U5jEvDnHP9y-eo`）と `SHA256SUMS-1.0.9.txt`（`1-Y65YPg1-WMu1EGCRqYxHhCQlUkkfYeZ`）を置き、**落とし直してバイト一致**を確認（§9）。
- **🚪 trk206：メディアプレイヤーを抜けても曲が続く（既定を変更・2026-10-27）**：これまでは 🎥基地を閉じるたびに `core.video.pause()` → プレビューを鳴らし直していた（開始位置へ飛ぶ＝読み込み直したように聞こえ、曲リストでエフェクトや設定を触ると音が消えた）。**既定を「そのまま流し続ける」に変更**。
  - `js/media-player-mode.js`：`closeMedia(restore)` の抜け方を純粋関数 **`mediaExitPlan({close, phase, reloadOnExit, previewEnabled})`** が `keep`／`reload`／`pause` で決める（`keep` では止めない）。ゲーム開始などで閉じる（`restore === false`）・タイトル以外・プレビューがオフは `pause`。`window.TrkMediaPlayer.mediaExitPlan` として公開。
  - `js/library.js`：**`previewContinue()`**（`window.Trk.library` に公開）＝`currentTime` を書かず `play()` もしない（＝読み込み直さない）。音量だけ `musicVolume × 0.8` へ600msで戻し、プレイヤーで消音していたら鳴らす。
  - **❓謎設定「🚪 メディアプレイヤーを抜けた時に曲を再読込する」**（`core.settings.mediaReloadOnExit`・`#mediaReloadOnExit`・**既定オフ**・全リセットでオフ）。オン＝`reload`（昔の動き：止めて `startPreview()` でプレビュー開始位置から鳴らし直す）。4言語（`mediaReloadOnExit`／`mediaReloadOnExitHint`）。
  - 日英ガイド（`docs/guide/start.md`・`docs/guide/en.md`）の「← 曲リストに戻る」を新しい動きに合わせた（止めたいときは ⏯／プレイヤー内で一時停止）。
  - `tests/trk206-media-exit.test.mjs`（5件）＝抜け方・`closeMedia` の分岐・`previewContinue` が位置を動かさないこと・設定と4言語の配線・cache名。**622 pass / 0 fail**。
  - ⚠ 実機の音は未確認（§4 #41）。1.0.8 のZIPもこの修正を含めて `14:00` で組み直した（記録はアーカイブ）。
- trk193〜trk205（1.0.7／1.0.8 の配布ZIP・時刻・セーフモードの文面・trk200〜trk204 の詳細）と trk186〜189 以前の記録は [`HANDOFF-ARCHIVE.md`](HANDOFF-ARCHIVE.md)。

## 1.1.1 の配布と trk210（1.1.2 のときに HANDOFF §7 から移動）

> 2026-10-27 に `docs/HANDOFF.md` §7 から移した記録です。1.1.1 の配布ZIP（アプリ本体 trk210）の組み立てと、1.1.0 レビュー反映（trk210）の詳細を収録しています。現在の仕様・未確認事項は [`HANDOFF.md`](HANDOFF.md) を正とします。

- **📦 1.1.1：trk210 を配る版（2026-10-27）**：**アプリ本体は trk210**（下の trk210 の4点＝1.1.0 レビューの反映）。1.1.0 の配布ZIPの `trk-files/` を土台に、trk210 で変えた **4ファイル**（`js/library.js`・`js/study-room.js`・`js/study-room-utils.js`・`sw.js`）だけを差し替え、`README-1.0.9.md` → **`README-1.1.1.md`**（`README.md` も同内容）・`README-SLIM.md`・`release/README.txt` の版を 1.1.1 にそろえた。**ZIPの形は 1.1.0 と同じ**（`index.html`＋`README.txt`＋`trk-files/`）。
  - ZIP は **`2026-10-27 19:00`（UTC）** で組み立て（1.1.0 の `18:00` より新しい）＝**226エントリ・3,898,214 bytes**・`unzip -t` 破損なし・全エントリ同時刻・`sha256 1a6f8a800886aa1da9436c8d046e3ed390a3e0a5018c12d57f17f71a0514ef43`。
  - `prepare-release --check` **OK**（3つだけ・`service_worker_cache` と `sw.js` の `CACHE`＝`trk-v2026.10.27-trk210` が一致）・ローカル配信で `/` 200・再検証は `18:00` で **200**／`19:00` で **304**。
  - **1.1.0 のZIPと Drive の `trk-1.1.0` はそのまま**（同じ名前で作り直さない）。1.1.1 は別ZIP・別フォルダー（`trk-1.1.1`）で配る。

- **🔍 trk210：1.1.0 レビューの反映（共有フォルダーの × と 🔓・書斎の同名フォルダー・2026-10-27）**：レビューは「**1.1.0 はこのまま配って大丈夫**（SHA256 一致・304 問題なし・`?safe=1`／`file://` も確認）」で、直したほうがよい点が共有フォルダーまわりに3つ。実機の許可ダイアログが試せないぶんの危険（🔓 の連続 `requestPermission`）も先に手当てした。
  - **× で外したフォルダーが戻る**：`removeSharedFolder` が最後の1本を外したときに旧 `"share"` も削除（`libKV.del("share")`）。
  - **1本の確認待ちで全部止まる**：`restoreSharedFolders` が、許可が生きているフォルダーを先に `readSharedFolders()` で読む。`readSharedFolders` は `libReconnectBtn.hidden = granted >= sharedFolders.length`＝**許可待ちが残っている間だけ 🔓**。
  - **🔓 は1タップ＝1本**：クリックの中で `foldersNeedingPermission()` の先頭1本だけ `requestPermission` し、残りは `armFolderAutoRead()` で次のタップへ。文面は `sharedPendingName`（まだ許可が要る1本）を出す。
  - **書斎の同名フォルダー**：`studySharedFolderNameFor(handle)` が `isSameEntry` で見分け、別のフォルダーは `Manga (2)`。同じフォルダーの選び直しは同じ本・しおりのまま。
  - **後始末**：`STUDY_UTIL.sharedFoldersInUse(books)`＋`studySharedFoldersPrune()`（本を消したとき、リンク本が無いフォルダーの記録を外す）。
  - `sw.js` の cache を **`trk-v2026.10.27-trk210`** に。`tests/trk210-review.test.mjs`（6件）を追加し **650 pass / 0 fail**。⚠ 実機の許可ダイアログは未確認（§4 #43）。**trk210 はまだ配布ZIPに入っていない**（1.1.0 のZIPは trk208 のまま）。

## §7 の続き（trk211〜trk246・📦 1.1.2〜1.1.8。trk351 の棚卸しで `docs/HANDOFF.md` §7 から移した）

**移した理由**：HANDOFF 本体が 600KB・2000行を超え、いま効いている記録に届くまでが遠くなっていたため。
見出しの形（`- **<絵文字> trkN：…**`）はそのままなので、読み方・さがし方は変わりません。
**trk255 以降は本体（`docs/HANDOFF.md` §7）**に残しています（`release/README-standalone.txt` の一覧がその見出しから作られるため）。
古い記録の数字（テスト件数・ブラウザ確認）は**当時のまま**で、いまの値ではありません。

- **🔤 trk246：書体の組み合わせ14組（段階②）（2026-11-01）**：trk-Avatar-Library の 返事12・設計メモを受けた受け口。設計＝[`TYPOGRAPHY-TRK246-2026-11-01.md`](TYPOGRAPHY-TRK246-2026-11-01.md)。
  - **目録の写し**：`js/typography.js` に14組（`display`／`heading`／`body`／`caption`／`numeral`／`accent`＋`scale`・`tracking`・`leading`）を同梱。**woff2 は同梱しない**（26.5 MB ある。実物は `.stpack` を持ち込む人だけが持つ）ので、無い端末は `var(--font)` へ自然に落ちる。外部取得はしない（オフライン優先）。
  - **保存**：`settings.typography`（`core.settings` の中。書式は相手の §6 の案のまま `format`/`version`/`pairing`/`preset`/`base`/`scale`/`slots`）。**localStorage のキーは増やさない**ので `docs/MIGRATIONS.md` の行は不要。知らない組名・壊れた値は `sanitize()` が `null`（＝使わない）にし、**未知の項目はコピーしない**（先の版が足した項目をこの版が読んでも消えるだけ）。
  - **当たり方**：CSS 変数2本（`--trk-typo-display`・`--trk-typo-body`）に集約し、`body.trk-typo-on` のときだけ `.brand h1`・`details.panel>summary`・`.panel h3`／`.hint`・`.brand p` に当たる。**何も選んでいない端末は規則が当たらない**（＝1ピクセルも変わらない）。`applySkin()` の `--font` を置いた後に `apply()` するので、スキンを切り替えて生き続ける。
  - **見送り**：`ctx.font`（canvas 内20か所）＝実機で1か所ずつ確認したいので触らない／size・tracking・leading のスライダー（相手の `gallery/pairings.html` 試作を実機で見比べてから）／`pack.json` の `skin.typography`（書面合意待ち）／14組の名前の翻訳（目録の日本語をそのまま出す）。
  - `tests/trk246-typography.test.mjs`（**16件**）。`npm run check` **1243 pass / 0 fail**、`check-repo` 0/0、`check:a11y` 8項目 0/0、`check-security` 64/0。`sw.js` の cache は **`trk-v2026.11.01-trk246@<スコープ>`**。**実機は未確認**（パック未導入端末でのフォールバック・スキン切替後の見え方）。

- **🪟 trk245：密度を「窓の広さで自動」に・曲リストの高さを画面に合わせる（2026-11-01）**：trk244 の続き（利用者の指示 2 点）。設計＝[`DENSITY-WINDOW-TRK245-2026-11-01.md`](DENSITY-WINDOW-TRK245-2026-11-01.md)。
  - **自動**：`uiDensity` に `auto` を追加して**既定にした**。面積（`幅×高さ/100万px²`）が 2.6 以上でゆったり／1.0 以上でふつう／0.45 以上でぎゅっと／未満でぎっしり。**幅が 900px 未満なら1段詰める**（縦長でも高さでは判断しない）。1920×1080・1440×900・1366×768 は ふつう＝**従来の見た目を変えない**。優先順位は ①75%・50% の「縮小＝詰める」→ ②`auto` なら窓 → ③選んだ段。
  - **高さ**：`#libList` は 640px 固定だったが、**`#fxDock` のうしろに有った `#libList{height:320px}` が後から効いていた**（＝拡大率で縮んでもリストが伸びない）。これを消して `height:var(--trk-lib-h,640px)` にし、`fitStage()` が「設計高さ − 440px」を **320〜900px** に収めて `--trk-lib-h` を置くようにした（等倍 640px／125% 424px／75%・50% 900px）。
  - **リサイズ**：`fitStage()` が密度のクラスも見直す（**保存しない・棚を作り直さない・`emit` も出さない**）。設定欄には「窓が 1440×900 なので、いまは「ふつう」にしています」を `role="status"` に出す。
  - `tests/trk245-density-window.test.mjs`（**13件**）。`tests/trk244-density.test.mjs` の既定（`normal`→`auto`）と高さの期待値を同じ commit で更新。`npm run check` は **1227 pass / 0 fail**、`check-repo` 0/0、`check:a11y` 8項目 0/0、`check-security` 64/0。`sw.js` の cache は **`trk-v2026.11.01-trk245@<スコープ>`**。**実機は未確認**（しきい値は計算で決めた値）。
  - **見送り**：縦長デスクトップで上下に余る余白（`#stage` の設計高さ自体を変える話＝盤面に触る）／しきい値の実測。

- **🧱 trk244：表示の密度（2026-11-01）**：利用者さんの相談「**PC版では縮小化しても表示部分を減らして、全体の大きさを維持する**（Clementine 等の基本思想を設定として）」。trk222 の拡大率は 75%・50% で**文字まで小さく**なるので、縮小の目的（1画面に多く出す）に対して読みやすさを損ねていました。設計＝[`DENSITY-TRK244-2026-11-01.md`](DENSITY-TRK244-2026-11-01.md)。
  - **足したもの**：密度の4段（`roomy`／`normal`／`compact`／`dense`）と、**縮小を「詰める」に使う**設定 `uiScaleCompact`（既定オン）。オンだと 75%・50% はステージを拡大縮小せず（`--trk-ui-zoom:1`）、密度だけ `compact`・`dense` にする＝**文字と全体の大きさは 100% のまま、見える行数だけ増える**。125% は従来どおり「文字を大きく」（密度は据え置き）。密度は拡大率と独立にも選べる（100% で `dense` など）。
  - **作り方の約束**：JS は `body` へ `trk-density-<段>` を1つ出すだけ。余白・行間・棚の列数・曲リストのジャケの大きさは `css/style.css` の `--trk-dens-*` が決める（`normal` の値は trk243 までと同じ＝**既定の見た目を変えない**）。**`font-size` はどこでも変えない**（テストで縛る）。棚は作り直さない（スクロール位置とフォーカスを飛ばすため）。スマホ型は `.trk-mobile .libRow{min-height:52px}` の床を残し、詰めすぎない下限を当てる。
  - **保存**：`uiDensity`（既定 `normal`）と `uiScaleCompact`（既定オン）の2つ。どちらも `core.settings` の中なので **localStorage のキーは増やさない**。`?reset=all` で既定へ戻る。旧版からの移行は不要（`docs/MIGRATIONS.md` に行を足さない）。
  - **純粋関数**：`densityFromScale`・`uiScaleShrinks`・`uiDensityAuto`・`uiDensityValue`。`tests/trk244-density.test.mjs`（**20件**）。既存の `tests/trk223-*`（`.songCol` の gap が `calc(14px * var(--trk-dens-gap,1))` に）・`tests/trk226-*`（`DEFAULT_ON` に `uiScaleCompact` 追加）の期待値を同じ commit で更新。`npm run check` は **1214 pass / 0 fail**、`check-repo` 0/0、`check:a11y` 8項目 0/0。`sw.js` の cache は **`trk-v2026.11.01-trk244@<スコープ>`**。**実機は未確認**（設計書 §6）。
  - **決めなかったこと**：密度の自動切替（窓の大きさで変える）／再生バー・ゲーム画面への密度の適用／`emit("density")` を使う担当（まだ無い）／設定欄からの「窓の大きさに合わせて自動」の導線。

- **🔍 trk243：設定のさがす（2026-11-01）**：⚙ 設定のパネルが **19 枚**（`index.html` の `details.panel` を数えた数）になり、**目当ての項目を目で探すしかない**状態でした。設計＝[`SETTINGS-FIND-TRK243-2026-11-01.md`](SETTINGS-FIND-TRK243-2026-11-01.md)。
  - **足したもの**：`js/settings-find.js`。⚙ の上に **「🔍 設定をさがす」**。①**いま画面に出ている言葉**（`textContent`）で絞る＝辞書のキーを別に持たないので、**文言を足しても検索が置いていかれない**（4 言語のどれでも当たる） ②空白（全角も）で区切った語は **AND** ③当たったパネルは**開いて**出す ④当たらなければ**その場だけ隠す**（空にすると**元の開閉**へ） ⑤`✕`・`Esc`・設定を開いたときに元へ ⑥件数と「見つかりませんでした」。
  - **安全側**：**もともと隠れているものは検索でも出さない**（🍎 iPhone・開発用・条件付きのパネル）＝見えないものを「見つかりました」と言わない。**新しい保存キーは作らない**（検索語も残さない）。
  - **純粋関数**：`setFindTerms`・`setFindHit`・`setFindPlan`。`tests/trk243-settings-find.test.mjs`（**22件**）。`npm run check` は **1194 pass / 0 fail**、`check-repo` 0/0。`sw.js` の cache は **`trk-v2026.11.01-trk243@<スコープ>`**。**実機は未確認**（設計書 §6）。
  - **決めなかったこと**：設定の外からの導線／検索語の保存／絞ったときの並べ替え。

- **🔄 trk242：新しい版の知らせ（2026-11-01）**：`sw.js` は登録していたが、**新しい版が入ったことを画面で知らせる仕組みが無かった**（`grep updatefound` 0 件）。しかも `sw.js` は install で `skipWaiting()` するので、新しい版はもう動いているのに画面は前の版のまま＝開き直すまで気づけない状態でした。設計＝[`UPDATE-NOTICE-TRK242-2026-11-01.md`](UPDATE-NOTICE-TRK242-2026-11-01.md)。
  - **足したもの**：`js/sw-update.js`。①**画面の下の小さな帯**（窓ではない・`role="status"`）「いま更新する」＝開き直す／「あとで」＝この画面のあいだだけ黙る ②**初回のインストールでは出さない**（`controller` が無い） ③**遊んでいる途中は出さず、タイトルへ戻ったら出す**（`swDeferNotice`） ④起動時・画面に戻ったとき・**30 分に 1 回まで** `registration.update()` ⑤設定の **「🔄 アプリの更新」**（どの端末でも・iOS 以外でも確かめられる）。
  - **移したもの**：Service Worker の登録を `js/main.js` から `js/sw-update.js` へ（登録と見張りを同じ場所に）。オプション（`scope:"./"`・`updateViaCache:"none"`・`file:` では登録しない）は変えていません。
  - **決めなかったこと**：版の番号を帯に出す／「あとで」を翌日まで覚える（保存キーが増える）／自動で開き直す。**新しい保存キーは作っていません**（`localStorage` などをこのファイルは触らない＝検査で確認）。
  - `tests/trk242-update-notice.test.mjs`（**23件**）。`npm run check` は **1172 pass / 0 fail**、`check-repo` 0/0。`sw.js` の cache は **`trk-v2026.11.01-trk242@<スコープ>`**。**実機は未確認**（§6 の確認項目は設計書）。

- **🧺 trk241：スキンの棚を作り直す — 消さずに、見えるものだけ（2026-11-01）**：返事10 の②（「お気に入り機能や、現在デフォルトに入っているものを個別に出し入れ出来るように」「**削除ではなく、一時的にスキン毎に非表示**」）を受けて。設計＝[`SKIN-SHELF-TRK241-2026-11-01.md`](SKIN-SHELF-TRK241-2026-11-01.md)。
  - **前版（trk229）との違い**：⭐／🚫 は既にあったので、**見つけ方と戻し方**を作り直しました。①カードの左上に **☆／🚫** を重ねた（カード本体＝当てる、小さなボタン＝出し入れ） ②チップに**数**、棚の下に **「🚫 隠しているスキンが N 種あります（スキンは消えていません）＋戻す」** ③整理の一覧に **さがす・絞り込み（すべて／⭐だけ／🚫だけ／まだ使っていない）・件数** ④**「🚫 使っていないものを隠す（N）」／「👁 隠したものを全部戻す（N）」**（押す前に件数・0 なら押せない）。
  - **安全側の決まり**：**スキンは消さない**（`applySkin` は `skinHidden` を見ない＝隠しても当てられる）／**いま使っているスキンは隠しても棚に残す**（「効かない」と誤解させない・整理では `・使用中`）／**棚が空になる操作は断る**（`skinCanHide`）／**新しい保存キーは作らない**（整理の検索語と絞り込みは保存しない）。
  - **純粋関数**：`skinCanHide`・`skinManageRows`・`skinBulkPlan`（＋`skinShelfEntries` に `current`）。`tests/trk241-skin-shelf-hide.test.mjs`（**28件**）。`npm run check` は **1149 pass / 0 fail**、`check-repo` 0/0。`sw.js` の cache は **`trk-v2026.11.01-trk241@<スコープ>`**（trk242 で trk242 へ上がりました）。**実機は未確認**（§6 の確認項目は設計書）。
  - **決めなかったこと**：隠したものを検索からも外す／棚の既定を「⭐ と使用中だけ」にする／並び順のドラッグ。理由は設計書 §7。

- **🧭 trk240：役割の書面と、受け入れの道具の「契約」（2026-11-01）**：倉庫（trk-Avatar-Library）の返事8 で、**相手の CI が `tools/check-set.mjs` をそのまま呼ぶ**ことになったため。書面＝[`ROLES-TRK240-2026-11-01.md`](ROLES-TRK240-2026-11-01.md)、返事の控え＝[`LETTER-TRK240-REPLY-2026-11-01.md`](LETTER-TRK240-REPLY-2026-11-01.md)。
  - **分担を文字にした**：書体の製作・追加・ライセンス、スキンの製作、目録、セット `.stlib`（2 分割・目録の絞り込み）、`gallery/` の 3 枚は**ミュージアム（倉庫）側**。目録の読み取り・検証、入れる・使う・消す・容量・タグ・🔤 索引、Service Worker・オフライン・インストール・画面・プレイヤー・書斎・ゲームは**trk 側**。
  - **3 原則**：①中身は作らない（こちらは書体もスキンも作らない／倉庫はアプリのコードを直さない） ②形は共有（目録の項目・L16・セット・`setPending`） ③相手の領域の決定は相手（セットの分割・目録の絞り方・`gallery` の文言は倉庫／アプリの画面・i18n・保存の形はこちら）。
  - **道具の契約を固定**（`docs/ROLES-TRK240-2026-11-01.md` §4-1）：①呼び方 `node tools/check-set.mjs <セット> [--hash] [--have=<目録>] [--json]` ②終了コード `0`／`1`／`2` ③`--json` の意味（1 行の JSON・`tool`／`version`／`ok`／`problems`／`packs[]`／`missing[]`／`pending`） ④`--have` の形。**増やすときは先に知らせ、減らす・意味を変えるときは先に相談**。
  - **足したもの**：`tools/check-set.mjs` に `--json`（`version: 2`）。人が読む文は trk239 と同じ形のまま。`pending.count`／`pending.bytes`／`pending.skip` を機械がそのまま突き合わせられる。
  - **これからの PWA の続き（書面 §5）**：**trk241＝新しい版の知らせ**（`sw.js` の登録はあるが、新しい版を知らせる画面は無い＝`grep` で確認済み）／**trk242＝配布の最終判断**（`PWA.md` Phase 4：初回の案内・バックアップ導線・告知）／実機の残り／保留（独自ドメイン・ストア・金額）は相談。
  - `tests/trk240-roles.test.mjs`（**9件**）。道具を実際に走らせて **0／1／2 の 3 つの終了コード**と `--json` の数字を確かめる。`npm run check` は **1121 pass / 0 fail**、`check-repo` 0/0、`check-a11y` 8/8、`check-security` 64/64。**アプリの殻（`index.html`・`js/`）は変えていないので `sw.js` の cache は `trk-v2026.11.01-trk239@<スコープ>` のまま**。

- **📦 trk239：r6 の 2 分割に備える — 確認は「これから入る分」だけ（2026-11-01）**：倉庫の返事6（2 分割＝はじめてセット＋書体セット・はじめての 5 本は書体セットにも入る・セットの目録はそのセットのぶんだけに絞る）を受けて。手順書＝[`SET-SPLIT-TRK239-2026-11-01.md`](SET-SPLIT-TRK239-2026-11-01.md)、返事の控え＝[`LETTER-TRK239-REPLY-2026-11-01.md`](LETTER-TRK239-REPLY-2026-11-01.md)。
  - **直したこと**：trk235 の `applySet` は確認に `plan.packs` の全部（＝目録の全部）を出していました。2 つ目に書体セット（29 本・60 MB）を選ぶと、実際に入るのは 24 本なのに「29 パック（60 MB）」と出て、**大きさが水増し**されていました。
  - **いま**：`setPending(plan, installed)`（純粋関数・公開）で `pending`／`skip`／`bytes` を数え、確認は**これから入る分の数と大きさ**だけ。飛ばす分があるときは `catalogSetConfirmSkip`（4 言語）で「すでに入っていて版も同じ {skip}パックは飛ばします」と添えます。**版が違えば飛ばしません**（更新を取り逃がさない）。
  - **変えないこと**：1 本ずつの sha256・上限（1 GiB／500 MB／目録 8 MB／5,000 ファイル）・入れる前に確認 1 回・**自動では適用しない**。
  - **受け入れの道具**：`tools/check-set.mjs`。アプリのコード（`js/zip-io.js`＋`js/pack-catalog.js`）をそのまま読み込み、`openSet`／`planSet`／`setEntryCheck`／`setPending` で「アプリが何と表示するか」を先に出す（`--hash` で実バイトの sha256、`--have=<目録.json>` で 2 つ目の「飛ばす分」）。終了コード 0／1／2。
  - **合成した r6 の形で確認**：はじめて（絞った目録 4 本）＝4 本・見つからない 0。続けて書体（7 本）＝**これから入る 4 本（7.8 KB）・飛ばす 3 本**。同じセット 2 回＝pending 0。
  - `tests/trk239-set-skip.test.mjs`（**11件**）。`npm run check` は **1112 pass / 0 fail**、`check-repo` 0/0、`check-a11y` 8/8、`check-security` 64/64。`sw.js` の cache は **`trk-v2026.11.01-trk239@<スコープ>`**（`tests/trk234-pack-storage.test.mjs` の版の期待値も更新）。
  - **未確認**：r6 の実物（まだ届いていない）と、実機での 2 つ続けての通し。

- **🔤 trk236〜trk238：書体の「ひとこと・タグ」を読み、絞り、索引する（2026-11-01）**：倉庫（trk-Avatar-Library）の [`実機OKと起動時の索引-開発案-2026-11-01.md`](https://drive.google.com/drive/folders/1PMcWuefY4AufGLfTiMfN8vsI8sk7yKEo) への返事として、3 段をまとめて実装しました。手順書＝[`FONT-META-INDEX-TRK236-238-2026-11-01.md`](FONT-META-INDEX-TRK236-238-2026-11-01.md)、返事の控え＝[`LETTER-TRK238-REPLY-2026-11-01.md`](LETTER-TRK238-REPLY-2026-11-01.md)。
  - **trk236（読む）**：目録の `fonts[].note`（ひとこと・60 字）・`cmap`（対応字数）・`bytes`（書体 1 本の大きさ）・`weight`（100〜900）を検証して持ち、📚 目録から入れる → 各パックの「🔎 中身」に **太さ／対応字数／大きさ／タグ／ひとこと** を 1 行で出します（ある項目だけ）。**古い目録（項目なし）もそのまま読めます**。
  - **trk237（絞る）**：目録の `fonts[].tags`（8 個・各 16 字）を数え、一覧の上に**件数つきのタグのボタン**を出します（多い順・同数は `localeCompare("ja")`）。選ぶと一覧が絞られ、概要に「「{タグ}」で {n} 件」。**「すべて」で解除**。
  - **trk238（索引）**：設定 → 📦 カスタムパック の上に **🔤 入れている書体**。`packDB.all()` の `manifest.fonts` を 1 回なめるだけで作り（**Blob＝書体の本体は読みません・保存もしません**）、家族名・太さ・パック名・ひとこと・タグ・対応字数・大きさ・ライセンス・**使う** を並べます。絞り込み（日本語の部分一致＋空白 AND）・並べ替え（書体名／パック名／大きさ）・タグのボタン。「使う」は**その書体の入っているパックを当てる**（`activatePack`）。
  - **決めたこと（倉庫の 5 つの注意への答え）**：①**起動時ではなく、索引を開いたときに**作り直す（保存しない＝消したパックの行が残らない） ②行そのものは**入っている側が正**、`note`／`tags`／`license` が無いときだけ目録で補う ③キーは **`family|weight`**（目録全体で重複なし・`PACK_FONT_MAX = 8` はそのまま） ④`weight` の既定は **400** ⑤目録を控える方式とは併用しない。
  - `tests/trk236-238-font-meta-index.test.mjs`（**25件**）。`npm run check` は **1101 pass / 0 fail**、`check-repo` 0/0、`check-a11y` 8/8、`check-security` 64/64。`sw.js` の cache は **`trk-v2026.11.01-trk238@<スコープ>`**（`tests/trk234-pack-storage.test.mjs` の版の期待値も更新）。
  - **実物の目録で確認**（倉庫 main `848343c` の `catalog/index.json`）：16 パック・**落とした 0**、22 書体すべてに `note`／`cmap`／`tags`／`bytes`／`weight`、タグは **16 語**（`見出し` 10・`ポップ` 6・`明朝` 6・`丸ゴ` 5・`手書き` 5・`かわいい` 4 …）。
  - **未確認**：実ブラウザ・実端末での見え方（🔎 中身の 1 行・タグのボタンの広さ・🔤 索引の 22 行と「使う」の切り替わり）。
  - **次の段**：セット **r6**（はじめてセット＋書体セットの 2 分割）の受領と、追加 14 種の受け入れ（L16）。

- **📦 trk235：セット（`.stlib` / `.zip`）を選ぶだけでまとめて入れる（2026-11-01）**：倉庫の返事（Q1〜Q5 は全ていまの形で可・L13〜L16 実装済み・セット **r4**）を受けて、アプリ側の受け皿を作りました。手順書＝[`CATALOG-SET-TRK235-2026-11-01.md`](CATALOG-SET-TRK235-2026-11-01.md)、返事の控え＝[`LETTER-TRK235-REPLY-2026-11-01.md`](LETTER-TRK235-REPLY-2026-11-01.md)。
  - **入口**：📚 目録から入れる に「📦 セット（.stlib / .zip）を選ぶ」を 1 つ。`accept=".stlib,.zip,application/zip,application/octet-stream"`。拡張子は信じず、**先頭 4 バイトが `PK` か**で ZIP と判定します（`.stlib` の関連付けが無い端末のため）。
  - **読む**：目録は `catalog/index.json`。**1 段だけ包まれた** `<フォルダ>/catalog/index.json` も許します（展開したフォルダを再圧縮した `.zip` 対策）。2 つ以上あれば「どれか分からない」で止めます。
  - **入れる**：読むのは**目録の `packs[].file` と同じパス**（`packs/` と `font-packs/` を区別しない）。1 本ずつ CRC を確かめて取り出し、**中の実バイトで sha256 を照合**してから `installPackFile` へ。大きさは展開後サイズと `bytes` を比べます。
  - **上限**：セット 1 GiB・1 本 500 MB・目録 8 MB・5,000 ファイル（倉庫と合意した値）。超えたら開く前／1 本ごとに止めます。
  - **`set.json` は任意**：あれば `name`／`release` を表示にだけ使い、無い・壊れていても目録だけで動きます。入れる前に「セット名・入れる数・合計・見つからない数」を出し、**確認 1 回**。入れたあとも**自動では「使う」にしません**（選ぶのは人）。
  - **ドロップ**：`.stlib`（と中に目録が入った `.zip`）は目録側が受け取ります。**目録が無い `.zip` は今までどおりパック**として入ります（`tryImportSet` が false を返して譲る）。
  - **実物の r4 で確認**（画面を除く）：倉庫 main `3c491b5` から `build-set.mjs` で組み直して **Release と同一のバイト**（30,832,151 B・sha256 `0d943e76…`）を用意し、開く＝16 パック・30,698,033 B・見つからない 0、**16 本すべて sha256 一致**、1 本差し替え＝15 一致／1 不一致、目録にない `.stpack` は入れない、目録を壊す＝`catalogBad` で止まる。
  - `tests/trk235-catalog-set.test.mjs`（**23件**）。`npm run check` は **1076 pass / 0 fail**、`check-repo` 0/0、`check-a11y` 8/8、`check-security` 64/64。`sw.js` の cache は **`trk-v2026.11.01-trk235@<スコープ>`**（`tests/trk234-pack-storage.test.mjs` の版の期待値も更新）。
  - **実機で確認済み（2026-11-01）**：利用者の端末で **r5（30,832,734 B）を選び、16 パックとも投入**できました（[`CATALOG-SET-TRK235-2026-11-01.md`](CATALOG-SET-TRK235-2026-11-01.md) §6-2）。
  - **未確認**：入れた書体が実際に当たるか・太さ（400／700）の切り替わり・ライセンス全文・16 行の一覧の見え方、30 MB のセットを開くまでの待ち時間、ドロップからの流れ、`gallery/fonts.html` の操作。
  - **次の段**：trk236＝目録の `note`／`cmap`／`tags`／`bytes` を 🔎 中身に出す／trk237＝雰囲気タグで絞る（どちらも実装済み＝上の trk236〜trk238）。

- **💾 trk234：容量の見える化と「まとめて消す」（2026-11-01）**：書体パック 14 種のように 1 本が MB 級になると、「いま何 MB か」「どれが重いか」「まとめて消すには」が要ります。開発案は [`LIBRARY-UX-PLAN-2026-11-01.md`](LIBRARY-UX-PLAN-2026-11-01.md) §5（F6）。
  - **見える化**：設定 → 📦 カスタムパックの一覧の上に「💾 保存 {n}個・合計 {size}（上限 {cap}）」「上限の {pct}%」とバー、「端末の空き 約{free}」「大きいもの: 名前 2.9 MB / …」（重い順 3 件）、「使っていないもの {n}個・{size}」。目録の一覧の概要にも「目録の合計 {size}」。
  - **まとめて消す**：各パックの左にチェック。**全部選ぶ／使っていないものを選ぶ／選択を解除／選んだ {n}個を消す（{size}）**。確認は **1 回**（件数と合計。使っているパックが混ざっていれば「先に外します」と出し分け）。目録の一覧にも「🧹 この目録のぶんを消す（{n}個・{size}）」。
  - **❓謎設定「🧨 パックを全部消す」**：確認 2 回（1 回目＝件数と合計、2 回目＝**DELETE と入力**）。曲リストに足した曲は消しません。
  - **約束**：曲リストへの合図（`packsChanged`）は**まとめて 1 回だけ**。消す直前に `packDeletePlan` で「実際にまだ入っているもの」へ選び直す。数字は `packSizeText`／`packUsageInfo`／`packDeletePlan`（DOM を触らない純粋関数）に集約し、画面と目録の一覧が同じ関数を通る。外部へは取りに行かない（端末の空きは `navigator.storage.estimate()` だけ）。
  - `tests/trk234-pack-storage.test.mjs`（**25件**）。`npm run check` は **1053 pass / 0 fail**、`check-repo` 0/0。`sw.js` の cache は **`trk-v2026.11.01-trk234@<スコープ>`**。詳細は [`PACK-STORAGE-TRK234-2026-11-01.md`](PACK-STORAGE-TRK234-2026-11-01.md)。
  - **未確認**：実ブラウザ・実端末でのバーの伸び方、チェックの押し心地、`confirm`／`prompt` の文面、14 種を入れたときの実使用量。
  - **次の段**：trk235＝`.stlib`（目録＋パックを1ファイルに。倉庫の `tools/build-set.mjs` と対なので着手前に相談）。

- **🔤 trk233：書体のライセンス全文を、入れて・読んで・出す（2026-11-01）**：倉庫が trk232 のお願い **L7**（`fonts[].licenseFile`）に応えてくれたので、アプリ側で受け取りました。あわせて、倉庫に置ける**書体パック 14 種**を作りました（[`FONT-PACKS-TRK233-2026-11-01.md`](FONT-PACKS-TRK233-2026-11-01.md)）。
  - **受け取る**：`pack.json` の `fonts[].licenseFile`（パック内の `.txt`／`.md`・倉庫の `verify-pack` と同じ規則）を検証して保ちます。形の合わないものは**その項目だけ**落とし、書体そのものは残します。
  - **保存する**：全文も他のファイルと同じく保存（1ファイル 256KB まで・`PACK_LIMIT.license`）。`manifestPaths` は**同じファイルを2回数えない**ようにしました（書体2つが同じ `fonts/OFL.txt` を指すのが普通のため）。
  - **出す**：パック一覧の「🔤 同梱の書体」の中に **「📄 ライセンス全文を読む」**。押したときだけ読む（一覧を重くしない）、16em の枠の中でスクロール、閉じるボタンで戻ります。全文が入っていない古い版のパックでは「入れ直すと入ります」と案内します。
  - **目録**：`packs[].fonts[].licenseFile` を落とさず、🔎 中身に「ライセンス全文: fonts/OFL.txt」と出します。
  - **書体パック 14 種**（`docs/FONT-PACKS-TRK233-2026-11-01.md`）：OFL-1.1 の日本語書体（Zen Kaku Gothic New・M PLUS Rounded 1c・Klee One・Yusei Magic・Hachi Maru Pop・DotGothic16・Shippori Mincho・Zen Old Mincho・Dela Gothic One・Rampart One・RocknRoll One・Potta One・Kaisei Decol・Mochiy Pop One）を、**1書体（または2ウェイト）＝1パック**に。全部に `font` 宣言・`licenseFile`・見た目（5色）つき。合計 **27,765,040 B（26.5 MB）**。倉庫の `build-pack`／`verify-pack` に **14/14 合格**、アプリの `sanitizeManifest` でも 14/14 通ることを確認。
  - **置き場所**：アプリ本体には入れず（26.5 MB のため）、Drive と倉庫で配ります。組み立て方は `tools/build-pack.mjs`（フォルダが正・決定的）で、`.stpack` もこちらで作りました。
  - `tests/trk233-font-license.test.mjs`（**11件**）。`npm run check` は **1028 pass / 0 fail**。`sw.js` の cache は **`trk-v2026.11.01-trk233@<スコープ>`**。
  - **未確認**：実ブラウザ・実端末での「全文の表示」と「14 種を入れたときの見え方」。この環境にブラウザがありません。
  - **次の段**：trk234＝容量の表示・まとめて消す／trk235＝`.stlib`（目録＋パックを1ファイルに）。

- **🔤 trk232：書体パックが本当に効くようにする（2026-11-01）**：倉庫の主役（書体）が、目録に「書体2」と出るだけで**実際には何も変わっていなかった**のを直しました。利用者の「開発案を整える」の第2弾です（[`LIBRARY-UX-PLAN-2026-11-01.md`](LIBRARY-UX-PLAN-2026-11-01.md) §4・F7／F8）。
  - **受け取る側**：`pack.json` の `fonts[]`（`family`・`file`・`license`・`weight`・`style`）を検証して保つ。`file` は **woff2／woff**・`family` は英数字と空白 `. _ -` の 40 文字（倉庫の `verify-pack` と同じ規則）・`license` は必須・8書体まで・1書体 16MB まで・同じ family＋weight＋style は1つに。書体も**他のファイルと同じように保存**します（それまでは `manifestPaths` に載らず、2.8MB を落としても 0 バイトしか残りませんでした）。
  - **使うとき**：`registerPackFonts` が `FontFace` で読み込み、`document.fonts` に足して、`core.applySkin` が `--font` の**先頭**に置きます（本文も、書体を指定しない見出しも同じ書体に）。**パックのスキンを使っているとき**だけ効き、**スキンを持たない書体パック**なら、どのスキンにも効きます。
  - **外すとき・消すとき**：`clearPackFonts` が `document.fonts.delete` で外し、`objectURL` も `revokeObjectURL`（外したあとに `--font` を作り直すので、消した書体が残りません）。起動時の復元（`activePack`）でも登録し直します。
  - **読めなかったとき**：読めた書体だけ使い、「書体を n件 読み込めませんでした。パックの見た目はそのまま使えます。」と出します（黙って効かない、を避ける）。書体APIが無い環境（古いブラウザ）でも落ちません。
  - **見える化**：パック一覧に「書体 n」バッジと、**同梱の書体とライセンス**の欄。`packHint` にも書体を追記。
  - **更新あり（F8）**：`sanitizeManifest` が `release`（`1.2.3` の形）を保ち、`listInstalledPacks` が返します。目録の `packs[].version` と違えば、目録の一覧に**「更新あり（1.0.0 → 1.1.0）」**と「新しい .stpack を選ぶ」を出し、概要に「🔔 更新あり n件」。入れ直すと消えます。
  - **確かめたこと（この環境で）**：倉庫の実物 `font-packs/maru-go.stpack` を `sanitizeManifest` に通すと **書体2件（TrkZenMaru 400／700）・release 1.0.0** になり、`manifestPaths` が **2本（1,436,276＋1,492,576＝2.79MB）** を指すこと。`tests/trk232-pack-fonts.test.mjs`（**23件**）。`npm run check` は **1017 pass / 0 fail**。`sw.js` の cache は **`trk-v2026.11.01-trk232@<スコープ>`**。
  - **未確認**：実ブラウザでの書体の見え方（この環境にブラウザが無い）。書体のライセンス全文（`OFL.txt`）はパックの中に残り、アプリは**宣言（`OFL-1.1`）と family だけ**を表示・保存します。
  - **次の段**：trk233＝容量の表示・まとめて消す／trk234＝`.stlib`（目録＋パックを1ファイルに）。

- **📥 trk231：倉庫まわりを「入れやすい・確かめやすい・消しやすい」に（2026-11-01）**：利用者の「導入しやすい形・確かめやすい形・導入や消去の簡略化を検討して開発案を」への対応。**開発案は [`LIBRARY-UX-PLAN-2026-11-01.md`](LIBRARY-UX-PLAN-2026-11-01.md)**（摩擦の実測 F1〜F8／方針／trk231〜234 の段取り／倉庫側へのお願い L1〜L6／採らない案／受け入れ条件）。
  - **📥 まとめて入れる**：目録（`index.json`）＋ `.stpack` を**一度に選ぶ**か**まとめてドロップ**すると、ファイル名の末尾で突き合わせて1件ずつ照合し、まとめて入れます。すでに入っているものは入れ直しません。終わりに「入れた n件／入れられなかった n件／目録にない n件」。
  - **導入済み・使用中・大きさ違い**のバッジと「（入っている n件）」。同じかどうかは**名前＋作者**（前後空白・大小文字を無視）＝`samePackAs`。
  - **その場で「使う・消す」**（`activatePack`／`deletePackById` を `window.Trk.custom` に公開）。**消すときは、使っていれば先に外す**（`packPrev` を残さない）。パック一覧の削除も同じ関数へ寄せた（挙動は同じ）。
  - **🔎 中身**：ファイル名・大きさ・sha256 の全部・書体（family／ライセンス／ファイル）を、**入れる前に**見られます。
  - ドロップの取り合いを避けるため、`custom.js` は1ファイルの `.stpack` のときだけ先に受け取り、2ファイル以上か `.json` を含むときは目録の側へ渡します。
  - `tests/trk231-catalog-bundle.test.mjs`（**12件**）。`npm run check` は **994 pass / 0 fail**。`sw.js` の cache は **`trk-v2026.10.31-trk231@<スコープ>`**。
  - **次の段（提案）**：trk232＝書体パックを `FontFace` で使う＋`release` の保持／trk233＝まとめて消す・容量の表示／trk234＝`.stlib`（目録＋パックを1ファイルに）。

- **📚 trk230：倉庫の目録から入れる（2026-10-31）**：利用者の「書体を容量を気にせず配れる環境は倉庫側で整える。こちらは受け入れられる環境を」への対応。
  - 設定 → 📦 カスタムパック → **📚 目録から入れる**。倉庫の `catalog/index.json` を選ぶ（画面へのドロップも可）と、パックの一覧（名前・作者・大きさ・書体数・ライセンス・sha256 の先頭8桁）が出ます。
  - 行ごとの「この .stpack を選ぶ」で、**大きさ → sha256 の順に照合**してから、既存のインストーラ（`installPackFile`）で入れます。合わなければ入れません（`crypto.subtle` が無い環境だけ「照合せずに入れる」と表示）。
  - **外部へ取りに行きません**（`fetch` を使わない・テストで機械的に検査）。目録は保存しません（開き直すと空）。
  - 目録の形は version 1（`format`／`version`／`packs[]`）。`version: 2` 以上は断る・危険なパス（`..`・絶対パス・`.stpack` 以外）はその1件だけ落とす・上限 500 件。
  - 書体パック（`pack.json` の `fonts[]`）を**受け入れる側の作業は次の段**（§5 に手順）。倉庫側は先に用意できる。
  - `tests/trk230-catalog-import.test.mjs`（**15件**）。`npm run check` は **982 pass / 0 fail**。`sw.js` の cache は **`trk-v2026.10.31-trk230@<スコープ>`**。
  - あわせて `tests/trk221-player-bar.test.mjs` の cache 名の検査を、版番号を埋めない形（`trk-\d{3}`）に直した。

- **🧺 trk229：スキンの棚の整理（2026-10-31）**：trk228 の報告への返信。「今の状態では見た目のスキン数を整理する機能は確か作っていなかった」。
  - **さがす**：`#skinSearch`。名前・説明・**カテゴリ語**・id を、4言語ぶんまとめて小文字で照合します（例：「明朝」「mincho」「书卷」「명조」「dark」「type」）。空白で区切ると AND（「type dark」で書体の暗いものだけ）。
  - **並べる**：おすすめ順（従来の並び）／名前順／よく使う順／最近使った順。名前順は表示言語の `localeCompare`。
  - **⭐ お気に入り・🕒 最近使った・🚫 隠した**：チップで絞り込み。🚫 はふだんの棚から消え、`🚫 隠した` を見ているときだけ出ます（スキン自体は消えません）。
  - **整理の一覧**（`#skinManage`）：全スキンの名前・⭐・🚫・使用回数・最終使用日を1か所で。⭐/🚫 はワンタップ。
  - **記録**：`skinUse`（回数）と `skinLast`（日時）は、スキンを当てたときだけ数えます（起動時の復元＝`persist=false` では数えない）。**すべて端末の中だけ**。
  - **件数**：絞り込んだときだけ「（表示／全体）」。
  - 新しい保存キーは prefs の中に4つ（`skinFav`・`skinHidden`・`skinUse`・`skinLast`）と、`skinShelfCat` に `type`、`skinShelfOnly`・`skinSort`。**既存キーの意味は変えていません**（`skinShelfCat` は選択肢が増えるだけ、移行不要）。
  - 判定と並べ替えは純粋関数（`skinMatchesQuery`・`skinShelfEntries`）にして、`tests/trk229-skin-shelf-organize.test.mjs`（**18件**）が同じ関数を動かして検査します。`npm run check` は **967 pass / 0 fail**。`sw.js` の cache は **`trk-v2026.10.31-trk229@<スコープ>`**。
  - **未確認**：実機での見え方（検索欄の入力・整理の一覧の高さ・スマホ型での2段くずれ）。手順は [`SKIN-SHELF-TRK229-2026-10-31.md`](SKIN-SHELF-TRK229-2026-10-31.md) §6。

- **🔤 trk228：書体（フォント）スキン 9 種（2026-10-31）**：trk227 の報告への返信。「ネッスン・ドルマのフォントの変化が人気なので、他のフォント違いのスキンも欲しい。久々なので多めでよい／贅沢に調べてよい」。
  - **調べたこと**：2025〜2026 の日本語サイト（coliss・321web・inte-action・ffont・Canva）の「無料フォント」記事を読み、定番の系統（Noto／源ノ、Zen Maru・M PLUS Rounded、Shippori Mincho・Zen Old Mincho、Yusei Magic・Klee One、Dela Gothic One、BIZ UD）を確認。**すべて OFL で無料・商用可**。ただしこのアプリは CDN・外部API を使わない方針なので、**Google Fonts を実行時に読む形は採らない**。
  - **同梱の重さ（実測）**：`@fontsource` の woff2 は 1 書体 **0.9〜1.5 MB**。かな＋英数に絞ると 28 KB だが漢字が全部欠け、漢字を全部入れると約 1.4 MB で元とほぼ同じ。→ **今回は同梱せず、端末にある書体を名前で指定**（追加 0 バイト・オフラインで動く）。
  - **足した 9 種**：`typeMincho`（明朝の本）・`typeNewspaper`（新聞の活字）・`typeMarugo`（丸ゴのお茶目）・`typePop`（ポップ看板）・`typeKyokasho`（教科書の字）・`typeTypewriter`（タイプライター）・`typeKaisho`（楷書の便箋）・`typeOldstyle`（活字の古典）・`typeGothicHeavy`（極太ゴシック）。`cat` は新しい **`type`（書体）**。
  - **書体が無い端末でも差が出るように**：`type` に `weight`・`lh`・`title`・`titleWeight`・`titleSpace`・`titleTransform`・`mark` を持たせ、`applySkin` が CSS 変数（`--font-title`／`--font-title-weight`／`--font-title-space`／`--font-title-transform`／`--font-weight`／`--font-lh`）に流します。**`type` を持たない既存 44 種は `inherit` に戻るので、見た目は trk227 と同じ**。
  - **棚**：`SKIN_CATS` の `basic` の次に `type`。カードの中だけに書体を効かせる `--sk-font`／`--sk-title` と、**見本の文字 `あア漢 Aa 12`**（和文と欧文を並べて、和文書体でも欧文書体でも違いが見える）。`catType` は 4 言語（ja 書体／en Type／zh 字体／ko 서체）。
  - テストは `tests/type-skins.test.mjs`（**9件**）。9 種の登録・カテゴリ・見本の文字・**外部URL／`@font-face` を含まないこと**・値の形・`catType` 4 言語・棚カードへの受け渡し・`applySkin` の変数・既存 44 種に `type` が付かないこと。`npm run check` は **949 pass / 0 fail**（日本・米国西海岸の両方）。`sw.js` の cache は **`trk-v2026.10.31-trk228@<スコープ>`**。`tools/check-repo.mjs` のスキン数は 44 → 53。
  - **未確認**：実ブラウザ・実機での見え方（端末ごとに、どの書体で表示されるか・見出しの字間と大文字化・行間 1.85 で設定画面が崩れないか・棚カードの見本の収まり）。手順は [`FONT-SKINS-TRK228-2026-10-31.md`](FONT-SKINS-TRK228-2026-10-31.md) §7。**同梱するかどうかは利用者の返事待ち**（§5 に手順）。

- **❓ trk227：リピートの段と、シャッフルの範囲を選べるように（2026-10-31）**：trk226 の報告への返信。「シャッフルではなく **リピート** に好みがある（既定の『なし → 1曲 → 全曲 → なし』はそのままでよい）」「『なし → 1曲 → なし』の体験ができるように、❓謎設定『リピートボタンを単曲リピートのみにする』を作り、既定オフに」「プレイリスト内のシャッフルも選べるように」。
  - **`playerBarRepeatOneOnly`（既定オフ）**：オンにすると、バーの 🔁 は **なし ⇄ 1曲** の2段だけ（全曲を出さない）。**メディアプレイヤーの画面のリピートの選択肢も「なし／1曲」**に作り直します。保存に「全曲」が残っているときは、オンにした瞬間に「なし」へ寄せて保存します。
  - **`playerBarShuffleInList`（既定オフ）**：オンにすると、シャッフル中の ⏮⏭ が**ライブラリに表示している一覧（`libView`＝TV の ◀▶ と曲送りが進む順番）**の中から選ばれます。一覧が空なら全曲。オフ（既定）は、これまでどおり全曲から。
  - 純粋関数：`repeatChoices(oneOnly)`・`nextRepeat(value, oneOnly)`・`shufflePool()` を `Trk.playerBar`／`Trk.library` から読めます。`library.nextSong`／`prevSong` も `shufflePool()` を使う形に整理（**新しい一覧は作りません**）。
  - 配線：`js/ui-prefs.js`（2つの欄。単曲のみにしたときの「全曲→なし」と `core.emit("mediaOptions")`）、`index.html`（`#playerBarRepeatOneOnly`・`#playerBarShuffleInList`）、`js/core.js`（既定とリセット）、`js/i18n.js`（4言語 × 4キー）。
  - テストは `tests/trk227-repeat-shuffle-options.test.mjs`（**17件**）。段の並び・`repeatMode()` の寄せ方・偽 DOM で 🔁 を3回押す実測・シャッフルで選ばれる曲の集合・再生画面の選択肢の作り直し。`npm run check` は **940 pass / 0 fail**（日本・米国西海岸の両方）。`sw.js` の cache は **`trk-v2026.10.31-trk227@<スコープ>`**。
  - **未確認**：実ブラウザ・実機での見え方（選択肢の作り直し・❓謎設定の欄の並び）。手順は [`PLAYER-BAR-TRK227-2026-10-31.md`](PLAYER-BAR-TRK227-2026-10-31.md) §5。

- **🎵 trk226：下の再生バーを「プレイヤー」にする（2026-10-31）**：PC でバーを触ったときの相談（画像2枚）。「メディアプレイヤーの中と同じように、バーを触ってシークしたい」「ただし、触れない今のままがいい人も一定割合いる」「プレイリスト内シャッフルと単曲リピートを切り替えたい（シャッフルしたあと、特定の曲だけを1曲繰り返す使い方のため）」「画像2のような横長の操作パネルを別窓に出せないか（アイデア。PC 版のみで良い）」。
  - **触れてシーク**：`seekEnabled(ctx)` で「謎設定がオフ・読み込み済み・長さが分かる・画面がライブラリ／プレイ中／一時停止」のときだけ触れるようにし、**ライブラリの試聴中でも動く**ようにしました（これまではプレイ中だけ）。ライブラリでは映像の `currentTime` を直接、プレイ中は `Trk.play.seekTo()`（ゲームの進行に任せる＝これまでと同じ道）。
  - **❓謎設定「バーに触れても位置を移動しない」**（`settings.playerBarSeekLock`、**既定オフ**）：trk226 で足した**唯一の新しい保存キー**。オンのときは線が `disabled` になり `.is-locked`（カーソルも `default`）、触ると理由を案内します。
  - **🎲 シャッフル・🔁 リピート**：値は**再生画面と同じ** `core.settings.mediaShuffle`／`mediaRepeat` を1つだけ使い、変えたら `core.emit("mediaOptions")` で互いに反映（新しいキーは増やしていません）。リピートは **なし → 1曲 → 全曲 → なし**（1曲のときは 🔂）。シャッフル中の ⏮⏭ は `shufflePick(allSongs(), currentKey)`＝**いまの曲を除いた中から**選びます（1曲ならその曲）。試聴の曲の終わりは、リピート1曲なら**頭から**（`previewRestartFor`）。
  - **⧉ 別窓の操作パネル**（`js/player-panel.js`・新規）：実装前に Document Picture-in-Picture の対応を調べ（**Chrome／Edge 116+、Firefox 151+、Safari・モバイルは未対応**、https とユーザー操作が要る、位置はサイトから指定できない）、**Document PiP を第一・`window.open` の小窓を予備**にしました。**PC型のときだけ ⧉ を出します**（スマホ型では出さない）。**DOM は移さず**、`Trk.playerBar.snapshot()` を見て 250ms ごとに絵を描き直す**鏡方式**（曲名・時間・⏮▶⏭・🎲🔁・音量・✕）。スキンの `--ui-*` を写します。窓の `pagehide`・本体の `pagehide`・スマホ型への切り替えで片付けます。
  - テストは `tests/trk226-player-bar-player.test.mjs`（**27件**）。純粋関数の戻り値・偽 DOM の実測（`currentTime` が 50 になる／謎設定オンで動かない／小窓が二重に開かない）・組み立てた中身の値（11部品・描き直しの文字と `aria-pressed`）・CSS を規則として当てた値で見ています。`npm run check` は **923 pass / 0 fail**（日本・米国西海岸の両方）。`sw.js` の cache は **`trk-v2026.10.31-trk226@<スコープ>`**。
  - **未確認**：実ブラウザ・実機での見え方（Document PiP の窓・スキン色の追従・線をドラッグした感触・狭い幅での 🎲🔁⧉ の収まり）。手順は [`PLAYER-BAR-TRK226-2026-10-31.md`](PLAYER-BAR-TRK226-2026-10-31.md) §6。

- **🎵 trk225：下の再生バーの置き場所と「隠さない」設定（2026-10-31）**：PC の実機（スマホ型で使用）からの相談。「バーが下部ナビに押し上げられて画面の途中に浮いて見える」「再生時間を出したままにしたいが ✕ で消してしまいそう」。
  - **置き場所**（`settings.playerBarPos`、既定 **`bottom`**）：`bottom`＝画面のいちばん下（下部ナビはバーの高さぶん上へ）／`above`＝下部ナビの上（trk221〜trk224 までと同じ）。PC型は下部ナビが無いので、どちらを選んでも同じ（いちばん下）。**ナビを動かすのは CSS**（`body.trk-playerbar-at-bottom .trk-mobile-nav { bottom: var(--trk-playerbar-h) }`）、**バーの下余白は JS**（`--trk-playerbar-offset`）と役割を分けました。バーが画面のいちばん下に来るぶん、`env(safe-area-inset-bottom)` はバー自身が空けます。
  - **隠さない**（`settings.playerBarLock`、既定オフ）：オンにするとバーの ✕ を出さない（`display:grid` に負けないよう `[hidden]` を `!important` で消す）。設定の「表示しない」は本人の選択なので止めません（止めるのは ✕ だけ）。
  - テストは `tests/trk225-player-bar-settings.test.mjs`（22件）。純粋関数の戻り値・偽 DOM の実測（`--trk-playerbar-offset` が `0px`／`66px`、body の印、✕ の表示）・**CSS を規則として当てた値**（ナビの `bottom`、`[hidden]` の `display:none`、カードの下余白がバー＋ナビより広い）で見ています。実機の手順は [`PLAYER-BAR-TRK225-2026-10-31.md`](PLAYER-BAR-TRK225-2026-10-31.md)。
  - **未確認**：実ブラウザ・実機での見え方（とくに iPhone の safe-area と、拡大率 125% のときの段の高さ）。

- **🕰 trk224：trk223 レビューの F1・F2（2026-10-31）**：手渡しの `trk223-F1-fix-2026-10-31.zip` で届いた2件。詳しくは [`REVIEW-FIX-TRK224-2026-10-31.md`](REVIEW-FIX-TRK224-2026-10-31.md)。
  - **F1（タイムゾーン依存）**：`js/zip-io.js` の `zipDosDateTime()` がローカル時刻の getter を使っていたため、配布ZIPのエントリ時刻が組んだ人の TZ で変わり、`tests/release-layout.test.mjs` が UTC 以外で落ちていた（CI は UTC なので緑に見えていた）。**UTC の getter** に変更。`mtime` を渡すのは配布ZIPの組み立てだけ（バックアップ・`.stpack` は 1980-01-01 固定）なので、利用者の書き出しには影響しません。副作用として、**配布ZIPを日本で展開すると時刻が9時間前（UTC）で表示されます**（中身と動作には影響なし）。Extended Timestamp でローカル表示にする案は、レイアウト変更とテストの手間に見合わないため今回は採りませんでした。
  - **F2（文書の古いハッシュ）**：ZIPに入る文書に自分のZIPの `sha256` を書くと、固めた瞬間に古くなります（実際に1回目と2回目で食い違った）。**ハッシュは外側の `README-まず読む-*.txt` にだけ書く**運用にし、`tests/trk223-review.test.mjs` で「配布ZIPの名前と同じ行に64桁のハッシュを書かない」ことを検査します。
  - `sw.js` の cache は **`trk-v2026.10.31-trk224@<スコープ>`**（アプリ本体が変わったため）。`TZ=Asia/Tokyo npm run check` も **874 pass / 0 fail**、`node tools/check-repo.mjs` 0 failure / 0 warning。CI（`.github/workflows/check.yml`）に **`TZ=Asia/Tokyo` のテスト**を足しました。**実機は未確認**（§4-64 の手順のまま）。

- **🧭 trk223：trk222 レビュー（2026-10-31）への対応**：指摘の12項目を「検討して実装」。詳しくは [`REVIEW-RESPONSE-2026-10-31.md`](REVIEW-RESPONSE-2026-10-31.md)。
  - **① スマホ型のエフェクトのタブ**：`#tvDock`（▶ TV）を隠す条件を「エフェクトのタブでも、ライブラリに出す設定でもないとき」に絞り、`.songCol` は `flex` のまま（`gap:14px` が消えない）。
  - **② 再生バーとカードの重なり**：倍率の基準を 1080 固定から **ステージの設計の高さ（`offsetHeight`）** に変え、カードの上限は `calc(1020px - …)` をやめて `.screen` の内容の高さに。`uiscale` を購読し、`resize` でも測り直します。
  - **③ 手渡し用ZIP**：`tools/pack-standalone.mjs`（新規）が **`git ls-files`（追跡ファイル）** から集め、`vendor-lock.json` 全件と `index.html` の参照を照合してから固めます。`dist/` を除外する事故（2026-10-31 のZIPに MMD の vendor が入らなかった）の再発防止です。
  - **④ キャッシュの持ち主**：名前にスコープの印（`@trk`／`@trk`／`@root`）を付け、activate は自分のものだけ削除。共有の受け口（`js/share-inbox.js`）も同じ印。
  - **⑤ 設定の保存**：`saveUserPrefs()` は保存済みの生の値に重ねる（知らないキーを消さない）。工場出荷の2経路だけ `{fresh:true}`。❓謎設定がオフのときは保存値を使わず、その場の選択だけ。
  - **⑥〜⑫**：`#view`・`#fx` と MMD/VRM の拡大率のずれ、ようこそを閉じたあとの再生バー、先読みの `no-cache` と 3 秒の時間切れ、`verified.json`・`preset.json` の先読み、Pages の公開物から開発用を除外、`display_override` の先頭を `standalone`、テストを数値・規則で見る形（`tests/trk223-review.test.mjs` 25件）。
  - **手渡し用ZIP**：`node tools/pack-standalone.mjs`（`git ls-files`＋`vendor-lock.json` 全100件の照合）で作り、`unzip -t` 破損なし（vendor 101エントリ＝`three-mmd-loader@0.8.4/dist/` の91件を含む）。**ファイル数・サイズ・`sha256` は、このリポジトリの文書には書きません**（ZIPに入る文書なので、固めた瞬間に古くなる＝trk224 の F2）。値は Drive の `README-まず読む-*.txt` にあります。
  - **配布の扱い**：公開URLの配布物は差し替えていません。確認用のZIPを Drive の手渡しフォルダに置き（`trk-standalone-2026-10-31-trk223.zip`・`trk-handover-2026-10-31-trk223.zip`・`README-まず読む-2026-10-31-trk223.txt`）、前回の trk222 のZIPは名前の先頭に「【旧】」を付けています。
  - `sw.js` の cache は **`trk-v2026.10.31-trk224@<スコープ>`**（trk224 で F1 を直したときに上げました）。**実ブラウザ・実機は未確認**（§4-64）。実機の手順は [`REVIEW-REQUEST-TRK223-2026-10-31.md`](REVIEW-REQUEST-TRK223-2026-10-31.md)。

- **🔍 trk222：拡大率・アイコンの大きさ・2択の画面切り替え・エフェクト欄のタブ分け（2026-10-31）**：実際に触っての要望5点。
  - **拡大率**（`settings.uiScale`＝50／75／100／125%、既定100%）：`fitStage()` がステージの設計サイズを `1/拡大率` に縮めて `min(iw/W, ih/H) × 拡大率` で描くので、文字とボタンが同じ比率で大きくなり、**画面からはみ出さない**。ゲーム中は100%（盤面を欠けさせない）、スマホ型は再生バーだけ `zoom` で拡大。
  - **アイコンの大きさは100%で固定**（`fixedIconSize`・既定オン）：アイコンだけ `1/拡大率` に割り戻す（`--trk-icon-zoom`）。
  - **右上の切り替えを2択に**：📱／🖥 は押すたび PC型 ↔ スマホ型。❓謎設定「画面の形は、常に選んだものを使う」（`uiModeLock`・既定オン）をオフにすると、その場だけ切り替えて保存しない（`sessionMode`）。
  - **スマホ型のエフェクト欄をエフェクトのタブへ**（🎛／▶ TV／くわし×2／TRKアンプ／TRKエフェクト／TRK MIDI MIX）。`fxInLibrary`（既定オフ）でライブラリのタブにも出せる。**DOM は動かさず**、`body[data-trk-view]` と `body.trk-fx-in-library` の印＋CSS で見せ分け（`tv-dock.js`・`fx-dock.js` の MutationObserver と取り合わない）。
  - 設定の配線は **`js/ui-prefs.js`（新規）**。保存は `core.settings` のみで**新しい保存キーなし**（`?reset=all` で既定へ）。`sw.js` の cache は **`trk-v2026.10.31-trk222`**、`tests/trk222-ui-zoom.test.mjs`（13件）で **835 pass**。実ブラウザ・実機は未確認（§4-61）。

- **▶📱 trk221：PC でもスマホ型の UX＋下の再生バー（2026-10-31）**：`settings.uiMode`（`auto`／`desktop`／`mobile`）で、PC でもスマホ型・大きいタブレットでも PC型を選べる。下部ナビ・1画面1役割は trk220 のものを使い回す。
  - **下の再生バー**（`js/player-bar.js`＋`css/player-bar.css`）：ジャケット・曲名／歌手・⏮▶⏭・上端のシーク線・経過と長さ・音量・⛶・✕。参考は Clementine／VLC の下部プレイヤー。色はスキンの CSS 変数だけ。
  - **独自の再生状態を持たない**：▶ は曲名バナーの本物のボタン、曲送りは `nextSong`／`prevSong`、シークは `Trk.play.seekTo`、再生画面は `TrkMediaPlayer.open`。ゲーム中・再生画面・書斎・ほかの窓では引っ込み、下部ナビの上に載り 🛟 とトーストの位置も逃がす。
  - `tests/trk221-ui-mode.test.mjs`（11件）・`tests/trk221-player-bar.test.mjs`（17件）。実機は未確認（§4-62）。

- **📲 trk220：iPhone のホーム画面から使う standalone PWA の仕上げ（2026-10-30）**：スマホ用の画面シェル（下部ナビ・1画面1役割・取込の折りたたみ・設定の欄の記憶・縦向きの案内）、iOS の meta と manifest、`js/ios-pwa.js`、`sw.js` の install 事前キャッシュ、CI（`.github/workflows/check.yml`）。詳細は [`PWA.md`](PWA.md)。`tests/trk220-*.test.mjs`（47件）。実機は未確認（§4-63）。

- **📦 1.1.8：trk219 を配る版（2026-10-29）**：**アプリ本体は trk219**（出力デバイスを切り替えても再生を止めない）。1.1.7 の配布ZIPの `trk-files/` を土台に、**コード4ファイル**（`index.html`・`js/audio-keep.js`＝新規・`js/fx.js`・`sw.js`）と**配布版のガイド2本**（`docs/guide/sound.md`・`docs/guide/en.md`）を差し替え、`README-1.1.7.md` を `README-1.1.8.md` に改名して今回の内容を追記、`README.md`・`README-SLIM.md`・`release/README.txt` を 1.1.8 に（`README-SLIM.md` のファイル数も 225 に）。
  - ZIP は **`2026-10-29 14:00`（UTC）** で組み立て＝**227エントリ・3,933,293 bytes**・`unzip -t` 破損なし・全エントリ同時刻・**`sha256 8075ce5bc3a15af65273455b5f29ed9be9657283ecf9b61dedda9d80274be9c2`**。`--check` OK・ローカル配信 200・差分は 1.1.7 に当てると配布物と完全一致。
  - **1.1.0〜1.1.7 のZIPと Drive の `trk-1.1.0`〜`trk-1.1.7` はそのまま**（同じ名前で作り直さない）。

- **🔈 trk219：出力デバイスを切り替えても再生を止めない（2026-10-29）**：実機で「Windows のサウンドで出力先を切り替えると止まる」との指摘への対応。**`js/audio-keep.js`（新規）**が `#video` の `play()`／`pause()` を包んで「アプリが頼んだ停止」を記録し、**頼まれていない `pause`**（出力デバイスの切り替えでブラウザーが止めた場合など）を見つけたら **250ms 後に続きから鳴らし直す**。`readyState >= 3` なのに `currentTime` が 2.6 秒進まない「詰まり」も `play()` のやり直しで解く。**画面が隠れているとき・終端では再開しない**、**60秒に6回まで**、**3回続けて失敗したら30秒休む**。`js/fx.js` に **`TrkFX.context()`／`TrkFX.wake(force)`**（`wakeAudioHard`）を足し、`AudioContext` の `resume()` と、デバイスの切り替え時の**出口（`G.out`）のつなぎ直し**を行う。`mediaDevices` の `devicechange` と `AudioContext` の `statechange` も見る。設定は増やしていない。文言（`docs/guide/sound.md`・`docs/guide/en.md`）に1節ずつ、`sw.js` の cache は **`trk-v2026.10.29-trk219`**、`tests/trk219-audio-output-keep.test.mjs`（17件）で **746 pass**。**実機での確認は未了**（§4-59）。

- **📦 1.1.7：trk218 を配る版（2026-10-29）**：**アプリ本体は trk218**（🐔 trk のリストを曲画面に出さない・👁／🗑／📋）。1.1.6 の配布ZIPの `trk-files/` を土台に、**コード4ファイル**（`css/style.css`・`js/core.js`・`js/library.js`・`sw.js`）を差し替え、`README-1.1.6.md` を `README-1.1.7.md` に改名して今回の内容を追記、`README.md`・`README-SLIM.md`・`release/README.txt` を 1.1.7 に（`release-manifest.json` は `--version` から作られる）。
  - ZIP は **`2026-10-29 13:00`（UTC）** で組み立て＝**226エントリ・3,926,426 bytes**・`unzip -t` 破損なし・全エントリ同時刻・**`sha256 482a27adb35eda2f63abca08c2684e583460b441c0ac7a31658d7e35380c184a`**。`--check` OK・ローカル配信 200・差分は 1.1.6 に `patch -p1 --dry-run` で通る。
  - **1.1.0〜1.1.6 のZIPと Drive の `trk-1.1.0`〜`trk-1.1.6` はそのまま**（同じ名前で作り直さない）。

- **🐔 trk218：trk のリストを初期は曲画面に出さない／🗑・👁・📋（2026-10-29）**：実機でピッカーを触った利用者の「並ぶと圧迫する」という声への対応。**曲画面の「プレイリストに入れる」には trk のリスト（`trk-…`）を初期状態では出さない**（`settings.trkListed`＝出すIDの一覧・初期 `[]`。隠した件数は `plInListsHidden` で 👁 の場所を案内）。⚙ → 🐔 の一覧に **👁／🗑**（`trkListSetShown`・**リストは消さない**・隠れている 👁 は `.plTrkHidden` で淡く・`aria-pressed`）と **📋**（`trkCopyAsUser`＝`pl…` の通常プレイリスト・`cat:""` で自動更新と切る・24文字以内の「（コピー）」・同じ棚・中身とガイドを引き継ぐ・上限200本）を足した。ボタンは **`trk-…` のリストだけ**に出す。**既に編集していた人には起動時に1回だけ** `trkFixedNotice` で固定の旨を伝える（`trkFixedNoticeOnce`・`resetAllPrefs`／設定Import対応・MIGRATIONS に登録）。`plDelete` は `trkListed` からも ID を消す。文言は4言語、`sw.js` の cache は **`trk-v2026.10.29-trk218`**、`tests/trk218-trk-list-visibility.test.mjs`（14件）で **729 pass**。

- **📦 1.1.6：trk217 を配る版（2026-10-29）**：**アプリ本体は trk217**（🐔 trk's playlist のリスト選択）。1.1.5 の配布ZIPの `trk-files/` を土台に、**コード3ファイル**（`index.html`・`sw.js`・`js/library.js`）を差し替え、`README-1.1.5.md` を `README-1.1.6.md` に改名して今回の内容を追記、`README.md`・`README-SLIM.md`・`release/README.txt` を 1.1.6 に。
  - ZIP は **`2026-10-29 12:00`（UTC）** で組み立て＝**226エントリ・3,922,091 bytes**・`unzip -t` 破損なし・**`sha256 7f856d9f4f9d1a507047fcfd223de966e904a711a1f87c2f66aeed87bc47f5f9`**。ダウンロード欄に残っていた「1.1.4の配布物」「`trk-1.1.4.zip`」も 1.1.6 に直した。
  - **1.1.0〜1.1.5 のZIPと Drive の `trk-1.1.0`〜`trk-1.1.5` はそのまま**（同じ名前で作り直さない）。

- **🐔 trk217：trk's playlist を trk-apk の新基準へ（2026-10-29・1.1.6 で配布）**：起動時の一括作成をやめ（`create:false`＝既存の更新と移行だけ）、設定の 🐔 に**リスト選択**（`trkPick*`）を足した。消したリストはピッカーから1本ずつ戻し（♻ は出さない）、表示チェックは表示だけ。棚は `TRK_SHELVES` に集約し、追加したリストに要る棚だけを作る。`tests/trk217-playlist-catalog.test.mjs`（11件）で **715 pass**。精査は [`PLAYLIST-CATALOG-REVIEW.md`](PLAYLIST-CATALOG-REVIEW.md)。

- **📦 1.1.5：trk215・trk216 を配る版（2026-10-29）**：**アプリ本体は trk216**（お気に入りの4フォルダ＋譜面生成の既定を Bタイプへ）。1.1.4 の配布ZIPの `trk-files/` を土台に、**コード11ファイル**＋`README-1.1.5.md`（改名）・`README.md`・`README-SLIM.md`・`docs/guide/files.md` を差し替え、`release/README.txt` の版と README 名も 1.1.5 へ。
  - ZIP は **`2026-10-29 10:00`（UTC）** で組み立て＝**226エントリ・3,916,257 bytes**・`unzip -t` 破損なし・全エントリ同時刻・**`sha256 0b12ae8c35062910aa5c66e2c027c7a85670bd5204e5ee9abc6a2fbd4c8f8599`**。
  - `--check` **OK**（`checkDocLinks` 0件）・落とし直してバイト一致。Drive は **`trk-1.1.5`**（`1j9mIFWIW5m7ZQSwXiy2OaqviT7JiXghw`）に **ZIP＋SHA256SUMS＋今回の diff 2本＋説明**（APK が 1.0.4 ベースで並行開発中のため）。
  - **1.1.0〜1.1.4 のZIPと Drive の `trk-1.1.0`〜`trk-1.1.4` はそのまま**（同じ名前で作り直さない）。

- **🎼 trk216：譜面生成方式の既定を Bタイプ（方式4）にする（2026-10-29・1.1.5 で配布）**：利用者の感触で B のほうが良い、という判断。
  - `settings.chartGen` の既定を **`"4"`** に（`core.js`）。**`settings.chartGenChosen`** を足し、`#chartGen` を選んだら true にして**その選択を尊重**する。印が無い人の保存値（既定が A だったころの `"3"`）は B へ移る。工場出荷は B＋印なし。
  - ラベルとヒント（4言語）を「**B＝標準・既定／A＝従来**」に入れ替え。`js/chart-gen.js`・`js/media.js` の説明も更新。
  - `sw.js` の cache は **`trk-v2026.10.29-trk216`**、`tests/trk216-chartgen-default.test.mjs`（7件）で **704 pass**。

- **⭐ trk215：お気に入りの4フォルダを、どれも使えるようにする（2026-10-29・1.1.5 で配布）**：1.1.4 の実機レビューで「⭐1軍 以外が正常に動かない」と確認された4点を直した。
  - **保存する場所が無かった**：2軍〜元お気に入り・📌ピン・🔒凍結・選んでいたフォルダを `settings.favs` に保存する（`save()` が `snapshot()` を書いて `saveUserPrefs()`）。1軍は今までどおり `tvFav`／`fxFav`／`songFav`。**`tidy()` は1軍の配列を差し替えない**（`rewrite()` で中身だけ入れ替える＝`syncMain` に戻されない）。
  - **凍結は最初からオンにしない**（`locks` の既定を `["frozen"]` → `[]`）。🧊フリーズへ、そのまま入れられる。
  - **⭐タブは、どのフォルダかに1曲でも入っていれば出す**（`libFavTab`）。⭐ を見ているなら0曲でも出す＝**フォルダを選んだだけでタブごと消えない**。チップで4フォルダを行き来でき、0曲のときは `libFavEmpty` で案内する。
  - **凍結の解除は3秒長押し**（🔒 と、凍結中の 🧊 のチップ）。押している間は3秒ぶんのバーが出る。❓謎設定「🧊 フリーズ（凍結）の解除をワンタップにする」（`favQuickUnfreeze`・**既定オフ**）で1タップにもできる。
  - 曲の行の ☆ は**いま開いているフォルダ**へ入れる（📤を見ているときは1軍へ）。行に 📌／🧊 の印、チップに 📌 の数。
  - `sw.js` の cache は **`trk-v2026.10.27-trk215`**、`tests/trk215-favs.test.mjs`（17件）で **697 pass**。

- **📦 1.1.4：trk214 を配る版（2026-10-27）**：**アプリ本体は trk214**（ドラッグ中に外へ出てもずらせる・ピンチのあと残った1本指で動かせる）＋**配布版の文書を現在の形に**（「1.0.4 ポータブルZIP」等の表記・入っていない `README-1.0.x.md` への参照を削除）。1.1.3 の配布ZIPの `trk-files/` を土台に、**アプリのコードは2ファイル**（`js/video-max.js`・`sw.js`）だけ差し替え、ガイド2本に1文ずつ足し、文書9本を直した。**ZIPの形は 1.1.3 と同じ**。
  - ZIP は **`2026-10-27 22:00`（UTC）** で組み立て＝**226エントリ・3,910,309 bytes**・`unzip -t` 破損なし・全エントリ同時刻・`sha256 b8050bc55fa499472079be2ebea3ea190bdd5d1bd408780c4804506a638501b2`。
  - `prepare-release --check` **OK**（`checkDocLinks` **0件**＝1.1.3 の8件を解消）・配信は 200×6・再検証は `21:00` で **200**／`22:00` で **304**。
  - **1.1.0〜1.1.3 のZIPと Drive の `trk-1.1.0`〜`trk-1.1.3` はそのまま**。

- **🔍 trk214：全画面ズームの仕上げと、配布物の文書のリンク切れ検査（2026-10-27・1.1.4 で配布）**：**配布の妨げにならない軽微2点**を直した。(1) ドラッグ中は `stage.setPointerCapture` でポインターを掴み、**映像の外（ウィンドウの外）へ出てもずらしが続く**（押しただけの長押しシークは従来どおり外で止まる）。(2) **ピンチのあとに1本指を離しても、残った指でそのまま動かせる**（`endZoomGesture` が「2本→1本」で `dragState` を作り直す。100% では切り替えない）。
  - 配布版だけの文書に残っていた**古い版の表記とリンク切れ**（「1.0.4 ポータブルZIP」・`README-1.0.4.md`／`README-1.0.8.md`／`README-1.1.1.md` への参照）を機械で見つけられるように `tools/prepare-release.mjs` に **`checkDocLinks()`** を足し、`--check` と組み立ての両方で走らせた。1.1.3 のZIPでは **8件**（§2・§9）。
  - `sw.js` の cache は **`trk-v2026.10.27-trk214`**。`npm run check` は **680 pass**（+7：`tests/trk212-video-zoom.test.mjs` の trk214 4件・`tests/release-layout.test.mjs` の3件）。**1.1.3 のZIPは trk213 のまま**（配り直さない。次の 1.1.4 が trk214）。

- **📦 1.1.3：trk213 を配る版（2026-10-27）**：**アプリ本体は trk213**（trk212＝全画面のズーム、trk213＝開始位置ボタンの初期オフ）。1.1.2 の配布ZIPの `trk-files/` を土台に、変わった **9ファイル**（`index.html`・`css/style.css`・`js/core.js`・`js/i18n.js`・`js/library.js`・`js/main.js`・`js/spectrum.js`・`js/video-max.js`・`sw.js`）だけを差し替え、配布版ガイドの `docs/guide/start.md`・`docs/guide/en.md` には trk212・trk213 の段落だけを足した。`README-1.1.2.md` → **`README-1.1.3.md`**（`README.md` も同内容）・`README-SLIM.md`・`release/README.txt` の版を 1.1.3 にそろえた。**ZIPの形は 1.1.2 と同じ**（`index.html`＋`README.txt`＋`trk-files/`）。
  - ZIP は **`2026-10-27 21:00`（UTC）** で組み立て（1.1.2 の `20:00` より新しい）＝**226エントリ・3,908,257 bytes**・`unzip -t` 破損なし・全エントリ同時刻・`sha256 7f4c04a964d681ad450eaf90749e4fb624e465fd7e84bbbcb2da50037f1df3f5`。
  - `prepare-release --check` **OK**・ローカル配信で `/`・`trk-files/index.html`・`js/spectrum.js`・`sw.js`・`release-manifest.json` が 200・再検証は `20:00` で **200**／`21:00` で **304**。
  - **1.1.0・1.1.1・1.1.2 のZIPと Drive の `trk-1.1.0`／`trk-1.1.1`／`trk-1.1.2` はそのまま**（同じ名前で作り直さない）。1.1.3 は別ZIP・別フォルダー（`trk-1.1.3`）。

- **⏱ trk213：「ここをプレビュー開始位置にする」を初期は出さない（2026-10-27・1.1.3 で配布）**：使わない人が誤って触り、曲ごとのプレビュー開始位置が変わるリスクを減らす。
  - 設定 `core.settings.previewStartShow`（**初期オフ**）を追加。`resetVideoPrefs()` で `false` に戻す。
  - 📊 スペクトラムの設定（⚙ 設定の「📊 スペクトラム（音の見える化）」とラックの「くわしい設定」）に **「⏱ 「ここをプレビュー開始位置にする」を表示」** のチェックを追加（`specPreviewSet`・説明つき・4言語）。
  - `js/library.js` の `previewSetShown()`／`syncPreviewSetBtn()` が1か所で決め、`renderBanner()`・`updateSpBuilder()` とチェックの変更が通る。**オフにしたら開いている開始位置のバーも閉じる**。
  - 曲ごとの `previewStart` は消さない。「⏮ 常に最初から再生する」は 🎵 サウンドとメディアプレーヤーから今までどおり。
  - `sw.js` の cache は **`trk-v2026.10.27-trk213`**、`tests/trk213-preview-set-toggle.test.mjs`（6件）で **673 pass**。

- **🖥 trk212：全画面の動画をホイールで拡大・縮小（2026-10-27・1.1.3 で配布）**：「全画面中の拡大・縮小が意図どおりに動かない」との指摘を受け、**全画面の中だけ**に効くズームを作り直した。
  - **ホイール上＝拡大／下＝縮小**、**ポインターの位置を中心**、**1回 2%／5%（既定）／10%**（⚙ 設定 → 🎨 見た目）。**100%＝従来の全体表示**で、上限は 500%。
  - **拡大中はドラッグでつまんで移動**（6px から）。**100% では効かせない**（左右の長押しシークと衝突させない）。**2本指のピンチ**も同じ。押すと 100% に戻る **🔍 {n}%** ボタンを上部に足した。
  - 純関数（`zoomStepPercent`／`containSize`／`panLimit`・`clampPan`／`accumulateWheel`／`zoomAround`／`zoomFrame`）と `paint()` の `drawImage` 矩形、FI の `setTransform` を同じ矩形にそろえた。**パック画像は対象外**。
  - 全画面を開くたび・曲が替わるたびに 100%。`panX`／`panY` は画面に対する割合で保持。文言は4言語、`sw.js` の cache は **`trk-v2026.10.27-trk212`**、`tests/trk212-video-zoom.test.mjs`（11件）で **667 pass**。

- **📦 1.1.2：trk211 を配る版（2026-10-27）**：**アプリ本体は trk211**（1.1.1 のレビューで見つかった 🔓 の文面＝下の項目）。1.1.1 の配布ZIPの `trk-files/` を土台に、変わった **2ファイル**（`js/library.js`・`sw.js`）だけを差し替え、`README-1.1.1.md` → **`README-1.1.2.md`**（`README.md` も同内容）・`README-SLIM.md`・`release/README.txt` の版を 1.1.2 にそろえた。**ZIPの形は 1.1.1 と同じ**（`index.html`＋`README.txt`＋`trk-files/`）。
  - ZIP は **`2026-10-27 20:00`（UTC）** で組み立て（1.1.1 の `19:00` より新しい）＝**226エントリ・3,899,166 bytes**・`unzip -t` 破損なし・全エントリ同時刻・`sha256 837086d22d73f6fdea0952dc4293d27871aa3acfb33bd0fa79c5e4781906556c`。
  - `prepare-release --check` **OK**・ローカル配信で `/` 200・再検証は `19:00` で **200**／`20:00` で **304**。
  - **1.1.0・1.1.1 のZIPと Drive の `trk-1.1.0`／`trk-1.1.1` はそのまま**（同じ名前で作り直さない）。1.1.2 は別ZIP・別フォルダー（`trk-1.1.2`）で配る。

- **🔍 trk211：1.1.1 レビューの軽微（🔓 の文面・2026-10-27）**：レビューは「直さなくても配布には支障なし」としたが、🔓 の文面が実際に聞くフォルダーと食い違うのは案内として不親切なので直した。
  - **原因**：`folderAutoKickShared` の拒否の枝が、`sharedPendingName` を更新せずに `showReconnect()`／`syncShareUI()` を呼んでいた（🔓 には前にセットした名前が残る）。
  - **直し方**：`sharedPendingNameFrom(list)` を追加し、🔓 に出す名前を**次に聞く1本**（`prompt` の先頭・全部拒否なら先頭）に決め直す。`readSharedFolders`・`restoreSharedFolders`・`folderAutoKickShared`（拒否の後と読んだ後）・🔓 ボタン（拒否の後と成功後）の経路を通した。
  - `sw.js` の cache を **`trk-v2026.10.27-trk211`** に。`tests/trk211-review.test.mjs`（6件）を追加し **656 pass**。trk208 のサンプルに新しい関数を足し、trk210 の cache 検査は「trk210 以降」に緩めた（版が進むたびに直さないため）。

## §7 の続き 2（trk205〜trk288・📦 1.1.0〜1.1.6。trk357 の棚卸しで `docs/HANDOFF.md` §7 から移した）

> `docs/HANDOFF.md` の §7 は「直近の版」だけを持つ約束です（1900 行未満）。ここは trk357（2026-12-01）で
> 移した分です。**trk288 以前**の記録が、当時のままの文面で残っています（版番号の順は当時のまま）。

## §9 の続き（1.0.8〜1.1.8 の配布ZIP・上流 trk の決まり。trk357 で `docs/HANDOFF.md` §9 から移した）

> trk はいま `main` が安定版で、配る用の ZIP はありません（`docs/HANDOFF.md` §0.2）。
> ここは **trk219 までの上流 trk が配っていた ZIP** の決まりごと（版を上げるときに直す場所・配布版だけの文書）です。

> **このリポジトリ（trk）では配布ZIPを作りません。** 配り方は GitHub Pages です（[`PWA.md`](PWA.md) §11・[`ORIGIN.md`](ORIGIN.md)）。以下の §9 は上流 `trk` の 1.1.x のZIPの話で、`npm run release` を使うときだけ関係します。

**決めたこと（2026-10-26／1.0.8〜1.1.8）**：ZIPを開いたときに **`index.html`・`README.txt`・`trk-files/` の3つだけ**が見える形にする（1.0.6 のころの試作 `trk-1.0.6-layout-proto.zip` と同じ見た目。利用者からの指定）。**OS別のZIPは作らない**——Windows・macOS・Linux は同じアプリ本体で動くので、1本で足りる（1.0.7 までの win/linux・mac の2本は廃止）。

```
trk-1.1.8.zip
└ trk-1.1.8/
   ├ index.html   … 入口（meta refresh＋<a>＋location.replace で trk-files/index.html へ）
   ├ README.txt   … かんたん起動・index.html だけでできること・ローカルサーバーの使い方・注意・権利
   └ trk-files/   … アプリ本体（リポジトリのルートと同じ中身。README-1.1.8.md・LICENSE・docs/ を含む）
```

- **配布ZIPに入れないもの**：`.github/`・`tests/`・`tools/*.mjs`・開発用の `docs/HANDOFF.md`／`HANDOFF-ARCHIVE.md`／`MIGRATIONS.md` など（1.0.7 と同じ切り分け。アプリ本体の `docs/guide/`・`SECURITY.md`・`QUALITY-CHECKS.md` などは入る）。
- **リポジトリの形は変えない**：GitHub Pages も開発も今までどおりルート直下の `index.html`。`trk-files/` に移すと相対URLが全部そのまま解決される（`sw.js` の `scope:"./"`・`manifest.webmanifest`・`assets/vendor` の importmap はすべて相対）。
- **`file://` で開いたとき**：入口が `location.replace` で `trk-files/index.html` へ進む（Service Worker は `file:` では触らない）。`index.html` をダブルクリックするだけでゲーム・譜面・プレーヤー・書斎・保存が動く。**📂 のフォルダー共有は `file://` でも動く**（`showDirectoryPicker` は安全なコンテキストを要求しない）が、許可の記憶はブラウザー次第。
- **`http://127.0.0.1:8000/` で開いたとき**：入口がルート直下に残った **1.0.7 以前の worker だけ**を `unregister()` してから進む（`trk-files/sw.js` は残す）。アプリの worker のスコープは `/trk-files/` になる。
- **保存データは「開き方」ごとに別**（`file://` と `http://127.0.0.1:8000/` は別のオリジン）。これは 1.0.6 試作の README.txt と同じ注意書きを残している。
- **`00_START_HERE.html` と `01_README_WIN_LINUX.txt`／`01_README_MAC.txt` は廃止**。起動案内は `README.txt` に集約（`--check` がアプリ側に残っていると fail にする。`README-1.1.4.md` などアプリ自身の README は残す）。
- **`release-manifest.json`**（`trk-files/` の中）に `version`・`archive:"trk-1.1.8.zip"`・`layout:"wrapper"`・`wrapper{launcher:"index.html", readme:"README.txt", app:"trk-files", platforms:["win","linux","mac"]}`・`service_worker_cache`（`sw.js` の `CACHE` を書き写す）・`built_at` を記録。`platform` は持たない。**このファイルは `--version` から作る（手で書かない）**。

**版を上げるときに直す場所（1.1.8 で実施した順）**

1. `release/README.txt` — 1行目の版と、末尾の `README-1.x.y.md` の参照（`tests/release-layout.test.mjs` が「版が書いてあること」「アプリ内READMEの名前」を見る）。
2. 配布アプリの `README-1.x.y.md` — 前の版から改名し、先頭に「今回」の更新点を足して、前回の見出しを「前回」へ。`README.md` も同じ内容にする。`README-SLIM.md` の版・cache・archive 名・ファイル数も直す。
3. `sw.js` の `CACHE` — `trk-v<日付>-trk<番号>`（**1.1.8 は trk219 の `trk-v2026.10.29-trk219`**、1.1.7 は trk218 の `trk-v2026.10.29-trk218`、1.1.5 は trk216 の `trk-v2026.10.29-trk216`、1.1.4 は trk214 の `trk-v2026.10.27-trk214`、1.1.3 は trk213 の `trk-v2026.10.27-trk213`。アプリ本体が変わらない版では上げない＝1.1.0 は trk208、1.1.1 は trk210 のまま）。`release-manifest.json` は `--version` から作られる。
4. 本書 — ヘッダ・§2（版の説明）・§4（新しい版の #）・§5（cache 名）・§6・§7・§9。
5. **配布版だけの文書** — 下の「配布版だけの文書（毎版そろえる）」を読む。`--check` がリンク切れ（`README-1.x.y.md` の名前違い）を止める。

**配布版だけの文書（毎版そろえる・1.1.4 で全部直した／1.1.5 は「版と README 名」だけ）**

配布ZIPの `trk-files/` には、リポジトリと同じ名前でも**中身が配布向けに書き換えられた文書**がある（GitHub の URL や開発用の `docs/HANDOFF.md` を出さないため）。前の版の `trk-files/` を土台に差分だけを載せ替える作り方なので、ここは**放っておくと古い版のまま残る**（1.1.3 のレビューで指摘。1.1.1 にもあった）。

- `docs/guide/files.md` — 1行目の見出し（`📁 ファイル構成（1.0.4 ポータブルZIP）`）・`README 1.0.4` のリンク・`README-1.0.4.md` の行。**さらに 1.0.7 までの `00_START_HERE.html` / `01_README_*.txt` の行が残っている**（1.0.8 で廃止。ルートの `README.txt` に集約）。
- `docs/guide/appearance.md`（5行目 `1.0.4ポータブルZIPはslim版で`）・`docs/guide/en.md`（3行目と454行目の `1.0.4`）・`docs/guide/mods.md`（17行目）・`docs/guide/start.md`（11行目）
- `CONTRIBUTING.md`（26行目の `[README 1.0.4](README-1.0.4.md)`）・`docs/SECURITY.md`（20行目の `1.0.4デスクトップ版`）
- `README-1.x.y.md` と `README.md`（35行目の `trk-files/README-1.0.8.md`・64行目の `trk-files/README-1.1.1.md`）・`privacy.html`（111行目の `The 1.0.4 portable ZIP`）・`NOTICE.md`（138・140行目の `The 1.0.3 slim desktop ZIP`）
- **直し方**：版の名前は**書かない**（`README.md` のように、版が変わらない名前へ）。「1.0.4 ポータブルZIP」のような**版入りの言い方もやめて**「このZIP」「配布ZIP」にする。リンクは `[README](../../README.md)` のように**入っているファイル**を指す。
- **確かめ方**：`node tools/prepare-release.mjs --check=<組み上がったフォルダー>`。`checkDocLinks()` が、実在しない相対リンクと、入っていない `README-x.y.z.md` の名前を列挙する（1.1.3 のZIPでは8件 → **1.1.4 で全部直して0件**）。
- **1.1.4 で直したもの**：`files.md`（見出し・リンク・`README-1.1.4.md` の行に整理、廃止した `00_START_HERE.html`／`01_README_*.txt` の行を削除）・`appearance.md`（5行目と48行目）・`en.md`（3・34・215・399・454・551行目）・`mods.md`・`start.md`（11行目）・`CONTRIBUTING.md`・`SECURITY.md`・`privacy.html`・`NOTICE.md`（138・140行目）・`README-1.1.4.md`／`README.md`（35・64行目）。**版の名前は書かず**、「このZIP」「このポータブルZIP」と言い、リンクは `README.md`・`../../README.md` のように**入っているファイル**へ向けた。

**作り方**

```sh
# 1. アプリ本体を用意する（直前の配布ZIPの trk-files/ を土台にする。ほかの差分を混ぜない）
#    例：/home/user/work/rel114/app114 に 1.1.3 のZIPの trk-files/ を展開し、
#        変えたファイル（1.1.4 なら2ファイル＝js/video-max.js・sw.js）・README-1.1.4.md・
#        配布版ガイドの該当行だけを載せ替える
# 2. かんたん起動の README はリポジトリの release/README.txt（版と README-1.x.y.md の名前を直す）
# 3. 組み立て＋検査＋ZIP（出力は dist/ で Git 管理外）
#    --date は前の版の built_at より新しくする（--newer-than で機械的に確かめる）
npm run release -- --app=/home/user/work/rel114/app114 --version=1.1.4 \
  --out=/home/user/work/rel114/dist --zip \
  --date=2026-10-27T22:00:00Z --newer-than=2026-10-27T21:00:00Z
# 4. 形だけを検査（手で組み上げたときも同じ検査）
node tools/prepare-release.mjs --check=/home/user/work/rel114/dist/trk-1.1.4
# 5. 破損・ハッシュ（Drive の SHA256SUMS 用）
unzip -t /home/user/work/rel114/dist/trk-1.1.4.zip && sha256sum /home/user/work/rel114/dist/trk-1.1.4.zip
```

- 組み立ては **`js/zip-io.js` の `zipWrite` をそのまま使う**（新しいZIP実装を増やさない）。全エントリ同じ mtime（`--date`）で、並びは名前順＝決定的。
- **🕒 時刻は前の版より新しくする（必須・trk205）**：`--date` を省くと**組み立てた時刻（分まで）**になる。同じ時刻のZIPを配ると、同じポートの `python -m http.server` が `If-Modified-Since` に **304** を返し、ブラウザーは HTTP キャッシュにある**前の版の `index.html`（入口ではなく旧アプリ）**を使い続ける（`/js/…` が無いので一覧が空の壊れた画面になり、入口の Service Worker 解除も走らない。`file://` と別ポートは影響なし）。1.0.7 と 1.0.8 がどちらも `2026-10-27 12:00` で組まれていたため実際に起きた（2026-10-27 レビュー・必須）。`--newer-than=<前の版の built_at>` を渡すと、それ以前の時刻では組み立てを止める。`release-manifest.json` の **`built_at`** が次の版の基準になる。
- `.gitignore` に `dist/` を入れてある（ZIPは Git に入れない）。
- **1.1.8 の実績**：**227エントリ・3,933,293 bytes**・`unzip -t` 破損なし・全エントリ **`2026-10-29 14:00`（UTC）**（1.1.7 の `13:00` より新しい）・`--check` OK・`sha256 8075ce5bc3a15af65273455b5f29ed9be9657283ecf9b61dedda9d80274be9c2`。**コード4ファイル**（`index.html`・`js/audio-keep.js`＝新規・`js/fx.js`・`sw.js`）＋配布版の文書6本（`README-1.1.7.md`→`README-1.1.8.md`・`README.md`・`README-SLIM.md`・`docs/guide/{sound,en}.md`・`README.txt`）。
- **1.1.7 の実績**：**226エントリ・3,926,426 bytes**・`unzip -t` 破損なし・全エントリ **`2026-10-29 13:00`（UTC）**（1.1.6 の `12:00` より新しい）・`--check` OK・`sha256 482a27adb35eda2f63abca08c2684e583460b441c0ac7a31658d7e35380c184a`。**コード4ファイル**（`css/style.css`・`js/core.js`・`js/library.js`・`sw.js`）＋配布版の文書4本（`README-1.1.6.md`→`README-1.1.7.md`・`README.md`・`README-SLIM.md`・`README.txt`）。
- **1.1.6 の実績**：**226エントリ・3,922,091 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-29 12:00`（UTC）**（1.1.5 の `10:00` より新しい）・`--check` OK（`checkDocLinks` 0件）・`sha256 7f856d9f4f9d1a507047fcfd223de966e904a711a1f87c2f66aeed87bc47f5f9`。**コード3ファイル**（`index.html`・`sw.js`・`js/library.js`）＋配布版の文書3本（`README-1.1.5.md`→`README-1.1.6.md`・`README.md`・`README-SLIM.md`）。
- **1.1.5 の実績**：**226エントリ・3,916,257 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-29 10:00`（UTC）**（1.1.4 の `2026-10-27 22:00` より新しい）。`sha256 0b12ae8c35062910aa5c66e2c027c7a85670bd5204e5ee9abc6a2fbd4c8f8599`。1.1.4 のZIPの `trk-files/` を土台に、**コード11ファイル**（trk215＋trk216）＋`README-1.1.5.md`（改名）・`README.md`・`README-SLIM.md`・`docs/guide/files.md`。`checkDocLinks()` は **0件**。
- **1.1.4 の実績**：**226エントリ・3,910,309 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-27 22:00`（UTC）**（1.1.3 の `21:00` より新しい）。`sha256 b8050bc55fa499472079be2ebea3ea190bdd5d1bd408780c4804506a638501b2`。1.1.3 のZIPの `trk-files/` を土台に、**コード2ファイル**（`js/video-max.js`・`sw.js`）＋ガイド2本の1文＋**配布版の文書9本**＋README を差し替え。`checkDocLinks()` は **0件**。
- **1.1.3 の実績**：**226エントリ・3,908,257 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-27 21:00`（UTC）**（1.1.2 の `20:00` より新しい）。`sha256 7f4c04a964d681ad450eaf90749e4fb624e465fd7e84bbbcb2da50037f1df3f5`。1.1.2 のZIPの `trk-files/` を土台に9ファイル＋ガイドの段落＋README を差し替え。
- **1.1.2 の実績**：**226エントリ・3,899,166 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-27 20:00`（UTC）**（1.1.1 の `19:00` より新しい）。`sha256 837086d22d73f6fdea0952dc4293d27871aa3acfb33bd0fa79c5e4781906556c`（完全な値は Drive の `SHA256SUMS-1.1.2.txt` を正とする）。素材＝`/home/user/work/rel112/app`（**1.1.1 のZIPの `trk-files/` を土台**に、trk211 の2ファイルと `README-1.1.2.md`・`README.md`・`README-SLIM.md` だけを載せ替え＝ほかの差分は混ぜていない）。
- **1.1.1 の実績**：**226エントリ・3,898,214 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-27 19:00`（UTC）**（1.1.0 の `18:00` より新しい）。`sha256 1a6f8a800886aa1da9436c8d046e3ed390a3e0a5018c12d57f17f71a0514ef43`（完全な値は Drive の `SHA256SUMS-1.1.1.txt` を正とする）。素材＝`/home/user/work/rel111/app`（**1.1.0 のZIPの `trk-files/` を土台**に、trk210 の4ファイルと `README-1.1.1.md`・`README.md`・`README-SLIM.md` だけを載せ替え＝ほかの差分は混ぜていない）。
- **1.1.0 の実績**：**226ファイル・3,895,300 bytes・`unzip -t` 破損なし**・全エントリ **`2026-10-27 18:00`（UTC）**（1.0.9 の `15:00` より新しい）。`sha256 0bf813eec5137ad14cea6dd36f4f807ad84b8d447e96206c4dd8356b12693eec`（完全な値は Drive の `SHA256SUMS-1.1.0.txt` を正とする）。素材＝`/home/user/work/build110/app`（1.0.9 のZIPの `trk-files/` に trk208 の9ファイル＋README＋配布版ガイドの追記）と `release/README.txt`。
- **Drive（古い版）**：`trk-1.0.8`（`1vSUJ_acZ3QR7ekIVOTG13KvqmHS8DtvD`）／`trk-1.0.9`（`1sOqj7fcMPNlCcSV77YCklSCEkt7jqmaM`）、親は `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu`。**中身を直したら同じ名前で差し替え、SHA256SUMS も取り直す**（1.0.7 の原本は `old-1.0.7-original`、1.0.8 の同時刻版は `old-1.0.8-same-mtime（配らないでください）` へ退避）。
- **Drive（1.0.9）**：`trk-1.0.9.zip`（`1nE51uWzl6W53nWlTH1U5jEvDnHP9y-eo`・3,878,131 bytes・`sha256 39153c95…83fb6`・`built_at 2026-10-27T15:00:00Z`）と `SHA256SUMS-1.0.9.txt`（`1-Y65YPg1-WMu1EGCRqYxHhCQlUkkfYeZ`）。落とし直してバイト一致・`sha256sum -c` OK・`unzip -t` 破損なしを確認済み。
- **Drive（1.1.0）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.0` フォルダー**（`1w4gOka3GSKmBJMpbcNWz2ET6CbQAtRK4`）を作り、**`trk-1.1.0.zip`（`1pilYb6W84XlePkmECBERpD4coZIGEV_K`・3,895,300 bytes・`sha256 0bf813eec5137ad14cea6dd36f4f807ad84b8d447e96206c4dd8356b12693eec`・`built_at 2026-10-27T18:00:00Z`）** と **`SHA256SUMS-1.1.0.txt`（`1XB-yCD4TlLEv2Rroa7bqYUMKlaa0cvF5`・80 bytes・新しいハッシュ1行）** を置いた。**落とし直してローカルとバイト一致（ZIP・SHA256SUMS とも）・`sha256sum -c` OK・`unzip -t` 破損なし（226エントリ）**を確認済み。
- **Drive（1.1.1）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.1` フォルダー**（`17XhNIUAqrQK33Mi-8X6ByeztpNFm-HQO`）を作り、**`trk-1.1.1.zip`（`17pDUAR7xp4pxW6RZTWSV6Up0ZCs6XTD6`・3,898,214 bytes・`sha256 1a6f8a800886aa1da9436c8d046e3ed390a3e0a5018c12d57f17f71a0514ef43`・`built_at 2026-10-27T19:00:00Z`）** と **`SHA256SUMS-1.1.1.txt`（`1U6EbFCrOpTC4x4SVmF9a5iYvweJFH13o`）** を置いた。Drive 側の `sha256Checksum` が手元の値と一致することを確認済み（再ダウンロードはしていない）。**1.1.0 のフォルダーとZIPはそのまま**（同じ名前で差し替えない）。
- **Drive（1.1.2）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.2` フォルダー**（`1JTdv1S0tMb7dlxV93E-ywgUjmcTLy1-x`）を作り、**`trk-1.1.2.zip`（`1KuN9vGcQq40dU5mTKnm3K0cCc4RD-X6w`・3,899,166 bytes・`sha256 837086d22d73f6fdea0952dc4293d27871aa3acfb33bd0fa79c5e4781906556c`・`built_at 2026-10-27T20:00:00Z`）** と **`SHA256SUMS-1.1.2.txt`（`14TmPwEblMf4QUkm5VWrWm0Vz5nfFZKz_`）** を置いた。Drive 側の `sha256Checksum` が手元の値と一致することを確認済み。**1.1.0・1.1.1 のフォルダーとZIPはそのまま**。- **Drive（1.1.2）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.2` フォルダー**（`1JTdv1S0tMb7dlxV93E-ywgUjmcTLy1-x`）を作り、**`trk-1.1.2.zip`（`1KuN9vGcQq40dU5mTKnm3K0cCc4RD-X6w`・3,899,166 bytes・`sha256 837086d22d73f6fdea0952dc4293d27871aa3acfb33bd0fa79c5e4781906556c`・`built_at 2026-10-27T20:00:00Z`）** と **`SHA256SUMS-1.1.2.txt`（`14TmPwEblMf4QUkm5VWrWm0Vz5nfFZKz_`）** を置いた。Drive 側の `sha256Checksum` が手元の値と一致することを確認済み。**1.1.0・1.1.1 のフォルダーとZIPはそのまま**。
- **Drive（1.1.3）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.3` フォルダー**（`1RDDIa7yJcwGx_rbslCqUF33MgE_mdi1K`）を作り、**`trk-1.1.3.zip`（`1Bi9FPArUNopM_UDKDVqPDTr0D-mbGN4Q`・3,908,257 bytes・`sha256 7f4c04a964d681ad450eaf90749e4fb624e465fd7e84bbbcb2da50037f1df3f5`・`built_at 2026-10-27T21:00:00Z`）** と **`SHA256SUMS-1.1.3.txt`（`1GN1LHx1I1orY2YIJDvCqgOM2ADqU1DMr`）** を置いた。Drive 側の `sha256Checksum` が手元の値と一致することを確認済み。**1.1.0〜1.1.2 のフォルダーとZIPはそのまま**。- **Drive（1.1.3）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.3` フォルダー**（`1RDDIa7yJcwGx_rbslCqUF33MgE_mdi1K`）を作り、**`trk-1.1.3.zip`（`1Bi9FPArUNopM_UDKDVqPDTr0D-mbGN4Q`・3,908,257 bytes・`sha256 7f4c04a964d681ad450eaf90749e4fb624e465fd7e84bbbcb2da50037f1df3f5`・`built_at 2026-10-27T21:00:00Z`）** と **`SHA256SUMS-1.1.3.txt`（`1GN1LHx1I1orY2YIJDvCqgOM2ADqU1DMr`）** を置いた。Drive 側の `sha256Checksum` が手元の値と一致することを確認済み。**1.1.0〜1.1.2 のフォルダーとZIPはそのまま**。
- **Drive（1.1.8）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.8` フォルダー**（`1z8rwhgcVJerFRYBCmKEjt49IEsC1AGM2`）を作り、**`trk-1.1.8.zip`**（`1oUv_0uArl9DXmDsOBNZv1jhIcgCefwye`・3,933,293 bytes）・`SHA256SUMS-1.1.8.txt`（`1lfl06hPxPSNeR2mpXRF3egKF538op2fr`）・`trk-1.1.8-code.diff`（`15qqpJAdTA52saDI02vkuCsH9RUYNvInI`）・`trk-1.1.8-docs.diff`（`1wmo_k5wBXomKst620fwreQ3psmPYJ_ss`）・`README-1.1.8-drive.txt`（`1qkhAjrWgUBWM0nsYIsmiuB3o7pyDUWSG`）を置いた（diff も `content_mime_type` は `text/plain`）。**落とし直して `cmp` バイト一致**（sha256 `8075ce5b…be9c2`）。**1.1.0〜1.1.7 のフォルダーはそのまま**。
- **Drive（1.1.7）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.7` フォルダー**（`1dRkTvLFzV_q3eqaFY5UD6bbze8IkErjW`）を作り、**`trk-1.1.7.zip`**（`17qaO2nzy7MsAJDckrcnQxz14V4R2Rp-Z`・3,926,426 bytes）・`SHA256SUMS-1.1.7.txt`（`1Uw7k85QcGw9Qei39r218E2QIEQrFvM3o`）・`trk-1.1.7-code.diff`（`1NoBPHCswTgiPXKbtfg-R-rvdNulfiZAi`）・`trk-1.1.7-docs.diff`（`1CLb45OO0332kFgLvaTyIWRG6LLm8jcD1`）・`README-1.1.7-drive.txt`（`1rLfRDFNBNrshalgwPSbp3iw2VRsMADNy`）を置いた（diff も `content_mime_type` は `text/plain`）。**落とし直して `cmp` バイト一致**（sha256 `482a27ad…c184a`）。**1.1.0〜1.1.6 のフォルダーはそのまま**。
- **Drive（1.1.6）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.6` フォルダー**（`1S01wbrKXkGBqGPgQ7wx9PvQaHXugAada`）を作り、**`trk-1.1.6.zip`**（`1zNF57JiNddl1m0XCXEk-Di84iBJ-7msx`・3,922,091 bytes）・`SHA256SUMS-1.1.6.txt`（`1UprImq17P-BlSaRnAmWDtzasiXpK-BWI`）・`trk217-playlist-picker-code.diff`（`1_pu8OZik4YeIkY51ySx0thU7J5DERoMW`）・`trk-1.1.5-to-1.1.6-docs.diff`（`1pzNPPhEs3ID-Pge25LOWagBa9hqGmxDG`）・`README-1.1.6-drive.txt`（`13B89sRGYx9WGDxl5lq0KoQZ_h6ydnXXM`）を置いた（`content_mime_type` は diff も `text/plain` で上げる）。**1.1.0〜1.1.5 のフォルダーはそのまま**。
- **Drive（1.1.5）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.5` フォルダー**（`1j9mIFWIW5m7ZQSwXiy2OaqviT7JiXghw`）を作り、**`trk-1.1.5.zip`（`1TQMGHBdI0xMX2m9S1DfBLtYZX07EAiIG`・3,916,257 bytes・`sha256 0b12ae8c35062910aa5c66e2c027c7a85670bd5204e5ee9abc6a2fbd4c8f8599`・`built_at 2026-10-29T10:00:00Z`）**・**`SHA256SUMS-1.1.5.txt`（`1606Js3p3VzMsIp_WyeL3DAoBdHIFnnFd`）**・**`trk216-chartgen-default.diff`（`1iFMhE9l4oVWLfPV_u2yGQp40sekNVAVC`）**・**`trk-1.1.4-to-1.1.5-code.diff`（`19VcEV5YfCwDf2m_b4xF57aSCa0TfsIi0`）**・**`README-1.1.5-drive.txt`（`1I-9m7tKHZk-PXVl_P_K88Dlx06K32ZlRy`）** を置いた。落とし直してバイト一致・`sha256sum -c` OK。**diff を同梱した理由**：`trk-apk`（`TonbokiriRaikiriMuramasa-Taikoubou/trk-apk`）が 1.0.4 をベースに並行開発中で、今回の変更を手で当てるため（利用者の指定）。
- **Drive（1.1.4）**：親 `10fUiT4Q1POdmpoZOF_2ecFCZFXeOeMIu` の下に **`trk-1.1.4` フォルダー**（`1GEciYn0igWmXUgXYJxnfO6lSaifIHQxe`）を作り、**`trk-1.1.4.zip`（`1Y46GP06hFj7go2NYxO895Z6kHoTX6IN7`・3,910,309 bytes・`sha256 b8050bc55fa499472079be2ebea3ea190bdd5d1bd408780c4804506a638501b2`・`built_at 2026-10-27T22:00:00Z`）** と **`SHA256SUMS-1.1.4.txt`（`1NfDZTvB4-d1wZ058UOgzgLsMGHSagId-`）** を置いた。Drive 側の `sha256Checksum` が手元の値と一致することを確認済み。**1.1.0〜1.1.3 のフォルダーとZIPはそのまま**。

## §7 の続き 3（trk255〜trk260・2026-11-02〜12-01。trk360 の棚卸しで `docs/HANDOFF.md` §7 から移した）

> 移した記録は**当時のまま**（テスト件数・ブラウザの確認・版の名も、その版の時点のもの）。いまの数字は `docs/HANDOFF.md` §1.5 を見ます。

- **🚑 trk260：開いた直後が「枠だけ・文字なし・ボタンが効かない」を修正（2026-11-02）**：記録＝[`FIX-TRK260-BOOT-2026-11-02.md`](FIX-TRK260-BOOT-2026-11-02.md)。
  - **原因**：`js/core.js` の先頭で `fitStage()` を呼んでいた。その中で使う `const LIB_LIST_MIN` は同じファイルの 1800 行台にあり、**TDZ の `ReferenceError`** で core.js の残り（`settings`・`applyLanguage`・画面の配線・`window.Trk.core`）が丸ごと止まっていた。後続も `Trk.core` 不在で次々に落ち、**CSS だけ効いた殻**が残った。trk245〜trk259 の配布物が該当。
  - **直し方**：最初の `fitStage()` を**ファイルの最後**へ移した（中身・`--trk-lib-h` の値は不変）。
  - **見張り**：`tests/trk260-boot.test.mjs`（5 件）。読み込み時の呼び出しが後ろの `const` を触っていないかを `js/**` 全体で走査し、`core.js` の `fitStage();` の位置も固定。壊し試験で 3 件 FAIL を確認。
  - **確かめ方**：jsdom に index.html を文書順で読ませ、直す前は例外 34 件・文字が空・曲リスト 0・ようこそ非表示、直した後は例外 0 件・`言語 / Language`・曲リスト 1 件・ようこそ表示。
  - `npm run check` **1355 pass / 0 fail**。cache は **`trk-v2026.11.02-trk260`**。

- **🗓 trk259：レビュー（`trk-Nexus-review-trk258-2026-11-02`）の推奨 3 点を手当て（2026-11-02）**：必須は無し。設計メモ＝[`POLISH-TRK259-2026-11-02.md`](POLISH-TRK259-2026-11-02.md)。
  - **R3 目録の版を端末の日付に**：`updatedAt`（UTC）を `slice(0,10)` していたので、日本では**朝 9 時前の更新が前日**に出た。`catalogDay()` を通して端末の `getFullYear/getMonth/getDate` で出す（日付だけの目録・読めない値は今までどおり）。
  - **R4 セットの進捗の分母**：要約・確認は「これから入る分」なのに、途中だけ `n:plan.packs.length`（30）だった。`done++` を「飛ばす」の後に移し、分母も `pend.pending.length`（29）に。
  - **R5 許可リストに根拠**：`tools/lib/button-names.mjs` に **[id, なぜ静的でないか, 根拠の式]** を置き、`check:a11y` が毎回 `js/` に照らす。文言の設定を消すと FAIL（実際に `studyOpenBtn.textContent` を消して FAIL を確認）。
  - **手順書の期待値**を実測（**516 ファイル・追加 116／更新 45／同一 355／反転 62 ファイル・425 語／`git status` 161／上流 `npm run check` 1339/0**）に直し、「**数字は当てる直前の dry-run を正**」と明記。
  - **`TRK_PWA_REF` は 40 桁**（`722409a04de3fd72526f19d87e78c25c97983226`）に統一。`actions/checkout` は短い SHA を枝名として探すため。
  - `npm run check` **1350 pass / 0 fail**（+11）・a11y **9/0**（根拠つき）。cache は **`trk-v2026.11.02-trk259`**。

- **🗓 trk258：r10 の受け皿（R3・R4・R5・2026-11-02）**：返事17（r10）で**目録の形が r9 と同じ**まま版だけ進んだので、取り違えと数字のずれを画面で分かるようにしました。設計メモ＝[`POLISH-TRK258-2026-11-02.md`](POLISH-TRK258-2026-11-02.md)。
  - **R3 目録の版**：📚 目録から入れる の要約に **`目録の版 2026-11-02`**（`catalog/index.json` の `updatedAt`・UTC の日付）。読む側は今のままなので `check-set --json` の形は不変。
  - **R4 セットの要約**：r10 を r9 の上に入れると**見本 1 本だけ飛ぶ**ため、要約を `setPending`（これから入る分）で数えるように（30→**29**・64.2→**60.2 MB**）。終わりの 1 行も**実際に入った分**の合計へ。
  - **R5 ボタンの読み上げ名**：`check:a11y` に 9 件目の検査。名無しの 12 個のうち**画面のタップ鍵 2 つ**に `data-i18n-aria` を付け、残る 10 個は **id の許可リスト**（HTML から消えたら FAIL）。
  - 辞書は **1122 キー ×4**（+4 キー）。`npm run check` **1339 pass / 0 fail**（177 suites）・a11y **9/0**。cache は **`trk-v2026.11.02-trk258`**。

- **📋 trk257：r10 を受けての洗い出しと、実機・上流の手順書（2026-11-02）**：返事17（r10）を読んで、**こちらで整えられるもの**と**こちらでは進められないもの**を分けた台帳＝[`PLAN-TRK257-2026-11-02.md`](PLAN-TRK257-2026-11-02.md)。
  - **r10 の実測**：`first-set-2026-11-02-r10` **8,118,128 B**・`font-set-2026-11-02-r10` **64,197,328 B**（`.stlib` と `.zip` が同サイズ）／`catalog/index.json` **30 パック・48,061 B**／`catalog/typography.json` は **34,194 B・`4301ac04…` で r9 から不変**（`sync-typography-catalog --against=main --check` → **差：ありません**）／縮刷版 486,510 B・`74ca7054…`／定義の `files` は 13・37 で、ZIP は `set.json` と `README-はじめに.txt` が足されて **15・39**（先方の `build-set.mjs` の `files.length + 2`）。
  - **実機の 1 枚**＝[`DEVICE-CHECK-R10-2026-11-02.md`](DEVICE-CHECK-R10-2026-11-02.md)：はじめてセット → 書体セット（r9 の上に入れて 29／1 を確かめる）→ 縮刷版 → trk254〜256 の 7 点 → 同居。**記入欄つき**で、そのまま HANDOFF §4 に写せる形。
  - **上流の手順書**＝[`TRK-STABLE-RUNBOOK-2026-11-02.md`](TRK-STABLE-RUNBOOK-2026-11-02.md)：本筋は **`make-stable`（鏡）**、`backport` は最小の手当て、**併用しない**。`/tmp` に上流 `06cef87` を clone して実測（**追加 109・更新 44・同一 356・反転 57 ファイル**、鏡のあと `npm run check` **1329 pass / 0 fail**、`backport --check` は ①〜④ が当たる）。
  - **鏡でだけ赤くなる 1 件を修正**：`tests/trk256-polish.test.mjs` の S4 が README の `trk` を直に書いていたため、鏡（`trk` → `trk` 反転）で落ちました。**origin から名前を決める**形に直し、鏡でも 1329/0 を実測。
  - **コードは 0 行**（`tests/` 1 本だけ）。`sw.js` の cache は **`trk-v2026.11.02-trk256` のまま**。
- **🧹 trk256：小粒のセット A／配布物 B（2026-11-02）**：`docs/BACKLOG-2026-11-02.md` の S2〜S6 と M1・M2 をまとめて入れました。設計メモ＝[`POLISH-TRK255-2026-11-02.md`](POLISH-TRK255-2026-11-02.md)（trk255 と同じ束）。
  - **S2（オフラインの書類）**：`sw.js` の `PRECACHE_EXTRA` に `credits.html`・`privacy.html`・`docs/ADDONS.md` を追加。`docs/` は丸ごと先読みしない方針のまま、**`PRECACHE_ALLOW` に書いた1本だけ例外**にしました（3本で 36 KB ほど）。これまで初回オフラインでリンクを押すとアプリが再表示されていました。
  - **S3（JS が止まっているとき）**：`<body>` の直後に `<noscript>` を1枚（日本語＋英語・見た目は直書き・スクリプト無し）。真っ暗な画面の代わりに理由が出ます。
  - **S4（README）**：ローカル起動手順が `trk.git` / `cd trk` を指していたので `trk.git` / `cd trk` に。開発版と安定版（`Trk-Nexus/trk`）の違いを1行ずつ（日英）。README は 12 KB の上限内に収めています。
  - **S5（HANDOFF §1.5）**：`1243 pass` → いまの件数、cache 名 `trk246` → `trk256`、`trk-Standalone はまだ空` → 組織移籍済みの記述へ。
  - **S6（「13行」）**：`js/typography.js` の「上の13行」を「`PAIRINGS`（14組）」に。あわせて **`check-repo` に「§1.5 の cache 名 = `sw.js` の CACHE」の検査**を足したので、次に版を上げて書き忘れたら落ちます。
  - **M1（Actions の SHA 固定）**：`check.yml`・`pages.yml` の `uses:` 6 本を 40 桁の commit SHA に（`checkout@11d5960… # v4.4.0`・`setup-node@49933ea… # v4.4.0`・`configure-pages@983d773… # v5.0.0`・`upload-pages-artifact@56afc60… # v3.0.1`・`deploy-pages@d6db901… # v4.0.5`）。`check-repo` に「タグに戻したら落ちる」検査を追加。
  - **M2（mobile-web の docs 削減）**：`tools/prepare-mobile-web.mjs` が `docs` を丸ごと写していたのを、**`docs/guide/` と `docs/ADDONS.md` だけ**に。実測 **2.2 MB → 304 KB**（`mobile-web/` 全体は 30 MB のまま。減ったのは文書の分）。
  - `tests/trk256-polish.test.mjs`（**16件**）。`npm run check` **1329 pass / 0 fail**（173 suites）、`sw.js` の cache は **`trk-v2026.11.02-trk256`**。**実機は未確認**（見る所は S2 のオフライン書類・S3 の表示）。

- **✨ trk255：小粒の仕上げ（判断項目 U1〜U7）（2026-11-02）**：`docs/BACKLOG-2026-11-02.md` §4 に並べた判断待ちに答えをもらい、S1（版の表示）と一緒に実装しました。記録＝[`POLISH-TRK255-2026-11-02.md`](POLISH-TRK255-2026-11-02.md)。
  - **🔤 U1**：`#typoUse` を `#typoState`（選んだ組の説明）のすぐ下に置き、`js/ui-prefs.js` の `syncTypo()` が目録の `trkUse` を1行で出します（**選んでいなければ `hidden`**）。名前は日本語のまま・**翻訳は増やしていません**。選択肢は `buildTypoOptions()` が初回しか作らないので、説明行は別に組み立てます。
  - **🔄 U2**：`core.settings.swUpdateNotice`（既定 `true`）と `swUpdateSnooze`（既定 `0`）。「あとで」は `SNOOZE_MS = 24時間` を入れ、`swNoticeFor()` が `enabled:false`／`snoozed:true` のとき `none` を返します。設定に **「🔔 新しい版の知らせを出す」** を置き、オフでも「🔄 新しい版を確かめる」は使えます（自分で押して新しい版があったときは眠りを解いて知らせる）。**新しい保存キーは 0**（`localStorage` 等は触らない＝`tests/trk242` が文字列ごと禁じているので、コメントも言い換えました）。
  - **🏷 U3＋S1**：`<meta name="trk-build" content="trk255">` を置き、`#swUpdateVersion` に「いまの版：trk255」。**帯には出しません**。値の正は `sw.js` の `CACHE` で、`tests/trk255-polish.test.mjs` が一致を見ます（言語を変えたら `core.on("language")` で追いつく）。
  - **🧱 U4**：`css/player-bar.css` に `--trk-pb-dens-pad/gap/h` と `body.trk-density-*` の上書きを足し、`.trk-playerbar` の `min-height`・`gap`・`padding` にだけ掛けました。**`font-size` は変えません**（trk244 の約束・テストで縛る）。
  - **⌨ U5**：`js/settings-find.js` に純粋関数 `slashAllowed(event)`。`/` のみ・`ctrl/meta/alt` 付きは無視・`isComposing` は無視・入力欄の中では何もしない。設定のパネルを開いているあいだだけ `keydown` を見ます。**検索語は保存しません**。
  - **♿ U7**：`index.html` の英語 `aria-label` 13個（`Seek`・`Fullscreen`・`MASTER・2000 RUSH`・書斎の10個）を `data-i18n-aria` に置き換え、辞書（書斎は `js/study-room.js` の自前の辞書）へ4言語ずつ追加。`grep 'aria-label="' index.html` は **0**。
  - `tests/trk255-polish.test.mjs`（**28件**）。`npm run check` **1313 pass / 0 fail**（167 suites）、辞書 **1118 キー ×4**、`sw.js` の cache は **`trk-v2026.11.02-trk255`**。**実機は未確認**（見る所は設計メモ §4＝`/` と IME・密度の見え方・読み上げ・24時間の帯）。
  - **対外**：返事15（r9）への返答を [`2026-11-02-レビューへの返事-trk255.md`](2026-11-02-レビューへの返事-trk255.md) に書き、Drive の手紙フォルダと `trk-PWA-trk255-2026-11-02`（`1rnq-DdwspVt9JQz0rodHRkFUudPCoO8a`）へ。配布物は `trk-standalone-2026-11-02-trk255.zip`（7,415,056 B・307）・`trk-handover-2026-11-02-trk255.zip`（949,152 B・82）・`SHA256SUMS`・`README-まず読む`。**実機の通しは未測**（前回からの持ち越し）
  - **残り**：U8（書体の size／tracking／leading・`ctx.font`）は実機の後。A の S2〜S6・B の M1・M2 はこれから。

## §7 の続き 4（trk261・2026-11-02。trk362 の棚卸しで `docs/HANDOFF.md` §7 から移した）

- **🎹 trk261：シンセの鍵盤を 25／49／61／88 鍵に、MIDI キーボードに対応（2026-11-02）**：記録＝[`SYNTH-TRK261-2026-11-02.md`](SYNTH-TRK261-2026-11-02.md)、洗い出し＝[`PLAN-TRK261-2026-11-02.md`](PLAN-TRK261-2026-11-02.md)。
  - **鍵盤の広さ**：25（C3–C5・従来）／49（C2–C6）／61（C2–C7）／88（A0–C8）。設定 `synthModeKeyRange`（既定 `25`）。
  - **幅の合わせ方**：`fit`（収まるなら広げ・はみ出せば縮める・下限 0.45 倍）／`scroll`（等倍で横スクロール）／`shrink`（いつも1画面・下限 0.28 倍）。設定 `synthModeKeyFit`（既定 `fit`）。`.instPiano` の `min-width:630px` は廃止し、JS が決める。
  - **キー割り当ての移行**：配列（C3 基準・25 個）→ `{ 音番号: キー }`。旧データは読み込み時に自動で読み替え（利用者の割り当ては消えない）。
  - **MIDI（Web MIDI）**：ノートオン/オフ（ベロシティを音量へ）・CC64 サステイン・CC120/123 オールノートオフ・ピッチベンド（±2半音）。抜き差しに追随し、閉じている間は鳴らさない。設定 `synthMidiAuto`（既定オン・許可済みのときだけ黙ってつなぐ）。
  - **対応端末**：Chrome／Edge などは可、**Safari（iPhone・iPad を含む）は不可**（画面に理由を出す）。実物の鍵盤での確認は残る。
  - 見張り：`tests/trk261-synth.test.mjs` **19 件**（純粋関数を切り出して読む）。`npm run check` **1374 pass / 0 fail**。cache は **`trk-v2026.11.02-trk261`**。

## §7 の続き 5（trk262・2026-11-02。trk363 の棚卸しで `docs/HANDOFF.md` §7 から移した）

- **🎬 trk262：映像の操作パネルの出かたと、字幕の置き場所・大きさ（2026-11-02）**：記録＝[`VIEWER-TRK262-2026-11-02.md`](VIEWER-TRK262-2026-11-02.md)、洗い出し＝[`PLAN-TRK262-2026-11-02.md`](PLAN-TRK262-2026-11-02.md)、自動字幕の案内＝[`AUTO-CAPTIONS-TRK262-2026-11-02.md`](AUTO-CAPTIONS-TRK262-2026-11-02.md)。
  - **操作パネルの出かた**：`full`（触れると上下・今までどおり）／`bottom`（触れると下だけ）／`always`（下だけ常に）／`none`（何も出さない）。設定 `videoMaxChrome`（既定 `full`）。**暗くする膜は作らない**。🖥 全画面と ▶ メディアプレーヤーの映像の両方に効く。
  - **逃げ道**：`none` でも ESC・映像の外のクリック・画面の上下 24px に触れる（3 秒）・一時停止中は操作を出せる。▶ 側は「再生中だけ隠し、止めれば必ず出る」。
  - **下のバー**（🖥 全画面）：⏪10秒／⏩10秒／シーク線／時間／🔍／⛶／✕。操作は 1 か所だけ（上と下で二重に持たない）。
  - **字幕**：置き場所 `bottom`／`middle`／`top`（`mediaSubsPos`・既定 `bottom`）、大きさ `small`／`normal`／`large`（`mediaSubsSize`・既定 `normal`）。trk が描く字幕だけに効く（📌 画中画・OS のライブキャプションは向こうの設定）。
  - **自動字幕**：trk は音を聞かない（マイクも取らない）。Windows 11 `Windows+Ctrl+L`・macOS のライブキャプション・Chrome のライブキャプション・Android の手順を文書にまとめ、💬 字幕 パネルに「ℹ 自動字幕について」を置いた。
  - 見張り：`tests/trk262-viewer.test.mjs` **18 件**（`js/viewer-chrome.js` を vm で読む純粋な計算＋配線の目印）。`npm run check` **1392 pass / 0 fail**。cache は **`trk-v2026.11.02-trk262`**。

- **📌 trk264：Safari でも画中画を使えるようにする（2026-11-02）**：記録＝[`VIEWER-TRK264-2026-11-02.md`](VIEWER-TRK264-2026-11-02.md)、洗い出し＝[`PLAN-TRK264-2026-11-02.md`](PLAN-TRK264-2026-11-02.md)。
  - **2 つの API**：標準（`requestPictureInPicture`）を先に、**断られたら Safari の `webkitSetPresentationMode` へ**（通ったほうを覚える）。出る・状態・イベント（`webkitpresentationmodechanged`）も両対応。
  - **押せない理由**：ホーム画面アプリ（`navigator.standalone`／`display-mode: standalone`）では `webkitSupportsPresentationMode` を信じて 📌 を閉じ、`mediaPipHomeApp` を title に出す。開けなかったときは `mediaPipFailed`（「非対応」と分ける）。
  - 判断は純粋な関数 `pipBackend`／`pipRunning`（`js/media-player-mode.js` の「純粋な計算（trk264）」）。`core.js` は触らない＝**localStorage のキーは増えていません**。
  - 見張り：`tests/trk264-pip-safari.test.mjs` **22 件**。jsdom で 7 場面・24 項目（標準／Safari の振り分け／旧 Safari／ホーム画面アプリ／終了／ゲーム開始／設定オフ）を実測し **0 NG・例外 0**。`npm run check` **1429 pass / 0 fail**。cache は **`trk-v2026.11.02-trk264`**。

- **📌 trk263：画中画をメディアプレーヤーの外でも残す・画中画の間は映像を隠す（2026-11-02）**：記録＝[`VIEWER-TRK263-2026-11-02.md`](VIEWER-TRK263-2026-11-02.md)、洗い出し＝[`PLAN-TRK263-2026-11-02.md`](PLAN-TRK263-2026-11-02.md)。
  - **閉じても残す**：`mediaPipKeep`（既定**オン**）。✕／ESC でプレーヤーを閉じても小窓が残り、再生も音量もそのまま。**ゲーム開始・タイトル以外の画面・設定オフ・小窓の ✕ では閉じる**。
  - **映像を隠す**：`mediaPipHideStage`（既定**オン**）。画中画を出している間はプレーヤー側の映像を隠し、**1 行の案内**（「ここにも表示」「画中画を終了」）を出す。小窓が閉じれば自動で戻る。
  - 判断は純粋な関数 `pipExitPlan`／`stageVisible`／`pipNoticeVisible`（`js/media-player-mode.js` の「純粋な計算」の範囲）。
  - 見張り：`tests/trk263-pip.test.mjs` **15 件**。`tests/trk206-media-exit.test.mjs` は「画中画を残すときは keep へ寄せる」ことを足して更新。`npm run check` **1407 pass / 0 fail**。cache は **`trk-v2026.11.02-trk263`**。
- **📌 trk265：trk264 レビューの手当て（2026-11-03）**：記録＝[`VIEWER-TRK265-2026-11-03.md`](VIEWER-TRK265-2026-11-03.md)、レビューへの返事＝[`REVIEW-RESPONSE-TRK264-2026-11-03.md`](REVIEW-RESPONSE-TRK264-2026-11-03.md)、洗い出し＝[`PLAN-TRK265-2026-11-03.md`](PLAN-TRK265-2026-11-03.md)。
  - **M1（必須）**：閉じる側を `leavePipBoth()` に寄せ、**標準 → webkit を if / else にせず両方**試す。`pipActive` は `pipActuallyOn()`（実際に出ているか）に合わせる。`closeMedia()` の未処理の reject も解消。
  - **R1**：`webkitSetPresentationMode` は `webkitpresentationmodechanged` を**先に待ってから**呼ぶ（上限 2.5 秒・時間切れは実状態）。`togglePip()` は `pipActive = ok || pipIsOn()`、トーストは `!pipActive` のときだけ。
  - **R3**：押せない理由を `#mediaPipWhy`（操作列のすぐ下）に**見える 1 行**で出し、`aria-describedby` で読み上げにも繋ぐ。
  - **Q4**：`pipHomeApp()` → **`pipStandaloneApp()`**（iphone/ipad のホーム画面と macOS の Dock）。文言も 4 言語で修正。**Q1 は変更なし・Q2 は実機待ち（駄目なら trk266）・R2／R4 は実機の項目**。
  - 判断は `tests/trk265-pip-close.test.mjs` **14 件**（切り出し範囲「画中画の出入り（trk265）」）。jsdom で Safari の橋渡し（標準 exit が reject）を作り **22 項目 0 NG**。`npm run check` **1443 pass / 0 fail**。cache は **`trk-v2026.11.03-trk265`**。
  - **`/trk/` に当てる版は保留**（Skin 側との応答後に決める）。`js/core.js` は差分 0 行。

## §7 の続き 6（trk266・2026-11-03。trk364 の棚卸しで `docs/HANDOFF.md` §7 から移した）

- **📌 trk266：trk265 レビューの小さな推奨（2026-11-03）**：記録＝[`VIEWER-TRK266-2026-11-03.md`](VIEWER-TRK266-2026-11-03.md)、レビューへの返事＝[`REVIEW-RESPONSE-TRK265-2026-11-03.md`](REVIEW-RESPONSE-TRK265-2026-11-03.md)、洗い出し＝[`PLAN-TRK266-2026-11-03.md`](PLAN-TRK266-2026-11-03.md)。
  - **F1**：押せない理由の見える行は `pipWhyVisible()` の判断に（**`mediaPipHomeApp` かつ読み込み後**のときだけ）。普通の非対応（Firefox など）は今までどおり `title` だけ＝行が出しっぱなしにならない。
  - **F2**：`pipBusy` を足し、小窓を待つ間（最大 2.5 秒）の二度押しを無視（`togglePip()` の先頭・`finally` で必ず戻す）。
  - **F3**：`mediaPipHint` の 4 言語に **Dock** を足した（「ホーム画面や Dock から起動したアプリ」）。
  - 見張り：`tests/trk266-pip-why.test.mjs` **10 件**。jsdom で「Firefox（非対応）で行が出ない」「待っている間の二度押しで小窓が二重にならない」を実測。`npm run check` **1453 pass / 0 fail**。cache は **`trk-v2026.11.03-trk266`**。
  - **`/trk/` に当てる版は保留**のまま（Skin 側との応答後）。`js/core.js` は差分 0 行。
- **⌨ trk267：trk CLI（Wizard のターミナル）— Skin 側の設計書 v0.1 のフェーズ C（2026-11-03）**：記録＝[`VIEWER-TRK267-2026-11-03.md`](VIEWER-TRK267-2026-11-03.md)、洗い出しと判断＝[`PLAN-TRK267-2026-11-03.md`](PLAN-TRK267-2026-11-03.md)。元は Skin 側（`Trk-Nexus/trk-Avatar-Library`）の `docs/trk-cli-設計.md`（枝 `arena/890c19ec-trk-avatar-library`・未マージ・Drive `1gSPdwjz9p-6u7e2aodMvlzh-Zq5-QLN1`）。
  - **入口は2つ（U1 `both`）**：⚙ の「⌨ ターミナル（trk CLI）」と、PC では **Ctrl+`**（Mac は ⌘+`）。選曲画面の上に重ねて出し、**Esc・`quit`・✕** で閉じる。
  - **コマンドは設計書の10（U2 `full`）**：`play`（番号・曲名・next・prev・random・fav）・`list`・`skin`・`grimoire`（カテゴリで絞れる）・`volume`・`seek`・`spell`（`add`／`del` で登録）・`cast`（`;` で続けて唱える）・`help`・`quit`/`exit`。＋`repeat`・`shuffle`。最初から入っている呪文は 3 本（`shuffle-fav`・`repeat-all`・`midnight`）。
  - **`play` の行き先は設定で選べる（U3 `both`）**：既定は **メディアプレイヤー**（開いて鳴らし、端末は 0.4 秒後に閉じる）。もう一つは曲リストの試聴。
  - **見た目（U4）**：開いている間だけスキンを当てる。既定 `auto` は **`cat` に `wizard` を含むスキン → 無ければ `terminal`**、閉じたら元へ戻す。端末の中で `skin` を唱えたときは、そのスキンを残す（`state.userSkin`）。色・書体は CSS 変数（`--ui-*`・`--ui-accent-ink`）から取るので、**Skin 側が wizard-cli を足せば、こちらの規則を足さずに着られる**。
  - **安全**：`play` は**生のパスを受け付けない**（`/` `\` `..` `~` `C:` を断り、`list` の番号か曲名だけ）。保存は `core.settings` の中だけ（`cliPlay`・`cliSkin`・`cliSpells`）＝**localStorage のキーは増やさない**。端末は `Trk.overlay` の名前に `cli` を足したので、開いている間はゲームのキー入力が止まる。ゲーム中・書斎・メディアプレーヤーを開いている間は開かない。
  - **触ったファイル**：`js/cli.js`（新規・純関数と実行を「純粋な計算（trk267）」で切り出し）・`js/core.js`（重ね表示の名前1語・`cliPlay`／`cliSkin`／`cliSpells` の既定と、工場出荷の3行）・`js/media-player-mode.js`（`window.TrkMediaPlayer` に `play` を1つ）・`index.html`（⚙ の `#cliPanel` と `<script src="js/cli.js">`）・`css/style.css`（`.cli*`）。
  - 見張り：`tests/trk267-cli.test.mjs` **37 件**。jsdom で **30 項目 0 NG**（開く→`list`→`play`→`volume`→`spell`→`cast`→履歴→閉じる／唱えたスキンは残る・唱えていなければ戻る／Ctrl+`・Esc／ゲーム中は開かない／メディアプレイヤーへ渡して閉じる／言語の追従）。`npm run check` **1490 pass / 0 fail**。cache は **`trk-v2026.11.03-trk267`**。
  - **Skin 側へ返す文書（2026-11-03）**：[`SKIN-RETURN-TRK267-2026-11-03.md`](SKIN-RETURN-TRK267-2026-11-03.md)＝`TRK_PWA_REF` を `2b3637df…` へ／受け入れ条件（`cat` に `wizard` を 1 語・`ui` の 9 変数・コントラスト 4.5:1・目録はこちらが `data.js` に入れて `export-skin-gallery.mjs` で作り直す）／こちらの柔軟対応（判定語・id・`--cli-*`・パックの `cat`）。**先方の `catalog/skins.json` は trk の `js/data.js` の出力**なので、入力はこちらで持つことを明記した。
  - **配布（2026-11-03）**：Drive の `trk-PWA-trk267-ターミナル（trk CLI）-2026-11-03`（`1Qc3kzRjwgDze2LZVt3DUofeerRRX0hE7`）に5本＝`trk-standalone-2026-11-03-trk267.zip`（337 ファイル・7,576,448 B・sha256 `34b54a27…ba18e3a`）・`SHA256SUMS-trk267-2026-11-03.txt`・`VIEWER-TRK267-2026-11-03.md`・`PLAN-TRK267-2026-11-03.md`・`00-まず読む.txt`。**ZIP を展開して中身の版も確認**（`trk-build=trk267`・`CACHE="trk-v2026.11.03-trk267"`・`trk-files/js/cli.js` 1007 行・展開先の `js/cli.js` で jsdom 30 項目 0 NG）。
  - **`/trk/` に当てる版は保留**のまま（Skin 側との応答後）。
- **⌨ trk268：CLI 用スキンの受け口（2026-11-03）**：記録＝[`VIEWER-TRK268-2026-11-03.md`](VIEWER-TRK268-2026-11-03.md)、洗い出し＝[`PLAN-TRK268-2026-11-03.md`](PLAN-TRK268-2026-11-03.md)、先方へ返した文書＝[`SKIN-RETURN-TRK267-2026-11-03.md`](SKIN-RETURN-TRK267-2026-11-03.md) §9。**返事を待たずに、値でも `.stpack` でも入る形を先に用意**した回です（trk267 の続き）。
  - **2 つの渡し方**：(a) 値を `js/data.js` に 1 枚入れる (b) `.stpack` の `skin` に同じ値を入れる。`sanitizeSkinDef` が `cat`・`cli` を残し、`buildCustomSkin` が `ui` に `--cli-*` を混ぜるので、**パックは入れた時点で `auto` が拾う**（棚の見え方は `custom` のまま＝`skinCatList` は触らない）。
  - **名乗り**：`cat` に **`wizard`（第一候補）・`cli`・`console`** のどれか。`pickCliSkin`・`skinCatalog`・`grimoire` の絞り込みが同じ別名を見ます（`CLI_CATS`・`isCliCat`）。
  - **端末だけの見た目**：`--cli-font`／`--cli-prompt`／`--cli-caret`／`--cli-scan`（既定は trk267 と同じ＝何も名乗らなければ見た目は変わらない）。値は `sanitizeCliLook` が整え、**かっこ・引用符・セミコロン・波かっこは落とす**（外部参照を作らせない）。合図の記号は CSS の `content`（`::before`）から。
  - **受け入れの道具**：`tools/check-cli-skin.mjs`（アプリと同じ `js/data.js` を読んで、`cat` の名乗り・`colors` の不足・コントラスト 4.5:1／エラー 3:1・`cli` の値を見る。終了コード 0／1／2・`--json` あり）。**助言であって関門ではない**（通らなくても受け取れる）。
  - 見張り：`tests/trk268-skin-hooks.test.mjs` **11 件**。`npm run check` **1501 pass / 0 fail**。jsdom 20 項目 0 NG（別名で選ぶ／`grimoire` の絞り込み／パックの値が届く／Esc・言語）。cache は **`trk-v2026.11.03-trk268`**。
  - **新しい保存キー 0**（`settings.cli*` のまま）・`js/core.js` は差分 0・`sw.js` の先読み一覧も差分 0。
  - **`/trk/` に当てる版は保留**のまま（Skin 側の応答後）。
- **⌨ trk269：端末の定番コマンドと Wizard のスキン 12 種（2026-11-03）**：記録＝[`VIEWER-TRK269-2026-11-03.md`](VIEWER-TRK269-2026-11-03.md)、洗い出し＝[`PLAN-TRK269-2026-11-03.md`](PLAN-TRK269-2026-11-03.md)、Skin 側へ返す文書＝[`SKIN-RETURN-TRK269-2026-11-03.md`](SKIN-RETURN-TRK269-2026-11-03.md)。元は Skin 側から Drive で届いた 4 ファイル（`CLI-定番機能とWizardスキン案.md`・`check-cli-skin.mjs`・`skins.json`・`HANDOFF.md`）。
  - **伝達事項 4 つをそのまま反映**：§4-1 の `cli` 拡張 5 つ（`cursor`／`opacity`／`history`／`completion`／`bell`）・§4-2 のトリガー（`wizard`／`cli`／`console`）・§4-3 のコントラスト（4.5:1・エラー 3:1）・§4-4 の検査ツール（v2 に）。
  - **コマンドは「別名＋新規」（U2）**：`ls`／`dir`＝`list`、`cd`＝`skin`、`man`＝`help`（`man <cmd>` は 1 つだけ）。新しく `pwd`・`cat`（`cat spell <id>` も）・`grep`・`history`・`clear`・`echo`・`bell on/off`。`|` は `;` と同じ区切り。`execute` は `{out, quit, clear}` を返し、`clear` は**先にログを消して**「消しました」だけ残す。
  - **`cli` の 5 つ（U3）**：`cursor`（block/underline/bar）・`opacity`（0.5〜1）・`history`（10〜200）・`completion`（tab/off）・`bell`（true のみ）。`opacity` は**地を `::before` に移して**掛けるので**文字は薄くならない**。`bell` は**既定オフ**で、スキンが名乗り設定がオンのときだけ `AudioContext` で短い音を作る（音のファイルは増やさない）。`caret-shape` は未対応ブラウザーでは無視。
  - **Wizard のスキン 12 種（U1）**：`tools/import-skin-catalog.mjs`（新規）で目録から生成 → **`js/skins-wizard.js`**（手で直さない・同じ目録なら同じバイト列・`--check` あり）。`colors`→`ui`／`game` は `buildCustomSkin` と同じ割合、届かない色は `fitInk` で合格点まで寄せる、`font` の**二重エスケープを戻す**、`cli` は `sanitizeCliLook` に委譲。`index.html` は `js/characters/miku.js` の直後に読み、`js/core.js` の `SKIN_CATS` に `wizard` を 1 語（棚の見出しは `catWizard`・4 言語）。**スキンは 61 種**（＋ミク 4＝65）。
  - **入れなかった 12 種**：`muted`／入力欄が 1.01〜3.33:1（`wizard-void` は `text` も 1.00）。**`cli` の有無とちょうど一致**していた。色を直してもらえば `--cli-only` を外して 1 コマンドで入る。目録の `font` 二重エスケープ 167 種・余計な鍵 `"cli.font"` 3 種も返し文書でお願いした。
  - **設定画面**：⚙ に「エラーの音（ピン）を鳴らす」（`settings.cliBell`・既定オン）＋「そう決まっていること」の説明 2 行（補完・履歴・カーソルの形・地の透け方はスキンが決める）。
  - **道具 v2**：`tools/check-cli-skin.mjs` が**目録も受ける**（CLI を名乗るスキンだけ判定・他は `notes`）。道の文字（`/` `\` `` ` `` `~` `:` `..` `C:`）を `id`／`cli.font`／`cli.prompt` で断り、5 つの操作感も見る。**終了コードは 0／1（要修正・全部）／2（読めない）**＝先方版の「1＝名なし」と意味が違うので返し文書に明記。
  - 見張り：`tests/trk269-cli-standard.test.mjs` **23 件**。jsdom で **18 項目 0 NG**（履歴の上限・Tab 補完 off・ビープ・`bell off`・`clear`・言語・設定のチェック）。`npm run check` **1524 pass / 0 fail**。cache は **`trk-v2026.11.03-trk269`**。
  - **新しい保存キー 0**（`settings.cli*` の中だけ・`cliBell` を 1 つ追加）。`TRK_PWA_REF` は **`6f60e234fca63cf47a2cba4bbcd954ee3850dacd`**。
  - **`/trk/` に当てる版は保留**のまま（Skin 側の応答後）。
  - **配布（2026-11-03）**：Drive の `trk-PWA-trk269-端末の定番とWizardのスキン-2026-11-03`（`1eAfroK58tbRC6aoAv32-vonIz-AqFNT-`）に 6 本＝`trk-standalone-2026-11-03-trk269.zip`（344 ファイル・7,612,753 B・sha256 `9132ba57…23db1b39`）・`SHA256SUMS-trk269-2026-11-03.txt`・`VIEWER-TRK269-2026-11-03.md`・`PLAN-TRK269-2026-11-03.md`・`SKIN-RETURN-TRK269-2026-11-03.md`・`00-まず読む.txt`。**ZIP を展開して中身も確認**（`trk-build=trk269`・`CACHE="trk-v2026.11.03-trk269"`・`trk-files/js/cli.js` 1282 行・`js/skins-wizard.js` 157 行・展開先の `js/cli.js` で jsdom 18 項目 0 NG）。

## §7 の続き 7（trk270〜trk275・2026-11-03。trk366 の棚卸しで `docs/HANDOFF.md` §7 から移した）

**移した理由**：`docs/HANDOFF.md` が 1900 行の上限に近づいたため（trk366）。数字は**当時のまま**で、いまの値ではありません。

- **🧙 trk270：Skin 側の返事を受けて Wizard を 24 種に（2026-11-03）**：記録＝[`VIEWER-TRK270-2026-11-03.md`](VIEWER-TRK270-2026-11-03.md)、洗い出し＝[`PLAN-TRK270-2026-11-03.md`](PLAN-TRK270-2026-11-03.md)、Skin 側へ返す文書＝[`SKIN-RETURN-TRK270-2026-11-03.md`](SKIN-RETURN-TRK270-2026-11-03.md)。元は Drive の `返事-trk269-2026-11-03.md`（`1XaDstwo2rADOeF6LIVeeEmE25GiUtX9u`）と、trk-Avatar-Library の **PR #34**（`main`・`c0292bb8`）で更新された `catalog/skins.json`（253 種）。
  - **Wizard 24 種を全部**（`--cli-only` を外す）。`js/skins-wizard.js` は生成物のまま・`--check` で目録どおりを確認。**スキンは 61 → 77 種**（本体 49＋ミク 4＋Wizard 24）。
  - **取り込み v2**：基準に届かない色は**文字ではなく背景（ボタン・地）**を動かして寄せる（`fitAway`）。文字は 1 色も動かしていない。エラー色は 3:1 へ。**寄せた 14 件**は実行時に内訳を出す（同じ目録なら同じバイト列）。
  - **`wizard-hermetic` だけ地も動かした**（`#5c4033 → #aea099`）：パネルが明るく地が暗いと、1 つのうすい文字で両方は物理的に両立しない。
  - **`auto` の選び方**：`skinCatalog` に **`look`（cli を名乗るか）** を足し、`pickCliSkin` は **cli を名乗るスキンを先に**選ぶ。24 種になると辞書順の先頭が `wizard-alchemy`（cli なし）になるため（当たるのは `wizard-arcane` で trk269 と同じ）。
  - **道具 v2.1**：`tools/check-cli-skin.mjs` の**誤検知 2 つ**を修正＝半透明のパネル（`rgba(...)`・前は 20 種が誤検知）を色として受け取る／`bell:false` を「鳴らさない」として扱う（前は 2 種）。目録に当てると 12 種 OK／7 種 NG（10 件・**目録の生の値**の話で、本体は取り込み時に寄せる）。
  - **返事との差分**：返事は「24 種に cli を追加」だが、実際の目録で `cli` を持つのは **12 種**（5 つの操作感は 12 種にすべて入っていた）。残り 12 種に付けるかは先方の判断、と返した。
  - 見張り：`tests/trk270-wizard24.test.mjs` **13 件**。jsdom（本物の 77 種で端末を操作）**14 項目 0 NG**。`npm run check` **1537 pass / 0 fail**。cache は **`trk-v2026.11.03-trk270`**。
  - **新しい保存キー 0**。`TRK_PWA_REF` は **`c36029ac07acc21f50b518a604052b5405437874`**。
  - **`/trk/` に当てる版は保留**のまま（Skin 側の応答後）。
  - **配布（2026-11-03）**：Drive の `trk-PWA-trk271-届いた3ファイルを受ける-2026-11-03`（`18lvHvIZAeykDRmPiHa8tLf5fyJdwpIvv`）に 6 本＝`trk-standalone-2026-11-03-trk271.zip`（350 ファイル・7,636,653 B・sha256 `0576fbdc…db469108`）・`SHA256SUMS-trk271-2026-11-03.txt`・`VIEWER-TRK271-2026-11-03.md`・`PLAN-TRK271-2026-11-03.md`・`SKIN-RETURN-TRK271-2026-11-03.md`・`00-まず読む.txt`。**ZIP を展開して中身も確認**（`trk-build=trk271`・`CACHE="trk-v2026.11.03-trk271"`・`trk-files/js/skins-wizard.js` に 24 種）。Drive の `sha256Checksum` も一致。

- **🔁 trk275：trk274 のレビュー（必須 M1〜M3・推奨 R1〜R9・Q1〜Q4）を反映（2026-11-03）**：返事＝[`LETTER-TRK275-2026-11-03.md`](LETTER-TRK275-2026-11-03.md)、レビューの原文＝[`REVIEW-REQUEST-TRK274-2026-11-03.md`](REVIEW-REQUEST-TRK274-2026-11-03.md)
  - **M1（Esc）**：`js/main.js` の「戻る」が先に `preventDefault()` していたため、📚 の popover が light-dismiss を取り消されて開いたまま残った（V-2 NG）。分岐に `&& !document.querySelector(":popover-open")` を足し、開いているときはキーを popover に譲る。
  - **M2（巻の外で消える）**：`skinShelfEntries()` で (a) 使用中は巻の外でも残す (b) `only` が fav／recent／hidden のときは巻で絞らない (c) 検索語があるときは巻で絞らない。番人 **3 本**（`tests/trk274-volumes.test.mjs`）。
  - **M3（件数）**：📚 の既定カードが目録全体の 291 を出していたのを、**棚と同じ数え方**（`skinVolCount()`）に。**114／291／各巻 16**。
  - **Q2（寄せ幅の上限）**：面（地・パネル・入力欄）の **OKLab ΔE が 0.15 を超えたら目録へ差し戻す**（`SURFACE_LIMIT`）。色は目録のまま内蔵し `holdback:true`＋`SKIN_HOLDBACK` に載せ、**既定の棚から外す**（ALL とその巻では見える。カードに ⚠ の札）。差し戻し **18 種**（Wizard 1＋巻別 17・200 組）。うすい文字の同化は**読めることを優先**して最小の一歩だけ離し、届かない分は数を報告（22 種）。
  - **R1**：`contain-intrinsic-size` を **auto 72px**（実測 58〜79px）に。テストは数字ではなく**範囲と 1 か所**を見る。**R2**：道具の穴 4 つ（角度なし gradient・必須の面・`S[` の数・読めない id）を塞ぎ、差し戻しは **⚠ として一覧**（落とさない）。**R4**：巻の題名を **13 巻＋3 キー×4 言語**に（`skinVolTitle()`）。**R5**：📚 に `aria-labelledby`、一覧を **radiogroup／radio＋aria-checked**。**R6**：未解禁の 🎓 も `.skinCell` で包み、**数と描画の単位を統一**。**R7**：wizard の前に区切り 1 行。**R3・R8・R9** は**文書**（A-4 の vm の文言・`LETTER-TRK273` §7 に 1 行・V は 8 件／F-1〜F-4・G-1）。
  - **返事と配布物**：返事＝`docs/LETTER-TRK275-2026-11-03.md`（`TRK_PWA_REF` は **`5dcfa4e0719c39b4ef9aa9796eccce504132c025`**・40 桁）。Drive の新フォルダ `trk-PWA-trk275-レビュー対応-2026-11-03`＝`1NtcEHYdUVQWMOsmQboztFE6Iu-L51tcH`（親＝`1ppyvt9ML9LpBJQJ1a938AmDRtdRYugZc`）に 6 本：ZIP `1dnZVjVXlarbSlHgS0sWv1_9ZHwmd6fZs`（**363 エントリ・7,766,349 B・sha256 `b211ece5b7b79aaab7ff8f4926c0f84b71bf35e6df6b0608a9c32b40ccb131ea`**・`unzip -t` 破損なし・Drive 側の sha256 と一致）／`SHA256SUMS-trk275.txt` `1TPbnztqLwuyxstvOtwZKdGeW2ZYFN9Nk`／`00-まず読む.txt` `1saUT41k15tb8SWjqVrdbvr_fNqegCb1g`／`LETTER-TRK275` `1alBL_OZ52rIm71lFMsKu-AwQHmg0_Ipi`／`REVIEW-REQUEST-TRK274`（訂正版）`11geByySWbNdlk3DMI9NfJnW_yU2qYGZg`／`VIEWER-TRK274`（訂正版）`1emrF8L8gI0llhgixtJEo2GXIuCiYB-kR`。ZIP は `node tools/pack-standalone.mjs --out=/tmp/dist --name=trk-PWA-trk275 --date=2026-11-03T18:00:00Z`（361 ファイルを集め 363 エントリ・vendor 100 件そろい）。
  - 見張り：`tests/trk275-review.test.mjs` **13 件**（M1・M3・R1・R4〜R7・Q3・R2 の 4 つ・版）＋ M2 の 3 本＋差し戻しの 1 本。`npm run check` **1596 pass / 0 fail**・`check-repo` 0 failure / 0 warning・cache は `trk-v2026.11.03-trk275`。**新しい保存キー 0**。

- **📚 trk274：巻別スキン 291 種の受け皿と、画面の手当て 4 つ（2026-11-03）**：記録＝[`PLAN-TRK274-2026-11-03.md`](PLAN-TRK274-2026-11-03.md)・画面の物差し＝[`UX-GUIDANCE-TRK274-2026-11-03.md`](UX-GUIDANCE-TRK274-2026-11-03.md)
  - **受け取ったもの**：Skin 側の目録 `catalog/skins.json` **291 種（13 巻）**。うち**新顔 214 種**（Wizard 38＋vol.1〜10・glitch 176）。こちらの定番 53 種（本体 49＋ミク 4）は目録の `other` にそのまま入っていたので、**書き戻さず**に残した。
  - **道具の穴を塞いだ**（`tools/import-skin-catalog.mjs` v4）：①**グラデーションの地**（68 種）を 1 色に潰さず読む ②`stage` のグラデーション（72 種）も受ける ③**camelCase の id**（37 種）を通す ④`--exclude-cat`・`--only-new`・`--volumes`（巻の目録）を実装。実測＝`vol-01` **16/16**・`vol-02` **16/16**（v3 は 0/16・6/16）。
  - **色の寄せ方を一本化**：目録の文字が白側か黒側かで**向きを決め**、届かないぶんは**面（パネル・入力欄・ボタン・地・舞台）**を反対側へ動かす。暗い地＋暗い文字で「黒地に黒」を作っていた組み合わせが無くなった。`data.js` の `accentInk` も通るまで寄せる（amber などの小さなアクセント文字）。
  - **既存 24 種は 22 種そのまま**。変えたのは 2 種だけで、どちらも**元データが読めなかった**もの＝`wizard-hermetic` の舞台（3.19:1 → 合格）と `wizard-void` の文字（黒地に黒 1.00:1 → 白）。
  - **棚**：`core.settings.skinShelfVol`（**新しい保存キーは増やしていない**）。既定は「定番＋ウィザード」115 種、`<select id="skinVol">` と `popover` の 📚 パネルで巻を選ぶ。`SKIN_VOLUMES`（13 巻・291 種を重複なく）は生成物に同梱。
  - **画面の手当て（U4-A の 4 つ）**：G-1 `popover`（モーダルにしない・効かないブラウザでは隠す）／G-2 `@starting-style`＋`transition-behavior: allow-discrete`／G-3 `aria-live` の読み上げ（`#skinVolStatus`）／G-4 `content-visibility: auto`＋`contain-intrinsic-size`（棚の 1 か所だけ）。
  - **返事と実機の 1 枚**：`docs/SKIN-RETURN-TRK274-2026-11-03.md`（受け取った目録の sha256・相談 6 つへのお返事・決めた 4 つ・寄せた数＝Wizard 38 種／巻別 161 種）と `docs/VIEWER-TRK274-2026-11-03.md`（実機で見てほしい 7 つ・画面の手当て 4 つ）。`TRK_PWA_REF` は `672ee4774dc4ae72b377b8412eed9ce654e69103`（trk274 のコード）。**`/trk/` は trk219 のまま**・LETTER-TRK273 の A〜D は保留。
  - **検める道具（E-6）**：`tools/check-skin-contrast.mjs` を新設し `npm run check` に追加（生成物の `.js` を**実行せず**読み、文字 4.5:1・エラー 3:1・小さなアクセントの入れ子まで見る）。`npm run check` **1578 pass / 0 fail**・`check-repo` 0 failure / 0 warning・cache は `trk-v2026.11.03-trk274`。
  - **配布物（Drive・7 本）**：フォルダ `trk-PWA-trk274-巻別スキン291種-2026-11-03`＝`1EyOg5OMCfOiGp87J1nj349pxzW5l6u9l`（親＝倉庫 `1ppyvt9ML9LpBJQJ1a938AmDRtdRYugZc`）。ZIP `1TiaeWFmTprE3m-uWmMrlzQogbdUJUmKt`（**361 エントリ・7,745,289 B・sha256 `f1338ffb9b58d51e1d9f499bd3d1b01e435d3cb5e8447a07bd3a2017147b9958`**・全エントリ 2026-11-03 12:00 UTC・`unzip -t` 破損なし・**落とし直して `cmp` バイト一致**）／`SHA256SUMS-trk274.txt` `1qz5hlCZtmgCOAN5CjerqQuJhY5ZQP95F`／`00-まず読む.txt` `1QwQ0ZECABQy5usBQenWTMMIZ5fmTLsy5`／`SKIN-RETURN-TRK274` `19FkE75V5yxvGt2Z02wEsMVYAkZ1_dXhC`／`VIEWER-TRK274` `1Eq8squRkgqjb1kkU6xwT_Ott0xdqOtmV`／`PLAN-TRK274` `1-yhI28vrybLNP4r7GFU6VCQJw1lCycUM`／`UX-GUIDANCE-TRK274` `1CPSeBeQ9vEoVzktbFJ374JWgZMusWEdF`。ZIP は `node tools/pack-standalone.mjs --out=/tmp/dist --name=trk-PWA-trk274 --date=2026-11-03T12:00:00Z`（359 ファイルを集め 361 エントリ・vendor 100 件そろい）。
  - **レビューの依頼（2026-11-03）**：`docs/REVIEW-REQUEST-TRK274-2026-11-03.md` を新設（**統合したこと**＝§1・**コードレビュー 11 か所**＝§2＋Q1〜Q4・**実測**＝§3・**実機 V-1〜V-8＋持ち越し 27 件＋期待を書き換えた 5 件**＝§4・**チェックリストに残っていること R-1〜R-11**＝§5・差し戻しの線引き＝§7・記入の型＝§8）。Drive の同じフォルダに 8 本目として置き（`REVIEW-REQUEST-TRK274` `1boPIiNUKcSYwCDii6-Q2yLBG93moLVn3`・27,306 B・sha256 `efcc047b942acde995d689e7769f2ec15c2c6e40e696addacda2ef9f59eb0c2f`・**落とし直して `cmp` バイト一致**）、`00-まず読む.txt` を「8 本・まずレビュー依頼」に差し替え（旧 `1QwQ0ZECABQy5usBQenWTMMIZ5fmTLsy5` は**ゴミ箱へ**・新 `1sg7OqjuYA1qjjrZzpZvSvRhwTlxSX_0S`・3,536 → **4,946 B**・sha256 `777539f2d638e4921a1bfc8220c19e8424a14a4f7de5f9ed68295364818c753b`）。PR **#83**（merge `248a3d2`）。
  - **次に待つもの**：レビュー（`REVIEW-REQUEST-TRK274` の Q1〜Q4・実機 V-1〜V-8）と、Skin 側の相談 6 つへのお返事（`SKIN-RETURN` §4）・`LETTER-TRK273` の A〜D。**`/trk/` は trk219 のまま**。

- **📄 trk273：レビュー（M1〜M3・R1〜R3）を反映して、送る前の文面を整える（2026-11-03）**：記録＝[`VIEWER-TRK273-2026-11-03.md`](VIEWER-TRK273-2026-11-03.md)、洗い出し＝[`PLAN-TRK273-2026-11-03.md`](PLAN-TRK273-2026-11-03.md)、Skin 側へ送る文面＝[`LETTER-TRK273-2026-11-03.md`](LETTER-TRK273-2026-11-03.md)。**アプリ本体（`js/*`・`css/*`）は 0 バイト**＝道具・文書・README の回。trk272 のレビュー（M1〜M3・R1〜R3）への手当て。
  - **M2（いちばん重い指摘）**：`tools/lib/skin-catalog.mjs` が `.js` を **`node:vm` で評価**していた。vm は安全のための仕組みではなく、ホストの `Object` を渡していたので `Object.constructor("return process")()` → `getBuiltinModule("fs")` で**書き込みまで届く**（レビューで実演・こちらでも再現）。**評価をやめ**、`.js` を**文字として読み**、`= [` の配列リテラル／`S["id"] = {…}` のオブジェクトリテラルだけを**自前の読み取り**で JSON にして `JSON.parse` する形に変えた。コメント・末尾カンマ・`'…'`・引用符なしの鍵は読める／式・関数・テンプレート文字列は**読めないと断る**。ペイロードが**動かない**ことをテストで固定（`/tmp` にファイルが出来ない）。
  - **M3**：README の「この版で入っているもの」が手書きで **15 行**・内容も履歴と違っていた（`trk255` の説明が別の回）。**`docs/HANDOFF.md` §7 の見出しから作る**方式に変えた＝`tools/readme-versions.mjs`（`--write`／`--check`）＋ `tests/readme-versions.test.mjs`（**1 行も違わない**ことを `npm run check` で見張る）。README はいま **19 行（trk255〜trk273）**。
  - **M1**：許諾の文面の `/trk/` の現状が違っていた（「trk246 相当」「61 種」）。実際は **trk219**（公開 `sw.js` と `Trk-Nexus/trk` の `main` の両方で `trk-v2026.10.29-trk219`）・スキン **44 種**（本体 40＋ミク 4・Wizard 0）。書体 14 組・画中画・端末も `/trk/` には無い。差は **trk220〜trk273 の 54 回分**と書き直した（`LETTER` §2・`PLAN-TRK272` §1.3）。
  - **R1**：`TRK_PWA_REF` を **3 つに分けた**＝①そちらの CI が固定している `6f60e234…`（trk269）②上げる先の候補 `dc100dd3…`（trk272 本体）③いまの開発版 main。**R2**：`/trk/` に当てる版は**持ち主（空さん）**の判断、Skin 側には**目録の版としての異議**だけ聞く形に整理。**R3**：`/trk/` を trk219 のまま止めている間の**既知の害**（同一オリジンで上流 `saveUserPrefs` の白リストが開発版の設定を消しうる）を 1 節追加。
  - **文面の差し替え**：`docs/LETTER-TRK272-2026-11-03.md` は**未送付**なので削除し、`LETTER-TRK273-2026-11-03.md` を正とした（冒頭に「trk272 版を差し替える」と明記）。実機の 1 枚は版だけ trk273 に。
  - **道具の断り文**：`import-skin-catalog` が「取り込むスキンがありません」の一言だけだったのを、**理由ごとに言い分ける**ようにした（目録が空／`cat` に当該カテゴリが無い／**生成物の `.js` を渡された**＝`colors` を持たない、の 3 つ）。README の道具の行も `node tools/import-skin-catalog.mjs <目録.json> --check` に直した。
  - 見張り：`tests/readme-versions.test.mjs` **6 件**・`tests/trk271-skin-catalog-formats.test.mjs` **15 件**（+4）。`npm run check` **1558 pass / 0 fail**・`check-repo` 0 failure。cache は **`trk-v2026.11.03-trk273`**。**新しい保存キー 0**。
  - **配布物（Drive・7 本）**：フォルダ `trk-PWA-trk273-レビュー反映と許諾の文面-2026-11-03`＝`1jKsR3uT2Dg-HcqQYhNQaCOWXK9PxnooS`（親＝倉庫 `1ppyvt9ML9LpBJQJ1a938AmDRtdRYugZc`）。ZIP `1hRhx_R91Iuft0YLFdOTM-gxEJsULj88x`（356 ファイル・7,662,075 B・sha256 `cc0ed710…4872da3`）／`SHA256SUMS` `1FZinkvPtiZ01WMTbU0qDN8-qNbgBTRJ2`／`DEVICE-CHECK` `1QAnX2zmwNWe21lnUnVub-efyzcByYwD-`／`LETTER(273)` `1J36CzQYJJmPOP4ot-PVTA0-AVjbMf_1F`／`VIEWER` `1d6o8LxFcBL9QuijKRqSRlhYioETf1yXn`／`PLAN` `1JLyjXh31onWAK72EroseKCD0Z8MlOTv_`／`00-まず読む.txt` `19VUNJ5x1TrEDrH13DBoU65nHZ5UZY9ow`。`00-まず読む.txt` に「**trk273 が正・trk272 の LETTER は使わない**」と明記。trk272 の束は履歴として残置。
  - **`/trk/` に当てる版は保留**のまま（trk219・LETTER のお返事待ち）。

- **📄 trk272：README を今の姿に・実機の項目を 1 枚に・`/trk/` の許諾の文面（2026-11-03）**：記録＝[`VIEWER-TRK272-2026-11-03.md`](VIEWER-TRK272-2026-11-03.md)、洗い出し＝[`PLAN-TRK272-2026-11-03.md`](PLAN-TRK272-2026-11-03.md)、実機の記入式＝[`DEVICE-CHECK-TRK265-271-2026-11-03.md`](DEVICE-CHECK-TRK265-271-2026-11-03.md)、Skin 側への許諾のお願い＝[`LETTER-TRK273-2026-11-03.md`](LETTER-TRK273-2026-11-03.md)（trk273 で差し替え）。**アプリ本体（`js/*`・`css/*`）は 0 バイト**＝文書と README だけの回。
  - **ZIP 同梱の README を丸ごと書き直した**（`release/README-standalone.txt`）：見出しが **trk233** のまま **39 版**古かった。**trk272** に・スキン **77 種**・Wizard 24 種・端末 ⌨・trk255〜trk272 を 1 行ずつ・確かめたことを **994 → 1548 pass** に・ソースの URL を**個人名義から `Trk-Nexus/trk`** へ・外側の案内を `README-まず読む-*.txt` から **`00-まず読む.txt`／`SHA256SUMS-*.txt`** に。
  - **実機の項目を 1 枚に**（`docs/DEVICE-CHECK-TRK265-271-2026-11-03.md`）：7 本に散らばっていた trk265〜trk271 の未確認（1-5b・1-1・2-1・3-1・1-8・4-1／A-1〜A-4／C-1〜C-8／D-1〜D-5／E-1〜E-6／F-1〜F-5／G-1〜G-5）を **38 項目**に。**必須は 8 件だけ**（いちばん壊れやすい 📌 の小窓）。**重複**（E-6＝G-4）は 1 つにまとめ、**もう意味が変わった 3 件（C-5・D-2・D-4）は「取り下げ」として表に残した**（消すと前の記録と食い違うため）。
  - **`/trk/`（安定版）は trk219 のまま動かさない（※以前 trk246 と書いたのは誤り。trk290 の再チェックで確認）**。UX 改修案が未定なので、先方（`Trk-Nexus/trk-Avatar-Library`）に **A〜D の選択式**で許諾をお願いした：**A** 当てる版（trk272／条件つき／待つ）・**B** 触ってよい範囲（`cli` の鍵・`cat` の語・目録の項目・既定）・**C** 増やすときの運用（知らせるだけ／許諾をもらう）・**D** 差し戻しの条件。**返事の雛形**つき。期限は設けず、**お返事まで `/trk/` は trk246 のまま**。
  - **気づいた穴（直した）**：trk271 の配布記録で HANDOFF に **64 桁の sha256 をそのまま**書いていた（trk223 の F2 に違反・`tests/trk223-review.test.mjs` が落ちる）。**`0576fbdc…db469108` に短縮**して解消。ZIP の完全なハッシュは**外側の `SHA256SUMS-*.txt` と `00-まず読む.txt`** に置く（ZIP の中の文書には書かない）。
  - 版：`trk-build=trk272`／`CACHE="trk-v2026.11.03-trk272"`。`npm run check` **1548 pass / 0 fail**・`check-repo` 0 failure。**新しい保存キー 0**。
  - **配布（2026-11-03）**：Drive の `trk-PWA-trk272-READMEと実機チェックと許諾-2026-11-03`（`1V6Rnlo1OR6-tv3jb9D0js8318Cn7xGk7`）に 7 本＝`trk-standalone-2026-11-03-trk272.zip`（354 ファイル・7,651,716 B・sha256 `183860a4…dc91fdb9`）・`SHA256SUMS-trk272-2026-11-03.txt`・`DEVICE-CHECK-TRK265-271-2026-11-03.md`・`LETTER-TRK272-2026-11-03.md`（trk273 で差し替え）・`VIEWER-TRK272-2026-11-03.md`・`PLAN-TRK272-2026-11-03.md`・`00-まず読む.txt`。**ZIP を展開して中身も確認**（`trk-build=trk272`・`CACHE="trk-v2026.11.03-trk272"`・`README.txt` の見出しが trk272・`docs/DEVICE-CHECK-…` と `docs/LETTER-TRK272-…` が入る・REF が 40 桁で埋まっている）。Drive の `sha256Checksum` も一致。

- **🧙 trk271：Skin 側から届いた 3 ファイル（目録・生成物・検査の道具）を受ける（2026-11-03）**：記録＝[`VIEWER-TRK271-2026-11-03.md`](VIEWER-TRK271-2026-11-03.md)、洗い出し＝[`PLAN-TRK271-2026-11-03.md`](PLAN-TRK271-2026-11-03.md)、Skin 側へ返す文書＝[`SKIN-RETURN-TRK271-2026-11-03.md`](SKIN-RETURN-TRK271-2026-11-03.md)。元は Drive の `trk-PWA-trk269-端末の定番とWizardのスキン-2026-11-03`（`1eAfroK58tbRC6aoAv32-vonIz-AqFNT-`）に **10:43** 付けで置かれた 3 本＝`catalog-skins-trk269-2026-11-03.json`（`1gDErPkBO_LhNeGAeGQCAsdaEER0nFNLt`・361,311 B）・`js-skins-wizard-trk269-2026-11-03.js`（`1gjchGBsBVe2-9oyRK2UPS7nh2jR6bMXp`・26,480 B）・`check-cli-skin-trk269-v2.mjs`（`1Qy0GGTjs8C45GXRhEqyEL_kRgSP84EL7`・10,469 B）。
  - **届いた目録は main と同一**（`trk-Avatar-Library` の `catalog/skins.json` と sha256 `b0591370…8bbf48d6` が一致・253 種・wizard 24・`cli` 12）。**スキンの値は 1 つも変えていない**（trk270 の 24 種のまま）。今回は**受け口**の回。
  - **読み口を 1 か所に**：`tools/lib/skin-catalog.mjs`（新規）が **目録 JSON／スキン 1 枚／パック `{skin:…}`／生成物 `.js`** の 4 つを同じ配列にする。`.js` は **`vm` で評価**（`require`・`fetch` は渡さない・2 秒で打ち切り）・ESM の `export` は落として読む・**見分けは拡張子ではなく中身**（読み損ねたらもう一方でもう一度だけ試す）。
  - **`tools/import-skin-catalog.mjs` v3**：共通の読み口へ。**`.js` からでも JSON と同じバイト列**（テストで固定）。`--cat`／`--cli-only`／`--out`／`--check` はそのまま。
  - **`tools/check-cli-skin.mjs` v3**：`.js` の目録を受ける・`--catalog` で「名乗るものだけ」を強制・**`import` して使える**（`validateSkin`／`checkList`／`reasonFromErrors`・`main` は外に出さない）・外部 URL は `notes`（落とさない）。**終了コードの意味は変えない**（0／1／2）。
  - **先方 v2 との見立ての差**：同じ目録で**先方 24/24 OK ／ こちら 17 OK・7 NG（10 件）**。差は**測る行**で、先方は `text`・`muted` × `panel`・`field` だけ。こちらは `text`／`button`・`onAccent`／`accent`・`accentInk`／`panel`・`game.miss`／`field`（3:1）も測る。NG は `alchemy`・`cauldron`・`hermetic`・`necromancer`・`sudo`・`tmux`・`void`（**生の値**の話で、本体は取り込み時に寄せてあるので 77 種すべて合格）。
  - 見張り：`tests/trk271-skin-catalog-formats.test.mjs` **11 件**。`npm run check` **1548 pass / 0 fail**。cache は **`trk-v2026.11.03-trk271`**。
  - **本体（`js/*`）の変更 0 バイト・新しい保存キー 0**。`TRK_PWA_REF` は **`8d17a1a938c53f1f19e9559ca626990d4ea0e22a`**。
  - **`/trk/` に当てる版は保留**のまま（Skin 側の応答後）。
