// Procedural short metal, hydraulic and pressure transients shared by the interactive
// mixer and the film recording. Starts are offsets in the same fixed clock as the wing.
export const stops = [0.24, 0.68, 1.14, 1.54];
export const cues = [...stops, 2.96];
export function transient(index, sampleRate) {
  const blast = index === 4,
    length = blast ? 1.64 : 0.41;
  const buf = new Float32Array(Math.floor(length * sampleRate));
  const mod = [1.23, 0.84, 1.07, 0.71, 0.51][index],
    pi = 2 * Math.PI;
  let seed = 75 + index * 13,
    l = 0,
    h = 0;
  for (let i = 0; i < buf.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const n = seed / 2147483648 - 1,
      t = i / sampleRate;
    h += (n - h) * 0.39;
    l += (h - l) * 0.087;
    const clack = (x, scale) => {
      if (x < 0) return 0;
      const phase = x * mod * scale * pi;
      return (
        (h - l) * 1.55 * Math.exp(-x * 88) +
        (0.122 * Math.sin(phase * 763) +
          0.107 * Math.sin(phase * 1209) +
          0.063 * Math.sin(phase * 2529)) *
          Math.exp(-x * 26) +
        (0.21 * Math.sin(phase * 143) + 0.34 * Math.sin(phase * 93)) * Math.exp(-x * 25)
      );
    };
    const kick = Math.sin(pi * (42 * t + 2.46 * (1 - Math.exp(-23 * t)))) * Math.exp(-5.5 * t);
    buf[i] = blast
      ? Math.tanh(kick * 0.71 + 2.91 * l * Math.exp(-2.93 * t) + 0.39 * h * Math.exp(-4.6 * t))
      : Math.tanh(
          clack(t, 1) +
            0.63 * clack(t - 0.062 - 0.003 * index, 1.382) +
            (0.24 * h + 0.4 * l) * Math.exp(-t * 8) +
            kick * 0.285 * Math.exp(-t * 8),
        );
  }
  return buf;
}
export function spindle(t) {
  if (t < 0 || t > 2.37) return 0;
  // Exponentially rising rotor rate with unequal blade spacing.
  const q = Math.min(1, t / 1.96),
    w = 2 * Math.PI * (191 * t + (878 * t * t * t) / 12),
    a = Math.min(1, t * 4, Math.max(0, (2.37 - t) * 2.4));
  return (
    a *
    (0.047 * Math.sin(w) +
      0.031 * Math.sin(w * 1.03) +
      0.017 * Math.sin(w * 2.381) +
      0.089 * Math.sin(w * 0.19)) *
    (0.8 + 0.2 * Math.sin(w * 0.039)) *
    (0.56 + 0.44 * q)
  );
}
