import settings from '../assets/presets/quality.json' with { type: 'json' };
export const { profiles, targets } = settings;
export class Adaptive {
  constructor(target = 60) {
    this.target = target;
    this.reset();
  }
  reset() {
    this.index = 2;
    this.rest = 0;
    this.samples = [];
  }
  push(ms) {
    const a = profiles.Adaptive;
    if (this.rest > 0) this.rest--;
    else if (ms > 0 && Number.isFinite(ms)) {
      this.samples.push(ms);
      if (this.samples.length === a.window) {
        const p =
          (this.samples.sort((x, y) => x - y)[Math.ceil(0.95 * a.window) - 1] * this.target) / 1000;
        const next = Math.max(0, Math.min(3, this.index + (p > a.down ? -1 : p < a.up ? 1 : 0)));
        if (next !== this.index) this.rest = a.settle;
        this.index = next;
        this.samples = [];
      }
    }
    return ['Low', 'Medium', 'High', 'Ultra'][this.index];
  }
}
