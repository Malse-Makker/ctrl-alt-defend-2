// Draws a round: follows the simulation, smooths what jumps, and turns events into paper and noise.
import { DIRS, T } from '../sim/board';
import { COLLEAGUES } from '../sim/data/colleagues';
import { TOWERS } from '../sim/data/towers';
import { DT } from '../sim/economy';
import type { Game } from '../sim/game';
import { trackAt, type Spot } from '../sim/path';
import type { Ev, Foe, Tower } from '../sim/state';
import type { Puppets } from '../render/puppets';
import { C, type Fx, type RGB } from '../render/fx';
import type { Stage } from '../render/stage';
import type { Sfx } from '../audio/sound';
import { calm } from '../ui/dom';
import { SHOT, gait } from './look';

const TAU = Math.PI * 2;
const near = (a: number, b: number): number => {
  const d = (a - b) % TAU;
  return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d;
};
/** Something between 0 and 1 that belongs to an id. */
const own = (id: number, k = 1): number => {
  const x = Math.sin(id * 12.9898 * k + k * 4.1) * 43758.5453;
  return x - Math.floor(x);
};

interface Body {
  id: number;
  k: string;
  px: number;
  py: number;
  x: number;
  y: number;
  /** Where it is drawn, sideways step included. */
  sx: number;
  sy: number;
  side: number;
  turn: number;
  phase: number;
  flash: number;
  squash: number;
  seen: number;
  /** Seconds until it goes down on screen: the letter is still in the air. */
  dieIn: number;
  dying: number;
  track: number;
  d: number;
  v: number;
  boxed: boolean;
  chill: number;
  tall: number;
}

interface Look {
  aim: number;
  want: number;
  kick: number;
  pop: number;
  spin: number;
  open: number;
}

interface Flying {
  item: string;
  x: number;
  y: number;
  z: number;
  fx: number;
  fy: number;
  fz: number;
  to: number;
  tx: number;
  tz: number;
  t: number;
  len: number;
  arc: number;
  streak?: RGB;
  spin: number;
  land: () => void;
}

/** Anything that can make a sound, or keep quiet. */
export interface Noise {
  play(name: Sfx, o?: { vol?: number; pan?: number; rate?: number; vary?: number }): void;
}

export interface Shown {
  /** Tower whose sheet is open. */
  picked: number | null;
  hover: number | null;
}

export class RoundView {
  readonly bodies = new Map<number, Body>();
  private readonly looks = new Map<number, Look>();
  private flying: Flying[] = [];
  private later: { t: number; f: () => void }[] = [];
  private time = 0;
  private gate = 0;
  private doors: number[] = [];
  private closed = 0;
  private blinds: { x: number; z: number; turn: number }[] = [];
  private boxes: number[] = [];
  private door = 0;
  private readonly at: Spot = { x: 0, y: 0, dx: 1, dy: 0 };
  /** Red edges after a leak. */
  private pulse = 0;
  private freeze = 0;
  onLeak: ((focus: number) => void) | null = null;

