# 配布：独立型エージェントスキル

[English](publishing.md) | [한국어](publishing.ko.md) | [日本語](publishing.ja.md) | [简体中文](publishing.zh-CN.md) | [Русский](publishing.ru.md)

[← 概要](../README.ja.md)

対象は公開ソースリポジトリとインストール可能な**スキル**のアーカイブです。マーケットプレイスのプラグイン公開、アカウントの作成、認証情報の要求、リモートサービスの運用は行いません。リポジトリの所有者は battle-doll です。公式ディレクトリへの登録ではありません。

[Night Run のプレイ用デモ](https://battle-doll.github.io/game-graphics-director/)は別の静的な GitHub Pages サイトです。リポジトリのルートで `npm ci` の後に `node tools/pages.mjs` を実行すると、新しい `dist/pages` ディレクトリに作成されます。別の新規ディレクトリは末尾の引数で指定できます。`gh-pages` ブランチの直下には `.nojekyll` を含む生成ファイルのみを置きます。ビルド処理は公開や外部向けサーバーの起動を行わず、ローカルのプリセットも含みません。

1. [Agent Skills 仕様](https://agentskills.io/specification)と [Codex スキルの文書](https://developers.openai.com/codex/skills/)を確認します。フォルダー名とフロントマターの名前を合わせ、指示は簡潔に、参照は相対パスで記述します。任意の Codex メタデータは `agents/openai.yaml` に置きます。
2. `npm ci`、`npx playwright install chromium`、`npm test`、`npm run check` を実行します。ローカルの Codex CLI を確認する場合は一時ホームで `npm run discovery` を使います。利用できれば `skills-ref validate skills/game-graphics-director` も別途実行します。[測定結果](benchmarks.ja.md)を精査してください。静的検査の合格は画質の判定ではありません。
3. `npm run package` を実行し、二つの ZIP と `SHA256SUMS` を確認します。スキルのアーカイブの直下には `game-graphics-director` ディレクトリが一つだけあります。ソースのアーカイブにはサンプル、文書、テストも含まれます。実行時キャッシュ、生のキャプチャ、秘密鍵、発行者登録、プラグインマニフェストは不要です。
4. 配布前にステージしたパス、ライセンス表記、画像、メタデータを点検し、空のプロジェクトでアーカイブからのインストールを試します。インストール用スキルを GitHub リリースで配布する場合は、確認済みコミットを指定し、スキル ZIP とチェックサムを添付します。パッケージ作成ツールはプッシュもリリース作成もしません。

[プラグイン開発](https://developers.openai.com/plugins/build/plugins)・[ローカル実行](https://developers.openai.com/plugins/deploy/desktop-only)・[審査への提出](https://developers.openai.com/plugins/deploy/submission)は比較用の別経路です。ディレクトリ掲載の実行要件はこのスキルの導入手順ではなく、提出用パッケージも生成しません。
