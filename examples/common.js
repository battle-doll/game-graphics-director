import { createBridge } from '../skills/game-graphics-director/scripts/adapters.mjs';
import { profiles } from '../skills/game-graphics-director/scripts/quality.mjs';
export const el = (s) => document.querySelector(s);
export function rng(seed = 723) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export async function start(game) {
  const g = createBridge({ ...game, seed: 723, clock: 'fixed blue hour', replayId: 'v1/60Hz' });
  const preset = window.STORM_ASSETS ? null : await fetch('./preset.json').then((r) => r.json());
  const base = { profile: 'High', effects: [], enhanced: false },
    full = { profile: 'High', enhanced: true, effects: game.effects.filter((x) => x !== 'toon') };
  const button = el('#switch'),
    panel = el('section'),
    q = el('select');
  el('b').innerHTML = game.title;
  el('footer').textContent = game.help + '   ·   B Compare   /   R Reset';
  document.title = el('b').textContent;
  for (const label in profiles) q.add(new Option(label, label));
  for (const id of game.effects) {
    const label = document.createElement('label'),
      check = document.createElement('input');
    check.type = 'checkbox';
    check.value = id;
    label.append(check, ' ' + id.toUpperCase());
    panel.append(label);
    check.onchange = () =>
      apply({
        ...g.current(),
        enhanced: true,
        effects: [...panel.querySelectorAll(':checked')]
          .filter((x) => x.tagName === 'INPUT')
          .map((x) => x.value),
      });
  }
  function apply(c) {
    g.configure(c);
    q.value = c.profile;
    button.textContent = c.enhanced ? 'Enhanced  ↔' : 'Base  ↔';
    panel.querySelectorAll('input').forEach((x) => (x.checked = c.effects.includes(x.value)));
  }
  button.onclick = () => apply(g.current().enhanced ? base : full);
  q.onchange = () => {
    apply({ ...g.current(), profile: q.value });
    q.blur();
  };
  el('#settings').onclick = () => (panel.hidden = !panel.hidden);
  apply(preset || full);
  const keys = new Set();
  for (const [key, label] of Object.entries(game.buttons || {})) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      keys.add(key);
    };
    b.onlostpointercapture = () => keys.delete(key);
    el('nav').append(b);
  }
  let paused = false;
  addEventListener('keydown', (e) => {
    if (e.target === q) return;
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (!e.repeat) {
      if (e.code === 'KeyB') button.click();
      if (e.code === 'KeyR') {
        g.seek(0);
        paused = false;
        game.pause?.(false);
      }
      if (e.code === 'KeyP') {
        paused = !paused;
        game.pause?.(paused);
      }
    }
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  g.seek(0);
  const api = {
    ...g,
    configure(c) {
      apply(c);
      if (api.controlled) button.textContent = 'Compare ↔';
    },
    controlled: false,
  };
  window.__GGD = api;
  let last = performance.now(),
    acc = 0;
  function loop(t) {
    const delta = Math.max(0, t - last);
    last = t;
    if (!api.controlled && !paused) {
      acc += Math.min(delta, 80);
      const steps = Math.floor(acc / (1000 / 60));
      if (steps > 0) {
        g.live(keys, delta, steps);
        acc -= steps * (1000 / 60);
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
