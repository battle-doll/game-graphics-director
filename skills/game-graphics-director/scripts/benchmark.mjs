export const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
export const round = (x) => (Number.isFinite(x) ? Math.round(x * 1000) / 1000 : null);
export function distribution(intervals) {
  if (!intervals.length || intervals.some((x) => !Number.isFinite(x) || x <= 0))
    throw Error('Invalid RAF samples');
  const a = [...intervals].sort((x, y) => x - y),
    p = (q) => round(a[Math.ceil(q * a.length) - 1]);
  return {
    frames: a.length,
    fps: round(1000 / mean(a)),
    low1: round(1000 / mean(a.slice(-Math.ceil(a.length * 0.01)))),
    p50: p(0.5),
    p95: p(0.95),
    p99: p(0.99),
  };
}
export function regression(b, a, target, tolerance = 0.08) {
  const problems = [];
  if (a.fps < b.fps * (1 - tolerance)) problems.push('average FPS dropped');
  if (a.p95 > b.p95 * (1 + tolerance) + 0.5) problems.push('P95 regression');
  if (a.low1 < b.low1 * 0.75 && a.p99 > b.p99 * 1.25) problems.push('tail stutter');
  if (a.fps < target * 0.98) problems.push('below target (2% scheduling allowance)');
  if (a.gpuMs != null && a.gpuMs > 1000 / target) problems.push('GPU exceeds frame budget');
  return problems;
}
export function diagnose(m) {
  if (!m) return null;
  if (m.gpuMs != null && m.gpuMs > m.p50 * 0.8)
    return 'GPU-bound candidate: isolate fill, geometry and shadows';
  if (m.cpuMs != null && m.cpuMs > m.p50 * 0.8)
    return 'CPU submission candidate: profile scripts and batches';
  return 'Unresolved; inspect a trace before attributing pacing or compile spikes';
}
// Serialized to the browser. RAF cadence, CPU submission, asynchronous GL timer and draw counts are distinct.
export async function sample({ frames, warmup }) {
  const g = window.__GGD,
    gl = g?.gl,
    ext = gl?.createQuery && gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const raf = () => new Promise(requestAnimationFrame);
  const cpu = [],
    gpu = [],
    dt = [],
    calls = [],
    triangles = [],
    pending = [];
  let draws = 0,
    tris = 0,
    disjoint = false;
  const restore = [];
  if (gl) {
    for (const key of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const fn = gl[key];
      if (!fn) continue;
      gl[key] = function (...a) {
        draws++;
        const n = key.includes('Elements') ? a[1] : a[2],
          instances = key.includes('Instanced') ? a.at(-1) : 1;
        tris +=
          instances *
          (a[0] === gl.TRIANGLES
            ? Math.floor(n / 3)
            : a[0] === gl.TRIANGLE_STRIP || a[0] === gl.TRIANGLE_FAN
              ? Math.max(n - 2, 0)
              : 0);
        return fn.apply(this, a);
      };
      restore.push(() => (gl[key] = fn));
    }
  }
  function drain() {
    if (!ext) return;
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) disjoint = true;
    while (pending.length && gl.getQueryParameter(pending[0], gl.QUERY_RESULT_AVAILABLE)) {
      const q = pending.shift();
      gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(q);
    }
  }
  try {
    if (g) g.seek(0);
    for (let i = 0; i < warmup; i++) {
      await raf();
      g?.frame();
    }
    const start = g?.metrics?.() || {};
    let prev = await raf();
    for (let i = 0; i < frames; i++) {
      draws = tris = 0;
      const q = ext ? gl.createQuery() : null;
      if (q) gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
      const a = performance.now();
      g?.frame(dt.at(-1));
      if (g) cpu.push(performance.now() - a);
      if (q) {
        gl.endQuery(ext.TIME_ELAPSED_EXT);
        pending.push(q);
      }
      if (gl) {
        calls.push(draws);
        triangles.push(tris);
      }
      const t = await raf();
      dt.push(t - prev);
      prev = t;
      drain();
    }
    for (let i = 0; pending.length && i < 8; i++) {
      await raf();
      drain();
    }
    const nav = performance.getEntriesByType('navigation')[0],
      res = performance.getEntriesByType('resource');
    return {
      shaderApi: window.__ggdCompileObservation ?? null,
      dt,
      cpu,
      gpu: disjoint ? [] : gpu,
      calls,
      triangles,
      disjoint,
      start,
      end: g?.metrics?.() || {},
      last: g?.snapshot?.() ?? null,
      heap: performance.memory?.usedJSHeapSize ?? null,
      loadMs: nav?.loadEventEnd || null,
      assetBytes: res.reduce((a, x) => a + x.encodedBodySize, 0),
      lost: gl?.isContextLost() ?? false,
    };
  } finally {
    for (const q of pending) gl.deleteQuery(q);
    restore.forEach((f) => f());
  }
}
export function summarize(v) {
  const { dt, cpu, gpu, calls, triangles, end, start } = v;
  const growing = ['textures', 'geometries', 'programs'].filter((k) => end[k] > start[k]);
  return {
    ...distribution(dt),
    cpuMs: round(mean(cpu)),
    gpuMs: round(mean(gpu)),
    gpuSamples: gpu.length,
    disjoint: v.disjoint,
    drawCalls: round(mean(calls)),
    triangles: round(mean(triangles)),
    textureCount: end.textures ?? null,
    gpuMemoryEstimateBytes: end.rgbaEstimate ?? null,
    heapBytes: v.heap,
    loadMs: round(v.loadMs),
    shaderStutterMs: end.shaderStutterMs ?? null,
    shaderApi: v.shaderApi,
    assetBytes: v.assetBytes,
    resourceGrowth: growing,
    contextLost: v.lost,
    resources: { start, end },
  };
}
