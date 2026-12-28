import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { PI, put, V } from './car.js';
export const route = (t) => 16 * Math.sin(0.018 * t) + 6 * Math.sin(0.038 * t - 0.23);
export const grade = (t) => 0.288 * Math.cos(0.018 * t) + 0.228 * Math.cos(0.038 * t - 0.23);
export const heading = (t) => -Math.atan(grade(t));
export async function surfaces() {
  const loader = new T.TextureLoader(),
    maps = {};
  await Promise.all(
    [
      'facade.png',
      ...['asphalt_02', 'concrete_wall_007'].flatMap((x) =>
        ['diff', 'rough', 'nor_gl'].map((k) => x + '_' + k + '_1k.jpg'),
      ),
    ].map(async (name) => {
      const t = await loader.loadAsync(window.STORM_ASSETS?.[name] || name);
      if (/diff|facade/.test(name)) t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 8;
      maps[
        name
          .replace('_1k.jpg', '')
          .replace('concrete_wall_007_', 'c')
          .replace('asphalt_02_', '')
          .replace('.png', '')
      ] = t;
    }),
  );
  return maps;
}
export function pavement(scene, maps) {
  const src = Reflector.ReflectorShader;
  const shader = {
    name: 'WetAsphalt',
    uniforms: {
      ...src.uniforms,
      ...Object.fromEntries(
        'stone bumps rough pos timer boost heat wet yaw contact flash'
          .split(' ')
          .map((k) => [k, { value: null }]),
      ),
    },
    vertexShader:
      'varying vec3 world;\n' +
      src.vertexShader.replace('vUv =', 'world=(modelMatrix*vec4(position,1.)).xyz;vUv ='),
    fragmentShader: `
   varying vec4 vUv; varying vec3 world;
   uniform float timer,boost,heat,wet,yaw,contact,flash;
   uniform vec3 pos;
   uniform sampler2D tDiffuse,stone,rough,bumps;
   float stripe(float d,float w){float a=fwidth(d)*.62+.003;return 1.-smoothstep(w-a,w+a,abs(d));}
   void main(){
    vec2 p=world.xz*.176;
    float t=-world.z, lane=abs(world.x-16.*sin(.018*t)-6.*sin(.038*t-.23));
    float d=distance(cameraPosition,world);
    vec3 eye=normalize(cameraPosition-world);
    vec2 local=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*(world-pos).xz;
    float noise=texture2D(rough,p*.217).r;
    float fine=texture2D(rough,p).r;
    vec3 col=texture2D(stone,p).rgb*vec3(.26,.36,.49)+vec3(.006,.012,.023);
    float mark=stripe(lane-2.65,.076)*step(fract(t/8.),.47)+stripe(lane-7.68,.099);
    float edge=stripe(lane-7.95,.048)+step(8.,lane)*stripe(fract(t*.85+lane*.44)-.5,.11);
    col+=(mark*vec3(.32,.38,.42)+edge*vec3(.48,.21,.026))*(.44+fine*.62);
    col*=.75+.15*cos(.39*t)+flash;
    if(wet>.5){
     vec2 N=(texture2D(bumps,p).xy-.5)*2.;
     float patchiness=clamp((noise-.47)*3.5,.05,1.);
     vec2 wave=(texture2D(bumps,p*.15+timer*.007).xy-.5)*2.;
     vec2 uv=vUv.xy/vUv.w;
     uv+=((.24+fine)*N+wave*1.3)*vec2(.018,.079)*(.47+patchiness);
     vec2 tap=vec2(.001,.004+.014*patchiness);
     vec3 refl=texture2D(tDiffuse,uv).rgb*4.;
     for(int i=1;i<=3;i++){
       vec2 offset=tap*float(i);
       refl+=(texture2D(tDiffuse,uv+offset).rgb+texture2D(tDiffuse,uv-offset).rgb)*(4.-float(i));
     }
     float fresnel=pow(1.-max(eye.y,0.),3.);
     col=col*.67+(refl/16.)*(.34+.55*fresnel)*clamp(1.24-fine*.72,.38,1.);
     col+=vec3(.27,.54,.98)*.042*pow(max(0.,1.-abs(N.x)*4.),5.);
     float x=abs(local.x);
     float rear=exp(-pow((x-.71)*2.9,2.)-abs(local.y-2.44)*1.32);
     float head=exp(-pow((x-.93)/max(1.,-local.y*.28),2.)-abs(local.y+5.)*.31)*smoothstep(1.,3.,-local.y);
     col+=(vec3(.71,.011,.01)*rear+mix(vec3(1.,.009,.001),vec3(.001,.19,1.),boost)*heat*rear*2.58+vec3(.21,.37,.55)*head)*(.54+fine*.7);
    }
    float ao=exp(-pow(abs(local.x)*.835,4.)-pow(abs(local.y)*.392,6.));
    col*=1.-ao*contact*.92;
    col=mix(col,vec3(.014,.033,.069),smoothstep(55.,154.,d));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  };
  const road = put(
    scene,
    new Reflector(new T.PlaneGeometry(145, 1270), {
      textureWidth: 1120,
      textureHeight: 630,
      multisample: 0,
      clipBias: 0.0006,
      shader,
    }),
    0,
    0,
    -482,
  );
  road.rotation.x = -PI / 2;
  const u = road.material.uniforms;
  for (const [key, value] of Object.entries({
    stone: maps.diff,
    bumps: maps.nor_gl,
    rough: maps.rough,
    pos: V(),
  }))
    u[key].value = value;
  const draw = road.onBeforeRender;
  road.onBeforeRender = function (...args) {
    if (u.wet.value) draw.apply(this, args);
  };
  return {
    road,
    update(s, car, e, flash) {
      u.pos.value.copy(car.position);
      u.timer.value = s.tick / 60;
      u.boost.value = s.blue;
      u.heat.value = s.ignition;
      u.flash.value = flash;
      u.contact.value = Number(e.has('contact'));
      u.wet.value = Number(e.has('road'));
      u.yaw.value = car.rotation.y;
    },
  };
}
