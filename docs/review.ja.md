# 評価・適用・取り消し

[English](review.md) | [한국어](review.ko.md) | [日本語](review.ja.md) | [简体中文](review.zh-CN.md) | [Русский](review.ru.md)

[← 概要](../README.ja.md)

[デモ手順](../README.ja.md)の `.runs/night` のように、条件をそろえて比較した新しい実行結果を使います。原寸の元画像と候補、拡大部、連続フレームを調べます。該当する場合は旋回、ヒット、リセット、リソースの生成と解放の繰り返しも確認します。画素差だけでは改善とは言えません。

## 1. 評価を記録する

出力先の `review-template.json` をリポジトリのルートに `ratings.json` としてコピーします。`evidence` は変更しません。`reviewer` に個人を特定しない役割名を入力します。`before` と各評価対象の `values`、`note`、`checks`、`accept` を記入します。

[評価表](../skills/game-graphics-director/assets/templates/rubric.json)の 5 項目を順に確認し、満たせば 1、不合格なら 0 の 5 文字の文字列を入力します。`"11010"` はその行の配点の 5 分の 3 です。分類全体が該当しない場合に限り**両側とも** `null` にし、`exclusions` に理由を書きます。資料不足の場合は未評価のままにします。得点は 100 × 獲得点 / 該当する満点です。

|分類|配点|判定順|
|---|---:|---|
|`Lighting`|15|主光源の向き · 影側の視認性 · 色温度の主従 · 接地感 · ハイライトの保持|
|`Materials`|15|材質の区別 · 正しい縮尺 · 安定したハイライト · 目立つ継ぎ目なし · 遠景の細部|
|`Composition`|10|明確な焦点 · 進行方向の余白 · 遮られない動作 · 奥行きの順序 · 画面の均衡|
|`Environment`|10|目印 · 奥行きの分離 · 一貫した縮尺 · 反復の抑制 · 道が分かる空間|
|`Animation`|10|予備動作 · 接触のタイミング · 重心移動 · 残りの動き · 滑らかなカメラ追従|
|`Visual Effects`|10|開始の明瞭さ · 軌道 · 衝撃の手掛かり · 画面を覆いすぎない · 自然な消失|
|`Art Consistency`|10|配色 · 形状の統一感 · 輪郭処理 · 細部の密度 · HUD の調和|
|`Readability`|10|プレイヤーの輪郭 · 危険物のコントラスト · 経路の明瞭さ · HUD の読みやすさ · 高速時の反応表示|
|`Visual Stability`|10|細かなちらつきなし · 残像なし · 安定した影 · 突然の出現なし · 明滅なし|

13 件の確認欄に `PASS`、`FAIL`、`BLOCKED`、`NOT TESTED` のいずれかを入力します。形状と見切れ、テクスチャ欠落、黒画面、シェーダー、深度の競合、影の縞、光漏れ、ちらつき、残像、過剰なブルーム、HUD の視認性、ゲーム動作、資源寿命を確認します。

## 2. 評価を反映する

~~~sh
npm run ggd -- review --out .runs/night --review ratings.json
~~~

[判定処理](../skills/game-graphics-director/scripts/generate-report.mjs)には `accept: true`、全検査の合格、技術的な劣化がないことが必要です。画質改善には得点の上昇が必要です。optimize/mobile は得点を下げず、FPS が 2% を超えて向上するか、P95・GPU 時間・CPU 発行時間のいずれかが 5% を超えて短縮する必要があります。合格候補の中で得点が高く、同点なら P95 が低いものを選びます。

## 3. 選択された結果だけを適用する

検証済みのデスクトップ実機で完全に解析し、その後変わっていないプロジェクトが `ggd.preset.json` を読み込む場合の例です。audit と benchmark は適用できません。既存の設定を置き換えず、新しいプリセットのみ作成します。

~~~sh
npm run ggd -- apply --project examples/storm-demo --out .runs/night
~~~

再読み込みしてプレイします。元に戻すには同じプロジェクトと出力先を使います。

~~~sh
npm run ggd -- rollback --project examples/storm-demo --out .runs/night
~~~

取り消し時は `receipt.json` とファイルのハッシュを照合し、一致する新規プリセットだけを削除します。変更されていた場合は編集を残して手動で確認してください。
