// Static, self-contained GitHub Pages build. No report, local preset or source map is published.
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

const out = process.argv[2] || 'dist/pages';
const write = (name, data) => fs.writeFileSync(path.join(out, name), data, { flag: 'wx' });
const read = (name) => fs.readFileSync(name, 'utf8');
const textures = JSON.parse(read('tools/release-files.json')).filter((name) =>
  /^examples\/storm-demo\/[^/]+\.(png|jpg)$/.test(name),
);
const { outputFiles } = await build({
  entryPoints: ['examples/storm-demo/main.jsx'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  target: 'es2022',
  legalComments: 'none',
});

const meta = `<title>Night Run / 09 · Game Graphics Director</title>
  <meta name="description" content="Drive a supercar through a rain-soaked city. A playable WebGL2 racing demo with keyboard and touch controls." />
  <meta property="og:title" content="Night Run / 09 · Play in your browser" />
  <meta property="og:description" content="Rain, city lights and twin turbines. Race 900 m on a midnight expressway." />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://battle-doll.github.io/game-graphics-director/cover.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  ${textures.map((f) => `<link rel="preload" as="image" crossorigin="anonymous" href="./${path.basename(f)}" />`).join('\n  ')}`;

const player = `<div id="boot" role="status" style="position:fixed;inset:0;z-index:3;display:grid;place-items:center;background:linear-gradient(#030b1759,#030b17c9),url(./cover.jpg) center/cover;text-align:center">
      <div>
        <b>NIGHT RUN <i>/ 09</i></b>
        <p id="message">Loading the city…</p>
        <a id="pv" hidden style="color:#a5fff5" href="https://github.com/battle-doll/game-graphics-director/releases/tag/night-run-09-pv">Watch the 16-second video</a>
        <noscript>Enable JavaScript to play.</noscript>
      </div>
    </div>
    <script>
      const bootScreen = document.getElementById('boot');
      function showFallback() {
        document.getElementById('message').textContent =
          'Unable to load the game. Check your connection and enable WebGL 2, then reload.';
        document.getElementById('pv').hidden = false;
      }
      window.addEventListener('error', showFallback, { once: true });
      window.addEventListener('unhandledrejection', showFallback, { once: true });
      // The first HUD update follows texture loading and initialization of the scene.
      const ready = new MutationObserver(() => {
        ready.disconnect();
        bootScreen.remove();
        window.removeEventListener('error', showFallback);
        window.removeEventListener('unhandledrejection', showFallback);
      });
      ready.observe(document.querySelector('output'), { childList: true });
      // Use relative texture URLs without requesting a developer's local preset.
      window.STORM_ASSETS = {};
    </script>
    <script src="./main.js" onerror="showFallback()"></script>`;

const html = read('examples/index.html')
  .replace('<title>Game Graphics Director</title>', () => meta)
  .replace('<script src="./main.js"></script>', () => player);
if (!html.includes(player) || !html.includes(meta)) throw Error('Unexpected demo template');
const notices = [
  read('LICENSE'),
  read('node_modules/three/LICENSE'),
  'Road and concrete: Poly Haven CC0. Original vehicle and route. Generated facade.',
].join('\n');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.mkdirSync(out);
write('.nojekyll', '');
write('index.html', html);
write('main.js', '/*\n' + notices + '\n*/\n' + outputFiles[0].text);
write('cover.jpg', fs.readFileSync('docs/media/night-run.jpg'));
for (const file of textures) write(path.basename(file), fs.readFileSync(file));
console.log('Night Run / 09 · static site:', out);
