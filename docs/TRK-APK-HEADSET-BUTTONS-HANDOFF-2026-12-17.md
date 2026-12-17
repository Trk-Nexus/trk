# 引き継ぎ：イヤホンの物理ボタン（Shokz OpenRun Pro 2 基準）パッチの適用

作成日：2026-12-17
宛先：`Trk-Nexus/trk-apk` の作業セッション（下流）
対象：`apk-headset-buttons.patch`（1 コミット）
上流の状況：**`Trk-Nexus/trk` PR #148 はマージ済み**（`main` = `fa56217`）

## 1. 要点

- **パッチは採用可**。`git am` でクリーンに当たり、ブラウザー smoke は**新設の `smoke:buttons` を含む 6 本すべて成功**。
- 直る不具合は 2 つ。**①次／前が「再生／一時停止」になっていた**、**②プレイヤーの外で「次」を押すと曲が替わって止まった**。
- 残るのは **Android 実機（OpenRun Pro 2）での確認**と **CI の `build-apk`（`TrkMediaKeysTest`）** だけ。
- 上流 `trk` に `trk370`（受け口の奪い合いの解消）が入った。**この適用には必須ではない**。
  submodule を上げるかは実機確認のあとで判断してよい（上げても smoke が通ることは確認済み）。

## 2. 渡すもの

| もの | 置き場所 |
|---|---|
| `apk-headset-buttons.patch` | Google Drive（`apk-headset-buttons.patch`・2026-12-17） |
| 検討と検証の記録 | 上流 `trk` の `docs/TRK-APK-HEADSET-BUTTONS-REVIEW-2026-12-17.md` |
| smoke の立て方 | Drive「smoke環境の立て方-2026-12-17.md」／`trk-apk/docs/SMOKE-TESTS.md` |

**前提（この 3 つが揃っていないと `git am` は通らない）**

1. `trk-apk` の `main` が `0a4ed8e`（PR #29 マージ後）
2. submodule `trk` が `4c3c5fb`
3. 作業ツリーがクリーン

## 3. 何を直しているか

| # | 症状 | 原因 | パッチの直し方 |
|---|---|---|---|
| ① | 2 回押し（次）・3 回押し（前）・通知の次／前・シークが、すべて再生／一時停止になる | 上流 `js/media-player-mode.js` が後から `window.TrkMediaDispatch` を自分の関数で上書きし、`toggle/play/pause` 以外を `toggle` に読み替える。APK ブリッジが先に置いた受け口は捨てられる | `native-bridge.js` が受け口を accessor で固定し、上流の関数は `toggle/play/pause` の判断にだけ使う。ネイティブは「どのキーが押されたか」（`hwkey`）だけ送る |
| ② | プレイヤーの外で「次」を押すと、曲が替わって**止まる** | ステージングの `apkSessionSongNoAuto()` / `apkGoNextNoAuto()` が曲を選ぶだけで再生しない | 押したときに鳴っていたか（`wasPlaying`）を覚え、新しい曲でも鳴らし続ける（ゲームは始めない） |

**ボタンの割り当て**（`window.TrkApkButtons`・`localStorage` の `trk_apk_buttons`）

| 操作 | 届くキー | 既定（`shokz-orp2`） | `standard` |
|---|---|---|---|
| 多機能ボタン 1 回 | PLAY(126) / PAUSE(127) / PLAY_PAUSE(85) / HEADSETHOOK(79) | いまの状態の逆 | キーどおり |
| 2 回 | NEXT(87) | 次の曲 | 次の曲 |
| 3 回 | PREVIOUS(88) | 前の曲 | 前の曲 |
| 早送り／巻き戻し（他機種） | 90 / 89 | 10 秒進む／戻る | 同じ |
| 音量＋／− | （届かない） | 端末の音量（AVRCP 絶対音量） | 同じ |
| 多機能ボタン長押し | （届かない） | 音声アシスタント | 同じ |

カスタムはキーごとに `toggle` / `play` / `pause` / `nexttrack` / `previoustrack` / `restartorprevious`（3 秒以内なら前の曲） /
`seekforward` / `seekbackward` / `none` から選べる。**通知・ロック画面のボタンは割り当ての影響を受けない。**

## 4. 適用手順

```sh
cd trk-apk
git status --short && git log -1 --oneline        # クリーン／0a4ed8e を確認
git submodule update --init
git apply --check /path/to/apk-headset-buttons.patch
git am /path/to/apk-headset-buttons.patch         # 失敗したら git am --abort で戻す
npm ci
npm run prepare:mobile                            # ここで落ちたらアンカーずれ（§6）
npm run test:bridge                               # all tests passed
npm run smoke:buttons                             # 新設。SMOKE_CHROME が要る（下記）
npm run smoke:upstream && npm run smoke:mobile && npm run smoke:playback && npm run smoke:stability && npm run smoke:presets
git status --short                                # mobile-web/ や node_modules が混ざっていないこと
```

ブラウザーが無い環境は Drive の「smoke環境の立て方-2026-12-17.md」の手順で（`@sparticuz/chromium@141` を
一時領域に展開し、`SMOKE_CHROME` と `LD_LIBRARY_PATH` を通す）。CI は `/usr/bin/google-chrome` を使う。

