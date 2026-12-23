// What a bot built and which towers did the work. npx tsx tools/look.ts 8 beginner [scale]
import { BOTS, play } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';
import { modelKey } from '../src/sim/data/towers';
import { compose } from './waves';
import { THEMES } from './themes';

const [id, bot = 'solid', scale] = process.argv.slice(2);
const L = LEVELS[Number(id)];
const level = scale ? { ...L, waves: compose(THEMES[L.id], Number(scale)) } : L;
const { g, r } = play(level, BOTS[bot](), { seed: 1, cad: true });
console.log(`${L.name}: ${bot} ${r.won ? 'won' : `lost at ${r.wave}`}, focus ${r.focus}, earned ${r.earned}, left ${r.left}`);
for (const t of [...g.s.towers].sort((a, b) => b.dmg - a.dmg)) console.log(`  ${t.k.padEnd(14)} ${modelKey(t.lv, t.line).padEnd(2)}  spent ${String(t.spent).padStart(4)}  dealt ${Math.round(t.dmg)}  at ${t.tx},${t.ty}`);
