import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { serve, games } from '../../tools/serve.mjs';
import { run, persist, rate } from '../../skills/game-graphics-director/scripts/director.mjs';
import { launch } from '../../skills/game-graphics-director/scripts/capture-baseline.mjs';
import { reviewForm } from '../../skills/game-graphics-director/scripts/generate-report.mjs';
import { analyze } from '../../skills/game-graphics-director/scripts/analyze-project.mjs';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ggd-browser-')),
  software = process.env.GGD_SOFTWARE === '1';
const d = path.join(tmp, 'canvas');
let s, b;
before(async () => {
  fs.mkdirSync(d);
  for (const f of fs.readdirSync('examples/canvas'))
    if (f === 'graphics.json' || f === 'main.jsx')
      fs.copyFileSync(path.join('examples/canvas', f), path.join(d, f));
  s = await serve(0, tmp + '/');
  b = (await launch({ software })).browser;
});
after(async () => {
  await b?.close();
  s?.close();
});
const options = (name, id) => ({
  project: name === 'canvas' ? d : 'examples/' + name,
  out: path.join(tmp, id),
  mode: 'enhance',
  base: true,
  url: s.url + '/' + name + '/',
  width: 640,
  height: 360,
  frames: 36,
  warmup: 8,
  iterations: 1,
  target: 10,
  wait: software ? 20000 : 5000,
  software,
});
async function open(name, width = 960, height = 540) {
  const p = await b.newPage({ viewport: { width, height } });
  await p.goto(s.url + '/' + name + '/');
  await p.waitForFunction(() => !!window.__GGD, null, { timeout: software ? 30000 : 15000 });
  return p;
}
for (const [i, name] of games.entries()) {
  test('render, compare and replay ' + name, async () => {
    const o = options(name, name + '-run'),
      r = await run(o),
      t = r.trials[0];
    assert.equal(
      r.project.primary,
      ['Three.js', 'Phaser', 'React Three Fiber', 'WebGL2', 'Canvas', 'Three.js'][i],
    );
    assert.deepEqual(r.before.errors, []);
    assert.ok(t, r.notes.join());
    assert.deepEqual(t.errors, []);
    assert.deepEqual(t.finalState, r.before.finalState);
    for (const key of Object.keys(t.shots)) {
      assert.deepEqual(t.shots[key].state, r.before.shots[key].state);
      assert.ok(fs.existsSync(o.out + '/trial-1/' + key + '-zoom.png'));
    }
    assert.ok(t.comparison.motion.changedFraction > 0.003);
    assert.ok(t.metrics.fps > 0);
    assert.equal(t.metrics.frames, 36);
    assert.equal(r.best, null);
    assert.throws(() => persist('apply', o.out, o.project));
    const page = await b.newPage();
    await page.goto(
      new URL('file:///' + path.resolve(o.out, 'report.html').replaceAll('\\', '/').replace(/^\/+/, ''))
        .href,
    );
    assert.ok(
      await page
        .locator('img')
        .first()
        .evaluate((im) => im.naturalWidth === 1280),
    );
    await page.close();
  });
}
for (const name of [...games.slice(0, 2), 'storm-demo'])
  test('live input, reset, toggles, resize, resources ' + name, async () => {
    const p = await open(name);
    const racing = name !== 'phaser-demo';
    const key = racing ? 'ArrowUp' : 'ArrowRight';
    await p.keyboard.down(key);
    await p.waitForFunction(
      (r) => (r ? window.__GGD.snapshot().state.m > 0 : window.__GGD.snapshot().state.x > 365),
      racing,
    );
    await p.keyboard.up(key);
    if (!racing) {
      await p.keyboard.down('ArrowUp');
      await p.waitForFunction(() => window.__GGD.snapshot().state.y < 552);
      await p.keyboard.up('ArrowUp');
      await p.keyboard.down('Space');
      await p.waitForFunction(() => window.__GGD.snapshot().state.slash > 0);
      await p.keyboard.up('Space');
    } else {
      await p.keyboard.down('ArrowLeft');
      await p.waitForFunction(() => window.__GGD.snapshot().state.turn < -0.2);
      await p.keyboard.up('ArrowLeft');
      if (name === 'storm-demo') {
        await p.keyboard.down('Space');
        await p.waitForFunction(() => window.__GGD.snapshot().state.boost === 1);
        await p.keyboard.up('Space');
      }
    }
    await p.keyboard.press('r');
    await p.keyboard.press('b');
    assert.equal(await p.evaluate(() => window.__GGD.current().enhanced), false);
    await p.locator('#settings').click();
    await p.locator('section input').first().check();
    await p.locator('select').selectOption('Low');
    assert.equal(await p.evaluate(() => window.__GGD.current().profile), 'Low');
    await p.setViewportSize({ width: 844, height: 390 });
    const result = await p.evaluate(() => {
      const a = window.__GGD;
      a.controlled = true;
      const reset = a.seek(0);
      const cycles = [];
      for (let i = 0; i < 8; i++) {
        for (const profile of ['Low', 'Medium', 'High', 'Ultra', 'Adaptive']) {
          a.configure({ effects: i % 2 ? a.effects : [], profile, enhanced: !!(i % 2) });
          a.seek(65);
        }
        cycles.push(a.metrics());
      }
      const end = a.seek(3600),
        again = a.seek(65);
      return {
        reset,
        end,
        cycles,
        again,
        repeat: a.seek(65),
        w: document.querySelector('canvas').getBoundingClientRect().width,
      };
    });
    assert.equal(result.reset.state.tick, 0);
    assert.equal(result.w, 844);
    assert.deepEqual(result.again, result.repeat);
    assert.deepEqual(result.cycles.at(-1), result.cycles.at(-3));
    if (racing) assert.equal(result.end.state.m, name === 'storm-demo' ? 900 : 800);
    else assert.ok(result.again.state.score > 0);
    if (name === 'storm-demo') {
      await p.locator('#settings').click();
      await p.setViewportSize({ width: 390, height: 844 });
      await p.evaluate(() => window.__GGD.seek(3600));
      await p.getByRole('button', { name: /Restart/ }).click();
      assert.equal(await p.evaluate(() => window.__GGD.snapshot().state.m), 0);
      assert.equal(await p.locator('#finish').innerText(), '');
    }
    await p.close();
  });
