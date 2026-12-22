// What a tower does with the upgrades it has.
import { boughtEffects, type Effect, type Tiers, type TowerDef } from './data/towers';

export interface Stats {
  range: number;
  interval: number;
  damage: number;
  targets: number;
  splash: number;
  bounce: number;
  bounceMult: number;
  bounceRange: number;
  aoe: number;
  bossMult: number;
  global: boolean;
  seesHidden: boolean;
  exposes: boolean;
  breaksBoxes: boolean;
  silenceProof: boolean;
  slowAura: number;
  slowOnHit: { mult: number; time: number } | null;
  stunOnHit: number;
  knockback: number;
  ability: NonNullable<Effect['ability']> | null;
  killCoffee: number;
  // Coffee
  coffee: number;
  brew: number;
  bank: NonNullable<Effect['bank']> | null;
  tip: number;
  tipEverywhere: number;
  waveIncome: number;
  // Pulses and zones
  slow: number;
  slowTime: number;
  stun: number;
  stunnedTakes: number;
  vulnerable: number;
  dot: number;
  bleed: number;
  unshared: boolean;
  hpPulse: NonNullable<Effect['hpPulse']> | null;
  // Tacks
  pierce: number;
  pileLife: number;
  piles: number;
  // The keyboard
  smashR: number;
  barHp: number;
  barTime: number;
  thorns: number;
  twice: boolean;
  // The chair
  chairHp: number;
  roll: number;
  rollBack: boolean;
  // The tomato timer
  double: boolean;
  crater: NonNullable<Effect['crater']> | null;
  // The poster
  buffRate: number;
  auraDamage: number;
  auraAdd: number;
  auraRange: number;
  auraShield: boolean;
  auraHidden: boolean;
  discount: number;
}

export const BOUNCE_RANGE = 2;

