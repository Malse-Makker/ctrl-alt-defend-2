// What a tower does as the model it is now.
import { models, type Line, type Stats, type TowerDef } from './data/towers';

export type { Stats } from './data/towers';

/** Half the width of the lane a chair rolls through. */
export const CHAIR_R = 0.5;

const NOTHING: Stats = {
  range: 0,
  interval: 0,
  damage: 0,
  targets: 1,
  everyone: false,
  dot: 0,
  boss: 1,
  global: false,
  calls: false,
  sees: false,
  exposes: false,
  reveals: false,
  breaks: false,
  past: false,
  boxes: 1,
  aoe: 0,
  hops: 0,
  hopRange: 2,
  through: false,
  pierce: 0,
  hold: 0,
  held: 1,
  slow: null,
  push: 0,
  mark: null,
  finish: 0,
  near: null,
  coffee: 0,
  brew: 0,
  perWave: 0,
  sells: null,
  spots: 1,
  scatter: 0,
  litter: null,
  steps: 0,
  wet: 0,
  puddles: 1,
  burst: null,
  drag: 1,
  headwind: 1,
  gust: null,
  around: false,
  ramp: 0,
  heat: 1,
  back: 0,
  nap: null,
  forget: 0,
  meet: 0,
  share: 0,
  hurry: 1,
  reach: 1,
  water: 0,
  fill: 0,
  bumps: 0,
  roll: 0,
  both: false,
  wide: CHAIR_R,
};

export function computeStats(def: TowerDef, lv = 1, line: Line = 0): Stats {
  return Object.assign({}, NOTHING, def.base, ...models(def, lv, line).map((m) => m.set)) as Stats;
}

/** Towers that aim at somebody need to see them. A sound, a telephone or a puddle does not. */
export function needsSight(def: Pick<TowerDef, 'role' | 'base'>): boolean {
  return (def.role === 'shoot' && !def.base.calls) || def.role === 'beam';
}

/** What a copier may copy. */
export const canCopy = (def: TowerDef): boolean => !def.special && def.role !== 'economy' && def.role !== 'copy';

/** All its damage, times this. */
export function stronger(s: Stats, k: number): Stats {
  if (k === 1) return s;
  return {
    ...s,
    damage: s.damage * k,
    dot: s.dot * k,
    burst: s.burst && { ...s.burst, damage: s.burst.damage * k },
    litter: s.litter && { ...s.litter, dps: s.litter.dps * k },
  };
}

/** The original as the copier does it. */
export function copied(own: Stats, src: Stats): Stats {
  // What it does for its neighbours is its own business.
  return { ...stronger(src, own.share), near: own.near, share: own.share };
}
