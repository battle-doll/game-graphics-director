import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { put, mesh, batch, glow, PI } from './car.js';

const smooth = T.MathUtils.smoothstep;
import { stops } from './mechanics.js';
export const capacity = 448;
// All phase values use the fixed input clock. Camera, sound, asphalt and geometry share them.
export function actuate(s, engaged) {
  s.boost = Number(engaged);
  s.stage = T.MathUtils.clamp(s.stage + (engaged ? 1 : -2.6), 0, 195);
  const t = s.stage / 60;
  s.spinRate = smooth(t, 1.02, 3.12);
  s.spin = (s.spin + 0.012 * smooth(t, 0.93, 1.56) + s.spinRate * 0.194) % (PI * 2);
  s.ignition = smooth(t, 1.48, 1.96);
  s.blue = smooth(t, 2.46, 3.08);
  const target = engaged ? smooth(t, 2.17, 3.2) : 0;
  s.pulse += 0.124 * (target - s.pulse);
}
export function shock(t) {
  return (
    stops.reduce((x, k) => x + Math.exp(-Math.abs(t - k) * 25), 0) +
    1.37 * Math.exp(-Math.abs(t - 2.97) * 12)
  );
}
// Two radial turbines telescope out of the original exhaust recesses. Rotor and cowl
// are independent rigid assemblies. Axial blades, locking tabs and bearings rotate.
export function thrusters(parent, paint, trim, alloy, black) {
  const machines = [],
    hot = glow(0xff3105),
    magnesium = glow(0xffc26c),
    rotor = glow(0xffb560);
  const gold = new T.MeshStandardMaterial({ color: 0xae6935, metalness: 0.49, roughness: 0.24 });
  const ring = (g, m, r, w, z, arc = PI * 2) =>
    mesh(g, new T.TorusGeometry(r, w, 7, 60, arc), m, 0, 0, z);
  const disk = (g, m, r, z) => mesh(g, new T.CircleGeometry(r, 48), m, 0, 0, z);
  const part = (g, m, x, y, z, w, h, d) =>
    mesh(g, new RoundedBoxGeometry(w, h, d, 1, 0.007), m, x, y, z);
  const flare = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: { time: { value: 0 }, blue: { value: 0 }, power: { value: 0 } },
    vertexShader: `
      varying vec2 jet;
      uniform float time;
      void main(){
       jet=uv;
       vec3 p=position;
       float wave=.068*sin(22.*uv.x+9.*uv.y+time)+.088*sin(uv.y*37.-time*2.);
       p.xz*=1.+wave;
       p.x+=.047*uv.y*sin(8.*uv.y-time);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform float time,blue,power;varying vec2 jet;
      void main(){
        float s=clamp(jet.y,0.,1.),noise=sin(jet.x*37.7+time+s*21.)*.26+sin(s*57.-time*1.7)*.095;
        float wave=pow(max(0.,sin(s*22.-.6)),5.)*.34;
        float alpha=power*pow(max(.00001,1.-s),1.08)*max(.06,.65+noise+wave);
        vec3 red=mix(vec3(3.3,.104,.003),vec3(2.24,.003,.001),smoothstep(.0,.4,s));
        vec3 cold=mix(vec3(.033,.91,3.7),vec3(.001,.125,3.25),smoothstep(.0,.43,s));
        gl_FragColor=vec4(mix(red,cold,blue),alpha);
      }`,
  });
  const flame = new T.CylinderGeometry(0.014, 0.132, 1, 32, 19, true);
  for (const a of [-1, 1]) {
    const mount = put(parent, new T.Group()),
      shell = put(mount, new T.Group()),
      fan = put(mount, new T.Group());
    const cowl = put(parent, new T.Group()),
      strut = put(parent, new T.Group());
    // Sliding armour over the quarter panel; pistons stay anchored to the shoulder.
    part(cowl, trim, 0, 0, 0, 0.354, 0.132, 0.47);
    part(cowl, paint, 0, 0.043, 0.01, 0.369, 0.079, 0.462);
    for (let j = 0; j < 3; j++) part(cowl, alloy, 0, 0.091, 0.038 + j * 0.058, 0.253, 0.015, 0.031);
    part(cowl, hot, 0, 0.05, 0.248, 0.298, 0.017, 0.014);
    for (const j of [-1, 1]) {
      part(strut, alloy, j * 0.063, 0, 0, 0.028, 0.333, 0.029);
      part(strut, gold, j * 0.063, -0.11, 0, 0.055, 0.124, 0.055);
    }
    mesh(shell, new T.CylinderGeometry(0.244, 0.188, 0.38, 48, 1, true), trim, 0, 0, -0.195).rotation.x =
      PI / 2;
    for (let j = 0; j < 5; j++)
      ring(shell, j % 2 ? gold : alloy, 0.226 - 0.009 * j, 0.011, -0.05 - 0.063 * j);
    disk(shell, black, 0.232, -0.022);
    ring(shell, trim, 0.229, 0.022, -0.004);
    ring(shell, alloy, 0.237, 0.008, 0.009);
    ring(shell, gold, 0.196, 0.01, 0.007);
    ring(shell, hot, 0.18, 0.009, 0.014);
    for (let i = 0; i < 16; i++) {
      const k = (i / 16) * 2 * PI;
      const pad = part(
        shell,
        i % 4 === 1 ? gold : trim,
        0.231 * Math.cos(k),
        0.231 * Math.sin(k),
        0.015,
        0.043,
        0.068,
        0.068,
      );
      pad.rotation.z = k;
      pad.rotateY(0.17);
      const bolt = part(
        shell,
        alloy,
        0.23 * Math.cos(k),
        0.23 * Math.sin(k),
        0.052,
        0.019,
        0.019,
        0.011,
      );
      bolt.rotation.z = k;
    }
    // Asymmetric index sectors make increasing rpm legible even at 60 Hz.
    for (let i = 0; i < 11; i++) {
      const k = (i / 11) * 2 * PI;
      const blade = part(
        fan,
        i % 3 === 0 ? gold : alloy,
        0.109 * Math.cos(k),
        0.109 * Math.sin(k),
        0.006,
        0.129,
        0.039,
        0.024,
      );
      blade.rotation.z = k + a * 0.31;
      blade.rotateX(0.45);
    }
    for (let j = 0; j < 3; j++) {
      const p = ring(fan, j === 0 ? rotor : hot, 0.205, 0.011, 0.035, j === 0 ? 1.14 : 0.48);
      p.rotation.z = (j * PI * 2) / 3;
    }
    ring(fan, alloy, 0.153, 0.009, 0.041);
    ring(fan, magnesium, 0.105, 0.009, 0.038);
    disk(fan, hot, 0.095, 0.046);
    disk(fan, magnesium, 0.058, 0.048);
    ring(fan, trim, 0.06, 0.005, 0.052);
    for (const part of [shell, fan, cowl, strut]) batch(part);
    const jet = mesh(mount, flame, flare);
    jet.rotation.x = PI / 2;
    machines.push({ a, mount, cowl, strut, fan, jet });
  }
  const red = new T.Color(0xff0b01),
    blue = new T.Color(0x0681ff);
  return (s) => {
    const t = s.stage / 60,
      open = smooth(t, 0.28, 0.67),
      reveal = smooth(t, 0.71, 1.14),
      forward = smooth(t, 1.21, 1.54);
    const temp = s.ignition;
    hot.color
      .copy(red)
      .lerp(blue, s.blue)
      .multiplyScalar(0.37 + temp * 2.1);
    magnesium.color
      .setHex(0xff3303)
      .lerp(new T.Color(0x19acff), s.blue)
      .multiplyScalar(0.4 + temp * 2.47);
    rotor.color.setHex(0xffedcf).multiplyScalar(1.72 + 0.98 * temp);
    flare.uniforms.time.value = s.tick * 0.334;
    flare.uniforms.blue.value = s.blue;
    flare.uniforms.power.value = temp;
    for (const { a, mount, cowl, strut, fan, jet } of machines) {
      cowl.position.set(a * (0.82 + open * 0.29), 0.79 + open * 0.24, 2.05 + open * 0.18);
      cowl.rotation.z = a * open * 0.92;
      cowl.rotation.y = -a * open * 0.29;
      strut.position.set(a * (0.85 + 0.144 * open), 0.65 + 0.19 * open, 2.113 + 0.13 * open);
      strut.rotation.z = -a * open * 0.89;
      mount.position.set(
        a * (0.707 + 0.089 * forward),
        0.401 + 0.078 * forward,
        2.056 + 0.422 * reveal + 0.28 * forward,
      );
      mount.rotation.y = a * 0.06 * forward;
      fan.rotation.z = a * s.spin;
      jet.visible = temp > 0.001;
      const length =
        temp *
        (0.73 + 0.41 * temp + 0.94 * s.pulse) *
        (0.95 + 0.117 * Math.cos(s.tick * 0.86 + a) + 0.044 * Math.cos(s.tick * 2.6));
      jet.scale.set(0.74 + 0.105 * temp, length, 0.74 + 0.105 * temp);
      jet.position.z = 0.055 + length / 2;
    }
  };
}
