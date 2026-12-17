# trk-apk 再生安定化の下流反映手順

作成日：2026-12-17  
対象：レビュー「apk版は曲の再生途中で音が速くなったりスムースに再生されない」への対応  
関連資料：`再生の安定化-2026-12-17.md`、`pr27-playback-stability.patch`、`trk-369-player-rate.patch`

## 先に結論

- **途中で再生が速くなる原因**は上流 `js/speed.js` の問題です。プレイヤーが通知・イヤホン・ロック画面などから再開すると、ゲーム用の `settings.rate` がメディアプレイヤーの `playbackRate` に書き込まれていました。上流では `trk-369-player-rate.patch` の修正を取り込みます。
- **音飛び**は現時点でコード上の単一原因を特定できていません。APKでは `pr27-playback-stability.patch` により、音の安定性を優先する任意設定（初期OFF）、再生状態の記録、およびヘッドレス smoke を追加します。実機での再生確認は別途必要です。
- このチェックアウトは上流 `trk` リポジトリです。`trk-apk` の作業ツリーはここにはなく、GitHub PR の merge 操作も行っていません。この文書は下流作業者向けの適用・確認手順です。

## パッチごとの適用先と目的

### A. `trk-369-player-rate.patch` — 上流 trk

適用先：上流 `trk` の該当するベース（パッチの前提コミットは `65da2db`）。

内容：
- `js/speed.js` は、選曲プレビューだけにゲーム速度を適用する。
- プレイヤーで再生した曲は、一時停止・再開やプレイヤーを閉じた後にも再生速度を上書きしない。
- 曲を読み込み直した場合はプレビュー扱いに戻す。
- 速度バーの変更も、再生中の選曲プレビューだけを対象とする。
- `tests/trk369-player-rate-resume.test.mjs` に再開・閉じた後の再開・曲再読み込みなどの回帰テストを追加する。

このArena作業ツリーには、パッチの変更（`js/speed.js` と上記テスト）がすでに適用されています。上流ブランチへ反映する際は、同じ変更を二重に `git am` しないでください。上流の作業ブランチが別の場合は、`git apply --check` で状態を確認してから適用してください。

### B. `pr27-playback-stability.patch` — trk-apk の PR #27 ブランチ

このパッチは **APKリポジトリ向け**であり、上流 `trk` へそのまま適用するものではありません。パッチ内は2コミットで構成されています。

1. `apk-presets.js` のデバッグプリセット保存レース修正、`smoke-apk-presets` の決定的な検査、および未使用の `window.__trkMediaHandlers` 公開の削除。
2. APK内でのtrk369 backport（上流submoduleが古い間の staging `speed.js` 対応）、安定音声設定、再生状態診断、安定性 smoke の追加。

**適用時の注意：** 添付パッチはPR #27 ブランチ（資料に記載されたブランチ先頭 `691b414`）を前提にしています。trk-apk のPR #27作業ブランチを確認し、その履歴・差分が前提に合うことを確認してから使ってください。異なる履歴へ無理に適用せず、`git am --3way` でも競合内容を確認し、上流または既存のAPK変更を壊さないことを確認します。作業前にブランチ名と `git status` を確認し、クリーンな作業ツリーで行います。

```sh
# trk-apk リポジトリ内。必ずPR #27用の作業ブランチで実行する。
git status --short
git log -1 --oneline
# patch ファイルの保存場所は環境に合わせる。先に適用可能性を確認。
git apply --stat /path/to/pr27-playback-stability.patch
git apply --check /path/to/pr27-playback-stability.patch
# パッチはメール形式の2コミット。通常は git am で適用する。
git am /path/to/pr27-playback-stability.patch
```

`git apply --check` は `git am` の適用可否そのものを保証しません。`git am` が失敗したら、理由を確認し、未解決状態を放置せず `git am --abort` で戻してから差分を検討します。変更がすでにブランチに入っている場合は再適用せず、コミット内容とファイル差分を確認してください。

## APK側の変更・利用者への説明

### 音の安定を優先する設定

