// Interactive drivetrain, traction hiss and air bypass. No samples or network requests.
import { cues, transient } from './mechanics.js';
export function drivetrain() {
  let hits,
    prev = 0;
  function hit(index) {
    const sample = ctx.createBufferSource();
    sample.buffer = hits[index];
    sample.connect(master);
    sample.start();
  }
  let ctx,
    master,
    bank = [],
    low,
    wind,
    air,
    jet;
  let paused = false;
  function unlock() {
    if (paused) return;
    if (ctx) {
      ctx.resume();
      return;
    }
    if (!window.AudioContext) return;
    ctx = new AudioContext();
    hits = cues.map((_, index) => {
      const data = transient(index, ctx.sampleRate),
        b = ctx.createBuffer(1, data.length, ctx.sampleRate);
      b.copyToChannel(data, 0);
      return b;
    });
    master = ctx.createGain();
    master.gain.value = 0;
    const compressor = ctx.createDynamicsCompressor();
    master.connect(compressor).connect(ctx.destination);
    low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 510;
    low.Q.value = 1.8;
    low.connect(master);
    for (const [order, amp] of [
      [1, 0.38],
      [1.006, 0.12],
      [1.5, 0.14],
      [2, 0.28],
      [3, 0.16],
      [4.003, 0.13],
      [6.02, 0.055],
      [9, 0.032],
    ]) {
      const osc = ctx.createOscillator(),
        g = ctx.createGain();
      osc.type = order < 2 ? 'triangle' : 'sawtooth';
      g.gain.value = amp;
      osc.connect(g).connect(low);
      osc.start();
      bank.push([osc, order]);
    }
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate),
      samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    air = ctx.createBiquadFilter();
    air.type = 'bandpass';
    air.Q.value = 0.63;
    wind = ctx.createGain();
    wind.gain.value = 0.03;
    noise.connect(air).connect(wind).connect(master);
    noise.start();
    jet = ctx.createOscillator();
    jet.type = 'sine';
    const boost = ctx.createGain();
    boost.gain.value = 0;
    jet.connect(boost).connect(master);
    jet.start();
    jet.volume = boost.gain;
  }
  addEventListener('keydown', unlock);
  addEventListener('pointerdown', unlock);
  addEventListener('blur', () => ctx?.suspend());
  addEventListener('focus', () => {
    if (!paused) ctx?.resume();
  });
  const motor = (s) => {
    if (!ctx) return;
    const stage = s.stage / 60;
    cues.forEach((mark, i) => {
      if (prev < mark && stage >= mark && s.boost) hit(i);
    });
    prev = stage;
    const t = ctx.currentTime,
      gear = Math.min(5, Math.floor(s.speed / 13)),
      rev = 32 + (s.speed - gear * 13) * 3.52 + gear * 6;
    bank.forEach(([o, k]) =>
      o.frequency.setTargetAtTime(rev * k + 0.67 * Math.sin(s.tick * 0.29), t, 0.047),
    );
    low.frequency.setTargetAtTime(360 + rev * 5.8, t, 0.1);
    air.frequency.setTargetAtTime(650 + 1720 * s.pulse, t, 0.1);
    wind.gain.setTargetAtTime(0.081 + s.speed * 0.003 + s.pulse * 0.42 + s.ignition * 0.2, t, 0.1);
    jet.frequency.setTargetAtTime(183 + 843 * s.spinRate + rev * 1.36, t, 0.15);
    jet.volume.setTargetAtTime(0.033 * s.ignition + 0.041 * s.spinRate * (1 - s.blue), t, 0.06);
    master.gain.setTargetAtTime(s.m >= 900 ? 0 : 0.26 + s.speed * 0.003, t, 0.09);
  };
  motor.pause = (value) => {
    paused = value;
    if (ctx) {
      if (paused) ctx.suspend();
      else ctx.resume();
    }
  };
  return motor;
}
