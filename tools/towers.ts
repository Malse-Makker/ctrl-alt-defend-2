// Is every tower worth having? Lets a bot play with everything, and again without one tower, and again with
// only that tower next to the Stapler. Prints how much room there is (see tools/difficulty.ts).
//   npx tsx tools/towers.ts [levels] [rounds] [bot]
import { fileURLToPath } from 'node:url';
import { BOTS, play } from '../src/sim/bots';
import { TOWERS, TOWER_ORDER } from '../src/sim/data/towers';
import { LEVELS } from '../src/sim/data/levels';
import { shopFor } from '../src/sim/game';
import { heavier, levelIds, spread } from './difficulty';

const [which = '9,12,15', n = '1', bot = 'greedy', how = '', k = ''] = process.argv.slice(2);

function room(id: number, shop: string[]): number {
  let [lo, hi] = [0.3, 3.6];
  for (let i = 0; i < 6; i++) {
    const m = Math.sqrt(lo * hi);
    let lost = 0;
    for (let r = 0; r < Number(n); r++) lost += (100_100 - play(heavier(LEVELS[id], m), BOTS[bot](), { seed: 5 + r * 9, cad: true, extraFocus: 100_000, shop }).r.focus) / Number(n);
    if (lost < 100) lo = m;
    else hi = m;
  }
  return Math.sqrt(lo * hi);
}

if (process.env.JOB) {
  const id = Number(which);
  const all = shopFor(id);
  console.log(JSON.stringify(room(id, how === 'all' ? all : how === 'without' ? all.filter((x) => x !== k) : ['coffee', 'stapler', k])));
} else {
  const ids = levelIds(which);
  const ks = TOWER_ORDER.filter((x) => x !== 'coffee');
  const jobs: string[][] = [];
  for (const id of ids) {
    jobs.push([String(id), n, bot, 'all']);
    for (const t of ks) if (TOWERS[t].unlockLevel <= id) jobs.push([String(id), n, bot, 'without', t], [String(id), n, bot, 'only', t]);
  }
  const out = await spread<number>(fileURLToPath(import.meta.url), jobs);
  const get = (...j: string[]): number | undefined => out[jobs.findIndex((x) => x.join() === j.join())];
  console.log(`${''.padEnd(16)}${ids.map((i) => `floor ${i}: without  only`.padEnd(26)).join('')}`);
  console.log(`${'(everything)'.padEnd(16)}${ids.map((i) => get(String(i), n, bot, 'all')!.toFixed(2).padEnd(26)).join('')}`);
  for (const t of ks) console.log(`${t.padEnd(16)}${ids.map((i) => {
    const [a, w, o] = [get(String(i), n, bot, 'all')!, get(String(i), n, bot, 'without', t), get(String(i), n, bot, 'only', t)];
    return (w === undefined ? '-' : `         ${w >= a ? '+' : ''}${((w / a - 1) * 100).toFixed(0)}%`.padEnd(17) + o!.toFixed(2)).padEnd(26);
  }).join('')}`);
}
