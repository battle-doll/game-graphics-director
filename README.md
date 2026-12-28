# Game Graphics Director

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Русский](README.ru.md)

**Improve game visuals without guessing what they cost.** This standalone Agent Skill helps a coding agent audit a game, compare rendering changes on the same replay and reject changes that affect gameplay or exceed the frame budget. It runs locally, without a paid service or API key.

[Install](#install) · [Controls & local demos](#play-the-demos) · [Benchmarks](docs/benchmarks.md) · [MIT](LICENSE)

[**🎮 Play Night Run / 09**](https://battle-doll.github.io/game-graphics-director/) · [▶ Watch the 16s PV](https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9) · [Download MP4 · 18.9 MB](https://github.com/battle-doll/game-graphics-director/releases/download/night-run-09-pv/Night-Run-PV-16s.mp4)

https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9

In-engine replay · 720p at 60 fps · Custom sound effects.

<details>
<summary>In-engine still · Select the image to open the video</summary>

[![Night Run / 09 — in-engine view on a rain-soaked expressway](docs/media/night-run.jpg)](https://github.com/battle-doll/game-graphics-director/releases/tag/night-run-09-pv)

</details>

## Install

From a terminal with Node.js 22.12+ or 24:

~~~sh
git clone https://github.com/battle-doll/game-graphics-director.git
cd game-graphics-director
node tools/install.mjs
~~~

This installs the skill and license in `.agents/skills/game-graphics-director` under your home directory. For just one existing project, use `node tools/install.mjs ../my-game` instead of the last command. Choose one location. The installer does not overwrite an existing copy. You can also copy [the skill folder](skills/game-graphics-director) and [LICENSE](LICENSE) manually. To uninstall, save your customizations and remove only the installed skill folder.

Open a new session in the game project. Try one of these prompts:

~~~text
$game-graphics-director Audit this game. Preserve gameplay and target 60 FPS.
$game-graphics-director Improve the lighting and materials without obscuring the next corner.
$game-graphics-director Optimize rendering on mobile. Show what you measured.
~~~

Explicit invocation is the most reliable. The host decides when to select a skill implicitly. The local routing test covers English and Korean, not live model selection. Static analysis needs only Node. For browser comparisons, install Playwright, Chromium and pngjs from the **installed skill directory**:

~~~sh
npm ci --ignore-scripts --prefix scripts
node scripts/node_modules/playwright/cli.js install chromium
~~~

## Play the demos

[**Play in your browser**](https://battle-doll.github.io/game-graphics-director/) — No installation or sign-in. Use a WebGL2 browser. Drive with the arrow keys or WASD and hold **Space** to boost. On touchscreens use **Gas**, **Boost** and the arrow buttons. Tap **Restart** after the finish.

### Run locally

In the **cloned repository root**:

~~~sh
npm ci
npx playwright install chromium
npm start
~~~

The links below point to your local server. Open [Night Run / 09](http://127.0.0.1:4173/storm-demo/) in a WebGL2 browser. Steer with the arrow keys or WASD. Hold **Space for at least 3.1 seconds** to deploy the split wing, spin up the turbines and progress from red ignition to blue thrust. Audio starts after input. **B** toggles the baseline, **☰** changes effects and quality, **P** pauses and **R** resets.

For an offline copy, run `node tools/offline.mjs` and open `dist/Night-Run-09.html`. To share, send the [public game link](https://battle-doll.github.io/game-graphics-director/) or the HTML file, not a localhost address.

![Split wing and twin turbines, red ignition and blue thrust](docs/media/deployment.jpg)

|Scene|Controls or purpose|
|---|---|
|[Frost Sprint](http://127.0.0.1:4173/threejs-demo/)|Arrow keys to drive the alpine regression track|
|[Phaser action](http://127.0.0.1:4173/phaser-demo/)|Left/right to move, up to jump, Space to attack|
|[R3F](http://127.0.0.1:4173/r3f/) · [WebGL2](http://127.0.0.1:4173/webgl2/) · [Canvas](http://127.0.0.1:4173/canvas/)|Small rendering tests, not full games|

**Baseline on the left, enhanced on the right.** Road reflections, lighting, contact shadows, depth, spray and lens effects change. Steering, speed and camera stay the same. [Boost comparison](docs/media/boost.png) · [Enlarged crop](docs/media/detail.png)

![The same car entering a left turn with both settings](docs/media/comparison.png)

## Audit and measure

The runner does not launch an unknown game. Leave the demo server running and open a second terminal in the repository root. Choose a new output directory for every run.

~~~sh
npm run ggd -- analyze --project examples/storm-demo
npm run ggd -- technique --name "Planar Reflection"
npm run ggd -- run --mode audit --project examples/storm-demo --out .runs/audit
npm run ggd -- run --mode enhance --base --project examples/storm-demo --url http://127.0.0.1:4173/storm-demo/ --out .runs/night --frames 240 --warmup 45
~~~

Open `report.html`, `report.md` or `report.json` in the output directory. A technical pass is **NOT TESTED** for visual quality until someone reviews the frames. Follow the [review, apply and rollback guide](docs/review.md). The CLI can create one verified preset, not overwrite game code.

|Mode|Purpose|
|---|---|
|`audit` · `benchmark`|Inspect or compare without applying changes|
|`enhance` · `cinematic`|Improve visuals within budget; cinematic starts at Ultra|
|`optimize` · `mobile`|Reduce cost. An emulated viewport is not a physical phone|
|`stylize` · `auto`|Choose an exposed style or let the measured budget guide the choice|

For another game, scan it first. Add the [replay bridge](docs/integration.md) to a trusted test build for controlled comparisons. The [86 technique cards](docs/techniques.md) describe options, not 86 built-in effects.

## Verify and extend

- [Benchmarks](docs/benchmarks.md) · [Supported engines](docs/supported-engines.md) · [Other engines](docs/other-engines.md) · [Measurement method](docs/methodology.md)
- [Architecture](docs/architecture.md) · [Assets](docs/assets.md) · [Security](docs/security.md) · [Distribution](docs/publishing.md)
- [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Agent instructions (English)](skills/game-graphics-director/SKILL.md)

Use `npm test` for integration tests, `npm run check` for preflight checks, `npm run proof -- .runs/proof` for measurements and `npm run package` for the skill and source ZIPs. Optional: `npm run discovery` tests an installed Codex CLI against a temporary loopback endpoint without model inference. Set `GGD_CODEX_BIN` if the executable is elsewhere.
