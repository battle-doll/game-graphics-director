# Secondary adapters: inspection only

The scanner's signal table and version patterns in [analyze-project](../../scripts/analyze-project.mjs) are the working adapter boundary. The following are **integration plans**, not claims of tested runtimes. Identify actual engine and renderer together; do not infer shader feature support just from a package. Only use project-approved tools and a disposable test build.

|Signal|Confirm before editing|First experiment and parity test|
|---|---|---|
|Babylon.js · @babylonjs/core, BABYLON|WebGL or WebGPU, active camera and default pipeline|In the existing scene loop toggle a single image-processing setting. Replay a camera move; compare PBR environment intensity and UI color.|
|PlayCanvas · pc.Application, playcanvas|Installed engine version, camera layers, lightmapper|Make a copy of a material and vary one environment option. Fix delta time; compare draw lists and baked lighting seams.|
|WebGPU · navigator.gpu / WGSL|Adapter limits, actual feature set, output format, render graph|Vary one offscreen pass. Keep pipeline creation outside the timing window; expose timestamp data only when the feature is available. Check texture usages and validation errors.|
|Godot · project.godot|Confirm Forward+, Mobile or Compatibility and actual version|Duplicate the environment resource. Replay one path with a fixed seed and physics tick. Export movie frames and performance monitor samples separately.|
|Unity · ProjectVersion.txt|Built-in vs URP/HDRP, package lock, quality tier|Use a scene-local volume override or material copy in a test scene. Match the Game view and player camera. Compare frame debugger passes and standalone player timings.|
|Unreal · .uproject|Actual RHI, forward/deferred, scalability, dynamic resolution|Lock a sequencer path, test one post-process override, compare standalone frame timings. Never equate offline movie times with game FPS.|
|PixiJS · pixi.js / PIXI|Renderer backend, resolution, ticker owner|Disable automatic ticking in a fixture only. Step the same input; isolate filter bounds, texture switches and pixel alignment.|
|Bevy · Cargo.toml|Version, enabled features, render graph, fixed update schedule|Use a visual-only resource toggle. Keep fixed gameplay schedules untouched. Compare captured frames and render diagnostics on the same backend.|

For a new web binding, implement [the replay protocol](execution.md) and a fixture that fails when view, state or timing drift. Expose a small allowlist of effects. Add a planner row with a reason, cost and risk. Include tests with the effect absent and enabled, deterministic reset and resource lifetime. For native-only engines use their own capture and profiler; report manually until a native reader and parity tests exist. Do not enter invented browser evidence.