`smoke:buttons` は `package.json` の `smoke:buttons` と `.github/workflows/smoke.yml` のステップが
**同時に入っている**ことが前提（どちらもパッチに含まれる）。

## 5. 検証済み／未検証

**検証済み（ブラウザー、2026-12-17）**

- `prepare:mobile`：OK（`staged from trk@4c3c5fb`）
- `test:bridge`：`all tests passed`
- `smoke:buttons`：OK — OpenRun Pro 2 プロファイル、標準、カスタム（`none` で何もしない）、通知の次、
  プレイヤー内の次（鳴り続ける）、保存、設定 UI、`bugcheck buttons`
- `smoke:upstream` / `smoke:mobile` / `smoke:playback` / `smoke:stability` / `smoke:presets`：すべて OK
- 受け口の実挙動（ステージング済みの実ファイルを切り出して実行）：
  パッチ無しではイヤホンの「次」が `toggle` に化け、パッチ有りではブリッジへ届く

**未検証（ここが依頼したい範囲）**

- **Android 実機**（OpenRun Pro 2 と Android）。ブラウザー smoke は AVRCP も WebView も通らない
- **`TrkMediaKeysTest`**：JDK が無い環境だったためローカル未実行。CI の `build-apk` で確認

## 6. 失敗したときの見かた

| 症状 | 見るところ |
|---|---|
| `git am` が失敗 | `git am --abort` で戻す → `main` が `0a4ed8e` か、submodule が `4c3c5fb` か、`git apply --check` の出力 |
| `prepare:mobile` が `Upstream ... changed` で落ちる | `tools/prepare-mobile-web.mjs` のアンカー（上流の該当行）。上流の版が変わっていないか |
| `smoke:buttons` が `Run npm run prepare:mobile first` | ステージング前。`mobile-web/index.html` が無い |
| `smoke:buttons` の `nextChanged` などが false | 受け口が上書きされている（`bugcheck buttons` と `[trk-media] dispatch` のログ）、または `video` が無い |
| 実機でキーが届かない | 別のアプリが音楽操作を持っている／Bluetooth の接続。trk! で一度再生してから押す。`bugcheck buttons` が空なら届いていない |

## 7. 実機でお願いしたいこと（5 分＋α）

1. 曲を流す（プレイヤーは閉じたまま）→ ⌨ で `bugcheck buttons` を開き、**まだ空**なのを確認。
2. イヤホンで **1 回押し → 止まる**、もう 1 回 → 鳴る。
3. **2 回押し → 次の曲が鳴り続ける**、**3 回押し → 前の曲**。
4. 電源ボタンで画面を消してから、2・3 をもう一度。プレイヤーを開いても 2・3 をもう一度。
5. **通話・通知のあとの自動再開で勝手に止まらないか**（既定は「押すたびに逆」なので、ここだけ要注意）。
   おかしければ設定を「標準」に切り替えて切り分け。
6. **音量＋／− が端末の音量のまま**（アプリ内スライダーと連動しないのが正しい）。
7. 有線 1 ボタンのイヤホンと、通知の「次へ／前へ」も一度ずつ。
8. `bugcheck buttons` の出力（プロファイル・割り当て・直近 20 件のキーコード → 実際にした操作）を共有。

キーコードの見かた：`126`PLAY / `127`PAUSE / `87`次 / `88`前 / `85`PLAY_PAUSE / `79`HEADSETHOOK /
`90`早送り / `89`巻き戻し。**これ以外（例：`85` だけ）なら、その機種に合わせて既定を見直します。**

## 8. 任意の堅牢化（必須ではない）

実機で症状が出たとき、または読み込み順を変えるときに。

1. **先に居た受け口を捨てている**：`apk/js/native-bridge.js` の `let upstreamDispatch = null;` を、
   読み込み時点の `window.TrkMediaDispatch` から引き継ぐ（`apkDispatch` 自身は掴まない）。
2. **設定パネルのリスナー**：`apk-ux.js` の `addEventListener("trk-apk-buttons", syncButtons)` は
   `injectSettings()` ごとに増える。パネルを作り直す変更をするなら付け替えにする。
3. **「鳴らし続ける」の play は 1 回だけ**：端末で読み込みが遅いと鳴らないことがある。数回まで試す。

## 9. マージとロールバック

- マージは CI（`browser-smoke`・`build-apk`）と実機の結果を見てから。
- ロールバックはこの 1 コミットを revert すれば元に戻る（ネイティブは `hwkey` を送らなくなり、
  従来どおり `toggle` / `nexttrack` を直接送る形に戻る）。
- **submodule の更新**：上流 `trk` は `fa56217` 以降に `trk370` を含む。上げると `window.TrkMediaDispatch` の
  受け渡しが上流側でも安全になる（下流の挙動は変わらない）。上げる場合は `prepare:mobile` と
  smoke 一式をセットで実行すること。

## 10. 報告テンプレート

```text
検証日 / 担当:
APK のコミット / ビルド種別:
端末 / Android / WebView:
イヤホン（機種・接続）:
1 回押し（停止→再生）:
2 回押し（次の曲・鳴り続ける）:
3 回押し（前の曲）:
画面オフ / プレイヤー内:
通話後の自動再開:
音量＋／−:
有線 1 ボタン / 通知の次・前:
bugcheck buttons の出力:
気づいたこと:
```
