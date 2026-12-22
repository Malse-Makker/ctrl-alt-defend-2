// The numbers on the sheet of a tower, in the words of a player.
import type { HazardDef } from '../sim/data/level-types';
import type { Tower } from '../sim/state';
import type { Stats } from '../sim/stats';
import { TOWERS, type TowerDef } from '../sim/data/towers';

const n1 = (v: number): string => (v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10));
const n2 = (v: number): string => String(Math.round(v * 100) / 100);
const pc = (v: number): string => `${Math.round(v * 100)}%`;

/** `from` is the tower a copier copies. */
export function facts(own: TowerDef, s: Stats, t: Tower, from: Tower | null = null): [string, string][] {
  const def = from ? TOWERS[from.k] : own;
  const out: [string, string][] = from ? [['Copies', def.name]] : [];
  const reach: [string, string] = ['Range', s.global ? 'Everywhere' : n1(s.range)];
  const every = (v: number): [string, string] => ['Every', `${n2(v)} s`];
  switch (def.role) {
    case 'economy':
      if (s.brew > 0) out.push(['Brews', `${n1(s.coffee)} per ${n1(s.brew)} s`]);
      if (s.waveIncome) out.push(['Per wave', `+${n1(s.waveIncome)}`]);
      if (s.buffRate < 1) out.push(['Towers near it', `${pc(1 / s.buffRate - 1)} faster`], ['Range', n1(s.range)]);
      if (s.auraDamage > 1) out.push(['Their damage', `+${pc(s.auraDamage - 1)}`]);
      out.push(['Made', n1(t.brewed)]);
      break;
    case 'damage':
      out.push(['Damage', n1(s.damage)], ['Reload', `${n2(s.interval)} s`], reach);
      if (s.targets > 1) out.push(['Targets', String(s.targets)]);
      if (s.bounce) out.push(['Jumps', String(s.bounce)]);
      if (s.aoe) out.push(['Circle', n1(s.aoe)]);
      break;
    case 'pulse':
      out.push(['Slows by', pc(1 - s.slow)], ['For', `${n1(s.slowTime)} s`], every(s.interval), reach);
      if (s.stun) out.push(['Stops', `${n1(s.stun)} s`]);
      break;
    case 'zone':
      out.push([s.unshared ? 'Damage a second, each' : 'Damage a second, shared', n1(s.dot)], reach);
      if (s.slow < 1) out.push(['Slows by', pc(1 - s.slow)]);
      out.push(['In the bin', `${t.count} of ${s.binSize}`], ['Burst', n1(s.burst)]);
      break;
    case 'trap':
      out.push(['Damage', n1(s.damage)], ['Tacks a pile', String(s.pierce)], every(s.interval), reach);
      if (s.piles > 1) out.push(['Piles', String(s.piles)]);
      break;
    case 'smash':
      out.push(['Damage', n1(s.damage)], every(s.interval), ['Barrier', `${n1(s.barHp)} HP`], reach);
      break;
    case 'chair':
      out.push(['Damage', n1(s.damage)], ['Ploughs through', n1(s.chairHp)], every(s.interval), ['Lane', n1(s.range)]);
      break;
    case 'mortar':
      out.push(['Damage', n1(s.damage)], every(s.interval), ['Circle', n1(s.aoe)]);
      break;
    case 'type':
      out.push(['Damage a key', n1(s.damage)], ['Keys a line', String(s.line)], ['Carriage', n1(s.bell)], reach);
      if (s.targets > 1) out.push(['Targets', String(s.targets)]);
      break;
    case 'queue':
      out.push(['Damage', n1(s.damage)], ['Seats', String(s.seats)], ['Next one', `${n2(s.interval)} s`], reach);
      if (s.targets > 1) out.push(['At a time', String(Math.min(s.targets, s.seats))]);
      break;
    case 'cord':
      out.push(['Damage a trip', n1(s.damage)], ['Down for', `${n2(s.stunOnHit)} s`], ['Cord', n1(s.range)]);
      break;
    case 'fan':
      out.push(['Into the wind', pc(s.headwind)], ['Damage a second', n1(s.dot)], ['Blows', n1(s.range)]);
      if (s.gust) out.push(['Gust', `${n1(s.gust.tiles)} back`]);
      break;
    case 'beam':
      out.push(['Damage a second', n1(s.dot)], ['When hot', `x${n1(s.heatMax)}`], reach);
      if (s.targets > 1) out.push(['Beams', String(s.targets)]);
      break;
    case 'tube':
      out.push(['Damage', n1(s.damage)], every(s.interval), ['Back', s.back > 50 ? 'To the door' : `${n1(s.back)} tiles`], reach);
      if (s.targets > 1) out.push(['At a time', String(s.targets)]);
      break;
    case 'copy':
      out.push(['Copies', 'Nothing. Turn it to a tower.']);
      break;
  }
  if (def.role !== 'economy' && def.role !== 'copy' && def.role !== 'pulse') out.push(['Dealt with', String(t.kills)]);
  return out;
}

/** What this tower can do that others cannot, as short tags on the sheet. */
export function traits(def: TowerDef, s: Stats): string[] {
  const out: string[] = [];
  if (def.damageClass) out.push(def.damageClass === 'digital' ? 'DIGITAL' : 'PHYSICAL');
  if (s.seesHidden) out.push('Sees hidden people');
  if (s.breaksBoxes) out.push('Breaks boxes');
  if (s.silenceProof) out.push('Ignores chatter');
  if (s.bossMult > 1) out.push(`${n1(s.bossMult)}x against bosses`);
  return out;
}

export const QUIET: Record<string, string> = {
  chat: 'Somebody is talking next to it.',
  cry: 'Nobody can work through that crying.',
  net: 'No internet.',
  phone: 'On the phone.',
  audit: 'Being audited.',
};

/** What a floor throws at you, in one line each. */
export const HAZARD_LINE: Partial<Record<HazardDef['kind'], [string, string]>> = {
  lunch: ['Lunch!', 'A hungry crowd, and everybody walks faster.'],
  nointernet: ['No internet', 'DIGITAL towers stop until the cable is back in.'],
  smoke: ['Someone started an engine', 'Towers in the fumes reach less far.'],
  firealarm: ['Fire alarm', 'Everybody stands still. Then everybody runs.'],
  blinds: ['Blinds down', 'Nobody sees through the glass, you neither.'],
  overheat: ['The cooling failed', 'Towers work at full speed, but the racks smoke.'],
  pizza: ['Pizza!', 'Someone left it on the floor. Take it before it is gone.'],
};
