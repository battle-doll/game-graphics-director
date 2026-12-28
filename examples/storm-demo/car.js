import { thrusters } from './afterburner.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const V = (...p) => new T.Vector3(...p),
  PI = Math.PI;
export function put(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export const mesh = (parent, geo, mat, ...p) => put(parent, new T.Mesh(geo, mat), ...p);
export const glow = (c, n = 1) =>
  new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(n), side: T.DoubleSide });
export function canvas(w, h, draw) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d'), w, h);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function label(word, bg, color, size = 85, w = 512, h = 128) {
  const map = canvas(w, h, (p) => {
    p.fillStyle = bg;
    p.fillRect(0, 0, w, h);
    p.fillStyle = color;
    p.textAlign = 'center';
    p.textBaseline = 'middle';
    p.font = 'italic 950 ' + size + 'px Arial';
    p.fillText(word, w / 2, h * 0.53, w * 0.94);
  });
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide });
}
export function batch(parent) {
  const groups = new Map();
  for (const m of [...parent.children]) {
    if (!m.isMesh) continue;
    m.updateMatrix();
    const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
    if (!groups.has(m.material)) groups.set(m.material, []);
    groups.get(m.material).push(g);
    parent.remove(m);
  }
  for (const [mat, gs] of groups) {
    const combined = mergeGeometries(gs);
    mesh(parent, combined, mat);
    gs.forEach((g) => g.dispose());
  }
}
export function vehicle(probe) {
  const car = new T.Group(),
    body = put(car, new T.Group()),
    wheels = [],
    reflect = { value: 1 };
  function shell(color, metalness, roughness, strength) {
    const mat = new T.MeshPhysicalMaterial({
      color,
      metalness,
      roughness,
      clearcoat: 1,
      clearcoatRoughness: 0.105,
      side: T.DoubleSide,
    });
    // The dynamic probe contains the surrounding scene but not the vehicle or wet planar pass.
    mat.onBeforeCompile = (s) => {
      s.vertexShader =
        'varying vec3 panel;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n panel=position;');
      s.uniforms.urban = { value: probe };
      s.uniforms.live = reflect;
      s.uniforms.strength = { value: strength };
      s.fragmentShader =
        'varying vec3 panel;uniform samplerCube urban;uniform float live;uniform float strength;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          [
            'vec3 R=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);',
            'float fres=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);',
            // Small water beads perturb the reflected view, not the underlying shape.
            'vec3 cell=panel*66.;',
            'float salt=fract(sin(dot(floor(cell),vec3(17.1,71.37,29.4)))*43758.32);',
            'vec3 dp=fract(cell)-.5;',
            'float bead=(1.-smoothstep(.06,.25,length(dp)))*step(.44,salt);',
            'vec3 coating=textureCube(urban,R+bead*dp*.74,.62).rgb;',
            'outgoingLight+=live*bead*.13;',
            'outgoingLight+=live*strength*(.16+fres*.913)*coating;',
            '#include <opaque_fragment>',
          ].join('\n'),
        );
    };
    return mat;
  }
  const paint = shell(0xff5405, 0.57, 0.24, 1.29),
    trim = shell(0x0b131a, 0.67, 0.3, 0.31),
    glass = shell(0x030910, 0.7, 0.105, 0.92),
    alloy = shell(0x768794, 0.8, 0.27, 0.67);
  const rubber = new T.MeshStandardMaterial({ color: 0x08090d, roughness: 0.64, side: T.DoubleSide }),
    voidMat = glow(0x010208);
  const amber = glow(0xff8605, 3.5),
    led = glow(0xff0114, 4.26),
    filament = glow(0xff1f10, 4.7),
    white = glow(0xa6edff, 5);
  const box = (m, x, y, z, w, h, l, r = 0.012, parent = body) =>
    mesh(parent, new RoundedBoxGeometry(w, h, l, 2, Math.min(r, h / 2, l / 2, w / 2)), m, x, y, z);
  function line(m, r, points, parent = body) {
    return mesh(
      parent,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((p) => V(...p))),
        Math.max(8, points.length * 3),
        r,
        7,
        false,
      ),
      m,
    );
  }
  function strip(m, N, M, point) {
    const v = [],
      idx = [],
      uv = [];
    for (let i = 0; i <= N; i++)
      for (let j = 0; j <= M; j++) {
        const a = i / N,
          b = j / M,
          k = i * (M + 1) + j;
        v.push(...point(a, b));
        uv.push(a, b);
        if (i * j) idx.push(k - M - 2, k - 1, k, k, k - M - 1, k - M - 2);
      }
    const g = new T.BufferGeometry();
    g.setIndex(idx);
    g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return mesh(body, g, m);
  }
  const axes = [-1.44, 1.43],
    sq = (x) => x * x,
    gauss = (x, w) => Math.exp(-sq(x / w)),
    arch = (z) => Math.min(...axes.map((a) => Math.abs(a - z)));
  const width = (z) =>
    0.96 + 0.13 * gauss(arch(z), 0.56) + 0.055 * gauss(z - 1.67, 0.62) - 0.022 * gauss(z + 2.32, 0.19);
  const edge = (z) =>
    0.167 + Math.sqrt(Math.max(0, 0.51 ** 2 - arch(z) ** 2)) + 0.164 * gauss(arch(z), 0.6);
  const top = (z) =>
    0.693 -
    0.165 * T.MathUtils.smoothstep(-z, 1.52, 2.31) +
    0.119 * Math.tanh((z + 1.83) * 2.2) +
    0.095 * gauss(z - 1.25, 0.86) +
    0.12 * gauss(arch(z), 0.48);
  const crown = (z, x) =>
    top(z) -
    0.044 * x * x +
    0.053 * gauss(x - 0.77, 0.15) * gauss(arch(z), 0.64) -
    0.061 * gauss(z + 1.86, 0.53) * gauss(x, 0.48);
  // Continuous curved bonnet, haunches and cut wheel wells.
  for (const sign of [-1, 1]) {
    strip(paint, 128, 22, (u, v) => {
      const z = u * 4.5 - 2.27,
        tx = Math.min(1, v * 1.34),
        s = Math.max(0, (v - 0.746) / 0.254);
      return [
        sign * width(z) * (0.955 * tx + 0.05 * Math.sin(s * PI * 0.8)),
        crown(z, tx) * (1 - s) + edge(z) * s,
        z,
      ];
    });
    strip(paint, 90, 6, (u, v) => {
      const z = u * 4.46 - 2.24;
      return [sign * width(z) * (0.985 - 0.15 * v), edge(z) - 0.03 * v, z];
    });
    for (const z of axes) {
      const pts = Array.from({ length: 25 }, (_, i) => {
        const a = (PI * i) / 24,
          zz = z + 0.509 * Math.cos(a);
        return [sign * (width(zz) * 0.987), edge(zz) - 0.008, zz];
      });
      line(trim, 0.028, pts);
      line(
        paint,
        0.012,
        pts.map(([x, y, z]) => [x + sign * 0.026, y + 0.014, z]),
      );
    }
    // Lower running board, sculpted intake and seam.
    box(trim, sign * 0.956, 0.159, 0, 0.117, 0.095, 1.92, 0.025);
    box(paint, sign * 1.014, 0.165, 0.02, 0.023, 0.034, 1.83);
    strip(trim, 12, 6, (u, v) => [
      sign * (0.996 + 0.072 * v + 0.018 * u),
      0.24 + u * 0.42 * v + 0.024 * v,
      0.21 + v * 0.61,
    ]);
    for (let j = 0; j < 3; j++)
      box(alloy, sign * 1.054, 0.317 + j * 0.059, 0.717, 0.033, 0.017, 0.24).rotation.x = -0.2;
  }
  box(trim, 0, 0.272, 0, 1.7, 0.25, 4.39, 0.084);
  // Low wraparound canopy, changing width and radius along its length.
  function roof(z) {
    return 0.857 + 0.406 * Math.pow(Math.max(0, Math.sin(((z + 1.28) / 2.79) * PI)), 1.18);
  }
  function canopy(z, t) {
    const h = roof(z),
      w = 0.84 + 0.022 * Math.cos(z * 3),
      side = Math.abs(t);
    return [
      w * t * (0.835 + 0.165 * side ** 8),
      0.82 + (h - 0.82) * (1 - 0.054 * side ** 2 - 0.92 * side ** 9),
      z,
    ];
  }
  strip(glass, 58, 40, (u, v) => canopy(-1.28 + u * 2.79, v * 2 - 1));
  strip(paint, 16, 20, (u, v) => {
    const [x, y, z] = canopy(-0.298 + 0.83 * u, (v * 2 - 1) * 0.81);
    return [x, y + 0.013, z];
  });
  for (const sign of [-1, 1]) {
    for (const [z0, z1] of [
      [-1.28, -0.252],
      [0.48, 1.43],
    ]) {
      strip(paint, 25, 6, (u, v) => {
        const z = z0 + (z1 - z0) * u,
          [x, y] = canopy(z, sign * (0.79 + 0.09 * v));
        return [x + sign * 0.012, y + 0.019, z];
      });
    }
    line(
      paint,
      0.031,
      Array.from({ length: 19 }, (_, i) => {
        const [x, y, z] = canopy(-1.22 + i * 0.145, sign * 0.84);
        return [x, y + 0.022, z];
      }),
    );
    line(
      trim,
      0.016,
      Array.from({ length: 14 }, (_, i) => {
        const f = i / 13,
          [x, y, z] = canopy(0.325 + 0.165 * f, sign * (0.82 + 0.18 * f));
        return [x + 0.006 * sign, y + 0.003, z];
      }),
    );
    line(trim, 0.028, [
      [sign * 0.795, 0.834, -0.708],
      [sign * 1.104, 0.932, -0.792],
    ]);
    box(paint, sign * 1.121, 0.955, -0.78, 0.233, 0.091, 0.135, 0.039);
    box(glass, sign * 1.116, 0.955, -0.709, 0.2, 0.069, 0.019);
    box(amber, sign * 1.228, 0.952, -0.795, 0.014, 0.012, 0.083);
  }
  for (let j = 0; j < 5; j++) {
    const z = 0.765 + 0.118 * j,
      y = roof(z) + 0.032;
    box(trim, 0, y, z, 1.166, 0.034, 0.105, 0.012).rotation.x = 0.368;
    box(alloy, 0, y + 0.009, z + 0.05, 1.144, 0.01, 0.009);
  }
  box(led, 0, 1.222, 0.552, 0.55, 0.017, 0.025);
  // Bonnet intake follows the actual crown.
  for (const side of [-1, 1]) {
    strip(trim, 24, 6, (u, v) => {
      const z = -2.1 + u * 0.67,
        x = 0.209 + 0.111 * u + (0.13 + 0.04 * u) * v;
      return [side * x * width(z) * 0.955, crown(z, x) + 0.006, z];
    });
    for (let i = 0; i < 6; i++) {
      const u = 0.11 + i * 0.14,
        z = -2.1 + u * 0.67;
      line(
        trim,
        0.012,
        [0, 0.5, 1].map((v) => {
          const x = 0.21 + 0.111 * u + (0.13 + 0.04 * u) * v;
          return [side * x * width(z) * 0.955, crown(z, x) + 0.015, z];
        }),
      );
    }
    for (const zline of [-0.67, 0.45]) {
      line(
        trim,
        0.005,
        Array.from({ length: 19 }, (_, i) => {
          const v = i / 18,
            z = zline + 0.07 * Math.sin(v * PI);
          return [
            side * (width(z) * (0.957 + 0.05 * Math.sin(v * PI * 0.8))),
            crown(z, 1) * (1 - v) + edge(z) * v,
            z,
          ];
        }),
      );
    }
    box(trim, side * 1.003, 0.671, 0.153, 0.032, 0.031, 0.188, 0.009);
    for (let j = 0; j < 2; j++)
      line(
        trim,
        j ? 0.006 : 0.012,
        Array.from({ length: 28 }, (_, i) => {
          const z = -0.87 + (i / 27) * 1.51;
          return [side * width(z) * 1.007, 0.341 + 0.058 * j + 0.085 * (i / 27) ** 3, z];
        }),
      );
    for (let j = 0; j < 3; j++) {
      const z = 1.69 + j * 0.132;
      line(
        trim,
        0.018,
        Array.from({ length: 9 }, (_, i) => {
          const f = 0.45 + i * 0.046;
          return [side * width(z) * f * 0.955, crown(z, f) + 0.01, z];
        }),
      );
    }
  }
  // Machined multi-piece wheels, vented rotors, valve bolts and sidewalls.
  for (const z of axes)
    for (const a of [-1, 1]) {
      const wheel = put(car, new T.Group(), a * 0.968, 0.41, z);
      wheels.push(wheel);
      const cylinder = (m, r, h, x, n = 44) => {
        const xw = mesh(wheel, new T.CylinderGeometry(r, r, h, n), m, a * x);
        xw.rotation.z = PI / 2;
      };
      cylinder(rubber, 0.413, 0.321, 0, 68);
      cylinder(trim, 0.34, 0.334, 0);
      cylinder(alloy, 0.261, 0.013, 0.167);
      for (const [rad, depth, x, m] of [
        [0.365, 0.047, 0.12, rubber],
        [0.315, 0.018, 0.174, alloy],
        [0.287, 0.009, 0.177, paint],
        [0.092, 0.012, 0.19, alloy],
      ]) {
        mesh(wheel, new T.TorusGeometry(rad, depth, 8, 60), m, a * x).rotation.y = PI / 2;
      }
      for (let i = 0; i < 13; i++) {
        const phi = (i / 13) * 2 * PI;
        const spoke = box(
          trim,
          a * 0.185,
          0.182 * Math.cos(phi),
          0.182 * Math.sin(phi),
          0.034,
          0.253,
          0.034,
          0.009,
          wheel,
        );
        spoke.rotation.x = phi + 0.18;
        cylinderBolt(i, phi);
      }
      function cylinderBolt(i, f) {
        mesh(
          wheel,
          new T.SphereGeometry(0.013, 6, 5),
          alloy,
          a * 0.211,
          0.072 * Math.cos(f),
          0.072 * Math.sin(f),
        );
      }
      for (let j = 0; j < 26; j++) {
        const f = (j / 26) * 2 * PI;
        mesh(
          wheel,
          new T.CircleGeometry(0.009, 6),
          voidMat,
          a * 0.175,
          0.231 * Math.cos(f),
          0.231 * Math.sin(f),
        ).rotation.y = (a * PI) / 2;
      }
      box(led, a * 1.135, 0.424, z + 0.214, 0.016, 0.178, 0.071, 0.008);
      cylinder(trim, 0.101, 0.028, 0.197);
      cylinder(paint, 0.049, 0.012, 0.217);
      batch(wheel);
    }
  const deploy = thrusters(car, paint, trim, alloy, voidMat);
  const wings = [],
    rails = [],
    stock = put(car, new T.Group()),
    lights = put(car, new T.Group());
  const mark = body.children.length;
  // Multi-layer bumper and continuous rear lamp signature.
  box(paint, 0, 0.562, 2.143, 2.011, 0.55, 0.282, 0.109);
  box(trim, 0, 0.66, 2.266, 1.979, 0.248, 0.136, 0.062);
  box(voidMat, 0, 0.654, 2.342, 1.856, 0.167, 0.022, 0.01);
  box(paint, 0, 0.803, 2.22, 1.97, 0.082, 0.183, 0.031);
  for (const item of body.children.slice(mark + 1)) lights.add(item);
  box(trim, 0, 0.386, 2.225, 2.001, 0.184, 0.223, 0.055);
  box(voidMat, 0, 0.404, 2.337, 1.832, 0.122, 0.02);
  box(trim, 0, 0.19, 2.173, 2.048, 0.099, 0.38, 0.047);
  const emblem = label('A  S  T  R  A', '#080c15', '#d4edff', 69, 540, 96);
  mesh(body, new T.PlaneGeometry(0.465, 0.076), emblem, 0, 0.652, 2.356);
  lights.add(body.children.at(-1));
  const plate = label('NV  •  09', '#e8e4d1', '#091124', 102, 418, 140);
  box(trim, 0, 0.429, 2.361, 0.43, 0.162, 0.02);
  mesh(body, new T.PlaneGeometry(0.394, 0.127), plate, 0, 0.431, 2.374);
  for (let i = -4; i <= 4; i++) {
    const fin = box(trim, i * 0.141, 0.181, 2.235, 0.019, 0.128, 0.316);
    fin.rotation.x = 0.18;
    fin.rotation.y = i * 0.036;
  }
  for (const a of [-1, 1]) {
    const cursor = body.children.length;
    for (const yo of [0, 0.066]) {
      const points = [
        [0.259, 0.629 + yo, 2.36],
        [0.59, 0.629 + yo, 2.36],
        [0.793, 0.64 + yo, 2.36],
        [0.933, 0.712 + yo * 0.6, 2.324],
        [1.005, 0.723 + yo * 0.5, 2.16],
        [1.059, 0.74 + yo * 0.5, 1.973],
      ].map(([x, y, z]) => [a * x, y, z]);
      line(led, 0.013, points);
      line(
        filament,
        0.006,
        points.map(([x, y, z]) => [x, y, z + 0.011]),
      );
    }
    for (let j = 0; j < 10; j++)
      box(led, a * (0.352 + j * 0.042), 0.663, 2.358, 0.014, 0.05, 0.012, 0.002).rotation.z = -a * 0.3;
    for (const part of body.children.slice(cursor)) lights.add(part);
    for (let j = 0; j < 8; j++)
      box(alloy, a * (0.274 + j * 0.043), 0.411, 2.352, 0.009, 0.107, 0.014, 0.002).rotation.z =
        0.25 * a;
    box(led, a * 0.855, 0.279, 2.327, 0.166, 0.018, 0.026);
    const pipes = body.children.length;
    for (const dx of [-0.077, 0.077]) {
      const x = a * (0.773 + dx);
      mesh(
        body,
        new T.CylinderGeometry(0.084, 0.09, 0.155, 32, 1, true),
        alloy,
        x,
        0.406,
        2.339,
      ).rotation.x = PI / 2;
      mesh(body, new T.TorusGeometry(0.081, 0.009, 8, 32), trim, x, 0.406, 2.418);
      mesh(body, new T.CircleGeometry(0.078, 28), voidMat, x, 0.406, 2.398);
    }
    for (const p of body.children.slice(pipes)) stock.add(p);
    const wing = put(car, new T.Group()),
      rail = put(car, new T.Group());
    wings.push([a, wing]);
    rails.push([a, rail]);
    box(trim, 0, 0, 0, 1.079, 0.061, 0.285, 0.021, wing).rotation.x = -0.11;
    box(paint, a * 0.529, 0.023, 0.015, 0.036, 0.144, 0.324, 0.017, wing);
    box(paint, 0, 0.012, 0.135, 1.053, 0.021, 0.024, 0.01, wing);
    box(led, 0, -0.006, 0.148, 0.782, 0.007, 0.008, 0.002, wing);
    box(trim, a * 0.674, 0.933, 2.04, 0.083, 0.236, 0.164).rotation.x = 0.18;
    box(alloy, 0, 0, 0, 0.055, 0.414, 0.104, 0.009, rail);
    box(amber, a * 0.025, -0.02, 0.018, 0.008, 0.236, 0.024, 0.002, rail);
    batch(wing);
    batch(rail);
    // A continuously tapered nose: raised fender crests flow down to a low central keel.
    const seam = width(-2.27) * 0.955;
    function nose(u, v) {
      const x = seam * u * (1 + 0.022 * v);
      const lip = 0.348 + 0.044 * u * u;
      const y = (1 - v) * crown(-2.27, u) + lip * v + 0.018 * Math.sin(PI * v);
      const z = -2.27 - v * (0.326 - 0.223 * u * u);
      return [a * x, y, z];
    }
    strip(paint, 40, 12, nose);
    strip(paint, 36, 4, (u, v) => {
      const [x, y, z] = nose(u, 1);
      return [x, y - v * (0.079 - 0.021 * u), z + 0.028 * v];
    });
    strip(trim, 30, 5, (u, v) => {
      const [x, y, z] = nose(u, 1);
      return [x, y - 0.087 - v * 0.164, z + 0.059 - 0.008 * v];
    });
    strip(voidMat, 24, 5, (u, v) => [
      a * (0.517 + 0.392 * u - 0.053 * v),
      0.146 + v * (0.166 + 0.02 * u),
      -2.499 + 0.148 * u + 0.009 * v,
    ]);
    strip(paint, 20, 5, (u, v) => [
      a * (0.959 - u * 0.043),
      0.129 + 0.256 * v,
      -2.19 - 0.177 * u - 0.011 * v,
    ]);
    strip(trim, 28, 6, (u, v) => [
      a * (1.02 * u),
      0.113 + 0.023 * u * u,
      -2.648 + 0.361 * u * u + 0.341 * v,
    ]);
    for (let j = 0; j < 3; j++) {
      const v = 0.169 + j * 0.05;
      line(trim, 0.009, [
        [a * 0.53, v, -2.49],
        [a * 0.755, v + 0.002, -2.43],
        [a * 0.913, v + 0.017, -2.374],
      ]);
    }
    // Recessed blade lights following the front half of each wheel cover.
    function lightPath(u, v) {
      const x = 0.521 + 0.411 * u - 0.021 * v,
        z = -2.248 - 0.242 * (1 - u) - v * 0.109;
      const t = x / seam;
      const f = Math.max(0, Math.min(1, (-z - 2.27) / (0.326 - 0.223 * t * t)));
      const y = (z > -2.27 ? crown(z, t) : nose(t, f)[1]) + 0.037;
      return [a * x, y + u * 0.014, z];
    }
    strip(trim, 28, 7, (u, v) => lightPath(u, v * 0.64));
    for (let j = 0; j < 2; j++) {
      line(
        white,
        j ? 0.0055 : 0.009,
        Array.from({ length: 19 }, (_, i) => {
          const [x, y, z] = lightPath(0.028 + (0.944 * i) / 18, 0.12 + j * 0.31);
          return [x, y + 0.008, z - 0.004];
        }),
      );
    }
    line(white, 0.007, [
      [a * 0.909, 0.445, -2.31],
      [a * 0.946, 0.466, -2.243],
      [a * 0.971, 0.528, -2.127],
    ]);
    line(paint, 0.029, [
      [a * 0.416, 0.29, -2.536],
      [a * 0.486, 0.238, -2.533],
      [a * 0.608, 0.162, -2.51],
      [a * 0.911, 0.151, -2.38],
      [a * 0.965, 0.191, -2.268],
    ]);
    line(trim, 0.022, [
      [0, 0.111, -2.651],
      [a * 0.37, 0.111, -2.601],
      [a * 0.74, 0.109, -2.48],
      [a * 0.992, 0.116, -2.322],
      [a * 1.021, 0.14, -2.139],
    ]);
    line(paint, 0.013, [
      [a * 0.953, 0.129, -2.293],
      [a * 0.972, 0.151, -2.238],
      [a * 1.015, 0.23, -2.089],
    ]);
    for (let i = 1; i <= 8; i++)
      box(trim, a * i * 0.048, 0.203, -2.55 + 0.029 * (i / 8) ** 2, 0.008, 0.132, 0.022);
  }
  batch(lights);
  batch(stock);
  batch(body);
  return {
    car,
    update(s, on) {
      reflect.value = Number(on);
      body.rotation.z = -s.turn * 0.024;
      body.position.y = 0.004 * Math.cos(s.m * 1.9);
      for (const w of wheels) {
        w.rotation.order = 'YXZ';
        w.rotation.x = -s.m / 0.413;
        w.rotation.y = w.position.z < 0 ? -s.turn * 0.17 : 0;
      }
      const t = s.stage / 60;
      const ease = T.MathUtils.smoothstep;
      const lift = ease(t, 0, 0.24),
        split = ease(t, 0.27, 0.68),
        ports = ease(t, 0.45, 0.86);
      stock.position.z = -ports * 0.26;
      lights.position.y = split * 0.108;
      lights.position.z = -0.006 * split;
      for (const [a, wing] of wings) {
        wing.position.set(
          a * (0.54 + split * 0.247),
          1.049 + lift * 0.231 + split * 0.109,
          2.09 + 0.127 * split,
        );
        wing.rotation.x = -0.175 * lift;
        wing.rotation.z = a * 0.151 * split;
        wing.rotation.y = -a * 0.174 * split;
      }
      for (const [a, rail] of rails) {
        rail.position.set(
          a * (0.674 + 0.045 * split),
          0.851 + 0.235 * lift + 0.103 * split,
          2.049 + 0.132 * split,
        );
        rail.rotation.x = 0.27;
      }
      deploy(s);
    },
  };
}
