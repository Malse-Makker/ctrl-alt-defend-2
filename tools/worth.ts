// What every tower is worth: damage a second and seconds of delay for each 100 Coffee, on a plain floor
// with a bend in it, against a steady crowd. npx tsx tools/worth.ts [tower,...] [hp]
import { spotsFor } from '../src/sim/bots';
import { TOWERS, TOWER_ORDER, type Tiers } from '../src/sim/data/towers';
import { placePrice, tierPrice } from '../src/sim/economy';
import { spawnFoe } from '../src/sim/systems/foes';
import { game } from '../tests/lab';

const [which = 'all', hpArg = '40', whoArg = 'newhire'] = process.argv.slice(2);
const HP = Number(hpArg);
const path = [[-1.5, 2.5], [16.5, 2.5], [16.5, 6.5], [4.5, 6.5], [4.5, 10.5], [22.4, 10.5]] as const;
const SECONDS = 60;

function run(k: string | null, tiers: Tiers): { dps: number; late: number; cost: number } {
  const g = game({ w: 24, h: 14, paths: [path], desk: [22, 10] });
  let cost = 0;
  if (k) {
    const spot = spotsFor(g, k).find((s) => g.canPlace(k, s.tx, s.ty).ok)!;
    const id = g.place(k, spot.tx, spot.ty).id!;
    cost = placePrice(TOWERS[k], 0);
    tiers.forEach((n, p) => {
      for (let i = 1; i <= n; i++) {
        const c = g.upgrade(id, p);
        if (!c.ok) throw new Error(c.why);
        cost += tierPrice(TOWERS[k], p, i);
      }
    });
  }
  let walked = 0;
  let n = 0;
  for (let i = 0; i < SECONDS * 30; i++) {
    // Three together, every second and a half.
    if (i % 45 < 12 && i % 4 === 0 && i < (SECONDS - 12) * 30) {
      const f = spawnFoe(g, whoArg, 0, 0, false);
      f.hp = f.max = HP;
    }
    g.s.focus = 1e6;
    g.s.timer = 1e6;
    g.step();
    g.events.length = 0;
    walked += g.s.foes.length / 30;
    n = Math.max(n, g.s.nextId);
  }
  const t = g.s.towers[0];
  return { dps: (t?.dmg ?? 0) / (SECONDS - 6), late: walked, cost };
}

const base = run(null, [0, 0, 0]);
for (const k of which === 'all' ? TOWER_ORDER : which.split(',')) {
  const def = TOWERS[k];
  if (def.role === 'economy' && which === 'all') continue;
  if (def.role === 'copy') continue;
  const rows: string[] = [];
  const show = (t: Tiers): string => {
    const r = run(k, t);
    return `${t.join('')} ${r.dps.toFixed(1).padStart(6)} (${((r.dps / r.cost) * 100).toFixed(0).padStart(3)}) ${(r.late - base.late).toFixed(0).padStart(4)}s`;
  };
  rows.push(show([0, 0, 0]));
  for (let p = 0; p < 3; p++) for (const n of [2, 3, 4]) rows.push(show([0, 1, 2].map((i) => (i === p ? n : 0)) as Tiers));
  console.log(`${def.name.padEnd(16)} ${rows[0]}`);
  for (let p = 0; p < 3; p++) console.log(`  ${def.paths[p].name.slice(0, 13).padEnd(14)} ${rows.slice(1 + p * 3, 4 + p * 3).join('   ')}`);
}
