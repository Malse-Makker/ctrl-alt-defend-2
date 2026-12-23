// Lets the bots play. npx tsx tools/balance.ts [levels, e.g. 1,3-5] [rounds] [bots, e.g. solid,spam] [mode]
import { BOTS as ALL, play, type Bot } from '../src/sim/bots';
import { follower } from '../src/sim/advice';
import { LEVELS } from '../src/sim/data/levels';
import type { Mode } from '../src/sim/state';

/** follower: does what the pointing hand says, and nothing else. EASY=1 for an easy day. */
const BOTS: Record<string, () => Bot> = { ...ALL, follower: () => follower() };
const easy = process.env.EASY === '1';
const [which = 'all', rounds = '3', bots = Object.keys(BOTS).join(','), mode = 'career'] = process.argv.slice(2);
const ids = which === 'all' ? Object.keys(LEVELS).map(Number) : which.split(',').flatMap((p) => {
  const [a, b = a] = p.split('-').map(Number);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
});
for (const id of ids) {
  const level = LEVELS[id];
  if (!level) continue;
  console.log(`\n${id} ${level.name}`);
  for (const name of bots.split(',')) {
    const t0 = performance.now();
    const runs = Array.from({ length: Number(rounds) }, (_, i) => play(level, BOTS[name](), { seed: i + 1, mode: mode as Mode, easy, cad: name !== 'idle' }).r);
    const mean = (f: (r: (typeof runs)[number]) => number): number => runs.reduce((s, r) => s + f(r), 0) / runs.length;
    const lost: Record<string, number> = {};
    for (const r of runs) for (const [k, n] of Object.entries(r.lost)) lost[k] = (lost[k] ?? 0) + n / runs.length;
    const worst = Object.entries(lost).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${k} ${Math.round(n)}`).join(', ');
    console.log(
      `  ${name.padEnd(9)} won ${runs.filter((r) => r.won).length}/${runs.length}  focus ${mean((r) => r.focus).toFixed(0).padStart(3)}  stars ${mean((r) => r.stars).toFixed(1)}  wave ${mean((r) => r.wave).toFixed(1)}  first leak ${mean((r) => r.firstLeak).toFixed(0)}  earned ${mean((r) => r.earned).toFixed(0)}  left ${mean((r) => r.left).toFixed(0)}  ${mean((r) => r.seconds).toFixed(0)}s  (${((performance.now() - t0) / runs.length).toFixed(0)} ms)`,
    );
    if (worst) console.log(`            lost to: ${worst}`);
    if (name === 'solid' || name === 'greedy') console.log(`            built: ${runs[0].build}`);
  }
}
