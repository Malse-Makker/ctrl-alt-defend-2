// What Recognition buys. Perks count when you play alone; a team starts equal.
import type { Options } from '../sim/game';
import { CAD_COOLDOWN, SELL_SHARE } from '../sim/economy';
import type { Profile } from './profile';

export interface Perk {
  id: string;
  /** The button on the machine. */
  slot: string;
  name: string;
  what: string;
  /** What it does for you now, at this many. */
  now(n: number): string;
  /** Price of each next one. */
  prices: readonly number[];
  /** You use it up, and can buy it again. */
  once?: boolean;
  /** The floor you have to finish before the machine sells it. */
  after?: number;
}

export const SMOKE_FOCUS = 15;

export const PERKS: readonly Perk[] = [
  { id: 'budget', slot: 'A1', name: 'Startup Budget', what: 'Every day starts with 10 more Coffee.', now: (n) => `+${n * 10} Coffee`, prices: [20, 40, 70] },
  { id: 'caffeine', slot: 'A2', name: 'Extra Caffeine', what: 'Every day starts with 10 more Focus.', now: (n) => `+${n * 10} Focus`, prices: [20, 40, 70] },
  { id: 'discount', slot: 'A3', name: 'Bulk Discount', what: 'Every tower and every upgrade is 5% cheaper.', now: (n) => `${n * 5}% off`, prices: [45, 90] },
  { id: 'smoke', slot: 'A4', name: 'Smoke Break', what: `Five minutes outside give you ${SMOKE_FOCUS} Focus back, once. You can carry three.`, now: (n) => `${n} in your pocket`, prices: [12, 12, 12], once: true },
  { id: 'reboot', slot: 'B1', name: 'Worn-out Del key', what: 'Ctrl Alt Del is ready again 12 seconds sooner.', now: (n) => `${n * 12} s sooner`, prices: [35, 70], after: 5 },
  { id: 'early', slot: 'B2', name: 'Early Bird', what: 'Calling the next wave early pays double.', now: () => 'double pay', prices: [40], after: 5 },
  { id: 'refs', slot: 'B3', name: 'Good References', what: 'Selling a tower gives back 75% of what you paid. It used to be 60%.', now: () => '75% back', prices: [50], after: 5 },
  { id: 'union', slot: 'B4', name: 'Union Card', what: 'You may have two of each special tower.', now: () => 'two of each', prices: [120], after: 10 },
];

export const owned = (p: Profile, id: string): number => p.perks[id] ?? 0;

export function perkOptions(p: Profile): Options {
  return {
    extraCoffee: owned(p, 'budget') * 10,
    extraFocus: owned(p, 'caffeine') * 10,
    costMult: 1 - owned(p, 'discount') * 0.05,
    rules: {
      cad: CAD_COOLDOWN - owned(p, 'reboot') * 12,
      early: owned(p, 'early') ? 2 : 1,
      sell: owned(p, 'refs') ? 0.75 : SELL_SHARE,
      specials: owned(p, 'union') ? 2 : 1,
    },
  };
}

/** Null when you can buy it, otherwise why not. */
export function perkBlock(p: Profile, k: Perk): string | null {
  const n = owned(p, k.id);
  if (k.after && p.promoted < k.after) return `For sale once you have finished floor ${k.after}`;
  if (n >= k.prices.length) return k.once ? 'Your pockets are full' : 'You have all of it';
  if (p.recognition < k.prices[n]) return `${k.prices[n] - p.recognition} Recognition short`;
  return null;
}

/** Something in the machine you can afford and do not have yet. */
export const perkWaiting = (p: Profile): boolean => PERKS.some((k) => !k.once && perkBlock(p, k) === null);

/** What people call you, by the highest floor you finished. */
export const TITLES: readonly { floor: number; name: string }[] = [
  { floor: 0, name: 'Trainee' },
  { floor: 5, name: 'Colleague' },
  { floor: 10, name: 'Senior Colleague' },
  { floor: 15, name: 'Specialist' },
];
export const titleOf = (promoted: number): string => [...TITLES].reverse().find((t) => promoted >= t.floor)!.name;
export const PROMOTION_RECOGNITION = 25;
