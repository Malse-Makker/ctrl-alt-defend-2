// What a tower can do as bars instead of numbers: one sign and one bar per thing. The next model shows
// the same bars with the part that comes on top.
import type { SignName } from '../ui/signs';
import type { TowerDef } from '../sim/data/towers';
import type { Stats } from '../sim/stats';

export type Gauges = Map<SignName, number>;

const clamp = (v: number): number => Math.max(0.05, Math.min(1, v));
/** Damage goes from 1 to 360: on a straight scale the first four models would all look like nothing. */
const log = (v: number, lo: number, hi: number): number => clamp(Math.log(Math.max(v, lo * 1.05) / lo) / Math.log(hi / lo));

/** How many people one turn of it reaches, more or less. */
function crowd(def: TowerDef, s: Stats): number {
  if (s.everyone || def.role === 'pulse' || def.role === 'fan') return 10;
  if (def.role === 'chair') return Math.min(12, s.bumps);
  if (def.role === 'trap') return s.puddles * (s.aoe ? 3 : 1.5) + s.steps / 8;
  if (def.role === 'mortar' || def.role === 'slam') return s.spots * (def.role === 'slam' ? 1.5 : 2.5) + s.aoe;
  return s.targets * (1 + s.hops * 0.8 + s.pierce * 0.8) + (s.burst ? 2 : 0) + (s.through ? Math.min(6, s.damage / 45) : 0);
}

export function gauges(own: TowerDef, s: Stats, from?: TowerDef): Gauges {
  const def = from ?? own;
  const m: Gauges = new Map();
  if (own.role === 'copy') m.set('copy', clamp(s.share / 2));
  if (def.role === 'economy') {
    m.set('coffee', log(s.coffee / s.brew + s.perWave / 20 + (s.sells ? s.sells.pay * 0.8 : 0), 0.1, 4.5));
    if (s.sells) m.set('hold', clamp(s.sells.stop / 2.2));
  } else if (def.role === 'lure') {
    m.set('water', log(s.water, 40, 650));
    m.set('speed', clamp(1 - (s.fill - 5) / 12));
    if (s.dot) m.set('hit', log(s.dot, 1, 105));
  } else if (def.role === 'recall') {
    m.set('push', clamp((s.back || 4) / 9));
    m.set('many', log(s.targets, 0.6, 6));
    m.set('speed', clamp(3 / s.interval));
    if (s.meet) m.set('hold', clamp(s.meet / 3));
  } else if (def.role !== 'copy') {
    m.set('hit', s.dot && !s.damage ? log(s.dot * (def.role === 'beam' ? s.heat / 2 : 1), 1, 200) : log(s.damage, 0.8, 380));
    if (s.interval && !(s.dot && !s.damage)) m.set('speed', log(1 / s.interval, 0.15, 6.5));
    m.set('many', log(crowd(def, s), 0.7, 14));
    if (s.hold) m.set('hold', clamp(s.hold / 2.2));
    if (s.push || s.gust) m.set('push', clamp((s.push || s.gust?.tiles || 0) / 2.4));
  }
  const slow = def.role === 'fan' ? 1 - s.headwind : s.slow ? 1 - s.slow.mult : s.litter ? 1 - s.litter.mult : s.drag < 1 ? 1 - s.drag : 0;
  if (slow) m.set('slow', clamp(slow));
  const more = s.mark ? s.mark.more : s.held > 1 ? s.held - 1 : 0;
  if (more) m.set('mark', clamp(more / 1.2));
  if (own.role !== 'copy' && !s.global && (def.role !== 'economy' || s.sells)) m.set('range', clamp((s.range - 0.8) / 5));
  if (s.near && (s.near.damage || s.near.speed || s.near.range)) m.set('help', clamp((s.near.damage ?? 1) - 1 + (1 - (s.near.speed ?? 1)) * 2 + ((s.near.range ?? 1) - 1) * 2));
  return m;
}

export interface Change {
  sign: SignName;
  from: number;
  to: number;
}

/** Everything that is better in the next model, the biggest step first. */
export function changes(def: TowerDef, a: Stats, b: Stats): Change[] {
  const [x, y] = [gauges(def, a), gauges(def, b)];
  const out: Change[] = [];
  for (const [sign, to] of y) {
    const from = x.get(sign) ?? 0;
    if (to > from + 0.012) out.push({ sign, from, to });
  }
  return out.sort((p, q) => q.to - q.from - (p.to - p.from)).slice(0, 4);
}

