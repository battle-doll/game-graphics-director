# 将游戏接入回放工具

[English](integration.md) | [한국어](integration.ko.md) | [日本語](integration.ja.md) | [简体中文](integration.zh-CN.md) | [Русский](integration.ru.md)

[← 返回首页](../README.zh-CN.md)

使用可信的测试构建。浏览器测试会运行游戏，回环地址过滤不能代替沙箱。先阅读[安全说明](security.zh-CN.md)和[引擎支持范围](supported-engines.zh-CN.md)。下列命令假定已在克隆的仓库中执行 `npm ci` 并安装 Chromium。请从仓库根目录运行，将 `GAME`、`NEW_RUN` 和 URL 换成实际值。

## 1. 运行前先检查

~~~sh
npm run ggd -- analyze --project GAME
npm run ggd -- run --project GAME --mode audit --out NEW_RUN
~~~

静态分析不会启动游戏。在游戏目录外或其内部的隐藏目录下新建输出目录。可在游戏根目录的可选文件 `graphics.json` 中声明：

~~~text
genre, dimension, artStyle, camera, lighting, materials,
platform, targetFPS, assetLicense, quality, issues
~~~

请根据实际渲染器核实声明。`issues` 是[诊断键](../skills/game-graphics-director/references/art-direction/diagnosis.json)数组。没有桥接器时，使用获准的本地 HTTP URL 可以截图并观察浏览器调度帧的节奏，**不能测量游戏 FPS 或做受控对比**。

## 2. 连接测试构建

用 [createBridge](../skills/game-graphics-director/scripts/adapters.mjs) 暴露 `window.__GGD`。游戏仍负责模拟、输入、资源清理和唯一的实时循环。仅接入已实现的[效果 ID](../skills/game-graphics-director/scripts/plan.mjs)。不要为了美化截图而更改物理、输入、碰撞、计分或存档进度。

~~~js
const api = createBridge(scene);
api.configure(savedPreset ?? defaults);
api.seek(0);
window.__GGD = api;
~~~

在现有循环内调用 `if (!api.controlled) api.live(inputs, deltaMs)`。受控期间暂停实时输入。只把经过验证的本地 `ggd.preset.json` 当作数据读取，绝不执行其中的内容。

- 用 `engine`、`effects`、可选的 `styles`、`seed`、`clock`、`replayId` 及适用时的 WebGL 上下文 `gl` 描述场景。
- `reset(seed)` 返回含 `tick` 的状态。`replay(tick)` 提供可重复的输入，`simulate(state, input)` 更新状态并推进逻辑步。
- `draw(state, effectSet, quality, style)` 只绘制，不改模拟。`view()` 返回相机位姿，`metrics()` 返回当前资源计数。快照必须可序列化且不含机密。
- 如自行实现协议，提供 `current()`、`configure(preset)`、`seek(tick)`、`frame()`、`snapshot()` 和 `metrics()`。seek 重置后回放并绘制。seek 和 snapshot 均返回 `{state, view, seed, clock, replay}`。frame 推进一个输入步并绘制一次。

Three.js/R3F 使用 `threeStats(renderer)` 和单一渲染路径。Phaser 3 在测试构建中暂停自动循环，每个逻辑步只推进一次，并暴露 `phaserStats(game)`。WebGL2 可使用 `webglUniform`。Canvas 调整大小后重新应用 `canvasSampling`。

## 3. 对比

~~~sh
npm run ggd -- run --project GAME --mode benchmark --url BEFORE --after-url AFTER --out .runs/pair
npm run ggd -- run --project GAME --mode enhance --url BEFORE --out .runs/effects --frames 240 --warmup 45
~~~

第一条命令比较两个已接入桥接器且获准测试的构建。第二条在同一构建内切换效果。省略 `--base` 可保留游戏初始设置；只有需要强制使用无效果的 High 基线时才指定它。回放时隐藏模式标签。只有场景已开放对应风格时才能用 `--mode stylize --style anime`。

~~~text
--mode auto|enhance|optimize|mobile|cinematic|stylize
--profile Low|Medium|High|Ultra|Adaptive
--platform desktop-balanced|desktop-high|mobile-balanced|mobile-high
--target 60 --iterations 5 --frames 240 --warmup 45
--width 960 --height 540 --dpr 1 --wait 3500
~~~

必要时工具会尝试更轻量的方案。`--explore` 允许在首个方案通过技术检查后继续。请先查看试验日志，再[评审画面](review.zh-CN.md)。
