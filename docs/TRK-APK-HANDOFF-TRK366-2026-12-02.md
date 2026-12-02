<!-- SPDX-License-Identifier: GPL-3.0-or-later -->
# trk366 を trk-apk へ渡した記録（2026-12-02）

このリポジトリの `main`（`trk-build=trk366`／cache `trk-v2026.12.01-trk366`）を、
**別系統の Android 版 [`trk-apk`](https://github.com/TonbokiriRaikiriMuramasa-Taikoubou/trk-apk)**（土台は
`sw.js` の `CACHE` が `trk-v2026.10.29-trk220` の checkout）へ渡したときの記録です。

渡した物の本文は Drive に置いてあります（この文書は**置き場所と、数えた数字と、確かめたこと**）。
⚠ **Android 実機もエミュレーターも動かしていません。**「動く」「速い」と書いてある所は、
**Web 版で測った・ブラウザで確かめた**という意味です。

---

## 1. Drive に置いた物（7 本）

フォルダ：`倉庫 / trk366 trk-apk への受け渡し（2026-12-02）`
= [`1tLSjKsj_mDZayBsC8sUQKAE2J6y1dLUH`](https://drive.google.com/drive/folders/1tLSjKsj_mDZayBsC8sUQKAE2J6y1dLUH)

| 順 | ファイル | Drive の ID | 何 |
| --- | --- | --- | --- |
| 0 | `00-まず読む.txt` | `1nOQ-Me3zDP79qpwZtBL2PJBWFxCQ0ASY` | 入口（3 行の案内・7 本の読み順・実機は未確認の断り） |
| 1 | `trk366-apk-handoff.md` | `192q4mEYgPwxKlT7nU-SUD26d8eANmjJr` | 受け渡しの本体（数字・触らない物・4 つの約束・テーマ別 10 段・返事の形） |
| 2 | `trk366-apk-diff-map.md` | `1W5NJxQjAeGbUjo01Q-g0_GSGlOD2V5iK` | 差分の地図（`js/`・`css/`・`<script src>` を 1 本ずつ・196 行） |
| 3 | `trk366-handoff-guide.md` | `1p-u615HzUZK1PrPLO9IbD_rKlWq7QSYd` | HANDOFF の歩き方（節の地図・§7 の 52 版を 14 テーマに） |
| 4 | `trk-standalone-full-2026-12-02a.zip` | `1r6vvohCK59TA7U61ZGcRjY3XUjO36EvQ` | 全部入り（429 ファイル・8,159,888 B） |
| 5 | `trk-standalone-slim-2026-12-02a.zip` | `10xS61L6Q5RlBxcM3x_DVSAhe6IkJQSNv` | 軽量（306 ファイル・2,962,707 B） |
| 6 | `SHA256SUMS-2026-12-02a.txt` | `19wc3RTzbE5uDkDCWkjf_CPkJ2MAkm9Wc` | 上の 2 本の照合（`sha256sum -c`） |

- ZIP は **`dist/` の物と同じ**（`2026-12-02a`）。sha256 は full `fd28dcb2…d559bae`／slim `4a644486…c936627`。
- この表の ID は、**消すと trk-apk 側のリンクが切れます**（入れ替えるときは同じ名前で上げ直す）。
- trk-apk の担当者を共有するときは、フォルダ単位で権限を付けてください（このリポジトリからは共有していません）。

### 上げ直すときの注意（実際に踏んだ）

- `upload_file` は **`.md` を Google ドキュメントに変換します**（`web_view_link` が `docs.google.com/document/…` になる）。
  変換されると**コードの `` ` `` と表の桁が崩れます**。原文のまま置くには **`target_mime_type: "text/plain"`** を指定してください
  （このとき `mime_type` は `text/plain`・`size` は元のバイト数のままになります）。
- 変換された版（旧 `1O-YKWL…`・`1BXoHGp…`・`1oMBLJ3…`）は**ゴミ箱へ移しました**。二重に置かないでください。

---

## 2. 数えた数字（trk220 → trk366）

`js/`・`css/`・`index.html` の `<script src>` **だけ**を数えたものです（`assets/`・`data/`・`docs/`・`tests/` は数えていません）。

| 何 | js | css |
| --- | --- | --- |
| 同じ内容 | 28 | 0 |
| こちらだけ | 28 | 2 |
| 名前は同じで中身が違う | 30 | 3 |
| あちらだけ（**触らない**） | 5 | 1 |

- こちらだけの `js/` は **28 本・約 879 KB**（大きい順：`skins-volumes` 236 KB・`cli` 106 KB・`skins-wizard` 97 KB・`title-font` 44 KB・`mobile-shell` 40 KB・`player-bar` 38 KB）。
- `<script src>` は こちら **83 本**／あちら **62 本**。あちらだけの 6 本は **`js/apk-*.js` 5 本＋`js/synth-mode.js`**。
- `js/synth-mode.js` は **trk359 で起動の列から外した**（⏻ の長押しで `js/lazy-script.js` が読む）ので、
  あちらの「起動で読む」形とは**わざと違います**（こちらが消したのではありません）。

---

## 3. 地図を作り直す（`tools/diff-for-apk.mjs`）

相手のリポジトリは git の履歴に無いので、**2 つのチェックアウトを並べて**数えます。

```sh
git clone --depth 30 https://github.com/TonbokiriRaikiriMuramasa-Taikoubou/trk-apk.git /tmp/trk-apk
node tools/diff-for-apk.mjs --apk=/tmp/trk-apk --out=/tmp/apk-map.md
```

- `--apk=` を渡すと**その 1 つだけ**を見ます（渡さないときだけ `../trk-apk` と `/tmp/trk-apk` を探します）。
- 出力の最後に 4 つの数（同じ・こちらだけ・中身が違う・あちらだけ）が出ます。
- 順番の注意（`core.js` → `lazy-script.js` → `cli-open.js`）は、**そのときの `index.html` の並びから作ります**。
  並びが変われば言い方が変わります（手で書くと版が進んだときに嘘になるため）。
- これは「どちらが正しいか」を決める道具ではありません。**数えて分けるだけ**です。

trk367 で直した所（試験で見つけた 2 つ）：

1. `<script src="js/x.js?v=1">` のように `?`／`#` が付くと、**その 1 本だけ黙って数から消えていました** → 落として同じファイルとして数える。
2. `--apk=` に**存在しないパス**を渡すと、黙って `/tmp/trk-apk` へ逃げて**違う相手の地図**を作っていました → 渡したらその 1 つだけを見る。

---

## 4. 確かめたこと（この環境で）

| 確かめた | 結果 |
| --- | --- |
| Drive から 4 本を落とし直して手元と比べる（`cmp`） | **一致 4/4**（`00-まず読む.txt`・handoff・diff-map・guide） |
| Drive の ZIP を落として `sha256sum -c SHA256SUMS-2026-12-02a.txt` | **OK 2/2**（full `fd28dcb2…`・slim `4a644486…`） |
| Drive の `sha256Checksum` と手元 | **一致 2/2** |
| 地図を作り直して、Drive に置いた物と比べる | **同じ**（196 行・`同じ 28・こちらだけ 30・中身が違う 33・あちらだけ 6`） |
| `npm run check` | **2621 pass / 0 fail**（`tests/trk367-diff-for-apk.test.mjs` 18 件を含む） |

## 5. 確かめていないこと

- ⚠ **Android 実機・エミュレーターでの動作**（起動・ファイル選択・背景再生・回転）。この環境には実機がありません。
- ⚠ **trk-apk 側が取り込んだかどうか**。渡したのは資料で、取り込みの指示書ではありません（どれを入れるかはあちらが決めます）。
- ⚠ **Drive の権限**（フォルダは `倉庫` の下・共有はしていません）。
- Capacitor の `https://localhost` で `js/lazy-script.js` の遅延読み込みが動くか（**実機でしか分かりません**）。

## 6. 相手から返ってきたら直す所

- あちらの `sw.js` の `CACHE` と `index.html` の版 → この文書 §2 の数字と §7 の記録。
- 重なった所（`js/audio-keep.js` ↔ `js/apk-audio-safety.js`・`js/settings-level.js` ↔ `js/apk-settings-panels.js`）の寄せ先。
- 実機で分かったこと（起動の重さ・読み上げ・回転）→ HANDOFF §4 の確認表と §7。
