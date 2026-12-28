# 其他引擎：仅支持静态检查

[English](other-engines.md) | [한국어](other-engines.ko.md) | [日本語](other-engines.ja.md) | [简体中文](other-engines.zh-CN.md) | [Русский](other-engines.ru.md)

[← 返回首页](../README.zh-CN.md)

[扫描器](../skills/game-graphics-director/scripts/analyze-project.mjs)识别源码线索和版本模式。下表是**接入方案**，不是运行时验证结果。请在获准使用的一次性测试版本中确认实际渲染器和功能。仅凭依赖项不能判断着色器功能是否可用。

|引擎和线索|先确认|第一次受控实验|
|---|---|---|
|Babylon.js · `@babylonjs/core`, `BABYLON`|WebGL 或 WebGPU、当前相机和默认管线|在现有循环中切换一项图像处理设置。回放同一段镜头移动，对比 PBR 环境光强度和 UI 颜色。|
|PlayCanvas · `pc.Application`, `playcanvas`|引擎版本、相机图层、光照贴图烘焙器|在材质副本中修改一个环境选项。固定时间步长，检查绘制列表和光照贴图接缝。|
|WebGPU · `navigator.gpu` / WGSL|适配器限制、实际功能、输出格式、渲染图|只改变一个离屏通道。管线创建放在计时之外，仅在支持时使用时间戳。检查纹理用途和验证错误。|
|Godot · `project.godot`|版本及 Forward+、Mobile 或 Compatibility|复制环境资源。固定种子和物理步长，回放同一路径，分开导出影片帧和性能监视器采样。|
|Unity · `ProjectVersion.txt`|Built-in、URP 或 HDRP、依赖锁文件、质量级别|只在测试场景中尝试一个 Volume 覆盖项或材质副本。对齐 Game 视图和玩家相机，对比 Frame Debugger 的通道及独立运行时的计时。|
|Unreal · `.uproject`|RHI、前向或延迟渲染、可伸缩性、动态分辨率|锁定 Sequencer 路径，覆盖一项后处理设置，对比独立运行的帧时间。离线影片渲染时间不是游戏 FPS。|
|PixiJS · `pixi.js` / `PIXI`|后端、分辨率、ticker 的控制方|仅在测试场景中关闭自动更新。用相同输入单步推进，分别检查滤镜边界、纹理切换和像素对齐。|
|Bevy · `Cargo.toml`|版本、启用的功能、渲染图、固定更新计划|只切换视觉资源，不改变玩法更新计划。在同一后端比较截图和渲染诊断。|

网页适配器应实现[回放协议](integration.zh-CN.md)。测试缺少效果和启用效果两种情形、可重复重置及资源生命周期，并确保视角、状态或时序偏离时测试会失败。只允许已确认的效果，在规划器中记录开销、风险和理由。原生引擎使用自带的捕获工具和性能分析器。在专用读取器和一致性测试就绪之前手动报告，绝不编造浏览器测量数据。
