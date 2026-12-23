// Where the waves come from: the level's own table, every boss in a row, or no end at all.
import { COLLEAGUES, weight } from './data/colleagues';
import type { LevelDef } from './data/level-types';
import { ipow, rollFrom } from './math';
import type { Mode } from './state';
import { TWISTS, type TwistId } from './twists';
import { parseWave, type Group } from './waves';

export interface WaveSource {
  /** Infinity in Endless. */
  readonly total: number;
  wave(i: number): Group[];
}

export const RUSH_ORDER = ['headofcomms', 'repairguy', 'presenter', 'cleaner', 'baby', 'linemanager', 'smoker', 'facilities', 'attendant', 'postmaster', 'consultant', 'hrmanager', 'sysadmin', 'projectmanager', 'finalreview'] as const;
export const RUSH_COFFEE = 320;
export const RUSH_GAP = 45;

/** One boss a wave, each with a bit of company, each a little heavier than on his own floor. */
function rushWave(i: number): Group[] {
  const who = RUSH_ORDER[i];
  const hp = 0.5 + i * 0.13 + i * i * 0.026;
  const escort: Group[] =
    i % 3 === 0 ? [{ who: 'intern', n: 8 + i, gap: 0.5 }] : i % 3 === 1 ? [{ who: 'courier', n: 8 + i, gap: 0.3 }] : [{ who: 'newhire', n: 4 + i, gap: 0.9 }];
  return [{ who, n: 1, gap: 2, hp }, ...escort];
}

/** Who may turn up in Endless, from which wave, and how eagerly. */
const POOL: readonly { who: string; from: number; w: number; gap: number }[] = [
  { who: 'intern', from: 1, w: 5, gap: 0.42 },
  { who: 'newhire', from: 3, w: 5, gap: 0.75 },
  { who: 'courier', from: 5, w: 4, gap: 0.24 },
  { who: 'longcoat', from: 7, w: 3, gap: 1 },
  { who: 'sleepyhead', from: 8, w: 2, gap: 1.2 },
  { who: 'ficus', from: 10, w: 3, gap: 0.9 },
  { who: 'archivist', from: 12, w: 2, gap: 1.8 },
  { who: 'speakerphone', from: 14, w: 2, gap: 1.4 },
  { who: 'baker', from: 16, w: 1.5, gap: 2 },
  { who: 'safety', from: 18, w: 2, gap: 1.4 },
  { who: 'oldhand', from: 20, w: 2, gap: 1.6 },
  { who: 'guide', from: 21, w: 1, gap: 2.2 },
  { who: 'itguy', from: 22, w: 1, gap: 2.4 },
];

function endlessWave(i: number, seed: number): Group[] {
  const n = i + 1;
  let r = (Math.imul(seed ^ 0x5bd1e995, 31) + n * 7919) | 0;
  const next = (): number => {
    const o = rollFrom(r);
    r = o.state;
    return o.value;
  };
  // Everyone gets heavier as well as more numerous, so the floor never holds a thousand people.
  const hp = n <= 15 ? 1 : ipow(1.055, n - 15);
  const budget = (18 + n * 9 + n * n * 1.15) * (n <= 15 ? 1 : 1 + (n - 15) * 0.01);
  const out: Group[] = [];
  const boss = n % 10 === 0;
  if (boss) {
    const who = RUSH_ORDER[(n / 10 - 1 + (seed & 3)) % RUSH_ORDER.length];
    out.push({ who, n: 1, gap: 2.5, hp: hp * (0.5 + n * 0.02) });
  }
  const open = POOL.filter((p) => p.from <= n);
  const kinds = Math.min(open.length, 1 + Math.floor(next() * 2) + (n > 12 ? 1 : 0));
  let left = budget * (boss ? 0.5 : 1);
  for (let k = 0; k < kinds; k++) {
    const total = open.reduce((s, p) => s + p.w, 0);
    let at = next() * total;
    let pick = open[0];
    for (const p of open) {
      at -= p.w;
      if (at <= 0) {
        pick = p;
        break;
      }
    }
    open.splice(open.indexOf(pick), 1);
    const part = k === kinds - 1 ? left : left * (0.35 + next() * 0.3);
    const count = Math.max(1, Math.min(40, Math.round(part / weight(pick.who))));
    left -= count * weight(pick.who);
    // Late waves come in tighter.
    out.push({ who: pick.who, n: count, gap: Math.max(0.16, pick.gap * Math.max(0.55, 1 - n * 0.008)), hp });
    if (left <= 4) break;
  }
  return out;
}

export function waveSource(level: LevelDef, mode: Mode, seed: number, twist: TwistId | null = null): WaveSource {
  const count = twist ? (TWISTS[twist].count ?? 1) : 1;
  const plain = source(level, mode, seed);
  if (count === 1) return plain;
  // Twice the people in the same time, and there is only ever one boss.
  const wave = (i: number): Group[] => plain.wave(i).map((g) => (COLLEAGUES[g.who].boss ? g : { ...g, n: Math.max(1, Math.round(g.n * count)), gap: g.gap / Math.max(1, count) }));
  return { total: plain.total, wave };
}

function source(level: LevelDef, mode: Mode, seed: number): WaveSource {
  if (mode === 'bossrush') return { total: RUSH_ORDER.length, wave: rushWave };
  if (mode === 'endless') {
    const made = new Map<number, Group[]>();
    return {
      total: Infinity,
      wave(i) {
        let g = made.get(i);
        if (!g) made.set(i, (g = endlessWave(i, seed)));
        return g;
      },
    };
  }
  const waves = level.waves.map(parseWave);
  return { total: waves.length, wave: (i) => waves[i] };
}

export function bossOf(groups: readonly Group[]): string | null {
  return groups.find((g) => COLLEAGUES[g.who].boss)?.who ?? null;
}
