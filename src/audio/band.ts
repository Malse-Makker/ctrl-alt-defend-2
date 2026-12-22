// The house band: electric piano, vibraphone, upright bass and brushes, playing bossa for people
// who are not listening. The busier your floor gets, the more of them join in. All of it is played
// live by a small sequencer; there are no recordings.
export type Scene = 'title' | 'plan' | 'work' | 'boss' | 'off';
export interface Mood {
  scene: Scene;
  /** 0 is a quiet morning, 1 is the last wave. */
  heat: number;
  /** Which tune: the floor you are on. */
  tune?: number;
}

/** Chords as semitones above the root of the key. */
interface Chord {
  root: number;
  notes: readonly number[];
}
const MAJ7 = [0, 4, 7, 11, 14];
const MIN7 = [0, 3, 7, 10, 14];
const DOM = [0, 4, 10, 14, 21];
const HALF = [0, 3, 6, 10, 15];
const ALT = [0, 4, 10, 13, 20];
const c = (root: number, notes: readonly number[]): Chord => ({ root, notes });

/** Two bars per chord pair, eight bars a round. Own progressions, in the way of the period. */
const TUNES: { bpm: number; key: number; bars: Chord[]; scale: readonly number[] }[] = [
  { bpm: 122, key: 5, bars: [c(0, MAJ7), c(0, MAJ7), c(2, MIN7), c(7, DOM), c(4, MIN7), c(9, ALT), c(2, MIN7), c(7, DOM)], scale: [0, 2, 4, 7, 9, 11] },
  { bpm: 128, key: 0, bars: [c(9, MIN7), c(2, DOM), c(7, MIN7), c(0, DOM), c(5, MAJ7), c(10, DOM), c(0, MAJ7), c(4, ALT)], scale: [0, 2, 4, 7, 9] },
  { bpm: 116, key: 3, bars: [c(0, MAJ7), c(1, DOM), c(0, MAJ7), c(9, ALT), c(2, MIN7), c(2, MIN7), c(8, DOM), c(7, DOM)], scale: [0, 2, 4, 5, 7, 9, 11] },
  { bpm: 134, key: 7, bars: [c(2, MIN7), c(7, DOM), c(0, MAJ7), c(5, MAJ7), c(11, HALF), c(4, ALT), c(9, MIN7), c(9, MIN7)], scale: [0, 2, 4, 7, 9, 11] },
  { bpm: 120, key: 10, bars: [c(0, MIN7), c(0, MIN7), c(5, MIN7), c(5, MIN7), c(8, MAJ7), c(7, ALT), c(0, MIN7), c(7, ALT)], scale: [0, 3, 5, 7, 10] },
];
const BOSS = { bpm: 148, key: 2, bars: [c(0, MIN7), c(0, MIN7), c(8, DOM), c(7, ALT), c(0, MIN7), c(3, MAJ7), c(2, HALF), c(7, ALT)], scale: [0, 2, 3, 5, 7, 8, 11] };

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);
/** Eighths. The piano answers the bass, as in every lounge between 1962 and now. */
const COMP = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0];
const CLAVE = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0];

export class Band {
  private readonly bus: GainNode;
  private readonly tone: BiquadFilterNode;
  private readonly noise: AudioBuffer;
  private mood: Mood = { scene: 'off', heat: 0 };
  private step = 0;
  private at = 0;
  private timer = 0;
  private level = 0.6;
  private rng = 7;
  private line: number[] = [];

