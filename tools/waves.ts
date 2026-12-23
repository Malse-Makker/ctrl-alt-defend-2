// Composes the waves of a floor from a theme per wave and a curve for how heavy the day gets, lets the
// bots play a few weights, and prints the table for the level file.
//   npx tsx tools/waves.ts 6            print the table at the weight in tools/themes.ts
//   npx tsx tools/waves.ts 6 tune      try weights around it
//   npx tsx tools/waves.ts 6 write     put the table into the level file
import { readFileSync, writeFileSync } from 'node:fs';
import { weight } from '../src/sim/data/colleagues';
import { LEVELS } from '../src/sim/data/levels';
import { BOTS, play } from '../src/sim/bots';
import { THEMES, type Theme } from './themes';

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

/** More people than this in one group is a blur: the rest of the weight makes them heavier. */
const MOST: Record<string, number> = { courier: 42, intern: 40, newhire: 32, longcoat: 24, sleepyhead: 20, ficus: 24, speakerphone: 16 };

/** "intern 3, newhire 2, =archivist 1": shares of the wave's weight, and people who always come. */
export function compose(t: Theme, scale: number): string[] {
  const n = t.waves.length;
  return t.waves.map((line, i) => {
    const at = i / (n - 1);
    let mult = 1;
    const spec = line.replace(/\bx(\d+(\.\d+)?)/, (_, m) => ((mult = Number(m)), '')).trim();
    const parts = spec.split(',').map((p) => {
      const m = /^(=?)([a-z]+)\s+(\d+(?:\.\d+)?)$/.exec(p.trim());
      if (!m) throw new Error(`Cannot read "${p}" in "${line}"`);
      return { fixed: m[1] === '=', who: m[2], v: Number(m[3]) };
    });
    let budget = (t.from + (t.to - t.from) * Math.pow(at, t.bend)) * scale * mult;
    for (const p of parts) if (p.fixed) budget -= weight(p.who) * p.v * (p.who in GAP ? 1 : 0);
    const shares = parts.filter((p) => !p.fixed).reduce((s, p) => s + p.v, 0);
    return parts
      .map((p) => {
        const count = p.fixed ? p.v : Math.max(1, Math.round((Math.max(0, budget) * p.v) / shares / weight(p.who)));
        const g = GAP[p.who] ?? [2, 2];
        const most = MOST[p.who] ?? 99;
        const heavy = count > most ? (count / most).toFixed(1) : '1.0';
        const n2 = heavy === '1.0' ? count : most;
        return `${p.who}:${n2}@${((g[0] + (g[1] - g[0]) * at) * (heavy === '1.0' ? 1 : Math.min(1.5, Number(heavy) ** 0.5))).toFixed(2)}${heavy === '1.0' ? '' : `x${heavy}`}`;
      })
      .join(' + ');
  });
}

if (process.argv[1]?.endsWith('waves.ts')) run();

function run(): void {
  const [ids, what = 'print', rounds = '2', around = '0.75,0.9,1,1.15,1.35'] = process.argv.slice(2);
  for (const id of ids.split(',').map(Number)) {
    const t = THEMES[id];
    if (!t) throw new Error(`No theme for floor ${id}`);
    if (what === 'tune') {
      console.log(`${id} ${LEVELS[id].name}, scale now ${t.scale}`);
      for (const f of around.split(',').map(Number)) {
        const level = { ...LEVELS[id], waves: compose(t, t.scale * f), pay: Number(process.env.PAY ?? LEVELS[id].pay ?? 1) };
        const cells = ['beginner', 'greedy', 'solid', 'idle'].map((b) => {
          const runs = Array.from({ length: Number(rounds) }, (_, i) => play(level, BOTS[b](), { seed: i + 1, cad: b !== 'idle' }).r);
          const lost: Record<string, number> = {};
          for (const r of runs) for (const [k, v] of Object.entries(r.lost)) lost[k] = (lost[k] ?? 0) + v;
          const worst = Object.entries(lost).sort((a, c) => c[1] - a[1])[0]?.[0] ?? '-';
          return `${b} ${runs.map((r) => (r.won ? String(r.focus) : `x${r.wave}`)).join('/')} (${worst})`;
        });
        console.log(`${id}  ${(t.scale * f).toFixed(2)}  ${cells.join('   ')}`);
      }
      continue;
    }
    const waves = compose(t, t.scale);
    if (what === 'write') {
      const file = new URL(`../src/sim/data/levels/l${String(id).padStart(2, '0')}.ts`, import.meta.url);
      const s = readFileSync(file, 'utf8');
      const a = s.indexOf('  waves: [');
      const b = s.indexOf('\n  ],', a);
      writeFileSync(file, `${s.slice(0, a)}  waves: [\n${waves.map((w) => `    '${w}',`).join('\n')}${s.slice(b)}`);
      console.log(`${id}: written`);
    } else console.log(waves.join('\n'));
  }
}
