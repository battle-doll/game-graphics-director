import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { zipSync, unzipSync } from 'fflate';
import { PNG } from 'pngjs';
import { parse } from 'yaml';
import { modes } from '../skills/game-graphics-director/scripts/plan.mjs';

const read = (f) => fs.readFileSync(f, 'utf8'),
  json = (f) => JSON.parse(read(f)),
  hash = (b) => createHash('sha256').update(b).digest('hex');
const name = 'game-graphics-director',
  root = 'skills/' + name + '/',
  ver = '0.1.0';
const command = process.argv[2] || 'check';
assert.ok(['check', 'package'].includes(command), 'use check or package');
const files = json('tools/release-files.json');
assert.equal(new Set(files).size, files.length);
const sources = {},
  skill = {};
const flagged = [
  /(?:[a-z]:[\\/](?:Users|Documents and Settings|Program Files|Windows)[\\/]|\/(?:Users|home|private\/tmp)\/[^/\s]+\/|file:\/\/\/[a-z]:)/i,
  /(?:gh[pousr]_|github_pat_|sk-(?:proj-)?|AKIA|xox[baprs]-)[a-z0-9_-]{17,}/i,
  /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/,
  /(?:api[_-]?key|access[_-]?token|password|client[_-]?secret)\s*[:=]\s*['"][^'"]{8,}['"]/i,
  /https?:\/\/[^\s/]+:[^/\s]+@|[?&](?:signature|sig|access_token|x-amz-signature)=/i,
  /[\w.+-]+@[\w-]+\.[a-z]{2,}\b/i,
];
for (const f of files) {
  assert.match(
    f,
    /^(?:\.github\/workflows\/test\.yml|\.gitignore|\.gitattributes|LICENSE|(?:[\w.-]+\/)*[\w.-]+\.(?:js|jsx|mjs|json|md|html|png|jpg|yaml))$/,
  );
  assert.ok(
    !f
      .split('/')
      .some((x) =>
        ['..', '.', 'node_modules', 'dist', '.runs', '.git', '.codex-plugin', '.env'].includes(x),
      ) && !/(?:^|\/)(?:plugin|ggd\.preset)\.json$/.test(f),
    f,
  );
  let cur = '';
  for (const p of f.split('/')) {
    cur = path.join(cur, p);
    assert.ok(!fs.lstatSync(cur).isSymbolicLink(), 'Symlink: ' + cur);
  }
  const raw = fs.readFileSync(f);
  assert.ok(raw.length > 0 && raw.length < 6e6, 'Unexpected size: ' + f);
  const media = /\.(png|jpg)$/.test(f);
  if (!media) {
    const text = raw.toString('utf8');
    assert.ok(!text.includes('\0') && !text.includes('\uFFFD'), 'Invalid UTF-8: ' + f);
    assert.ok(!flagged.some((r) => r.test(text)), 'Potentially private text in ' + f);
    if (f.endsWith('.json')) json(f);
    if (f.endsWith('.md'))
      for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^(?:https?:|#)/.test(m[1])) continue;
        const target = path.posix.normalize(
          path.posix.join(path.posix.dirname(f), m[1].split('#')[0]),
        );
        assert.ok(
          files.includes(target) || files.some((p) => p.startsWith(target + '/')),
          f + ' → ' + target,
        );
      }
  } else {
    if (f.endsWith('.png')) PNG.sync.read(raw);
    else assert.equal(raw.readUInt16BE(0), 0xffd8);
    assert.ok(
      !/GPSLatitude|GPSLongitude|[a-z]:[\\/]Users[\\/]|\/Users\/[a-z0-9_-]+\//i.test(
        raw.toString('latin1'),
      ),
      f,
    );
  }
  if (f.startsWith(root) || f === 'LICENSE')
    skill[name + '/' + (f === 'LICENSE' ? f : f.slice(root.length))] = raw;
  sources[name + '-' + ver + '/' + f] = raw;
}

// GitHub documentation is localized; the installed agent instructions are not duplicated.
const languages = {
  '.md': 'English',
  '.ko.md': '한국어',
  '.ja.md': '日本語',
  '.zh-CN.md': '简体中文',
  '.ru.md': 'Русский',
};
const suffixes = Object.keys(languages);
function topicOf(file) {
  const suffix = suffixes.slice(1).find((s) => file.endsWith(s)) ?? '.md';
  return file.slice(0, -suffix.length);
}
const pages = files.filter((f) => f.endsWith('.md') && !f.startsWith(root));
const topics = new Set(pages.map(topicOf));
const examples = (text) => text.match(/^~~~(?:sh|js)\r?\n[\s\S]*?^~~~$/gm) ?? [];
const videos = (text) =>
  text.match(/^https:\/\/github\.com\/user-attachments\/assets\/\S+$/gm) ?? [];