test('actual forced slowdown rejected and lighter fallback tested', async () => {
  const o = options('canvas', 'fallback');
  o.url += '?slow';
  o.iterations = 2;
  o.target = 30;
  const r = await run(o);
  assert.equal(r.trials.length, 2);
  assert.ok(r.trials[0].problems.some((x) => /FPS|P95|target/.test(x)));
  assert.equal(r.trials[0].decision, 'revert');
  assert.ok(!r.trials[1].config.effects.includes('aura'));
  assert.ok(r.trials[1].metrics.fps > r.trials[0].metrics.fps);
});
test('injected movement drift fails and cannot promote', async () => {
  const o = options('canvas', 'drift');
  o.url += '?drift';
  const r = await run(o);
  assert.ok(r.trials[0].problems.some((p) => p.includes('gameplay')));
  assert.throws(() => persist('apply', o.out, d));
});
test('audit emits no trials and never edits source', async () => {
  const o = options('canvas', 'audit');
  o.mode = 'audit';
  delete o.base;
  const keys = analyze(d);
  const r = await run(o);
  assert.equal(r.trials.length, 0);
  assert.deepEqual(analyze(d), keys);
  assert.throws(() => persist('apply', o.out, d));
});
test('preset lifecycle with synthetic ratings; preserve conflicting edits', async () => {
  const o = options('canvas', 'review');
  const r = await run(o);
  const v = reviewForm(r);
  v.reviewer = 'synthetic test';
  const t = v.trials['trial-1'];
  t.note = 'fixture only';
  t.accept = true;
  for (const key of Object.keys(v.before)) {
    v.before[key] = '10000';
    t.values[key] = '11000';
  }
  for (const k of Object.keys(t.checks)) t.checks[k] = 'PASS';
  const file = path.join(tmp, 'ratings.json');
  fs.writeFileSync(file, JSON.stringify(v));
  // Isolate filesystem policy from timing noise and support software CI via a separate fixture.
  const reviewed = rate(o.out, file);
  if (reviewed.env.acceleration !== 'hardware' || !reviewed.best)
    assert.throws(() => persist('apply', o.out, d));
  else {
    assert.equal(reviewed.best, 'trial-1');
    const preset = path.join(d, 'ggd.preset.json');
    assert.match(persist('apply', o.out, d), /created/);
    assert.match(persist('apply', o.out, d), /unchanged/);
    const page = await open('canvas');
    assert.deepEqual(await page.evaluate(() => window.__GGD.current()), reviewed.trials[0].config);
    await page.close();
    const initial = fs.readFileSync(preset);
    fs.writeFileSync(preset, 'user change');
    assert.throws(() => persist('rollback', o.out, d));
    assert.throws(() => persist('apply', o.out, d));
    assert.equal(fs.readFileSync(preset, 'utf8'), 'user change');
    fs.writeFileSync(preset, initial);
    persist('rollback', o.out, d);
    assert.equal(fs.existsSync(preset), false);
    console.log('PASS real preset apply/reload/repeat/conflict/rollback');
  }
  fs.appendFileSync(o.out + '/trial-1/motion.png', 'corrupt');
  assert.throws(() => rate(o.out, file), /Stale image/);
});
