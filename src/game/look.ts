// How towers and colleagues behave on screen: what flies, from where, and what it does when it lands.
import { C, type Cell, type RGB } from '../render/fx';
import type { Sfx } from '../audio/sound';

type Tier3 = readonly [number, number, number];

export interface ShotLook {
  /** A model from items.bin for these tiers, or null for something drawn as light. */
  item: ((t: Tier3) => string) | null;
  /** Height and distance of the place it leaves the tower. */
  y: number;
  r: number;
  arc?: number;
  streak?: RGB;
  bits: Cell;
  c: readonly RGB[];
  sound: Sfx;
}

const paper = [C.white, C.cream];
const none = (bits: Cell, c: readonly RGB[], sound: Sfx): ShotLook => ({ item: null, y: 0.8, r: 0, bits, c, sound });
export const SHOT: Record<string, ShotLook> = {
  coffee: none('puff', [C.white], 'coffee'),
  stapler: { item: ([a]) => (a >= 4 ? 'nail' : 'staple'), y: 0.74, r: 0.5, streak: C.cream, bits: 'staple', c: [C.white, C.grey], sound: 'staple' },
  computer: { item: ([a]) => (a >= 3 ? 'mail_red' : a >= 1 ? 'mail_clip' : 'mail'), y: 0.7, r: 0.4, bits: 'paper', c: paper, sound: 'mail' },
  speaker: none('note', [C.cream, C.petrol], 'pulse'),
  cabinet: none('paper', paper, 'slam'),
  number: none('slip', [C.mustard, C.cream], 'next'),
  microwave: none('drop', [C.leaf], 'sizzle'),
  tacks: none('spark', [C.mustard, C.white], 'tack'),
  phone: none('spark', [C.mustard, C.cream], 'ring'),
  fan: none('paper', paper, 'wind'),
  catapult: { item: ([a, , c]) => lobbed([a, 0, c]), y: 0.9, r: 0, arc: 2.6, bits: 'chip', c: [C.white, C.coffee], sound: 'lob' },
  lamp: none('glow', [C.cream], 'sizzle'),
  tape: none('chip', [C.cork, C.cream], 'rip'),
  copier: none('paper', paper, 'paper'),
  chair: none('spark', [C.white, C.mustard], 'knock'),
  cake: none('confetti', [C.pink, C.cream, C.tomato], 'splat'),
};

/** What is on the end of the ruler. */
export function lobbed([a, , c]: Tier3): string {
  if (c >= 2 && c >= a) return c >= 4 ? 'exercise_ball' : c >= 3 ? 'football' : 'stress_ball';
  return a >= 4 ? 'urn' : a >= 3 ? 'thermos' : a >= 2 ? 'paperweight' : 'mug_fly';
}

/** The tape itself: its colour, how wide, and the colour of the line along the edge. */
export function tapeLook([a, b, c]: Tier3): { c: RGB; w: number; edge: RGB; a: number } {
  if (a >= 4) return { c: C.pink, w: 0.42, edge: C.cream, a: 0.95 };
  if (a >= 3) return { c: [0.52, 0.55, 0.55], w: 0.38, edge: C.grey, a: 1 };
  if (b >= 4) return { c: C.tomato, w: 0.34, edge: C.white, a: 1 };
  if (c >= 3) return { c: C.mustard, w: 0.38, edge: C.cork, a: 0.9 };
  if (a >= 1) return { c: C.cork, w: 0.32, edge: [0.6, 0.42, 0.25], a: 0.95 };
  return { c: [0.94, 0.88, 0.66], w: 0.28, edge: C.white, a: 0.75 };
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
};
/** Bosses are a third larger, so they take longer steps. */
const BOSS = G(3.8, 0.02, 1.72, 1.5, 1.36);
export const gait = (k: string): Gait => GAIT[k] ?? BOSS;
