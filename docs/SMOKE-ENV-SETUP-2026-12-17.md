# smoke 環境の立て方（Chrome の無い Linux での実走手順）

作成日：2026-12-17
対象：`Trk-Nexus/trk-apk`（submodule `trk`）のブラウザー smoke 一式
目的：**システムに Chrome / Chromium が無く、外へ出られるのが npm レジストリと GitHub だけ**の環境でも、
`smoke:buttons` を含む smoke 一式を実際に走らせて合否を出す。

関連：Drive の「trk-apk UX・smoke 検証手順書（レビュー用）」、`trk-apk/docs/SMOKE-TESTS.md`、
`.github/workflows/smoke.yml`（CI の `browser-smoke`）

## 0. 結論（先に知っておくと良いこと）

- ブラウザーは **リポジトリにも npm の依存にも入れない**。`@sparticuz/chromium` を**作業用の一時領域**に入れ、
  `SMOKE_CHROME` でその実行ファイルを指す。CI（Ubuntu ランナーの `/usr/bin/google-chrome`）と同じ smoke が走る。
- 展開先は `/tmp` にした（ブラウザー実体 約 188 MB ＋ 共有ライブラリ 3 MB）。`git status` は汚れない。
- つまずきは 1 点だけ：`libnspr4.so` が見つからない。`bin/al2023.tar.br`（共有ライブラリ）を別に展開して
  `LD_LIBRARY_PATH` に通せば直る。

## 1. 前提

| 項目 | 要件 | この環境の実測 |
|---|---|---|
| Node.js | 22.12 以上 | v22.22.3 |
| npm | 10 系で可 | 10.9.8 |
| git | submodule を取れること | OK |
| ネットワーク | `github.com` と `registry.npmjs.org` | 到達可（`google.com`・`drive.google.com` は不可） |
| ブラウザー | 任意の Chromium/Chrome 実体 | **無い**（`google-chrome` / `chromium` とも未インストール） |
| puppeteer-core | `trk-apk` の devDependency | 25.19.0 |
| JDK | `TrkMediaKeysTest` をローカルで走らせるなら必要 | 無い（CI の `build-apk` で見る） |

## 2. 手順（コピペ用）

`SMOKE_CHROME` を用意する部分だけが特別で、あとは `SMOKE-TESTS.md` と同じ。

```sh
set -eu
WORK=/tmp/trk-apk

# 1) 取得（submodule ごと）
git clone --quiet --recurse-submodules https://github.com/Trk-Nexus/trk-apk.git "$WORK"
cd "$WORK"
git submodule update --init --recursive

# 2) 依存とステージング（ここで落ちたら、まずアンカーのずれを疑う）
npm ci
npm run prepare:mobile
npm run test:bridge          # => all tests passed

# 3) ブラウザー（npm 依存として残さない）
npm i --no-save --no-audit --no-fund @sparticuz/chromium@141
#    共有ライブラリ（libnspr4.so / libnss3.so など 12 個）を展開
node -e "const z=require('zlib'),fs=require('fs');
  fs.writeFileSync('/tmp/al2023.tar', z.brotliDecompressSync(
    fs.readFileSync('node_modules/@sparticuz/chromium/bin/al2023.tar.br')))"
mkdir -p /tmp/al2023 && tar -xf /tmp/al2023.tar -C /tmp/al2023
#    実行ファイルを展開（=> /tmp/chromium, 約 188 MB。SwiftShader の .so も /tmp に出る）
node -e "import('@sparticuz/chromium').then(async m => console.log(await m.default.executablePath()))"

# 4) 環境変数
export SMOKE_CHROME=/tmp/chromium
export SMOKE_CHROME_ARGS='["--no-sandbox","--disable-dev-shm-usage"]'   # サンドボックス内は必須
export LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp                              # ライブラリ＋SwiftShader

# 5) smoke 一式（smoke:buttons はパッチ適用後のみ存在する）
for s in buttons upstream mobile playback stability presets; do
  echo "===== smoke:$s ====="
  npm run "smoke:$s"
done
```

### 2-1. 何をしているのか

| 手順 | 理由 |
|---|---|
| `--recurse-submodules` | `mobile-web/` は submodule `trk` の上流ステージングから作る。空だと `prepare:mobile` が落ちる |
| `npm ci` | `puppeteer-core` は入るが**ブラウザー本体は入らない**（設計）。`package-lock.json` どおりに揃える |
| `prepare:mobile` | 上流の staging → `mobile-web/` へ複製 → `apk/` のオーバーレイ → `index.html` へスクリプト注入。アンカーがずれていればここで例外 |
| `test:bridge` | ブラウザー不要の単体テスト。smoke の前にここで落ちるなら、まずブリッジ側 |
| `npm i --no-save` | `package.json` / `package-lock.json` を**変えない**（実測で `git status` は空のまま） |
| `al2023.tar.br` の展開 | このビルドは Amazon Linux 2023 向け。`libnspr4.so` 等はここにしか入っていない |
| `LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp` | 前者が NSS/NSPR、後者が `libEGL.so` / `libvk_swiftshader.so`（GPU 無しでも描画できる） |
| `SMOKE_CHROME_ARGS` | コンテナでは `--no-sandbox` が要る。`--disable-dev-shm-usage` は `/dev/shm` が小さい環境向け |

