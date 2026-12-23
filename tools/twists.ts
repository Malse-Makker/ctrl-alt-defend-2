// Can a day with a twist be won? npx tsx tools/twists.ts [floors, e.g. 1,4] [rounds]
import { BOTS, play } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';
import { twistsFor } from '../src/sim/twists';

const [which = Object.keys(LEVELS).join(','), rounds = '2'] = process.argv.slice(2);
for (const id of which.split(',').map(Number)) for (const twist of twistsFor(LEVELS[id])) {
  const runs = Array.from({ length: Number(rounds) }, (_, i) => play(LEVELS[id], BOTS.solid(), { seed: i + 3, twist, cad: true }).r);
  console.log(String(id).padStart(2), twist.padEnd(10), runs.map((r) => (r.won ? `won ${r.focus}` : `lost in wave ${r.wave}`)).join('  '));
}
