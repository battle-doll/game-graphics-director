import fs from 'node:fs';
import path from 'node:path';
import rubric from '../assets/templates/rubric.json' with { type: 'json' };
import { round } from './benchmark.mjs';
export const checks = [
  'geometry',
  'textures',
  'black screen',
  'shaders',
  'Z-fighting',
  'shadow acne',
  'light leaks',
  'flicker',
  'ghosting',
  'bloom',
  'HUD',
  'gameplay',
  'resource lifetime',
];
export function score(values) {
  let possible = 0,
    points = 0;
  const detail = {};
  for (const [name, [weight, ...criteria]] of Object.entries(rubric)) {
    const value = values?.[name];
    if (value === null) {
      detail[name] = 'N/A';
      continue;
    }
    if (typeof value !== 'string' || !/^[01]{5}$/.test(value))
      throw Error('Rate five indicators or null: ' + name);
    const earned = (weight * [...value].filter((x) => x === '1').length) / 5;
    detail[name] = { earned, weight, failed: criteria.filter((_, i) => value[i] === '0') };
    points += earned;
    possible += weight;
  }
  if (!possible) throw Error('Nothing rated');
  return { normalized: round((points * 100) / possible), points, possible, detail };
}
export function review(report, ratings) {
  const reviewed = [];
  for (const t of report.trials) {
    const input = ratings.trials?.[t.id];
    if (!input) continue;
    if (input.evidence !== t.evidence || !input.note?.trim() || !ratings.reviewer?.trim())
      throw Error('Review must match evidence, reviewer and note');
    const b = score(ratings.before),
      a = score(input.values);
    if (Object.keys(b.detail).some((k) => (b.detail[k] === 'N/A') !== (a.detail[k] === 'N/A')))
      throw Error('Compare the same applicable criteria');
    if (!ratings.exclusions?.trim() && b.possible < 100) throw Error('Explain N/A criteria');
    const tests = Object.fromEntries(checks.map((k) => [k, input.checks?.[k] ?? 'NOT TESTED']));
    const safe = Object.values(tests).every((v) => v === 'PASS');
    const optimize = ['optimize', 'mobile'].includes(report.plan.strategy);
    const bm = report.before.metrics,
      am = t.metrics;
    const win =
      am.fps > bm.fps * 1.02 ||
      am.p95 < bm.p95 * 0.95 ||
      (bm.gpuMs > 0 && am.gpuMs > 0 && am.gpuMs < bm.gpuMs * 0.95) ||
      (bm.cpuMs > 0 && am.cpuMs > 0 && am.cpuMs < bm.cpuMs * 0.95);
    const justified = optimize ? win && a.normalized >= b.normalized : a.normalized > b.normalized;
    t.visual = {
      before: b,
      after: a,
      reviewer: ratings.reviewer,
      note: input.note,
      exclusions: ratings.exclusions,
      tests,
    };
    t.decision =
      t.problems.length || !safe || !justified || input.accept !== true ? 'revert' : 'eligible';
    if (t.decision === 'eligible') reviewed.push(t);
  }
  const best = reviewed.sort(
    (a, b) => b.visual.after.normalized - a.visual.after.normalized || a.metrics.p95 - b.metrics.p95,
  )[0];
  report.best = best?.id ?? null;
  for (const t of reviewed) t.decision = t === best ? 'keep' : 'superseded';
  return report;
}
export function reviewForm(report) {
  const blank = () => Object.fromEntries(Object.keys(rubric).map((k) => [k, '?????']));
  return {
    reviewer: '',
    before: blank(),
    exclusions: '',
    trials: Object.fromEntries(
      report.trials.map((t) => [
        t.id,
        {
          evidence: t.evidence,
          accept: false,
          values: blank(),
          note: '',
          checks: Object.fromEntries(checks.map((k) => [k, 'NOT TESTED'])),
        },
      ]),
    ),
  };
}
export function save(dir, name, x) {
  fs.writeFileSync(path.join(dir, name), JSON.stringify(x, null, 2) + '\n');
}
const escape = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const metrics = [
  'fps',
  'low1',
  'p50',
  'p95',
  'p99',
  'cpuMs',
  'gpuMs',
  'gpuSamples',
  'drawCalls',
  'triangles',
  'textureCount',
  'gpuMemoryEstimateBytes',
  'heapBytes',
  'loadMs',
  'shaderStutterMs',
  'assetBytes',
];
export function generate(dir, r) {
  const t =
      r.trials.find((t) => t.id === r.best) ||
      r.trials.find((t) => !t.problems.length) ||
      r.trials.at(-1),
    b = r.before;
  const incomplete = !b || !t;
  r.status = !b
    ? r.plan.mode === 'audit'
      ? 'PASS'
      : 'BLOCKED'
    : b.errors.length
      ? 'FAIL'
      : r.plan.mode === 'audit'
        ? 'PASS'
        : !t
          ? 'BLOCKED'
          : r.best
            ? 'PASS'
            : t.problems.length
              ? 'FAIL'
              : 'NOT TESTED';
  r.summary = r.best
    ? 'Reviewed choice: ' + r.best
    : incomplete
      ? r.plan.mode === 'audit'
        ? 'Audit only; no game edits.'
        : 'No matched trial; check bridge and supported style.'
      : 'No validated winner — keep original. ' +
        (t.problems.join('; ') || 'Complete independent visual and regression review.');
  r.applied = r.plan.selected.filter((x) => t?.config.effects.includes(x.id));
  r.excluded = [
    ...r.plan.rejected,
    ...r.plan.selected
      .filter((x) => !t?.config.effects.includes(x.id))
      .map((x) => ({ ...x, reason: 'not trialed or dropped for budget' })),
  ];
  r.performance = Object.fromEntries(
    metrics.map((k) => [
      k,
      {
        before: b?.metrics[k] ?? null,
        after: t?.metrics[k] ?? null,
        delta:
          b?.metrics[k] != null && t?.metrics[k] != null ? round(t.metrics[k] - b.metrics[k]) : null,
      },
    ]),
  );
  r.limitations = [
    'Visual scores are reviewer judgments; changed pixels are not improvements.',
    'Null means unavailable. Heap is browser-reported; texture estimates exclude buffers. No causal shader attribution without a trace.',
    'A short resource check is not a soak test. Fixed replay is not full QA.',
    ...(r.env?.acceleration !== 'hardware' ? ['No verified hardware WebGL measurement.'] : []),
    ...(r.plan.mobile ? ['Viewport emulation only; no physical mobile GPU.'] : []),
    ...(!b?.info.controlled
      ? [
          'No deterministic bridge: baseline observations only. FPS here is page RAF, NOT game throughput.',
        ]
      : []),
    ...(r.notes || []),
  ];
  r.nextSteps = r.best
    ? 'Inspect chosen preset on target hardware, then apply only to its original project.'
    : 'Review evidence, resolve blockers, retest on target hardware. Do not ship unverified changes.';
  r.rollback =
    'Unapplied trials close automatically. For a created preset: director.mjs rollback --project GAME --out RUN. Refuses changed files.';
  r.regression = {
    baseline: b?.errors ?? 'NOT TESTED',
    trial: t?.problems ?? 'NOT TESTED',
    manual: t?.visual?.tests ?? 'NOT TESTED',
  };
  r.screenshots = b
    ? Object.keys(b.shots).flatMap((k) => [
        'before/' + k + '.png',
        ...(t
          ? [t.id + '/' + k + '.png', t.id + '/' + k + '-pair.png', t.id + '/' + k + '-zoom.png']
          : []),
      ])
    : [];
  save(dir, 'report.json', r);
  let md = '# Game Graphics Director · ' + r.plan.mode + '\n',
    body = '<h1>Game Graphics Director <small>/ ' + escape(r.plan.mode) + '</small></h1>';
  function section(title, data) {
    md += '\n## ' + title + '\n\n';
    body += '<h2>' + title + '</h2>';
    if (data !== undefined) {
      const txt = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
      md += '~~~text\n' + txt.replaceAll('~~~', '~ ~ ~') + '\n~~~\n';
      body += '<pre>' + escape(txt) + '</pre>';
    }
  }
  section(
    'Executive Summary',
    r.status +
      ' · ' +
      r.summary +
      ' Target: ' +
      r.plan.target +
      ' FPS. ' +
      (r.env?.acceleration || 'unmeasured') +
      '.',
  );
  section(
    'Before / After',
    t
      ? 'Left: baseline. Right: ' + t.id + ' · ' + t.decision + '. ' + (t.visual?.note || 'Not rated.')
      : 'No comparable pair',
  );
  if (t) {
    const src = t.id + '/motion-pair.png';
    md += '![Motion](' + src + ')\n';
    body += '<img src="' + src + '" alt="Baseline and trial">';
  }
  section('Performance Comparison');
  md += '|Metric|Before|Trial|Δ|\n|---|---:|---:|---:|\n';
  body += '<table><tr><th>Metric</th><th>Before</th><th>Trial</th><th>Δ</th></tr>';
  for (const [k, v] of Object.entries(r.performance)) {
    const row = [k, ...Object.values(v).map((n) => n ?? '—')];
    md += '|' + row.join('|') + '|\n';
    body += '<tr>' + row.map((n) => '<td>' + escape(n) + '</td>').join('') + '</tr>';
  }
  body += '</table>';
  section('Measurement environment', {
    ...r.env,
    compileAndLinkApiOnly: { before: b?.metrics.shaderApi, trial: t?.metrics.shaderApi },
    method:
      'Fresh local context. RAF intervals, mean of slowest ceil(1%) frame times inverted, nearest-rank quantiles in ms. Synchronous CPU submission and optional disjoint-checked GPU queries. Screenshots outside sampling.',
    engine: b?.info.engine,
    diagnosis: r.project.bottleneck,
  });
  section('Visual Quality Evaluation', t?.visual ?? 'NOT TESTED — no subjective score assigned.');
  section('Regression Test Results', r.regression);
  section(
    'Iteration log',
    r.trials.map((x) => ({
      id: x.id,
      purpose: x.purpose,
      changes: x.config,
      performanceDelta: x.delta,
      visualChange: x.visual?.note ?? x.comparison.motion,
      issues: x.problems,
      decision: x.decision,
    })),
  );
  section(
    'Applied Techniques',
    r.applied.map((x) => x.technique + ' — ' + x.reason + ' (trial)'),
  );
  section(
    'Rejected Techniques',
    r.excluded.map((x) => x.technique + ' — ' + x.reason),
  );
  section('Screenshots');
  for (const src of r.screenshots) {
    md += '[' + src + '](' + src + ')  \n';
    body += '<a href="' + src + '">' + src + '</a> ';
    if (/-(zoom|pair)\.png/.test(src)) {
      md += '![Comparison](' + src + ')\n';
      body += '<img loading="lazy" src="' + src + '" alt="Comparison">';
    }
  }
  section('Project Analysis', r.project);
  section('Plan', {
    strategy: r.plan.strategy,
    guidance: r.plan.guidance,
    suggestions: r.plan.selected,
  });
  section('Known Limitations', r.limitations);
  section('Recommended Next Steps', r.nextSteps);
  section('Rollback Instructions', r.rollback);
  fs.writeFileSync(path.join(dir, 'report.md'), md);
  fs.writeFileSync(
    path.join(dir, 'report.html'),
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src &#39;none&#39;; img-src &#39;self&#39; file:; style-src &#39;unsafe-inline&#39;"><title>Game Graphics Director</title><style>body{max-width:1080px;margin:auto;padding:3%;font:16px/1.5 system-ui;background:#0d1626;color:#edf5ff}small,a{color:#75e7dd}h2{margin-top:2em;font-size:1.25em}img{width:100%;display:block;margin:1em auto}pre,table{background:#16243a;padding:16px;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere}table{width:100%;text-align:right;font-variant-numeric:tabular-nums;display:block;overflow:auto}td,th{width:28%;padding:4px 12px;border-bottom:1px solid #2b4057}td:first-child,th:first-child{text-align:left}</style><body>' +
      body +
      '</body></html>',
  );
}
