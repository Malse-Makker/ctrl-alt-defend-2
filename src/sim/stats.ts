// What a tower does with the upgrades it has.
import { boughtEffects, type Effect, type Tiers, type TowerDef } from './data/towers';

export interface Stats {
  range: number;
  interval: number;
  damage: number;
  targets: number;
  everyone: boolean;
  splash: number;
  bounce: number;
  bounceRange: number;
  aoe: number;
  bossMult: number;
  global: boolean;
  /** Needs no view: it has their number. */
  calls: boolean;
  seesHidden: boolean;
  exposes: boolean;
  breaksBoxes: boolean;
  pastBox: boolean;
  slowOnHit: { mult: number; time: number } | null;
  stunOnHit: number;
  stunnedTakes: number;
  knockback: number;
  killCoffee: number;
  // Coffee
  coffee: number;
  brew: number;
  bank: NonNullable<Effect['bank']> | null;
  waveIncome: number;
  serve: NonNullable<Effect['serve']> | null;
  // The Loudspeaker
  stun: number;
  vulnerable: number;
  worm: NonNullable<Effect['worm']> | null;
  battery: boolean;
  // The Microwave, and whatever else works a little every second
  dot: number;
  clothes: number;
  pop: NonNullable<Effect['pop']> | null;
  // Tacks
  pierce: number;
  pileLife: number;
  piles: number;
  // The Filing Cabinet
  sides: 1 | 2 | 4;
  // The cake
  slices: number;
  cakeTime: number;
  candles: number;
  bang: number;
  // The chair
  bumps: number;
  roll: number;
  rollBack: boolean;
  wide: number;
  // The catapult
  double: boolean;
  crater: NonNullable<Effect['crater']> | null;
  // Take a Number
  seats: number;
  again: number;
  // Tape
  rearm: number;
  party: number;
  network: number;
  // The fan
  headwind: number;
  gust: NonNullable<Effect['gust']> | null;
  allRound: boolean;
  // The lamp
  ramp: number;
  heatMax: number;
  heatKept: number;
  // The copier
  share: number;
  /** How much faster the copy works. */
  hurry: number;
  /** How much further it reaches. */
  stretch: number;
  // For the towers around it
  buffDigital: number;
  auraDamage: number;
  discount: number;
}

export const BOUNCE_RANGE = 2;
/** Half the width of the lane a chair rolls through. */
export const CHAIR_R = 0.5;

