import * as T from 'three';
import { el, start, rng } from '../common.js';
import { threeStats } from '../../skills/game-graphics-director/scripts/adapters.mjs';
const r = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(54, 1, 0.12, 490);
el('main').append(r.domElement);
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFShadowMap;
const sun = new T.DirectionalLight(0xffe1b0, 2),
  fill = new T.HemisphereLight(0xe1faff, 0x7d96cd, 1.4);
Object.assign(sun.shadow.camera, { near: 1, far: 110, left: -26, right: 26, top: 26, bottom: -26 });
sun.shadow.normalBias = 0.035;
sun.shadow.bias = -0.00024;
scene.add(sun, sun.target, fill);
const rand = rng(),
  PI = Math.PI,
  route = (t) => 7 * Math.sin(t * 0.035) + 3 * Math.sin(t * 0.062);
const flat = (color, opts = {}) => new T.MeshStandardMaterial({ color, flatShading: true, ...opts });
const basic = (color) => new T.MeshBasicMaterial({ color });
function place(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function mesh(parent, geo, mat, ...pos) {
  const m = place(parent, new T.Mesh(geo, mat), ...pos);
  m.receiveShadow = true;
  return m;
}
const boxGeo = new T.BoxGeometry();
function box(parent, mat, x, y, z, w, h, l) {
  const b = mesh(parent, boxGeo, mat, x, y, z);
  b.scale.set(w, h, l);
  b.castShadow = true;
  return b;
}
function texture(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const skyMap = texture(16, 512, (p, w, h) => {
  const g = p.createLinearGradient(0, 0, 0, h);
  for (const [a, b] of [
    [0, '#153572'],
    [0.29, '#4280d7'],
    [0.445, '#9de2ff'],
    [0.48, '#ffd6ab'],
    [0.51, '#fff3dc'],
    [1, '#95bfef'],
  ])
    g.addColorStop(a, b);
  p.fillStyle = g;
  p.fillRect(0, 0, w, h);
});
const sky = mesh(
  scene,
  new T.SphereGeometry(390, 48, 48),
  new T.MeshBasicMaterial({ map: skyMap, side: T.BackSide, fog: false }),
);
const orb = place(
  scene,
  new T.Sprite(
    new T.SpriteMaterial({
      map: texture(256, 256, (p) => {
        const g = p.createRadialGradient(128, 128, 0, 128, 128, 128);
        for (const [a, c] of [
          [0, '#fff'],
          [0.25, '#fffcea'],
          [0.27, '#ffedbcac'],
          [0.5, '#ffdc9437'],
          [1, '#ffa06500'],
        ])
          g.addColorStop(a, c);
        p.fillStyle = g;
        p.fillRect(0, 0, 256, 256);
      }),
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  ),
);
orb.scale.setScalar(104);
const ridges = new T.Group();
scene.add(ridges);
for (let j = 0; j < 3; j++) {
  const verts = [],
    cols = [],
    idx = [],
    N = 108;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * PI * 2,
      peak = (22 + j * 9) * (1 + 0.34 * Math.cos(9 * a + j) + 0.68 * rand());
    for (let k = 0; k < 4; k++) {
      const d = 100 + j * 45 + k * 18 + rand() * 12;
      verts.push(d * Math.sin(a), [-5, peak * 0.47, peak * 0.78, peak][k], -d * Math.cos(a));
      cols.push(...new T.Color(['#5780b9', '#80a5c8', '#e8efff', '#fff2dd'][k]).toArray());
      const b = i * 4 + k;
      if (i && k) idx.push(b - 5, b - 4, b, b, b - 1, b - 5);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(ridges, geo, flat(0xffffff, { side: T.DoubleSide, vertexColors: true }));
}
const snow = flat(0xdcefff),
  dark = flat(0x142338),
  gold = flat(0xffa62a),
  red = flat(0xff361a),
  pine = flat(0x164761);
const iceMap = texture(512, 1024, (p, w, h) => {
  p.fillStyle = '#88c6e8';
  p.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) {
    p.fillStyle = i % 3 ? '#eeffff31' : '#15467820';
    p.fillRect(rand() * w, rand() * h, rand() * 3, rand() * 120);
  }
  for (let x of [14, 96, 185, 327, 416, 498]) {
    p.fillStyle = '#ecffff63';
    p.fillRect(x, 0, x === 14 || x === 498 ? 7 : 16, h);
  }
  for (let i = 0; i < 32; i++) {
    let x = rand() * w,
      y = rand() * h;
    p.strokeStyle = '#edffff95';
    p.lineWidth = 1.5;
    p.beginPath();
    p.moveTo(x, y);
    for (let j = 0; j < 7; j++) p.lineTo((x += rand() * 55 - 17), (y += rand() * 35));
    p.stroke();
  }
});
iceMap.wrapT = T.RepeatWrapping;
iceMap.anisotropy = 4;
function ribbon(xs, mat) {
  const v = [],
    uv = [],
    idx = [],
    step = xs.length;
  for (let i = 0; i <= 440; i++) {
    const t = i * 2 - 20;
    xs.forEach((x, k) => {
      const dist = Math.max(0, Math.abs(x) - 5.2),
        j = i * step + k;
      v.push(
        route(t) + x,
        dist ? dist * (0.06 + rand() * 0.19) + Math.min(1, dist) * rand() * 0.65 : 0,
        -t,
      );
      uv.push(k / (step - 1), i / 10);
      if (i && k) idx.push(j - step - 1, j - step, j, j, j - 1, j - step - 1);
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return mesh(scene, g, mat);
}
const rough = iceMap.clone();
rough.colorSpace = T.NoColorSpace;
rough.needsUpdate = true;
const ice = flat(0xffffff, { map: iceMap, roughnessMap: rough, roughness: 0.34 }),
  plain = flat(0x91b4cd),
  road = ribbon([-5.2, 5.2], ice);
ribbon([-120, -44, -23, -14, -8, -6, -5.2], snow);
ribbon([5.2, 6, 8, 14, 23, 44, 120], snow);
const batches = new Map();
function instance(geo, mat, x, y, z, w, h, l, angle = 0) {
  const id = geo.uuid + mat.uuid;
  if (!batches.has(id)) batches.set(id, { geo, mat, items: [] });
  const ob = new T.Object3D();
  ob.position.set(x, y, z);
  ob.scale.set(w, h, l);
  ob.rotation.y = angle;
  ob.updateMatrix();
  batches.get(id).items.push(ob.matrix);
}
const cone = new T.ConeGeometry(1, 1, 7),
  trunk = new T.CylinderGeometry(0.13, 0.2, 1, 5);
for (let t = -6; t < 845; t += 2)
  for (const side of [-1, 1]) {
    const d = 2.5 + rand() ** 1.6 * 29,
      x = route(t) + side * (5 + d),
      y = d * 0.1,
      s = 0.65 + rand() * 1.15;
    instance(trunk, dark, x, y - 0.5, -t, s, 5 * s, s);
    for (let i = 0; i < 3; i++) {
      const w = (1.68 - i * 0.33) * s,
        h = (2.8 - i * 0.25) * s;
      for (const cap of [0, 1])
        instance(
          cone,
          cap ? snow : pine,
          x,
          y + s * (2.1 + i * 1.05 + cap * 0.26),
          -t,
          w * (1 - 0.04 * cap),
          h,
          w * (1 - 0.04 * cap),
          t,
        );
    }
    if (t % 10 === 0) {
      const px = route(t) + side * 5.35;
      instance(boxGeo, dark, px, 0.53, -t, 0.12, 1.4, 0.12);
      instance(boxGeo, red, px, 1.18, -t, 0.19, 0.46, 0.19);
    }
  }
const banner = basic(0x13284e);
for (let t = 50; t <= 800; t += 50) {
  for (const side of [-1, 1]) {
    const x = route(t) + 5.1 * side;
    instance(boxGeo, red, x, 2.5, -t, 0.32, 5, 0.45);
    instance(boxGeo, snow, x, 2.7, -t, 0.35, 1.1, 0.5);
  }
  instance(boxGeo, banner, route(t), 5, -t, 10.5, 0.96, 0.45);
  for (let x = -4; x <= 4; x++)
    instance(boxGeo, x % 2 ? snow : gold, route(t) + x, 5, -t + 0.25, 0.69, 0.56, 0.05);
}
for (const { geo, mat, items } of batches.values()) {
  // Spatial batches restore frustum culling on the long track.
  for (let first = 0; first < items.length; first += 120) {
    const subset = items.slice(first, first + 120),
      m = new T.InstancedMesh(geo, mat, subset.length);
    subset.forEach((a, i) => m.setMatrixAt(i, a));
    scene.add(m);
    m.castShadow = mat !== snow;
    m.receiveShadow = true;
  }
}
const car = new T.Group();
scene.add(car);
const paint = flat(0xfa2914, { roughness: 0.33, metalness: 0.16 }),
  glass = flat(0x133050, { roughness: 0.17 }),
  white = basic(0xfff9e7),
  tail = basic(0xff2944);
box(car, dark, 0, 0.37, 0, 2.12, 0.35, 4.08);
box(car, paint, 0, 0.7, 0, 2.22, 0.48, 4.15);
box(car, glass, 0, 1.08, 0.04, 1.87, 0.52, 2.27);
box(car, paint, 0, 1.39, 0.02, 1.93, 0.12, 2.12);
box(car, glass, 0, 1.11, 1.22, 1.82, 0.12, 0.94).rotation.x = 0.64;
box(car, glass, 0, 1.12, -1.33, 1.8, 0.12, 1.03).rotation.x = -0.58;
box(car, dark, 0, 0.79, 2.09, 2.18, 0.27, 0.1);
box(car, white, 0, 0.53, 2.096, 0.53, 0.17, 0.05);
box(car, dark, 0, 0.53, 2.13, 0.34, 0.052, 0.01);
const wheels = [];
for (const a of [-1, 1]) {
  box(car, white, a * 0.3, 1.461, 0.02, 0.16, 0.012, 2.12);
  box(car, paint, a * 0.94, 1.17, 0.51, 0.07, 0.49, 0.15);
  box(car, paint, a * 1.14, 1, -0.69, 0.28, 0.15, 0.32);
  box(car, paint, a * 0.92, 1.11, 1.25, 0.12, 0.13, 0.96).rotation.x = 0.64;
  for (let j = 0; j < 3; j++) box(car, tail, a * (0.64 + j * 0.155), 0.81, 2.15, 0.11, 0.16, 0.045);
  box(car, snow, a * 0.8, 0.31, 2.08, 0.25, 0.14, 0.12);
  box(car, dark, a * 0.72, 1.08, 1.87, 0.1, 0.38, 0.22);
  box(car, paint, a * 1.14, 1.25, 1.86, 0.07, 0.28, 0.46);
  for (const z of [-1.27, 1.32]) {
    const hub = place(car, new T.Group(), a * 1.035, 0.404, z);
    wheels.push(hub);
    for (const [size, w, mat] of [
      [0.41, 0.34, dark],
      [0.24, 0.36, gold],
    ])
      mesh(hub, new T.CylinderGeometry(size, size, w, 16), mat).rotation.z = PI / 2;
    box(hub, dark, 0, 0, 0, 0.39, 0.06, 0.4);
  }
}
box(car, dark, 0, 1.25, 1.86, 2.32, 0.11, 0.39);
const contact = mesh(
  car,
  new T.PlaneGeometry(3.6, 6.3),
  new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: texture(128, 128, (p) => {
      const g = p.createRadialGradient(64, 64, 8, 64, 64, 64);
      g.addColorStop(0, '#001535cf');
      g.addColorStop(0.73, '#10204b88');
      g.addColorStop(1, '#10153500');
      p.fillStyle = g;
      p.fillRect(0, 0, 128, 128);
    }),
  }),
  0,
  0.024,
  0,
);
contact.rotation.x = -PI / 2;
const flakes = new T.BufferGeometry(),
  coords = new T.BufferAttribute(new Float32Array(1350 * 3), 3),
  seeds = Array.from(coords.array, () => rand());
flakes.setAttribute('position', coords);
const flurry = new T.Points(
  flakes,
  new T.PointsMaterial({
    color: 0xffffff,
    size: 0.064,
    transparent: true,
    opacity: 0.83,
    depthWrite: false,
  }),
);
flurry.frustumCulled = false;
scene.add(flurry);
const mist = new T.FogExp2(0xc9e3fb, 0.0088),
  baseFog = new T.Fog(0xcce1f9, 64, 155),
  toon = new T.MeshToonMaterial({ color: 0xff4d22 });
let lastSize = '';
function draw(s, e, q) {
  const key = [innerWidth, innerHeight, q.scale, devicePixelRatio].join();
  if (lastSize !== key) {
    lastSize = key;
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    r.setPixelRatio(Math.min(devicePixelRatio, 2) * q.scale);
    r.setSize(innerWidth, innerHeight, false);
  }
  const t = s.m,
    x = route(t) + s.x;
  car.position.set(x, 0, -t);
  car.rotation.y = -Math.atan((route(t + 3) - route(t)) / 3) - s.turn * 0.09;
  for (const w of wheels) w.rotation.x = -t / 0.41;
  car.children[1].material = e.has('toon') ? toon : paint;
  cam.position.set(route(t - 6) + s.x * 0.73, 3.02, 7.3 - t);
  cam.lookAt(route(t + 8) + s.x * 0.6, 0.64, -t - 8);
  sky.position.copy(cam.position);
  ridges.position.set(0, 0, -t);
  orb.position.set(67, 46, -t - 278);
  sky.visible = orb.visible = e.has('light');
  scene.background = sky.visible ? null : new T.Color(0xa3cbe3);
  road.material = e.has('ice') ? ice : plain;
  contact.visible = e.has('contact');
  scene.fog = e.has('depth') ? mist : baseFog;
  sun.intensity = sky.visible ? 2.1 : 0.92;
  fill.intensity = sky.visible ? 1.35 : 1.85;
  sun.position.set(x + 24, 28, -t - 16);
  sun.target.position.set(x, 0, -t - 6);
  sun.castShadow = e.has('shadow') && q.shadow > 0;
  if (sun.castShadow && sun.shadow.mapSize.x !== q.shadow) {
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    sun.shadow.mapSize.setScalar(q.shadow);
  }
  flurry.visible = e.has('snow');
  if (flurry.visible) {
    const n = Math.floor(900 * q.particles);
    flakes.setDrawRange(0, n);
    for (let i = 0; i < n; i++)
      coords.setXYZ(
        i,
        x + seeds[i * 3] * 36 - 18 + Math.sin(s.tick * 0.02 + i),
        12 - ((seeds[i * 3 + 1] * 12 + s.tick * 0.038) % 12),
        6 - t - ((seeds[i * 3 + 2] * 46 - (t % 46) + 46) % 46),
      );
    coords.needsUpdate = true;
  }
  el('output').textContent = Math.round(s.speed * 3.6) + ' KM/H   ·   ' + Math.floor(t) + ' / 800 M';
  el('#finish').textContent = t >= 800 ? 'FINISH  /  ' + (s.tick / 60).toFixed(2) + ' s  ·  R' : '';
  r.render(scene, cam);
}
start({
  title: 'FROST <i>/ SPRINT</i>',
  help: '↑ Accelerate   ↓ Brake   ← → Steer',
  buttons: { ArrowLeft: '◀', ArrowRight: '▶', ArrowDown: 'Brake', ArrowUp: 'Gas' },
  engine: 'Three.js r' + T.REVISION + ' / WebGL2',
  gl: r.getContext(),
  styles: ['anime', 'toon'],
  effects: ['light', 'contact', 'ice', 'depth', 'snow', 'shadow', 'toon'],
  draw,
  reset: () => ({ tick: 0, m: 0, speed: 0, x: 0, turn: 0 }),
  replay: (t) => new Set(['ArrowUp', t % 180 < 36 ? 'ArrowRight' : t % 180 < 72 ? 'ArrowLeft' : '']),
  simulate(s, k) {
    if (s.m >= 800) return;
    s.tick++;
    s.turn = 0.84 * s.turn + 0.16 * (Number(k.has('ArrowRight')) - Number(k.has('ArrowLeft')));
    s.speed = Math.max(
      0,
      Math.min(
        54,
        s.speed +
          (k.has('ArrowUp') ? 0.38 : -0.095) -
          (k.has('ArrowDown') ? 0.7 : 0) -
          (Math.abs(s.x) > 4.35 ? 0.55 : 0),
      ),
    );
    s.x = T.MathUtils.clamp(
      s.x + s.turn * 0.072 - (route(s.m + 0.5) - route(s.m)) * s.speed * 0.003,
      -4.85,
      4.85,
    );
    s.m = Math.min(800, s.m + s.speed / 60);
  },
  view: () => [...cam.position.toArray(), ...cam.quaternion.toArray(), cam.fov],
  metrics: () => ({
    ...threeStats(r),
    rgbaEstimate: [iceMap, rough, skyMap, orb.material.map, contact.material.map].reduce(
      (sum, t) => sum + t.image.width * t.image.height * 4,
      0,
    ),
  }),
});
