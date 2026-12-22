// How towers and colleagues behave on screen: what flies, from where, and what it does when it lands.
import { C, type Cell, type RGB } from '../render/fx';
import type { Sfx } from '../audio/sound';

export interface ShotLook {
  /** A model from items.bin, or null for something drawn as light. */
  item: string | null;
  /** Another one from this tier of this path on: [path, tier, item]. */
  up?: readonly [number, number, string];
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
export const SHOT: Record<string, ShotLook> = {
  autoreply: { item: 'mail', up: [0, 3, 'mail_red'], y: 0.75, r: 0.4, bits: 'paper', c: paper, sound: 'mail' },
  artillery: { item: 'staple', up: [0, 4, 'nail'], y: 0.82, r: 0.5, streak: C.cream, bits: 'staple', c: [C.white, C.grey], sound: 'staple' },
  typewriter: { item: 'slip', y: 0.72, r: 0.3, bits: 'slip', c: paper, sound: 'type' },
  number: { item: null, y: 0.85, r: 0.2, bits: 'slip', c: [C.mustard, C.cream], sound: 'next' },
  shredder: { item: null, y: 0.5, r: 0, bits: 'slip', c: paper, sound: 'crinkle' },
  thumbtacks: { item: null, y: 0.1, r: 0, bits: 'spark', c: [C.mustard, C.white], sound: 'tack' },
  landline: { item: null, y: 0.7, r: 0, bits: 'spark', c: [C.leaf, C.cream], sound: 'ring' },
  fan: { item: null, y: 0.8, r: 0, bits: 'paper', c: paper, sound: 'wind' },
  projector: { item: null, y: 0.95, r: 0, bits: 'glow', c: [C.cream], sound: 'sizzle' },
  copier: { item: null, y: 0.8, r: 0, bits: 'paper', c: paper, sound: 'paper' },
  keyboardsmash: { item: null, y: 0.3, r: 0, bits: 'chip', c: [C.cream, C.grey], sound: 'smash' },
  chair: { item: null, y: 0.4, r: 0, bits: 'spark', c: [C.white, C.mustard], sound: 'knock' },
  pomodoro: { item: 'tomato', y: 1, r: 0, arc: 2.4, bits: 'splat', c: [C.tomato], sound: 'splat' },
  coffee: { item: null, y: 1, r: 0, bits: 'puff', c: [C.white], sound: 'coffee' },
  headphones: { item: null, y: 0.8, r: 0, bits: 'note', c: [C.cream, C.petrol], sound: 'pulse' },
  tube: { item: null, y: 0.8, r: 0, bits: 'chip', c: [C.cream, C.tomato], sound: 'suck' },
};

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
  chaser: G(4.4, 0.2, 1.12, 0.85),
  requester: G(5, 0.02, 1.2, 0.95),
  chatterbox: G(5, 0.02, 1.2, 0.95),
  oldguard: G(5.4, 0.06, 1.25, 1.1),
  boardmember: G(5.2, 0, 1.25, 1),
  impersonator: G(5, 0.08, 1.2, 0.9),
  coldcaller: G(5, 0.05, 1.2, 0.9),
  phonecaller: G(5, -0.03, 1.2, 0.95),
  birthday: G(4.8, -0.03, 1.25, 1),
  baby: G(3.6, 0, 2, 1.9, 1.45),
  consultant: G(3.8, 0.02, 2.3, 1.7, 1.36),
};
/** Bosses are a third larger, so they take longer steps. */
const BOSS = G(3.8, 0.02, 1.72, 1.5, 1.36);
export const gait = (k: string): Gait => GAIT[k] ?? BOSS;
