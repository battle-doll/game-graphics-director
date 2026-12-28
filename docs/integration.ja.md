# ゲームにリプレイブリッジを接続する

[English](integration.md) | [한국어](integration.ko.md) | [日本語](integration.ja.md) | [简体中文](integration.zh-CN.md) | [Русский](integration.ru.md)

[← 概要](../README.ja.md)

信頼できるテストビルドを使います。ブラウザー検証ではゲームが実行され、ループバック制限はサンドボックスの代わりにはなりません。[セキュリティ](security.ja.md)と[対応エンジン](supported-engines.ja.md)を確認してください。以下ではクローン先で `npm ci` と Chromium の導入を済ませ、リポジトリのルートから実行します。`GAME`、`NEW_RUN`、URL は実際の値に置き換えます。

## 1. 実行前に解析する

~~~sh
npm run ggd -- analyze --project GAME
npm run ggd -- run --project GAME --mode audit --out NEW_RUN
~~~

静的解析ではゲームを起動しません。出力先はゲームの外か内部の隠しディレクトリ配下に新規作成します。ゲーム直下の任意の `graphics.json` に次の項目を宣言できます。

~~~text
genre, dimension, artStyle, camera, lighting, materials,
platform, targetFPS, assetLicense, quality, issues
~~~

宣言を実際のレンダラーと照合します。`issues` は[診断キー](../skills/game-graphics-director/references/art-direction/diagnosis.json)の配列です。ブリッジなしで承認済みのローカル HTTP URL を指定した場合は画面とブラウザーの描画周期を観察できますが、**ゲーム FPS の測定や条件を統制した比較はできません。**

## 2. テストビルドに組み込む

[createBridge](../skills/game-graphics-director/scripts/adapters.mjs) で `window.__GGD` を公開します。シミュレーション、入力、解放処理、唯一の実行ループはゲーム側が管理します。実装済みの[効果 ID](../skills/game-graphics-director/scripts/plan.mjs) だけを使います。スクリーンショットのために物理、入力、衝突、得点、保存した進行状況を変えないでください。

~~~js
const api = createBridge(scene);
api.configure(savedPreset ?? defaults);
api.seek(0);
window.__GGD = api;
~~~

既存ループで `if (!api.controlled) api.live(inputs, deltaMs)` を呼び出し、制御中はリアルタイムの入力を止めます。検証済みのローカル `ggd.preset.json` はデータとして読み、コードとして実行しません。

- `engine`、`effects`、任意の `styles`、`seed`、`clock`、`replayId`、該当する場合は WebGL コンテキスト `gl` でシーンを記述します。
- `reset(seed)` は `tick` を含む状態を返します。`replay(tick)` は再現可能な入力を供給し、`simulate(state, input)` は状態を更新してティックを進めます。
- `draw(state, effectSet, quality, style)` はシミュレーションを変更せずに描画します。`view()` はカメラの位置と向き、`metrics()` は現在のリソース数を返します。スナップショットは直列化可能とし、秘密情報を含めません。
- 独自に実装する場合は `current()`、`configure(preset)`、`seek(tick)`、`frame()`、`snapshot()`、`metrics()` を用意します。seek は初期化後に再生して描画します。seek と snapshot は `{state, view, seed, clock, replay}` を返します。frame は入力を 1 ティック進めて 1 回描画します。

Three.js/R3F では `threeStats(renderer)` と単一の描画経路を使います。Phaser 3 のテストでは自動ループを止めてティックごとに 1 回進め、`phaserStats(game)` を公開します。WebGL2 は `webglUniform` を使います。Canvas はサイズ変更後に `canvasSampling` を再適用します。

## 3. 比較する

~~~sh
npm run ggd -- run --project GAME --mode benchmark --url BEFORE --after-url AFTER --out .runs/pair
npm run ggd -- run --project GAME --mode enhance --url BEFORE --out .runs/effects --frames 240 --warmup 45
~~~

最初のコマンドはブリッジを導入した承認済みの 2 ビルドを比較し、次のコマンドは同じビルドで設定を切り替えます。開始時の設定を維持する場合は `--base` を省略し、効果なしの High を強制するときだけ指定します。再生中はモード名を隠します。`--mode stylize --style anime` はシーンがその作風に対応する場合だけ使います。

~~~text
--mode auto|enhance|optimize|mobile|cinematic|stylize
--profile Low|Medium|High|Ultra|Adaptive
--platform desktop-balanced|desktop-high|mobile-balanced|mobile-high
--target 60 --iterations 5 --frames 240 --warmup 45
--width 960 --height 540 --dpr 1 --wait 3500
~~~

必要に応じて軽い候補を試します。`--explore` を付けると最初の技術的合格後も試行を続けます。試行ログを読み、[画面を評価](review.ja.md)してください。
