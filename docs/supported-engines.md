# Support matrix

[English](supported-engines.md) | [한국어](supported-engines.ko.md) | [日本語](supported-engines.ja.md) | [简体中文](supported-engines.zh-CN.md) | [Русский](supported-engines.ru.md)

[← Overview](../README.md)

“Tested” means the included scene was run in a Chromium browser with matched replay, not that any project using the engine can be rewritten automatically. The [adapter](../skills/game-graphics-director/scripts/adapters.mjs) is opt-in. A static scan identifies likely versions and pipelines; a range, a source hint and a measured runtime are different.

|Runtime|Version / pipeline exercised|Test surface|Switches in fixture|
|---|---|---|---|
|Three.js|0.188.0 WebGL2|[Night Run](../examples/storm-demo/main.jsx) and [Frost Sprint](../examples/threejs-demo/main.jsx), playable|Lighting, contact, fog; wet pavement, probe reflections, rain/spray, lens response; snow, ice, shadows and toon in Frost|
|React Three Fiber|9.8.2, React 19.3.1, Three r188|[Manual rendering](../examples/r3f/main.jsx)|Key light and toon material|
|WebGL2|GLSL ES 3|[Shader fixture](../examples/webgl2/main.jsx)|Rim uniform|
|Phaser|3.90.0 WebGL|[Action game](../examples/phaser-demo/main.jsx), playable|Depth layers, aura, rim and impact particles|
|Canvas|HTML 2D context|[2D fixture](../examples/canvas/main.jsx)|Color contrast and aura|

Babylon.js, PlayCanvas, WebGPU, Godot, Unity, Unreal Engine, PixiJS and Bevy: **static fixture detection tested; runtime NOT TESTED**. See the [eight integration plans](other-engines.md). No mobile hardware benchmark, native runtime integration, cross-browser certification or production-wide QA is implied. Canvas may be accelerated or not; browser GPU information alone does not prove the raster backend of an individual canvas.

[Technique index](techniques.md) · [Measurements](benchmarks.md) · [Adapter guide](integration.md)
