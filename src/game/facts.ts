// The numbers on the sheet of a tower, in the words of a player.
import type { HazardDef } from '../sim/data/level-types';
import type { Tower } from '../sim/state';
import type { Fact } from '../ui/hud';
import type { SignName } from '../ui/signs';
import type { Stats } from '../sim/stats';
import { TOWERS, type Near, type TowerDef } from '../sim/data/towers';

const n1 = (v: number): string => (v >= 100 ? String(Math.round(v)) : String(Math.round(v * 10) / 10));
const n2 = (v: number): string => String(Math.round(v * 100) / 100);
const pc = (v: number): string => `${Math.round(v * 100)}%`;
const tiles = (v: number): string => `${n1(v)} ${v === 1 ? 'tile' : 'tiles'}`;

/** `from` is the tower a copier copies. */
const SIGN: Record<string, SignName> = {
  Copies: 'copy', Strength: 'copy', Range: 'range', Every: 'speed', 'Calls every': 'speed', Rest: 'speed', 'New bottle': 'speed', 'Holds them': 'hold', 'They stop for': 'hold', Meeting: 'hold', 'Pushes back': 'push', Gust: 'push', 'Sends back': 'push',
  Brews: 'coffee', 'Per wave': 'coffee', 'Per customer': 'coffee', Made: 'coffee', Targets: 'many', 'At a time': 'many', 'Left over': 'many', 'At once': 'many', Stamps: 'many', Circle: 'many', 'Bumps a run': 'many', 'Falls a puddle': 'many', 'Goes through': 'through', 'Passed on': 'through',
  'They take': 'mark', Puddles: 'water', Water: 'water', 'When hot': 'heat', 'Into the wind': 'slow', 'They walk at': 'slow', 'They forget': 'hit', Blows: 'range', Lane: 'range', Confetti: 'spark', 'Dealt with': 'yes',
};

export const facts = (own: TowerDef, s: Stats, t: Tower, from: Tower | null = null): Fact[] => words(own, s, t, from).map(([a, b]) => [SIGN[a] ?? 'hit', a, b]);

function words(own: TowerDef, s: Stats, t: Tower, from: Tower | null): [string, string][] {
  const def = from ? TOWERS[from.k] : own;
  const out: [string, string][] = from ? [['Copies', `${def.name}, ${pc(s.share)}`]] : [];
  const reach: [string, string] = ['Range', s.global ? 'Everywhere' : n1(s.range)];
  const every: [string, string] = ['Every', `${n2(s.interval)} s`];
  const holds = (): void => void (s.hold && out.push(['Holds them', `${n2(s.hold)} s`]));
  const push = (): void => void (s.push && out.push(['Pushes back', tiles(s.push)]));
  switch (def.role) {
    case 'economy':
      out.push(['Brews', `${n1(s.coffee)} per ${n1(s.brew)} s`]);
      if (s.perWave) out.push(['Per wave', `+${n1(s.perWave)}`]);
      if (s.sells) out.push(['Per customer', n2(s.sells.pay)], ['They stop for', `${n1(s.sells.stop)} s`], reach);
      out.push(['Made', n1(t.brewed)]);
      break;
    case 'shoot':
      out.push(['Damage', n1(s.damage)], [def.id === 'phone' ? 'Calls every' : 'Every', `${n2(s.interval)} s`], reach);
      if (s.everyone) out.push(['Targets', 'Everyone in range']);
      else if (s.targets > 1) out.push(['At a time', String(s.targets)]);
      if (s.pierce) out.push(['Goes through', String(s.pierce)]);
      if (s.hops && !s.everyone) out.push(['Passed on', s.hops === 1 ? 'once' : `${s.hops}x`]);
      if (s.through) out.push(['Left over', 'To the next']);
      holds();
      if (s.mark) out.push(['They take', `${pc(s.mark.more)} more`]);
      break;
    case 'pulse':
      out.push(['Damage a beat', n1(s.damage)], every, reach);
      holds();
      push();
      if (s.mark) out.push(['They take', `${pc(s.mark.more)} more`]);
      break;
    case 'slam':
      out.push(['Damage', n1(s.damage)], every, reach);
      if (s.spots > 1) out.push(['Stamps', String(s.spots)]);
      push();
      break;
    case 'trap':
      out.push(['Damage a fall', n1(s.damage)], ['Falls a puddle', String(s.steps)], every, reach);
      if (s.puddles > 1) out.push(['Puddles', String(s.puddles)]);
      push();
      break;
    case 'mortar':
      out.push(['Damage', n1(s.damage)], every, ['Circle', n1(s.aoe)]);
      if (s.spots > 1) out.push(['At once', String(s.spots)]);
      holds();
      break;
    case 'shred':
      out.push(['Damage a second', n1(s.dot)], ['At a time', String(s.targets)], reach);
      if (s.burst) out.push(['Confetti', n1(s.burst.damage)]);
      if (s.drag < 1) out.push(['They walk at', pc(s.drag)]);
      break;
    case 'fan':
      out.push(['Into the wind', pc(s.headwind)], ['Damage a second', n1(s.dot)], ['Blows', n1(s.range)]);
      if (s.gust) out.push(['Gust', `${tiles(s.gust.tiles)} back`]);
      break;
    case 'beam':
      out.push(['Damage a second', n1(s.dot)], ['When hot', `x${n1(s.heat)}`], reach);
      if (s.targets > 1) out.push(['At a time', String(s.targets)]);
      break;
    case 'recall':
      out.push(['Sends back', String(s.targets)], every, reach);
      if (s.meet) out.push(['Meeting', `${n1(s.meet)} s`]);
      if (s.forget) out.push(['They forget', pc(s.forget)]);
      break;
    case 'lure':
      out.push(['Water', `${Math.ceil(t.pot)} of ${n1(s.water)}`], ['New bottle', `${n1(s.fill * t.rate)} s`], reach);
      if (s.held > 1) out.push(['They take', `x${n1(s.held)}`]);
      break;
    case 'chair':
      out.push(['Damage a bump', n1(s.damage)], ['Bumps a run', String(s.bumps)], ['Rest', `${n2(s.interval)} s`], ['Lane', n1(s.range)]);
      push();
      break;
    case 'copy':
      out.push(['Copies', 'Nothing. Turn it to a tower.'], ['Strength', pc(s.share)]);
      break;
  }
  if (!['economy', 'copy', 'recall', 'lure'].includes(def.role)) out.push(['Dealt with', String(t.kills)]);
  else if (def.role === 'recall' || (def.role === 'lure' && s.dot)) out.push(['Damage done', n1(t.dmg)]);
  return out;
}