export function computeStats(def: TowerDef, tiers: Tiers): Stats {
  const b = def.base;
  const s: Stats = {
    range: b.range,
    interval: b.interval ?? 0,
    damage: b.damage ?? 0,
    targets: b.targets ?? 1,
    splash: 0,
    bounce: b.bounce ?? 0,
    bounceMult: b.bounceMult ?? 1,
    bounceRange: BOUNCE_RANGE,
    aoe: b.aoe ?? 0,
    bossMult: 1,
    global: b.global ?? false,
    seesHidden: false,
    exposes: false,
    breaksBoxes: b.breaksBoxes ?? false,
    silenceProof: false,
    slowAura: b.slowAura ?? 1,
    slowOnHit: null,
    stunOnHit: 0,
    knockback: 0,
    ability: null,
    killCoffee: 0,
    coffee: b.coffeeAmount ?? 0,
    brew: b.coffeeInterval ?? 0,
    bank: null,
    tip: 0,
    tipEverywhere: 0,
    waveIncome: 0,
    slow: b.slow ?? 1,
    slowTime: b.slowTime ?? 0,
    stun: b.stun ?? 0,
    stunnedTakes: 1,
    vulnerable: 0,
    dot: b.dot ?? 0,
    bleed: 0,
    unshared: false,
    hpPulse: null,
    pierce: b.pierce ?? 0,
    pileLife: b.pileLife ?? 0,
    piles: 1,
    smashR: b.smashRadius ?? 0,
    barHp: b.barrierHp ?? 0,
    barTime: b.barrierTime ?? 0,
    thorns: 0,
    twice: false,
    chairHp: b.chairHp ?? 0,
    roll: b.rollSpeed ?? 0,
    rollBack: false,
    double: false,
    crater: null,
    buffRate: b.buffRate ?? 1,
    auraDamage: 1,
    auraAdd: 0,
    auraRange: 1,
    auraShield: false,
    auraHidden: false,
    discount: 0,
  };
  let dmgAdd = 0;
  let dmg = 1;
  let speed = 1;
  let range = 1;
  let rangeAdd = 0;
  let coffeeAdd = 0;
  let coffee = 1;
  let dotAdd = 0;
  let dot = 1;
  let smash = 1;
  let aoe = 1;
  let hop = 1;
  let bar = 1;
  let chair = 1;
  let roll = 1;
  let life = 1;
  for (const e of boughtEffects(def, tiers)) {
    dmgAdd += e.damageAdd ?? 0;
    dmg *= e.damageMult ?? 1;
    speed *= e.intervalMult ?? 1;
    range *= e.rangeMult ?? 1;
    rangeAdd += e.rangeAdd ?? 0;
    coffeeAdd += e.coffeeAdd ?? 0;
    coffee *= e.coffeeMult ?? 1;
    dotAdd += e.dotAdd ?? 0;
    dot *= e.dotMult ?? 1;
    smash *= e.radiusMult ?? 1;
    aoe *= e.aoeMult ?? 1;
    hop *= e.bounceRangeMult ?? 1;
    bar *= e.barrierHpMult ?? 1;
    chair *= e.chairHpMult ?? 1;
    roll *= e.speedMult ?? 1;
    life *= e.pileLifeMult ?? 1;
    s.targets += e.targetsAdd ?? 0;
    s.splash += e.splash ?? 0;
    s.bounce += e.bounce ?? 0;
    s.tip += e.tip ?? 0;
    s.tipEverywhere += e.tipEverywhere ?? 0;
    s.killCoffee += e.killCoffee ?? 0;
    s.waveIncome += e.waveIncome ?? 0;
    s.slowTime += e.slowTimeAdd ?? 0;
    s.vulnerable += e.vulnerableAdd ?? 0;
    s.pierce += e.pierceAdd ?? 0;
    s.piles += e.pilesAdd ?? 0;
    s.barHp += e.barrierHpAdd ?? 0;
    s.barTime += e.barrierTimeAdd ?? 0;
    s.chairHp += e.chairHpAdd ?? 0;
    s.auraAdd += e.auraDamageAdd ?? 0;
    // Of these only the best one counts.
    s.bounceMult = Math.max(s.bounceMult, e.bounceMult ?? 0);
    s.bossMult = Math.max(s.bossMult, e.bossMult ?? 0);
    s.stunOnHit = Math.max(s.stunOnHit, e.stunOnHit ?? 0);
    s.stun = Math.max(s.stun, e.stun ?? 0);
    s.stunnedTakes = Math.max(s.stunnedTakes, e.stunnedTakes ?? 0);
    s.knockback = Math.max(s.knockback, e.knockback ?? 0);
    s.bleed = Math.max(s.bleed, e.bleed ?? 0);
    s.thorns = Math.max(s.thorns, e.barrierThorns ?? 0);
    s.auraDamage = Math.max(s.auraDamage, e.auraDamage ?? 0);
    s.auraRange = Math.max(s.auraRange, e.auraRange ?? 0);
    s.discount = Math.max(s.discount, e.discount ?? 0);
    s.slow = Math.min(s.slow, e.slow ?? 1);
    s.slowAura = Math.min(s.slowAura, e.slowAura ?? 1);
    s.buffRate = Math.min(s.buffRate, e.buffRate ?? 1);
    if (e.crater && (!s.crater || e.crater.dps > s.crater.dps)) s.crater = e.crater;
    if (e.ability) s.ability = e.ability;
    if (e.bank) s.bank = e.bank;
    if (e.hpPulse) s.hpPulse = e.hpPulse;
    if (e.slowOnHit) s.slowOnHit = e.slowOnHit;
    s.seesHidden ||= e.seesHidden ?? false;
    s.exposes ||= e.exposes ?? false;
    s.breaksBoxes ||= e.breaksBoxes ?? false;
    s.silenceProof ||= e.silenceProof ?? false;
    s.unshared ||= e.unshared ?? false;
    s.twice ||= e.doubleSmash ?? false;
    s.rollBack ||= e.rollBack ?? false;
    s.double ||= e.doubleShot ?? false;
    s.auraShield ||= e.auraShield ?? false;
    s.auraHidden ||= e.auraHidden ?? false;
  }
  s.damage = (s.damage + dmgAdd) * dmg;
  s.dot = (s.dot + dotAdd) * dot;
  s.range = (s.range + rangeAdd) * range;
  s.smashR *= smash;
  s.aoe *= aoe;
  s.bounceRange *= hop;
  s.barHp *= bar;
  s.chairHp *= chair;
  s.roll *= roll;
  s.pileLife *= life;
  if (def.role === 'economy') s.brew *= speed;
  else s.interval *= speed;
  s.coffee = (s.coffee + coffeeAdd) * coffee;
  return s;
}

/** Towers that aim at somebody need to see them. Zones, pulses, tacks, the chair and tomatoes do not. */
export function needsSight(def: TowerDef): boolean {
  return def.role === 'damage' || def.role === 'smash';
}