- 設定名：**音の安定を優先する**（APK内の設定UIに追加）。
- 初期値：OFF。ユーザーがONにした場合、次回起動から Web Audio `AudioContext` を `latencyHint: "playback"` で生成し、音声出力の余裕を増やします。
- エフェクト、アンプなどでWeb Audio経路を使う場合、負荷の高い端末・画面OFF中のバッファ不足による音飛びが改善する可能性があります。
- 音楽再生を優先する代わりに遅延が増える可能性があります。リズムゲームでは判定タイミングに影響するため、実機検証の前に全員の既定値をONへ変更しないでください。
- 設定は診断・切り分けのための選択肢であり、あらゆる音飛びを確実に解消する保証ではありません。

### `bugcheck playback` の診断記録

APKのCLIで `bugcheck playback` を実行すると端末内の直近の再生健康記録を表示します。`bugcheck playback clear` は記録を消去します。記録は直近200イベントに制限され、送信機能はありません。必要時にユーザーが内容またはスクリーンショットを明示的に共有します。

代表的なイベント：
- `drift`：時計と再生位置の進み方が15%以上ずれる。
- `jump`：アプリ自身のシーク以外で再生位置が1.5秒以上飛ぶ。
- `pause(unasked)` / `resume(auto)`：アプリが要求していない停止と自動再開。
- `waiting` / `stalled`：メディア読み込みの停滞。
- `restore`：バックグラウンド復帰時に再生位置を復元。
- `rate`、`ac`、`vis`、`screen`：再生速度、AudioContext状態／遅延、表示状態、アプリ画面の診断情報。

このログには再生状態の時刻やメディア状態が含まれ得ます。共有をお願いする場合は、個人情報や不要な曲情報を含まないことを先に説明し、共有は任意であることを明記してください。

## 下流での確認手順

### CI・ヘッドレス

`pr27-playback-stability.patch` 内の `package.json` とworkflow変更に従い、従来のbridge・upstream・mobile・playback・preset smokeに加えて、`smoke:stability` がCIで実行されることを確認します。

少なくとも以下を確認します。
1. プレイヤーでのtoggle停止→再開で速度が1のまま。
2. hidden（バックグラウンド）から再開しても速度が変わらない。
3. プレイヤーを閉じた後、通知・イヤホンから再開しても速度が変わらない。
4. 安定音声設定ONが次回起動から適用される。
5. playback health log が記録・表示・消去できる。
6. `debug trk1` のプリセットと既存の `smoke:presets` が通る。

上流のtrk369変更をsubmodule更新としてAPKへ取り込んだ後は、staging側のtrk369 backportが二重適用されないことも確認します。パッチの説明上は `prepare-mobile-web.mjs` が上流修正済みを検出したら何もしない設計ですが、実際のstage結果と `smoke:stability` の両方を確認してください。

### Android実機（目安10分）

1. ゲーム速度を1.25x、プレイヤー速度を1.00xにして曲を再生。
2. 電源ボタンで画面を消し、約10秒後に通知・イヤホンまたはロック画面から一時停止／再開し、画面を戻す。曲が途中から速くならないことを確認。
3. `bugcheck playback clear` を実行。
4. エフェクトまたはアンプをONにし、画面OFFのまま1〜2分再生する試験を3回行い、音飛びの有無と発生時刻を記録。
5. `bugcheck playback` を実行し、利用者が任意で記録を共有する。
6. 飛びの記録がなければ「音の安定を優先する」をONにしてアプリを再起動し、同じ試験を再実施。改善の有無を比較する。

判定の目安：
- 速度が速くなる：まずtrk369適用・staging内容・現在の `playbackRate` を確認。
- `pause(unasked)` と `resume(auto)` が飛びの時刻に近い：WebView／OSのバックグラウンド再生制御を調査。
- `waiting` / `stalled`：メディアの読み出し、TrkFileServerを調査。
- 記録に該当イベントがなく安定音声ONで改善：AudioContext出力バッファ不足の可能性が高い。端末・OS・WebView・音声経路を併記して再現確認する。

## 上流・下流のマージ順

1. 上流 `trk` へ trk369 の修正をマージする（現在の作業ブランチはまだ未マージ）。
2. trk-apkのPR #27ブランチへ `pr27-playback-stability.patch` の変更を取り込む。
3. APK側でテストと実機確認を行う。
4. 上流変更が確定したら、trk-apkのsubmoduleをそのコミットへ更新し、同じ修正のbackportが不要になったことを確認する。

**この文書・現在の作業だけでは、GitHub PRのマージやAndroid実機検証は完了していません。** PR mergeには対象PR番号と、対象ブランチのレビュー・CI状態を確認した上で明示的に実施してください。
