# 评审、应用与回滚

[English](review.md) | [한국어](review.ko.md) | [日本語](review.ja.md) | [简体中文](review.zh-CN.md) | [Русский](review.ru.md)

[← 返回首页](../README.zh-CN.md)

使用在相同条件下新生成的对比结果，例如[演示步骤](../README.zh-CN.md)中的 `.runs/night`。查看原版和候选方案的原尺寸画面、局部放大图与相邻帧。视情况检查转弯、打击、重置和反复创建与释放资源。像素变化本身不等于改善。

## 1. 记录判断

将运行目录中的 `review-template.json` 复制到仓库根目录并命名为 `ratings.json`。不要更改 `evidence`。在 `reviewer` 中填写角色，而非个人身份信息。填写 `before`，并为每个已评审方案填写 `values`、`note`、`checks` 和 `accept`。

按[量表](../skills/game-graphics-director/assets/templates/rubric.json)每行的五项观察顺序输入五位字符串。满足填 1，失败填 0。`"11010"` 可得该行权重的五分之三。只有整个维度均不适用时，才能在**两侧同时**填写 `null`，并在 `exclusions` 中说明原因。缺少证据时暂不评审。得分 = 100 × 已得权重 / 适用权重。

|维度|权重|按顺序观察|
|---|---:|---|
|`Lighting`|15|主光方向 · 暗面可辨 · 色温层次 · 接地感 · 保留高光|
|`Materials`|15|材质类别分明 · 比例正确 · 高光稳定 · 无明显接缝 · 远处保留细节|
|`Composition`|10|焦点清晰 · 前进方向留白 · 动作无遮挡 · 纵深顺序 · 画面平衡|
|`Environment`|10|地标 · 前后景分离 · 比例统一 · 控制重复 · 便于辨路|
|`Animation`|10|预备动作 · 接触时机 · 重心转移 · 跟随动作 · 相机平滑跟踪|
|`Visual Effects`|10|起效清晰 · 轨迹明确 · 冲击提示 · 覆盖适度 · 干净消散|
|`Art Consistency`|10|配色 · 造型语言 · 边缘处理 · 细节尺度 · HUD 协调|
|`Readability`|10|玩家轮廓 · 危险物对比度 · 路径清楚 · HUD 易读 · 高速反馈|
|`Visual Stability`|10|无细碎闪动 · 无拖影 · 阴影稳定 · 无突然跳出 · 无闪烁|

13 个检查项分别填写 `PASS`、`FAIL`、`BLOCKED` 或 `NOT TESTED`。检查几何体和裁切、纹理缺失、黑屏、着色器、深度冲突、阴影条纹、漏光、闪烁、残影、过度泛光、HUD 可读性、玩法和资源生命周期。

## 2. 提交本地评审结果

~~~sh
npm run ggd -- review --out .runs/night --review ratings.json
~~~

[判定逻辑](../skills/game-graphics-director/scripts/generate-report.mjs)要求 `accept: true`、全部检查通过且无技术性回退。画面改善模式需要分数提高。optimize/mobile 要求分数不下降，且 FPS 提升超过 2%，或者 P95、GPU 时间、CPU 提交时间中至少一项下降超过 5%。合格方案中取分数最高者；同分时优先选 P95 较低者。

## 3. 只应用选中的结果

以下示例适用于已在桌面真实硬件上验证、扫描完整、之后未改动且会读取 `ggd.preset.json` 的项目。audit 和 benchmark 模式不能应用结果。命令只新建预设，不会替换现有设置。

~~~sh
npm run ggd -- apply --project examples/storm-demo --out .runs/night
~~~

重新加载并试玩。若要撤销，使用同一项目和输出目录：

~~~sh
npm run ggd -- rollback --project examples/storm-demo --out .runs/night
~~~

回滚时核对 `receipt.json` 和文件摘要，只删除匹配的新建预设。如果文件已经改变，请保留改动并手动检查。
