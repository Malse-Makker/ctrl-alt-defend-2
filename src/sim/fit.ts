// What somebody does, what a tower can do, and whether the one is any good against the other. The
// cards, the keyboard and the signs over people's heads all read it from here, so they always agree.
// tests/fit.test.ts holds it against real rounds.
import { COLLEAGUES, type ColleagueDef } from './data/colleagues';
import { TOWERS, type Line, type Stats, type TowerDef } from './data/towers';
import { computeStats, needsSight } from './stats';

/** The first five decide which towers work at all. */
export type Habit =
  | 'box' | 'hidden' | 'helmet' | 'noplug' | 'off'
  | 'fast' | 'two' | 'sleep' | 'heal' | 'haste' | 'loud' | 'many'
  | 'nocup' | 'slide' | 'sweep' | 'slow' | 'cry' | 'smoke' | 'swap' | 'shield' | 'audit' | 'rush' | 'bell' | 'parcel' | 'double';

export const HARD: readonly Habit[] = ['box', 'hidden', 'helmet', 'noplug', 'off'];

export type Talent = 'plug' | 'hammer' | 'crack' | 'eye' | 'many' | 'hit' | 'hold' | 'slow' | 'push' | 'everywhere' | 'coffee' | 'help' | 'mark' | 'copy' | 'water' | 'wind' | 'heat';

/** The talents that answer a habit, best first. */
export const ANSWER: Record<Habit, readonly Talent[]> = {
  box: ['crack'],
  hidden: ['eye'],
  helmet: ['plug'],
  noplug: ['hammer'],
  off: ['hammer'],
  fast: ['many', 'wind', 'slow', 'hold'],
  two: ['many'],
  sleep: ['hit'],
  heal: ['hit', 'everywhere'],
  haste: ['slow', 'wind', 'hold'],
  loud: ['many'],
  many: ['many'],
  nocup: ['hit'],
  slide: ['hit', 'heat'],
  sweep: ['hit'],
  slow: ['everywhere'],
  cry: ['everywhere'],
  smoke: ['wind', 'everywhere'],
  swap: ['hit'],
  shield: ['hit'],
  audit: ['hit'],
  rush: ['hit'],
  bell: ['hold', 'push'],
  parcel: ['hit'],
  double: ['hit', 'many'],
};

export function habits(d: ColleagueDef): Habit[] {
  const out: Habit[] = [];
  if (d.box) out.push('box');
  if (d.hidden) out.push('hidden');
  if ((d.takes?.physical ?? 1) < 0.5) out.push('helmet');
  if ((d.takes?.digital ?? 1) < 0.5) out.push('noplug');
  if (d.reboots) out.push('off');
  if (d.wheels) out.push('fast');
  if (d.split) out.push('two');
  if (d.wakes) out.push('sleep');
  if (d.heal) out.push('heal');
  const b = d.boss;
  if (b?.blocksCoffee) out.push('nocup');
  if (b?.reshield) out.push('slide');
  if (b?.sweep) out.push('sweep');
  if (b?.nag) out.push('slow');
  if (b?.cry) out.push('cry');
  if (b?.smoke) out.push('smoke');
  if (b?.swap) out.push('swap');
  if (b?.cover) out.push('shield');
  if (b?.audit) out.push('audit');
  if (b?.rush) out.push('rush');
  if (b?.bell) out.push('bell');
  if (b?.post) out.push('parcel');
  if (b?.copy) out.push('double');
  if (d.haste && !b) out.push('haste');
  if (d.taunt && !b) out.push('loud');
  if (b?.calls || d.id === 'intern') out.push('many');
  return out;
}

/** More than one person gets it. */
const crowd = (def: TowerDef, s: Stats): boolean => s.everyone || s.targets > 1 || s.hops > 0 || s.pierce > 0 || s.through || s.aoe > 0 || ['pulse', 'slam', 'trap', 'mortar', 'fan', 'chair', 'lure'].includes(def.role);
/** A box does not stop it. */
const opens = (def: TowerDef, s: Stats): boolean => s.breaks || s.past || ['recall', 'lure', 'economy', 'copy'].includes(def.role);
/** One of these is most of a Sleepyhead. */
const HEAVY = 9;

