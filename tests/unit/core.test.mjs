import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { analyze } from '../../skills/game-graphics-director/scripts/analyze-project.mjs';
import { plan, modes } from '../../skills/game-graphics-director/scripts/plan.mjs';
import { score, review, checks } from '../../skills/game-graphics-director/scripts/generate-report.mjs';
import { Adaptive, targets } from '../../skills/game-graphics-director/scripts/quality.mjs';
import { distribution, regression } from '../../skills/game-graphics-director/scripts/benchmark.mjs';
import { gpuKind, localURL } from '../../skills/game-graphics-director/scripts/capture-baseline.mjs';
import { run, main } from '../../skills/game-graphics-director/scripts/director.mjs';
import rubric from '../../skills/game-graphics-director/assets/templates/rubric.json' with { type: 'json' };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'graphics-test-'));
const save = (dir, k, s) =>
  fs.writeFileSync(path.join(dir, k), typeof s === 'string' ? s : JSON.stringify(s));
test('mean FPS, 1% slow tail, nearest rank and budget', () => {
  const a = distribution([...Array(99).fill(10), 110]);
  assert.equal(a.fps, 90.909);
  assert.equal(a.low1, 9.091);
  assert.equal(a.p99, 10);
  assert.throws(() => distribution([0]));
  assert.ok(regression(a, distribution(Array(120).fill(21)), 60).length > 0);
  assert.ok(!regression(a, a, 60).length);
});
test('hysteresis and hold, no frame-to-frame oscillation', () => {
  const a = new Adaptive();
  for (let i = 0; i < 59; i++) assert.equal(a.push(30), 'High');
  assert.equal(a.push(30), 'Medium');
  for (let i = 0; i < 239; i++) assert.equal(a.push(9), 'Medium');
  assert.equal(a.push(9), 'High');
  for (let i = 0; i < 300; i++) assert.equal(a.push(16.6), 'High');
});
test('rubric excludes N/A, never treats unknown as pass', () => {
  const x = Object.fromEntries(Object.keys(rubric).map((k) => [k, '11111']));
  assert.equal(score(x).normalized, 100);
  x.Lighting = null;
  x.Materials = '00000';
  assert.equal(score(x).normalized, 82.353);
  assert.throws(() => score({}));
  assert.throws(() => score({ ...x, Lighting: '1111?' }));
});
test('best verified trial beats higher rejected score; failing checks block', () => {
  const f = (bits) => Object.fromEntries(Object.keys(rubric).map((k) => [k, bits]));
  const m = { fps: 60, p95: 17 },
    r = {
      plan: { strategy: 'enhance' },
      before: { metrics: m },
      trials: ['1', '2', '3'].map((id) => ({
        id,
        evidence: id,
        problems: id === '3' ? ['GPU exceeds budget'] : [],
        metrics: m,
      })),
    };
  const rate = (id, bits) => ({
    accept: true,
    values: f(bits),
    note: 'inspected',
    evidence: id,
    checks: Object.fromEntries(checks.map((k) => [k, 'PASS'])),
  });
  const v = {
    before: f('10000'),
    reviewer: 'test',
    trials: { 1: rate('1', '11000'), 2: rate('2', '11100'), 3: rate('3', '11111') },
  };
  assert.equal(review(r, v).best, '2');
  v.trials[2].checks.shaders = 'FAIL';
  assert.equal(review(r, v).best, '1');
  v.trials[1].evidence = 'stale';
  assert.throws(() => review(r, v));
});
test('guard browser origin and software reporting', () => {
  for (const s of ['http://localhost:3333', 'http://127.0.0.1/a']) assert.ok(localURL(s));
  for (const s of ['file:///game', 'http://example.org', 'http://127.0.0.1.example.org'])
    assert.throws(() => localURL(s));
  assert.equal(gpuKind('Vulkan SwiftShader', 'enabled'), 'software');
  assert.equal(gpuKind('ANGLE (NVIDIA)', 'enabled'), 'hardware');
  assert.equal(gpuKind('redacted', 'enabled'), 'unknown');
});
test('analysis avoids execution and respects lock, asset resolution and GLTF', async () => {
  const d = tmp(),
    out = tmp() + '/audit';
  save(d, 'package.json', { dependencies: { three: '^0.188.0' }, scripts: { start: 'throw' } });
  save(d, 'package-lock.json', { packages: { 'node_modules/three': { version: '0.188.0' } } });
  save(
    d,
    'game.js',
    "import * as T from 'three'; new T.PerspectiveCamera(); throw Error('never import me')",
  );
  save(d, 'unit.gltf', { meshes: [{ primitives: [{ indices: 0 }] }], accessors: [{ count: 30 }] });
  fs.copyFileSync('skills/game-graphics-director/assets/icon.png', path.join(d, 'hero.png'));
  const before = analyze(d);
  assert.equal(before.engines[0].version, '0.188.0');
  assert.equal(before.dimension, '3D candidate');
  assert.equal(before.models[0].triangles, 10);
  assert.ok(before.textures[0].resolution[0] >= 256);
  await run({ project: d, out, mode: 'audit' });
  assert.deepEqual(before, analyze(d));
  for (const ext of ['md', 'json', 'html']) assert.ok(fs.statSync(out + '/report.' + ext).size > 500);
  await assert.rejects(run({ project: d, out, mode: 'audit' }));
});
test('secondary adapters detect fixture evidence, not runtime support', () => {
  for (const [key, file, src] of [
    ['Unity', 'ProjectVersion.txt', 'm_EditorVersion: 2022.3.2f1'],
    ['Godot', 'project.godot', 'config/features=PackedStringArray("4.3")'],
    ['Unreal Engine', 'a.uproject', '{"EngineAssociation":"5.5"}'],
    ['Bevy', 'Cargo.toml', 'bevy = "0.15"'],
    ['PlayCanvas', 'play.js', 'new pc.Application()'],
    ['WebGPU', 'draw.js', 'navigator.gpu'],
    ['Babylon.js', 'scene.js', 'new BABYLON.Engine()'],
    ['PixiJS', 'stage.js', 'new PIXI.Application()'],
  ]) {
    const d = tmp();
    save(d, file, src);
    const r = analyze(d);
    assert.equal(r.primary, key);
    if (!file.endsWith('.js')) assert.ok(r.engines[0].version);
  }
});
test('8 modes, fallback, explicit requirements, genre and style gates', () => {
  const p = analyze('examples/threejs-demo'),
    list = ['light', 'depth', 'snow', 'shadow', 'blur', 'pbr', 'toon'];
  for (const mode of modes) {
    const d = plan(p, { mode, style: 'anime' }, list);
    assert.equal(d.max, 5);
    assert.equal(d.target, mode === 'mobile' ? 30 : 60);
    assert.ok(d.trials.length <= (mode === 'audit' ? 0 : mode === 'benchmark' ? 1 : 5));
  }
  assert.equal(plan(p, { platform: 'mobile-high' }).target, 60);
  assert.equal(targets['desktop-high'], 60);
  const d = plan(p, { mode: 'auto', style: 'Pixel Art', iterations: 2 }, list, { fps: 30 });
  assert.equal(d.strategy, 'optimize');
  for (const id of ['blur', 'pbr', 'toon']) assert.ok(d.rejected.some((x) => x.id === id));
  assert.throws(() => plan(p, { mode: 'stylize' }));
  assert.throws(() => plan(p, { iterations: 0 }));
  assert.throws(() => plan(p, { profile: 'Best' }));
});
test('single-card retrieval and unknown technique rejection', async () => {
  const item = await main(['technique', '--name', 'gtao']);
  assert.equal(item.name, 'GTAO');
  assert.ok(item.source.startsWith('https:'));
  await assert.rejects(main(['technique', '--name', '../secret']));
});
