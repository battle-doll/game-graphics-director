import * as T from 'three';
import { start, el } from '../common.js';
import { threeStats } from '../../skills/game-graphics-director/scripts/adapters.mjs';
import { put, V, vehicle } from './car.js';
import { route, heading, pavement, surfaces } from './road.js';
import { buildCity } from './city.js';
import { weather, lens } from './effects.js';
import { actuate, shock, capacity } from './afterburner.js';
import { drivetrain } from './motor.js';

const pv = new URLSearchParams(location.search).has('pv'),
  Y = V(0, 1, 0);
const clamp = T.MathUtils.clamp,
  smooth = T.MathUtils.smoothstep;
if (pv)
  for (const h of document.querySelectorAll('header,footer,aside,nav'))
    h.style.setProperty('display', 'none', 'important');
const renderer = new T.WebGLRenderer({
  powerPreference: 'high-performance',
  antialias: false,
  preserveDrawingBuffer: pv,
});
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.974;
el('main').append(renderer.domElement);
const screen = document.createElement('style');
screen.textContent = `
body{font-family:Arial,sans-serif;background:#060b14}
header{border-left:3px solid #ff962b;padding-left:13px;text-shadow:0 2px 4px black}
header b{font-size:clamp(14px,1.6vw,24px);letter-spacing:.005em}
header i{color:#ffaf4c}
output{font-size:clamp(12px,1.3vw,19px)}
button,select,footer,section{border-radius:3px;background:#03111cbd}
footer{background:#03111cce;font-size:12px;letter-spacing:.06em}
nav button{background:#080f1ec9}
#finish{font-style:italic}
#finish button{display:block;margin:14px auto 0;min-height:46px;padding:10px 22px}
@media (pointer:coarse), (max-width:660px){
  header,aside{top:max(4%,env(safe-area-inset-top))}
  header{left:max(3%,env(safe-area-inset-left));max-width:calc(100% - 156px)}
  aside{right:max(3%,env(safe-area-inset-right))}
  nav{left:max(3%,env(safe-area-inset-left));right:max(3%,env(safe-area-inset-right));bottom:max(4%,env(safe-area-inset-bottom))}
  nav button{min-width:44px;min-height:46px;touch-action:none}
}
@media (max-width:480px){
  header{padding-left:8px;max-width:calc(100% - 136px)}
  output{font-size:11px;letter-spacing:0;line-height:1.35}
  aside>button{padding:9px 7px;font-size:12px}
  nav{gap:5px}
  nav button{padding:12px 9px}
  #finish{font-size:1.4em}
}
`;
document.head.append(screen);
const finish = el('#finish');
finish.textContent = 'NIGHT RUN   /   09';
const restart = document.createElement('button');
restart.textContent = '↻  Restart';
restart.onclick = () => window.__GGD.seek(0);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(55, 16 / 9, 0.065, 308);
const sky = new T.Color(0x314f70),
  haze = new T.FogExp2(sky, 0.0094);
scene.background = sky;
const ambient = put(scene, new T.HemisphereLight(0xd0e6ff, 0x647592, 1.22));
const sun = put(scene, new T.DirectionalLight(0xcae7ff, 1.85), -4, 6, 2);
const cool = put(scene, new T.PointLight(0x36cfff, 56, 17)),
  gold = put(scene, new T.PointLight(0xff8a36, 57, 19)),
  tail = put(scene, new T.PointLight(0xff142b, 4, 5));
const target = new T.WebGLCubeRenderTarget(pv ? 256 : 128, {
  type: T.HalfFloatType,
  generateMipmaps: true,
  minFilter: T.LinearMipmapLinearFilter,
});
const probe = put(scene, new T.CubeCamera(0.35, 121, target));
const hero = vehicle(target.texture),
  car = put(scene, hero.car);
const wet = weather(scene),
  film = lens(renderer, scene, cam, pv),
  sound = pv ? () => {} : drivetrain();
