# イヤホンの物理ボタン（Shokz OpenRun Pro 2 基準）パッチの検討と適用

作成日：2026-12-17
対象：`apk-headset-buttons.patch`（trk-apk main `0a4ed8e` 向け・1 コミット）
資料：`イヤホンのボタン-2026-12-17.md`（パッチ作者の記録）、`docs/TRK-APK-PLAYBACK-STABILITY-HANDOFF-2026-12-17.md`（同じ日の下流作業）

## 先に結論

- **採用可。** trk-apk `main`（`0a4ed8e`、submodule `trk` = `4c3c5fb`）に `git am` でクリーンに当たり、
  ステージング（`npm run prepare:mobile`）も通る。patch の前提はこのチェックアウトの基点コミットと一致している。
- **原因 2 つは上流・下流のコードで裏づけられた。** どちらも「今回のパッチ」で直る向きで、
  直し方（ネイティブはキーだけ送る／何をするかは JS の割り当てが決める）も妥当。
- **実害のある欠陥は見つからなかった。** ただし堅牢化したい点が 3 つある（§4。入れなくても動く）。
- **上流 `trk` は原則そのままでよい。** ただし原因①の土台（受け口の上書き）だけは `trk370` として直した（§5）。
  下流パッチと競合しないこと・サブモジュールを上げてもステージングが壊れないことは確認済み。
- **ブラウザー smoke は全項目通過**（2026-12-17、Drive の「trk-apk UX・smoke 検証手順書」の手順で実走）。
  上流 PR #148 の CI（`check`）も通過。
- **未了：** Android 実機（OpenRun Pro 2）と `TrkMediaKeysTest`（JDK が要る）。§3・§7。

## 1. 原因の確認

### ① 次へ／前へが「再生／一時停止」になっていた

上流 `js/media-player-mode.js`（`4c3c5fb`）は次の 2 行で受け口を握っている。

```js
const DISPATCH_ACTIONS = ["toggle", "play", "pause"];                    /* 1128 行 */
const act = DISPATCH_ACTIONS.includes(action) ? action : "toggle";      /* 1140 行 */
window.TrkMediaDispatch = action => mediaDispatch(action);               /* 1168 行 */
```

APK のブリッジ（`apk/js/native-bridge.js`）は index.html の **先頭**（`native-bridge.js` 2581 行目）で読み込まれ、
上流（`media-player-mode.js` 2669 行目）は **後**に読み込まれる。したがって上流の 1168 行目が
ブリッジの受け口を捨て、以後ネイティブからの `nexttrack` / `previoustrack` / `seek*` は
1140 行目で `toggle` に読み替えられる＝2 回押し（次）・3 回押し（前）・通知の次／前・シークが
すべて再生／一時停止になっていた。パッチ作者の説明と一致する。

| 届いた操作 | 上流 `4c3c5fb` の扱い | 期待 |
|---|---|---|
| `nexttrack`（2 回押し） | `toggle` | 次の曲 |
| `previoustrack`（3 回押し） | `toggle` | 前の曲 |
| `seekforward` / `seekbackward` | `toggle` | 10 秒進む／戻る |
| `toggle` / `play` / `pause` | そのまま | そのまま（trk330 のまま） |

### ② プレイヤーの外で「次」を押すと、曲が替わって止まった

`trk-apk` のステージング（`tools/prepare-mobile-web.mjs`）が上流へ当てている
`apkSessionSongNoAuto()` / `apkGoNextNoAuto()` が、曲を選ぶだけで再生を始めていなかった。
今回のパッチは、押したときに鳴っていたか（`wasPlaying`）を覚えておき、新しい曲でも鳴らし続ける。
ゲームは始めない（`noAutoGameFromHw` の意図はそのまま）。

## 2. パッチの実装をどう見たか

