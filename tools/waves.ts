// Composes the waves of a floor from a theme per wave (tools/themes.ts) and how heavy each wave is
// (tools/heft.json, made by tools/tune.ts), and puts the table into the level file.
//   npx tsx tools/waves.ts 6            print the table
//   npx tsx tools/waves.ts 6 write      put the table, the pay and the boss into the level file
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { weight } from '../src/sim/data/colleagues';
import type { LevelDef } from '../src/sim/data/level-types';
import { THEMES, type Theme } from './themes';

/** Seconds between two people, on the first wave and on the last. */
const GAP: Record<string, [number, number]> = {
  intern: [0.62, 0.38],
  newhire: [1.0, 0.62],
  courier: [0.24, 0.12],
  longcoat: [1.3, 0.9],
  sleepyhead: [1.4, 0.9],
  safety: [1.8, 1.2],
  ficus: [1.0, 0.55],
  baker: [2.2, 1.6],
  archivist: [2.0, 1.2],
  oldhand: [1.9, 1.2],
  speakerphone: [1.8, 1.1],
  itguy: [2.2, 1.5],
  guide: [2.2, 1.6],
};

/** More people than this in one group is a blur. */
const MOST: Record<string, number> = { courier: 42, intern: 40, newhire: 32, longcoat: 24, sleepyhead: 20, ficus: 26, speakerphone: 10, archivist: 8, oldhand: 9, safety: 14, baker: 5, itguy: 5, guide: 4 };
/** And more than this in one wave is a wall. */
const CROWD = 78;
/** Who comes along when a wave is too heavy for the people in it, and from which floor on. */
const BACKUP: readonly [who: string, from: number][] = [['newhire', 1], ['longcoat', 8], ['oldhand', 9]];
/** Everybody in a wave may be this much heavier before somebody comes along. */
const HEAVY = 3.2;

/** How heavy a floor is: the weight (HP) of every wave, what people pay, and how much HP the boss has. */
export interface Heft {
  waves: number[];
  pay: number;
  boss: number;
}

const FILE = new URL('./heft.json', import.meta.url);
export const hefts = (): Record<number, Heft> => (existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as Record<number, Heft>) : {});
export const keep = (all: Record<number, Heft>): void =>
  writeFileSync(FILE, `{\n${Object.entries(all).map(([id, h]) => `  "${id}": { "pay": ${h.pay}, "boss": ${h.boss}, "waves": [${h.waves.map((w) => Math.round(w)).join(', ')}] }`).join(',\n')}\n}\n`);

/** Waves that are meant to be a peak. */
export const peaks = (t: Theme): boolean[] => t.waves.map((w) => /\bx1\./.test(w));

/**
 * "intern 3, newhire 2, =archivist 1": shares of the wave's weight, and a number of special guests.
 * A light wave has fewer guests and a heavy one more. What does not fit in the crowd makes everybody in the
 * wave heavier by the same amount, so nobody turns into a wall while his neighbour falls over.
 */
export function compose(t: Theme, heft: readonly number[], floor: number): string[] {
  const n = t.waves.length;
  return t.waves.map((line, i) => {
    const at = i / (n - 1);
    const last = i === n - 1;
    const parts = line.replace(/\bx\d+(\.\d+)?/, '').trim().split(',').map((p) => {
      const m = /^(=?)([a-z]+)\s+(\d+(?:\.\d+)?)$/.exec(p.trim());
      if (!m) throw new Error(`Cannot read "${p}" in "${line}"`);
      return { fixed: m[1] === '=', who: m[2], v: Number(m[3]), count: 0 };
    });
    const most = (who: string): number => MOST[who] ?? 12;
    const people = (): number => parts.reduce((s, p) => s + p.count, 0);
    const weighs = (): number => parts.reduce((s, p) => s + p.count * weight(p.who), 0);
    const guests = parts.filter((p) => p.fixed).reduce((s, p) => s + weight(p.who) * p.v, 0);
    const some = last ? 1 : Math.max(0, Math.min(1.7, (heft[i] * 0.55) / Math.max(1, guests)));
    for (const p of parts) if (p.fixed) p.count = last ? p.v : Math.min(most(p.who), Math.max(1, Math.round(p.v * some)));
    const shares = parts.filter((p) => !p.fixed);
    let left = Math.max(0, heft[i] - weighs());
    // Whoever is with too many hands the rest of his share to the others.
    let open = [...shares];
    while (open.length) {
      const sum = open.reduce((s, p) => s + p.v, 0);
      const full = open.find((p) => (left * p.v) / sum / weight(p.who) > most(p.who));
      if (!full) {
        for (const p of open) p.count = Math.max(1, Math.round((left * p.v) / sum / weight(p.who)));
        break;
      }
      full.count = most(full.who);
      left -= full.count * weight(full.who);
      open = open.filter((p) => p !== full);
    }
    if (!last) for (const [who, from] of BACKUP) {
      const short = heft[i] / HEAVY - weighs();
      if (short <= 0 || floor < from || parts.some((p) => p.who === who)) continue;
      const count = Math.min(most(who), Math.round(short / weight(who)));
      if (count >= 3) parts.push({ fixed: false, who, v: 0, count });
    }
    // Light people make room when it gets too crowded.
    for (const p of [...parts].sort((a, b) => weight(a.who) - weight(b.who))) {
      const over = people() - CROWD;
      if (over > 0 && !p.fixed) p.count = Math.max(Math.round(p.count * 0.4), p.count - over);
    }
    const by = last ? 1 : Math.max(1, heft[i] / weighs());
    const hp = by < 1.05 ? '' : `x${by.toFixed(2)}`;
    return parts
      .map((p) => {
        const g = GAP[p.who] ?? [2, 2];
        return `${p.who}:${p.count}@${(g[0] + (g[1] - g[0]) * at).toFixed(2)}${hp}`;
      })
      .join(' + ');
  });
}

/** The floor as it would be with these weights. */
export const dressed = (level: LevelDef, h: Heft): LevelDef => ({ ...level, waves: compose(THEMES[level.id], h.waves, level.id), pay: h.pay, bossHp: h.boss });

export function write(id: number, h: Heft): void {
  const file = new URL(`../src/sim/data/levels/l${String(id).padStart(2, '0')}.ts`, import.meta.url);
  const s = readFileSync(file, 'utf8').replace(/^ {2}(pay|bossHp): [\d.]+,\n/gm, '');
  const a = s.indexOf('  waves: [');
  const b = s.indexOf('\n  ],', a);
  writeFileSync(file, `${s.slice(0, a)}  pay: ${h.pay},\n  bossHp: ${h.boss},\n  waves: [\n${compose(THEMES[id], h.waves, id).map((w) => `    '${w}',`).join('\n')}${s.slice(b)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [ids, what = 'print'] = process.argv.slice(2);
  const all = hefts();
  for (const id of ids === 'all' ? Object.keys(all).map(Number) : ids.split(',').map(Number)) {
    if (what === 'write') {
      write(id, all[id]);
      console.log(`${id}: written`);
    } else console.log(compose(THEMES[id], all[id].waves, id).join('\n'));
  }
}
