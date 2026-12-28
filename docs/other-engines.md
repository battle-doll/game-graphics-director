# Other engines: inspection only

[English](other-engines.md) | [한국어](other-engines.ko.md) | [日本語](other-engines.ja.md) | [简体中文](other-engines.zh-CN.md) | [Русский](other-engines.ru.md)

[← Overview](../README.md)

The [scanner](../skills/game-graphics-director/scripts/analyze-project.mjs) recognizes source signals and version patterns. These are **integration plans**, not verified runtimes. Confirm the actual renderer and features in an approved disposable build. A dependency alone does not prove shader support.

|Engine and signal|Confirm first|First controlled experiment|
|---|---|---|
|Babylon.js · `@babylonjs/core`, `BABYLON`|WebGL or WebGPU, active camera and default pipeline|Toggle one image-processing setting in the existing loop. Replay a camera move and compare PBR environment intensity and UI color.|
|PlayCanvas · `pc.Application`, `playcanvas`|Engine version, camera layers, lightmapper|Change one environment option in a material copy. Fix the time step and check draw lists and lightmap seams.|
|WebGPU · `navigator.gpu` / WGSL|Adapter limits, features, output format, render graph|Vary one offscreen pass. Create pipelines outside timing, use timestamps only when supported and check texture usages and validation errors.|
|Godot · `project.godot`|Version and Forward+, Mobile or Compatibility|Duplicate the environment. Replay one path with fixed seed and physics tick. Export movie frames and monitor samples separately.|
|Unity · `ProjectVersion.txt`|Built-in, URP or HDRP, package lock, quality tier|Test one scene-local volume override or material copy. Match Game view and player camera. Compare Frame Debugger passes and standalone timings.|
|Unreal · `.uproject`|RHI, forward/deferred, scalability, dynamic resolution|Lock a Sequencer path. Test one post-process override and compare standalone frame times. Offline movie render time is not game FPS.|
|PixiJS · `pixi.js` / `PIXI`|Backend, resolution, ticker ownership|Disable automatic ticking only in a fixture. Step the same input and isolate filter bounds, texture changes and pixel alignment.|
|Bevy · `Cargo.toml`|Version, enabled features, render graph, fixed updates|Toggle a visual resource without changing gameplay schedules. Compare frames and render diagnostics on the same backend.|

For a web adapter, implement the [replay protocol](integration.md). Test missing and active effects, deterministic resets, resource lifetime and failures on view, state or timing drift. Allowlist only known effects and document cost, risk and rationale in the planner. For native engines use their own capture and profiler. Report manually until a native reader and parity tests exist; never invent browser data.
