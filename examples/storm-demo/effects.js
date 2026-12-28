import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { put, canvas } from './car.js';
import { rng } from '../common.js';

export function lens(renderer, scene, camera, recording) {
  const composer = new EffectComposer(renderer);
  if (recording) composer.renderTarget1.samples = composer.renderTarget2.samples = 4;
  const bloom = new UnrealBloomPass(new T.Vector2(512, 288), 0.235, 0.285, 0.795);
  const lens = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, velocity: { value: 0 }, time: { value: 0 } },
    vertexShader:
      'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
    varying vec2 v; uniform sampler2D tDiffuse;uniform float velocity,time;
    void main(){
     vec2 q=v-.5,focus=v-vec2(.5,.53);
     float edge=smoothstep(.19,.57,length(q*vec2(1.29,.84)));
     vec2 d=focus*velocity*edge;
     vec3 c=texture2D(tDiffuse,v).rgb;
     if(edge*velocity>.0002){
       // Stratified shutter taps soften high-contrast gantries without history trails.
       float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
       float total=1.;
       for(int i=0;i<28;i++){
        float a=(float(i)+jitter)/28.;
        float w=1.-.76*a;
        c+=texture2D(tDiffuse,v-d*a).rgb*w;
        total+=w;
       }
       c/=total;
     }
     c=max(vec3(.0004),c-vec3(.004,.006,.008)); c*=1.-.72*dot(q,q);
     c*=vec3(1.06,1.035,1.08);
     float grain=fract(sin(dot(v+fract(time*.014),vec2(12.9898,78.233)))*43758.5453)-.5;
     gl_FragColor=vec4(c+grain*.0037,1.);
    }`,
  });
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(bloom);
  composer.addPass(lens);
  composer.addPass(new OutputPass());
  let last = '';
  return (s, q, e, pv) => {
    const scale = q.scale * (pv ? 1 : Math.min(1, 1600 / innerWidth)),
      w = Math.round(innerWidth * scale),
      h = Math.round(innerHeight * scale);
    if (last !== w + ':' + h) {
      last = w + ':' + h;
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloom.setSize(w * 0.68, h * 0.68);
    }
    bloom.enabled = e.has('glow');
    lens.uniforms.velocity.value = e.has('glow') ? (s.speed / 74) ** 2 * 0.047 + s.pulse * 0.072 : 0;
    lens.uniforms.time.value = s.tick / 60;
    composer.render(1 / 60);
  };
}
export function weather(scene) {
  const group = put(scene, new T.Group()),
    rnd = rng(498),
    line = new T.BufferGeometry();
  const rain = put(
    group,
    new T.LineSegments(
      line,
      new T.LineBasicMaterial({
        color: 0xabdaff,
        transparent: true,
        opacity: 0.112,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
  );
  const seeds = Array.from({ length: 4800 }, () => [rnd(), rnd(), rnd(), rnd()]);
  const pts = new T.BufferAttribute(new Float32Array(seeds.length * 6), 3);
  line.setAttribute('position', pts);
  rain.frustumCulled = false;
  const mist = canvas(96, 96, (c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 47);
    g.addColorStop(0, '#ddeaffcc');
    g.addColorStop(0.48, '#bad8f966');
    g.addColorStop(1, '#7691aa00');
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
  });
  const sprays = Array.from({ length: 72 }, (_, i) => {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: mist,
        opacity: 0.082,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    put(group, sp);
    return { sp, r: rnd(), k: rnd(), u: rnd(), side: i % 2 ? 1 : -1 };
  });
  return {
    group,
    update(car, s, q, e) {
      group.visible = e.has('rain');
      if (!group.visible) return;
      group.position.copy(car.position);
      group.rotation.y = car.rotation.y;
      const count = Math.floor(3000 * q.particles);
      line.setDrawRange(0, count * 2);
      for (let i = 0; i < count; i++) {
        const [a, b, c, o] = seeds[i],
          x = ((a * 30 + s.tick * 0.051) % 30) - 15,
          y = 13 - ((b * 13 + s.tick * (0.29 + o * 0.09)) % 13),
          z = ((c * 48 + s.m) % 48) - 37;
        const f = 0.004 + o * 0.006;
        pts.setXYZ(2 * i, x, y, z);
        pts.setXYZ(2 * i + 1, x + f * 4, y - f * 25, z + s.speed * f);
      }
      pts.needsUpdate = true;
      for (const { sp, r, k, u, side } of sprays) {
        const life = (r + s.tick * 0.029) % 1,
          w = 0.14 + life * (1.35 + k);
        sp.position.set(
          side * (0.925 + life * (0.46 + u)),
          0.09 + life * (0.15 + k * 0.63),
          1.56 + life * (3.2 + u * 1.2),
        );
        sp.scale.set(w, w * 0.61, 1);
        sp.material.opacity = Math.min(1, s.speed / 45) * 0.143 * (1 - life);
        sp.material.color.setHex(life < 0.37 ? 0xff544e : 0xb3cbde);
      }
    },
  };
}