/** What this tower can do that others cannot, as short tags on the sheet. */
export function traits(def: TowerDef, s: Stats): string[] {
  const out: string[] = [];
  if (s.breaks) out.push('Breaks boxes');
  else if (s.past) out.push('Goes past a box');
  if (def.role !== 'economy' && (s.sees || s.reveals)) out.push('Sees who is hiding');
  if (s.held > 1 && def.role === 'shoot') out.push(`${n1(s.held)}x damage while they stand still`);
  if (s.boss > 1) out.push(`${n1(s.boss)}x against bosses`);
  return out;
}

/** What a neighbour does for you, in half a sentence. `idle` is for whoever reaches nobody: only speed helps a coffee machine. */
export function favour(n: Near, idle = false): string {
  const out: string[] = [];
  if (n.damage && !idle) out.push(`hits ${Math.round((n.damage - 1) * 100)}% harder`);
  if (n.speed) out.push(`works ${Math.round((1 - n.speed) * 100)}% faster`);
  if (n.range && !idle) out.push(`reaches ${Math.round((n.range - 1) * 100)}% further`);
  if (n.sees && !idle) out.push('sees who is hiding');
  if (n.calm) out.push('cannot be switched off');
  if (n.discount) out.push(`gets better models ${Math.round(n.discount * 100)}% cheaper`);
  return out.length > 1 ? `${out.slice(0, -1).join(', ')} and ${out[out.length - 1]}` : (out[0] ?? '');
}

export const QUIET: Record<string, string> = {
  off: 'The IT Guy turned it off. Send him away.',
  cry: 'The Baby cries. Nobody can work.',
  net: 'No internet.',
  phone: 'On the phone.',
  audit: 'The HR Manager stopped it. Use your other towers.',
  parcel: 'There is a parcel on it. Tap the tower to open it.',
};

/** What a floor throws at you, in one line each, and a sign for whoever does not read it. */
export const HAZARD_LINE: Partial<Record<HazardDef['kind'], [string, string, SignName, 'warn' | 'good']>> = {
  lunch: ['Lunch!', 'Many hungry people, and everybody walks faster.', 'haste', 'warn'],
  nointernet: ['No internet', 'DIGITAL towers stop. Fix the cable!', 'noplug', 'warn'],
  smoke: ['A car starts', 'Towers in the smoke cannot reach far.', 'smoke', 'warn'],
  firealarm: ['Fire alarm', 'Everybody stops. Then everybody runs!', 'haste', 'warn'],
  blinds: ['Blinds down', 'Nobody can see through the glass.', 'hidden', 'warn'],
  overheat: ['Too hot!', 'Towers in the smoke cannot reach far.', 'smoke', 'warn'],
  pizza: ['Pizza!', 'Tap it before it is gone.', 'coffee', 'good'],
};
