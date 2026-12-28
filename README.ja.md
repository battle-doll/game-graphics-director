# Game Graphics Director

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Русский](README.ru.md)

**ゲームの見た目を改善しながら、描画負荷を実測できるスタンドアロンのエージェントスキルです。** 同じリプレイで変更前後を比較し、操作感を変えたりフレーム予算を超えたりする案を除外します。ローカルで動作し、有料サービスや API キーは不要です。

[インストール](#インストール) · [操作とローカル実行](#デモを遊ぶ) · [ベンチマーク](docs/benchmarks.ja.md) · [MIT](LICENSE)

[**🎮 Night Run / 09 を今すぐプレイ**](https://battle-doll.github.io/game-graphics-director/) · [▶ 16 秒の PV を見る](https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9) · [MP4 をダウンロード · 18.9 MB](https://github.com/battle-doll/game-graphics-director/releases/download/night-run-09-pv/Night-Run-PV-16s.mp4)

https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9

ゲーム内のリプレイに効果音をミックスした 720p・60 fps の映像です。

<details>
<summary>ゲーム内の静止画を見る · 画像を選ぶと映像が開きます</summary>

[![雨に濡れた都市高速を走る Night Run / 09 のエンジン内映像](docs/media/night-run.jpg)](https://github.com/battle-doll/game-graphics-director/releases/tag/night-run-09-pv)

</details>

## インストール

Node.js 22.12 以降または 24 の環境で実行します。

~~~sh
git clone https://github.com/battle-doll/game-graphics-director.git
cd game-graphics-director
node tools/install.mjs
~~~

ホームディレクトリの `.agents/skills/game-graphics-director` にスキルとライセンスが入ります。既存のプロジェクトだけに導入する場合は、最後のコマンドを `node tools/install.mjs ../my-game` に置き換えます。インストール先は一つだけ選んでください。既存のコピーは上書きされません。[スキルフォルダー](skills/game-graphics-director)と [LICENSE](LICENSE) を手動でコピーすることもできます。削除する際は独自の変更を保存してから、インストールしたスキルのフォルダーだけを取り除きます。

ゲームのプロジェクトで新しいセッションを開き、次のいずれかを試してください。

~~~text
$game-graphics-director 操作や当たり判定を変えず、60 FPS を目標にグラフィックスを診断して。
$game-graphics-director 次のカーブが見やすいように照明と路面や車体の反射を改善して。
$game-graphics-director モバイルでの描画負荷を下げ、実測値を見せて。
~~~

名前を明示して呼び出す方法が最も確実です。自動選択はホストが行います。ローカルの振り分けテストは英語と韓国語の例を対象とし、実際のモデルの選択は検証しません。静的解析には Node だけが必要です。ブラウザーで比較するには、**インストールしたスキルのフォルダー**で Playwright、Chromium、pngjs を導入します。

~~~sh
npm ci --ignore-scripts --prefix scripts
node scripts/node_modules/playwright/cli.js install chromium
~~~

## デモを遊ぶ

[**ブラウザーで今すぐプレイ**](https://battle-doll.github.io/game-graphics-director/) · WebGL2 対応ブラウザーならインストールもログインも不要です。矢印キーまたは WASD で運転し、**Space** を長押ししてブーストします。タッチ画面では **Gas**、**Boost**、左右ボタンを使い、ゴール後は **Restart** で再スタートします。

### ローカルで実行する

**クローンしたリポジトリのルート**で実行します。

~~~sh
npm ci
npx playwright install chromium
npm start
~~~

以下のリンクはローカルサーバーの起動後に開けます。WebGL2 対応ブラウザーで [Night Run / 09](http://127.0.0.1:4173/storm-demo/) を開き、矢印キーまたは WASD で運転します。**Space を 3.1 秒以上**押し続けると、リアウイングが左右に展開して二つのタービンが回転し、赤い点火から青いブーストに移ります。音は最初の操作で鳴り始めます。**B** は標準と改善後の切り替え、**☰** は効果と画質の設定、**P** は一時停止、**R** はリセットです。

オフラインで遊ぶには `node tools/offline.mjs` を実行し、`dist/Night-Run-09.html` を開きます。共有するときはローカルの URL ではなく、[公開ゲームへのリンク](https://battle-doll.github.io/game-graphics-director/)か HTML ファイルを渡してください。

![ウイングの展開とタービンの回転、赤い点火から青いブーストへの移行](docs/media/deployment.jpg)

|シーン|操作または目的|
|---|---|
|[Frost Sprint](http://127.0.0.1:4173/threejs-demo/)|矢印キーで雪山の回帰テスト用コースを走行|
|[Phaser アクション](http://127.0.0.1:4173/phaser-demo/)|左右で移動、↑ でジャンプ、Space で攻撃|
|[R3F](http://127.0.0.1:4173/r3f/) · [WebGL2](http://127.0.0.1:4173/webgl2/) · [Canvas](http://127.0.0.1:4173/canvas/)|ゲーム本編ではなく、小規模な描画テスト|

**左が標準、右が改善後。** 操舵、速度、カメラは同じです。路面の反射、照明、接触影、奥行き、水しぶき、レンズ効果を比較できます。[ブースト時の比較](docs/media/boost.png) · [拡大図](docs/media/detail.png)

![同じ車が左カーブに入る瞬間を二つの設定で比較](docs/media/comparison.png)

## 診断と測定

ツールが未知のゲームを勝手に起動することはありません。デモサーバーを起動したまま、リポジトリのルートで別のターミナルを開きます。出力先には毎回新しいディレクトリを指定します。

~~~sh
npm run ggd -- analyze --project examples/storm-demo
npm run ggd -- technique --name "Planar Reflection"
npm run ggd -- run --mode audit --project examples/storm-demo --out .runs/audit
npm run ggd -- run --mode enhance --base --project examples/storm-demo --url http://127.0.0.1:4173/storm-demo/ --out .runs/night --frames 240 --warmup 45
~~~

出力先の `report.html`、`report.md` または `report.json` を開きます。技術的な検査に合格しても、実際のフレームを確認するまで画質の判定は **NOT TESTED** です。[レビュー・適用・取り消し](docs/review.ja.md)に従って評価してください。CLI が作成できるのは検証済みの新規プリセット一つだけで、ゲームのコードは上書きしません。

|モード|目的|
|---|---|
|`audit` · `benchmark`|変更を適用せずに調査または同条件で比較|
|`enhance` · `cinematic`|予算内で画質を改善。cinematic は Ultra から開始|
|`optimize` · `mobile`|負荷を軽減。画面サイズの模擬はスマートフォンの実機検証ではない|
|`stylize` · `auto`|実装済みのスタイルを選択、または実測した予算から自動選択|

別のゲームではまずソースを解析します。同じ条件で比較するには、信頼できるテストビルドに[リプレイブリッジ](docs/integration.ja.md)を接続します。[86 枚の技法カード](docs/techniques.ja.md)は選択の手引きで、86 種類の効果が組み込まれているわけではありません。

## 検証と拡張

- [ベンチマーク](docs/benchmarks.ja.md) · [対応エンジン](docs/supported-engines.ja.md) · [その他のエンジン](docs/other-engines.ja.md) · [測定方法](docs/methodology.ja.md)
- [構成](docs/architecture.ja.md) · [アセットとライセンス](docs/assets.ja.md) · [セキュリティ](docs/security.ja.md) · [配布](docs/publishing.ja.md)
- [貢献方法](CONTRIBUTING.ja.md) · [変更履歴](CHANGELOG.ja.md) · [エージェント向け指示（英語）](skills/game-graphics-director/SKILL.md)

`npm test` は統合テスト、`npm run check` は配布前の検査、`npm run proof -- .runs/proof` は測定、`npm run package` はスキルとソースの ZIP を作成します。任意の `npm run discovery` では、インストール済みの Codex CLI と一時的なループバック接続先を使い、モデル推論なしでスキルの検出を確認します。実行ファイルが別の場所にある場合は `GGD_CODEX_BIN` を設定してください。
