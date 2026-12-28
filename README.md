# Game Graphics Director

[한국어](README.ko.md) · [Install](#install) · [Play the demos](#play-the-demos) · [Benchmarks](docs/benchmarks.md) · [MIT](LICENSE)

**An Agent Skill for improving game visuals without guessing what they cost.** It helps a coding agent audit a game, select style-compatible rendering changes, compare the same replay and reject changes that harm gameplay or miss the frame budget. It works locally. No paid service or API key is required.

![Night Run / 09 — in-engine view on a rain-soaked expressway](docs/media/night-run.jpg)

*Night Run / 09. An original Three.js test scene. The image is an in-engine camera view, not a concept render. The playable view is shown below.*

## Install

Clone this repository. With Node.js 22.12+ or 24, run the installer from this folder:

~~~sh
git clone https://github.com/battle-doll/game-graphics-director.git
cd game-graphics-director
node tools/install.mjs
~~~

This copies the skill and license into your home directory at `.agents/skills/game-graphics-director`. To scope it to one existing repository, pass its directory instead: `node tools/install.mjs ../my-game`. Choose **one** location. Existing installations are not overwritten. You can also copy [the skill folder](skills/game-graphics-director) and [LICENSE](LICENSE) manually. Start a new session in the game project. To uninstall, remove only the installed folder, after saving any local customizations.

~~~text
$game-graphics-director Audit this game. Preserve gameplay and target 60 FPS.
Improve the lighting and materials of this race without obscuring the next corner.
Optimize rendering performance on mobile. Show what you measured.
~~~

The host controls implicit selection. Explicit invocation is the most reliable. The optional local trigger test is not a model. Static analysis needs only Node; browser comparisons additionally require Playwright, Chromium and pngjs. From the **installed skill directory** for a standalone browser setup:

~~~sh
npm ci --ignore-scripts --prefix scripts
node scripts/node_modules/playwright/cli.js install chromium
~~~

## Play the demos

From the cloned repository root, install the demo and test dependencies:

~~~sh
npm ci
npx playwright install chromium
npm start
~~~

Open [Night Run / 09](http://127.0.0.1:4173/storm-demo/) in a WebGL2 browser. Use the arrow keys or WASD to drive and hold **Space** for at least 3.1 seconds to deploy the split wing, spin up both turbines and advance from red ignition to blue thrust. Audio starts after input. B toggles the baseline, ☰ changes individual effects and quality, P pauses, and R resets. For an offline single-file copy run `node tools/offline.mjs` and open `dist/Night-Run-09.html`.

![Split wing and twin turbines, red ignition and blue thrust](docs/media/deployment.jpg)

|Also included|Controls or purpose|
|---|---|
|[Frost Sprint](http://127.0.0.1:4173/threejs-demo/)|Arrows to drive the alpine regression track|
|[Phaser action](http://127.0.0.1:4173/phaser-demo/)|Left/right to move, up to jump, Space to attack|
|[R3F](http://127.0.0.1:4173/r3f/) · [WebGL2](http://127.0.0.1:4173/webgl2/) · [Canvas](http://127.0.0.1:4173/canvas/)|Small test fixtures, not full games|

**Before → after, identical replay.** The wet road, reflection probe, contact shading, light, depth, spray and lens effects change; steering, speed and camera do not. [Boost comparison](docs/media/boost.png) · [Enlarged crop](docs/media/detail.png)

![Left baseline, right enhanced. Same vehicle entering a left turn](docs/media/comparison.png)

## Audit and measure

The runner never starts an unknown game. With the demo server above still running, open a second terminal in the repository root. Each output directory must be new.

~~~sh
npm run ggd -- analyze --project examples/storm-demo
npm run ggd -- technique --name "Planar Reflection"
npm run ggd -- run --mode audit --project examples/storm-demo --out .runs/audit
npm run ggd -- run --mode enhance --base --project examples/storm-demo --url http://127.0.0.1:4173/storm-demo/ --out .runs/night --frames 240 --warmup 45
~~~

Read `report.html`, `report.md` or `report.json` in the run directory. An unreviewed visual result is **NOT TESTED** even when technical checks pass. Inspect the frames and fill a copy of the [review form](skills/game-graphics-director/references/evaluation/review.md). Never equate different pixels with better art. Review, apply and rollback are separate operations. The only persistent edit available from this CLI is a checked, create-only preset.

|Mode|Intent|
|---|---|
|audit · benchmark|Read-only analysis or a matched comparison, no promotion|
|enhance · cinematic|Prioritize visible gains within the target; cinematic starts at Ultra|
|optimize · mobile|Find cheaper settings; a viewport is not a real mobile GPU|
|stylize · auto|Use an explicitly exposed style or choose according to the measured budget|

For a new game, begin with the scan. Add the [replay bridge](skills/game-graphics-director/references/engines/execution.md) to a trusted test build for automated trials. Without it the runner cannot compare deterministic state or apply a change. The [86 cards](docs/techniques.md) describe options, not 86 implemented effects.

## Verify and extend

- [Benchmarks and limitations](docs/benchmarks.md) · [Supported engines](docs/supported-engines.md) · [Method](docs/methodology.md)
- [Architecture](docs/architecture.md) · [Assets](docs/assets.md) · [Security](docs/security.md) · [Distribution](docs/publishing.md)
- [Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Skill instructions](skills/game-graphics-director/SKILL.md)

Run `npm test` for local integration tests, `npm run proof -- .runs/proof` for measurements, and `npm run package` for the skill and source ZIPs. Optional: `npm run discovery` uses an installed Codex CLI and a temporary loopback request sink, without model inference. Set GGD_CODEX_BIN if the executable is not in the expected location.
