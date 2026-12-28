import { fixture } from '../fixture.js';
import { canvasSampling } from '../../skills/game-graphics-director/scripts/adapters.mjs';
const c = document.createElement('canvas');
document.querySelector('main').append(c);
c.width = 960;
c.height = 540;
const ctx = c.getContext('2d'),
  params = new URLSearchParams(location.search);
fixture({
  engine: 'Canvas 2D',
  title: 'BEACON / LAB',
  effects: ['contrast', 'aura'],
  draw(s, e) {
    canvasSampling(ctx, false);
    const x = 480 + Math.sin(s.x) * 80;
    ctx.fillStyle = '#182440';
    ctx.fillRect(0, 0, 960, 540);
    ctx.save();
    if (e.has('aura')) {
      ctx.shadowBlur = 50;
      ctx.shadowColor = '#ff4466';
    }
    ctx.fillStyle = e.has('contrast') ? '#ffe278' : '#4a6688';
    ctx.beginPath();
    ctx.arc(x, 270, 128, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (params.has('slow') && e.has('aura')) {
      const stop = performance.now() + 43;
      while (performance.now() < stop) {}
    }
    if (params.has('drift') && e.size) s.x += 1;
  },
});