function camera(s) {
  const t = s.tick / 60,
    boost = s.pulse;
  const yaw = heading(s.m),
    stage = s.stage / 60;
  const pos = (a, b, c) => V(a, b, c).applyAxisAngle(Y, yaw).add(car.position);
  const lead = 8 + boost * 6;
  const aim = V(route(s.m + lead) + s.x * 0.72, 0.85, -s.m - lead);
  const chase = pos(-s.turn * 0.49, 1.82 + boost * 0.23, 6.67 + boost * 0.64);
  let fov = 52 + boost * 13,
    roll = -s.turn * 0.039 + clamp(heading(s.m + 19) - yaw, -0.2, 0.2) * 0.17;
  const close = smooth(stage, 0, 0.9) * (1 - smooth(stage, 2.42, 3.21));
  if (!pv) {
    chase.lerp(pos(0.23, 1.43, 5.51), close);
    aim.lerp(pos(0, 0.65, -1.2), close);
    fov -= close * 4;
  }
  if (pv) {
    if (t < 3.62) {
      const p = smooth(t, 0.22, 3.61);
      const a = 0.753 - p * 0.697;
      chase.copy(
        pos(-Math.sin(a) * (4.72 + p * 1.84), 1.12 + 0.73 * p, Math.cos(a) * (4.72 + p * 1.84)),
      );
      aim.copy(pos(0.06, 0.72 + p * 0.22, 0.94 - 5.95 * p));
      fov = 53 - p * 4;
      roll = -0.041 + 0.058 * p;
    } else if (t < 6.27) {
      const p = (t - 3.62) / 2.65;
      chase.copy(pos(1.53 + p * 3.1, 0.64 + p * 0.575, -5.78 + p * p * 4.42));
      aim.copy(pos(0.09, 0.55, -1.46 + p * 1.26));
      fov = 46 + p * 9;
      roll = 0.052 - p * 0.084;
    } else if (t < 10.37) {
      const p = smooth(t, 6.27, 9.13),
        kick = smooth(t, 9.12, 10.37),
        q = 1 - kick;
      chase.lerp(pos(1.28 - 1.79 * p, 1.032 + 0.173 * Math.sin(Math.PI * p), 4.88 + 0.53 * p), q);
      aim.lerp(pos(0.075, 0.723, 1.85), q);
      fov = T.MathUtils.lerp(46.5 + p * 1.5, fov, kick);
      roll = T.MathUtils.lerp(-0.041 + 0.061 * p, roll, kick);
    } else if (t > 13.03) {
      const p = smooth(t, 13.03, 15.94);
      chase.lerp(pos(-2.8, 0.92, 4.48), p);
      aim.lerp(pos(0, 0.75, 1.1), p);
      fov -= p * 5;
    }
  }
  const thud = shock(stage) * s.boost;
  const shake = (s.speed / 73) ** 2 * 0.012 + 0.022 * thud;
  chase.z += thud * 0.039;
  roll += thud * 0.008 * Math.cos(s.tick * 1.31);
  chase.y += shake * Math.sin(s.tick * 1.79);
  chase.x += shake * Math.sin(s.tick * 0.83);
  cam.position.copy(chase);
  cam.lookAt(aim);
  cam.rotateZ(roll);
  cam.fov = fov;
  cam.aspect = innerWidth / innerHeight;
  // Keep the full car in view on portrait screens without changing landscape or PV framing.
  cam.zoom = pv ? 1 : Math.min(1, cam.aspect / 0.78);
  cam.updateProjectionMatrix();
}
function replay(i) {
  const t = i / 60;
  return new Set([
    t > 0.92 ? 'ArrowUp' : '',
    t >= 6.4 && t < 13.8 ? 'Space' : '',
    (t > 2 && t < 2.51) || (t > 5.26 && t < 5.99) || (t > 10.94 && t < 11.55) || (t > 14.42 && t < 14.96)
      ? 'ArrowRight'
      : (t > 3.36 && t < 4.11) || (t > 9.91 && t < 10.63) || (t > 13.54 && t < 14.24)
        ? 'ArrowLeft'
        : '',
  ]);
}
function simulate(s, k) {
  if (s.m >= 900) return;
  const pressed = (a, b) => Number(k.has(a) || k.has(b));
  const power = k.has('Space') && s.charge > 0;
  s.tick++;
  s.turn = 0.904 * s.turn + 0.096 * (pressed('ArrowRight', 'KeyD') - pressed('ArrowLeft', 'KeyA'));
  actuate(s, power);
  s.charge = clamp(s.charge + (power ? -1 : k.has('Space') ? 0 : 0.48), 0, capacity);
  const gas = pressed('ArrowUp', 'KeyW'),
    brake = pressed('ArrowDown', 'KeyS');
  s.speed = clamp(
    s.speed +
      (power || gas ? 0.207 : -0.087) +
      s.pulse * (0.236 + 0.313 * s.pulse) -
      brake * 0.63 -
      0.0024 * s.speed -
      Math.max(0, s.speed - 47 - 45 * s.pulse) * 0.045,
    0,
    92,
  );
  s.x += s.turn * 0.114 * Math.min(s.speed / 18, 1);
  if (Math.abs(s.x) > 6.83) {
    s.x = 6.83 * Math.sign(s.x);
    s.speed *= 0.96;
  }
  s.m = Math.min(900, s.m + s.speed / 60);
}
async function boot() {
  const maps = await surfaces(),
    surface = pavement(scene, maps);
  buildCity(scene, maps);
  function draw(s, e, q) {
    const on = e.has('light'),
      t = s.tick / 60,
      m = s.m;
    const spark = (a) => Math.exp(-Math.abs(t - a) * 19);
    const flash = on ? 1.22 * spark(2.08) + 0.85 * spark(2.29) + 0.69 * spark(10.56) : 0;
    car.position.set(route(m) + s.x, 0, -m);
    car.rotation.y = heading(m) - s.turn * 0.12;
    camera(s);
    scene.fog = e.has('depth') ? haze : null;
    sky.setHex(0x294564).multiplyScalar(1 + flash * 3);
    haze.color.copy(sky);
    ambient.intensity = (on ? 1.1 : 1.55) + flash * 3;
    sun.intensity = on ? 1.03 + flash * 4 : 0;
    const lightY = ((m + 12) % 24) - 12;
    cool.position.set(car.position.x + 4.49, 3.47, lightY - m);
    gold.position.set(car.position.x - 4.9, 4.4, ((m + 1) % 24) - 12 - m);
    tail.position.copy(V(0, 0.8, 2.86).applyAxisAngle(Y, car.rotation.y)).add(car.position);
    tail.color.setHex(0xff1804).lerp(new T.Color(0x0073ff), s.blue);
    tail.intensity = 0.68 + s.ignition * 2.85;
    cool.visible = gold.visible = tail.visible = on;
    hero.update(s, e.has('reflections'));
    surface.update(s, car, e, flash);
    if (e.has('reflections')) {
      wet.group.visible = surface.road.visible = car.visible = false;
      probe.position.copy(car.position);
      probe.position.y = 1;
      probe.update(renderer, scene);
      surface.road.visible = car.visible = true;
    }
    wet.update(car, s, q, e);
    if (!pv) {
      el('output').textContent =
        Math.round(s.speed * 3.6) +
        ' KM/H  ·  ' +
        Math.round(900 - m) +
        ' M  /  ' +
        (s.stage === 0 ? 'BOOST' : s.stage < 90 ? 'DEPLOY' : s.stage < 166 ? 'IGNITION' : 'OVERDRIVE') +
        ' ' +
        Math.ceil((s.charge * 100) / capacity) +
        '%';
      if (m >= 900) {
        if (!finish.contains(restart))
          finish.replaceChildren('FINISH  /  ' + (s.tick / 60).toFixed(2) + ' s', restart);
      } else if (finish.hasChildNodes()) finish.replaceChildren();
    } else finish.textContent = '';
    sound(s);
    film(s, q, e, pv);
  }
  await start({
    title: 'NIGHT RUN <i>/ 09</i>',
    help: '↑ Drive   ↓ Brake   ← → Steer   Hold SPACE Boost   P Pause',
    buttons: { ArrowLeft: '◀', ArrowRight: '▶', ArrowDown: 'Brake', Space: 'Boost', ArrowUp: 'Gas' },
    engine: 'Three.js r' + T.REVISION + ' / WebGL2',
    gl: renderer.getContext(),
    pause(value) {
      sound.pause?.(value);
      if (value) el('#finish').textContent = 'PAUSED  /  P';
    },
    shotTicks: { static: 0, action: 205, motion: 692, adjacent: 693 },
    effects: ['light', 'contact', 'depth', 'road', 'reflections', 'rain', 'glow'],
    draw,
    reset: () => ({
      tick: 0,
      m: 0,
      x: 0,
      turn: 0,
      speed: 0,
      boost: 0,
      pulse: 0,
      charge: capacity,
      blue: 0,
      ignition: 0,
      spin: 0,
      spinRate: 0,
      stage: 0,
    }),
    replay,
    simulate,
    view: () => [...cam.position.toArray(), ...cam.quaternion.toArray(), cam.fov],
    metrics: () => ({
      ...threeStats(renderer),
      rgbaEstimate: Object.values(maps).reduce((n, x) => n + x.image.width * x.image.height * 4, 0),
    }),
  });
}
boot().catch((e) => {
  el('#finish').textContent = 'Unable to initialize WebGL scene';
  console.error(e);
  throw e;
});
