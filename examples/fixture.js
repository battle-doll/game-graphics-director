import { start } from './common.js';
export function fixture(spec) {
  start({
    help: '→ Move',
    reset: () => ({ tick: 0, x: 0 }),
    simulate(s, k) {
      s.tick++;
      s.x += k.has('ArrowRight') ? 0.01 : 0;
    },
    replay: () => new Set(['ArrowRight']),
    view: () => [0, 0, 1],
    metrics: () => ({}),
    ...spec,
  });
}