| 論点 | 判断 | 理由 |
|---|---|---|
| 受け口を accessor（getter/setter）で固定 | 妥当 | 上流が後から代入しても捨てられず、上流の関数は `upstreamDispatch` に退避できる。代入順（2581 → 2669）で確実に捕まることを実物で確認 |
| ネイティブはキーだけ送る（`hwkey`） | 妥当 | 機種ごとのキーの違いを JS 側の 1 か所で吸収できる。ネイティブの分岐が減る |
| 既定（`shokz-orp2`）で PLAY／PAUSE も `toggle` | 妥当 | 本体が覚えている再生状態がずれると「鳴っているのに PLAY が届く」ため、押すたびに必ず逆にする方が確実。`standard` でキーどおりに戻せる |
| 通知・ロック画面は割り当ての影響を受けない | 妥当 | `MediaSession.Callback.onSkipToNext()` は今までどおり `nexttrack` を直接送る。`hwkey` は物理キーの経路だけ |
| 音量＋／−は割り当てられない | 正しい | AVRCP の絶対音量として Android が端末の音量を直接変える。アプリにはキーとして届かない |
| ゲーム中の扱い | 維持されている | `toggle`／`play`／`pause` は `upstreamDispatch` 経由なので、`dispatchPlan` の「遊んでいる最中はプレイ側へ」「自動再開の取り消し」はそのまま効く |
| 設定の保存先 `localStorage` の `trk_apk_buttons` | 妥当 | APK 固有設定（`TrkApkUiPrefs`）と同じ流儀。上流の `core.settings` を汚さない |

## 3. この環境で確かめたこと

- `git am`：`0a4ed8e` にクリーン適用（10 ファイル、+305/−34、1 コミット）。`git apply --check` も OK。
- `node --check`：`native-bridge.js` / `apk-ux.js` / `apk-presets.js` / `tools/prepare-mobile-web.mjs` /
  `tools/smoke-headset-buttons.mjs` すべて構文 OK。
- `npm run prepare:mobile`（ステージング）：成功。`index.html` は `native-bridge.js`(2581) →
  `media-player-mode.js`(2669) → `apk-ux.js`(末尾) の順で、`<video id="video">` も存在。
- **受け口の実挙動**（ステージング済みの実ファイルから該当部分を切り出して実行）：

| 構成 | イヤホンの「次」 | 上流 `mediaDispatch` に届いた操作 |
|---|---|---|
| パッチ無し + 上流 `4c3c5fb` | ブリッジへ届かない | `nexttrack`（＝実際は `toggle` に読み替え／不具合） |
| パッチ無し + 上流 `trk370` | ブリッジへ届く | 呼ばれない |
| パッチ有り + 上流 `4c3c5fb` | ブリッジへ届く | 呼ばれない（`hwkey` → `nexttrack`） |
| パッチ有り + 上流 `trk370` | ブリッジへ届く | 呼ばれない |

  パッチ有りのとき `hwkey: play(pause)` は `toggle` として `upstreamDispatch` に渡り、
  `hwkey: volume_up` は無視（`none`）されることも確認。
### ブラウザー smoke（Drive の手順書どおりに実走）

Drive の **「trk-apk UX・smoke 検証手順書（レビュー用）」** と `trk-apk/docs/SMOKE-TESTS.md` の手順に従い、
一時領域の `trk-apk`（`0a4ed8e` + パッチ）で全 smoke を実行した。ブラウザーはリポジトリに入れず、
`@sparticuz/chromium@141` を展開して使う（同手順書の方針どおり）。

```sh
git clone --recurse-submodules https://github.com/Trk-Nexus/trk-apk && cd trk-apk
git am apk-headset-buttons.patch
npm ci && npm run prepare:mobile && npm run test:bridge
# ブラウザー（npm 依存としては入らない）
npm i --no-save @sparticuz/chromium@141
#   bin/al2023.tar.br を brotli 展開して /tmp/al2023 へ（共有ライブラリ）
export SMOKE_CHROME=/tmp/chromium
export SMOKE_CHROME_ARGS='["--no-sandbox","--disable-dev-shm-usage"]'
export LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp
npm run smoke:buttons && npm run smoke:upstream && npm run smoke:mobile \
  && npm run smoke:playback && npm run smoke:stability && npm run smoke:presets
```

