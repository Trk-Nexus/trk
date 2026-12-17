# trk-apk 下流反映メモ：TVお気に入りの長押し登録を置換に

日付：2026-12-17  
対象変更：TVドックのボタン長押しで現在の映像をお気に入り登録する際、登録先枠を既定で置換する。従来の「元の登録を1つ後ろへ押し出す」動作は❓謎設定で選べる。

## trk-apk へ反映する変更点

### 1. 設定値
- 設定キー：`tvFavReplaceOnHold`
- 新規インストール／値が未設定の既存ユーザーでは `true`（置換）を既定にする。
- `false` の場合は従来どおり、登録先のアイテムを後ろへ押し出して挿入する。
- 工場出荷状態へのリセットでは `true` に戻す。

### 2. TVお気に入り登録の処理
対象箇所：`js/tv-dock.js` の `assign(i)`（TVスロット長押し時の登録処理）。

`TrkFavs` が使える場合、`F.add("tv", id, { group:g, index:i, replaceIndex:core.settings.tvFavReplaceOnHold !== false })` のように置換指定を渡す。

- `replaceIndex` が true で、指定位置に別のお気に入りがある場合、その1件を取り除いてから新しいIDを同じ位置へ挿入する。
- 指定位置が空きなら通常の挿入と同じ。
- 同じIDを再登録する場合も重複させず、指定位置へ移動する。
- `false` はこれまでどおり指定位置への挿入（後続をシフト）。
- ピン留め済みお気に入りは「絶対に外れない」既存ルールを優先し、置換で除去しない（従来の挿入・押し出し扱い）。フォルダ凍結時の拒否など、既存のフォルダルールも維持する。
- `TrkFavs` が利用できない旧式経路でも同等の置換／挿入分岐を実装する。

このリポジトリの `js/favs.js` では `add(kind, id, opt)` に `replaceIndex: true` の対応を追加しています。現在のフォルダの指定indexの要素を先に除去（ピン留めを除く）してから新IDを挿入します。

### 3. ❓謎設定 UI
- `index.html` の❓謎設定にチェックボックス `id="tvFavReplaceOnHold"` とヒント `data-i18n="tvFavReplaceOnHoldHint"` を追加。
- `js/main.js` の設定UI同期で、`checked = core.settings.tvFavReplaceOnHold !== false` とし、変更イベントから同じ設定キーへ保存。
- 日本語ラベルは「📺 TVのお気に入り登録で、枠の中身を置き換える」。チェックを外すと従来の押し出し動作になることを説明。
- `js/i18n-options.js` では日本語・英語・中国語・韓国語の4言語にラベルと説明を追加。

### 4. `js/core.js` の設定正規化・リセット
- 設定正規化で `tvFavReplaceOnHold: prefs.tvFavReplaceOnHold !== false` を追加（未設定値を置換へ）。
- 全設定リセットでも `settings.tvFavReplaceOnHold = true` にする。
- 下流側の設定読み込み・保存・バックアップ許可リスト等に独自ルールがあれば、このキーを適切に含める。

## 変更ファイル（このリポジトリ）
- `index.html`
- `js/core.js`
- `js/favs.js`
- `js/i18n-options.js`
- `js/main.js`
- `js/tv-dock.js`

## 確認
この変更を含むブランチで `npm test`（2,626件成功）と `node tools/check-repo.mjs` が成功。trk-apk側ではAndroid固有の設定保存・リセット、TV長押し操作、1軍／2軍／凍結フォルダ、ピン留めを実機または対応テストで確認してください。
