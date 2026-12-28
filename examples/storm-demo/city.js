import * as T from 'three';
import { put, canvas, glow, PI } from './car.js';
import { route, heading } from './road.js';
import { rng } from '../common.js';

function guide(word, english, number, dir) {
  const map = canvas(1024, 284, (p, w, h) => {
    p.fillStyle = '#085059';
    p.fillRect(0, 0, w, h);
    p.lineWidth = 7;
    p.strokeStyle = '#d9e5cd';
    p.strokeRect(11, 11, w - 22, h - 22);
    p.fillStyle = '#172e55';
    p.beginPath();
    p.arc(139, 139, 91, 0, Math.PI * 2);
    p.fill();
    p.stroke();
    p.fillStyle = '#ecf5e6';
    p.textAlign = 'center';
    p.font = 'bold 105px Arial';
    p.fillText(number, 139, 177);
    p.font = 'bold 99px Malgun Gothic, sans-serif';
    p.fillText(word, 540, 133);
    p.font = '600 65px Arial';
    p.fillText(english, 540, 222);
    p.font = 'bold 174px Arial';
    p.fillText(dir, 895, 188);
  });
  return new T.MeshBasicMaterial({ map, color: 0xc2d6e0 });
}
export function buildCity(scene, maps) {
  const rand = rng(829),
    concrete = new T.MeshStandardMaterial({
      color: 0x868d98,
      map: maps.cdiff,
      normalMap: maps.cnor_gl,
      roughnessMap: maps.crough,
      roughness: 0.76,
    });
  const steel = new T.MeshStandardMaterial({ color: 0x3b485d, metalness: 0.35, roughness: 0.44 }),
    dark = glow(0x090f1d),
    frame = glow(0x162334);
  const cyan = glow(0x43d7ff, 2.1),
    orange = glow(0xff992e, 3.4),
    pink = glow(0xf91561, 3.15),
    red = glow(0xfe2416, 5),
    white = glow(0xffecce, 3.8);
  const signs = [
    guide('북항대교', 'Northport', '09', '↑'),
    guide('해 운', 'Haeun', '18', '↗'),
    guide('중앙대로', 'Central Ave', '25', '↑'),
  ];
  const faces = [0x98dbff, 0xefdfc0, 0x687bb4, 0xa3a8ca, 0x708ab9].map(
    (color) =>
      new T.MeshBasicMaterial({ map: maps.facade, color: new T.Color(color).multiplyScalar(1.18) }),
  );
  const square = new T.BoxGeometry(),
    towers = square.clone(),
    uv = towers.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * 2.6);
  const groups = new Map(),
    dummy = new T.Object3D();
  function item(m, x, y, z, w, h, l, ry = 0, rz = 0, rx = 0) {
    const k = Math.floor(-z / 146);
    if (!groups.has(k)) groups.set(k, new Map());
    const buf = groups.get(k);
    if (!buf.has(m)) buf.set(m, []);
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, l);
    dummy.rotation.set(rx, ry, rz, 'YXZ');
    dummy.updateMatrix();
    buf.get(m).push(dummy.matrix.clone());
  }
  // Local road-normal frame. All barriers meet at the same offset along the carriageway.
  function place(m, t, x, y, w, h, l, rz = 0) {
    const a = heading(t);
    item(m, route(t) + x * Math.cos(a), y, -t - x * Math.sin(a), w, h, l, a, rz);
  }
  for (let i = -40; i < 980; i += 2) {
    const len = 2.08 / Math.cos(heading(i));
    for (const s of [-1, 1]) {
      const m = s === -1 ? orange : cyan;
      place(concrete, i, 8.62 * s, 0.38, 0.6, 0.86, len + 0.28);
      place(steel, i, 8.6 * s, 0.91, 0.32, 0.25, len + 0.27);
      place(steel, i, 8.61 * s, 1.29, 0.19, 0.12, len + 0.29);
      place(steel, i, 8.63 * s, 1.07, 0.17, 0.52, 0.11);
      if (i % 6 === 0) {
        place(m, i, 8.284 * s, 0.67, 0.044, 0.118, 0.51);
        place(white, i, 8.26 * s, 0.67, 0.045, 0.09, 0.055);
      }
      if (i % 24 === 0) {
        const x = 8.98 * s;
        place(steel, i, x, 4.34, 0.14, 8.7, 0.15);
        place(steel, i, x, 1.4, 0.264, 2.7, 0.24);
        place(steel, i, 7.85 * s, 8.88, 2.65, 0.105, 0.175, -s * 0.3);
        place(steel, i, 6.22 * s, 9.22, 1.46, 0.14, 0.53);
        place(i % 72 === 0 ? cyan : white, i, 6.22 * s, 9.13, 1.33, 0.064, 0.477);
        place(m, i, 8.887 * s, 5.46, 0.032, 3.3, 0.06);
      }
      if (
        i % 4 === 0 &&
        Math.abs(heading(i + 32) - heading(i)) > 0.27 &&
        (heading(i + 32) - heading(i)) * s > 0
      ) {
        place(dark, i, 8.62 * s, 1.85, 1.12, 1, 0.105);
        for (const j of [-1, 1])
          place(orange, i, 8.62 * s, 1.85 + j * 0.186, 0.59, 0.139, 0.155, j * s * 0.71);
      }
    }
  }
  for (let t = 37, n = 0; t < 950; t += 106, n++) {
    for (const s of [-1, 1]) {
      place(steel, t, 8.97 * s, 4.56, 0.46, 9.13, 0.5);
      place(steel, t, 7.8 * s, 7.12, 0.18, 3.7, 0.35, s * 0.696);
    }
    for (const h of [7.8, 8.86]) place(steel, t, 0, h, 18.5, 0.26, 0.41);
    for (let j = -8; j <= 8; j++) place(steel, t, j, 8.33, 0.118, 1.57, 0.18, j % 2 ? 0.7 : -0.7);
    for (let j = 0; j < 2; j++) {
      const x = j === 0 ? -3.45 : 3.45;
      place(signs[(n + j) % 3], t - 0.31, x, 7.97, 6.44, 1.82, 0.09);
      place(white, t - 0.41, x, 9, 5.77, 0.048, 0.08);
      place(red, t, x + 2.95, 9.24, 0.11, 0.157, 0.13);
    }
  }
  // Elevated transit viaducts with soffit ribs, strip lamps and deep concrete piers.
  for (const t of [74, 207, 297, 382, 412, 447, 613, 774, 876]) {
    const a = heading(t) + 0.17,
      x = route(t);
    item(concrete, x, 11, -t, 130, 2.5, 17, a);
    for (const s of [-1, 1]) {
      place(concrete, t, 12 * s, 4, 3, 15, 11);
      item(steel, x + 8.45 * s * Math.sin(a), 12.9, -t + 8.45 * s * Math.cos(a), 118, 1.6, 0.39, a);
      item(
        t % 2 === 0 ? cyan : pink,
        x + 8.7 * s * Math.sin(a),
        10.25,
        -t + 8.7 * s * Math.cos(a),
        96,
        0.093,
        0.12,
        a,
      );
    }
    for (let i = -7; i <= 7; i += 2) {
      item(steel, x + i * Math.sin(a), 9.48, -t + i * Math.cos(a), 65, 0.55, 0.42, a);
      for (const s of [-1, 1]) place(t % 2 === 0 ? white : orange, t + i, 5.6 * s, 9.12, 4, 0.074, 0.23);
    }
  }
  // Layers have distinct scales and setbacks; glazing is UV-mapped rather than a sky card.
  for (const s of [-1, 1])
    for (let layer = 0; layer < 4; layer++) {
      for (let t = -95 + rand() * 12; t < 1080;) {
        const w = 15 + rand() * 17,
          l = 15 + rand() * 16,
          h = 22 + rand() * (layer ? 143 : 79);
        const x =
          (layer === 0 ? route(t) : 0) +
          s * (layer === 0 ? 30 + w * 0.35 + rand() * 7 : 41 + layer * 28 + rand() * 26);
        const m = [cyan, pink, cyan, orange][Math.floor(rand() * 4)];
        item(faces[Math.floor(rand() * 5)], x, h / 2 - 11, -t, w, h, l);
        item(frame, x, h - 10, -t, w + 0.48, 2, l + 0.48);
        item(dark, x, h - 7, -t, w * 0.69, 5, l * 0.66);
        item(red, x, h - 4, -t, 0.51, 0.51, 0.51);
        if (layer < 2) {
          for (let i = -1; i <= 1; i++) {
            item(steel, x - s * (w / 2 + 0.1), h / 2 - 11, -t + i * (l / 2 - 0.28), 0.61, h, 0.6);
            item(steel, x + i * (w / 2 - 0.28), h / 2 - 11, -t + l / 2 + 0.1, 0.6, h, 0.61);
          }
          for (let i = 3; i < h - 10; i += 11 + rand() * 7)
            item(frame, x, i, -t, w + 0.46, 1.02, l + 0.46);
          if (rand() > 0.28) {
            const a = x - s * (w / 2 - 0.25);
            item(m, a, h / 2 - 10, -t + l / 2 + 0.49, 0.159, h - 0.42, 0.23);
            if (rand() > 0.48)
              for (let i = 0; i < 4; i++) item(m, x, h - 12 - i * 0.85, -t, w + 1, 0.146, l + 1);
          }
          if (layer === 0) {
            const height = 5 + rand() * 13;
            for (let j = 0; j < 3; j++)
              item(m, x - s * (w / 2 + 0.53), height + 0.5 * j, -t, 0.11, 0.093, l * 0.82);
            item(dark, x - s * (w / 2 + 0.55), height + 4, -t + l * 0.37, 0.71, 9.4, 2.67);
            for (let j = 0; j < 9; j++)
              item(
                m,
                x - s * (w / 2 + 0.96),
                height + j * 0.94,
                -t + l * 0.37,
                0.14,
                0.68,
                1.57 * rand() + 0.81,
              );
          }
        }
        t += l + rand() * 13 + 5;
      }
    }
  for (const buf of groups.values())
    for (const [m, list] of buf) {
      const im = put(scene, new T.InstancedMesh(faces.includes(m) ? towers : square, m, list.length));
      list.forEach((v, i) => im.setMatrixAt(i, v));
      im.computeBoundingSphere();
    }
}
