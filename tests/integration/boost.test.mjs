import test from 'node:test';
import assert from 'node:assert/strict';
import { actuate, capacity } from '../../examples/storm-demo/afterburner.js';
import { transient, cues } from '../../examples/storm-demo/mechanics.js';
import { serve } from '../../tools/serve.mjs';
import { launch } from '../../skills/game-graphics-director/scripts/capture-baseline.mjs';
test('mechanical stages precede red ignition and blue thrust; release retracts the rig', () => {
  const s = { stage: 0, spin: 0, pulse: 0 };
  const seq = [];
  for (let k = 0; k < capacity; k++) {
    actuate(s, true);
    seq.push({ ...s });
  }
  assert.equal(seq[70].ignition, 0);
  assert.ok(seq[74].spinRate > 0);
  assert.ok(seq[137].spinRate > seq[74].spinRate);
  assert.equal(seq[137].ignition, 1);
  assert.equal(seq[137].blue, 0);
  assert.equal(seq[187].blue, 1);
  assert.ok(seq[252].pulse > 0.98);
  for (let j = 0; j < 90; j++) actuate(s, false);
  assert.equal(s.stage, 0);
  assert.equal(s.ignition, 0);
  assert.ok(s.pulse < 0.002);
  for (const [i] of cues.entries()) {
    const a = transient(i, 48000);
    assert.ok(a.some((x) => Math.abs(x) > 0.1));
    assert.ok(a.every((x) => Number.isFinite(x) && Math.abs(x) < 1));
  }
});
test('recording replay: 60 Hz deployment, acceleration, retraction and repeatable position', async () => {
  const srv = await serve(),
    { browser } = await launch({ software: process.env.GGD_SOFTWARE === '1' });
  try {
    const p = await browser.newPage({ viewport: { width: 640, height: 360 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await p.goto(srv.url + '/storm-demo/?pv');
    await p.waitForFunction(() => !!window.__GGD, null, { timeout: 25000 });
    const trace = await p.evaluate(() => {
      const a = window.__GGD;
      a.controlled = true;
      return [382, 408, 463, 517, 554, 569, 581, 600, 631, 692, 920, 959, 517].map((t) => a.seek(t));
    });
    const f = trace.map((x) => x.state);
    assert.equal(f[0].stage, 0);
    assert.equal(f[1].stage, 24);
    assert.ok(f[2].spinRate > 0 && f[2].ignition === 0);
    assert.equal(f[3].ignition, 1);
    assert.equal(f[3].blue, 0);
    assert.ok(f[4].blue > 0 && f[4].blue < 1);
    assert.equal(f[5].blue, 1);
    for (let i = 5; i < 8; i++) assert.ok(f[i].speed < f[i + 1].speed);
    assert.ok(f[9].speed > 85);
    assert.equal(f[10].stage, 0);
    assert.ok(f[11].m < 900);
    assert.deepEqual(trace.at(-1), trace[3]);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    srv.close();
  }
});
