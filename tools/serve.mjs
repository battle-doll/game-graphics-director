import { build } from 'esbuild';
import http from 'node:http';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
export const games = ['threejs-demo', 'phaser-demo', 'r3f', 'webgl2', 'canvas', 'storm-demo'];
export async function serve(port = 0, settingsRoot = root + 'examples/') {
  const bundles = {};
  const page = fs.readFileSync(root + 'examples/index.html');
  const srv = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; script-src 'self';",
    );
    const [name, file] = req.url.split('?')[0].slice(1).split('/');
    const send = (type, x) => {
      res.setHeader('Content-Type', type + '; charset=utf-8');
      res.end(x);
    };
    if (!name)
      return send(
        'text/html',
        '<meta charset="utf-8"><title>Game Graphics Director</title><style>body{font:22px system-ui;padding:10%;background:#0e1932;color:white}a{display:block;color:#69eae1;margin:20px}</style><h1>Game Graphics Director</h1>' +
          games.map((g) => '<a href="/' + g + '/">' + g + ' ↗</a>').join(''),
      );
    if (games.includes(name)) {
      if (!file) return send('text/html', page);
      if (
        name === 'storm-demo' &&
        /^(?:facade\.png|(?:asphalt_02|concrete_wall_007)_(?:diff|nor_gl|rough)_1k\.jpg)$/.test(file)
      ) {
        const asset = root + 'examples/storm-demo/' + file;
        if (fs.existsSync(asset) && fs.lstatSync(asset).isFile()) {
          res.setHeader('Content-Type', file.endsWith('png') ? 'image/png' : 'image/jpeg');
          res.end(fs.readFileSync(asset));
          return;
        }
      }
      if (file === 'preset.json') {
        const p = settingsRoot + name + '/ggd.preset.json';
        return send(
          'application/json',
          fs.existsSync(p) && fs.lstatSync(p).isFile() ? fs.readFileSync(p) : 'null',
        );
      }
      if (file === 'main.js') {
        try {
          bundles[name] ??= build({
            entryPoints: [root + 'examples/' + name + '/main.jsx'],
            write: false,
            bundle: true,
            minify: true,
            define: { 'process.env.NODE_ENV': '"production"' },
            format: 'iife',
            target: 'es2022',
            legalComments: 'none',
          });
          return send('application/javascript', (await bundles[name]).outputFiles[0].contents);
        } catch (e) {
          console.error(e.message);
          res.writeHead(500).end();
          return;
        }
      }
    }
    res.writeHead(404).end();
  });
  return new Promise((ok, fail) =>
    srv.once('error', fail).listen(port, '127.0.0.1', () =>
      ok({
        url: 'http://127.0.0.1:' + srv.address().port,
        close: () => {
          srv.close();
          srv.closeAllConnections();
        },
      }),
    ),
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log('Game Graphics Director • ' + (await serve(Number(process.argv[2] || 4173))).url);
