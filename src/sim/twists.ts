// Something is different today: one rule that changes for a whole day. Today's job on the title
// screen picks one, and the rest of the rules do not know about it.
import type { LevelDef } from './data/level-types';
import type { TowerDef } from './data/towers';

export const TWIST_IDS = ['late', 'openday', 'heavy', 'paperless', 'powercut', 'bonus', 'cat', 'sale'] as const;
export type TwistId = (typeof TWIST_IDS)[number];

export interface Twist {
  name: string;
  line: string;
  /** Everybody walks this much faster, has this much HP, comes with this many, and pays this much. */
  speed?: number;
  hp?: number;
  count?: number;
  pay?: number;
  /** Coffee extra at the start of the day, and what towers and models cost. */
  coffee?: number;
  cost?: number;
  /** Only these towers are on your keyboard, next to the ones that do no damage. */
  only?: NonNullable<TowerDef['damageClass']>;
  /** Seconds the cat sleeps. */
  nap?: number;
  /** Floors where this is no fun: too little that works against the people who come there. */
  not?: number[];
}

export const TWISTS: Record<TwistId, Twist> = {
  late: { name: 'Everybody is late', line: 'People run, but they give up sooner.', speed: 1.3, hp: 0.78 },
  openday: { name: 'Open day', line: 'Twice as many people. Each one is easy.', count: 2, hp: 0.5, pay: 0.55, not: [9, 14] },
  heavy: { name: 'Managers only', line: 'Half as many people. Each one is strong.', count: 0.5, hp: 1.9, pay: 2 },
  paperless: { name: 'Paperless office', line: 'Only towers with a plug.', only: 'digital', cost: 0.9, not: [1, 5, 6, 7, 11, 13, 14] },
  powercut: { name: 'Power cut', line: 'Only towers without a plug.', only: 'physical', cost: 0.9, not: [1, 2] },
  bonus: { name: 'Bonus day', line: 'A lot of Coffee now, less later.', coffee: 140, pay: 0.6 },
  cat: { name: 'The cat had coffee', line: 'She hardly sleeps today.', nap: 15 },
  sale: { name: 'Everything on sale', line: 'All towers are cheap. People are stronger.', cost: 0.65, hp: 1.35 },
};

/** Which twists make sense on a floor. tools/twists.ts lets a bot play all of them. */
export function twistsFor(level: LevelDef): TwistId[] {
  return TWIST_IDS.filter((id) => !TWISTS[id].not?.includes(level.id));
}
