// Every number about Coffee, time and stars. Change them only with numbers from tools/balance.ts.
import { TOWERS, type TowerDef } from './data/towers';

export const TICK_RATE = 30;
export const DT = 1 / TICK_RATE;

/** Seconds from one wave to the next, and how long you get when the floor is empty early. */
export const WAVE_GAP = 16;
export const CLEAR_GAP = 5;
/** Calling the next wave early pays a Coffee for every so many seconds you did not wait. */
export const EARLY_PER_COFFEE = 4;

export const SALARY_BASE = 4;
export const SELL_SHARE = 0.6;
/** Every copy of the same tower that already stands makes the next one a quarter dearer. */
export const COPY_FEE = 0.25;
export const COPY_FEE_MAX = 1;

/** What a colleague pays shrinks after wave 5, by 4% a wave, down to 40%. */
export const DAMP_FROM = 5;
export const DAMP_STEP = 0.04;
export const DAMP_FLOOR = 0.4;
/** Closer than this to the middle of the walkway you cannot build. */
export const WALK_CLEAR = 0.75;
export const BOX_COST = 40;

/** Employee of the Month: every so many waves, and how much harder that tower works for every star. */
export const STAR_EVERY = 5;
export const STAR_BONUS = 0.1;

/** An easy day: what everybody has left of their HP, and Coffee to begin with. */
export const easyHp = (floor: number): number => 0.5 - 0.017 * (Math.max(1, Math.min(15, floor)) - 1);
export const EASY_COFFEE = 20;

/** Ctrl+Alt+Del: seconds before the keys work again, how long everything hangs, what bosses lose. */
export const CAD_COOLDOWN = 80;
export const CAD_FIRST = 30;
export const CAD_FREEZE = 2.5;
export const CAD_BOSS = 0.08;
/** What is in a parcel from the Postmaster. */
export const PARCEL_COFFEE = 2;

/** The cat keeps one person busy, and then she sleeps this long. */
export const CAT_NAP = 90;
/** One in so many people leaves a cup, at most one every so many seconds. It stays warm for a while. */
export const CUP_ONE_IN = 6;
export const CUP_REST = 13;
export const CUP_WARM = 10;
export const cupCoffee = (wave: number): number => 2 + Math.min(4, Math.floor(wave / 5));
/** Seconds in which you can take back what you just bought, for all of its price. */
export const UNDO_TIME = 10;

export const RECOGNITION_LEVEL = 12;
export const RECOGNITION_FLAWLESS = 8;

/** In a team everybody starts with Coffee of their own, so people are this much heavier for every extra player. */
export const TEAM_HP = 0.35;

/** Higher up the first waves are fuller, so there is more to build before the doors open. */
export function startCoffee(level: number): number {
  return 40 + 9 * (level - 1);
}

export function damping(wave: number): number {
  return Math.max(DAMP_FLOOR, 1 - DAMP_STEP * Math.max(0, wave - DAMP_FROM));
}

export function salary(waveDone: number): number {
  return SALARY_BASE + waveDone;
}

export function placePrice(def: TowerDef, copies: number, mult = 1): number {
  return Math.round(def.cost * mult * (1 + Math.min(copies * COPY_FEE, COPY_FEE_MAX)));
}

export function sellPrice(spent: number, share = SELL_SHARE): number {
  return Math.floor(spent * share);
}

export function starsFor(left: number, start: number): 0 | 1 | 2 | 3 {
  if (left <= 0) return 0;
  const lost = start - left;
  if (left / start >= 0.9 || lost <= 3) return 3;
  if (left / start >= 0.5 || lost <= 6) return 2;
  return 1;
}

/** For Endless and Boss Rush only what you did better than last time counts. */
export function recordPay(mode: 'endless' | 'bossrush', before: number, now: number): number {
  return mode === 'endless' ? Math.max(0, Math.floor(now / 3) - Math.floor(before / 3)) : Math.max(0, now - before) * 2;
}

export function recognitionFor(stars: number, flawless: boolean): number {
  return Math.round((RECOGNITION_LEVEL * stars) / 3) + (flawless ? RECOGNITION_FLAWLESS : 0);
}

export function towerDef(id: string): TowerDef {
  const d = TOWERS[id];
  if (!d) throw new Error(`Unknown tower: ${id}`);
  return d;
}
