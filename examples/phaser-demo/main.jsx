import Phaser from 'phaser';
import { el, start, rng } from '../common.js';
import { phaserStats } from '../../skills/game-graphics-director/scripts/adapters.mjs';
const W = 1280,
  H = 720,
  Y = 555,
  rand = rng(),
  pi = Math.PI;
const state = () => ({
  tick: 0,
  x: 340,
  y: Y,
  vy: 0,
  face: 1,
  slash: 0,
  hit: 0,
  enemy: 591,
  hp: 2,
  score: 0,
  life: 4,
  cooldown: 0,
});
function simulate(s, k) {
  if (!s.life || s.score === 8) return;
  s.tick++;
  const dir = +k.has('ArrowRight') - k.has('ArrowLeft');
  s.x = Math.max(60, s.x + dir * 4.2);
  if (dir) s.face = dir;
  if (k.has('ArrowUp') && s.y >= Y) s.vy = -15;
  s.y = Math.min(Y, s.y + (s.vy += 0.72));
  if (s.y === Y) s.vy = 0;
  if (s.cooldown > 0) s.cooldown--;
  if (s.hit > 0) s.hit--;
  if (s.slash > 0) s.slash--;
  else if (k.has('Space')) s.slash = 25;
  const d = s.enemy - s.x;
  s.enemy += Math.sign(-d) * (Math.abs(d) > 40 ? 1.06 : 0);
  if (s.slash === 21 && d * s.face >= -10 && Math.abs(d) < 178 && s.y > Y - 117) {
    s.hit = 13;
    s.hp--;
    s.enemy += s.face * 49;
    if (!s.hp) {
      s.score++;
      s.enemy = s.x + 350;
      s.hp = 2;
    }
  } else if (!s.cooldown && !s.hit && Math.abs(d) < 55 && s.y > Y - 83) {
    s.life--;
    s.cooldown = 66;
    s.enemy += Math.sign(d) * 150;
  }
}
class Harbor extends Phaser.Scene {
  create() {
    let p;
    const rect = (x, y, w, h, c) => {
      p.fillStyle = c;
      p.fillRect(x, y, w, h);
    };
    const poly = (c, ...v) => {
      p.fillStyle = c;
      p.beginPath();
      for (let i = 0; i < v.length; i += 2) p.lineTo(v[i], v[i + 1]);
      p.closePath();
      p.fill();
    };
    const dot = (x, y, r, c) => {
      p.fillStyle = c;
      p.beginPath();
      p.arc(x, y, r, 0, pi * 2);
      p.fill();
    };
    const glow = (x, y, r, c) => {
      const g = p.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, c);
      g.addColorStop(1, 'transparent');
      dot(x, y, r, g);
    };
    const tex = (key, w, h, paint) => {
      const t = this.textures.createCanvas(key, w, h);
      p = t.context;
      paint();
      t.refresh();
      return this.add.image(0, 0, key).setOrigin(0);
    };
    const sky = tex('sky', W, H, () => {
      const g = p.createLinearGradient(0, 0, 0, 520);
      ['#111339', '#254389', '#709bc4', '#f4a9a6', '#fa806b'].forEach((c, i) =>
        g.addColorStop(i / 4, c),
      );
      rect(0, 0, W, H, g);
      for (let i = 0; i < 230; i++) dot(rand() * W, rand() * 300, rand() * 1.7, '#defaffb0');
    });
    const moon = tex('moon', W, H, () => {
      glow(848, 196, 285, '#ffe6cae8');
      dot(848, 196, 103, '#fff2d3');
      for (let i = 0; i < 45; i++) {
        const x = rand() * W,
          y = 130 + rand() * 190;
        poly('#ffebe045', x - 140, y + 3, x + 56, y - 4, x + 172, y + 4, x + 31, y + 8);
      }
    });
    const range = (key, color, bottom, scale) =>
      tex(key, 2200, 720, () => {
        for (let i = 0; i < 37; i++) {
          const x = i * 61,
            y = bottom - (0.3 + rand()) * scale;
          poly(color, x - 220, bottom + 130, x - 92, y + 65, x, y, x + 52, y + 34, x + 201, bottom + 63);
          for (let j = 0; j < 25; j++) {
            const a = rand() * 110 - 55,
              b = y + Math.abs(a) * 0.72;
            poly(color, x + a - 6, b + 7, x + a, b - rand() * 23, x + a + 7, b + 7);
          }
        }
      });
    const far = range('far', '#7365a3', 395, 106),
      near = range('near', '#334074', 486, 144);
    const tower = (x, y, size, n, c) => {
      p.save();
      p.translate(x, y);
      p.scale(size, size);
      for (let i = 0; i < n; i++) {
        const w = 115 - i * 11,
          t = -i * 56;
        rect(-w * 0.54, t - 49, w * 1.08, 58, c);
        for (let j = -3; j <= 3; j++)
          rect(j * w * 0.125, t - 32, 6, 13, rand() > 0.4 ? '#ffc18b' : '#ae707c');
        poly(
          c,
          -w,
          t - 50,
          -w * 0.83,
          t - 45,
          -w * 0.26,
          t - 68,
          0,
          t - 98,
          w * 0.26,
          t - 68,
          w * 0.83,
          t - 45,
          w,
          t - 50,
          w * 0.8,
          t - 31,
          -w * 0.8,
          t - 31,
        );
        rect(-w * 0.7, t - 34, w * 1.4, 3, '#b5758b');
      }
      rect(-2, -n * 56 - 76, 4, 80, c);
      p.restore();
    };
    const city = tex('city', 2200, H, () => {
      for (let i = 0; i < 23; i++)
        tower(i * 100, 533, rand() * 0.36 + 0.22, 1 + Math.floor(rand() * 3), '#332f60');
      tower(270, 476, 0.88, 4, '#242551');
      tower(1063, 476, 0.65, 3, '#282752');
      tower(1471, 476, 1, 5, '#262050');
    });
    const water = tex('water', W, 110, () => {
      rect(0, 0, W, 110, '#343567');
      for (let i = 0; i < 800; i++) {
        const x = rand() * W;
        rect(
          x,
          rand() * 110,
          rand() * 66,
          rand() * 3,
          Math.abs(x - 820) < rand() * 110 ? '#ffbf98bd' : '#787ab88c',
        );
      }
    }).setY(454);
    const gates = tex('gates', 2000, H, () => {
      for (const x of [32, 1220, 1840]) {
        for (const a of [-106, 106]) {
          rect(x + a, 215, 22, 362, '#621f42');
          rect(x + a, 215, 7, 362, '#ec5359');
          rect(x + a - 4, 455, 30, 100, '#161834');
        }
        rect(x - 150, 268, 313, 14, '#922947');
        rect(x - 171, 204, 363, 23, '#d33d4c');
        poly(
          '#211634',
          x - 211,
          174,
          x - 117,
          188,
          x + 135,
          188,
          x + 235,
          174,
          x + 195,
          208,
          x - 173,
          208,
        );
      }
    });
    const wire = tex('wire', 2000, H, () => {
      for (let i = 0; i < 2000; i++) {
        const y = 88 + 56 * Math.sin(i * 0.005);
        rect(i, y, 2, 3, '#100f2b');
        if (i % 164 === 0) {
          rect(i, y, 2, 43, '#191636');
          rect(i - 12, y + 31, 24, 54, '#521333');
          dot(i, y + 58, 22, '#ff5044');
          dot(i, y + 57, 15, '#ffaf62');
          rect(i - 2, y + 79, 4, 25, '#cb304d');
        }
      }
    });
    const light = tex('lanternBloom', 2000, 300, () => {
      for (let x = 0; x < 2000; x += 164) glow(x, 146 + 56 * Math.sin(x * 0.005), 122, '#ff8f43e6');
    }).setBlendMode(Phaser.BlendModes.ADD);
    const floor = tex('floor', 2020, 165, () => {
      rect(0, 0, 2020, 165, '#100f28');
      rect(0, 0, 2020, 5, '#ffbeb0');
      for (let i = 0; i < 2020; i += 84) {
        rect(i, 6, 82, 20, '#663659');
        rect(i, 6, 80, 6, '#ae5a71');
        rect(i, 35, 72, 6, '#322142');
        poly('#271d40', i, 28, i + 70, 28, i + 16, 75, i + 16, 165, i - 8, 165);
      }
      for (let i = 0; i < 370; i++) {
        const x = rand() * 2020;
        poly('#211630', x, 3, x + rand() * 24, 5, x + rand() * 20, -rand() * 23);
      }
    }).setY(Y);
    const halo = tex('halo', 360, 360, () => glow(180, 180, 180, '#5dfcffe3'))
      .setOrigin(0.5)
      .setBlendMode(Phaser.BlendModes.ADD);
    const creature = tex('shade', 156, 148, () => {
      poly(
        '#18142f',
        2,
        6,
        46,
        36,
        111,
        36,
        151,
        3,
        125,
        72,
        137,
        110,
        96,
        103,
        77,
        145,
        53,
        101,
        21,
        122,
        31,
        66,
      );
      poly('#ff3258', 10, 20, 63, 50, 30, 63, 112, 61, 146, 18, 116, 77, 81, 110, 43, 78);
      poly('#360f36', 25, 50, 75, 65, 127, 48, 84, 111, 71, 111);
      for (const a of [-1, 1]) {
        const x = 79 + a * 29;
        poly('#ffeb79', x - a * 19, 79, x + a * 12, 61, x + a * 6, 77);
        glow(x, 76, 24, '#ff402dcd');
      }
    }).setOrigin(0.5);
    const scarf = tex('scarf', 156, 72, () =>
      poly('#ff3554', 0, 1, 56, 22, 98, 13, 155, 44, 155, 66, 105, 36, 54, 43, 27, 18, 12, 47, 15, 24),
    ).setOrigin(1, 0.65);
    const hero = tex('runner', 136, 164, () => {
      poly(
        '#101733',
        19,
        161,
        46,
        104,
        25,
        108,
        44,
        64,
        70,
        57,
        99,
        90,
        83,
        104,
        119,
        159,
        94,
        159,
        62,
        119,
        38,
        161,
      );
      poly('#1aa5b8', 25, 115, 46, 70, 64, 84, 86, 67, 100, 105, 79, 92, 61, 122, 48, 97);
      poly('#212b52', 20, 20, 95, 23, 93, 62, 64, 84, 34, 66);
      poly('#ffbc96', 63, 37, 105, 38, 94, 65, 74, 63);
      rect(87, 43, 7, 12, '#08233c');
      poly(
        '#d3ffff',
        5,
        51,
        24,
        31,
        6,
        18,
        39,
        20,
        23,
        1,
        58,
        11,
        84,
        5,
        115,
        32,
        83,
        27,
        67,
        52,
        65,
        33,
        34,
        60,
        41,
        39,
      );
      poly('#74cde8', 13, 60, 39, 36, 34, 60, 73, 32, 59, 61, 37, 71);
      poly('#ff3652', 33, 60, 92, 66, 81, 79, 35, 74);
      rect(0, 157, 40, 6, '#5feeff');
      rect(94, 157, 34, 6, '#5feeff');
      poly('#d0fffe', 73, 91, 126, 74, 136, 78, 86, 103);
    }).setOrigin(0.5, 1);
    const slash = tex('slash', 302, 272, () => {
      for (const [c, h] of [
        ['#23d6e3', 0],
        ['#f6ffff', 12],
      ]) {
        p.beginPath();
        p.moveTo(5, 40);
        p.bezierCurveTo(360, -99, 405, 238, 7, 256);
        p.bezierCurveTo(305, 200 + h, 313, 1 - h, 5, 40);
        p.fillStyle = c;
        p.fill();
      }
    }).setOrigin(0.32, 0.5);
    const particle = tex('spark', 21, 12, () => poly('#fffbe9', 0, 6, 11, 2, 20, 6, 11, 10)).setVisible(
      false,
    );
    const sparks = Array.from({ length: 96 }, () => this.add.image(0, 0, 'spark'));
    const camera = this.cameras.main;
    const game = this.game;
    setTimeout(() => {
      game.loop.sleep();
      start({
        title: 'DUSK <i>/ RUNNER</i>',
        help: '← → Move   ↑ Jump   Space Strike',
        buttons: { ArrowLeft: '◀', ArrowRight: '▶', ArrowUp: 'Jump', Space: 'Strike' },
        engine: 'Phaser ' + Phaser.VERSION + ' / WebGL',
        gl: game.renderer.gl,
        effects: ['layers', 'aura', 'sparks', 'rim'],
        styles: [],
        simulate,
        reset: state,
        replay: (t) =>
          new Set([
            t < 22 || t > 98 ? 'ArrowRight' : '',
            t > 31 ? 'Space' : '',
            t === 119 ? 'ArrowUp' : '',
          ]),
        view: () => [camera.scrollX, camera.scrollY, camera.zoom],
        metrics: () => phaserStats(game),
        draw(s, e, q) {
          const shift = Math.max(0, s.x - 495),
            x = s.x - shift,
            t = s.tick;
          moon.visible = city.visible = gates.visible = e.has('layers');
          far.x = -((shift * 0.1) % 500);
          city.x = -((shift * 0.27) % 600);
          near.x = -((shift * 0.32) % 600);
          floor.x = -(shift % 588);
          light.x = wire.x = -((shift * 0.41) % 600);
          gates.x = -((shift * 0.84) % 610);
          camera.setScroll(s.hit * Math.cos(t * 2) * 0.46, s.hit * Math.sin(t) * 0.34);
          hero
            .setPosition(x, s.y + Math.sin(t * 0.18) * 2)
            .setFlipX(s.face < 0)
            .setRotation(Math.sin(t * 0.21) * 0.033);
          scarf
            .setPosition(x - 15 * s.face, s.y - 100)
            .setFlipX(s.face < 0)
            .setOrigin(s.face > 0 ? 1 : 0, 0.65)
            .setRotation(Math.sin(t * 0.14) * 0.13);
          light.visible = e.has('aura');
          halo
            .setPosition(x, s.y - 78)
            .setAlpha(0.44 + s.slash * 0.01)
            .setVisible(e.has('rim'));
          creature
            .setPosition(s.enemy - shift, Y - 89 + Math.cos(t * 0.077) * 12)
            .setTint(s.hit > 6 ? 0xff805c : 0xffffff);
          hero.alpha = s.cooldown % 6 > 2 ? 0.55 : 1;
          slash
            .setPosition(x + 42 * s.face, s.y - 92)
            .setVisible(s.slash >= 12)
            .setFlipX(s.face < 0)
            .setOrigin(s.face > 0 ? 0.32 : 0.68, 0.5)
            .setScale(1, 0.8)
            .setRotation(s.face * (s.slash - 19) * 0.13);
          sparks.forEach((a, i) => {
            const hit = i < 28 && s.hit > 0;
            a.visible = e.has('sparks') && i < 64 * q.particles;
            if (!a.visible) return;
            const d = (14 - s.hit) * (3 + (i % 7) * 2.3);
            a.setPosition(
              hit ? x + 99 * s.face + Math.cos(i * 2.4) * d : ((i * 379 + t * 1.14) % 1320) - 20,
              hit ? s.y - 75 + Math.sin(i * 2.4) * d : 558 - ((i * 173 + t * 0.85) % 510),
            )
              .setTint(hit ? 0xffe390 : i % 3 ? 0xff6599 : 0xffc355)
              .setScale(hit ? 1.47 : 0.28 + (i % 6) * 0.09)
              .setRotation(i + t * 0.035);
          });
          el('output').textContent = '♥ '.repeat(s.life) + '   /   ' + s.score + ' OF 8';
          el('#finish').textContent = !s.life ? 'FALLEN  ·  R' : s.score === 8 ? 'DAWN  ·  R' : '';
          game.step((t * 1000) / 60, 1000 / 60);
        },
      });
    }, 0);
  }
}
new Phaser.Game({
  type: Phaser.WEBGL,
  parent: el('main'),
  width: W,
  height: H,
  scene: Harbor,
  banner: false,
  audio: { noAudio: true },
  input: { keyboard: false },
  render: { preserveDrawingBuffer: true, antialias: true },
});
