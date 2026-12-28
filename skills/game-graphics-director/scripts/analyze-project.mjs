import diagnosis from '../references/art-direction/diagnosis.json' with { type: 'json' };
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const signals = {
  'React Three Fiber': ['@react-three/fiber', /@react-three\/fiber/, 'React reconciler → Three'],
  'Three.js': [
    'three',
    /from\s*['"]three['"]|\bTHREE\.|three(?:\.module)?(?:\.min)?\.js/i,
    'Three scene graph',
  ],
  Phaser: ['phaser', /Phaser\.(?:Game|Scene|AUTO|WEBGL)|from ['"]phaser['"]/, 'Phaser display list'],
  WebGL2: ['', /getContext\(\s*['"]webgl2|#version 300 es/, 'GLSL ES 3 / WebGL2'],
  Canvas: ['', /getContext\(\s*['"]2d['"]/, 'Canvas 2D immediate'],
  'Babylon.js': ['@babylonjs/core', /BABYLON\.|@babylonjs|babylonjs/, 'Babylon scene'],
  PlayCanvas: ['playcanvas', /pc\.Application|playcanvas/i, 'PlayCanvas layers'],
  WebGPU: ['', /navigator\.gpu|WebGPURenderer|createRenderPipeline/, 'WebGPU candidate'],
  Godot: ['', /project\.godot|extends Node[23]D/, 'Godot viewport'],
  Unity: ['', /UnityEngine|ProjectVersion\.txt|com\.unity\.render-pipelines/, 'Unity'],
  'Unreal Engine': ['', /\.uproject\b|EngineAssociation/, 'Unreal'],
  PixiJS: ['pixi.js', /pixi\.js|PIXI\.Application/, 'Pixi scene'],
  Bevy: ['bevy', /\bbevy(?:::|\s*=)/, 'Bevy render graph'],
};
const patterns = {
  camera:
    /PerspectiveCamera|OrthographicCamera|Camera[23]D|startFollow|lookAt|cameras\.main|setScroll|Cinemachine/gi,
  lighting: /\w*Light\b|shadowMap|Light2D|setAmbientColor|DirectionalLight3D/gi,
  materials: /\w*Material\b|roughnessMap|metalness|normalMap|fillStyle|setTint/gi,
  shaders: /ShaderMaterial|#version 300 es|gl_FragColor|fragmentShader|createShader|\.wgsl|\.glsl/gi,
  post: /EffectComposer|\w+Pass\b|postProcessing|toneMapping|PostFX/gi,
  animation: /AnimationMixer|requestAnimationFrame|useFrame|anims\.play|tween|animate|update\(/gi,
  vfx: /particles?|PointsMaterial|emitter|blendModes\.add|trail|shake\(/gi,
  modelComplexity: /InstancedMesh|\w+Geometry\b|\.glb\b|\.gltf\b|skinnedMesh/gi,
  platform: /android|iOS\b|mobile|touchstart|desktop|pointerdown|matchMedia/gi,
  genre:
    /\b(racing|fps|tps|rpg|action|strategy|simulation|puzzle|casual|platformer|survival|horror|open world)\b/gi,
  artStyle: /pixel[ -]?art|toon|anime|cel shading|low poly|stylized/gi,
};
const skip = new Set([
  'node_modules',
  'dist',
  'out',
  'build',
  'vendor',
  'Library',
  'Temp',
  'target',
  'coverage',
  '__pycache__',
  'bin',
  'obj',
  'reports',
]);
const fields = [
  'genre',
  'artStyle',
  'camera',
  'dimension',
  'lighting',
  'materials',
  'platform',
  'assetLicense',
  'quality',
  'issues',
  'targetFPS',
];
const knownPipelines =
  /WebGLRenderer|WebGPURenderer|Phaser\.(?:WEBGL|CANVAS|AUTO)|getContext\(\s*['"](?:webgl2?|2d)|UniversalRenderPipeline|HighDefinitionRenderPipeline|render-pipelines\.(?:universal|high-definition)|forward_plus|gl_compatibility|ForwardShading|DeferredRendering|mobile\b/gi;
const unique = (s, re) => [...new Set(s.match(re))].slice(0, 15);
const parse = (s) => {
  try {
    return JSON.parse(s);
  } catch {
    return {};
  }
};
export const digest = (data) => createHash('sha256').update(data).digest('hex');
export function analyze(root) {
  const base = fs.realpathSync(root),
    deps = {},
    locked = {},
    lines = [],
    textures = [],
    models = [],
    licenses = [],
    evidence = [],
    hash = createHash('sha256');
  let bytes = 0,
    count = 0,
    incomplete = false,
    declared = {};
  function walk(folder) {
    for (const f of fs
      .readdirSync(folder, { withFileTypes: true })
      .sort((a, b) => a.name.localeCompare(b.name, 'en'))) {
      if (
        f.isSymbolicLink() ||
        f.name.startsWith('.') ||
        skip.has(f.name) ||
        f.name === 'ggd.preset.json'
      )
        continue;
      if (++count > 4000 || bytes > 24000000) {
        incomplete = true;
        break;
      }
      const file = path.join(folder, f.name),
        rel = path.relative(base, file).split(path.sep).join('/');
      if (f.isDirectory()) {
        walk(file);
        continue;
      }
      if (!f.isFile()) continue;
      if (/^(license|copying|credits|notice|attribution)(\.|$)/i.test(f.name)) licenses.push(rel);
      if (
        !/\.(?:[cm]?[jt]sx?|html?|css|glsl|wgsl|vert|frag|gd|godot|cs|cpp|h|rs|toml|uproject|json|gltf|ini|png|jpe?g|webp|glb|shader|asset)$|ProjectVersion\.txt$/i.test(
          rel,
        )
      )
        continue;
      const size = fs.statSync(file).size;
      hash.update(JSON.stringify([rel, size]));
      if (size > 3000000 || /\.min\.js$/.test(rel)) {
        incomplete = true;
        continue;
      }
      const buf = fs.readFileSync(file);
      bytes += buf.length;
      hash.update(buf);
      if (/\.(png|jpe?g|webp)$/i.test(rel)) {
        const png = buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47;
        textures.push({
          file: rel,
          bytes: size,
          resolution: png ? [buf.readUInt32BE(16), buf.readUInt32BE(20)] : null,
        });
        continue;
      }
      const s = buf.toString('utf8');
      if (/\.(glb|gltf)$/i.test(rel)) {
        const m = rel.endsWith('.glb') && size >= 20 ? parse(safeChunk(buf)) : parse(s);
        const prim = m?.meshes?.flatMap?.((a) => a.primitives) ?? [];
        const counts = prim.map((p) =>
          (p.mode ?? 4) === 4 ? m.accessors?.[p.indices ?? p.attributes?.POSITION]?.count : null,
        );
        models.push({
          file: rel,
          bytes: size,
          triangles:
            counts.length && counts.every(Number.isFinite)
              ? counts.reduce((a, b) => a + b, 0) / 3
              : null,
        });
        continue;
      }
      if (rel === 'graphics.json') {
        const data = parse(s);
        declared = Object.fromEntries(fields.filter((k) => data?.[k] != null).map((k) => [k, data[k]]));
        continue;
      }
      if (f.name === 'package-lock.json') {
        for (const [k, v] of Object.entries(parse(s)?.packages ?? {}))
          if (k.startsWith('node_modules/')) locked[k.slice(13)] = v.version;
        continue;
      }
      if (f.name === 'package.json') {
        const pkg = parse(s);
        Object.assign(deps, pkg?.devDependencies, pkg?.dependencies);
        continue;
      }
      const line = rel + '\n' + s;
      lines.push(line);
      for (const [name, [, re]] of Object.entries(signals))
        if (re.test(line) && evidence.filter((e) => e.engine === name).length < 3)
          evidence.push({ engine: name, file: rel });
    }
  }
  function safeChunk(b) {
    return b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8');
  }
  walk(base);
  const text = lines.join('\n'),
    engines = [];
  for (const [name, [pkg, , pipeline]] of Object.entries(signals)) {
    const files = evidence.filter((e) => e.engine === name).map((e) => e.file);
    if (!files.length && !deps[pkg]) continue;
    const special = {
      Unity: /m_EditorVersion:\s*([\w.]+)/,
      'Unreal Engine': /EngineAssociation"\s*:\s*"([^"]+)/,
      Godot: /config\/features\s*=\s*PackedStringArray\("([\d.]+)/,
      Bevy: /bevy\s*=\s*(?:\{\s*version\s*=\s*)?"([^"]+)/,
    };
    const version =
      (name === 'WebGL2' ? '2.0' : null) ??
      locked[pkg] ??
      deps[pkg] ??
      (special[name]
        ? text.match(special[name])?.[1]
        : text.match(new RegExp((pkg || 'no-package') + '@([0-9.]+)'))?.[1]) ??
      null;
    engines.push({
      name,
      version,
      source: locked[pkg] ? 'lock' : deps[pkg] ? 'manifest range' : version ? 'file hint' : 'unknown',
      pipeline,
      files,
    });
  }
  const hints = Object.fromEntries(Object.entries(patterns).map(([k, re]) => [k, unique(text, re)]));
  const primary =
    engines.find((e) => e.files.length && !['Canvas', 'WebGL2'].includes(e.name)) ??
    engines.find((e) => e.files.length) ??
    engines[0];
  const dimension =
    declared.dimension ??
    (/PerspectiveCamera|Camera3D|MeshStandardMaterial/.test(text)
      ? '3D candidate'
      : /Phaser\.Scene|getContext\(['"]2d/.test(text)
        ? '2D candidate'
        : 'unknown');
  const issues = (Array.isArray(declared.issues) ? declared.issues : [])
    .filter((k) => Object.hasOwn(diagnosis, k))
    .map((issue) => ({
      issue,
      owner: diagnosis[issue][0],
      test: diagnosis[issue][1],
      source: 'declared; verify visually',
    }));
  return {
    issues,
    fingerprint: hash.digest('hex'),
    incomplete,
    filesVisited: count,
    engines,
    primary: primary?.name ?? null,
    apiHints: unique(text, knownPipelines),
    dimension,
    hints,
    declared,
    textures: textures.slice(0, 80),
    models: models.slice(0, 80),
    licenseFiles: licenses.slice(0, 40),
    assetReview: declared.assetLicense ?? 'Unknown: verify provenance and source quality manually',
    bottleneck: null,
    risks: [
      ...(textures.some((t) => t.resolution?.some((x) => x >= 4096))
        ? ['Inspect texture residency']
        : []),
      ...(/new \w+Material\(/.test(text) && !text.includes('.dispose(')
        ? ['Check material lifetime']
        : []),
    ],
  };
}
