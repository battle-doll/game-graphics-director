import { PNG } from 'pngjs';
import fs from 'node:fs';
import path from 'node:path';
import { digest } from './analyze-project.mjs';
export function inspect(data) {
  const { width, height, data: d } = PNG.sync.read(data);
  let dark = 0,
    white = 0,
    sum = 0;
  for (let i = 0; i < d.length; i += 4) {
    const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    dark += y < 5;
    white += y > 250;
    sum += y;
  }
  const n = width * height;
  return {
    width,
    height,
    sha256: digest(data),
    black: dark / n > 0.98,
    clippedFraction: white / n,
    luma: sum / n,
  };
}
export function compare(before, after, dir, label, focus = [0.5, 0.63]) {
  const a = PNG.sync.read(fs.readFileSync(before)),
    b = PNG.sync.read(fs.readFileSync(after));
  const { width: w, height: h } = a;
  if (w !== b.width || h !== b.height) throw Error('Capture size changed');
  const both = new PNG({ width: w * 2, height: h });
  const cw = Math.max(1, Math.floor(w * 0.34)),
    ch = Math.max(1, Math.floor(h * 0.37)),
    zoom = new PNG({ width: cw * 4, height: ch * 2 });
  const left = Math.min(w - cw, Math.max(0, Math.round(w * focus[0] - cw / 2))),
    top = Math.min(h - ch, Math.max(0, Math.round(h * focus[1] - ch / 2)));
  let changed = 0,
    diff = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    let d = 0;
    for (let k = 0; k < 3; k++) d += Math.abs(a.data[i + k] - b.data[i + k]);
    changed += d > 0;
    diff += d;
  }
  for (const [n, src] of [a, b].entries()) {
    PNG.bitblt(src, both, 0, 0, w, h, n * w, 0);
    for (let y = 0; y < ch * 2; y++)
      for (let x = 0; x < cw * 2; x++) {
        const ix = 4 * ((top + (y >> 1)) * w + left + (x >> 1));
        zoom.data.writeUInt32BE(src.data.readUInt32BE(ix), 4 * (y * cw * 4 + n * cw * 2 + x));
      }
  }
  for (const [suffix, p] of [
    ['pair', both],
    ['zoom', zoom],
  ])
    fs.writeFileSync(path.join(dir, label + '-' + suffix + '.png'), PNG.sync.write(p));
  return {
    changedFraction: changed / (w * h),
    meanAbsoluteChannelDelta: diff / (w * h * 3),
    crop: [left, top, cw, ch],
  };
}