  constructor(
    private readonly ctx: AudioContext,
    out: AudioNode,
    room: AudioNode,
  ) {
    this.bus = ctx.createGain();
    this.bus.gain.value = 0;
    this.tone = ctx.createBiquadFilter();
    this.tone.type = 'lowpass';
    this.tone.frequency.value = 5200;
    this.bus.connect(this.tone);
    this.tone.connect(out);
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.tone.connect(wet).connect(room);
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  volume(v: number): void {
    this.level = v;
    this.fade();
  }

  set(m: Mood): void {
    const was = this.mood;
    this.mood = m;
    if (m.scene === 'off') {
      this.fade();
      return;
    }
    const other = was.tune !== m.tune || (was.scene === 'boss') !== (m.scene === 'boss') || was.scene === 'off';
    if (other) {
      this.step = 0;
      this.line = [];
      this.at = Math.max(this.at, this.ctx.currentTime + 0.12);
    }
    if (!this.timer) {
      this.at = this.ctx.currentTime + 0.1;
      this.timer = window.setInterval(() => this.fill(), 60);
    }
    this.fade();
  }

  private fade(): void {
    const s = this.mood.scene;
    const v = s === 'off' ? 0 : s === 'title' ? 0.5 : s === 'plan' ? 0.36 : s === 'boss' ? 0.6 : 0.4 + this.mood.heat * 0.14;
    this.bus.gain.setTargetAtTime(v * this.level, this.ctx.currentTime, 0.5);
    // While you plan it sounds like the ceiling speaker; once you work it is in the room.
    this.tone.frequency.setTargetAtTime(s === 'plan' ? 1700 : 5600, this.ctx.currentTime, 0.6);
  }

  private rand(): number {
    this.rng = (Math.imul(this.rng, 1664525) + 1013904223) | 0;
    return (this.rng >>> 0) / 4294967296;
  }

  private get tune(): (typeof TUNES)[number] {
    return this.mood.scene === 'boss' ? BOSS : TUNES[(this.mood.tune ?? 0) % TUNES.length];
  }

  private fill(): void {
    if (this.ctx.state !== 'running') return;
    if (this.at < this.ctx.currentTime - 0.3) this.at = this.ctx.currentTime + 0.05;
    while (this.at < this.ctx.currentTime + 0.26) {
      const t = this.tune;
      const eighth = 30 / (t.bpm + (this.mood.scene === 'work' ? this.mood.heat * 8 : 0));
      // A light swing keeps it from sounding like a machine; well, less like one.
      this.beat(this.at + (this.step % 2 ? eighth * 0.06 : 0), eighth);
      this.at += eighth;
      this.step++;
    }
  }

  private beat(at: number, eighth: number): void {
    const { bars, key, scale } = this.tune;
    const { scene, heat } = this.mood;
    const i = this.step % 16;
    const bar = Math.floor(this.step / 8) % bars.length;
    const round = Math.floor(this.step / 64);
    const ch = bars[bar];
    const s8 = this.step % 8;
    const boss = scene === 'boss';
    const root = 36 + ((key + ch.root) % 12);
    const human = (): number => (this.rand() - 0.5) * 0.012;

    // piano
    if (COMP[i] && (scene !== 'plan' || i % 3 === 0)) {
      const soft = 0.05 + (i === 0 ? 0.015 : 0);
      ch.notes.slice(1, 4).forEach((n, k) => {
        let m = 60 + ((key + ch.root + n) % 12);
        if (m > 69) m -= 12;
        this.rhodes(at + human() + k * 0.004, m, eighth * (i % 6 === 0 ? 2.6 : 1.3), soft * (boss ? 1.15 : 1));
      });
    }
    // bass: root and fifth, with a step into the next bar
    if (scene !== 'plan' || heat > 0) {
      if (s8 === 0) this.bass(at, root, eighth * 2.6, 0.2);
      if (s8 === 3) this.bass(at, root + (ch.notes[2] === 6 ? 6 : 7), eighth * 0.9, 0.13);
      if (s8 === 4) this.bass(at, root + (ch.notes[2] === 6 ? 6 : 7), eighth * 2.2, 0.18);
      if (s8 === 7) this.bass(at, this.approach(bars, bar, key), eighth * 0.9, 0.12);
      if (boss && s8 % 2 === 1) this.bass(at, root + 12, eighth * 0.5, 0.08);
    }
    // brushes, and more of the kit as it gets busier
    const kit = scene === 'title' ? 0.5 : scene === 'plan' ? 0 : scene === 'boss' ? 1 : 0.35 + heat * 0.65;
    if (kit > 0) {
      this.brush(at + human(), i % 4 === 2 ? 0.05 * kit + 0.012 : 0.022 * kit + 0.006, i % 4 === 2 ? 0.09 : 0.045, 6200);
      if (kit > 0.45 && CLAVE[i]) this.rim(at + human(), 0.05 * kit);
      if (kit > 0.6 && (s8 === 0 || s8 === 4 || (boss && s8 === 3))) this.kick(at, 0.2 * kit);
      if (kit > 0.8 && s8 % 2 === 1) this.brush(at, 0.02, 0.02, 9000);
      if (boss && s8 === 4) this.brush(at, 0.11, 0.12, 2400);
    }
    // the vibraphone has the tune: a phrase of two bars, answered, then rests
    if (i === 0) this.line = this.phrase(scale, scene);
    const rest = scene === 'plan' ? round % 2 === 0 : (bar >> 1) % 4 === 3 && !boss;
    const n = this.line[i];
    if (n !== undefined && n >= 0 && !rest) this.vibes(at + human(), 72 + ((key + 0) % 12) - (key > 6 ? 12 : 0) + n, eighth * 3, scene === 'plan' ? 0.028 : 0.04);
  }

  private approach(bars: Chord[], bar: number, key: number): number {
    const next = bars[(bar + 1) % bars.length];
    return 36 + ((key + next.root) % 12) + (this.rand() < 0.5 ? -1 : 1);
  }

  private phrase(scale: readonly number[], scene: Scene): number[] {
    const out: number[] = [];
    let k = Math.floor(this.rand() * scale.length);
    const busy = scene === 'boss' ? 0.55 : 0.36;
    for (let i = 0; i < 16; i++) {
      if (i > 12 || this.rand() > (i % 4 === 0 ? busy + 0.25 : busy)) {
        out.push(-1);
        continue;
      }
      k += Math.round((this.rand() - 0.48) * 4);
      k = Math.max(0, Math.min(scale.length * 2 - 1, k));
      out.push(scale[k % scale.length] + 12 * Math.floor(k / scale.length));
    }
    return out;
  }

  // ---- instruments

  private env(at: number, level: number, attack: number, decay: number): GainNode {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + attack);
    g.gain.setTargetAtTime(0, at + attack, decay);
    return g;
  }

