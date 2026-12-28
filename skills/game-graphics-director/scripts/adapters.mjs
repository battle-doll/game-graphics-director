import { Adaptive, profiles } from './quality.mjs';
// A project owns the simulation. Neither the CLI nor these adapters inject a second loop into a live game.
export function createBridge(game) {
  const { effects, reset, simulate, replay, draw, metrics, view } = game;
  let state, config, active;
  const adaptive = new Adaptive(game.target || 60);
  function configure(next) {
    if (!Object.hasOwn(profiles, next.profile) || !next.effects.every((x) => effects.includes(x)))
      throw Error('Unsupported preset');
    config = { ...next, effects: [...new Set(next.effects)] };
    adaptive.reset();
    active = next.profile === 'Adaptive' ? 'High' : next.profile;
  }
  const render = () => draw(state, new Set(config.effects), profiles[active], config.style);
  const advance = (input) => simulate(state, input);
  function seek(tick) {
    state = reset(game.seed);
    for (let i = 0; i < tick; i++) advance(replay(i));
    render();
    return snapshot();
  }
  function snapshot() {
    return structuredClone({
      state,
      view: view(),
      seed: game.seed,
      clock: game.clock,
      replay: game.replayId,
    });
  }
  return {
    effects,
    engine: game.engine,
    shotTicks: game.shotTicks,
    styles: game.styles || [],
    gl: game.gl,
    configure,
    seek,
    snapshot,
    metrics,
    render,
    current: () => structuredClone(config),
    frame(ms) {
      if (config.profile === 'Adaptive' && ms > 0) active = adaptive.push(ms);
      advance(replay(state.tick));
      render();
    },
    live(input, ms, steps = 1) {
      if (config.profile === 'Adaptive') active = adaptive.push(ms);
      for (let i = 0; i < steps; i++) advance(input);
      render();
    },
  };
}
export function threeStats(renderer) {
  const { memory } = renderer.info;
  return {
    textures: memory.textures,
    geometries: memory.geometries,
    programs: renderer.info.programs?.length,
  };
}
export function phaserStats(game) {
  const sources = game.textures.getTextureKeys().flatMap((k) => game.textures.get(k).source);
  return {
    textures: sources.length,
    rgbaEstimate: sources.reduce((s, t) => s + 4 * t.width * t.height, 0),
  };
}
export function canvasSampling(ctx, pixelArt) {
  ctx.imageSmoothingEnabled = !pixelArt;
  if (!pixelArt) ctx.imageSmoothingQuality = 'high';
}
export function webglUniform(gl, program, name) {
  const location = gl.getUniformLocation(program, name);
  if (location === null) throw Error('No uniform ' + name);
  return (value) => {
    gl.useProgram(program);
    gl.uniform1f(location, value);
  };
}
