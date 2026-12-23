// Draws a round: follows the simulation, smooths what jumps, and turns events into paper and noise.
import { DIRS, T } from '../sim/board';
import { COLLEAGUES } from '../sim/data/colleagues';
import { DT } from '../sim/economy';
import type { Game } from '../sim/game';
import { trackAt, type Spot } from '../sim/path';
import type { Crossing } from '../sim/data/level-types';
import type { Ev, Foe, Tower } from '../sim/state';
import { LOB_TIME, WIND_R } from '../sim/systems/towers';
import { FORK, TOWERS, modelKey, type Near } from '../sim/data/towers';
import type { Puppets } from '../render/puppets';
import { C, along, type Cell, type Fx, type RGB } from '../render/fx';
import { PLAYER } from './colours';
import type { Eyes } from '../render/stage';
import type { Sfx } from '../audio/sound';
import { calm } from '../ui/dom';
import { SHOT, gait, puddle, stamper, sticky, thrown } from './look';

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

/** The lift: how fast it goes, how far the steps are apart, and where they disappear behind the header. */
const LIFT_V = 0.75;
const LIFT_GAP = 1.75;
const LIFT_TOP = 1.72;
const LAMPLIGHT: RGB = [1, 0.72, 0.38];

/** The colour of help: faster, further, harder, or left in peace. */
export const HELP = (n: Near): RGB => (n.damage ? C.tomato : n.range ? C.cream : n.calm ? C.petrol : C.mustard);

/** Seconds a stamp hangs in the air, stays down, and is gone again. */
const DOWN = 0.07;
const STAYS = 0.16;
const GONE = 0.2;
/** And how long you can read what it said. */
const INK = 1.7;

const kindOf = (t: Tower): string => `towers/${t.k}/${modelKey(t.lv, t.line)}`;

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
  /** A receiver at the ear, for this many seconds. */
  call: number;
  /** The sticky note they are wearing. */
  note: string | null;
  /** A shot just bounced off: 1 and running down. */
  nag: number;
  /** Which of the two models: the box in both hands, the plant in front, wide awake. */
  other: boolean;
}

interface Look {
  aim: number;
  want: number;
  kick: number;
  pop: number;
  spin: number;
  open: number;
  /** The wind, once it is up to speed. */
  blow: number;
  /** Moved to another spot: from there, and how much of the way is left. */
  from: { x: number; y: number; left: number } | null;
  /** The parcel on top: seconds since it landed. Below zero it is still in the air. */
  box: number;
  /** Half Coffees from customers, until there is a whole one to show. */
  purse: number;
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
  /** Stamps coming down, and what they leave on the floor. */
  private stamps: { item: string; x: number; y: number; r: number; t: number; rot: number }[] = [];
  /** Who helps whom, worked out twice a second. */
  /** Point out what you can buy: for whoever plays, not on the title or in a film. */
  tips = false;
  /** Signs over people's heads. */
  signs = true;
  /** Signs grow when the floor is small on the screen: they have to stay readable on a phone. */
  big = 1;
  private readonly ups = new Set<number>();
  private lapse = 0;
  private links: { from: Tower; to: Tower; near: Near }[] = [];
  private linksT = 0;
  /** Sparks from a plug in a puddle. */
  private arcs: { x0: number; y0: number; z0: number; to: number; x: number; z: number; t: number; w: number }[] = [];
  private later: { t: number; f: () => void }[] = [];
  private time = 0;
  private gate = 0;
  private doors: number[] = [];
  private closed = 0;
  private readonly risen: number[] = [];
  /** Openings of the lift, and which way the steps go there. */
  private shafts: { x: number; z: number; dir: number }[] = [];
  /** Who is on a step right now. */
  private riding: { x: number; y: number }[] = [];
  private lifted = 0;
  private sorted = 0;
  private readonly ajar: number[] = [];
  private readonly bright: number[] = [];
  private blinds: { x: number; z: number; turn: number }[] = [];
  private boxes: number[] = [];
  private door = 0;
  private readonly at: Spot = { x: 0, y: 0, dx: 1, dy: 0 };
  /** Red edges after a leak. */
  private pulse = 0;
  private freeze = 0;
  private readonly seenPile = new Map<number, number>();
  /** Cups that are still on their way down: seconds. */
  private readonly drops = new Map<number, number>();
  /** The cat: a hop that dies out, and where she looks. */
  private hop = 0;
  private gaze = 0;
  onLeak: ((focus: number) => void) | null = null;