  private rhodes(at: number, midi: number, len: number, level: number): void {
    const f = hz(midi);
    const a = this.ctx.createOscillator();
    const m = this.ctx.createOscillator();
    const mg = this.ctx.createGain();
    a.frequency.value = f;
    m.frequency.value = f * 2;
    mg.gain.setValueAtTime(f * 1.1, at);
    mg.gain.setTargetAtTime(f * 0.12, at, 0.12);
    m.connect(mg).connect(a.frequency);
    const g = this.env(at, level, 0.004, 0.32);
    g.gain.setTargetAtTime(0, at + len, 0.05);
    a.connect(g).connect(this.bus);
    for (const o of [a, m]) {
      o.start(at);
      o.stop(at + len + 0.4);
    }
  }

  private vibes(at: number, midi: number, len: number, level: number): void {
    const f = hz(midi);
    const g = this.env(at, level, 0.002, 0.5);
    const trem = this.ctx.createGain();
    const lfo = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    lfo.frequency.value = 5.4;
    lg.gain.value = 0.25;
    trem.gain.value = 0.8;
    lfo.connect(lg).connect(trem.gain);
    for (const [r, l] of [[1, 1], [4, 0.16], [10.1, 0.04]]) {
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.frequency.value = Math.min(20000, f * r);
      og.gain.setValueAtTime(l, at);
      og.gain.setTargetAtTime(0, at, r === 1 ? 1 : 0.12);
      o.connect(og).connect(g);
      o.start(at);
      o.stop(at + len + 0.8);
    }
    g.gain.setTargetAtTime(0, at + len, 0.15);
    g.connect(trem).connect(this.bus);
    lfo.start(at);
    lfo.stop(at + len + 0.8);
  }

  private bass(at: number, midi: number, len: number, level: number): void {
    const o = this.ctx.createOscillator();
    const s = this.ctx.createOscillator();
    const lp = this.ctx.createBiquadFilter();
    o.type = 'triangle';
    s.type = 'sine';
    o.frequency.setValueAtTime(hz(midi) * 1.02, at);
    o.frequency.setTargetAtTime(hz(midi), at, 0.02);
    s.frequency.value = hz(midi);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, at);
    lp.frequency.setTargetAtTime(260, at, 0.07);
    const g = this.env(at, level, 0.008, 0.36);
    g.gain.setTargetAtTime(0, at + len, 0.03);
    o.connect(lp);
    s.connect(lp);
    lp.connect(g).connect(this.bus);
    for (const v of [o, s]) {
      v.start(at);
      v.stop(at + len + 0.25);
    }
  }

  private brush(at: number, level: number, len: number, f: number): void {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f;
    bp.Q.value = 0.7;
    const g = this.env(at, level, 0.006, len * 0.5);
    n.connect(bp).connect(g).connect(this.bus);
    n.start(at, this.rand() * 0.8, len + 0.12);
  }

  private rim(at: number, level: number): void {
    const o = this.ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1720, at);
    const g = this.env(at, level, 0.001, 0.012);
    o.connect(g).connect(this.bus);
    o.start(at);
    o.stop(at + 0.09);
  }

  private kick(at: number, level: number): void {
    const o = this.ctx.createOscillator();
    o.frequency.setValueAtTime(110, at);
    o.frequency.setTargetAtTime(48, at, 0.03);
    const g = this.env(at, level, 0.002, 0.07);
    o.connect(g).connect(this.bus);
    o.start(at);
    o.stop(at + 0.4);
  }
}