for (const topic of topics) {
  const base = path.posix.basename(topic);
  const switcher = suffixes.map((s) => `[${languages[s]}](${base}${s})`).join(' | ');
  const original = read(topic + '.md');
  for (const suffix of suffixes) {
    const file = topic + suffix;
    assert.ok(pages.includes(file), 'Missing translation: ' + file);
    const text = read(file);
    assert.ok(text.split(/\r?\n/).includes(switcher), 'Language navigation: ' + file);
    assert.deepEqual(examples(text), examples(original), 'Command mismatch: ' + file);
    assert.deepEqual(videos(text), videos(original), 'Video mismatch: ' + file);
    for (const [, link] of text
      .replace(switcher, '')
      .matchAll(/\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
      const dest = path.posix.join(path.posix.dirname(file), link);
      if (pages.includes(dest)) {
        assert.equal(dest, topicOf(dest) + suffix, file + ' → ' + link);
      }
    }
  }
}
const measurements = json('docs/measurements.json').inputs;
const metrics = ['fps', 'low1', 'p95', 'cpuMs', 'gpuMs', 'drawCalls'];
const format = (value) => (value == null ? '—' : value.toFixed(2));
for (const suffix of suffixes) {
  const file = 'docs/benchmarks' + suffix;
  const table = read(file);
  for (const { scene, baseline, trial } of measurements) {
    const cells = metrics.map((key) => format(baseline[key]) + ' → ' + format(trial[key]));
    assert.ok(table.includes('|' + [scene, ...cells].join('|') + '|'), file + ': ' + scene);
  }
}
console.log('PASS: ' + topics.size + ' documentation topics × ' + suffixes.length + ' languages');

const top = read(root + 'SKILL.md').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
assert.ok(top);
const front = parse(top[1]);
assert.equal(front.name, name);
assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
assert.ok(name.length <= 64);
assert.ok(front.description.length > 10 && front.description.length <= 1024);
assert.equal(front.metadata.author, 'battle-doll');
assert.equal(front.metadata.version, ver);
assert.equal(front.license, 'MIT');
assert.equal(json('package.json').version, ver);
assert.equal(json(root + 'scripts/package.json').version, ver);
const ui = parse(read(root + 'agents/openai.yaml'));
assert.equal(ui.policy.allow_implicit_invocation, true);
assert.ok(ui.interface.default_prompt.includes('$' + name));
for (const f of ['icon.png', 'icon-dark.png']) {
  const { width, height } = PNG.sync.read(fs.readFileSync(root + 'assets/' + f));
  assert.equal(width, height);
  assert.ok(width >= 512);
}
assert.notEqual(
  hash(fs.readFileSync(root + 'assets/icon.png')),
  hash(fs.readFileSync(root + 'assets/icon-dark.png')),
);
assert.equal(modes.length, 8);
const ref = root + 'references/',
  render = ref + 'rendering/',
  index = json(render + 'index.json');
const catalogs = suffixes.map((s) => read('docs/techniques' + s));
let cards = 0;
for (const topic of new Set(Object.values(index))) {
  for (const c of json(render + topic + '.json')) {
    assert.equal(index[c.name], topic);
    for (const k of 'name mechanism benefit genres engines apply avoid mobile interaction example alternative verify source'.split(
      ' ',
    ))
      assert.ok(c[k]?.length, c.name + ': ' + k);
    for (const k of ['cpu', 'gpu', 'memory', 'rationale']) assert.ok(c.cost[k], c.name + ': ' + k);
    assert.match(c.source, /^https:\/\//);
    for (const catalog of catalogs) assert.ok(catalog.includes(c.name), c.name);
    cards++;
  }
}
assert.equal(cards, 86);
assert.equal(Object.keys(index).length, cards);
assert.equal(Object.keys(json(ref + 'art-direction/genres.json')).length, 15);
assert.equal(Object.keys(json(root + 'assets/presets/quality.json').profiles).length, 5);
assert.equal(
  Object.values(json(root + 'assets/templates/rubric.json')).reduce((n, r) => n + r[0], 0),
  100,
);
assert.ok(parse(read('.github/workflows/test.yml')).jobs.verify);
console.log(
  'PASS: skill structure, metadata, ' +
    cards +
    ' cards, links, asset and privacy checks: ' +
    files.length +
    ' source paths',
);
if (command === 'package') {
  fs.mkdirSync('dist', { recursive: true });
  assert.ok(fs.lstatSync('dist').isDirectory());
  const lines = [];
  for (const [kind, entries] of Object.entries({ skill, source: sources })) {
    const base = name + '-' + ver + '-' + kind + '.zip',
      zip = zipSync(entries, { level: 6, mtime: new Date(2026, 0, 1, 12, 0, 0) });
    const extracted = unzipSync(zip);
    assert.deepEqual(Object.keys(extracted), Object.keys(entries));
    for (const [k, b] of Object.entries(entries)) assert.equal(hash(extracted[k]), hash(b));
    const out = 'dist/' + base;
    if (fs.existsSync(out)) assert.ok(fs.lstatSync(out).isFile());
    fs.writeFileSync(out, zip);
    lines.push(hash(zip) + '  ' + base);
    console.log('PASS: ' + base, zip.length, 'bytes', Object.keys(extracted).length, 'members');
  }
  const sums = 'dist/SHA256SUMS';
  if (fs.existsSync(sums)) assert.ok(fs.lstatSync(sums).isFile());
  fs.writeFileSync(sums, lines.join('\n') + '\n');
}