  constructor(
    private readonly g: Game,
    private readonly pup: Puppets,
    private readonly fx: Fx,
    private readonly stage: Eyes,
    private readonly sound: Noise,
    private readonly me = 0,
  ) {
    for (const d of g.level.rides ? g.level.decor : []) {
      if (d.p === 'paternoster') this.shafts.push({ x: d.x + 0.5, z: d.y + 0.55, dir: 1 }, { x: d.x + 1.5, z: d.y + 0.55, dir: -1 });
      if (d.p === 'lift_core') this.shafts.push({ x: d.x + 0.5, z: d.y + 0.55, dir: 1 });
    }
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
      call: 0,
      note: null,
      nag: 0,
      other: false,
    };
    this.bodies.set(f.id, b);
    return b;
  }

  private look(t: Tower): Look {
    let l = this.looks.get(t.id);
    if (!l) this.looks.set(t.id, (l = { aim: 0, want: 0, kick: 0, pop: 1, spin: own(t.id) * 6, open: 0, blow: 0, from: null, purse: 0, box: 0 }));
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
      case 'cat': {
        const b = this.bodies.get(e.id);
        const c = this.catAt;
        this.hop = 1;
        this.down(e.id, e.k, b?.sx ?? e.x, b?.sy ?? e.y, 0);
        for (let i = 0; i < 7; i++) this.wait(i * 0.07, () => fx.bit('heart', c.x + (Math.random() - 0.5) * 0.7, c.y + 0.6, c.z + (Math.random() - 0.5) * 0.4, { life: 1.3, vy: 0.9, s0: 0.12 * this.big, s1: 0.34 * this.big, c: i % 2 ? C.pink : C.tomato, a: 1 }));
        fx.bit('ring', c.x, 0.04, c.z, { life: 0.6, s0: 0.5, s1: 3, c: C.pink, flat: true, a: 0.9 });
        sound.play('meow', { pan: this.pan(c.x, c.z) });
        break;
      }
      case 'awake': {
        const c = this.catAt;
        this.hop = 0.8;
        fx.burst('star', 7, c.x, c.y + 0.5, c.z, { speed: 1.1, up: 1.8, g: 3, size: 0.16, to: 0.04, life: 0.8, c: [C.mustard, C.cream], add: 0.5, spin: 5 });
        sound.play('meow', { pan: this.pan(c.x, c.z), rate: 1.25, vol: 0.6 });
        break;
      }
      case 'cup':
        this.drops.set(e.id, e.after + 0.45);
        break;
      case 'sip':
        this.drops.delete(e.id);
        fx.number(`+${e.n}`, e.x, 0.9, e.y, C.mustard, 0.42, 'cup');
        fx.bit('ring', e.x, 0.04, e.y, { life: 0.4, s0: 0.4, s1: 1.8, c: C.mustard, flat: true, a: 1 });
        fx.burst('star', 8, e.x, 0.4, e.y, { speed: 1.5, up: 2.4, g: 4, size: 0.16, to: 0.04, life: 0.7, c: [C.mustard, C.cream], add: 0.6, spin: 5 });
        sound.play('coffee', { pan: this.pan(e.x, e.y), rate: 1.2, vol: e.player === this.me ? 1 : 0.5 });
        break;
      case 'undone':
        if (e.gone) this.looks.delete(e.by);
        else {
          const t = g.tower(e.by);
          if (t) this.look(t).pop = 0.8;
        }
        fx.number(`+${e.n}`, e.x, 1.1, e.y, C.mustard, 0.34, 'cup');
        fx.burst('puff', 8, e.x, 0.5, e.y, { speed: 1, up: 0.6, size: 0.3, to: 0.6, life: 0.5, c: [C.cream, C.white], a: 0.8, drag: 3, spin: 2 });
        sound.play('undo', { pan: this.pan(e.x, e.y) });
        break;
      case 'gate':
        if (e.cup) {
          const b = this.bodies.get(e.id);
          if (b) b.squash = 0.12;
          fx.burst('puff', 3, e.x, 0.95, e.y + 0.3, { speed: 0.15, up: 0.6, size: 0.14, to: 0.36, life: 0.9, c: [C.white], a: 0.5, drag: 0.6, spin: 1 });
          sound.play('coffee', { pan: this.pan(e.x, e.y), vol: 0.32, vary: 0.12 });
          break;
        }
        this.gate = 1;
        sound.play('gate', { pan: this.pan(e.x, e.y), vary: 0.02 });
        fx.bit('glow', e.x, 0.75, e.y + 0.4, { life: 0.4, s0: 0.5, s1: 0.8, c: C.screen, add: 1, a: 0.8 });
        break;
      case 'moved':
        sound.play('rumble');
        break;
      case 'cross': {
        const c = g.level.crossings![e.i];
        const pan = this.pan(c.at[0][0], c.at[0][1]);
        if (c.kind === 'car') sound.play(e.on ? 'horn' : 'gate', { pan, vol: 0.6 });
        // The lift stops with a bang and starts with a bell. An office door only clicks.
        else if (g.level.rides) sound.play(e.on ? 'rumble' : 'gate', { pan, vol: 0.6 });
        else sound.play('gate', { pan, vol: 0.18, rate: 0.6 });
        break;
      }
      case 'turned':
        this.stage.addShake(0.1);
        sound.play('rumble', { vol: 0.8 });
        break;
      case 'split':
        fx.burst('paper', 6, g.foe(e.id)?.x ?? 0, 0.8, g.foe(e.id)?.y ?? 0, { speed: 2, up: 2.6, g: 6, size: 0.18, to: 0.14, life: 1, c: [C.white], floor: true });
        break;
      case 'coffee': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).kick = 1;
        const mine = t.owner === this.me || g.s.shared;
        fx.number(`+${Math.round(e.n)}`, t.x, this.high(t) + 0.15, t.y, mine ? C.mustard : C.grey, 0.3, 'cup');
        fx.burst('puff', 4, t.x, 0.95, t.y, { speed: 0.12, up: 0.5, size: 0.16, to: 0.4, life: 1.1, c: [C.white], a: 0.5, drag: 0.6, spin: 1 });
        sound.play('coffee', { pan: this.pan(t.x, t.y), vol: 0.5 });
        break;
      }
      case 'sale': {
        const t = g.tower(e.by);
        const b = this.bodies.get(e.id);
        if (!t) break;
        const l = this.look(t);
        l.kick = 0.7;
        l.purse += e.n;
        if (l.purse >= 1) {
          fx.number(`+${Math.floor(l.purse)}`, t.x, this.high(t) + 0.15, t.y, t.owner === this.me || g.s.shared ? C.mustard : C.grey, 0.28, 'cup');
          l.purse -= Math.floor(l.purse);
        }
        if (b) {
          b.squash = 0.12;
          fx.bit('cup', b.sx, b.tall + 0.2, b.sy, { life: 0.8, vy: 0.5, s0: 0.24, s1: 0.2, c: C.mustard });
        }
        sound.play('ticket', { pan: this.pan(t.x, t.y), vol: 0.45, vary: 0.08 });
        break;
      }
      case 'star': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).pop = 0.7;
        const top = this.high(t) + 0.3;
        fx.bit('wave', t.x, 0.05, t.y, { life: 0.9, s0: 0.4, s1: 3.6, c: C.mustard, flat: true, a: 1 });
        fx.burst('star', 16, t.x, top, t.y, { speed: 2, up: 3, g: 4, size: 0.22, to: 0.06, life: 1.2, c: [C.mustard, C.cream], add: 0.6, spin: 5 });
        fx.burst('confetti', 34, t.x, top, t.y, { speed: 2.6, up: 5, g: 6, size: 0.13, to: 0.1, life: 2, c: [C.tomato, C.mustard, C.petrol, C.cream, C.pink], floor: true, spin: 14 });
        this.flying.push({ item: 'items/star', x: t.x, y: top, z: t.y, fx: t.x, fy: top + 1.1, fz: t.y, to: 0, tx: t.x + 0.38, tz: t.y + 0.38, t: 0, len: 1.3, arc: 0.3, spin: 6, land: () => undefined });
        sound.play('star', { pan: this.pan(t.x, t.y) });
        this.wait(0.12, () => sound.play('party', { pan: this.pan(t.x, t.y), vol: 0.7 }));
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
        const top = t ? t.lv - 1 : 1;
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
        fx.bit('wave', t.x, 0.05, t.y, { life: 0.55, s0: 0.4, s1: e.r * 2.1, c: g.stats(t).hold ? C.mustard : g.stats(t).slow ? C.sky : C.cream, flat: true, a: 0.75 });
        fx.burst('note', 5, t.x, 0.9, t.y, { speed: 1.5, up: 1.2, size: 0.26, to: 0.2, life: 0.9, c: [C.cream, C.mustard], drag: 1.5, spin: 1.5 });
        sound.play('pulse', { pan: this.pan(t.x, t.y), vol: 0.7 });
        break;
      }
      case 'slam': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).kick = 1;
        const w = g.original(t) ?? t;
        for (const p of e.spots) this.stamps.push({ item: `items/${stamper(w)}`, x: p.x, y: p.y, r: e.r, t: 0, rot: (own(p.x + g.s.tick) - 0.5) * 0.7 });
        this.wait(DOWN, () => {
          for (const p of e.spots) {
            fx.burst('puff', 7, p.x, 0.08, p.y, { speed: 2, up: 0.3, size: 0.24, to: 0.55, life: 0.42, c: [C.cream], a: 0.7, drag: 4 });
            fx.bit('wave', p.x, 0.05, p.y, { life: 0.3, s0: 0.3, s1: e.r * 2.4, c: C.tomato, flat: true, a: 0.9 });
          }
          this.stage.addShake(w.lv >= 5 && w.line === 1 ? 0.45 : 0.07 + 0.03 * w.lv);
        });
        sound.play('stamp', { pan: this.pan(t.x, t.y), vol: 0.45 + 0.1 * w.lv, rate: w.line === 2 ? 1.25 : 1.1 - 0.06 * w.lv, vary: 0.05 });
        break;
      }
      case 'burst': {
        const t = g.tower(e.by);
        fx.burst('confetti', 26, e.x, 0.8, e.y, { speed: e.r * 1.9, up: 3.6, g: 6, size: 0.13, to: 0.1, life: 1.5, c: [C.tomato, C.mustard, C.petrol, C.cream, C.pink], floor: true, spin: 14 });
        fx.bit('wave', e.x, 0.05, e.y, { life: 0.4, s0: 0.4, s1: e.r * 2.2, c: C.pink, flat: true, a: 1 });
        if (t && (g.original(t) ?? t).lv >= 5) this.stage.addShake(0.14);
        sound.play('party', { pan: this.pan(e.x, e.y), vol: 0.6 });
        break;
      }
      case 'sent': {
        const t = g.tower(e.by);
        const b = this.bodies.get(e.id);
        if (!t || !b) break;
        this.look(t).open = 1;
        this.look(t).kick = 1;
        this.flying.push({ item: 'items/date', x: t.x, y: 0.9, z: t.y, fx: t.x, fy: 0.9, fz: t.y, to: e.id, tx: b.sx, tz: b.sy, t: 0, len: 0.25, arc: 0.5, spin: 0, land: () => (b.squash = 0.2) });
        fx.bit('huh', b.sx, b.tall + 0.4, b.sy, { life: 0.9, vy: 0.4, s0: 0.42, s1: 0.34, c: C.cream });
        sound.play('flap', { pan: this.pan(t.x, t.y) });
        sound.play('paper', { pan: this.pan(t.x, t.y), vol: 0.7 });
        break;
      }
      case 'meeting': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).open = 1;
        this.look(t).kick = 1;
        fx.bit('wave', t.x, 0.05, t.y, { life: 0.7, s0: 0.4, s1: e.r * 2.1, c: C.pink, flat: true, a: 0.85 });
        sound.play('next', { pan: this.pan(t.x, t.y), vol: 0.7 });
        break;
      }
      case 'water': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).kick = 1;
        if (!e.empty) fx.burst('drop', 9, t.x, 1, t.y, { speed: 1, up: 1.8, g: 6, size: 0.17, to: 0.08, life: 0.7, c: [C.sky, C.white], floor: true });
        sound.play('glug', { pan: this.pan(t.x, t.y), rate: e.empty ? 1.35 : 0.9, vol: 0.8 });
        break;
      }
      case 'woke': {
        const b = this.bodies.get(e.id);
        if (!b) break;
        b.squash = 0.35;
        fx.burst('bang', 2, b.sx, b.tall + 0.3, b.sy, { speed: 0.6, up: 1.3, size: 0.42, to: 0.3, life: 0.8, c: [C.tomato], spin: 1 });
        fx.bit('ring', b.sx, 0.04, b.sy, { life: 0.35, s0: 0.3, s1: 1.7, c: C.tomato, flat: true, a: 0.9 });
        sound.play('woke', { pan: this.pan(b.sx, b.sy), vol: 0.7 });
        break;
      }
      case 'swapped': {
        const [a, b] = [g.tower(e.a), g.tower(e.b)];
        if (!a || !b) break;
        // They have traded places already: each comes from where the other one is now.
        this.look(a).from = { x: b.x, y: b.y, left: 1 };
        this.look(b).from = { x: a.x, y: a.y, left: 1 };
        sound.play('roll', { pan: this.pan(a.x, a.y), vol: 1 });
        sound.play('knock', { pan: this.pan(b.x, b.y), vol: 0.7 });
        break;
      }
      case 'gust': {
        const t = g.tower(e.by);
        if (!t) break;
        this.look(t).blow = 2.6;
        this.look(t).kick = 1;
        sound.play('wind', { pan: this.pan(t.x, t.y) });
        break;
      }
      case 'puddle': {
        const p = g.s.piles.find((q) => q.id === e.pile);
        const t = g.tower(e.by);
        if (!p || !t) break;
        this.look(t).kick = 1;
        this.look(t).want = Math.atan2(p.x - t.x, p.y - t.y);
        fx.burst('drop', 6, p.x, 0.1, p.y, { speed: 1.1, up: 1.4, g: 6, size: 0.13, to: 0.06, life: 0.45, c: [C.white, C.sky] });
        sound.play('slip', { pan: this.pan(p.x, p.y), vol: 0.25, rate: 0.7 });
        break;
      }
      case 'roll': {
        const t = g.tower(e.by);
        if (t) sound.play('roll', { pan: this.pan(t.x, t.y) });
        break;
      }
      case 'lob': {
        const t = g.tower(e.by);
        if (!t) break;
        const item = `items/${thrown(g.original(t) ?? t)}`;
        this.look(t).want = Math.atan2(e.x - t.x, e.y - t.y);
        // The next one leaves a moment later and flies just as long.
        this.wait(e.fly - LOB_TIME, () => {
          this.look(t).kick = 1;
          this.flying.push({ item, x: t.x, y: 1, z: t.y, fx: t.x, fy: 1, fz: t.y, to: 0, tx: e.x, tz: e.y, t: 0, len: LOB_TIME, arc: 2.6, spin: 7, land: () => undefined });
          if (e.i < 3) sound.play('lob', { pan: this.pan(t.x, t.y), vol: e.i ? 0.5 : 1 });
        });
        break;
      }
      case 'boom': {
        const by = g.tower(e.by);
        const it = by ? thrown(g.original(by) ?? by) : 'ball';
        const light = it === 'ball';
        if (light) fx.burst('paper', 9, e.x, 0.2, e.y, { speed: 2, up: 2.8, g: 6, size: 0.17, to: 0.13, life: 1.1, c: [C.white, C.cream, C.pink], floor: true, spin: 10 });
        else {
          // Whatever it was, it is not going to be used again.
          this.flying.push({ item: `items/${it}`, x: e.x, y: 0.3, z: e.y, fx: e.x, fy: 0.3, fz: e.y, to: 0, tx: e.x + (own(g.s.tick) - 0.5) * 1.1, tz: e.y + (own(g.s.tick, 3) - 0.5) * 1.1, t: 0, len: 0.4, arc: 0.6, spin: 5, land: () => undefined });
          fx.burst('chip', it === 'safe' ? 22 : 12, e.x, 0.25, e.y, { speed: 2.8, up: 3.8, g: 8, size: 0.16, to: 0.11, life: 1, c: it === 'book' ? [C.mustard, C.white] : it === 'safe' ? [C.leaf, C.mustard, C.grey] : [C.petrol, C.white, C.ink], floor: true, spin: 12 });
          fx.burst('puff', 10, e.x, 0.12, e.y, { speed: 2.4, up: 0.4, size: 0.32, to: 0.8, life: 0.55, c: [C.cream], a: 0.75, drag: 4 });
        }
        fx.bit('wave', e.x, 0.05, e.y, { life: 0.35, s0: 0.3, s1: e.r * 2.3, c: C.cream, flat: true, a: 0.9 });
        this.stage.addShake(it === 'safe' ? 0.7 : light ? 0.05 : 0.25);
        if (light) {
          if (e.i < 3) sound.play('paper', { pan: this.pan(e.x, e.y), vol: 0.9, rate: 0.8 });
          sound.play('clank', { pan: this.pan(e.x, e.y), vol: 0.25 });
        } else {
          sound.play('smash', { pan: this.pan(e.x, e.y), vol: 0.9, rate: it === 'safe' ? 0.6 : it === 'book' ? 0.8 : 1.1 });
          sound.play('slam', { pan: this.pan(e.x, e.y), vol: it === 'safe' ? 1 : 0.5 });
        }
        break;
      }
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
      case 'bell': {
        const b = this.bodies.get(e.id);
        if (!b) break;
        b.squash = 0.25;
        fx.bit('wave', b.sx, 0.05, b.sy, { life: 0.6, s0: 0.5, s1: e.r * 2, c: C.mustard, flat: true, a: 1 });
        fx.burst('note', 4, b.sx, b.tall + 0.2, b.sy, { speed: 1, up: 1.2, size: 0.3, to: 0.2, life: 0.8, c: [C.mustard, C.cream], spin: 1 });
        for (const id of e.who) {
          const o = this.bodies.get(id);
          if (!o) continue;
          o.squash = 0.3;
          fx.burst('puff', 3, o.sx, 0.08, o.sy, { speed: 0.9, up: 0.3, size: 0.2, to: 0.45, life: 0.45, c: [C.cream], a: 0.7, drag: 4 });
        }
        sound.play('lift', { pan: this.pan(b.sx, b.sy), rate: 1.25 });
        break;
      }
      case 'parcel': {
        const b = this.bodies.get(e.id);
        const t = g.tower(e.by);
        if (!t) break;
        const l = this.look(t);
        const len = 0.55;
        l.box = -len;
        if (b) {
          b.squash = 0.3;
          this.flying.push({ item: 'movers/parcel0', x: b.sx, y: b.tall, z: b.sy, fx: b.sx, fy: b.tall, fz: b.sy, to: 0, tx: t.x, tz: t.y, t: 0, len, arc: 2, spin: 6, land: () => undefined });
        }
        this.wait(len, () => {
          l.pop = 0.75;
          fx.burst('puff', 9, t.x, 0.5, t.y, { speed: 1.8, up: 0.4, size: 0.26, to: 0.6, life: 0.5, c: [C.cream], a: 0.8, drag: 4 });
          this.stage.addShake(0.22);
          sound.play('slam', { pan: this.pan(t.x, t.y), vol: 0.6 });
        });
        sound.play('lob', { pan: this.pan(t.x, t.y) });
        break;
      }
      case 'unwrap': {
        const t = g.tower(e.by);
        if (!t) break;
        const y = this.high(t) * 0.7 + 0.3;
        this.look(t).pop = 0.75;
        fx.burst('chip', 14, t.x, y, t.y, { speed: 2.4, up: 3, g: 7, size: 0.2, to: 0.15, life: 0.9, c: [C.cork, C.cream], floor: true, spin: 9 });
        fx.burst('paper', 10, t.x, y, t.y, { speed: 2, up: 3.4, g: 5, size: 0.18, to: 0.14, life: 1.3, c: [C.white, C.cream, C.pink], floor: true, spin: 8 });
        if (e.n) fx.number(`+${Math.round(e.n)}`, t.x, y + 0.4, t.y, C.mustard, 0.34, 'cup');
        sound.play('paper', { pan: this.pan(t.x, t.y) });
        sound.play(e.n ? 'pop' : 'clank', { pan: this.pan(t.x, t.y) });
        break;
      }
      case 'copied': {
        const b = this.bodies.get(e.id);
        const f = g.foe(e.to);
        if (!b || !f) break;
        const c = this.bodies.get(e.to) ?? this.body(f);
        c.flash = 1;
        c.squash = 0.35;
        b.squash = 0.2;
        for (const id of [e.from, e.to]) {
          const o = this.bodies.get(id) ?? c;
          const [x, z] = id === e.to ? [f.x, f.y] : [o.sx, o.sy];
          this.flying.push({ item: '', streak: C.screen, x: b.sx, y: 0.9, z: b.sy, fx: b.sx, fy: 0.9, fz: b.sy, to: 0, tx: x, tz: z, t: 0, len: 0.18, arc: 0.4, spin: 0, land: () => undefined });
          fx.bit('ring', x, 0.04, z, { life: 0.5, s0: 0.3, s1: 1.7, c: C.screen, flat: true, a: 1 });
          fx.burst('spark', 7, x, 0.7, z, { speed: 1.6, up: 1.4, size: 0.16, to: 0.04, life: 0.5, c: [C.screen, C.white], add: 0.7 });
        }
        fx.number('+1', f.x, 1.5, f.y, C.screen, 0.36);
        sound.play('zap', { pan: this.pan(f.x, f.y), rate: 1.35, vol: 0.7 });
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
    // A copier sends what the original sends.
    const src = t ? (this.g.original(t) ?? t) : undefined;
    const look = SHOT[src?.k ?? 'stapler'];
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
        if (b) b.nag = 1;
        return;
      }
      if (b) {
        b.flash = 1;
        b.squash = Math.max(b.squash, 0.09);
      }
      const kind = src && TOWERS[src.k].damageClass;
      const thick = b && kind && (COLLEAGUES[b.k].takes?.[kind] ?? 1) < 0.5;
      // A helmet, or somebody who does not read e-mail: it hardly lands.
      if (thick) {
        fx.bit('shield', x, 0.95, z, { life: 0.3, s0: 0.24, s1: 0.36, c: C.grey, a: 0.8 });
        b.nag = 1;
      }
      const big = !thick && e.dmg >= 8;
      fx.burst(look.bits, big ? 6 : 2, x, 0.8, z, { speed: big ? 2.2 : 1.3, up: big ? 2.4 : 1.6, g: 5, size: 0.13, to: 0.1, life: 0.7, c: look.c, floor: true });
      fx.bit('spark', x, 0.8, z, { life: 0.14, s0: 0.22, s1: big ? 1 : 0.55, c: big ? C.cream : C.mustard, add: 1, rot: own(e.foe + this.time) * 6 });
      if (b && src?.k === 'notes') b.note = `items/${sticky(src)}`;
      if (e.how === 'slip' || (e.how === 'hop' && src?.k === 'wetfloor')) {
        const live = src?.line === 2;
        if (b) b.squash = 0.34;
        fx.burst(live ? 'spark' : 'drop', live ? 9 : 7, x, 0.15, z, { speed: 1.8, up: 2, g: 6, size: 0.16, to: 0.05, life: 0.5, c: live ? [C.sky, C.white] : [C.sky, C.white], add: live ? 1 : 0, floor: !live });
        // Everybody who stands close gets it from the same plug.
        if (live && e.how === 'hop') this.arcs.push({ x0: e.fx, y0: 0.15, z0: e.fy, to: e.foe, x, z, t: 0.2, w: 0.07 });
        sound.play(live ? 'zap' : 'slip', { pan: this.pan(x, z), vol: live ? 0.4 : 0.7 });
      } else if (e.how === 'chair') sound.play('knock', { pan: this.pan(x, z) });
      else if (e.how === 'shot' || e.how === 'hop') sound.play('hit', { pan: this.pan(x, z), vol: big ? 1 : 0.6 });
      if (big && e.how === 'shot') this.stage.addShake(0.05);
    };
    if (src?.k === 'phone' && t && b) this.ringing(t, b, e.fly);
    if (e.fly <= 0 || !look.item || !t || !src) return this.wait(Math.max(0, e.fly), land);
    const a = Math.atan2(e.x - e.fx, e.y - e.fy);
    const hop = e.how === 'hop';
    // A hop leaves when the letter before it has landed.
    const from = { x: hop ? e.fx : e.fx + Math.sin(a) * look.r, y: hop ? 0.8 : look.y, z: hop ? e.fy : e.fy + Math.cos(a) * look.r };
    const item = look.item(src);
    const dist = Math.hypot(e.x - e.fx, e.y - e.fy);
    const len = Math.max(0.05, hop ? Math.min(e.fly, dist / 16 + 0.03) : e.fly);
    this.wait(hop ? e.fly - len : 0, () => {
      this.flying.push({ item: `items/${item}`, ...from, fx: from.x, fy: from.y, fz: from.z, to: e.foe, tx: e.x, tz: e.y, t: 0, len, arc: src.k === 'notes' ? 0.25 : 0, streak: look.streak, spin: 0, land });
      if (!hop) fx.bit('glow', from.x, from.y, from.z, { life: 0.1, s0: 0.45, s1: 0.75, c: C.cream, add: 1, a: 0.6 });
    });
  }

  /** The call on its way: a pulse along the ceiling, from the phone to somebody's pocket. */
  private ringing(t: Tower, b: Body, fly: number): void {
    this.flying.push({ item: '', x: t.x, y: 1.1, z: t.y, fx: t.x, fy: 1.1, fz: t.y, to: b.id, tx: b.sx, tz: b.sy, t: 0, len: Math.max(0.08, fly), arc: 1.8, streak: C.mustard, spin: 0, land: () => undefined });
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
    this.lapse = dt;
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
    this.cat(dt, real);
    this.cups(dt);
    this.way();
    this.fly(dt);
  }

  private people(alpha: number, dt: number): void {
    const { g, pup, fx } = this;
    const alive = new Set<number>();
    this.riding = [];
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
      place(b, jump ? f.x : b.px + (f.x - b.px) * alpha, jump ? f.y : b.py + (f.y - b.py) * alpha, f.back >= 0 ? -f.dx : f.dx, f.back >= 0 ? -f.dy : f.dy, jump ? 0 : moved / DT);
      if (b.boxed && f.shield <= 0) {
        b.boxed = false;
        b.squash = 0.3;
        fx.burst('chip', 16, b.sx, 0.8, b.sy, { speed: 2.4, up: 3, g: 7, size: 0.2, to: 0.16, life: 1, c: [C.cork, C.cream], floor: true, spin: 9 });
        fx.burst('paper', 12, b.sx, 0.9, b.sy, { speed: 2.4, up: 3.6, g: 5, size: 0.18, to: 0.15, life: 1.5, c: [C.white, C.cream], floor: true, spin: 8 });
        this.stage.addShake(0.15);
        this.sound.play('smash', { vol: 0.5, rate: 1.4, pan: this.pan(b.sx, b.sy) });
      }
      if (f.shield > 0) b.boxed = true;
      const def = COLLEAGUES[f.k];
      const other = b.boxed || (def.hidden === true && !f.shown && !f.exposed) || f.awake;
      if (b.other && !other && def.hidden) {
        // Seen. Leaves everywhere.
        b.squash = 0.2;
        fx.burst('confetti', 9, b.sx, 1, b.sy, { speed: 1.4, up: 2.2, g: 5, size: 0.13, to: 0.1, life: 1, c: [C.leaf, [0.25, 0.48, 0.24]], floor: true, spin: 9 });
      }
      b.other = other;
    }
    const sealed = !g.level.look.open && !g.level.look.doors.length;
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
      const kind = `people/${b.k}/${b.other ? '100' : '000'}`;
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
      const slowed = f ? f.slowT > 0 : false;
      // A copy never comes out quite as fresh as the original.
      b.chill += ((stunned ? (this.freeze > 0 ? 1 : 0.55) : slowed || f?.twin === 2 ? 0.3 : 0) - b.chill) * Math.min(1, dt * 9);
      const ghost = def.hidden && !f?.shown;
      const enter = Math.min(1, b.seen * 3);
      const nervous = g.rush > 1.15 ? 0.1 : 0;
      const ride = f ? this.inLift(f) : null;
      // A room without a door: whoever still waits for the lift is on the floor below.
      const hop = f && f.lift > 0 ? Math.sin(Math.min(1, f.lift / 4) * Math.PI) * 0.55 : 0;
      if (sealed && f && this.outside(ride?.x ?? f.x, ride?.z ?? f.y)) continue;
      if (ride) {
        b.sx = ride.x;
        b.sy = ride.z;
        b.turn += near(0, b.turn) * Math.min(1, dt * 9);
        this.riding.push({ x: ride.x, y: ride.y });
        // Behind the header, or under the floor.
        if (ride.y > LIFT_TOP - 0.4 || ride.y < -1.3) continue;
      }
      pup.add(kind, {
        x: b.sx,
        y: ride?.y ?? hop,
        z: b.sy,
        turn: b.turn + (stunned && !f?.wait ? Math.sin(this.time * 3 + b.id) * 0.12 : 0),
        phase: b.phase,
        stride: Math.min(1, b.v * 0.9),
        flash: b.flash * 0.55,
        squash: b.squash * Math.cos(b.squash * 30) * 0.8,
        lean: f && f.wind < 0.75 && !stunned ? 0.26 : stunned ? -0.05 : gt.lean + nervous + (f && f.haste > 1.1 ? 0.08 : 0),
        chill: b.chill,
        fade: ghost && b.k !== 'ficus' ? 0.55 : 1 - enter,
        spin: this.time * 1.4,
        scale: size,
      });
      if (ride) continue;
      fx.now('blob', b.sx, 0.012, b.sy, gt.wide, C.ink, (ghost ? 0.2 : 0.42) * enter, { flat: true });
      if (!f) continue;
      b.call = Math.max(0, b.call - dt);
      if (b.call > 0) {
        // It is for you.
        const [sx, cx] = [Math.sin(b.turn), Math.cos(b.turn)];
        pup.add('items/receiver', { x: b.sx - cx * 0.2 * size, y: (gt.tall - 0.36) * (boss ? 1 : 0.9), z: b.sy + sx * 0.2 * size, turn: b.turn, scale: 1.15 * size, spin: 0.06 * Math.sin(this.time * 9) });
      }
      if (f.vulT <= 0) b.note = null;
      if (b.note) {
        // Always on the side you can see: on the back of whoever walks away, on the chest of whoever comes.
        const [vx, vz] = this.toEye();
        const r = 0.2 * gt.wide * size;
        pup.add(b.note, { x: b.sx + vx * r, y: gt.tall * (boss ? 0.5 : 0.56) + 0.02 * Math.sin(b.phase * 2), z: b.sy + vz * r, turn: Math.atan2(vx, vz), spin: 0.12 * Math.sin(b.phase) + 0.15, lean: 0, scale: boss ? 1.9 : 1.15 });
      }
      if (f.buzz > 0 && !b.boxed) {
        // A cup in the right hand, and steps that leave a bit of steam behind.
        const [sx, cx] = [Math.sin(b.turn), Math.cos(b.turn)];
        const [mx, mz] = [b.sx + sx * 0.24 - cx * 0.16, b.sy + cx * 0.24 + sx * 0.16];
        pup.add('items/mug', { x: mx, y: 0.5 * size + 0.02 * Math.sin(b.phase * 2), z: mz, turn: b.turn, scale: 1.15 });
        if (Math.random() < dt * 2.2) fx.bit('puff', mx, 0.74 * size, mz, { life: 0.7, s0: 0.08, s1: 0.22, vy: 0.4, c: C.white, a: 0.4 });
      }
      this.marks(b, f, stunned, ghost ?? false, boss);
    }
  }

  /** The way to the camera, over the floor. */
  private toEye(): [number, number] {
    const m = this.stage.camera.matrixWorld.elements;
    const n = Math.hypot(m[8], m[10]) || 1;
    return [m[8] / n, m[10] / n];
  }

  /** The one thing to know about somebody, as long as it is true. */
  private sign(b: Body, f: Foe, ghost: boolean): Cell | null {
    const def = COLLEAGUES[b.k];
    if (def.boss || !this.signs) return null;
    if (ghost) return 'sHidden';
    if (f.shield > 0) return 'sBox';
    if (def.takes?.physical !== undefined && def.takes.physical < 0.5) return 'sHelmet';
    if (def.takes?.digital !== undefined && def.takes.digital < 0.5) return 'sNoplug';
    if (def.reboots) return 'sOff';
    if (def.taunt) return 'sLoud';
    if (def.haste) return 'sHaste';
    if (def.heal) return 'sHeal';
    return null;
  }

  /** What hangs over somebody's head. */
  private marks(b: Body, f: Foe, stunned: boolean, ghost: boolean, boss: boolean): void {
    const { fx } = this;
    const top = b.tall + 0.24;
    if (f.hp < f.max - 0.01 || f.shield > 0) {
      const w = boss ? 1.3 : 0.56;
      const h = boss ? 0.13 : 0.075;
      this.bar(b.sx, top, b.sy, w, h, f.hp / f.max, boss ? C.tomato : f.hp / f.max > 0.5 ? C.leaf : f.hp / f.max > 0.25 ? C.mustard : C.tomato, f.shieldMax > 0 ? f.shield / f.shieldMax : 0, f.vulT > 0 ? C.mustard : C.ink);
    }
    const cooler = f.wait ? this.g.tower(f.wait) : undefined;
    if (cooler) {
      // They take turns.
      const turn = (this.time * 0.6 + own(b.id)) % 1;
      const say = Math.min(1, Math.sin(turn * Math.PI) * 2.2);
      if (say > 0.15) this.pup.add(cooler.line === 1 && b.id % 2 ? 'items/chat_red' : 'items/chat', { x: b.sx + 0.1, y: top + 0.22 + 0.02 * Math.sin(this.time * 4 + b.id), z: b.sy, turn: Math.atan2(...this.toEye()), scale: say * (boss ? 1.5 : 1.1) });
    } else if (f.back >= 0) this.pup.add('items/date', { x: b.sx, y: top + 0.22 + 0.03 * Math.sin(this.time * 5 + b.id), z: b.sy, turn: Math.atan2(...this.toEye()) + 0.2 * Math.sin(this.time * 3 + b.id), scale: boss ? 1.4 : 1 });
    else if (stunned && b.call <= 0) fx.now(this.freeze > 0 || b.chill > 0.8 ? 'clock' : 'note', b.sx + 0.05 * Math.sin(this.time * 5 + b.id), top + 0.26, b.sy, 0.24, C.cream, 0.95);
    const def = COLLEAGUES[b.k];
    // Why your shots do nothing. It jumps out whenever one bounces off.
    b.nag = Math.max(0, b.nag - this.lapse * 2.2);
    const why = this.sign(b, f, ghost);
    if (why && !cooler && f.back < 0 && !(stunned && b.call <= 0)) {
      const pop = b.nag > 0 ? Math.sin(Math.min(1, b.nag) * Math.PI) : 0;
      const size = (0.36 + 0.26 * pop) * this.big;
      const y = top + 0.09 + size / 2 + pop * 0.1;
      fx.now(why, b.sx, y, b.sy, size, C.white, 1);
      if (b.nag > 0) fx.now('sNo', b.sx + 0.24 * this.big, y + 0.16 * this.big, b.sy, (0.26 + 0.1 * pop) * this.big, C.white, Math.min(1, b.nag * 2), { near: 0.2 });
    }
    if (def.reboots && !stunned && this.g.onFloor(f)) {
      const t = (this.time * 0.8 + own(b.id)) % 1;
      fx.now('wave', b.sx, 0.03, b.sy, def.reboots * 2 * (0.4 + 0.6 * t), C.petrol, 0.6 * (1 - t), { flat: true });
    }
    if (def.haste && this.g.onFloor(f)) {
      const t = (this.time * 1.3 + own(b.id)) % 1;
      fx.now('dash', b.sx, 0.03, b.sy, def.haste.r * 2, C.mustard, 0.2, { flat: true, rot: this.time * 0.8 });
      fx.now('arrow', b.sx + Math.sin(b.turn) * (0.5 + t * 0.7), 0.04, b.sy + Math.cos(b.turn) * (0.5 + t * 0.7), 0.42, C.mustard, 0.9 * (1 - t), { flat: true, rot: along(Math.sin(b.turn), Math.cos(b.turn)) });
    }
    if (def.taunt && this.g.onFloor(f)) fx.now('dash', b.sx, 0.03, b.sy, def.taunt * 2, C.tomato, 0.2, { flat: true, rot: this.time * 0.3 });
    const smoke = def.boss?.smoke;
    if (smoke && own(Math.floor(this.time * 20) + b.id) < 0.3) fx.bit('puff', b.sx + (own(this.time) - 0.5) * 2, 0.6, b.sy + (own(this.time, 3) - 0.5) * 2, { life: 1.6, s0: 0.5, s1: 1.3, vy: 0.3, c: C.grey, a: 0.3, rise: 0.3 });
  }

  /** A bar over somebody or something, always flat to the screen. */
  bar(x: number, y: number, z: number, w: number, h: number, part: number, c: RGB, shield = 0, edge: RGB = C.ink): void {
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
    line(-e, w + e, h + e * 2, edge, edge === C.ink ? 0.85 : 1);
    if (edge !== C.ink) line(0, w, h, C.ink, 1, 0, 0.01);
    if (part > 0) line(0, w * Math.min(1, part), h, c, 1, 0, 0.02);
    if (shield > 0) line(0, w * Math.min(1, shield), h * 0.8, C.sky, 1, h * 1.3, 0.02);
  }

  /** How tall the thing on the desk is, for whatever has to float over it. */
  private high(t: Tower): number {
    const kind = kindOf(t);
    let y = this.tall.get(kind);
    if (y === undefined) this.tall.set(kind, (y = this.pup.height(kind)));
    return y;
  }
  private readonly tall = new Map<string, number>();

  /** How far something on the desk has opened, or how full it is. The models only know one such number. */
  private opened(t: Tower, l: Look, role: string, dt: number, scale: number): number {
    if (role === 'chair') return t.roll / scale;
    if (role === 'lure') {
      const want = t.cd > 0 ? 0.02 : t.pot / Math.max(1, this.g.stats(t).water);
      l.open += (want - l.open) * Math.min(1, dt * 5);
      return l.open;
    }
    if (role === 'recall') {
      // A page goes up and over.
      l.open = Math.max(0, l.open - dt * 1.7);
      return -Math.sin(l.open * Math.PI) * 1.15;
    }
    if (t.k === 'copier') {
      l.open = l.open > 0 ? Math.max(0, l.open - dt * 1.5) : l.kick > 0.8 ? 1 : 0;
      return -0.42 * Math.sin(l.open * Math.PI);
    }
    return l.kick;
  }

  private towers(dt: number, o: Shown): void {
    const { g, pup, fx } = this;
    this.helping(dt, o);
    for (const t of g.s.towers) {
      const l = this.look(t);
      const role = g.role(t);
      const from = g.original(t);
      // On the table everything looks the way it did before the turn, plus how far the table is.
      const lag = g.s.spin > 0 && g.board.turns(t.tx, t.ty) ? (this.tableTurn() * Math.PI) / 2 : 0;
      if (role === 'fan') l.want = Math.atan2(DIRS[g.facing(t)][0], DIRS[g.facing(t)][1]) + lag;
      l.aim += near(l.want, l.aim) * Math.min(1, dt * 14);
      if (role === 'chair') l.aim = Math.atan2(DIRS[t.dir][0], DIRS[t.dir][1]) + lag;
      l.kick = Math.max(0, l.kick - dt * 5);
      l.pop = Math.max(0, l.pop - dt * 1.6);
      if (!t.quiet) l.spin += dt * (role === 'fan' ? 11 : role === 'shred' ? (t.who.length ? 15 : 0.8) : role === 'trap' ? 2.4 : 1.6);
      const top = g.board.tops[t.ty * g.board.w + t.tx] + (g.level.turn?.still && g.board.turns(t.tx, t.ty) ? 0.022 : 0);
      const bounce = l.pop > 0 ? Math.sin(l.pop * 14) * l.pop * 0.28 : 0;
      let { x, y } = t;
      if (role === 'chair' && t.roll > 0) {
        x += DIRS[t.dir][0] * t.roll;
        y += DIRS[t.dir][1] * t.roll;
      }
      let up = top;
      if (l.from) {
        // Facilities is moving it: over everything, onto the other one's spot.
        l.from.left -= dt * 1.7;
        const k = Math.max(0, l.from.left);
        const ease = k * k * (3 - 2 * k);
        x += (l.from.x - t.x) * ease;
        y += (l.from.y - t.y) * ease;
        up += Math.sin(k * Math.PI) * 1.1;
        if (k <= 0) {
          l.from = null;
          fx.burst('puff', 7, t.x, 0.08, t.y, { speed: 1.5, up: 0.4, size: 0.24, to: 0.5, life: 0.5, c: [C.cream], a: 0.7, drag: 4, spin: 2 });
        }
      }
      const lit = o.picked === t.id ? 0.04 : o.hover === t.id ? 0.03 : 0;
      const scale = (top > 0 ? 0.92 : 1.02) * (1 - Math.max(0, l.pop - 0.75) * 2.4);
      const open = this.opened(t, l, role, dt, scale);
      l.box += dt;
      const boxed = t.wrap > 0 && l.box >= 0;
      pup.add(kindOf(t), {
        x,
        y: up,
        z: y,
        turn: 0,
        aim: t.k === 'copier' ? 0 : l.aim,
        kick: l.kick,
        // A stamp jumps by itself; the desk under it does not.
        squash: (t.k === 'stamp' ? 0 : l.kick * -0.05) + bounce + (boxed ? 0.2 : 0),
        spin: l.spin,
        open,
        chill: t.quiet ? 0.75 : 0,
        flash: lit,
        scale,
      });
      fx.now('blob', t.x, top + 0.012, t.y, 1.35, C.ink, 0.45, { flat: true });
      if (t.roll > 0) fx.now('blob', x, 0.012, y, 1.1, C.ink, 0.42, { flat: true });
      if (from) {
        // A small copy of the original, still warm.
        const above = top + this.high(t) + 0.12 + 0.03 * Math.sin(this.time * 2.4 + t.id);
        pup.add(kindOf(from), { x, y: above, z: y, turn: 0.35, aim: l.aim - 0.35, kick: l.kick, spin: l.spin, open: role === 'recall' ? open : l.kick, chill: t.quiet ? 0.75 : 0.22, scale: 0.4 + 0.06 * l.kick });
      }
      // One for every month.
      for (let i = 0; i < Math.min(4, t.stars); i++) pup.add('items/star', { x: t.x + 0.36 - i * 0.24, y: top + 0.24 + 0.02 * Math.sin(this.time * 2 + i), z: t.y + 0.5, turn: 0.3 * Math.sin(this.time * 1.4 + i), spin: 0, scale: 1.15 });
      if (!t.quiet) this.work(t, l, role, top, dt);
      const head = top + this.high(t) + 0.3;
      if (t.wrap > 0) {
        if (boxed) {
          const y0 = top + this.high(t) * 0.62;
          pup.add('movers/parcel0', { x, y: y0, z: y, turn: 0.25 * Math.sin(t.id * 5), squash: bounce, spin: 0, scale: 2.3 });
          const beat = Math.sin(this.time * 7);
          fx.now('ring', t.x, top + 0.03, t.y, 1.35 + 0.12 * beat, C.mustard, 0.9, { flat: true });
          fx.now('sTap', x, y0 + 1.02 + 0.06 * beat, y, (0.46 + 0.04 * beat) * this.big, C.white, 1, { near: 0.3 });
        }
      } else if (t.quiet) {
        const icon = t.quiet === 'net' ? 'wifi' : t.quiet === 'cry' ? 'drop' : t.quiet === 'audit' ? 'eye' : 'bang';
        fx.now(icon, x, head, y, 0.36, C.tomato, 0.7 + 0.3 * Math.sin(this.time * 6));
        if (t.quiet !== 'phone') fx.now('cross', x + 0.13, head - 0.1, y, 0.2, C.white, 0.9, { near: 0.2 });
      } else if (t.mop > 0) fx.now('drop', x, head, y, 0.34, C.sky, 0.9);
      else if (role === 'lure' && t.cd > 0) {
        // Somebody is fetching a new bottle.
        fx.now('drop', x, head, y, 0.3, C.sky, 0.6 + 0.3 * Math.sin(this.time * 5));
        this.bar(x, head - 0.26, y, 0.6, 0.07, 1 - t.cd / Math.max(0.1, g.stats(t).fill), C.sky);
      } else if (t.idle) fx.now(t.idle === 'hidden' ? 'eye' : 'cross', x, head, y, 0.3, C.cream, 0.5 + 0.3 * Math.sin(this.time * 3));
      if (this.ups.has(t.id) && !t.quiet) fx.now('sUp', x + 0.02, head + 0.12 + 0.05 * Math.sin(this.time * 4 + t.id), y, 0.32 * this.big, C.white, 1, { near: 0.2 });
      // In a team: whose is it?
      if (g.s.players > 1) fx.now('ring', t.x, top + 0.02, t.y, 1.25, PLAYER[t.owner], t.owner === this.me ? 0.95 : 0.6, { flat: true });
    }
  }

  /** The towers you can buy a better model for right now: the cheapest few, or the floor would be full of arrows. */
  private better(): void {
    const { g, me } = this;
    this.ups.clear();
    if (!this.tips || g.over) return;
    const cash = g.coffee(me);
    const list: [number, number][] = [];
    for (const t of g.s.towers) {
      if (t.owner !== me) continue;
      const lines = t.lv === FORK - 1 ? ([1, 2] as const) : [t.line];
      const cost = Math.min(...lines.map((l) => (g.modelWhy(t, l) ? Infinity : (g.upgradePrice(t, l) ?? Infinity))));
      if (cost <= cash) list.push([cost, t.id]);
    }
    list.sort((a, b) => a[0] - b[0]);
    for (const [, id] of list.slice(0, 4)) this.ups.add(id);
  }

  /** Good neighbours: a small light on whoever gets help, and cords when you look at one of them. */
  private helping(dt: number, o: Shown): void {
    const { g, fx } = this;
    this.linksT -= dt;
    if (this.linksT <= 0 || !dt) {
      this.linksT = 0.5;
      this.better();
      this.links = g.s.towers.flatMap((to) => g.neighbours(to).map(({ from, near }) => ({ from, to, near })));
    }
    const eye = o.picked ?? o.hover;
    const { w } = g.board;
    for (const { from, to, near } of this.links) {
      const [dx, dy] = [to.x - from.x, to.y - from.y];
      const c = HELP(near);
      const y = g.board.tops[to.ty * w + to.tx] + 0.1;
      const k = 0.4 / Math.max(Math.abs(dx), Math.abs(dy));
      fx.now('glow', to.x - dx * k, y, to.y - dy * k, 0.2, c, 0.55 + 0.25 * Math.sin(this.time * 3 + to.id), { add: 1 });
      if (eye !== from.id && eye !== to.id) continue;
      this.cord(from, to, c, to.id);
    }
  }

  /** A cord from one tower to the one next to it, with something running through it. */
  cord(from: { x: number; y: number; tx: number; ty: number }, to: { x: number; y: number; tx: number; ty: number }, c: RGB, id = 0): void {
    const { fx } = this;
    const { w, tops } = this.g.board;
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const y0 = tops[from.ty * w + from.tx] + 0.12;
    const y1 = tops[to.ty * w + to.tx] + 0.12;
    const p: number[] = [];
    for (let i = 0; i <= 10; i++) p.push(from.x + dx * (0.3 + 0.045 * i), y0 + (y1 - y0) * (i / 10) + 0.42 * Math.sin((i / 10) * Math.PI), from.y + dy * (0.3 + 0.045 * i));
    fx.line(p, 0.09, C.ink, 0.7, {});
    fx.line(p, 0.05, c, 1, {});
    const at = Math.floor(((this.time * 1.4 + id * 0.3) % 1) * 11) * 3;
    fx.now('glow', p[at], p[at + 1], p[at + 2], 0.3, c, 1, { add: 1 });
  }

  /** Work that goes on all the time: wind, light, and paper on its way into the teeth. */
  private work(t: Tower, l: Look, role: string, top: number, dt: number): void {
    const { g, fx } = this;
    const src = g.original(t) ?? t;
    if (role === 'shred') {
      const y0 = top + (t.k === 'copier' ? this.high(t) + 0.3 : this.high(t) * 0.86);
      t.who.forEach((id, i) => {
        const b = this.bodies.get(id);
        if (!b) return;
        l.kick = Math.max(l.kick, 0.25 + 0.2 * Math.sin(this.time * 34));
        b.flash = Math.max(b.flash, 0.22);
        const [dx, dz] = [t.x - b.sx, t.y - b.sy];
        const far = Math.hypot(dx, dz) || 1;
        for (let n = -1; n <= 1; n++) {
          const p: number[] = [];
          for (let j = 0; j <= 9; j++) {
            const k = j / 9;
            const w = n * 0.09 * (1 - k * 0.4) + 0.05 * Math.sin(k * 9 - this.time * 22 + n * 2 + i) * Math.sin(k * Math.PI);
            p.push(b.sx + dx * k - (dz / far) * w, 0.75 + (y0 - 0.75) * k + 0.28 * Math.sin(k * Math.PI), b.sy + dz * k + (dx / far) * w);
          }
          fx.line(p, 0.055, n ? C.white : C.cream, 0.95, {});
        }
        if (Math.random() < dt * 22 * fx.amount) fx.bit(src.line === 1 ? 'confetti' : 'paper', b.sx + (Math.random() - 0.5) * 0.3, 0.8, b.sy + (Math.random() - 0.5) * 0.3, { life: 0.5, vx: dx * 2, vz: dz * 2, vy: 1, s0: 0.12, s1: 0.06, rot: Math.random() * TAU, vr: 9, c: src.line === 1 ? [C.tomato, C.mustard, C.petrol, C.pink][Math.floor(Math.random() * 4)] : C.white });
      });
      // A rumble as long as there is something between the teeth.
      l.blow -= dt;
      if (t.who.length && l.blow <= 0) {
        l.blow = 0.34;
        this.sound.play('shred', { pan: this.pan(t.x, t.y), vol: 0.35, rate: src.line === 2 ? 0.8 : 1, vary: 0.05 });
      }
      return;
    }
    if (role === 'lure') {
      if (t.cd > 0) return;
      fx.now('dash', t.x, 0.03, t.y, g.stats(t).range * 2, src.line === 1 ? C.tomato : C.sky, 0.28, { flat: true, rot: this.time * 0.08 });
      if (Math.random() < dt * 1.6) fx.bit('ring', t.x, top + 0.7, t.y, { life: 0.8, vy: 0.4, s0: 0.05, s1: 0.12, c: C.white, a: 0.8 });
      return;
    }
    if (role === 'fan') {
      const s = g.stats(t);
      l.blow += (1 - l.blow) * Math.min(1, dt * 2.2);
      const paper = src.line === 2 ? src.lv - 1 : 0;
      for (const dir of s.around ? [0, 1, 2, 3] : [g.facing(t)]) this.wind(t, dir, g.laneOf(t, s.range, dir), l.blow, paper, dt);
      return;
    }
    if (role === 'beam') {
      const s = g.stats(t);
      const y0 = top + (t.k === 'copier' ? this.high(t) + 0.35 : this.high(t) * 0.8);
      t.who.forEach((id, i) => {
        const b = this.bodies.get(id);
        if (!b) return;
        if (i === 0) l.want = Math.atan2(b.sx - t.x, b.sy - t.y);
        const heat = Math.min(1, t.when[i] / Math.max(1, s.heat - 1));
        const flick = 0.92 + 0.08 * Math.sin(this.time * 31 + i * 2);
        const c: RGB = [1, 0.93 - 0.42 * heat, 0.74 - 0.6 * heat];
        const [dx, dz] = [b.sx - t.x, b.sy - t.y];
        const far = Math.hypot(dx, dz) || 1;
        const p = [t.x + (dx / far) * 0.3, y0, t.y + (dz / far) * 0.3, b.sx, b.tall * 0.55, b.sy];
        fx.line(p, 0.13, c, (0.34 + 0.3 * heat) * flick, { to: 0.75, add: 1, soft: 1 });
        fx.line(p, 0.05, C.cream, (0.25 + 0.65 * heat) * flick, { to: 0.1 + 0.16 * heat, add: 1, soft: 1 });
        if (i < 4) fx.now('glow', p[0], p[1], p[2], 0.5, c, 0.8 / Math.min(4, t.who.length), { add: 1 });
        fx.now('disc', b.sx, 0.03, b.sy, 0.85 + 0.25 * heat, c, 0.2 + 0.22 * heat, { add: 1, flat: true });
        fx.now('glow', b.sx, b.tall * 0.55, b.sy, 0.8 + heat, c, 0.35 + 0.4 * heat, { add: 1 });
        b.flash = Math.max(b.flash, 0.25 + 0.45 * heat);
        if (Math.random() < dt * (2 + 16 * heat)) fx.bit(heat > 0.7 ? 'spark' : 'puff', b.sx + (Math.random() - 0.5) * 0.3, b.tall * 0.7, b.sy, { life: 0.6, vy: 1.1, vx: (Math.random() - 0.5) * 0.7, s0: heat > 0.7 ? 0.12 : 0.14, s1: heat > 0.7 ? 0.03 : 0.34, c: heat > 0.7 ? C.mustard : C.white, a: heat > 0.7 ? 1 : 0.35, add: heat > 0.7 ? 1 : 0 });
        if (heat > 0.95 && l.open < 1) {
          this.sound.play('sizzle', { pan: this.pan(b.sx, b.sy), vol: 0.6 });
          l.open = 1;
        }
      });
      if (!t.who.length || t.when.every((h) => h < 1)) l.open = 0;
    }
  }

  private wind(t: Tower, dir: number, length: number, blow: number, paper: number, dt: number): void {
    const { fx } = this;
    const [dx, dy] = DIRS[dir];
    const n = Math.round(5 + length * 1.6);
    for (let i = 0; i < n; i++) {
      const speed = 0.55 + own(i, 3) * 0.35;
      const life = this.time * speed * (blow > 1.2 ? 1.6 : 1) + own(i, 5) + t.id * 0.37;
      const k = life % 1;
      const turn = Math.floor(life);
      const side = (own(i * 7 + turn, 2) - 0.5) * 2 * WIND_R * (0.45 + 0.55 * Math.min(1, k * 2.5));
      const y = 0.16 + own(i + turn * 3, 6) * 0.85;
      const long = 0.7 + own(i, 8) * 0.8;
      const p: number[] = [];
      for (let j = 0; j <= 7; j++) {
        const d = Math.min(length + 0.4, 0.35 + k * length + (j / 7 - 0.5) * long);
        const w = side + 0.07 * Math.sin(d * 3.2 + i);
        p.push(t.x + dx * d - dy * w, y, t.y + dy * d + dx * w);
      }
      fx.line(p, 0.035 + 0.02 * blow, C.white, Math.sin(k * Math.PI) * Math.min(0.9, 0.42 * blow), { soft: 1, ends: 0.35 });
    }
    const sheets = [0, 1.2, 5, 10, 22][paper] ?? 0;
    if (Math.random() < dt * sheets * fx.amount) {
      const side = (Math.random() - 0.5) * 1.5 * WIND_R;
      const v = length * (0.8 + Math.random() * 0.5);
      fx.bit('paper', t.x + dx * 0.4 - dy * side, 0.35 + Math.random() * 0.6, t.y + dy * 0.4 + dx * side, { vx: dx * v, vz: dy * v, vy: 0.3, life: 0.85, s0: 0.22, s1: 0.2, rot: Math.random() * TAU, vr: 9, c: paper >= 3 ? C.cream : C.white, rise: 0.1 });
    }
  }

  /** Puddles, stamps, paper up to your knees, smoke. */
  private things(dt: number): void {
    const { g, pup, fx } = this;
    for (const p of g.s.piles) {
      const by = g.tower(p.by);
      const age = (this.seenPile.get(p.id) ?? 0) + dt;
      this.seenPile.set(p.id, age);
      // It spreads, and it dries up from the edges.
      const wet = Math.min(1, age * 5) * Math.min(1, p.life / 1.5) * (0.62 + 0.38 * (p.left / p.of));
      if (by) pup.add(`items/${puddle(g.original(by) ?? by)}`, { x: p.x, y: 0.006, z: p.y, turn: own(p.id) * 6, scale: Math.max(0.05, wet * 1.12) });
      if (Math.random() < dt * 0.5) fx.bit('star', p.x + (Math.random() - 0.5) * 0.5, 0.06, p.y + (Math.random() - 0.5) * 0.5, { life: 0.5, s0: 0.03, s1: 0.16, c: C.white, add: 1 });
    }
    if (this.seenPile.size > 200) for (const id of this.seenPile.keys()) if (!g.s.piles.some((p) => p.id === id)) this.seenPile.delete(id);
    for (const m of this.stamps) {
      m.t += dt;
      const size = Math.max(0.75, m.r * 1.15);
      if (m.t < DOWN + STAYS + GONE) {
        const up = m.t < DOWN ? 1 - m.t / DOWN : Math.max(0, (m.t - DOWN - STAYS) / GONE);
        const hit = m.t > DOWN && m.t < DOWN + 0.1 ? 1 - (m.t - DOWN) / 0.1 : 0;
        pup.add(m.item, { x: m.x, y: up * 1.7 + 0.01, z: m.y, turn: m.rot, scale: size * (1 - 0.6 * (m.t > DOWN ? up : 0)), squash: -0.22 * hit, fade: m.t > DOWN ? up * 0.9 : 0 });
        fx.now('blob', m.x, 0.014, m.y, size * 1.6, C.ink, 0.5 * (1 - up * 0.7), { flat: true });
      }
      if (m.t > DOWN) pup.add('items/denied', { x: m.x, y: 0.008, z: m.y, turn: m.rot, scale: size * 1.05, fade: Math.max(0, Math.min(0.96, (m.t - INK + 0.5) * 2)) });
    }
    this.stamps = this.stamps.filter((m) => m.t < INK);
    for (const a of this.arcs) {
      a.t -= dt;
      const p: number[] = [];
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        const j = Math.sin(k * Math.PI) * 0.35;
        p.push(a.x0 + (a.x - a.x0) * k + (Math.random() - 0.5) * j, a.y0 + (0.8 - a.y0) * k + (Math.random() - 0.3) * j, a.z0 + (a.z - a.z0) * k + (Math.random() - 0.5) * j);
      }
      fx.line(p, a.w * 2.6, C.sky, 0.5, { add: 1, soft: 1 });
      fx.line(p, a.w, C.white, 1, { add: 1 });
    }
    this.arcs = this.arcs.filter((a) => a.t > 0);
    g.s.craters.forEach((c, i) => {
      const by = g.tower(c.by);
      const deep = by && (g.original(by) ?? by).lv >= 5 && i % 3 === 0;
      const full = g.tower(c.by) ? (g.stats(g.tower(c.by)!).litter?.time ?? 4) : 4;
      const k = Math.min(1, (full - c.life) * 6 + 0.2) * Math.min(1, c.life * 1.4);
      pup.add(deep ? 'items/drift' : 'items/litter', { x: c.x, y: -0.12 * (1 - k), z: c.y, turn: own(Math.round(c.x * 97 + c.y * 31)) * 6, scale: c.r * (deep ? 0.72 : 0.95) * (0.7 + 0.3 * k) });
    });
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
  }

  // ---------------------------------------------------------------- the cat, and cups

  /** The cushion on your desk. */
  get catAt(): { x: number; y: number; z: number } {
    const [dx, dy] = this.g.level.desk;
    const a = ((this.g.level.deskTurn ?? 0) * -Math.PI) / 2;
    const [ox, oz] = [0, 0.58];
    return { x: dx + 0.5 + ox * Math.cos(a) + oz * Math.sin(a), y: 0.64, z: dy + 0.5 - ox * Math.sin(a) + oz * Math.cos(a) };
  }

  /** Somebody strokes her. */
  pet(): void {
    const c = this.catAt;
    const awake = this.g.s.tick >= this.g.s.catAt;
    if (awake) this.hop = Math.max(this.hop, 0.45);
    for (let i = 0; i < 3; i++) this.wait(i * 0.14, () => this.fx.bit('heart', c.x + (Math.random() - 0.5) * 0.4, c.y + 0.5, c.z, { life: 1.1, vy: 0.7, s0: 0.1 * this.big, s1: 0.26 * this.big, c: C.pink, a: 1 }));
    this.sound.play('purr', { pan: this.pan(c.x, c.z) });
  }

  /** On a small screen she is a bigger cat. */
  private get grown(): number {
    return Math.min(1.5, Math.sqrt(this.big));
  }

  private cat(dt: number, real: number): void {
    const { g, pup, fx } = this;
    const c = this.catAt;
    const [vx, vz] = this.toEye();
    const eye = Math.atan2(vx, vz);
    this.hop = Math.max(0, this.hop - Math.max(dt, real * 0.6) * 1.9);
    if (g.s.tick < g.s.catAt) {
      pup.add('items/cat_nap', { x: c.x, y: c.y, z: c.z, turn: eye + 0.15, kick: 0.5 + 0.5 * Math.sin(this.time * 1.8), scale: 1.22 * this.grown });
      for (let i = 0; i < 2; i++) {
        const k = (this.time * 0.45 + i / 2) % 1;
        fx.now('zed', c.x + 0.24 + k * 0.22, c.y + 0.34 + k * 0.6, c.z, (0.16 + k * 0.16) * this.big, C.white, Math.sin(k * Math.PI));
      }
      return;
    }
    // She looks at whoever is closest, and otherwise at you.
    let to = eye;
    let far = 5.5;
    for (const b of this.bodies.values()) {
      const d = Math.hypot(b.sx - c.x, b.sy - c.z);
      if (b.dying >= 0 || d > far) continue;
      far = d;
      to = Math.atan2(b.sx - c.x, b.sy - c.z);
    }
    const sit = eye + 0.1;
    const want = Math.max(-1.15, Math.min(1.15, near(to, sit)));
    this.gaze += (want - this.gaze) * Math.min(1, dt * 5);
    const up = Math.abs(Math.sin(this.hop * Math.PI * 1.5)) * this.hop;
    pup.add('items/cat', { x: c.x, y: c.y + up * 0.5, z: c.z, turn: sit, aim: this.gaze, squash: up > 0.05 ? -0.12 * up : 0.14 * this.hop, kick: 0, scale: 1.32 * this.grown });
  }

  private cups(dt: number): void {
    const { g, pup, fx } = this;
    for (const c of g.s.cups) {
      const wait = this.drops.get(c.id) ?? 0;
      if (wait > 0) this.drops.set(c.id, wait - dt);
      const fall = Math.max(0, Math.min(1, wait / 0.45));
      if (wait > 0.45) continue;
      const left = c.until - g.time;
      // It blinks when it is nearly cold.
      const fade = left < 2.5 ? 0.35 + 0.35 * Math.sin(this.time * 14) : 0;
      const beat = (this.time * 1.1 + own(c.id)) % 1;
      const bob = Math.abs(Math.sin(this.time * 3.4 + c.id)) * 0.07;
      fx.now('glow', c.x, 0.3, c.y, 1.7, C.mustard, 0.6 * (1 - fade), { add: 1 });
      fx.now('ring', c.x, 0.03, c.y, 0.55 + beat * 0.75, C.mustard, (1 - beat) * 0.95, { flat: true });
      fx.now('blob', c.x, 0.014, c.y, 0.6, C.ink, 0.4, { flat: true });
      pup.add('items/cup_left', { x: c.x, y: 0.02 + bob + fall * fall * 1.1, z: c.y, turn: 0.5, scale: 1.5 * this.big ** 0.4, spin: fall * 6, fade });
      if (Math.random() < dt * 3) fx.bit('puff', c.x, 0.4, c.y, { life: 0.9, s0: 0.08, s1: 0.24, vy: 0.45, c: C.white, a: 0.5 });
    }
    if (this.drops.size > g.s.cups.length) for (const id of this.drops.keys()) if (!g.s.cups.some((c) => c.id === id)) this.drops.delete(id);
  }

  /** Before the first wave, and when a door opens that was closed so far: arrows from the door to your desk. */
  private way(): void {
    const { g, fx } = this;
    if (g.level.shift || !this.tips) return;
    const plan = g.s.phase === 'plan';
    const next = g.s.wave + 1;
    if (!plan && (g.s.timer > 6 || next > g.waves.total || g.level.allDoors || g.route(next) === g.route(Math.max(1, g.s.wave)))) return;
    const tracks = g.level.allDoors ? g.board.tracks.slice(0, g.board.routes) : [g.board.tracks[g.route(next)]];
    for (const track of tracks) {
      for (let d = 0.4 + ((this.time * 1.5) % 1.15); d < track.len - 0.5; d += 1.15) {
        const p = trackAt(track, d, this.at);
        if (!g.onFloor(p)) continue;
        // A wave of light runs along them, from the door to the desk.
        const lit = Math.max(0, 1 - Math.abs(((this.time * 7) % (track.len + 6)) - d) / 2.2);
        fx.now('arrow', p.x, 0.03, p.y, 0.46 + 0.2 * lit, lit > 0.05 ? C.mustard : C.white, 0.62 + 0.38 * lit, { flat: true, rot: along(p.dx, p.dy) });
      }
    }
    const beat = (this.time * 0.9) % 1;
    const [x, y] = g.level.desk;
    fx.now('ring', x + 0.5, 0.05, y + 0.5, 1.2 + beat * 1.5, C.tomato, (1 - beat) * 0.9, { flat: true });
  }

  /** How far behind the table still is, in quarter turns. */
  private tableTurn(): number {
    const t = this.g.level.turn!;
    const p = this.g.onTable(t.x + t.n / 2 + 1, t.y + t.n / 2);
    return Math.atan2(-(p.y - t.y - t.n / 2), p.x - t.x - t.n / 2) / (Math.PI / 2);
  }

  /** The lift: steps that go by behind the openings, and whoever stands on them. */
  private lift(dt: number): void {
    const { g, pup, fx } = this;
    const { rides, crossings } = g.level;
    if (!rides) return;
    const shut = crossings?.some((c) => c.kind === 'door' && g.shut(c)) ?? false;
    if (!shut) this.lifted += dt * LIFT_V;
    for (const s of this.shafts) {
      const riders = this.riding.filter((r) => r.x === s.x);
      for (let k = 0; k < 2; k++) {
        const at = (((this.lifted * s.dir + k * LIFT_GAP + s.x * 0.37) % (LIFT_GAP * 2)) + LIFT_GAP * 2) % (LIFT_GAP * 2);
        const y = at - 1;
        if (y > LIFT_TOP || riders.some((r) => Math.abs(r.y - y) < 0.9)) continue;
        pup.add('movers/liftstep', { x: s.x, y, z: s.z, turn: 0 });
      }
      // Two who get in together share a step.
      const drawn: number[] = [];
      for (const { y } of riders) {
        if (y > LIFT_TOP || drawn.some((d) => Math.abs(d - y) < 0.7)) continue;
        drawn.push(y);
        pup.add('movers/liftstep', { x: s.x, y, z: s.z, turn: 0 });
      }
      const on = !shut || Math.sin(this.time * 9) > 0;
      if (on) fx.now('glow', s.x, 1.76, s.z + 0.5, shut ? 0.75 : 0.42, shut ? C.tomato : C.mustard, 0.95, { add: 1, near: 0.15 });
      if (shut) pup.add('movers/outoforder', { x: s.x, y: 0, z: s.z + 0.66, turn: 0, scale: 1.25 });
    }
  }

  private outside(x: number, z: number): boolean {
    const { w, h } = this.g.level;
    return x < 0 || z < 0 || x > w || z > h;
  }

  /** Where somebody in the lift is to be drawn: they step in, go up or down with the step, and come out on the other floor. */
  private inLift(f: Foe): { x: number; y: number; z: number } | null {
    const i = this.g.board.tracks[f.track].rides.findIndex((r) => f.d >= r.from && f.d < r.to);
    if (i < 0) return null;
    const ride = this.g.board.tracks[f.track].rides[i];
    const dir = this.g.level.rides?.[i] === 'down' ? -1 : 1;
    const t = ((f.d - ride.from) / (ride.to - ride.from)) * ride.time;
    const left = ride.time - t;
    const end = this.g.board.tracks[f.track];
    const [p, k] = t < left ? [trackAt(end, ride.from - 0.02, this.at), t] : [trackAt(end, ride.to + 0.02, this.at), left];
    const x = p.x;
    const z = Math.floor(p.y) - 0.45;
    const step = Math.min(1, k / 0.35);
    const y = Math.max(0, k - 0.35) * LIFT_V * (t < left ? dir : -dir);
    return { x, y, z: p.y + (z - p.y) * step };
  }

  /** A door between two rooms, with a lamp above it. */
  private halldoor(c: Crossing, i: number, dt: number): void {
    const { g, pup, fx } = this;
    const shut = g.shut(c);
    const was = this.ajar[i] ?? 0;
    const open = (this.ajar[i] = Math.max(0, Math.min(1, was + (shut ? -dt * 4 : dt * 3))));
    for (const [x, z] of c.at) {
      pup.add('movers/halldoor', { x, y: 0, z, turn: Math.PI / 2, open });
      fx.now('glow', x, 1.57, z, 0.7, shut ? C.tomato : C.leaf, 1, { add: 1, near: 0.2 });
    }
  }

  /** Lamps with a motion sensor: a pool of light under the ones that burn. */
  private sensors(dt: number): void {
    const { g, fx } = this;
    g.board.lamps.forEach((l, i) => {
      const on = (g.s.lamps[i] ?? 0) > g.time ? 1 : 0;
      const k = (this.bright[i] = Math.max(0, Math.min(1, (this.bright[i] ?? 0) + (on ? dt * 6 : -dt * 1.5))));
      if (k <= 0) return;
      const lamp = g.level.decor.find((d) => d.p === 'sensor_lamp' && d.x >= l.x && d.y >= l.y && d.x < l.x + l.w && d.y < l.y + l.h);
      const [x, z] = lamp ? [lamp.x + 0.5, lamp.y + 0.5] : [l.x + l.w / 2, l.y + l.h / 2];
      const flicker = k < 1 && on ? 0.6 + 0.4 * Math.sin(this.time * 60) : 1;
      // Tile by tile, so the light ends where the rule ends.
      for (let j = 0; j < l.h; j++) for (let n = 0; n < l.w; n++) fx.now('blob', l.x + n + 0.5, 0.04, l.y + j + 0.5, 2.9, LAMPLIGHT, 0.13 * k * flicker, { flat: true, add: 1 });
      fx.now('glow', x, 1.4, z, 1.5, C.cream, 0.9 * k * flicker, { add: 1, near: 0.3 });
      fx.now('glow', x, 1.0, z + 0.12, 0.16, C.tomato, k, { add: 1, near: 0.1 });
    });
  }

  /** Cars that cross the walkway, and the lights that hold people back. */
  private traffic(dt: number): void {
    const { g, pup, fx } = this;
    for (const [i, c] of (g.level.crossings ?? []).entries()) {
      if (c.kind === 'door') {
        if (!g.level.rides) this.halldoor(c, i, dt);
        continue;
      }
      const t = (g.time - c.first) % c.every;
      const shut = g.shut(c);
      for (const [x, y] of c.lights ?? []) {
        pup.add('movers/signal', { x, y: 0, z: y, turn: 0 });
        // Amber does not exist here: the last second of green blinks.
        const soon = !shut && g.s.phase === 'running' && ((c.first - g.time + 1e4 * c.every) % c.every) < 1.5;
        if (shut) fx.now('glow', x, 1.35, y + 0.12, 0.62, C.tomato, 1, { add: 1, near: 0.15 });
        else if (!soon || Math.sin(this.time * 20) > 0) fx.now('glow', x, 1.14, y + 0.12, 0.5, C.leaf, 0.95, { add: 1, near: 0.15 });
      }
      if (!shut || !c.from || !c.to) continue;
      const [[ax, ay], [bx, by]] = [c.from, c.to];
      const long = Math.hypot(bx - ax, by - ay);
      const [ux, uy] = [(bx - ax) / long, (by - ay) / long];
      const run = Math.floor((g.time - c.first) / c.every);
      const n = Math.max(1, Math.floor(c.time / 2.2));
      const speed = long / (c.time - 0.8 - (n - 1) * 1.7);
      for (let i = 0; i < n; i++) {
        const d = (t - 0.7 - i * 1.7) * speed;
        if (d < 0 || d > long) continue;
        const [x, z] = [ax + ux * d, ay + uy * d];
        const hop = 0.012 * Math.sin(this.time * 31 + i);
        pup.add(`movers/car${(run * 2 + i) % 3}`, { x, y: hop, z, turn: Math.atan2(ux, uy) });
        fx.now('blob', x, 0.014, z, 2.9, C.ink, 0.5, { flat: true });
        for (const s of [-0.44, 0.44]) {
          fx.now('glow', x + ux * 1.35 - uy * s, 0.42, z + uy * 1.35 + ux * s, 0.5, C.cream, 0.9, { add: 1 });
          fx.now('glow', x + ux * 2.6 - uy * s, 0.03, z + uy * 2.6 + ux * s, 2.2, C.mustard, 0.3, { flat: true, add: 1 });
        }
        if (Math.random() < dt * 26) fx.bit('puff', x - ux * 1.4, 0.2, z - uy * 1.4, { life: 1.5, s0: 0.25, s1: 1.1, vy: 0.35, vx: (Math.random() - 0.5) * 0.6, c: C.grey, a: 0.45, drag: 1 });
      }
    }
  }

  /** Walls that come out of the floor, and arrows along the way people take now. */
  private walls(dt: number): void {
    const { g, pup, fx } = this;
    const { shift } = g.level;
    if (!shift) return;
    const now = g.route(Math.max(1, g.s.wave));
    shift.walls.forEach((w, i) => {
      // Not while somebody still walks there.
      const busy = g.s.foes.some((f) => !w.up.includes(f.track) && Math.hypot(f.x - w.x, f.y - w.y) < 1.1);
      const want = w.up.includes(now) && !busy ? 1 : 0;
      const k = (this.risen[i] ??= want);
      this.risen[i] = Math.max(0, Math.min(1, k + Math.sign(want - k) * Math.min(Math.abs(want - k), dt * 1.8)));
      const up = this.risen[i] * this.risen[i] * (3 - 2 * this.risen[i]);
      const t = w.t ?? 0;
      if (up > 0.01) pup.add('movers/partition', { x: w.x, y: (up - 1) * 0.92, z: w.y, turn: (-t * Math.PI) / 2 });
      if (k > 0 && k < 1 && Math.random() < dt * 12) fx.bit('puff', w.x + (Math.random() - 0.5) * (t ? 0.2 : 1), 0.06, w.y + (Math.random() - 0.5) * (t ? 1 : 0.2), { life: 0.5, s0: 0.14, s1: 0.4, vy: 0.3, c: C.cream, a: 0.5 });
    });
    // Before the walls move the arrows already show the new way.
    const soon = g.s.wave > 0 && g.s.timer < 5 ? g.route(g.s.wave + 1) : now;
    const track = g.board.tracks[soon];
    for (let d = 1.5 + ((this.time * 1.2) % 1.6); d < track.len - 0.6; d += 1.6) {
      const p = trackAt(track, d, this.at);
      if (g.onFloor(p)) fx.now('arrow', p.x, 0.028, p.y, 0.4, soon === now ? C.white : C.tomato, 0.75, { flat: true, rot: along(p.dx, p.dy) });
    }
  }

  /** The parts of the floor that move: belts, the table, trays going round. */
  private moving(dt: number): void {
    const { g, pup, fx } = this;
    const { turn, belts } = g.level;
    const { w } = g.board;
    if (turn) {
      const x = turn.x + turn.n / 2;
      const z = turn.y + turn.n / 2;
      pup.add(turn.still ? 'movers/skyring' : 'movers/turntable', { x, y: 0, z, turn: (-g.s.turned * Math.PI) / 2 + (this.tableTurn() * Math.PI) / 2 });
      if (!turn.still) fx.now('blob', x, 0.02, z, turn.n * 1.45, C.ink, 0.5, { flat: true });
    }
    for (const { tiles, every } of g.board.rings) {
      const n = tiles.length;
      const mid = (i: number): [number, number] => [(tiles[(i + n) % n] % w) + 0.5, Math.floor(tiles[(i + n) % n] / w) + 0.5];
      const top = g.board.tops[tiles[0]];
      for (let j = 0; j < n * 2; j++) {
        const at = (j / 2 + g.time / every) % n;
        const i = Math.floor(at);
        const k = at - i;
        const [a, b] = [mid(i), mid(i + 1)];
        // Links turn along when they go round a corner.
        const back = mid(i - 1);
        const on = mid(i + 2);
        const [ix, iz] = k < 0.5 ? [a[0] - back[0], a[1] - back[1]] : [b[0] - a[0], b[1] - a[1]];
        const [ox, oz] = k < 0.5 ? [b[0] - a[0], b[1] - a[1]] : [on[0] - b[0], on[1] - b[1]];
        const f = k < 0.5 ? k + 0.5 : k - 0.5;
        const turn = Math.atan2(ix * (1 - f) + ox * f, iz * (1 - f) + oz * f);
        const x = a[0] + (b[0] - a[0]) * k;
        const z = a[1] + (b[1] - a[1]) * k;
        pup.add('movers/slat', { x, y: top - 0.03 + (j % 2) * 0.003, z, turn });
        const near = tiles[Math.round(at) % n];
        if (j % 2 === 0 && own(j, 5) < 0.55 && !g.towerAt(near % w, Math.floor(near / w))) pup.add(`movers/dish${Math.floor(own(j, 6) * 3)}`, { x, y: top - 0.03, z, turn: turn + own(j, 7) - 0.5 });
      }
    }
    for (const d of g.level.decor) {
      if (d.p !== 'sorter') continue;
      // In at one end and out at the other, along with the belts.
      this.sorted += dt * g.beltWay() * -0.7;
      const long = d.w - 1.3;
      for (let i = 0; i < 3; i++) {
        const k = (((this.sorted / long + i / 3) % 1) + 1) % 1;
        pup.add(`movers/parcel${i}`, { x: d.x + d.w / 2 + (k - 0.5) * long, y: 0.6, z: d.y + d.h / 2, turn: 0.1 * (i - 1) });
      }
    }
    this.traffic(dt);
    this.lift(dt);
    this.sensors(dt);
    this.walls(dt);
    // Which way the belts run now, and whether the next wave turns them round.
    const way = g.beltWay();
    const flips = g.s.wave > 0 && g.beltWay(g.s.wave + 1) !== way && g.s.timer < 6;
    for (const b of belts ?? []) {
      const [dx, dy] = way > 0 ? DIRS[b.to] : [-DIRS[b.to][0], -DIRS[b.to][1]];
      const long = dx ? b.w : b.h;
      const wide = dx ? b.h : b.w;
      const x0 = dx > 0 ? b.x : dx < 0 ? b.x + b.w : b.x + b.w / 2;
      const z0 = dy > 0 ? b.y : dy < 0 ? b.y + b.h : b.y + b.h / 2;
      const off = (this.time * b.v) % 0.5;
      for (let d = off; d < long; d += 0.5) {
        const [cx, cz] = [x0 + dx * d, z0 + dy * d];
        const e = wide * 0.44;
        fx.line([cx - dy * e, 0.035, cz - dx * e, cx + dx * 0.16, 0.035, cz + dy * 0.16, cx + dy * e, 0.035, cz + dx * e], 0.055, flips && Math.sin(this.time * 12) > 0 ? C.tomato : C.cream, 0.5 * Math.min(1, d * 3, (long - d) * 3), { flat: true });
      }
    }
  }

  private floor(dt: number): void {
    const { g, pup } = this;
    this.moving(dt);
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
      if (m.item) pup.add(m.item, { x: m.x, y: m.y, z: m.z, turn, spin: m.spin ? m.t * m.spin : Math.sin(m.t * 40) * 0.25 });
      if (m.streak) fx.bit('glow', m.x, m.y, m.z, { life: 0.16, s0: 0.3, s1: 0.05, c: m.streak, add: 1, a: 0.8 });
      if (m.arc > 1) fx.now('blob', m.x, 0.015, m.z, 0.5, C.ink, 0.35, { flat: true });
      keep.push(m);
    }
    this.flying = keep;
  }
}