| 実行 | 結果 |
|---|---|
| `prepare:mobile` | OK（`staged from trk@4c3c5fb`） |
| `test:bridge` | `all tests passed` |
| `smoke:buttons`（新設） | **OK**：OpenRun Pro 2 プロファイル・標準・カスタム、通知の次、bugcheck buttons |
| `smoke:upstream` | **OK**：起動エラー 0・未解決 0・譜面 10・実音声解析 10・オフライン安全 |
| `smoke:mobile` | **OK**：起動、ブリッジ注入順、模擬メディア状態・操作、スキン |
| `smoke:playback` | **OK**：実音声でボタンの停止／再開、裏での継続、位置の戻し |
| `smoke:stability` | **OK**：速度の維持、安定音声、再生健康ログ |
| `smoke:presets` | **OK**：`debug trk1`、取り消し、設定の再読込 |

**上流 trk370 を取り込んだ場合も同じ一式を再実行**（submodule の `js/media-player-mode.js` を差し替えて staging）。
`smoke:buttons` / `smoke:mobile` / `smoke:playback` / `smoke:stability` すべて OK ＝ サブモジュールを上げても
下流の挙動は変わらない。

- **未実行：** `TrkMediaKeysTest`（JDK が無い。CI の `build-apk` で走る）。
  **Android 実機は未確認**（ブラウザー smoke は WebView でも AVRCP でもない）。

## 4. 任意の堅牢化（入れなくても動く）

**(a) 先に居た受け口を捨てている。** `native-bridge.js` は `let upstreamDispatch = null;` から始めるため、
もし読み込み順が逆（将来のステージング変更・別の埋め込み）になると上流の関数を失い、
ゲーム中の「プレイ側へ渡す」が効かなくなる。1 行で防げる。

```js
/* apkDispatch を定義する前 */
const priorDispatch = typeof window.TrkMediaDispatch === "function" ? window.TrkMediaDispatch : null;
let upstreamDispatch = priorDispatch;
/* apkDispatch を定義したあと（ブリッジが二重に読まれても自分を掴まない） */
if (upstreamDispatch === apkDispatch) upstreamDispatch = null;
```

**(b) 設定パネルのイベントが増え得る。** `apk-ux.js` の `addEventListener("trk-apk-buttons", syncButtons)` は
`injectSettings()` が呼ばれるたびに積まれる。今は `trkApkUxBox` の guard があるので実害は無いが、
パネルを作り直す変更を入れるなら付け替えにしないと古い select を掴み続ける。

**(c) 「鳴らし続ける」は 1 回だけ play を投げる。** `apkSessionSongNoAuto()` / `apkGoNextNoAuto()` の
`go()` は最初の `TrkMediaDispatch("play")` で終わる。端末で新しい曲の読み込みが遅いと
`videoReady` でも再生が始まらないことがある。数回まで試す（例：`if (++tries < 3) setTimeout(go, 250)`）と安全。

いずれも**必須ではない**。実機で症状が出たら入れる、で足りる。

## 5. 上流 `trk` で直したこと（trk370）

原因①の土台は上流にある。「上流が受け口を無条件に置き換え、扱わない操作を `toggle` に読み替える」ため、
外側（APK のブリッジ）の関数が捨てられる。下流の accessor はこれを回避しているが、
上流側でも**先に置かれた受け口を捨てない**ようにした（`js/media-player-mode.js`）。

- 上流が扱う操作（`toggle` / `play` / `pause`）は今までどおり `mediaDispatch`。
- 上流が扱わない操作（次へ／前へ・シーク）は、先に居た関数へ渡す。渡せないときは従来どおり `toggle`。
- 二重に読み込まれても自分へは委譲しない（無限ループの保険）。
- テスト：`tests/trk370-media-dispatch.test.mjs`（5 件。外側なし／外側あり／例外／二重読み込み／窓口は 1 か所）。
  `tests/trk330-apk-feedback.test.mjs` の「窓口は 1 つ」の検査を新しい形に更新。
