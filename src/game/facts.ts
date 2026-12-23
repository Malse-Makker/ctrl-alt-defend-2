// The numbers on the sheet of a tower, in the words of a player.
import type { HazardDef } from '../sim/data/level-types';
import type { Tower } from '../sim/state';
import type { Stats } from '../sim/stats';
import { TOWERS, type TowerDef } from '../sim/data/towers';

const n1 = (v: number): string => (v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10));
const n2 = (v: number): string => String(Math.round(v * 100) / 100);
const pc = (v: number): string => `${Math.round(v * 100)}%`;
const tiles = (v: number): string => `${n1(v)} ${v === 1 ? 'tile' : 'tiles'}`;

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
      if (s.serve) out.push(['Stops people for', `${n1(s.serve.stop)} s`], ['Then slower by', `${pc(1 - s.serve.slow)}, ${n1(s.serve.time)} s`], reach);
      out.push(['Made', n1(t.brewed)]);
      break;
    case 'damage':
      out.push(['Damage', n1(s.damage)], [def.id === 'phone' ? 'Calls every' : 'Every', `${n2(s.interval)} s`], reach);
      if (s.everyone) out.push(['Targets', 'Everyone in range']);
      else if (s.targets > 1) out.push(['At a time', String(s.targets)]);
      if (s.splash) out.push(['Goes through', String(s.splash)]);
      if (s.bounce && !s.everyone) out.push(['Passed on to', String(s.bounce)]);
      if (s.aoe) out.push(['Circle', n1(s.aoe)]);
      if (s.stunOnHit) out.push(['Holds them', `${n2(s.stunOnHit)} s`]);
      break;
    case 'pulse':
      out.push(['Everyone stops', `${n1(s.stun)} s`], every(s.interval), reach);
      if (s.vulnerable) out.push(['Extra per hit', `+${n1(s.vulnerable)}`]);
      if (s.knockback) out.push(['Pushes back', tiles(s.knockback)]);
      if (s.worm) out.push(['The tune', `${n1(s.worm.dps)} a second, ${n1(s.worm.time)} s`]);
      break;
    case 'zone':
      out.push(['Damage a second', n1(s.dot)], reach);
      if (s.clothes) out.push(['Stays in clothes', `${n1(s.clothes)} s`]);
      if (s.pop) out.push([['', 'Soup', 'Egg', 'Sparks', 'Lightning'][from ? from.tiers[2] : t.tiers[2]] || 'Bang', `${n1(s.pop.damage)} per ${n1(s.pop.every)} s`]);
      break;
    case 'trap':
      out.push(['Damage a tack', n1(s.damage)], ['Tacks a pile', String(s.pierce)], every(s.interval), reach);
      if (s.piles > 1) out.push(['Piles', String(s.piles)]);
      break;
    case 'drawer':
      out.push(['Damage a slam', n1(s.damage)], every(s.interval), ['Drawer', n1(s.range)]);
      if (s.sides > 1) out.push(['Drawers', String(s.sides)]);
      if (s.knockback) out.push(['Knocks back', tiles(s.knockback)]);
      break;
    case 'cake':
      out.push(['Slices', String(s.slices)], ['Stays', `${n1(s.cakeTime)} s`], ['New one', `${n1(s.interval)} s`], reach);
      if (s.candles) out.push(['Burnt fingers', `${n1(s.candles)} a second`]);
      if (s.bang) out.push(['Fireworks', n1(s.bang)]);
      break;
    case 'chair':
      out.push(['Damage a bump', n1(s.damage)], ['Bumps a run', String(s.bumps)], ['Rest', `${n2(s.interval)} s`], ['Lane', n1(s.range)]);
      break;
    case 'mortar':
      out.push(['Damage', n1(s.damage)], every(s.interval), ['Circle', n1(s.aoe)]);
      if (s.crater) out.push(['Puddle', `${n1(s.crater.dps)} a second, ${n1(s.crater.time)} s`]);
      break;
    case 'queue':
      out.push(['Damage a form', n1(s.damage)], ['Can wait', String(s.seats)], ['Next one', `${n2(s.interval)} s`], reach);
      if (s.targets > 1) out.push(['At a time', String(Math.min(s.targets, s.seats))]);
      break;
    case 'cord':
      out.push(['Pulling loose', n1(s.damage)], ['Stuck for', `${n2(s.stunOnHit)} s`], ['Strip', n1(s.range)]);
      break;
    case 'fan':
      out.push(['Into the wind', pc(s.headwind)], ['Damage a second', n1(s.dot)], ['Blows', n1(s.range)]);
      if (s.gust) out.push(['Gust', `${tiles(s.gust.tiles)} back`]);
      break;
    case 'beam':
      out.push(['Damage a second', n1(s.dot)], ['When hot', `x${n1(s.heatMax)}`], reach);
      if (s.targets > 1) out.push(['Lamps', String(s.targets)]);
      if (s.heatKept) out.push(['Keeps its heat', pc(s.heatKept)]);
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
  if (s.breaksBoxes) out.push('Breaks boxes');
  else if (s.pastBox) out.push('Goes past a box');
  if (s.seesHidden) out.push('Sees behind plants');
  if (s.battery) out.push('Cannot be switched off');
  if (s.stunnedTakes > 1) out.push(`${n1(s.stunnedTakes)}x damage while they stand still`);
  if (s.bossMult > 1) out.push(`${n1(s.bossMult)}x against bosses`);
  return out;
}

export const QUIET: Record<string, string> = {
  off: 'The IT Guy turned it off. It comes back on when he has left.',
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
