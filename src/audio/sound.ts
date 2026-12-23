// Plays the effects and the band. Nothing sounds before the first tap or key: browsers want it so.
import { RECIPES, SR, type Sfx } from './sfx';
import { Band, type Mood } from './band';

export type { Sfx } from './sfx';

/** Seconds that have to pass before the same sound plays again, and how many may sound at once. */
const GAP: Partial<Record<Sfx, number>> = { mail: 0.05, hit: 0.045, stick: 0.05, slip: 0.07, shred: 0.12, stamp: 0.08, glug: 0.15, paper: 0.05, pop: 0.035, clank: 0.08, ticket: 0.09, gate: 0.12, coffee: 0.12, staple: 0.05, knock: 0.06, slam: 0.09, splat: 0.08, ring: 0.3, wind: 0.6, next: 0.25, sizzle: 0.4, zap: 0.15, woke: 0.1, smash: 0.08, lob: 0.06 };

export interface Volumes {
  sfx: number;
  music: number;
  on: boolean;
}

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private fx!: GainNode;
  private room!: ConvolverNode;
  private band: Band | null = null;
  private readonly made = new Map<Sfx, AudioBuffer>();
  private readonly last = new Map<Sfx, number>();
  private mood: Mood = { scene: 'title', heat: 0 };
  /** Rises with every colleague dealt with in quick succession. */
  private streak = 0;
  private streakAt = 0;

  constructor(readonly vol: Volumes) {
    const wake = (): void => this.wake();
    for (const e of ['pointerdown', 'keydown', 'touchend'] as const) addEventListener(e, wake, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) void this.ctx.suspend();
      else if (this.vol.on) void this.ctx.resume();
    });
  }

  private wake(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && this.vol.on && !document.hidden) void this.ctx.resume();
      return;
    }
    if (!this.vol.on) return;
    try {
      this.ctx = new AudioContext({ latencyHint: 'interactive' });
    } catch {
      return;
    }
    const c = this.ctx;
    const squash = c.createDynamicsCompressor();
    squash.threshold.value = -14;
    squash.ratio.value = 5;
    squash.attack.value = 0.004;
    squash.release.value = 0.16;
    this.out = c.createGain();
    this.out.connect(squash).connect(c.destination);
    this.fx = c.createGain();
    this.fx.connect(this.out);
    this.room = c.createConvolver();
    this.room.buffer = roomTone(c);
    const wet = c.createGain();
    wet.gain.value = 0.16;
    this.fx.connect(this.room).connect(wet).connect(this.out);
    this.band = new Band(c, this.out, this.room);
    this.apply();
    this.band.set(this.mood);
  }

  apply(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.out.gain.setTargetAtTime(this.vol.on ? 1 : 0, t, 0.03);
    this.fx.gain.setTargetAtTime(this.vol.sfx, t, 0.03);
    this.band?.volume(this.vol.music);
    if (this.vol.on) void this.ctx.resume();
  }

  private buffer(name: Sfx): AudioBuffer {
    let b = this.made.get(name);
    if (!b) {
      const d = RECIPES[name]();
      b = this.ctx!.createBuffer(1, d.length, SR);
      b.copyToChannel(d as Float32Array<ArrayBuffer>, 0);
      this.made.set(name, b);
    }
    return b;
  }

  /** Make these now, so the first one does not stutter. */
  prepare(names: readonly Sfx[]): void {
    if (this.ctx) for (const n of names) this.buffer(n);
  }

  /** `pan` -1..1, `rate` for pitch. */
  play(name: Sfx, o: { vol?: number; pan?: number; rate?: number; vary?: number } = {}): void {
    const c = this.ctx;
    if (!c || !this.vol.on || c.state !== 'running') return;
    const now = c.currentTime;
    if (now - (this.last.get(name) ?? -9) < (GAP[name] ?? 0.02)) return;
    this.last.set(name, now);
    let rate = o.rate ?? 1;
    if (name === 'pop') {
      this.streak = now - this.streakAt < 1.1 ? Math.min(12, this.streak + 1) : 0;
      this.streakAt = now;
      rate *= 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 24, 24][this.streak] / 24);
    }
    const s = c.createBufferSource();
    s.buffer = this.buffer(name);
    s.playbackRate.value = rate * (1 + (Math.random() - 0.5) * (o.vary ?? 0.08));
    const g = c.createGain();
    g.gain.value = o.vol ?? 1;
    const p = c.createStereoPanner();
    p.pan.value = Math.max(-0.8, Math.min(0.8, o.pan ?? 0));
    s.connect(g).connect(p).connect(this.fx);
    s.start();
  }

  /** What the band should feel like now. */
  music(m: Partial<Mood>): void {
    this.mood = { ...this.mood, ...m };
    this.band?.set(this.mood);
  }
}

/** A small carpeted room, as an impulse. */
function roomTone(c: BaseAudioContext): AudioBuffer {
  const n = Math.floor(c.sampleRate * 0.9);
  const b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const t = i / c.sampleRate;
      lp += (Math.random() * 2 - 1 - lp) * (0.5 * Math.exp(-t * 4) + 0.06);
      d[i] = lp * Math.exp(-t * 7) * Math.min(1, t * 200);
    }
  }
  return b;
}
