// Every sound effect in the game, made here from sines and noise. No samples.
// The office of 1974 is wood, paper, bakelite and small bells, so that is what these imitate.
export const SR = 44100;
const TAU = Math.PI * 2;

let seed = 1;
const rnd = (): number => {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
  return (seed >>> 0) / 2147483648 - 1;
};

/** State-variable filter: low, band and high from one input. */
class Filter {
  private a = 0;
  private b = 0;
  low = 0;
  band = 0;
  high = 0;
  run(x: number, f: number, q = 0.8): this {
    const g = Math.tan((Math.PI * Math.min(f, SR * 0.45)) / SR);
    const k = 1 / q;
    const h = (x - (g + k) * this.a - this.b) / (1 + g * (g + k));
    const v = g * h + this.a;
    this.a = g * h + v;
    const l = g * v + this.b;
    this.b = g * v + l;
    this.low = l;
    this.band = v;
    this.high = h;
    return this;
  }
}

type Voice = (t: number) => number;

/** Mixes voices into a buffer and scales the peak to `level`. */
function mix(sec: number, level: number, ...voices: Voice[]): Float32Array {
  const n = Math.ceil(sec * SR);
  const out = new Float32Array(n);
  let peak = 1e-6;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    for (const f of voices) v += f(t);
    // no click at the end
    v *= Math.min(1, (n - i) / 200);
    out[i] = v;
    peak = Math.max(peak, Math.abs(v));
  }
  for (let i = 0; i < n; i++) out[i] = (out[i] / peak) * level;
  return out;
}

const decay = (t: number, d: number, a = 0.001): number => (t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d));

/** A tone that may slide, with overtones: [ratio, level, decay]. */
function tone(at: number, f0: number, f1: number, slide: number, d: number, level: number, parts: [number, number, number][] = [[1, 1, 1]], attack = 0.002): Voice {
  const ph = parts.map(() => 0);
  return (time) => {
    const t = time - at;
    if (t < 0) return 0;
    const f = f1 + (f0 - f1) * Math.exp(-t / slide);
    let v = 0;
    parts.forEach(([r, l, k], i) => {
      ph[i] += (f * r) / SR;
      v += Math.sin(ph[i] * TAU) * l * decay(t, d * k, attack);
    });
    return v * level;
  };
}

/** Filtered noise with a sweep. */
function hiss(at: number, f0: number, f1: number, slide: number, d: number, level: number, o: { q?: number; type?: 'low' | 'band' | 'high'; attack?: number } = {}): Voice {
  const f = new Filter();
  const type = o.type ?? 'band';
  return (time) => {
    const t = time - at;
    if (t < 0) return 0;
    f.run(rnd(), f1 + (f0 - f1) * Math.exp(-t / slide), o.q ?? 1);
    return f[type] * level * decay(t, d, o.attack ?? 0.002);
  };
}

/** A struck bell or a cup: overtones that do not line up. */
const bell = (at: number, f: number, d: number, level: number): Voice => tone(at, f, f, 1, d, level, [[1, 1, 1], [2.76, 0.45, 0.55], [5.4, 0.22, 0.3], [8.9, 0.1, 0.16]], 0.0008);

/** An electric piano note: a sine that another sine shakes at the start. */
export function rhodes(at: number, f: number, d: number, level: number): Voice {
  let a = 0;
  let b = 0;
  let c = 0;
  return (time) => {
    const t = time - at;
    if (t < 0) return 0;
    a += f / SR;
    b += (f * 14.02) / SR;
    c += (f * 1.003) / SR;
    const tine = Math.sin(b * TAU) * 0.35 * Math.exp(-t / 0.05);
    const body = Math.sin(c * TAU) * (0.9 * Math.exp(-t / (d * 0.5)) + 0.12);
    return Math.sin(a * TAU + body + tine) * decay(t, d, 0.003) * level;
  };
}

const click = (at: number, level: number, f = 3800): Voice => hiss(at, f, f, 1, 0.004, level, { q: 1.6, attack: 0.0003 });
const thud = (at: number, f: number, level: number, d = 0.05): Voice => tone(at, f * 1.9, f, 0.012, d, level);
const NOTE = (semi: number): number => 440 * 2 ** (semi / 12);

