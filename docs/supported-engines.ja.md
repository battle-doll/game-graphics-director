# 対応エンジン

[English](supported-engines.md) | [한국어](supported-engines.ko.md) | [日本語](supported-engines.ja.md) | [简体中文](supported-engines.zh-CN.md) | [Русский](supported-engines.ru.md)

[← 概要](../README.ja.md)

「テスト済み」とは、付属のシーンを Chromium で同じリプレイを使って比較したという意味です。そのエンジンの全プロジェクトを自動で書き換えられるわけではありません。[アダプター](../skills/game-graphics-director/scripts/adapters.mjs)の導入は任意です。静的解析によるバージョンとパイプラインの判定は推定です。指定範囲、ソースの手掛かり、実行時の確認値を区別してください。

|ランタイム|検証したバージョンと方式|テストシーン|切り替え可能な効果|
|---|---|---|---|
|Three.js|0.188.0 WebGL2|[Night Run](../examples/storm-demo/main.jsx) と [Frost Sprint](../examples/threejs-demo/main.jsx)、両方プレイ可能|照明、接触影、霧、濡れた路面、反射プローブ、雨と水しぶき、レンズ効果。Frost は雪、氷、影、トゥーン表現|
|React Three Fiber|9.8.2, React 19.3.1, Three r188|[手動描画](../examples/r3f/main.jsx)|主光源とトゥーンマテリアル|
|WebGL2|GLSL ES 3|[シェーダーテスト](../examples/webgl2/main.jsx)|リムライトのユニフォーム|
|Phaser|3.90.0 WebGL|[アクションゲーム](../examples/phaser-demo/main.jsx)、プレイ可能|奥行きレイヤー、オーラ、縁取り、衝突時の粒子|
|Canvas|HTML 2D context|[2D テスト](../examples/canvas/main.jsx)|色のコントラストとオーラ|

Babylon.js、PlayCanvas、WebGPU、Godot、Unity、Unreal Engine、PixiJS、Bevy は**静的なテストデータでの検出のみ確認済みで、実行時は未検証（NOT TESTED）**です。[8 種の連携計画](other-engines.ja.md)を参照してください。モバイル実機の測定、ネイティブ連携、ブラウザー間の互換性認証、製品全体の QA は対象外です。Canvas の高速化の有無は状況によって異なり、ブラウザーの GPU 情報だけでは個々のキャンバスのラスタライズ方式は分かりません。

[技法索引](techniques.ja.md) · [測定結果](benchmarks.ja.md) · [アダプターの連携](integration.ja.md)