/** What this model can do, most telling first. */
export function talents(k: string, lv = 1, line: Line = 0): Talent[] {
  const def = TOWERS[k];
  const s = computeStats(def, lv, line);
  const out: Talent[] = [];
  if (def.role === 'economy') out.push('coffee');
  if (def.role === 'copy') out.push('copy');
  if (def.role === 'lure') out.push('water');
  if (def.damageClass) out.push(def.damageClass === 'digital' ? 'plug' : 'hammer');
  if (def.role === 'fan') out.push('wind');
  if (def.role === 'beam') out.push('heat');
  if (s.global) out.push('everywhere');
  if (crowd(def, s) && def.role !== 'lure') out.push('many');
  if (s.damage >= HEAVY) out.push('hit');
  if (def.damageClass && opens(def, s)) out.push('crack');
  if (def.damageClass && (!needsSight(def) || s.sees) && !s.calls) out.push('eye');
  if (s.hold || s.meet || def.role === 'lure') out.push('hold');
  if (s.slow || s.drag < 1 || s.litter) out.push('slow');
  if (s.push || def.role === 'recall') out.push('push');
  if (s.mark || s.held > 1) out.push('mark');
  if (s.near) out.push('help');
  return out;
}

export interface Fit {
  v: 'good' | 'ok' | 'bad';
  /** The habit that decides it. */
  why: Habit | null;
}

const NEUTRAL: Fit = { v: 'ok', why: null };

/** `sees`: something shows this tower who is hiding. `calm`: nobody can switch it off. */
export function fit(k: string, who: string, o: { lv?: number; line?: Line; sees?: boolean; calm?: boolean } = {}): Fit {
  const def = TOWERS[k];
  const d = COLLEAGUES[who];
  if (!def || !d || def.role === 'economy' || def.role === 'copy') return NEUTRAL;
  const s = computeStats(def, o.lv ?? 1, o.line ?? 0);
  const digital = def.damageClass === 'digital';
  // Sending people away, holding them up and slowing them down works on anybody.
  const gentle = !def.damageClass || def.role === 'fan' || def.role === 'trap' || !!s.mark;
  const calm = o.calm || !!s.near?.calm;
  if (d.box && !opens(def, s)) return { v: 'bad', why: 'box' };
  if (d.hidden && def.role === 'shoot' && !s.sees && !o.sees) return { v: 'bad', why: 'hidden' };
  // A telephone rings from the other end of the floor.
  if (d.reboots && digital && !calm) return s.global ? NEUTRAL : { v: 'bad', why: 'off' };
  if (!gentle && def.damageClass && (d.takes?.[def.damageClass] ?? 1) < 0.5) return { v: 'bad', why: digital ? 'noplug' : 'helmet' };
  const all = habits(d);
  const hard = all.find((h) => HARD.includes(h));
  if (hard) return gentle && (hard === 'helmet' || hard === 'noplug') ? NEUTRAL : { v: 'good', why: hard };
  if (d.counters.includes(k)) return { v: 'good', why: all[0] ?? null };
  const can = talents(k, o.lv, o.line);
  const why = d.boss ? undefined : all.find((h) => ANSWER[h].some((t) => can.includes(t)));
  return why ? { v: 'good', why } : NEUTRAL;
}

/** What to put a tick or a cross on for these people. Only for those who need the right tool: with a mark on everything nobody looks any more. */
export function marks(shop: readonly string[], who: readonly string[]): Map<string, 'good' | 'bad'> {
  const picky = who.filter((k) => COLLEAGUES[k].boss || habits(COLLEAGUES[k]).some((h) => HARD.includes(h)));
  const out = new Map<string, 'good' | 'bad'>();
  for (const k of shop) {
    const v = picky.map((w) => fit(k, w).v);
    if (v.includes('good')) out.set(k, 'good');
    else if (v.includes('bad')) out.set(k, 'bad');
  }
  return out;
}
