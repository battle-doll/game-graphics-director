# Benchmarks · 0.1.0

[English](benchmarks.md) | [한국어](benchmarks.ko.md) | [日本語](benchmarks.ja.md) | [简体中文](benchmarks.zh-CN.md) | [Русский](benchmarks.ru.md)

[← Overview](../README.md)

**Live play.** In a separate offline Night Run smoke test with a 1600 × 900 drawing buffer, observing distinct game updates on display callbacks during throttle, mechanical deployment and boost yielded 360 updates over 6.006 seconds (**59.94 updates/s**; P95 18.3 ms). The live game targets 60 Hz. This is not a monitor scanout measurement.

**Controlled comparison.** Windows x64, RTX 3070, ANGLE D3D11, Chromium 161.0.8219.4, hardware WebGL, 960 × 540 viewport, DPR 1. 45 warm-up frames, then 240 intervals per sample, one render per requestAnimationFrame. The test loop bypasses the live 60 Hz cap. A roughly 165 Hz ceiling hides rendering costs. These short measurements are not promises for other devices.

|Scene|Avg FPS|1% low|P95 ms|CPU submit ms|GPU query ms|Draw calls|
|---|---:|---:|---:|---:|---:|---:|
|Night Run|165.02 → 165.00|161.29 → 161.29|6.10 → 6.10|0.94 → 2.73|2.70 → 4.72|157.73 → 774.32|
|Frost Sprint|165.00 → 165.02|161.29 → 161.29|6.10 → 6.20|0.47 → 0.73|0.33 → 0.62|89.65 → 138.07|
|Phaser action|165.00 → 165.00|161.29 → 160.43|6.20 → 6.20|0.16 → 0.23|— → —|1.00 → 5.00|
|R3F|165.00 → 165.00|161.29 → 161.29|6.20 → 6.10|0.13 → 0.12|0.02 → 0.07|1.00 → 1.00|
|WebGL2|164.98 → 165.03|161.29 → 161.29|6.20 → 6.20|0.03 → 0.03|0.01 → 0.05|1.00 → 1.00|
|Canvas|165.02 → 164.99|160.43 → 160.43|6.20 → 6.20|0.03 → 0.04|— → —|— → —|

Before → first candidate; High with empty effects versus the planner’s selected bindings. A dash means unavailable, not zero. See [numeric details and review](measurements.json) and [method](methodology.md). The resource counts include warmed assets. Timings cover the initial input window; boost is inspected in the late paired frames, the separate live test and replay integration test, not the initial 240-frame average. Capture was outside the timing window.

## What changed in Night Run

The probe captures the city from the car and the road uses a separate distorted planar pass. Together with lighting, atmospheric depth, rain, contact shading and optics, these are visibly more expensive even with stable average FPS. The extra views drive submission count. On a weaker device isolate road and reflections first, then compare a lower internal scale. The transformations and handling are identical for both presets.

The [rubric](../skills/game-graphics-director/assets/templates/rubric.json) gave **64 → 84 / 100** in one agent review, not a user study or a score generated from pixel deltas. The useful gains were grounding, highlights on the body and layer separation. Bright lamp cores can clip, fine geometry aliases, and towers repeat. Static, turn, boost and subsequent frames were inspected. The other five scenes have technical comparisons, not a signed-off visual score. No other candidate was promoted.

![Same boost tick with the two graphics configurations](media/boost.png)

## Scope

50 local tests on the release build cover route examples (2 explicit, 12 positive, 12 negative), engine detection, six browser replays, playable controls, deployment and retraction, mode gates, repeated settings, deliberate slowdown, state drift and rollback. Codex CLI 0.145.0 found the installed skill and included its instructions in a local explicit request. A loopback fixture ended it before inference. Implicit selection by a live model, physical phones, secondary engine runtimes, remote CI and extended soak tests are not measured here.

Reproduce the comparison with `npm run proof -- .runs/new-benchmark` from the repository root. Re-run review on the new evidence: ratings cannot be transferred between runs.