export const RECIPES = {
  // ---- things flying out of towers
  mail: () => mix(0.16, 0.34, hiss(0, 900, 2900, 0.05, 0.035, 1, { q: 1.4, attack: 0.012 }), tone(0, 520, 760, 0.03, 0.03, 0.3)),
  staple: () => mix(0.22, 0.6, click(0, 2.4, 2600), thud(0.002, 150, 1.1, 0.04), tone(0.004, 2140, 2140, 1, 0.035, 0.3, [[1, 1, 1], [1.62, 0.7, 0.7], [2.51, 0.5, 0.4]]), click(0.045, 1.1, 4200), tone(0.046, 1300, 1200, 0.1, 0.02, 0.22)),
  // A note slapped on a jacket.
  stick: () => mix(0.16, 0.42, hiss(0, 2200, 900, 0.02, 0.022, 1.3), thud(0.004, 190, 0.7, 0.02), hiss(0.05, 3400, 5200, 0.04, 0.02, 0.35)),
  // Shoes on a wet floor, and then the rest.
  slip: () => mix(0.5, 0.5, tone(0, 900, 2100, 0.05, 0.05, 0.5, [[1, 1, 1], [1.5, 0.3, 0.8]], 0.01), thud(0.13, 84, 1.9, 0.07), hiss(0.13, 1900, 500, 0.05, 0.07, 1.1)),
  // Teeth, and paper that does not want to.
  shred: () => mix(0.42, 0.4, ((a) => (t: number) => a(t) * (0.55 + 0.45 * Math.sign(Math.sin(t * TAU * 62))))(hiss(0, 1700, 2500, 0.2, 0.4, 1.2, { q: 0.9, attack: 0.03 })), tone(0, 118, 112, 0.1, 0.35, 0.7, [[1, 1, 1], [2, 0.7, 1], [3, 0.5, 1]], 0.03)),
  // Air on its way up through a bottle.
  glug: () => mix(0.6, 0.5, ...[0, 0.13, 0.24].map((at, i) => tone(at, 210 + i * 45, 390 + i * 60, 0.05, 0.05, 1 - i * 0.2, [[1, 1, 1], [2, 0.25, 0.6]], 0.008))),
  ticket: () => mix(0.26, 0.3, hiss(0, 2600, 3600, 0.05, 0.03, 0.7, { q: 2 }), click(0.05, 1.2, 3100), bell(0.055, 2093, 0.07, 0.25)),
  // A steel drawer against the stop, and everything in it a moment later.
  slam: () => mix(0.5, 0.8, hiss(0, 700, 1700, 0.05, 0.05, 0.8, { attack: 0.02 }), thud(0.05, 74, 2.4, 0.09), tone(0.05, 410, 396, 0.1, 0.07, 0.8, [[1, 1, 1], [1.72, 0.6, 0.8], [2.9, 0.45, 0.6], [4.4, 0.25, 0.4]]), click(0.05, 1.6, 1500), hiss(0.09, 1700, 900, 0.05, 0.06, 0.6)),
  party: () => mix(0.55, 0.4, ((a) => (t: number) => a(t) * (0.7 + 0.3 * Math.sin(t * TAU * 34)))(tone(0, 330, 590, 0.08, 0.16, 1, [[1, 1, 1], [2, 0.6, 1], [3, 0.4, 1]], 0.02)), hiss(0.02, 900, 2200, 0.1, 0.09, 0.5)),
  // A mug that nobody is getting back.
  smash: () => mix(0.5, 0.7, thud(0, 96, 1.8, 0.07), hiss(0, 2600, 900, 0.04, 0.07, 1.4), ...[0, 1, 2, 3, 4, 5, 6].map((i) => bell(0.012 + i * 0.028 + (rnd() + 1) * 0.01, 2300 + (rnd() + 1) * 1700, 0.035, 0.55 - i * 0.06))),
  knock: () => mix(0.26, 0.55, thud(0, 170, 1.5, 0.05), tone(0, 640, 520, 0.03, 0.03, 0.4), click(0.004, 1.2, 1700), click(0.06, 0.5, 2700)),
  roll: () => mix(0.7, 0.3, ((h) => (t: number) => h(t) * (0.6 + 0.4 * Math.sin(t * TAU * 27)))(hiss(0, 420, 900, 0.3, 0.3, 1.6, { q: 1.5, attack: 0.08 }))),
  lob: () => mix(0.34, 0.4, tone(0, 160, 420, 0.09, 0.09, 1), hiss(0, 500, 1400, 0.1, 0.06, 0.5, { attack: 0.02 }), click(0, 0.8, 1500)),
  splat: () => mix(0.42, 0.62, hiss(0, 2400, 260, 0.05, 0.09, 2, { type: 'low' }), tone(0.004, 420, 110, 0.035, 0.07, 1), tone(0.07, 300, 520, 0.03, 0.03, 0.25), hiss(0.09, 1300, 700, 0.05, 0.05, 0.4)),
  coffee: () => mix(0.62, 0.3, hiss(0, 4200, 2600, 0.2, 0.16, 0.5, { q: 0.7, attack: 0.06 }), bell(0.17, 2349, 0.16, 0.4), bell(0.24, 2960, 0.14, 0.3)),
  pulse: () => mix(0.8, 0.42, rhodes(0, NOTE(-24), 0.3, 1), rhodes(0.0, NOTE(-12), 0.25, 0.5), rhodes(0.02, NOTE(-5), 0.2, 0.3), hiss(0, 300, 120, 0.2, 0.15, 0.5, { type: 'low', attack: 0.02 })),
  ring: () =>
    mix(0.42, 0.34, ((a, b) => (t: number) => (a(t) + b(t)) * Math.exp(-((t * 21) % 1) * 3.2) * (t < 0.26 ? 1 : Math.exp(-(t - 0.26) * 22)))(tone(0, 1480, 1480, 1, 9, 0.7, [[1, 1, 1], [2.7, 0.4, 1]]), tone(0, 1865, 1865, 1, 9, 0.6, [[1, 1, 1], [2.7, 0.4, 1]]))),
  horn: () => mix(1.5, 0.3, tone(0.05, 392, 388, 0.1, 0.09, 0.3, [[1, 1, 1], [2, 0.5, 0.8], [3, 0.35, 0.7]], 0.01), tone(0.05, 494, 490, 0.1, 0.09, 0.26, [[1, 1, 1], [2, 0.5, 0.8], [3, 0.3, 0.7]], 0.01), hiss(0.3, 240, 420, 0.4, 0.45, 0.9, { q: 1.1, attack: 0.35 })),
  rumble: () => mix(1.7, 0.4, hiss(0, 90, 150, 0.7, 0.5, 0.9, { q: 1.2, attack: 0.3 }), hiss(0.1, 420, 300, 0.16, 0.5, 0.8, { q: 5, attack: 0.3 }), hiss(1.5, 1400, 700, 0.35, 0.02, 0.1, { q: 3, attack: 0.004 })),
  wind: () => mix(0.95, 0.34, hiss(0, 260, 1300, 0.28, 0.26, 1.5, { q: 1.8, attack: 0.16 }), hiss(0.05, 1900, 700, 0.3, 0.2, 0.5, { attack: 0.2 }), hiss(0.2, 3200, 2200, 0.1, 0.12, 0.25, { q: 2, attack: 0.05 })),
  next: () => mix(0.6, 0.3, bell(0, 1319, 0.16, 0.8), bell(0.13, 1047, 0.24, 0.8)),
  sizzle: () => mix(0.5, 0.2, hiss(0, 5200, 4100, 0.3, 0.16, 1, { type: 'high', attack: 0.05 }), hiss(0.02, 2400, 2000, 0.2, 0.1, 0.4, { attack: 0.05 })),
  zap: () => mix(0.55, 0.45, hiss(0, 600, 4200, 0.16, 0.14, 1, { attack: 0.03 }), rhodes(0, NOTE(3), 0.16, 0.6), rhodes(0.06, NOTE(10), 0.2, 0.6), rhodes(0.12, NOTE(15), 0.24, 0.6)),

  // ---- the cat
  meow: () => mix(0.62, 0.3, ((a, b) => (t: number) => a(t) * (1 - Math.min(1, t / 0.12)) + b(t) * Math.min(1, t / 0.12))(tone(0, 520, 860, 0.05, 0.3, 1, [[1, 1, 1], [2, 0.7, 1], [3, 0.5, 1], [4, 0.3, 1]], 0.03), tone(0, 880, 560, 0.24, 0.3, 1, [[1, 1, 1], [2, 0.45, 1], [3, 0.2, 1]], 0.03))),
  purr: () => mix(1.1, 0.34, ((a) => (t: number) => a(t) * (0.25 + 0.75 * Math.max(0, Math.sin(t * TAU * 24)) ** 2) * Math.min(1, (1.1 - t) * 5))(hiss(0, 260, 300, 0.4, 0.9, 1.6, { q: 1.4, attack: 0.1 })), tone(0, 98, 92, 0.4, 0.6, 0.5, [[1, 1, 1], [2, 0.5, 1]], 0.08)),
  // Back on the pile it came from.
  undo: () => mix(0.3, 0.34, hiss(0, 3000, 900, 0.09, 0.07, 0.9, { q: 1.2, attack: 0.02 }), tone(0.04, 620, 330, 0.06, 0.06, 0.6), click(0.12, 0.9, 2400)),

  // ---- colleagues
  hit: () => mix(0.09, 0.24, thud(0, 260, 1, 0.016), click(0.001, 0.8, 1500)),
  clank: () => mix(0.22, 0.42, thud(0, 230, 1.2, 0.045), hiss(0, 1100, 600, 0.02, 0.025, 1.1, { type: 'low' }), tone(0, 890, 860, 0.1, 0.03, 0.3, [[1, 1, 1], [2.3, 0.4, 0.5]])),
  pop: () => mix(0.24, 0.4, tone(0, 330, 700, 0.022, 0.035, 0.9), hiss(0.015, 1800, 3600, 0.06, 0.05, 0.5, { attack: 0.01 }), rhodes(0.03, NOTE(15), 0.09, 0.4)),
  gate: () => mix(0.16, 0.16, tone(0, 1568, 1568, 1, 0.04, 1), tone(0.05, 2093, 2093, 1, 0.05, 0.8)),
  heal: () => mix(0.7, 0.26, bell(0, 1318, 0.18, 0.6), bell(0.09, 1661, 0.18, 0.6), bell(0.18, 1976, 0.24, 0.6)),
  cry: () =>
    mix(1.2, 0.5, (() => {
      let p = 0;
      const f = new Filter();
      const g = new Filter();
      return (t: number) => {
        const wah = 430 + 130 * Math.sin(Math.min(1, t / 0.25) * 1.6) - 90 * Math.max(0, t - 0.6) + 14 * Math.sin(t * TAU * 7);
        p += wah / SR;
        const saw = (p % 1) * 2 - 1;
        return (f.run(saw, 900 + 500 * Math.sin(Math.min(1, t * 2.4) * Math.PI), 5).band + g.run(saw, 2500, 5).band * 0.6) * Math.min(1, t / 0.05) * Math.min(1, (1.2 - t) / 0.3);
      };
    })()),
  woke: () => mix(0.42, 0.4, tone(0, 300, 760, 0.06, 0.12, 1, [[1, 1, 1], [2, 0.5, 0.8], [3, 0.3, 0.6]], 0.01), hiss(0, 900, 1900, 0.06, 0.06, 0.6)),
  puff: () => mix(0.5, 0.25, hiss(0, 700, 300, 0.2, 0.18, 1, { type: 'low', attack: 0.1 })),
  leak: () =>
    mix(0.7, 0.72, thud(0, 70, 1.8, 0.12), (() => {
      let p = 0;
      const f = new Filter();
      return (t: number) => {
        p += (196 * Math.exp(-t * 1.3) + 40) / SR;
        return f.run((p % 1) * 2 - 1, 700 * Math.exp(-t * 3) + 160, 1.4).low * 0.9 * decay(t, 0.2, 0.004);
      };
    })(), click(0, 0.8, 1300)),

  // ---- you
  click: () => mix(0.1, 0.3, thud(0, 210, 1, 0.016), click(0, 1.5, 2300), click(0.034, 0.7, 3100)),
  key: () => mix(0.14, 0.42, thud(0, 130, 1.4, 0.028), click(0, 1.6, 1700), click(0.05, 0.8, 2700)),
  place: () => mix(0.42, 0.62, thud(0, 84, 2, 0.08), hiss(0, 700, 250, 0.02, 0.05, 1.3, { type: 'low' }), click(0.002, 1, 1500), rhodes(0.05, NOTE(3), 0.14, 0.35), rhodes(0.1, NOTE(7), 0.16, 0.35)),
  upgrade: () => mix(0.95, 0.55, ...[0, 1, 2, 3].map((i) => click(i * 0.045, 1.3, 2400 + i * 300)), ...[-2, 2, 5, 10].map((n, i) => rhodes(0.05 + i * 0.07, NOTE(n), 0.26, 0.6)), bell(0.28, NOTE(22), 0.22, 0.16)),
  sell: () => mix(0.5, 0.45, thud(0, 150, 1, 0.04), bell(0.05, 1760, 0.16, 0.6), bell(0.07, 2217, 0.16, 0.45), ...[0, 1, 2, 3].map((i) => tone(0.14 + i * 0.04, 4300 + i * 400, 4300 + i * 400, 1, 0.02, 0.16))),
  refuse: () => mix(0.24, 0.4, thud(0, 150, 1, 0.035), thud(0.1, 128, 1, 0.045), click(0, 0.6, 900), click(0.1, 0.6, 900)),
  flap: () => mix(0.12, 0.18, ...[0, 1, 2].map((i) => click(i * 0.022, 1.2 - i * 0.2, 1900 + i * 300))),
  stamp: () => mix(0.4, 0.8, thud(0, 78, 2.2, 0.07), hiss(0, 1300, 300, 0.02, 0.05, 1.4, { type: 'low' }), click(0, 1.1, 1800), click(0.11, 0.5, 2600)),
  paper: () => mix(0.4, 0.26, hiss(0, 1600, 3300, 0.12, 0.09, 1, { attack: 0.05 }), hiss(0.12, 2600, 1700, 0.08, 0.07, 0.6, { attack: 0.02 })),
  lift: () => mix(1.2, 0.34, bell(0, 988, 0.5, 0.8), bell(0.22, 784, 0.6, 0.8)),
  wave: () => mix(0.9, 0.55, thud(0, 110, 1.6, 0.05), click(0, 1.6, 1500), click(0.09, 1.3, 2300), thud(0.09, 180, 0.8, 0.03), bell(0.13, 1397, 0.3, 0.5)),
  boss: () => {
    const saws = [-29, -26, -22, -17].map((n) => {
      let p = 0;
      let q = 0;
      const f = new Filter();
      return (t: number): number => {
        p += NOTE(n) / SR;
        q += (NOTE(n) * 1.006) / SR;
        return f.run((p % 1) + (q % 1) - 1, 260 + 1500 * Math.exp(-Math.abs(t - 0.09) * 5), 1.1).low * 0.4 * Math.min(1, t / 0.05) * Math.exp(-Math.max(0, t - 0.5) * 2.6);
      };
    });
    return mix(1.8, 0.8, thud(0, 48, 2.4, 0.3), thud(0.34, 48, 1.6, 0.3), ...saws);
  },
  win: () => {
    const v: Voice[] = [];
    // ii, V, I, and the ninth on top
    for (const [at, notes] of [[0, [-10, -7, -3, 0]], [0.32, [-5, -1, 2, 6]], [0.66, [-12, -8, -5, -1, 2]]] as [number, number[]][]) notes.forEach((n, i) => v.push(rhodes(at + i * 0.012, NOTE(n), at > 0.6 ? 0.9 : 0.24, 0.4)));
    return mix(2.6, 0.7, ...v, bell(0.98, NOTE(14), 0.5, 0.16), bell(1.1, NOTE(19), 0.6, 0.14));
  },
  lose: () => {
    // a muted trumpet that has had enough
    const wah = (at: number, n: number, len: number, fall: number): Voice => {
      let p = 0;
      const f = new Filter();
      return (time) => {
        const t = time - at;
        if (t < 0 || t > len) return 0;
        p += (NOTE(n) * (1 - fall * Math.max(0, t - len * 0.5)) * (1 + 0.012 * Math.sin(t * TAU * 5.5))) / SR;
        const saw = (p % 1) * 2 - 1;
        return f.run(saw, 420 + 1300 * Math.abs(Math.sin((t / len) * Math.PI)), 3.2).band * Math.min(1, t / 0.03) * Math.min(1, (len - t) / 0.06);
      };
    };
    return mix(2.4, 0.5, wah(0, -7, 0.36, 0), wah(0.42, -8, 0.36, 0), wah(0.84, -9, 0.36, 0), wah(1.26, -10, 1.05, 0.16));
  },
  star: () => mix(0.7, 0.4, bell(0, 1568, 0.26, 0.7), bell(0.05, 2349, 0.24, 0.5), hiss(0, 5000, 7000, 0.1, 0.08, 0.2, { type: 'high' })),

  // ---- things that happen
  cad: () => mix(1.5, 0.85, thud(0, 90, 1.6, 0.05), click(0, 1.5, 1900), thud(0.07, 98, 1.6, 0.05), click(0.07, 1.5, 2100), thud(0.14, 60, 2.6, 0.16), click(0.14, 1.8, 1700), tone(0.16, 900, 45, 0.2, 0.4, 0.9, [[1, 1, 1], [2, 0.4, 0.8], [3, 0.25, 0.7]]), hiss(0.16, 5000, 200, 0.2, 0.3, 0.8, { type: 'low' })),
  phone: () =>
    mix(1.2, 0.45, ((a, b) => (t: number) => {
      // two brass bells and a hammer that goes twenty times a second
      const hammer = Math.exp(-((t * 21) % 1) * 3.2);
      return t < 0.95 ? (a(t) + b(t)) * hammer : (a(t) + b(t)) * Math.exp(-(t - 0.95) * 14);
    })(tone(0, 1480, 1480, 1, 9, 0.7, [[1, 1, 1], [2.7, 0.4, 1]]), tone(0, 1865, 1865, 1, 9, 0.6, [[1, 1, 1], [2.7, 0.4, 1]]))),
  alarm: () =>
    mix(1.6, 0.4, ((a) => (t: number) => a(t) * Math.exp(-((t * 13) % 1) * 2.4) * (t < 1.4 ? 1 : Math.exp(-(t - 1.4) * 16)))(tone(0, 2050, 2050, 1, 9, 1, [[1, 1, 1], [1.52, 0.7, 1], [2.63, 0.5, 1], [3.4, 0.25, 1]]))),
  warn: () => mix(0.7, 0.3, tone(0, 784, 784, 1, 0.1, 1, [[1, 1, 1], [3, 0.2, 0.5]]), tone(0.16, 784, 784, 1, 0.1, 1, [[1, 1, 1], [3, 0.2, 0.5]]), tone(0.32, 1047, 1047, 1, 0.14, 1, [[1, 1, 1], [3, 0.2, 0.5]])),
  solved: () => mix(0.8, 0.45, click(0, 1.2, 1700), rhodes(0.02, NOTE(3), 0.2, 0.6), rhodes(0.1, NOTE(7), 0.2, 0.6), rhodes(0.18, NOTE(14), 0.34, 0.6)),
} as const satisfies Record<string, () => Float32Array>;

export type Sfx = keyof typeof RECIPES;
