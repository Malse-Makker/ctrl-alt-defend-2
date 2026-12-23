// How towers and colleagues behave on screen: what flies, from where, and what it does when it lands.
import type { Line } from '../sim/data/towers';
import { C, type Cell, type RGB } from '../render/fx';
import type { Sfx } from '../audio/sound';

/** A model of the catalogue. */
export interface Which {
  lv: number;
  line: Line;
}

export interface ShotLook {
  /** A model from items.bin for this tower, or null for something drawn as light. */
  item: ((w: Which) => string) | null;
  /** Height and distance of the place it leaves the tower. */
  y: number;
  r: number;
  streak?: RGB;
  bits: Cell;
  c: readonly RGB[];
  sound: Sfx;
}

const paper = [C.white, C.cream];
const none = (bits: Cell, c: readonly RGB[], sound: Sfx): ShotLook => ({ item: null, y: 0.8, r: 0, bits, c, sound });
export const SHOT: Record<string, ShotLook> = {
  coffee: none('puff', [C.white], 'coffee'),
  stapler: { item: (w) => (w.line === 2 ? 'nail' : 'staple'), y: 0.6, r: 0.5, streak: C.cream, bits: 'staple', c: [C.white, C.grey], sound: 'staple' },
  computer: { item: (w) => (w.line === 2 ? 'mail_clip' : w.line === 1 ? 'mail_red' : 'mail'), y: 0.7, r: 0.4, bits: 'paper', c: paper, sound: 'mail' },
  headphones: none('note', [C.cream, C.petrol], 'pulse'),
  stamp: none('chip', [C.tomato, C.cream], 'stamp'),
  notes: { item: sticky, y: 0.7, r: 0.4, bits: 'paper', c: [C.mustard, C.cream], sound: 'stick' },
  wetfloor: none('drop', [C.sky, C.white], 'slip'),
  bin: none('paper', paper, 'lob'),
  shredder: none('paper', paper, 'shred'),
  phone: none('spark', [C.mustard, C.cream], 'ring'),
  fan: none('paper', paper, 'wind'),
  lamp: none('glow', [C.cream], 'sizzle'),
  calendar: none('paper', [C.white, C.pink], 'flap'),
  copier: none('paper', paper, 'paper'),
  chair: none('spark', [C.white, C.mustard], 'knock'),
  cooler: none('drop', [C.sky, C.white], 'glug'),
};

/** The note itself: it flies, and then it hangs on somebody. */
export function sticky(w: Which): string {
  return w.line === 1 ? 'sticky_red' : w.line === 2 ? 'sticky' : w.lv === 2 ? 'sticky_pink' : 'sticky';
}

/** What comes out of the bin. */
export function thrown(w: Which): string {
  return w.line !== 1 ? 'ball' : w.lv === 3 ? 'book' : w.lv === 4 ? 'typewriter' : 'safe';
}

/** What lies on the walkway. */
export function puddle(w: Which): string {
  return w.line === 2 ? 'puddle_plug' : w.line === 1 ? (w.lv > 3 ? 'puddle_wax' : 'puddle_soap') : 'puddle';
}

/** What comes down on people. */
export function stamper(w: Which): string {
  return w.line === 2 ? 'stamper_auto' : w.lv === 5 ? 'stamper_big' : 'stamper';
}

/** How people move: length of a step, how far they lean into it, how tall they are. */
export interface Gait {
  step: number;
  lean: number;
  tall: number;
  wide: number;
  scale: number;
}
const G = (step: number, lean: number, tall: number, wide: number, scale = 1): Gait => ({ step, lean, tall, wide, scale });
export const GAIT: Record<string, Gait> = {
  intern: G(5.4, 0.04, 1.12, 0.85),
  newhire: G(5, 0.03, 1.2, 0.9),
  // Long pushes on wheels, leaning into it.
  courier: G(2.1, 0.24, 1.16, 0.9),
  longcoat: G(4.6, 0.05, 1.62, 1),
  sleepyhead: G(5, 0.02, 1.2, 0.95),
  safety: G(5, 0, 1.28, 1.05),
  ficus: G(5.6, 0.1, 1.45, 1),
  baker: G(5, -0.03, 1.22, 1),
  archivist: G(5.2, -0.05, 1.2, 1.1),
  oldhand: G(5, 0.05, 1.2, 0.95),
  speakerphone: G(5, -0.02, 1.2, 0.95),
  itguy: G(5, 0.04, 1.2, 0.95),
  guide: G(5, -0.02, 1.3, 0.95),
  baby: G(3.6, 0, 2, 1.9, 1.45),
  consultant: G(3.8, 0.02, 2.3, 1.7, 1.36),
  attendant: G(4, 0, 1.86, 1.5, 1.36),
  // With that parcel over his head.
  postmaster: G(3.8, -0.02, 2.4, 1.7, 1.36),
  sysadmin: G(3.6, 0.05, 1.9, 1.6, 1.36),
};
/** Bosses are a third larger, so they take longer steps. */
const BOSS = G(3.8, 0.02, 1.72, 1.5, 1.36);
export const gait = (k: string): Gait => GAIT[k] ?? BOSS;
