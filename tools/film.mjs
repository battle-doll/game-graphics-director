// Deterministic real renderer capture, not a real-time performance measurement.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './serve.mjs';

const file = process.argv[2] || 'dist/Night-Run-09.mp4',
  mix = process.argv[3];
if (fs.existsSync(file)) throw Error('Choose a new output file');
if (!mix || !fs.statSync(mix).isFile())
  throw Error('Provide your own licensed 16 second sound mix as argument 2.');
fs.mkdirSync(path.dirname(file), { recursive: true });
const browser = await chromium.launch({ channel: 'chromium' }),
  server = await serve();
let encoder;
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }),
    errors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(server.url + '/storm-demo/?pv');
  await page.waitForFunction(() => !!window.__GGD);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const g = window.__GGD;
    g.controlled = true;
    g.seek(0);
  });
  encoder = spawn(
    process.env.FFMPEG || 'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'warning',
      '-n',
      '-f',
      'image2pipe',
      '-framerate',
      '60',
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-i',
      mix,
      '-map',
      '0:v',
      '-map',
      '1:a',
      '-vf',
      'scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p,fade=t=out:st=15.63:d=0.37',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-threads',
      '8',
      '-crf',
      '16',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      '-t',
      '16',
      file,
    ],
    { windowsHide: true, stdio: ['pipe', 'ignore', 'inherit'] },
  );
  const completed = once(encoder, 'close');
  completed.catch(() => {});
  encoder.stdin.on('error', (e) => errors.push(e.message));
  encoder.on('error', (e) => errors.push(e.message));
  for (let i = 0; i < 960; i++) {
    const shot = await page.evaluate((i) => {
      const a = window.__GGD;
      if (i) a.frame(1000 / 60);
      const cv = a.gl.canvas;
      if (
        a.snapshot().state.tick !== i ||
        a.gl.isContextLost() ||
        cv.width !== 1920 ||
        cv.height !== 1080
      )
        throw Error('Frame mismatch');
      return cv.toDataURL('image/jpeg', 0.977).split(',')[1];
    }, i);
    if (errors.length || !shot || encoder.exitCode !== null)
      throw Error(errors[0] || 'Failed to encode');
    if (!encoder.stdin.write(Buffer.from(shot, 'base64'))) await once(encoder.stdin, 'drain');
    if (i % 120 === 0) console.log(i + '/960');
  }
  encoder.stdin.end();
  const [result] = await completed;
  if (result !== 0 || errors.length) throw Error('Encoder: ' + result + ' ' + errors.join('; '));
  console.log('Captured 960 frames at 1920x1080, 60 fps:', file);
} finally {
  encoder?.stdin?.end();
  server.close();
  await browser.close();
}
