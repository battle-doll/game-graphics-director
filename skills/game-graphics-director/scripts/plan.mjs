import genres from '../references/art-direction/genres.json' with { type: 'json' };
import { profiles, targets } from './quality.mjs';
export const modes = [
  'audit',
  'enhance',
  'optimize',
  'cinematic',
  'mobile',
  'stylize',
  'benchmark',
  'auto',
];
export function route(prompt) {
  if (/\$game-graphics-director\b/i.test(prompt)) return 'explicit';
  const task =
    /graphics?|game visuals?|render(?:ing)? (?:performance|budget)|shaders?|draw calls?|그래픽|렌더링|시각 효과|애니메이션풍|프레임|모바일.*부드럽/i;
  const exclude =
    /graphics? card|graphic design|vector graphic|chart|spreadsheet|printer|문서|로고|그래픽\s*카드|엑셀|포스터|웹사이트|server.?side|server fps/i;
  const verb =
    /improve|audit|polish|optimi[sz]e|benchmark|review|assess|개선|최적화|분석|평가|높여|줄여|부드럽/i;
  return task.test(prompt) && !exclude.test(prompt) && verb.test(prompt) ? 'implicit' : 'none';
}
// Benefit, CPU, GPU, memory, implementation, regression, readability. Ordinal, not timings.
export const catalog = {
  reflections: ['Dynamic vehicle reflection probe', 5, 2, 3, 2, 3, 1, 2],
  road: ['Wet asphalt planar reflection', 5, 1, 3, 2, 2, 1, 2],
  rain: ['Wind-driven rain and tire spray', 4, 1, 2, 1, 1, 1, 1],
  glow: ['HDR bloom and lens response', 4, 0, 2, 2, 1, 1, 1],
  light: ['Key and hemisphere lighting', 5, 0, 1, 0, 1, 1, 2],
  shadow: ['Soft Shadows', 4, 1, 3, 2, 2, 2, 1],
  contact: ['Contact shadow proxy', 4, 0, 1, 0, 1, 1, 2],
  ice: ['Roughness Mapping', 4, 0, 1, 1, 1, 1, 2],
  depth: ['Distance fog', 4, 0, 1, 0, 1, 1, 2],
  snow: ['Weather Effects', 3, 1, 2, 1, 1, 2, 0],
  layers: ['Layer Composition', 5, 0, 1, 1, 1, 1, 2],
  aura: ['Dynamic 2D Lighting', 4, 0, 2, 1, 1, 1, 1],
  sparks: ['Impact Effects', 4, 1, 1, 0, 1, 1, 1],
  rim: ['Rim lighting / silhouette halo', 4, 0, 1, 0, 1, 1, 2],
  toon: ['Toon Shading', 4, 0, 1, 0, 1, 2, 1],
  contrast: ['Color Grading', 4, 0, 1, 0, 1, 1, 2],
  blur: ['Motion Blur', 2, 1, 3, 2, 3, 3, -2],
  pbr: ['Physically Based Rendering', 4, 0, 2, 2, 2, 2, 1],
  batch: ['GPU Instancing', 1, 0, 0, 1, 2, 1, 0],
  pool: ['Object Pooling', 1, 0, 0, 1, 2, 1, 0],
};
export function plan(project, o = {}, available = [], baseline = null) {
  const mode = o.mode || 'audit',
    d = project.declared;
  if (!modes.includes(mode)) throw Error('Unknown mode');
  const mobile =
    mode === 'mobile' || o.platform?.startsWith('mobile') || (!o.platform && /mobile/i.test(d.platform));
  const target = Number(
    o.target ?? d.targetFPS ?? targets[o.platform ?? (mobile ? 'mobile-balanced' : 'desktop-balanced')],
  );
  if (!Number.isFinite(target) || target <= 0) throw Error('Invalid target or platform');
  const strategy =
    mode === 'auto'
      ? mobile
        ? 'mobile'
        : baseline?.fps < target * 0.97
          ? 'optimize'
          : 'enhance'
      : mode;
  const style = o.style || d.artStyle || project.hints.artStyle.join(' ');
  if (mode === 'stylize' && !o.style) throw Error('stylize requires --style matching an exposed style');
  const genre = d.genre || project.hints.genre.join(' '),
    pixel = /pixel|픽셀/i.test(style),
    anime = /anime|toon|애니/i.test(style);
  const thrift = mobile || strategy === 'optimize';
  const profile = o.profile || (strategy === 'cinematic' ? 'Ultra' : thrift ? 'Medium' : 'High');
  if (!Object.hasOwn(profiles, profile)) throw Error('Unknown profile');
  const selected = [],
    rejected = [];
  for (const [
    id,
    [technique, benefit, cpu, gpu, memory, difficulty, risk, readability],
  ] of Object.entries(catalog)) {
    const fit =
      (anime && ['toon', 'rim', 'light'].includes(id)) ||
      (/racing/i.test(genre) && ['ice', 'depth', 'contact'].includes(id)) ||
      (/action/i.test(genre) && ['aura', 'sparks'].includes(id))
        ? 3
        : 0;
    const score =
      benefit * 3 +
      readability * 2 +
      fit -
      (cpu + gpu + memory) * (thrift ? 3 : 1) -
      difficulty -
      risk +
      (thrift && ['batch', 'pool'].includes(id) ? 10 : 0);
    const why =
      pixel && ['blur', 'pbr', 'toon', 'depth'].includes(id)
        ? 'preserve pixel grid and authored colors'
        : id === 'blur' && /fps|racing|puzzle|strategy/i.test(genre)
          ? 'keep targets legible'
          : id === 'toon' && !anime
            ? 'not an anime request'
            : !available.includes(id)
              ? 'no verified scene binding'
              : thrift && gpu >= 2
                ? 'avoid fill or shadow passes'
                : score <= 0
                  ? 'risk/cost exceeds benefit'
                  : null;
    (why ? rejected : selected).push({
      id,
      technique,
      score,
      benefit,
      cpu,
      gpu,
      memory,
      difficulty,
      risk,
      readability,
      fit,
      reason:
        why ||
        [
          fit ? 'genre/style match' : baseline ? 'exposed by scene' : 'static recommendation',
          readability > 0 ? 'separation' : 'detail',
          thrift ? 'cost constrained' : 'within trial budget',
        ].join('; '),
    });
  }
  selected.sort((a, b) => b.score - a.score);
  const guidance = Object.entries(genres)
    .filter(([k]) => (genre + ' ' + style).toLowerCase().includes(k.toLowerCase()))
    .map(([, v]) => v);
  const trials = [],
    max = Number(o.iterations ?? 5);
  if (!Number.isInteger(max) || max < 1 || max > 50) throw Error('Iterations must be 1..50');
  const add = (profile, items) => {
    const effects = items.map((x) => x.id);
    const trial = { profile, effects, style, enhanced: true };
    if (
      items.length &&
      trials.length < max &&
      !trials.some((x) => JSON.stringify(x) === JSON.stringify(trial))
    )
      trials.push(trial);
  };
  if (mode !== 'audit') {
    add(profile, selected);
    const light = selected.filter((x) => x.gpu < 3);
    add(profile, light);
    add(
      profile,
      light.filter((x) => x.gpu < 2),
    );
    for (const p of ['High', 'Medium', 'Low'].slice(
      Math.max(0, ['Ultra', 'High', 'Medium', 'Low'].indexOf(profile)),
    ))
      add(
        p,
        light.filter((x) => x.gpu < 2),
      );
    for (let i = light.length - 1; i > 0 && trials.length < max; i--) add('Low', light.slice(0, i));
  }
  return {
    mode,
    guidance,
    strategy,
    profile,
    style,
    genre,
    target,
    mobile,
    selected,
    rejected,
    max,
    trials: mode === 'benchmark' ? trials.slice(0, 1) : trials,
  };
}