export function computeStats(def: TowerDef, tiers: Tiers): Stats {
  const b = def.base;
  const s: Stats = {
    range: b.range,
    interval: b.interval ?? 0,
    damage: b.damage ?? 0,
    targets: 1,
    everyone: false,
    splash: 0,
    bounce: b.bounce ?? 0,
    bounceRange: BOUNCE_RANGE,
    aoe: b.aoe ?? 0,
    bossMult: 1,
    global: b.global ?? false,
    calls: b.calls ?? false,
    seesHidden: false,
    exposes: false,
    breaksBoxes: b.breaksBoxes ?? false,
    pastBox: b.pastBox ?? false,
    slowOnHit: null,
    stunOnHit: b.stunOnHit ?? 0,
    stunnedTakes: 1,
    knockback: b.knockback ?? 0,
    killCoffee: 0,
    coffee: b.coffeeAmount ?? 0,
    brew: b.coffeeInterval ?? 0,
    bank: null,
    waveIncome: 0,
    serve: null,
    stun: b.stun ?? 0,
    vulnerable: 0,
    worm: null,
    battery: false,
    dot: b.dot ?? 0,
    clothes: 0,
    pop: null,
    pierce: b.pierce ?? 0,
    pileLife: b.pileLife ?? 0,
    piles: 1,
    sides: 1,
    slices: b.slices ?? 0,
    cakeTime: b.cakeTime ?? 0,
    candles: 0,
    bang: 0,
    bumps: b.bumps ?? 0,
    roll: b.rollSpeed ?? 0,
    rollBack: false,
    wide: CHAIR_R,
    double: false,
    crater: null,
    seats: b.seats ?? 0,
    again: 0,
    rearm: b.rearm ?? 0,
    party: 0,
    network: 0,
    headwind: b.headwind ?? 1,
    gust: null,
    allRound: false,
    ramp: b.ramp ?? 0,
    heatMax: b.heatMax ?? 1,
    heatKept: 0,
    share: b.share ?? 0,
    hurry: 1,
    stretch: 1,
    buffDigital: 1,
    auraDamage: 1,
    discount: 0,
  };
  const add = { damage: 0, dot: 0, range: 0, coffee: 0 };
  const mult = { damage: 1, dot: 1, range: 1, coffee: 1, interval: 1, aoe: 1, hop: 1, slices: 1, chair: 1, roll: 1, life: 1 };
  for (const e of boughtEffects(def, tiers)) {
    add.damage += e.damageAdd ?? 0;
    add.dot += e.dotAdd ?? 0;
    add.range += e.rangeAdd ?? 0;
    add.coffee += e.coffeeAdd ?? 0;
    mult.damage *= e.damageMult ?? 1;
    mult.dot *= e.dotMult ?? 1;
    mult.range *= e.rangeMult ?? 1;
    mult.coffee *= e.coffeeMult ?? 1;
    mult.interval *= e.intervalMult ?? 1;
    mult.aoe *= e.aoeMult ?? 1;
    mult.hop *= e.bounceRangeMult ?? 1;
    mult.slices *= e.slicesMult ?? 1;
    mult.chair *= e.bumpsMult ?? 1;
    mult.roll *= e.speedMult ?? 1;
    mult.life *= e.pileLifeMult ?? 1;
    s.targets += e.targetsAdd ?? 0;
    s.splash += e.splash ?? 0;
    s.bounce += e.bounce ?? 0;
    s.killCoffee += e.killCoffee ?? 0;
    s.waveIncome += e.waveIncome ?? 0;
    s.vulnerable += e.vulnerableAdd ?? 0;
    s.pierce += e.pierceAdd ?? 0;
    s.piles += e.pilesAdd ?? 0;
    s.slices += e.slicesAdd ?? 0;
    s.cakeTime += e.cakeTimeAdd ?? 0;
    s.bumps += e.bumpsAdd ?? 0;
    s.seats += e.seatsAdd ?? 0;
    s.share += e.shareAdd ?? 0;
    s.rearm *= e.rearmMult ?? 1;
    s.ramp *= e.rampMult ?? 1;
    // Of these only the best one counts.
    s.bossMult = Math.max(s.bossMult, e.bossMult ?? 0);
    s.stunOnHit = Math.max(s.stunOnHit, e.stunOnHit ?? 0);
    s.stun = Math.max(s.stun, e.stun ?? 0);
    s.stunnedTakes = Math.max(s.stunnedTakes, e.stunnedTakes ?? 0);
    s.knockback = Math.max(s.knockback, e.knockback ?? 0);
    s.clothes = Math.max(s.clothes, e.clothes ?? 0);
    s.candles = Math.max(s.candles, e.candles ?? 0);
    s.bang = Math.max(s.bang, e.bang ?? 0);
    s.auraDamage = Math.max(s.auraDamage, e.auraDamage ?? 0);
    s.aoe = Math.max(s.aoe, e.aoe ?? 0);
    s.again = Math.max(s.again, e.again ?? 0);
    s.party = Math.max(s.party, e.party ?? 0);
    s.network = Math.max(s.network, e.network ?? 0);
    s.heatMax = Math.max(s.heatMax, e.heatMax ?? 0);
    s.heatKept = Math.max(s.heatKept, e.heatKept ?? 0);
    s.discount = Math.max(s.discount, e.discount ?? 0);
    s.wide = Math.max(s.wide, e.wide ?? 0);
    s.headwind = Math.min(s.headwind, e.headwind ?? 1);
    s.buffDigital = Math.min(s.buffDigital, e.buffDigital ?? 1);
    if (e.sides && e.sides > s.sides) s.sides = e.sides;
    if (e.crater && (!s.crater || e.crater.dps > s.crater.dps)) s.crater = e.crater;
    if (e.bank) s.bank = e.bank;
    if (e.serve) s.serve = e.serve;
    if (e.pop) s.pop = e.pop;
    if (e.gust) s.gust = e.gust;
    if (e.worm) s.worm = e.worm;
    if (e.slowOnHit) s.slowOnHit = e.slowOnHit;
    s.everyone ||= e.everyone ?? false;
    s.allRound ||= e.allRound ?? false;
    s.battery ||= e.battery ?? false;
    s.seesHidden ||= e.seesHidden ?? false;
    s.exposes ||= e.exposes ?? false;
    s.breaksBoxes ||= e.breaksBoxes ?? false;
    s.rollBack ||= e.rollBack ?? false;
    s.double ||= e.double ?? false;
  }
  s.damage = (s.damage + add.damage) * mult.damage;
  s.dot = (s.dot + add.dot) * mult.dot;
  s.range = (s.range + add.range) * mult.range;
  s.coffee = (s.coffee + add.coffee) * mult.coffee;
  s.hurry = mult.interval;
  s.stretch = mult.range;
  s.aoe *= mult.aoe;
  s.bounceRange *= mult.hop;
  s.slices *= mult.slices;
  s.bumps *= mult.chair;
  s.roll *= mult.roll;
  s.pileLife *= mult.life;
  if (def.role === 'economy') s.brew *= mult.interval;
  else s.interval *= mult.interval;
  return s;
}

/** Towers that aim at somebody need to see them. A smell, a telephone or a tack does not. */
export function needsSight(def: Pick<TowerDef, 'role' | 'base'>): boolean {
  return (def.role === 'damage' && !def.base.calls) || def.role === 'beam';
}

/** What a copier may copy. */
export const canCopy = (def: TowerDef): boolean => !def.special && def.role !== 'economy' && def.role !== 'copy';

/** The original as the copier does it: weaker, and with the copier's own extras. */
export function copied(own: Stats, src: Stats): Stats {
  const k = own.share;
  return {
    ...src,
    damage: src.damage * k,
    dot: src.dot * k,
    worm: src.worm && { ...src.worm, dps: src.worm.dps * k },
    pop: src.pop && { ...src.pop, damage: src.pop.damage * k },
    crater: src.crater && { ...src.crater, dps: src.crater.dps * k },
    interval: src.interval * own.hurry,
    range: src.global ? src.range : src.range * own.stretch,
    seesHidden: src.seesHidden || own.seesHidden,
    // What it does for its neighbours is its own business.
    buffDigital: 1,
    auraDamage: own.auraDamage,
    discount: own.discount,
    share: k,
  };
}
