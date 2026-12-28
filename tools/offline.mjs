import fs from 'node:fs';
import path from 'node:path';
import { serve } from './serve.mjs';
const folder = 'examples/storm-demo',
  file = process.argv[2] || 'dist/Night-Run-09.html';
fs.mkdirSync(path.dirname(file), { recursive: true });
const s = await serve();
try {
  const js = await fetch(s.url + '/storm-demo/main.js');
  if (!js.ok) throw Error('Bundle failed');
  const assets = Object.fromEntries(
    fs
      .readdirSync(folder)
      .filter((x) => /\.(png|jpg)$/.test(x))
      .map((x) => [
        x,
        'data:image/' +
          (x.endsWith('.png') ? 'png' : 'jpeg') +
          ';base64,' +
          fs.readFileSync(folder + '/' + x).toString('base64'),
      ]),
  );
  const notices = ['LICENSE', 'node_modules/three/LICENSE']
    .map((x) => fs.readFileSync(x, 'utf8'))
    .join('\n');
  const bundle = await js.text();
  if (bundle.toLowerCase().includes('</script')) throw Error('Unsafe inline bundle');
  const html = fs
    .readFileSync('examples/index.html', 'utf8')
    .replace(
      '<script src="./main.js"></script>',
      () =>
        '<script>/*\n' +
        notices +
        '\nRoad and concrete: Poly Haven CC0. Original vehicle and route. Generated facade.\n*/\nwindow.STORM_ASSETS=' +
        JSON.stringify(assets) +
        ';\n' +
        bundle +
        '\n</script>',
    );
  fs.writeFileSync(file, html, { flag: 'wx' });
  console.log('Offline build:', file);
} finally {
  s.close();
}
