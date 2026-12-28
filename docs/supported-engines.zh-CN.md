# 引擎支持范围

[English](supported-engines.md) | [한국어](supported-engines.ko.md) | [日本語](supported-engines.ja.md) | [简体中文](supported-engines.zh-CN.md) | [Русский](supported-engines.ru.md)

[← 返回首页](../README.zh-CN.md)

“已测试”表示在 Chromium 中用同一段回放对比过随附场景，并不表示能自动改写使用该引擎的任意项目。[适配器](../skills/game-graphics-director/scripts/adapters.mjs)按需接入。静态扫描只能推断版本和渲染管线。依赖声明的版本范围、源码线索和运行时实测版本并不等价。

|运行环境|已验证的版本和管线|测试场景|场景提供的开关|
|---|---|---|---|
|Three.js|0.188.0 WebGL2|[Night Run](../examples/storm-demo/main.jsx) 和 [Frost Sprint](../examples/threejs-demo/main.jsx)，均可试玩|光照、接触阴影、雾、湿路面、反射探针、雨和水雾、镜头效果；Frost 中的雪、冰、阴影和卡通着色|
|React Three Fiber|9.8.2, React 19.3.1, Three r188|[手动渲染](../examples/r3f/main.jsx)|主光源和卡通材质|
|WebGL2|GLSL ES 3|[着色器测试](../examples/webgl2/main.jsx)|轮廓光 uniform 变量|
|Phaser|3.90.0 WebGL|[动作游戏](../examples/phaser-demo/main.jsx)，可试玩|纵深分层、光环、轮廓光和打击粒子|
|Canvas|HTML 2D context|[2D 测试](../examples/canvas/main.jsx)|色彩对比和光环|

Babylon.js、PlayCanvas、WebGPU、Godot、Unity、Unreal Engine、PixiJS 和 Bevy **仅用静态样例验证了检测能力，运行时未测试（NOT TESTED）**。参阅[八种接入方案](other-engines.zh-CN.md)。这里不包含移动真机跑分、原生运行时集成、跨浏览器认证或完整的生产环境 QA。Canvas 不一定使用硬件加速，仅凭浏览器的 GPU 信息无法确定某个画布实际采用的光栅化后端。

[技术索引](techniques.zh-CN.md) · [测量结果](benchmarks.zh-CN.md) · [适配器接入](integration.zh-CN.md)
