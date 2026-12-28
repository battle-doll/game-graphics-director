#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { analyze, digest } from './analyze-project.mjs';
import { plan, route } from './plan.mjs';
import { diagnose, regression, round } from './benchmark.mjs';
import { save, review, reviewForm, generate } from './generate-report.mjs';
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const inside = (parent, child) => {
  const s = path.relative(parent, child);
  return !s || (!s.startsWith('..' + path.sep) && s !== '..' && !path.isAbsolute(s));
};
function opts(raw, p) {
  const out = { ...raw, mobile: p.mobile };
  for (const [k, n, min, max] of [
    ['width', p.mobile ? 844 : 960, 240, 3840],
    ['height', p.mobile ? 390 : 540, 160, 2160],
    ['frames', 180, 12, 3600],
    ['warmup', 35, 0, 900],
    ['dpr', 1, 1, 3],
    ['wait', 3500, 100, 30000],
  ]) {
    out[k] = Number(raw[k] ?? n);
    if (!Number.isInteger(out[k]) || out[k] < min || out[k] > max) throw Error('Invalid ' + k);
  }
  if (out.width * out.height * out.dpr ** 2 > 10000000) throw Error('Capture too large');
  return out;
}
const hints = {
  'Three.js': ['light', 'shadow', 'ice', 'contact', 'depth', 'batch'],
  'React Three Fiber': ['light', 'toon', 'batch'],
  Phaser: ['layers', 'aura', 'sparks', 'pool'],
  WebGL2: ['rim', 'contrast'],
  Canvas: ['contrast', 'layers', 'pool'],
};
function trialEvidence(r, t) {
  return digest(
    JSON.stringify([
      r.project.fingerprint,
      r.plan.target,
      r.env,
      t.config,
      r.before.shots,
      t.shots,
      r.before.metrics,
      t.metrics,
      t.problems,
    ]),
  );
}
export async function run(raw) {
  const root = fs.realpathSync(raw.project || '.'),
    project = analyze(root),
    out = path.resolve(raw.out || '.runs/' + Date.now());
  if (inside(root, out) && !path.relative(root, out).startsWith('.'))
    throw Error('Use a hidden output folder like .runs/name or a directory outside the project');
  let decision = plan(project, raw, hints[project.primary] || []),
    o = opts(raw, decision);
  const report = { schema: 1, project, plan: decision, before: null, trials: [], best: null, notes: [] };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.mkdirSync(out);
  if (!raw.url) {
    report.notes.push('Static recommendations only. No browser URL provided.');
    generate(out, report);
    return report;
  }
  const { capture, launch, localURL } = await import('./capture-baseline.mjs');
  const { compare } = await import('./compare-visuals.mjs');
  localURL(raw.url);
  const { browser, env } = await launch(o);
  report.env = env;
  try {
    const dir = (id) => {
      const d = path.join(out, id);
      fs.mkdirSync(d);
      return d;
    };
    const base =
      raw.base && o.mode !== 'audit' ? { profile: 'High', effects: [], enhanced: false } : null;
    const b = (report.before = await capture(browser, raw.url, o, dir('before'), base));
    project.bottleneck = diagnose(b.metrics);
    project.runtime = { engine: b.info.engine || null, renderer: b.info.renderer || null };
    report.plan = decision = plan(
      project,
      o,
      b.info.controlled ? b.info.effects : hints[project.primary] || [],
      b.info.controlled ? b.metrics : null,
    );
    const styleOK =
      o.mode !== 'stylize' || b.info.styles?.some((x) => x.toLowerCase() === o.style?.toLowerCase());
    if (!styleOK)
      report.notes.push(
        'Requested style is not exposed by this scene. Implement and verify an art-specific binding first.',
      );
    if (!b.info.controlled)
      report.notes.push('No bridge. Add the controlled adapter for paired measurements.');
    if (b.errors.length) report.notes.push('Baseline failed. Resolve errors before comparing.');
    if (styleOK && b.info.controlled && !b.errors.length) {
      const candidates = raw['after-url'] && o.mode === 'benchmark' ? [null] : decision.trials;
      for (const [index, requested] of candidates.entries()) {
        const id = 'trial-' + (index + 1),
          d = dir(id);
        let a;
        try {
          a = await capture(browser, raw['after-url'] || raw.url, o, d, requested);
        } catch (err) {
          report.notes.push(id + ' blocked: ' + err.name + '; check bridge, timing or browser.');
          continue;
        }
        const config = requested || a.info.config,
          problems = [...a.errors, ...regression(b.metrics, a.metrics, decision.target)],
          comparison = {};
        if (!a.info.controlled || a.info.engine !== b.info.engine || a.info.renderer !== b.info.renderer)
          problems.push('engine or renderer mismatch');
        if (requested && JSON.stringify(config) !== JSON.stringify(a.info.config))
          problems.push('settings mismatch');
        for (const [label, ref] of Object.entries(b.shots)) {
          const shot = a.shots[label];
          if (!ref.state || JSON.stringify(ref.state) !== JSON.stringify(shot.state))
            problems.push('gameplay or view mismatch: ' + label);
          if (shot.clippedFraction > ref.clippedFraction + 0.18)
            problems.push('highlight clipping: ' + label);
          comparison[label] = compare(
            path.join(out, 'before', label + '.png'),
            path.join(d, label + '.png'),
            d,
            label,
          );
        }
        if (JSON.stringify(b.finalState) !== JSON.stringify(a.finalState))
          problems.push('benchmark replay diverged');
        if (
          !Object.values(comparison).some((c) => c.changedFraction) &&
          decision.strategy !== 'optimize'
        )
          problems.push('no visible change');
        const delta = Object.fromEntries(
          ['fps', 'p95', 'gpuMs', 'cpuMs', 'low1'].map((k) => [
            k,
            b.metrics[k] != null && a.metrics[k] != null ? round(a.metrics[k] - b.metrics[k]) : null,
          ]),
        );
        const trial = {
          id,
          ...a,
          config,
          comparison,
          delta,
          problems,
          purpose:
            decision.strategy + ' at ' + decision.target + ' FPS' + (index ? ' / lighter fallback' : ''),
          decision: problems.length ? 'revert' : 'hold for review',
        };
        trial.evidence = trialEvidence(report, trial);
        report.trials.push(trial);
        if (!problems.length && !o.explore) break;
      }
    }
  } finally {
    await browser.close();
  }
  save(out, 'review-template.json', reviewForm(report));
  generate(out, report);
  return report;
}
function evidence(dir, r) {
  for (const t of [r.before, ...r.trials].filter(Boolean)) {
    if (t !== r.before && (!/^trial-\d+$/.test(t.id) || trialEvidence(r, t) !== t.evidence))
      throw Error('Stale trial data');
    for (const [label, x] of Object.entries(t.shots)) {
      if (
        !/^(static|motion|action|adjacent)$/.test(label) ||
        digest(fs.readFileSync(path.join(dir, t === r.before ? 'before' : t.id, label + '.png'))) !==
          x.sha256
      )
        throw Error('Stale image');
    }
  }
}
export function rate(dir, file) {
  const r = json(path.join(dir, 'report.json'));
  evidence(dir, r);
  for (const t of r.trials) {
    delete t.visual;
    t.decision = t.problems.length ? 'revert' : 'hold for review';
  }
  review(r, json(file));
  generate(dir, r);
  return r;
}
export function persist(cmd, dir, project) {
  const root = fs.realpathSync(project),
    file = path.join(root, 'ggd.preset.json'),
    receipt = path.join(dir, 'receipt.json');
  if (cmd === 'rollback') {
    if (
      !fs.lstatSync(file).isFile() ||
      digest(fs.readFileSync(file)) !== json(receipt).digest ||
      json(receipt).rootDigest !== digest(root)
    )
      throw Error('Preset changed or wrong project; leaving it alone');
    fs.unlinkSync(file);
    return 'removed verified preset';
  }
  const r = json(path.join(dir, 'report.json'));
  evidence(dir, r);
  const t = r.trials.find((t) => t.id === r.best && t.decision === 'keep');
  if (!t || t.problems.length || !t.visual || ['audit', 'benchmark'].includes(r.plan.mode))
    throw Error('No promotable, reviewed choice');
  if (r.env.acceleration !== 'hardware' || r.plan.mobile)
    throw Error('Hardware target not verified; trial remains local evidence');
  const now = analyze(root);
  if (now.incomplete || now.fingerprint !== r.project.fingerprint)
    throw Error('Project changed or scan incomplete');
  const content = JSON.stringify(t.config, null, 2) + '\n';
  if (fs.existsSync(file)) {
    if (fs.lstatSync(file).isFile() && fs.readFileSync(file, 'utf8') === content)
      return 'already present; unchanged';
    throw Error('Existing settings protected');
  }
  const body = JSON.stringify({ rootDigest: digest(root), digest: digest(content), trial: t.id });
  if (
    fs.existsSync(receipt) &&
    (!fs.lstatSync(receipt).isFile() || fs.readFileSync(receipt, 'utf8') !== body)
  )
    throw Error('Conflicting receipt');
  if (!fs.existsSync(receipt)) fs.writeFileSync(receipt, body, { flag: 'wx' });
  fs.writeFileSync(file, content, { flag: 'wx' });
  return 'created ggd.preset.json';
}
export async function main(args) {
  const cmd = args.shift();
  const { values: o } = parseArgs({
    args,
    options: {
      ...Object.fromEntries(
        'project mode url after-url out target iterations width height dpr frames warmup wait platform profile style review text name'
          .split(' ')
          .map((k) => [k, { type: 'string' }]),
      ),
      base: { type: 'boolean' },
      explore: { type: 'boolean' },
      software: { type: 'boolean' },
    },
  });
  if (cmd === 'route') return route(o.text || '');
  if (cmd === 'analyze') return analyze(o.project || '.');
  if (cmd === 'technique') {
    const catalog = json(new URL('../references/rendering/index.json', import.meta.url));
    const key = Object.keys(catalog).find((k) => k.toLowerCase() === o.name?.toLowerCase());
    if (!key) throw Error('Use a name from the rendering index');
    return json(new URL('../references/rendering/' + catalog[key] + '.json', import.meta.url)).find(
      (x) => x.name === key,
    );
  }
  if (cmd === 'apply' || cmd === 'rollback') return persist(cmd, o.out, o.project);
  if (cmd === 'review') return rate(o.out, o.review).summary;
  if (cmd === 'run') {
    if (o['after-url'] && o.mode !== 'benchmark') throw Error('--after-url is for benchmark mode');
    o.out ??= '.runs/' + Date.now();
    const r = await run(o);
    return {
      out: o.out,
      summary: r.summary,
      trials: r.trials.map((t) => ({ id: t.id, issues: t.problems, delta: t.delta })),
      notes: r.notes,
    };
  }
  return 'director.mjs analyze --project GAME | run --mode audit --project GAME [--url URL] --out NEW | review --out RUN --review FILE | apply/rollback --out RUN --project GAME | technique --name NAME | route --text TEXT';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.slice(2))
    .then((v) => console.log(JSON.stringify(v, null, 2)))
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
