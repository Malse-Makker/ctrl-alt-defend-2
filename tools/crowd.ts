// Is a day with a team as hard as a day alone? npx tsx tools/crowd.ts [levels] [players, e.g. 1,2,4,8]
import { fileURLToPath } from 'node:url';
import { play, thinker, type Bot } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';
import { heavier, levelIds, spread } from './difficulty';

const [which = '3,8,14', list = '1,2,4,8'] = process.argv.slice(2);

/** Everybody saves up for themselves, starts with machines, and buys something every other second. */
const team = (n: number): Bot => {
  const all = Array.from({ length: n }, (_, me) => thinker({ name: 'banker', machines: 3, saves: true, bank: true, sloppy: 0.2, me }));
  return {
    name: 'team',
    act(g, first) {
      all.forEach((b, i) => {
        if (first || Math.floor(g.time) % 2 === i % 2) b.act(g, first);
      });
    },
  };
};

if (process.env.JOB) {
  const [level, n] = [LEVELS[Number(which)], Number(list)];
  let [lo, hi] = [0.5, 4];
  for (let i = 0; i < 6; i++) {
    const m = Math.sqrt(lo * hi);
    let lost = 0;
    for (const seed of [3, 9]) lost += (100_100 - play(heavier(level, m), team(n), { seed, cad: true, extraFocus: 100_000, players: n, each: (g) => void (g.s.focus < 99_800 && (g.s.phase = 'lost')) }).r.focus) / 2;
    if (lost < 100) lo = m;
    else hi = m;
  }
  console.log(Math.sqrt(lo * hi));
} else {
  const jobs = levelIds(which).flatMap((id) => list.split(',').map((n) => [String(id), n]));
  const out = await spread<number>(fileURLToPath(import.meta.url), jobs);
  for (const id of levelIds(which)) console.log(`${String(id).padStart(2)}  ${jobs.map((j, i) => (j[0] === String(id) ? `${j[1]} players ${out[i].toFixed(2)}` : '')).filter(Boolean).join('   ')}`);
}