- `npm run check`：全通過（2635 tests）。

**下流への影響：** 今日の `trk-apk`（submodule `4c3c5fb`）には入らない。パッチを当てた `trk-apk` では
`toggle`／`play`／`pause` しか通り道が無いので**挙動は変わらない**（上表の 3・4 行目が同じ）。
submodule を上げたときにステージングが壊れないことも、`trk` を差し替えて `prepare:mobile` を走らせて確認した
（`apkSessionSongNoAuto` / `apkGoNextNoAuto` の当て込みはそのまま成功）。
効果が出るのは「パッチを当てていない trk-apk」と「将来の別の埋め込み」に対して。

## 6. 適用手順（trk-apk 側）

```sh
# trk-apk リポジトリ内・main が 0a4ed8e であることを確認してから
git status --short && git log -1 --oneline
git submodule update --init
git apply --check /path/to/apk-headset-buttons.patch
git am /path/to/apk-headset-buttons.patch          # 失敗したら git am --abort で戻す
npm run prepare:mobile                              # staging（アンカーがずれたらここで落ちる）
npm run smoke:buttons                               # Chrome と SMOKE_CHROME が要る
npm run smoke:upstream && npm run smoke:mobile && npm run smoke:playback && npm run smoke:stability
```

`git am` を失敗させないための前提は 3 つ。**submodule が `4c3c5fb`**、**`main` が `0a4ed8e`**、
**作業ツリーがクリーン**。`smoke:buttons` は新しい `tools/smoke-headset-buttons.mjs` を使うので、
`package.json` の `smoke:buttons` と `smoke.yml` のステップが同時に入っていること（パッチに含まれる）。

## 7. 実機での確かめ方（OpenRun Pro 2）

パッチ作者の手順（`イヤホンのボタン-2026-12-17.md` の 6 章）に、次の 4 点を足して見る。

1. **通話・通知のあとの自動再開で勝手に止まらないか。** 既定の `toggle` は「押すたびに逆」なので、
   端末が PLAY を送ってくる経路（フォーカス復帰など）があると逆に止まる可能性がある。
   そうなったら「標準」に切り替えて切り分け、`bugcheck buttons` のキーコードを添えて報告する。
2. **音量＋／− が端末の音量のままか。** アプリ内の音量スライダーと連動しないのが正しい。
3. **画面オフ・他アプリ・プレイヤー内／外の 4 通りで 2 回押し／3 回押し。** 曲が替わって**鳴り続ける**こと。
4. **有線 1 ボタン（PLAY_PAUSE / HEADSETHOOK）** と、通知の「次へ／前へ」。
   通知は割り当ての影響を受けない（`standard` にしても同じ）ことを確認。

`bugcheck buttons` の出力（プロファイル・割り当て・直近 20 件のキーコード）を共有してもらう。
126／127／87／88 以外（85 だけ、など）なら、その機種に合わせて基準を見直す。

## 8. 未了・次の候補

- **Android 実機での確認**（この文書では未実施）。§7 の 4 点。ブラウザー smoke では原理的に届かない範囲。
- **`build-apk` の `TrkMediaKeysTest`**：ローカルに JDK が無いため、CI の結果で確認する。
- **PR**：`apk-headset-buttons.patch` を trk-apk の作業ブランチへ取り込み、レビューと CI を見てからマージする。
- **上流 trk370**：このブランチの変更をマージしたあと、`trk-apk` の submodule を上げるかは別途判断
  （§5 のとおり急ぐ必要はない。上げるなら staging と smoke 一式をセットで）。
- **任意の堅牢化 (a)(b)(c)**：実機で症状が出たとき、または読み込み順を変えるときに。
