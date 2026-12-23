// How much HP can a boss have on his own floor? The bots play the day a few times with a lighter and a heavier
// boss, until we know how much they can just manage.
//   npx tsx tools/boss.ts [levels] [rounds] [bots]
//   KEEP=1 puts what fits the floor in tools/heft.json
import { fileURLToPath } from 'node:url';
import { follower } from '../src/sim/advice';
import { BOTS as ALL, play, type Bot } from '../src/sim/bots';
import { COLLEAGUES } from '../src/sim/data/colleagues';
import type { LevelDef } from '../src/sim/data/level-types';
import { LEVELS, LEVEL_COUNT } from '../src/sim/data/levels';
import { parseWave } from '../src/sim/waves';
import { levelIds, spread } from './difficulty';
import { hefts, keep } from './waves';

const BOTS: Record<string, () => Bot> = { ...ALL, follower: () => follower() };
const [which = 'all', rounds = '3', list = 'casual,follower'] = process.argv.slice(2);

export const bossOn = (level: LevelDef): string => parseWave(level.waves.at(-1)!).find((g) => COLLEAGUES[g.who].boss)!.who;

/** What the boss has of what they can take: on the first floor he nearly always goes home, on the last one it is close. */
const share = (id: number): number => 0.8 + (0.17 * (id - 1)) / (LEVEL_COUNT - 1);

/** Does he get to the desk with this much HP, and what was left of him? */
function comes(level: LevelDef, bot: string, seed: number, hp: number): number {
  const who = bossOn(level);
  let left = hp;
  const { r } = play({ ...level, bossHp: hp / COLLEAGUES[who].hp }, BOTS[bot](), {
    seed, cad: true, extraFocus: 100_000,
    each: (g) => {
      const f = g.s.foes.find((x) => x.k === who);
      if (f) left = Math.max(0, f.hp);
    },
  });
  return r.lost[who] ? left : 0;
}

/** The most HP with which this player still sends him home. An angry boss walks faster, so it takes some looking. */
function most(level: LevelDef, bot: string, seed: number): number {
  let hi = 9000 - comes(level, bot, seed, 9000);
  let lo = hi * 0.45;
  for (let i = 0; i < 4; i++) {
    const m = Math.sqrt(lo * hi);
    if (comes(level, bot, seed, m)) hi = m;
    else lo = m;
  }
  return Math.sqrt(lo * hi);
}

if (process.env.JOB) {
  const level = LEVELS[Number(which)];
  const out = Array.from({ length: Number(rounds) }, (_, i) => most(level, list, 5 + i * 9));
  console.log(JSON.stringify(out));
} else {
  const ids = levelIds(which);
  const bots = list.split(',');
  const out = await spread<number[]>(fileURLToPath(import.meta.url), ids.flatMap((id) => bots.map((b) => [String(id), rounds, b])));
  const heft = hefts();
  ids.forEach((id, i) => {
    const r = out.slice(i * bots.length, (i + 1) * bots.length);
    const all = r.flat().sort((a, b) => a - b);
    const mid = (all[(all.length - 1) >> 1] + all[all.length >> 1]) / 2;
    const l = LEVELS[id];
    const fits = Number(((share(id) * mid) / COLLEAGUES[bossOn(l)].hp).toFixed(2));
    if (heft[id]) heft[id].boss = fits;
    const now = COLLEAGUES[bossOn(l)].hp * (l.bossHp ?? 1);
    console.log(`${String(id).padStart(2)} ${bossOn(l).padEnd(15)} has ${now.toFixed(0).padStart(5)}  they can take ${mid.toFixed(0).padStart(5)}  so ${(fits * COLLEAGUES[bossOn(l)].hp).toFixed(0).padStart(5)}   ${r.map((x, k) => `${bots[k]} ${x.map((v) => v.toFixed(0)).join('/')}`).join('   ')}`);
  });
  if (process.env.KEEP === '1') keep(heft);
}
