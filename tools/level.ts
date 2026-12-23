// The last touch after tools/tune.ts: plays more days per floor and makes the whole day a little lighter or
// heavier until the floor has the room it should have. npx tsx tools/level.ts [levels] [rounds]
import { fileURLToPath } from 'node:url';
import { LEVELS } from '../src/sim/data/levels';
import { days, heavier, levelIds, spread } from './difficulty';
import { roomFor } from './tune';
import { dressed, hefts, keep } from './waves';

const [which = 'all', rounds = '5', bot] = process.argv.slice(2);
const WHO = ['casual', 'follower'];

if (process.env.JOB) {
  const id = Number(which);
  const floor = dressed(LEVELS[id], hefts()[id]);
  let [lo, hi] = [0.6 * roomFor(id), 1.5 * roomFor(id)];
  for (let i = 0; i < 5; i++) {
    const m = Math.sqrt(lo * hi);
    // The same kind of days every time, but other ones than the tuning was done with.
    if (days(heavier(floor, m), bot, Number(rounds), false, 201).lost < 100) lo = m;
    else hi = m;
  }
  console.log(Math.sqrt(lo * hi));
} else {
  const ids = levelIds(which);
  const out = await spread<number>(fileURLToPath(import.meta.url), ids.flatMap((id) => WHO.map((w) => [String(id), rounds, w])));
  const all = hefts();
  ids.forEach((id, i) => {
    const r = out.slice(i * WHO.length, (i + 1) * WHO.length);
    const now = Math.exp(r.reduce((s, x) => s + Math.log(x), 0) / r.length);
    const by = (now / roomFor(id)) ** 0.85;
    console.log(`${String(id).padStart(2)} ${LEVELS[id].name.padEnd(18)} room ${now.toFixed(2)} (want ${roomFor(id).toFixed(2)})  ${WHO.map((w, k) => `${w} ${r[k].toFixed(2)}`).join('  ')}  waves x${by.toFixed(2)}`);
    all[id].waves = all[id].waves.map((w, k, l) => (k === l.length - 1 ? w : w * by));
  });
  if (process.env.KEEP === '1') keep(all);
}