  constructor(
    private readonly g: Game,
    private readonly pup: Puppets,
    private readonly fx: Fx,
    private readonly stage: Stage,
    private readonly sound: Noise,
    private readonly me = 0,
  ) {
    const { w, h } = g.board;
    const glass = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && g.board.has(x, y, T.blinds);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (g.board.has(x, y, T.boxes)) this.boxes.push(y * w + x);
        if (!glass(x, y)) continue;
        const l = glass(x - 1, y);
        const r = glass(x + 1, y);
        const up = glass(x, y - 1);
        const down = glass(x, y + 1);
        // A corner gets half a blind each way.
        const corner = (l || r) && (up || down) ? 0.47 : 0;
        if (l || r) this.blinds.push({ x: x + 0.5 + (l ? -corner : corner), z: y + 0.5, turn: 0 });
        if (up || down) this.blinds.push({ x: x + 0.5, z: y + 0.5 + (up ? -corner : corner), turn: Math.PI / 2 });
      }
    }
  }

  /** Left to right on screen, for the sound. */
  private pan(x: number, y: number): number {
    return this.stage.view === 'wide' ? (x / this.g.board.w) * 1.4 - 0.7 : 0.7 - (y / this.g.board.h) * 1.4;
  }

  private wait(t: number, f: () => void): void {
    if (t <= 0) f();
    else this.later.push({ t, f });
  }

  before(): void {
    for (const f of this.g.s.foes) {
      const b = this.bodies.get(f.id);
      if (!b) continue;
      b.px = f.x;
      b.py = f.y;
    }
  }

  private body(f: Foe): Body {
    const b: Body = {
      id: f.id,
      k: f.k,
      px: f.x,
      py: f.y,
      x: f.x,
      y: f.y,
      sx: f.x,
      sy: f.y,
      side: COLLEAGUES[f.k].boss ? 0 : (own(f.id) - 0.5) * 0.46,
      turn: Math.atan2(f.dx, f.dy),
      phase: own(f.id, 2) * TAU,
      flash: 0,
      squash: 0,
      seen: 0,
      dieIn: -1,
      dying: -1,
      track: f.track,
      d: f.d,
      v: 1,
      boxed: f.shield > 0,
      chill: 0,
      tall: gait(f.k).tall,
    };
    this.bodies.set(f.id, b);
    return b;
  }

  private look(t: Tower): Look {
    let l = this.looks.get(t.id);
    if (!l) this.looks.set(t.id, (l = { aim: 0, want: 0, kick: 0, pop: 1, spin: own(t.id) * 6, open: 0 }));
    return l;
  }

  // ---------------------------------------------------------------- what happened

  events(list: Ev[]): void {
    for (const e of list) this.event(e);
  }

  private event(e: Ev): void {
    const { fx, sound, g } = this;
    switch (e.t) {
      case 'spawn': {
        const f = g.foe(e.id);
        if (f) this.body(f);
        break;
      }
      case 'shot':
        this.shot(e);
        break;
      case 'kill': {
        const b = this.bodies.get(e.id);
        const f = (): void => this.down(e.id, e.k, b?.sx ?? e.x, b?.sy ?? e.y, e.pay);
        if (b) b.dieIn = e.after;
        else f();
        break;
      }
      case 'leak': {
        const b = this.bodies.get(e.id);
        this.bodies.delete(e.id);
        const [dx, dy] = g.level.desk;
        fx.number(`-${e.focus}`, dx + 0.5, 1.5, dy + 0.5, C.tomato, 0.44, 'focus');
        fx.bit('ring', dx + 0.5, 0.04, dy + 0.5, { life: 0.5, s0: 0.5, s1: 3.4, c: C.tomato, flat: true, a: 0.9 });
        fx.burst('paper', 10, b?.sx ?? dx, 0.9, b?.sy ?? dy, { speed: 2.2, up: 3.4, g: 6, size: 0.2, to: 0.16, life: 1.4, c: [C.white, C.cream], floor: true, spin: 9 });
        this.stage.addShake(Math.min(0.7, 0.16 + e.focus * 0.03));
        this.pulse = Math.min(1, this.pulse + 0.35 + e.focus * 0.02);
        sound.play('leak', { pan: this.pan(dx, dy), vol: Math.min(1, 0.6 + e.focus * 0.03) });
        this.onLeak?.(e.focus);
        break;
      }
      case 'gate':
        this.gate = 1;
        sound.play('gate', { pan: this.pan(e.x, e.y), vary: 0.02 });
        fx.bit('glow', e.x, 0.75, e.y + 0.4, { life: 0.4, s0: 0.5, s1: 0.8, c: C.screen, add: 1, a: 0.8 });
        break;
      case 'split':
        fx.burst('paper', 6, g.foe(e.id)?.x ?? 0, 0.8, g.foe(e.id)?.y ?? 0, { speed: 2, up: 2.6, g: 6, size: 0.18, to: 0.14, life: 1, c: [C.white], floor: true });
        break;
      case 'coffee':
      case 'claim': {
        const t = g.tower(e.by);
        if (!t) break;
        const l = this.look(t);
        l.kick = 1;
        const mine = t.owner === this.me || g.s.shared;
        if (e.t === 'claim' || !e.pot) fx.number(`+${Math.round(e.n)}`, t.x, 1.25, t.y, mine ? C.mustard : C.grey, e.t === 'claim' ? 0.42 : 0.3, 'cup');
        fx.burst('puff', 4, t.x, 0.95, t.y, { speed: 0.12, up: 0.5, size: 0.16, to: 0.4, life: 1.1, c: [C.white], a: 0.5, drag: 0.6, spin: 1 });
        sound.play(e.t === 'claim' ? 'sell' : 'coffee', { pan: this.pan(t.x, t.y), vol: e.t === 'claim' ? 1 : 0.5 });
        break;
      }
      case 'salary':
        this.wait(0.35, () => sound.play('coffee', { vol: 0.5 }));
        break;
      case 'placed':
        fx.burst('puff', 9, e.x, 0.08, e.y, { speed: 1.6, up: 0.4, size: 0.24, to: 0.5, life: 0.5, c: [C.cream], a: 0.7, drag: 4, spin: 2 });
        fx.bit('ring', e.x, 0.03, e.y, { life: 0.3, s0: 0.5, s1: 1.9, c: C.white, flat: true, a: 0.8 });
        this.stage.addShake(0.12);
        sound.play('place', { pan: this.pan(e.x, e.y), vol: e.player === this.me ? 1 : 0.5 });
        break;
      case 'upgraded': {
        const t = g.tower(e.by);
        if (t) this.look(t).pop = 0.55;
        const top = t ? Math.max(...t.tiers) : 1;
        fx.burst('star', 5 + top * 3, e.x, 0.9, e.y, { speed: 1.4, up: 2.4, g: 4, size: 0.14 + top * 0.02, to: 0.04, life: 0.8, c: [C.mustard, C.cream], add: 0.6, spin: 5 });
        fx.bit('ring', e.x, 0.03, e.y, { life: 0.4, s0: 0.4, s1: 1.8 + top * 0.3, c: C.mustard, flat: true, a: 0.9 });
        if (top >= 4) {
          this.stage.addShake(0.35);
          fx.burst('confetti', 26, e.x, 1.1, e.y, { speed: 2.4, up: 4.6, g: 6, size: 0.13, to: 0.1, life: 1.7, c: [C.tomato, C.mustard, C.petrol, C.cream, C.pink], floor: true, spin: 14 });
        }
        sound.play('upgrade', { pan: this.pan(e.x, e.y), rate: 1 + (top - 1) * 0.06, vary: 0, vol: e.player === this.me ? 1 : 0.5 });
        break;
      }
      case 'sold':
        this.looks.delete(e.by);
        fx.burst('puff', 10, e.x, 0.5, e.y, { speed: 1.2, up: 0.8, size: 0.34, to: 0.7, life: 0.55, c: [C.cream, C.white], a: 0.9, drag: 3, spin: 2 });
        sound.play('sell', { pan: this.pan(e.x, e.y) });
        break;
      case 'pulse': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).kick = 1;
        fx.bit('wave', t.x, 0.05, t.y, { life: 0.55, s0: 0.4, s1: e.r * 2.1, c: e.stun ? C.mustard : C.sky, flat: true, a: 0.75 });
        fx.burst('note', 5, t.x, 0.9, t.y, { speed: 1.5, up: 1.2, size: 0.26, to: 0.2, life: 0.9, c: [C.cream, C.mustard], drag: 1.5, spin: 1.5 });
        sound.play('pulse', { pan: this.pan(t.x, t.y), vol: 0.7 });
        break;
      }
      case 'ability': {
        const t = g.tower(e.by);
        if (!t) break;
        fx.bit('wave', t.x, 0.05, t.y, { life: 0.6, s0: 0.5, s1: Math.min(e.r, 12) * 2.1, c: C.tomato, flat: true, a: 1 });
        fx.bit('glow', t.x, 0.8, t.y, { life: 0.4, s0: 1.4, s1: 3, c: C.cream, add: 1, a: 0.9 });
        this.stage.addShake(0.16);
        sound.play('zap', { pan: this.pan(t.x, t.y), vol: 0.8 });
        break;
      }
      case 'tacks': {
        const p = g.s.piles.find((q) => q.id === e.pile);
        const t = g.tower(e.by);
        if (!p || !t) break;
        this.look(t).kick = 1;
        this.look(t).want = Math.atan2(p.x - t.x, p.y - t.y);
        fx.burst('spark', 3, p.x, 0.1, p.y, { speed: 0.8, up: 0.8, size: 0.09, to: 0.02, life: 0.3, c: [C.white, C.mustard] });
        break;
      }
      case 'smash':
        fx.bit('wave', e.x, 0.05, e.y, { life: 0.45, s0: 0.3, s1: e.r * 2.3, c: C.cream, flat: true, a: 1 });
        fx.burst('chip', 14, e.x, 0.2, e.y, { speed: 2.8, up: 3.4, g: 8, size: 0.15, to: 0.12, life: 1, c: [C.cream, C.grey, C.tomato], floor: true, spin: 12 });
        fx.burst('puff', 8, e.x, 0.1, e.y, { speed: 2, up: 0.5, size: 0.35, to: 0.7, life: 0.5, c: [C.cream], a: 0.7, drag: 4 });
        this.stage.addShake(0.42);
        if (g.tower(e.by)) this.look(g.tower(e.by)!).kick = 1;
        sound.play('smash', { pan: this.pan(e.x, e.y) });
        break;
      case 'roll': {
        const t = g.tower(e.by);
        if (t) sound.play('roll', { pan: this.pan(t.x, t.y) });
        break;
      }
      case 'lob': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).kick = 1;
        this.look(t).want = Math.atan2(e.x - t.x, e.y - t.y);
        this.flying.push({ item: 'items/tomato', x: t.x, y: 1, z: t.y, fx: t.x, fy: 1, fz: t.y, to: 0, tx: e.x, tz: e.y, t: 0, len: e.fly, arc: 2.6, spin: 9, land: () => undefined });
        sound.play('lob', { pan: this.pan(t.x, t.y) });
        break;
      }
      case 'boom':
        fx.bit('splat', e.x, 0.03, e.y, { life: 2.6, s0: e.r * 1.3, s1: e.r * 1.6, c: C.tomato, flat: true, a: 0.75, rot: own(g.s.tick) * 6 });
        fx.burst('drop', 16, e.x, 0.3, e.y, { speed: 2.6, up: 3.6, g: 8, size: 0.2, to: 0.1, life: 0.8, c: [C.tomato, [0.7, 0.16, 0.08]], floor: true, spin: 6 });
        fx.bit('wave', e.x, 0.05, e.y, { life: 0.35, s0: 0.3, s1: e.r * 2.3, c: C.tomato, flat: true, a: 0.9 });
        this.stage.addShake(0.2);
        sound.play('splat', { pan: this.pan(e.x, e.y) });
        break;
      case 'phase': {
        const b = this.bodies.get(e.id);
        if (!b) break;
        b.squash = 0.35;
        fx.bit('wave', b.sx, 0.05, b.sy, { life: 0.7, s0: 0.5, s1: 6, c: C.tomato, flat: true, a: 1 });
        fx.burst('bang', 3, b.sx, b.tall + 0.4, b.sy, { speed: 0.7, up: 1.4, size: 0.4, to: 0.3, life: 0.9, c: [C.tomato], spin: 1 });
        this.stage.addShake(0.5);
        sound.play('boss', { vol: 0.55, rate: 1.12 });
        break;
      }
      case 'calls':
      case 'puff': {
        const b = this.bodies.get(e.id);
        if (!b) break;
        b.squash = 0.18;
        if (e.t === 'puff') {
          fx.burst('puff', 12, b.sx, 1, b.sy, { speed: 1.2, up: 0.4, size: 0.5, to: 1.4, life: 2, c: [C.grey, C.white], a: 0.5, drag: 1.5, spin: 1 });
          sound.play('puff', { pan: this.pan(b.sx, b.sy) });
        } else fx.bit('bang', b.sx + 0.3, b.tall + 0.3, b.sy, { life: 0.7, vy: 0.5, s0: 0.42, s1: 0.36, c: C.mustard });
        break;
      }
      case 'cry': {
        const b = this.bodies.get(e.id);
        if (!b) break;
        fx.bit('wave', b.sx, 0.05, b.sy, { life: 0.8, s0: 0.5, s1: e.r * 2, c: C.sky, flat: true, a: 1 });
        fx.burst('drop', 14, b.sx, 1.2, b.sy, { speed: 2.2, up: 2.8, g: 6, size: 0.2, to: 0.1, life: 0.9, c: [C.sky], floor: true });
        this.stage.addShake(0.25);
        sound.play('cry', { pan: this.pan(b.sx, b.sy) });
        break;
      }
      case 'heal': {
        const b = this.bodies.get(e.id);
        if (!b) break;
        fx.bit('wave', b.sx, 0.05, b.sy, { life: 0.6, s0: 0.4, s1: e.r * 2, c: C.pink, flat: true, a: 0.8 });
        fx.burst('heart', 4, b.sx, 1, b.sy, { speed: 1.2, up: 1.3, size: 0.2, to: 0.14, life: 0.9, c: [C.pink, C.tomato], spin: 1 });
        sound.play('heal', { pan: this.pan(b.sx, b.sy), vol: 0.7 });
        break;
      }
      case 'swept': {
        const b = this.bodies.get(e.id);
        if (b) fx.burst('spark', 6, b.sx, 0.2, b.sy, { speed: 1.8, up: 1.2, size: 0.12, to: 0.04, life: 0.5, c: [C.mustard, C.white] });
        break;
      }
      case 'mopped': {
        const t = g.tower(e.by);
        if (t) fx.burst('drop', 10, t.x, 0.5, t.y, { speed: 1.4, up: 2, g: 5, size: 0.18, to: 0.1, life: 0.8, c: [C.sky], floor: true });
        break;
      }
      case 'collapse':
        fx.burst('paper', 40, this.bodies.get(e.id)?.sx ?? 0, 1, this.bodies.get(e.id)?.sy ?? 0, { speed: 3.4, up: 5, g: 6, size: 0.2, to: 0.18, life: 2, c: [C.white, C.cream, C.pink], floor: true, spin: 9 });
        this.stage.addShake(0.8);
        break;
      case 'cad':
        this.freeze = 1;
        this.stage.addShake(0.75);
        sound.play('cad');
        break;
      case 'boxes':
        fx.burst('chip', 18, e.tx + 0.5, 0.6, e.ty + 0.5, { speed: 2.2, up: 3, g: 7, size: 0.24, to: 0.2, life: 1, c: [C.cork], floor: true, spin: 8 });
        sound.play('clank', { pan: this.pan(e.tx, e.ty) });
        break;
      case 'pizza':
      case 'phone':
        fx.number(e.n ? `+${Math.round(e.n)}` : '!', e.tx + 0.5, 1.3, e.ty + 0.5, e.n ? C.mustard : C.tomato, 0.4, e.n ? 'cup' : undefined);
        sound.play(e.n ? 'solved' : 'refuse');
        break;
      case 'solved':
        if (e.player === this.me) sound.play('solved');
        break;
      default:
        break;
    }
  }

  private shot(e: Extract<Ev, { t: 'shot' }>): void {
    const t = this.g.tower(e.by);
    const b = this.bodies.get(e.foe);
    const k = t?.k ?? 'autoreply';
    const look = SHOT[k];
    const { fx, sound } = this;
    if (t) {
      const l = this.look(t);
      if (e.how === 'shot') {
        l.want = Math.atan2(e.x - t.x, e.y - t.y);
        if (l.kick < 0.5) sound.play(look.sound, { pan: this.pan(t.x, t.y), vol: 0.85 });
        l.kick = 1;
      }
    }
    const land = (): void => {
      const x = b?.sx ?? e.x;
      const z = b?.sy ?? e.y;
      if (e.blocked) {
        fx.bit('shield', x, 0.85, z, { life: 0.35, s0: 0.3, s1: 0.5, c: C.white, a: 0.9 });
        fx.burst('spark', 2, x, 0.8, z, { speed: 1.6, up: 1, size: 0.12, to: 0.03, life: 0.25, c: [C.white] });
        sound.play('clank', { pan: this.pan(x, z), vol: 0.5 });
        return;
      }
      if (b) {
        b.flash = 1;
        b.squash = Math.max(b.squash, 0.09);
      }
      const big = e.dmg >= 8;
      fx.burst(look.bits, big ? 6 : 2, x, 0.8, z, { speed: big ? 2.2 : 1.3, up: big ? 2.4 : 1.6, g: 5, size: 0.13, to: 0.1, life: 0.7, c: look.c, floor: true });
      fx.bit('spark', x, 0.8, z, { life: 0.14, s0: 0.22, s1: big ? 1 : 0.55, c: big ? C.cream : C.mustard, add: 1, rot: own(e.foe + this.time) * 6 });
      if (e.how === 'chair') sound.play('knock', { pan: this.pan(x, z) });
      else if (e.how === 'tack') sound.play('tack', { pan: this.pan(x, z), vol: 0.6 });
      else if (e.how === 'shot' || e.how === 'hop') sound.play('hit', { pan: this.pan(x, z), vol: big ? 1 : 0.6 });
      if (big && e.how === 'shot') this.stage.addShake(0.05);
    };
    if (e.fly <= 0 || !look.item || !t) return land();
    const a = Math.atan2(e.x - e.fx, e.y - e.fy);
    const hop = e.how === 'hop';
    // A hop leaves when the letter before it has landed.
    const from = { x: hop ? e.fx : e.fx + Math.sin(a) * look.r, y: hop ? 0.8 : look.y, z: hop ? e.fy : e.fy + Math.cos(a) * look.r };
    const own4 = Math.max(...t.tiers) >= 3 && look.item4 ? look.item4 : look.item;
    const dist = Math.hypot(e.x - e.fx, e.y - e.fy);
    const len = Math.max(0.05, hop ? Math.min(e.fly, dist / 16 + 0.03) : e.fly);
    this.wait(hop ? e.fly - len : 0, () => {
      this.flying.push({ item: `items/${own4}`, ...from, fx: from.x, fy: from.y, fz: from.z, to: e.foe, tx: e.x, tz: e.y, t: 0, len, arc: (look.arc ?? 0) * Math.min(1, dist / 3), streak: look.streak, spin: look.arc ? 8 : 0, land });
      if (!hop) fx.bit('glow', from.x, from.y, from.z, { life: 0.1, s0: 0.45, s1: 0.75, c: C.cream, add: 1, a: 0.6 });
    });
  }

  /** Answered. People hop, a tick appears, and they are gone in a flurry of paper. */
  private down(id: number, k: string, x: number, z: number, pay: number): void {
    const { fx } = this;
    const b = this.bodies.get(id);
    const boss = COLLEAGUES[k].boss !== undefined;
    if (b) {
      b.dying = 0;
      b.dieIn = -1;
      b.flash = 1;
    }
    if (pay > 0) fx.number(`+${pay < 1 ? 1 : Math.round(pay)}`, x, 1.45, z, C.mustard, boss ? 0.5 : 0.24, 'cup');
    fx.burst('puff', boss ? 20 : 5, x, 0.5, z, { speed: boss ? 2.4 : 1.1, up: 0.7, size: 0.3, to: boss ? 1 : 0.65, life: boss ? 0.9 : 0.5, c: [C.white, C.cream], a: 0.9, drag: 3, spin: 2 });
    fx.burst('paper', boss ? 50 : 6, x, 0.8, z, { speed: boss ? 4 : 2, up: boss ? 6 : 3, g: 6, size: 0.17, to: 0.14, life: boss ? 2.2 : 1.2, c: [C.white, C.cream, C.pink], floor: true, spin: 9 });
    fx.bit('ring', x, 0.03, z, { life: 0.35, s0: 0.3, s1: boss ? 6 : 1.6, c: C.white, flat: true, a: 0.7 });
    fx.bit('check', x, 1.3, z, { life: 0.5, vy: 0.6, s0: 0.2, s1: 0.42, c: C.screen, a: 1 });
    if (boss) {
      fx.burst('confetti', 60, x, 1.2, z, { speed: 4, up: 7, g: 6, size: 0.15, to: 0.12, life: 2.6, c: [C.tomato, C.mustard, C.petrol, C.cream, C.pink], floor: true, spin: 14 });
      this.stage.addShake(1);
      this.sound.play('win', { vol: 0.5 });
    }
    this.sound.play('pop', { pan: this.pan(x, z), vol: boss ? 1 : 0.8, vary: 0.02 });
  }

  // ---------------------------------------------------------------- the picture

  /** `alpha`: how far we are between two ticks. `dt`: seconds of play, `real`: seconds on your watch. */
  draw(alpha: number, dt: number, real: number, o: Shown): void {
    const { g } = this;
    this.time += dt;
    if (this.later.length) {
      const due = this.later.filter((l) => (l.t -= dt) <= 0);
      this.later = this.later.filter((l) => l.t > 0);
      for (const l of due) l.f();
    }
    this.freeze = Math.max(0, this.freeze - real * 1.2);
    this.pulse = Math.max(0, this.pulse - real * 1.5);
    const low = g.s.focus / g.s.focusMax;
    const worry = g.s.phase === 'running' && low < 0.25 && !calm() ? 0.18 + 0.1 * Math.sin(this.time * 4) : 0;
    if (this.freeze > 0) this.stage.setPulse(this.freeze * 0.8, [0.55, 0.75, 0.85]);
    else this.stage.setPulse(Math.max(this.pulse * 0.7, worry), [0.75, 0.12, 0.06]);

    this.people(alpha, dt);
    this.towers(dt, o);
    this.things(dt);
    this.floor(dt);
    this.fly(dt);
  }

  private people(alpha: number, dt: number): void {
    const { g, pup, fx } = this;
    const alive = new Set<number>();
    const place = (b: Body, x: number, y: number, dx: number, dy: number, v: number): void => {
      b.v = v;
      b.phase += v * dt * gait(b.k).step;
      b.x = x;
      b.y = y;
      const side = b.side * Math.min(1, Math.max(0, b.d) / 1.5);
      const tx = x - dy * side;
      const ty = y + dx * side;
      // Cut corners softly instead of snapping to the new side.
      const k = b.seen < 0.05 ? 1 : 1 - Math.exp(-dt * 14);
      b.sx += (tx - b.sx) * k;
      b.sy += (ty - b.sy) * k;
      if (v > 0.01) b.turn += near(Math.atan2(dx, dy), b.turn) * Math.min(1, dt * 11);
    };
    for (const f of g.s.foes) {
      const b = this.bodies.get(f.id) ?? this.body(f);
      alive.add(f.id);
      const moved = Math.hypot(f.x - b.px, f.y - b.py);
      b.d = f.d;
      b.track = f.track;
      const jump = moved > 1;
      place(b, jump ? f.x : b.px + (f.x - b.px) * alpha, jump ? f.y : b.py + (f.y - b.py) * alpha, f.dx, f.dy, jump ? 0 : moved / DT);
      if (b.boxed && f.shield <= 0) {
        b.boxed = false;
        b.squash = 0.3;
        fx.burst('chip', 16, b.sx, 0.8, b.sy, { speed: 2.4, up: 3, g: 7, size: 0.2, to: 0.16, life: 1, c: [C.cork, C.cream], floor: true, spin: 9 });
        fx.burst('paper', 12, b.sx, 0.9, b.sy, { speed: 2.4, up: 3.6, g: 5, size: 0.18, to: 0.15, life: 1.5, c: [C.white, C.cream], floor: true, spin: 8 });
        this.stage.addShake(0.15);
        this.sound.play('smash', { vol: 0.5, rate: 1.4, pan: this.pan(b.sx, b.sy) });
      }
      if (f.shield > 0) b.boxed = true;
    }
    for (const b of this.bodies.values()) {
      const f = alive.has(b.id) ? g.foe(b.id) : undefined;
      b.seen += dt;
      b.flash = Math.max(0, b.flash - dt * 7);
      b.squash = Math.max(0, b.squash - dt * 0.9);
      if (!f && b.dying < 0) {
        // The letter is still on its way: walk on until it lands.
        if (b.dieIn < 0) {
          this.bodies.delete(b.id);
          continue;
        }
        b.dieIn -= dt;
        b.d += b.v * dt;
        const p = trackAt(g.board.tracks[b.track], b.d, this.at);
        place(b, p.x, p.y, p.dx, p.dy, b.v);
        if (b.dieIn <= 0) this.down(b.id, b.k, b.sx, b.sy, 0);
      }
      const def = COLLEAGUES[b.k];
      const boss = def.boss !== undefined;
      const kind = `people/${b.k}/${b.boxed ? '100' : '000'}`;
      const size = gait(b.k).scale;
      if (b.dying >= 0) {
        b.dying += dt * (boss ? 0.8 : 3);
        if (b.dying >= 1) {
          this.bodies.delete(b.id);
          continue;
        }
        const t = b.dying;
        pup.add(kind, { x: b.sx, y: Math.sin(t * Math.PI * 0.8) * 0.5, z: b.sy, turn: b.turn + t * 7, phase: b.phase, flash: 0.6 * (1 - t), scale: size * (1 - t * t * t), squash: -0.15 * Math.sin(t * Math.PI) });
        continue;
      }
      const gt = gait(b.k);
      const stunned = (f?.stunT ?? 0) > 0;
      const slowed = f ? f.aura < 1 || f.slowT > 0 : false;
      b.chill += ((stunned ? (this.freeze > 0 ? 1 : 0.55) : slowed ? 0.3 : 0) - b.chill) * Math.min(1, dt * 9);
      const ghost = def.hidden && !f?.shown;
      const enter = Math.min(1, b.seen * 3);
      const nervous = g.rush > 1.15 ? 0.1 : 0;
      pup.add(kind, {
        x: b.sx,
        y: 0,
        z: b.sy,
        turn: b.turn + (stunned ? Math.sin(this.time * 3 + b.id) * 0.12 : 0),
        phase: b.phase,
        stride: Math.min(1, b.v * 0.9),
        flash: b.flash * 0.55,
        squash: b.squash * Math.cos(b.squash * 30) * 0.8,
        lean: stunned ? -0.05 : gt.lean + nervous + (f && f.haste > 1.1 ? 0.08 : 0),
        chill: b.chill,
        fade: ghost ? 0.55 : 1 - enter,
        spin: this.time * 1.4,
        scale: size,
      });
      fx.now('blob', b.sx, 0.012, b.sy, gt.wide, C.ink, (ghost ? 0.2 : 0.42) * enter, { flat: true });
      if (!f) continue;
      this.marks(b, f, stunned, ghost ?? false, boss);
    }
  }

  /** What hangs over somebody's head. */
  private marks(b: Body, f: Foe, stunned: boolean, ghost: boolean, boss: boolean): void {
    const { fx } = this;
    const top = b.tall + 0.24;
    if (f.hp < f.max - 0.01 || f.shield > 0) {
      const w = boss ? 1.3 : 0.56;
      const h = boss ? 0.13 : 0.075;
      this.bar(b.sx, top, b.sy, w, h, f.hp / f.max, boss ? C.tomato : f.hp / f.max > 0.5 ? C.leaf : f.hp / f.max > 0.25 ? C.mustard : C.tomato, f.shieldMax > 0 ? f.shield / f.shieldMax : 0);
    }
    if (stunned) fx.now(this.freeze > 0 || b.chill > 0.8 ? 'clock' : 'note', b.sx + 0.05 * Math.sin(this.time * 5 + b.id), top + 0.26, b.sy, 0.24, C.cream, 0.95);
    if (ghost) fx.now('eye', b.sx, top + 0.2, b.sy, 0.27, C.white, 0.55 + 0.3 * Math.sin(this.time * 4 + b.id));
    const def = COLLEAGUES[b.k];
    if (def.silence && !stunned && this.g.onFloor(f)) {
      const t = (this.time * 0.8 + own(b.id)) % 1;
      fx.now('wave', b.sx, 0.03, b.sy, def.silence * 2 * (0.4 + 0.6 * t), C.pink, 0.5 * (1 - t), { flat: true });
    }
    if (def.taunt && this.g.onFloor(f)) fx.now('dash', b.sx, 0.03, b.sy, def.taunt * 2, C.tomato, 0.4, { flat: true, rot: this.time * 0.3 });
    const smoke = def.boss?.smoke;
    if (smoke && own(Math.floor(this.time * 20) + b.id) < 0.3) fx.bit('puff', b.sx + (own(this.time) - 0.5) * 2, 0.6, b.sy + (own(this.time, 3) - 0.5) * 2, { life: 1.6, s0: 0.5, s1: 1.3, vy: 0.3, c: C.grey, a: 0.3, rise: 0.3 });
  }

  /** A bar over somebody or something, always flat to the screen. */
  bar(x: number, y: number, z: number, w: number, h: number, part: number, c: RGB, shield = 0): void {
    const { fx } = this;
    const m = this.stage.camera.matrixWorld.elements;
    const line = (from: number, to: number, hh: number, col: RGB, a: number, up = 0, front = 0): void => {
      const len = Math.max(0.001, to - from);
      const mid = (from + to) / 2 - w / 2;
      const s = len / hh;
      // The atlas square can only be stretched 7.9 times.
      const n = Math.ceil(s / 7.5);
      for (let i = 0; i < n; i++) {
        const k = mid + (i - (n - 1) / 2) * (len / n);
        fx.now('bar', x + m[0] * k, y + up + m[1] * k, z + m[2] * k, hh * 1.03, col, a, { stretch: Math.max(1.01, len / n / hh), near: 0.2 + front });
      }
    };
    const e = h * 0.35;
    line(-e, w + e, h + e * 2, C.ink, 0.85);
    if (part > 0) line(0, w * Math.min(1, part), h, c, 1, 0, 0.02);
    if (shield > 0) line(0, w * Math.min(1, shield), h * 0.8, C.sky, 1, h * 1.3, 0.02);
  }

  private towers(dt: number, o: Shown): void {
    const { g, pup, fx } = this;
    for (const t of g.s.towers) {
      const l = this.look(t);
      const def = TOWERS[t.k];
      l.aim += near(l.want, l.aim) * Math.min(1, dt * 14);
      l.kick = Math.max(0, l.kick - dt * 5);
      l.pop = Math.max(0, l.pop - dt * 1.6);
      if (!t.quiet) l.spin += dt * (def.role === 'zone' ? 9 : 1.6);
      const top = g.board.tops[t.ty * g.board.w + t.tx];
      const bounce = l.pop > 0 ? Math.sin(l.pop * 14) * l.pop * 0.28 : 0;
      let { x, y } = t;
      if (def.role === 'chair' && t.roll > 0) {
        x += DIRS[t.dir][0] * t.roll;
        y += DIRS[t.dir][1] * t.roll;
      }
      const lit = o.picked === t.id ? 0.04 : o.hover === t.id ? 0.03 : 0;
      pup.add(`towers/${t.k}/${t.tiers.join('')}`, {
        x,
        y: top,
        z: y,
        turn: def.role === 'chair' ? Math.atan2(DIRS[t.dir][0], DIRS[t.dir][1]) : 0,
        aim: l.aim,
        kick: l.kick,
        squash: l.kick * -0.05 + bounce,
        spin: l.spin + (t.rolling ? t.roll * 4 : 0),
        open: l.kick,
        chill: t.quiet ? 0.75 : 0,
        flash: lit,
        scale: (top > 0 ? 0.92 : 1.08) * (1 - Math.max(0, l.pop - 0.75) * 2.4),
      });
      fx.now('blob', x, top + 0.012, y, 1.35, C.ink, 0.45, { flat: true });
      const head = top + 1.35;
      if (t.quiet) {
        const icon = t.quiet === 'net' ? 'wifi' : t.quiet === 'cry' ? 'drop' : t.quiet === 'audit' ? 'eye' : t.quiet === 'phone' ? 'bang' : 'note';
        fx.now(icon, x, head, y, 0.36, C.tomato, 0.7 + 0.3 * Math.sin(this.time * 6));
        fx.now('cross', x + 0.13, head - 0.1, y, 0.2, C.white, 0.9, { near: 0.2 });
      } else if (t.mop > 0) fx.now('drop', x, head, y, 0.34, C.sky, 0.9);
      else if (t.idle) fx.now(t.idle === 'hidden' ? 'eye' : 'cross', x, head, y, 0.3, C.cream, 0.5 + 0.3 * Math.sin(this.time * 3));
      else if (t.pot >= 1) {
        const bank = g.stats(t).bank;
        if (bank && t.pot > bank.cap * 0.5) fx.now('cup', x, head + 0.06 * Math.sin(this.time * 4), y, 0.36, C.mustard, 1);
      }
      // In a team: whose is it?
      if (g.s.players > 1) fx.now('ring', x, top + 0.02, y, 1.25, PLAYER[t.owner], t.owner === this.me ? 0.95 : 0.6, { flat: true });
    }
  }

  /** Tacks, the keyboard across the walkway, burning tomatoes, smoke. */
  private things(dt: number): void {
    const { g, pup, fx } = this;
    for (const p of g.s.piles) {
      const low = p.life < 3 ? 0.5 + 0.5 * Math.sin(this.time * 10) : 1;
      if (low > 0.2) pup.add('items/tacks', { x: p.x, y: 0.005, z: p.y, turn: own(p.id) * 6, scale: 0.6 + 0.5 * (p.left / p.of) });
    }
    for (const b of g.s.bars) {
      pup.add('items/keyboard', { x: b.x, y: 0.02, z: b.y, turn: Math.atan2(b.dx, b.dy), scale: 1.25 });
      fx.now('blob', b.x, 0.01, b.y, 1.5, C.ink, 0.4, { flat: true });
      this.bar(b.x, 0.55, b.y, 0.7, 0.07, b.hp / b.max, C.sky);
    }
    for (const c of g.s.craters) {
      fx.now('splat', c.x, 0.025, c.y, c.r * 1.7, C.tomato, 0.5 * Math.min(1, c.life), { flat: true });
      if (Math.random() < dt * 9) fx.bit('puff', c.x + (Math.random() - 0.5) * c.r, 0.1, c.y + (Math.random() - 0.5) * c.r, { life: 0.8, s0: 0.16, s1: 0.36, vy: 0.7, c: C.mustard, a: 0.5, add: 0.4 });
    }
    for (const c of g.s.clouds) {
      const a = Math.min(1, c.life / 1.5) * 0.42;
      for (let i = 0; i < 7; i++) {
        const r = c.r * 0.62 * Math.sqrt(own(i + c.x * 7));
        const w = own(i, 3) * TAU + this.time * 0.12;
        fx.now('puff', c.x + Math.sin(w) * r, 0.45 + own(i, 5) * 0.5, c.y + Math.cos(w) * r, c.r * 0.95, C.grey, a, { rot: w });
      }
      fx.now('dash', c.x, 0.03, c.y, c.r * 2, C.grey, 0.35, { flat: true });
    }
    const h = g.s.hazard;
    if (h.on && h.tx >= 0) {
      const kind = g.level.hazard!.kind;
      const y = g.board.tops[h.ty * g.board.w + h.tx];
      const wob = Math.sin(this.time * 26) * 0.12 * (Math.sin(this.time * 4) > -0.2 ? 1 : 0);
      if (kind === 'pizza') {
        pup.add('movers/pizza', { x: h.tx + 0.5, y, z: h.ty + 0.5, turn: 0.3, scale: 1.2 });
        fx.now('glow', h.tx + 0.5, y + 0.4, h.ty + 0.5, 2.4 + 0.3 * Math.sin(this.time * 4), C.mustard, 0.5, { add: 1 });
      } else if (kind === 'phone') {
        fx.now('bang', h.tx + 0.5 + wob, y + 1.75, h.ty + 0.5, 0.7, C.tomato, 1);
        fx.now('ring', h.tx + 0.5, y + 0.05, h.ty + 0.5, 0.8 + ((this.time * 1.5) % 1), C.tomato, 1 - ((this.time * 1.5) % 1), { flat: true });
      }
    }
    if (g.s.glow) fx.now('glow', g.s.glow.x, 0.4, g.s.glow.y, g.s.glow.r * 2, C.mustard, 0.35, { add: 1 });
    for (const i of g.s.booked) {
      const x = (i % g.board.w) + 0.5;
      const z = Math.floor(i / g.board.w) + 0.5;
      fx.now('cross', x, g.board.tops[i] + 0.03, z, 0.5, C.tomato, 0.75, { flat: true });
    }
  }

  private floor(dt: number): void {
    const { g, pup } = this;
    this.gate = Math.max(0, this.gate - dt * 2.2);
    this.door += dt * 0.7;
    for (const m of g.level.movers ?? []) pup.add(`movers/${m.m}`, { x: m.x, y: 0, z: m.y, turn: ((m.t ?? 0) * -Math.PI) / 2, spin: this.door, open: Math.min(1, this.gate * 1.6) });
    g.level.look.doors.forEach((d, i) => {
      if (d.kind !== 'double' && d.kind !== 'boss' && d.kind !== 'home') return;
      const along = d.side === 'n' || d.side === 's';
      const x = along ? d.at : d.side === 'w' ? 0 : g.level.w;
      const z = along ? (d.side === 'n' ? 0 : g.level.h) : d.at;
      let near = false;
      for (const b of this.bodies.values()) near ||= Math.abs(b.sx - x) + Math.abs(b.sy - z) < 1.9;
      const was = this.doors[i] ?? 0;
      const now = (this.doors[i] = near ? Math.min(1, was + dt * 5) : Math.max(0, was - dt * 1.6));
      if (near && was === 0) this.sound.play('gate', { pan: this.pan(x, z), rate: 0.5, vol: 0.5 });
      pup.add(`movers/door_${d.kind}`, { x, y: 0, z, turn: { n: 0, w: Math.PI / 2, e: -Math.PI / 2, s: Math.PI }[d.side], open: now });
    });
    this.closed += ((g.blindsDown ? 1 : 0) - this.closed) * Math.min(1, dt * 7);
    for (const b of this.blinds) pup.add('movers/blind', { x: b.x, y: 0, z: b.z, turn: b.turn, open: this.closed });
    for (const i of this.boxes) {
      if (g.s.cleared.includes(i)) continue;
      const n = Math.floor(own(i, 7) * 3);
      pup.add(`movers/boxes${n}`, { x: (i % g.board.w) + 0.5, y: 0, z: Math.floor(i / g.board.w) + 0.5, turn: (Math.floor(own(i, 9) * 4) * Math.PI) / 2 + (own(i, 11) - 0.5) * 0.2 });
    }
    pup.add('movers/yourdesk', { x: g.level.desk[0] + 0.5, y: 0, z: g.level.desk[1] + 0.5, turn: ((g.level.deskTurn ?? 0) * -Math.PI) / 2 });
  }

  private fly(dt: number): void {
    const { pup, fx } = this;
    const keep: Flying[] = [];
    for (const m of this.flying) {
      m.t += dt;
      const b = m.to ? this.bodies.get(m.to) : undefined;
      if (b) {
        m.tx = b.sx;
        m.tz = b.sy;
      }
      const k = Math.min(1, m.t / m.len);
      if (k >= 1) {
        m.land();
        continue;
      }
      m.x = m.fx + (m.tx - m.fx) * k;
      m.z = m.fz + (m.tz - m.fz) * k;
      m.y = m.fy + ((m.to ? 0.78 : 0.1) - m.fy) * k + Math.sin(k * Math.PI) * m.arc;
      const turn = Math.atan2(m.tx - m.fx, m.tz - m.fz);
      pup.add(m.item, { x: m.x, y: m.y, z: m.z, turn, spin: m.spin ? m.t * m.spin : Math.sin(m.t * 40) * 0.25 });
      if (m.streak) fx.bit('glow', m.x, m.y, m.z, { life: 0.16, s0: 0.3, s1: 0.05, c: m.streak, add: 1, a: 0.8 });
      if (m.arc > 1) fx.now('blob', m.x, 0.015, m.z, 0.5, C.ink, 0.35, { flat: true });
      keep.push(m);
    }
    this.flying = keep;
  }
}

export const PLAYER: readonly RGB[] = [
  [0.89, 0.3, 0.18],
  [0.1, 0.6, 0.62],
  [0.95, 0.68, 0.2],
  [0.55, 0.75, 0.32],
  [0.94, 0.6, 0.62],
  [0.38, 0.52, 0.85],
  [0.98, 0.95, 0.85],
  [0.62, 0.42, 0.28],
];
