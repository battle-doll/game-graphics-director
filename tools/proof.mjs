import { serve, games } from './serve.mjs';
import { run } from '../skills/game-graphics-director/scripts/director.mjs';
const s = await serve();
try {
  for (const name of process.argv.slice(3).length ? process.argv.slice(3) : games) {
    const dir = (process.argv[2] || '.runs/proof') + '/' + name;
    await (await fetch(s.url + '/' + name + '/main.js')).arrayBuffer();
    const report = await run({
      project: 'examples/' + name,
      url: s.url + '/' + name + '/',
      out: dir,
      base: true,
      mode: 'enhance',
      frames: 240,
      warmup: 45,
      iterations: 3,
      explore: name === 'threejs-demo',
    });
    console.log(
      name,
      report.project.primary,
      report.before.info.engine,
      report.before.errors,
      report.before.metrics,
      report.trials.map((t) => [t.id, t.problems, t.metrics.fps, t.metrics.gpuMs, t.metrics.p95]),
    );
  }
} finally {
  s.close();
}
