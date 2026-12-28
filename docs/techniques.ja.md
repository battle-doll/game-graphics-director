# 描画技法 86 件の索引

[English](techniques.md) | [한국어](techniques.ko.md) | [日本語](techniques.ja.md) | [简体中文](techniques.zh-CN.md) | [Русский](techniques.ru.md)

[← 概要](../README.ja.md)

選択のための判断カードと連携例であり、**内蔵エフェクトの一覧ではありません**。検証した設定は[対応エンジン](supported-engines.ja.md)を参照してください。`npm run ggd -- technique --name "GTAO"` のように右欄の英語名で検索します。例はコード断片または疑似コードで、単独では実行できません。負荷は定性的な予想で、実測した FPS ではありません。

## [表面と質感](../skills/game-graphics-director/references/rendering/surfaces.json)

|技法|検索名|
|---|---|
|物理ベースレンダリング|`Physically Based Rendering`|
|手続き型ノイズ|`Procedural Noise`|
|法線マッピング|`Normal Mapping`|
|粗さマッピング|`Roughness Mapping`|
|金属度マッピング|`Metallic Mapping`|
|視差マッピング|`Parallax Mapping`|
|変位マッピング|`Displacement Mapping`|
|テクスチャの合成|`Texture Blending`|
|三方向投影マッピング|`Triplanar Mapping`|
|表面下散乱|`Subsurface Scattering`|

## [照明と影](../skills/game-graphics-director/references/rendering/lighting.json)

|技法|検索名|
|---|---|
|HDRI 環境|`HDRI Environment`|
|イメージベースライティング|`Image Based Lighting`|
|大域照明|`Global Illumination`|
|光の焼き込み|`Light Baking`|
|柔らかい影|`Soft Shadows`|
|接触影|`Contact Shadows`|
|カスケードシャドウマップ|`Cascaded Shadow Maps`|
|環境遮蔽|`Ambient Occlusion`|
|スクリーンスペース環境遮蔽|`SSAO`|
|物理ベースの環境遮蔽近似|`GTAO`|

## [環境](../skills/game-graphics-director/references/rendering/environment.json)

|技法|検索名|
|---|---|
|平面反射|`Planar Reflection`|
|スクリーンスペース反射|`Screen Space Reflection`|
|反射プローブ|`Reflection Probe`|
|キューブマップ|`Cubemap`|
|ボリュームライティング|`Volumetric Lighting`|
|大気散乱|`Atmospheric Scattering`|
|高さに応じた霧|`Height Fog`|
|水の描画|`Water Rendering`|
|植生|`Vegetation`|
|風のシミュレーション|`Wind Simulation`|

## [ポスト処理](../skills/game-graphics-director/references/rendering/post.json)

|技法|検索名|
|---|---|
|ブルーム|`Bloom`|
|モーションブラー|`Motion Blur`|
|被写界深度|`Depth of Field`|
|カラーグレーディング|`Color Grading`|
|トーンマッピング|`Tone Mapping`|
|ハイダイナミックレンジ|`HDR`|
|周辺減光|`Vignette`|
|フィルム粒子|`Film Grain`|
|高速近似アンチエイリアシング|`FXAA`|
|サブピクセル形態学的アンチエイリアシング|`SMAA`|
|時間的アンチエイリアシング|`TAA`|
|マルチサンプルアンチエイリアシング|`MSAA`|

## [視覚効果](../skills/game-graphics-director/references/rendering/effects.json)

|技法|検索名|
|---|---|
|パーティクルシステム|`Particle Systems`|
|GPU パーティクル|`GPU Particles`|
|デカール|`Decals`|
|軌跡の描画|`Trail Rendering`|
|歪み|`Distortion`|
|ディゾルブ|`Dissolve`|
|衝撃エフェクト|`Impact Effects`|
|天候エフェクト|`Weather Effects`|

## [スタイル表現](../skills/game-graphics-director/references/rendering/stylized.json)

|技法|検索名|
|---|---|
|トゥーンシェーディング|`Toon Shading`|
|セルシェーディング|`Cel Shading`|
|輪郭線の描画|`Outline Rendering`|
|リムライト|`Rim Lighting`|
|様式化した影|`Stylized Shadows`|
|手描きマテリアル|`Hand Painted Materials`|
|アニメ調の照明|`Anime Style Lighting`|

## [2D グラフィックス](../skills/game-graphics-director/references/rendering/2d.json)

|技法|検索名|
|---|---|
|視差スクロール|`Parallax Scrolling`|
|スプライトの法線マッピング|`Sprite Normal Mapping`|
|動的 2D 照明|`Dynamic 2D Lighting`|
|スプライトの影|`Sprite Shadows`|
|ピクセル単位に揃えた描画|`Pixel Perfect Rendering`|
|スプライトの一括描画|`Sprite Batching`|
|テクスチャアトラス|`Texture Atlas`|
|レイヤー合成|`Layer Composition`|

## [動きとカメラ](../skills/game-graphics-director/references/rendering/motion.json)

|技法|検索名|
|---|---|
|アニメーションブレンド|`Animation Blending`|
|逆運動学|`Inverse Kinematics`|
|二次動作|`Secondary Motion`|
|カメラの減衰|`Camera Damping`|
|カメラの揺れ|`Camera Shake`|
|映画的な構図|`Cinematic Composition`|
|アニメーションのタイミング|`Animation Timing`|

## [性能](../skills/game-graphics-director/references/rendering/performance.json)

|技法|検索名|
|---|---|
|詳細度の切り替え|`Level of Detail`|
|GPU インスタンシング|`GPU Instancing`|
|視錐台カリング|`Frustum Culling`|
|遮蔽カリング|`Occlusion Culling`|
|描画呼び出しの一括化|`Draw Call Batching`|
|ジオメトリの最適化|`Geometry Optimization`|
|テクスチャ圧縮|`Texture Compression`|
|KTX 2 テクスチャコンテナ|`KTX2`|
|メッシュ圧縮|`Mesh Compression`|
|シェーダーの最適化|`Shader Optimization`|
|動的解像度|`Dynamic Resolution`|
|適応型画質|`Adaptive Quality`|
|オブジェクトプール|`Object Pooling`|
|リソースの解放|`Resource Disposal`|
