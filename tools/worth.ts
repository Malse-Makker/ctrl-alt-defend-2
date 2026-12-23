// What every model is worth: how much more damage a second gets done with it than without it, for every
// 100 Coffee. There is always a team of Staplers standing around that costs as much as the tower itself, so
// slowing, holding and marking people counts too. npx tsx tools/worth.ts [tower,...] [who]
// ONE=1: one heavy person at a time instead of six, like a boss.
import { spotsFor } from '../src/sim/bots';
import { TOP, TOWERS, TOWER_ORDER, modelKey, models, type Line } from '../src/sim/data/towers';
import { spawnFoe } from '../src/sim/systems/foes';
import { game } from '../tests/lab';

const [which = 'all', whoArg = 'newhire'] = process.argv.slice(2);
/** HP of the people who walk by, for every model: later in the day there is more of them to send away. */
const HP = [0, 30, 45, 100, 190, 600];
const path = [[-1.5, 2.5], [16.5, 2.5], [16.5, 6.5], [4.5, 6.5], [4.5, 10.5], [22.4, 10.5]] as const;
const SECONDS = 80;
const ONE = process.env.ONE === '1';
const TEAM = [[14, 4], [15, 5], [6, 8], [5, 8]] as const;

function run(k: string, lv: number, line: Line, there: boolean): { all: number; own: number; cost: number } {
  const g = game({ w: 24, h: 14, paths: [path], desk: [22, 10] });
  const def = TOWERS[k];
  const cost = def.cost + models(def, lv, line).reduce((n, m) => n + m.cost, 0);
  // What only helps the others belongs right where they are.
  const { role } = def;
  const spot = role === 'recall' ? { tx: 7, ty: 8 } : role === 'lure' || k === 'notes' ? { tx: 15, ty: 4 } : spotsFor(g, k).find((s) => g.canPlace(k, s.tx, s.ty).ok && !TEAM.some(([x, y]) => x === s.tx && y === s.ty))!;
  for (const [x, y] of TEAM) g.tower(g.place('stapler', x, y).id!)!.stars = Math.max(0, (cost / 56) * 10 - 10);
  let id = 0;
  if (there) {
    id = g.place(k, spot.tx, spot.ty).id!;
    const t = g.tower(id)!;
    t.lv = lv;
    t.line = lv < 3 ? 0 : line;
    if (def.role === 'mortar') g.aimAt(id, 16, 4);
  }
  for (let i = 0; i < SECONDS * 30; i++) {
    // Six people, and then nobody for a while: holding them up only helps when the others would be done with them.
    if (i % 600 < (ONE ? 1 : 60) && i % 10 === 0 && i < (SECONDS - 20) * 30) {
      const f = spawnFoe(g, whoArg, 0, 0, false);
      f.hp = f.max = HP[lv] * (ONE ? 6 : 1);
    }
    g.s.focus = 1e6;
    g.s.timer = 1e6;
    g.step();
    g.events.length = 0;
  }
  return { all: g.s.towers.reduce((n, t) => n + t.dmg, 0) / SECONDS, own: (g.tower(id)?.dmg ?? 0) / SECONDS, cost };
}

console.log('gain a second per 100 Coffee (own damage a second)');
for (const k of which === 'all' ? TOWER_ORDER : which.split(',')) {
  const def = TOWERS[k];
  if (def.role === 'economy' || def.role === 'copy') continue;
  const show = (lv: number, line: Line): string => {
    const a = run(k, lv, line, true);
    const b = run(k, lv, line, false);
    return `${modelKey(lv, line)} ${(((a.all - b.all) / a.cost) * 100).toFixed(0).padStart(4)} (${a.own.toFixed(1).padStart(5)})`;
  };
  const list = (line: Line): string => [3, 4, TOP].map((lv) => show(lv, line)).join('  ');
  console.log(`${def.name.padEnd(15)} ${show(1, 0)}  ${show(2, 0)}  | ${list(1)}  | ${list(2)}`);
}
