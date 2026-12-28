# Connect a game to the replay runner

[English](integration.md) | [한국어](integration.ko.md) | [日本語](integration.ja.md) | [简体中文](integration.zh-CN.md) | [Русский](integration.ru.md)

[← Overview](../README.md)

Use a trusted test build. Browser tests execute the game; a loopback filter is not a sandbox. Start with [security](security.md) and [engine support](supported-engines.md). The commands below assume a cloned repository with `npm ci` and Chromium installed. Run them from its root. Replace `GAME`, `NEW_RUN` and URLs with your own values.

## 1. Inspect before running

~~~sh
npm run ggd -- analyze --project GAME
npm run ggd -- run --project GAME --mode audit --out NEW_RUN
~~~

Static analysis does not start the game. Put the new output directory outside the game or under a hidden directory inside it. The optional `graphics.json` in the game root can declare:

~~~text
genre, dimension, artStyle, camera, lighting, materials,
platform, targetFPS, assetLicense, quality, issues
~~~

Check declarations against the actual renderer. `issues` is an array of [diagnostic keys](../skills/game-graphics-director/references/art-direction/diagnosis.json). An approved local HTTP URL without a bridge allows screenshots and observation of browser frame scheduling, **not game FPS or controlled comparisons**.

## 2. Bind the test build

Use [createBridge](../skills/game-graphics-director/scripts/adapters.mjs) to expose `window.__GGD`. The game still owns simulation, input, cleanup and the only live loop. Use already implemented [effect IDs](../skills/game-graphics-director/scripts/plan.mjs). Do not change physics, input, collisions, scoring or saved progress to improve a screenshot.

~~~js
const api = createBridge(scene);
api.configure(savedPreset ?? defaults);
api.seek(0);
window.__GGD = api;
~~~

In the existing loop call `if (!api.controlled) api.live(inputs, deltaMs)`. Suspend live input while controlled. Only load validated local `ggd.preset.json` as data, never as executable code.

- Describe the scene with `engine`, `effects`, optional `styles`, `seed`, `clock`, `replayId` and the WebGL context `gl` if present.
- `reset(seed)` returns a state with `tick`. `replay(tick)` provides repeatable input. `simulate(state, input)` updates that state and advances the tick.
- `draw(state, effectSet, quality, style)` renders without changing simulation. `view()` returns camera pose and `metrics()` current resource counts. Snapshots must be serializable and contain no secrets.
- For a direct implementation use `current()`, `configure(preset)`, `seek(tick)`, `frame()`, `snapshot()` and `metrics()`. Seeking resets, replays and draws. Both seek and snapshot return `{state, view, seed, clock, replay}`. A frame advances one input tick and draws once.

Three.js/R3F: use `threeStats(renderer)` and one render path. Phaser 3: pause the automatic loop in the test build, step once per tick and expose `phaserStats(game)`. WebGL2: use `webglUniform`. Canvas: reapply `canvasSampling` after resizing.

## 3. Compare

~~~sh
npm run ggd -- run --project GAME --mode benchmark --url BEFORE --after-url AFTER --out .runs/pair
npm run ggd -- run --project GAME --mode enhance --url BEFORE --out .runs/effects --frames 240 --warmup 45
~~~

The first command compares two approved builds with the bridge. The second tests switches in one build. Omit `--base` to keep the game's starting configuration; specify it only to force High with no effects. Hide mode labels during replay. For a style trial use `--mode stylize --style anime` only if the scene advertises that style.

~~~text
--mode auto|enhance|optimize|mobile|cinematic|stylize
--profile Low|Medium|High|Ultra|Adaptive
--platform desktop-balanced|desktop-high|mobile-balanced|mobile-high
--target 60 --iterations 5 --frames 240 --warmup 45
--width 960 --height 540 --dpr 1 --wait 3500
~~~

The runner tries lighter options when necessary. `--explore` continues beyond the first technical pass. Read the trial log, then [review the images](review.md).