**`@sparticuz/chromium` の版**：今回は `141.0.0`。`puppeteer-core` 25.19.0 と組み合わせて全 smoke が通った。
版を上げ下げするときは `--headless='shell'` を含む `chromium.args` と puppeteer の対応を確認する。

## 3. 期待される出力

| コマンド | 期待される行 | 実測 |
|---|---|---|
| `test:bridge` | `all tests passed` | OK（テスト中の `ENOENT` ログは想定内） |
| `prepare:mobile` | `Prepared mobile-web/ (staged from trk@<sha>)` | OK（`4c3c5fb`） |
| `smoke:buttons` | `OK: headset buttons (OpenRun Pro 2 profile, standard, custom), notification next, bugcheck buttons` | OK |
| `smoke:upstream` | `OK：譜面・未解決の名前・新しいエラーはありません` ＋ 1 行の JSON | OK（boot 0 / unresolved 0 / charts 10 / decodedCharts 10） |
| `smoke:mobile` | `OK: staged mobile-web boot, bridge injection, simulated media state/actions and skins` | OK |
| `smoke:playback` | `OK: button pause/resume, background keep and position guard on real playback (Chromium, fake plugins)` | OK |
| `smoke:stability` | `OK: player speed kept across pause/resume, stable-audio opt-in, playback health log {...}` | OK |
| `smoke:presets` | `OK: debug trk1 CLI, cancellation, actual settings and reload, standard amp and unrelated preferences` | OK |

`smoke:upstream` の「window の名前の増減（報告のみ）」は**失敗ではない**。増減の一覧を出すだけで、
`boot`／`unresolved`／`clickErrors` が 0 なら合格。

## 4. つまずきと対処

| 症状 | 原因 | 対処 |
|---|---|---|
| `error while loading shared libraries: libnspr4.so` | `al2023.tar.br` を展開していない | §2 の 3) を実施し `LD_LIBRARY_PATH` に `/tmp/al2023/lib` |
| `Failed to launch the browser process` で Code 127 | 実行ファイルのパスが違う | `executablePath()` が返した値を `SMOKE_CHROME` に。決め打ちしない |
| 起動直後に落ちる／`No usable sandbox` | コンテナで sandbox が使えない | `SMOKE_CHROME_ARGS='["--no-sandbox","--disable-dev-shm-usage"]'` |
| `Run npm run prepare:mobile first` | `mobile-web/index.html` が無い | `prepare:mobile` を先に。失敗するなら submodule 未取得かアンカーずれ |
| `Upstream ... changed; review ...` | 上流の該当行が変わった | **staging のアンカー**（`tools/prepare-mobile-web.mjs`）を見直す。ここは黙って通さない |
| ページ内で音が出ない | 自動再生の制限 | smoke 側が `--autoplay-policy=no-user-gesture-required` を足している。自前のスクリプトなら足す |
| ディスク不足 | ブラウザー 188 MB ＋ 依存 | `/tmp` を使い、終わったら消す（§5） |
| `smoke:buttons` が無い | パッチ未適用 | `npm run` の一覧に無ければスキップ。パッチ適用後に存在する |

## 5. 片付け

```sh
rm -rf /tmp/trk-apk /tmp/chromium /tmp/al2023 /tmp/al2023.tar /tmp/*.so /tmp/*.json /tmp/fonts
```

- リポジトリの中にブラウザーや `node_modules` を残さない（`git status` が空であることを確認）。
- `@sparticuz/chromium` は `--no-save` なので `package.json` / lockfile に痕跡が残らない。
- ライセンス：`@sparticuz/chromium` は Chromium の再配布物。**アプリやリポジトリへは同梱しない**（検証専用）。

## 6. この方法で確かめられること／確かめられないこと

**確かめられる**：画面の起動、スクリプト注入順、ブリッジへ渡す再生状態・操作、`TrkMediaDispatch` の経路、
実際の音声再生での停止／再開、速度・安定音声・健康ログ、設定 UI の生成、`bugcheck` の出力、オフライン安全性。

**確かめられない**（ブラウザー smoke の限界。ここは実機の担当）：
Android WebView 固有の挙動、AVRCP／Bluetooth イヤホンのキー、通知・ロック画面、フォアグラウンドサービス、
通話・フォーカス復帰、タスク削除、電池・発熱、PiP。**「smoke が通った＝実機で動く」ではない。**

## 7. 2026-12-17 の実測記録

- 対象：`trk-apk` `0a4ed8e`（submodule `trk` = `4c3c5fb`）＋ `apk-headset-buttons.patch`
- 環境：Node v22.22.3 / npm 10.9.8 / `@sparticuz/chromium@141.0.0` / puppeteer-core 25.19.0
- 結果：`prepare:mobile`・`test:bridge`・`smoke:buttons`・`smoke:upstream`・`smoke:mobile`・
  `smoke:playback`・`smoke:stability`・`smoke:presets` **すべて成功**（所要は 1 周あたり約 1〜2 分）
- 追加：submodule の `js/media-player-mode.js` を上流 `trk370`（PR #148）に差し替えて再 staging し、
  `smoke:buttons` / `smoke:mobile` / `smoke:playback` / `smoke:stability` を再実行して**すべて成功**。
- 未実施：`TrkMediaKeysTest`（JDK 無し）、Android 実機。
