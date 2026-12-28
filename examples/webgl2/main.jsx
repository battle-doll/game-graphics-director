import { fixture } from '../fixture.js';
import { webglUniform } from '../../skills/game-graphics-director/scripts/adapters.mjs';
const c = document.createElement('canvas');
document.querySelector('main').append(c);
c.width = 960;
c.height = 540;
const gl = c.getContext('webgl2'),
  p = gl.createProgram();
function shader(type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, '#version 300 es\n' + src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p, sh);
}
shader(
  gl.VERTEX_SHADER,
  'void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}',
);
shader(
  gl.FRAGMENT_SHADER,
  'precision highp float;out vec4 frag;uniform float t,rim;void main(){vec2 p=(gl_FragCoord.xy-vec2(480.+80.*sin(t),270.))/270.;float d=length(p);vec3 c=vec3(.05,.1,.19);if(d<.67)c=vec3(.11,.5,.58)+rim*vec3(.41,.45,.47)*pow(d/.67,5.);frag=vec4(c,1.);}',
);
gl.linkProgram(p);
if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
const time = webglUniform(gl, p, 't'),
  rim = webglUniform(gl, p, 'rim');
fixture({
  engine: 'WebGL2',
  gl,
  title: 'ORBIT / LAB',
  effects: ['rim'],
  draw(s, e) {
    time(s.x);
    rim(+e.has('rim'));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  },
});
