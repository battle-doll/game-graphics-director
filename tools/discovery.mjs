import { spawn, spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { install } from './install.mjs';
import { pathToFileURL } from 'node:url';
const name = 'game-graphics-director';
fs.mkdirSync('.runs', { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ggd-codex-')),
  home = path.join(tmp, 'home'),
  repo = path.join(tmp, 'project');
for (const dir of [home, repo]) fs.mkdirSync(dir);
spawnSync('git', ['init', '-q', repo], { windowsHide: true });
const cli =
  process.env.GGD_CODEX_BIN ||
  (process.platform === 'win32'
    ? path.join(process.env.APPDATA, 'npm/node_modules/@openai/codex/bin/codex.js')
    : 'codex');
const [exe, ...args] = cli.endsWith('.js') ? [process.execPath, cli] : [cli];
const env = {
  ...process.env,
  CODEX_HOME: home,
  HOME: tmp,
  USERPROFILE: tmp,
  CODEX_DISABLE_UPDATE_CHECK: '1',
};
for (const k in env) if (/OPENAI|API_KEY|SECRET|AUTH_TOKEN/.test(k)) delete env[k];
const options = { env, cwd: repo, windowsHide: true };
function codex(...a) {
  const r = spawnSync(exe, [...args, ...a], { ...options, encoding: 'utf8', timeout: 30000 });
  if (r.status) throw Error(r.stderr || r.stdout);
  if (r.error) throw r.error;
  return r.stdout;
}
async function list() {
  const child = spawn(exe, [...args, 'app-server', '--stdio'], options);
  const lines = readline.createInterface({ input: child.stdout });
  child.stderr.resume();
  const send = (id, method, params) =>
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  const timeout = setTimeout(() => child.stdin.end(), 18000);
  try {
    send(1, 'initialize', { clientInfo: { name: 'ggd_test', title: 'GGD test', version: '0.1.0' } });
    for await (const line of lines) {
      const x = JSON.parse(line);
      if (x.error) throw Error(x.error.message);
      if (x.id === 1) send(2, 'skills/list', { cwds: [repo], forceReload: true });
      if (x.id === 2) return x.result.data[0].skills.filter((s) => s.name.includes(name));
    }
    throw Error('No local skills/list response');
  } finally {
    clearTimeout(timeout);
    child.stdin.end();
    lines.close();
  }
}
console.log(codex('--version').trim());
const standalone = install(repo);
const skills = await list();
console.log(
  'standalone skills/list',
  skills.map((s) => [s.name, s.enabled, path.relative(tmp, s.path).slice(0, 120)]),
);
const skill = skills.find((s) => s.enabled && s.name === name);
assert.ok(skill && skill.description.includes('게임 그래픽'));
const { main } = await import(pathToFileURL(path.join(standalone, 'scripts/director.mjs')));
assert.equal(await main(['route', '--text', '$' + name + ' audit']), 'explicit');
assert.equal((await main(['analyze', '--project', 'examples/threejs-demo'])).primary, 'Three.js');
// Observe a real Codex CLI request at an isolated loopback sink. No model or saved thread.
const payloads = [];
const sink = http.createServer(async (req, res) => {
  let data = '';
  for await (const chunk of req) data += chunk;
  if (req.method === 'POST') payloads.push(data);
  res.writeHead(400, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: { message: 'Fixture ends at the request boundary' } }));
});
await new Promise((ok) => sink.listen(0, '127.0.0.1', ok));
try {
  const provider =
    'model_providers.ggd={name="local request sink",base_url="http://127.0.0.1:' +
    sink.address().port +
    '/v1",wire_api="responses",request_max_retries=0,stream_max_retries=0}';
  const child = spawn(
    exe,
    [
      ...args,
      'exec',
      '--ephemeral',
      '-s',
      'read-only',
      '-c',
      provider,
      '-c',
      'model_provider="ggd"',
      '-m',
      'fixture',
      'Use $game-graphics-director to audit the scene.',
    ],
    options,
  );
  let log = '';
  child.stderr.on('data', (d) => (log += d));
  child.stdout.resume();
  child.stdin.end();
  const timeout = setTimeout(() => child.kill(), 45000);
  await new Promise((done) => child.on('close', done));
  clearTimeout(timeout);
  if (!payloads.some((x) => x.includes('Do not load all cards')))
    throw Error('No explicit skill body in ' + payloads.length + ' local requests: ' + log.slice(-320));
  console.log('PASS explicit Codex skill body injection; stopped before inference');
} finally {
  sink.close();
  sink.closeAllConnections();
}
console.log(
  'PASS isolated Codex install, discovery, explicit local route and installed analyzer. No model call.',
);
