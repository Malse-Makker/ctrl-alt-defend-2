// Makes every floor a little harder than the one before. For each floor it lets two kinds of players play
// the day at different weights, looks at which wave breaks first, and moves weight from the waves that are
// too heavy to the waves nobody notices. The boss goes by his own measure, tools/boss.ts. Results go to tools/heft.json; `npx tsx tools/waves.ts all write`
// puts them in the level files.
//   npx tsx tools/tune.ts [levels] [steps]
import { fileURLToPath } from 'node:url';
import { LEVELS, LEVEL_COUNT } from '../src/sim/data/levels';
import { COLLEAGUES } from '../src/sim/data/colleagues';
import { parseWave, waveWeight } from '../src/sim/waves';
import { days, heavier, levelIds, spread } from './difficulty';
import { THEMES } from './themes';
import { dressed, hefts, keep, peaks, type Heft } from './waves';

/**
 * Good players: one puts Coffee into machines first, the other does what the hand says. Both save up for the best
 * models, like the people whose rounds we got (tools/rounds.sh). An easy day is for everybody else.
 */
export const WHO = ['banker', 'follower'];

/** How much heavier a floor may get before the day is lost: the first one, and the last one. */
const FIRST = 1.5;
const LAST = 1.05;
export const roomFor = (id: number): number => FIRST * (LAST / FIRST) ** ((id - 1) / (LEVEL_COUNT - 1));
/** Coffee a day brings in: a little more on every floor, so there is more to build. */
export const coffeeFor = (id: number): number => 640 + 34 * (id - 1);

/** How much room a wave has compared with the last one: the morning is quiet, a peak is tight, and after it you can breathe. */
function shape(at: number, peak: boolean, after: boolean): number {
  return (1.6 - 0.6 * at ** 0.75) * (peak ? 0.93 : after ? 1.07 : 1);
}

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const mean = (xs: number[]): number => Math.exp(xs.reduce((s, x) => s + Math.log(x), 0) / xs.length);

/** Where a rising line crosses `most`, between the weights that were tried. */
function cross(ms: number[], ys: number[], most: number): number {
  const i = ys.findIndex((y) => y >= most);
  if (i < 0) return ms.at(-1)! * 1.15;
  if (i === 0) return ms[0] * 0.9;
  const t = (most - ys[i - 1]) / Math.max(1e-6, ys[i] - ys[i - 1]);
  return ms[i - 1] * (ms[i] / ms[i - 1]) ** t;
}

function start(id: number): Heft {
  const l = LEVELS[id];
  return { waves: l.waves.map((w) => waveWeight(parseWave(w).filter((g) => !COLLEAGUES[g.who].boss))), pay: l.pay ?? 1, boss: l.bossHp ?? 1 };
}

function tune(id: number, steps: number): Heft {
  const level = LEVELS[id];
  const theme = THEMES[id];
  const peak = peaks(theme);
  const h = hefts()[id] ?? start(id);
  const n = h.waves.length;
  const want = roomFor(id);
  /** Every step plays another day. The last few are averaged, so one odd day does not decide. */
  const tail: Heft[] = [];
  for (let step = 0; step <= steps; step++) {
    const now = dressed(level, h);
    const ms = [0.62, 0.8, 1, 1.25, 1.6].map((m) => m * want);
    const runs = WHO.map((w) => ms.map((m) => days(heavier(now, m), w, 2, false, 11 + step * 5)));
    const wave = h.waves.map((_, i) => mean(runs.map((r) => cross(ms, r.map((d) => d.leaks[i]), 1.5))));
    const all = mean(runs.map((r) => cross(ms, r.map((d) => d.lost), 100)));
    const boss = mean(runs.map((r) => cross(ms, r.map((d) => d.boss), 0.5)));
    const day = days(now, 'casual', 1, false, 11 + step * 5);
    // A day that stopped halfway says nothing about what a whole day pays.
    const earned = day.lost < 170 ? day.earned : coffeeFor(id);
    // The last wave is the boss and his company: that one goes by its own measure.
    const rel = wave.slice(0, -1).map((r, i) => Math.log(r / shape(i / (n - 2), peak[i], i > 0 && peak[i - 1])));
    const mid = rel.reduce((a, b) => a + b, 0) / rel.length;
    const bend = Math.sqrt(rel.reduce((s, x) => s + (x - mid) ** 2, 0) / rel.length);
    process.stderr.write(`${id} step ${step}: room ${all.toFixed(2)} (want ${want.toFixed(2)})  boss ${boss.toFixed(2)}  uneven ${bend.toFixed(2)}  earned ${earned.toFixed(0)} (want ${coffeeFor(id)})  pay ${h.pay} bossHp ${h.boss}\n`);
    if (step === steps) break;
    const pull = 0.9 * Math.log(all / want);
    h.waves = h.waves.map((w, i) => {
      if (i === n - 1) return w;
      const d = (k: number): number => rel[clamp(k, 0, n - 2)] - mid;
      return clamp(w * Math.exp(pull + 0.7 * (0.5 * d(i) + 0.25 * (d(i - 1) + d(i + 1)))), 12, 9000);
    });
    // Nobody likes an empty office: even the first waves have a handful of people in them.
    h.waves = h.waves.map((w, i) => (i === n - 1 ? w : Math.max(w, (18 + 4 * id) * (1 + 0.22 * i))));
    // Later on the day is never lighter than two thirds of the heaviest wave so far.
    let top = 0;
    h.waves = h.waves.map((w, i) => {
      if (i === n - 1) return w;
      top = Math.max(top, w);
      return Math.max(w, top * 0.66);
    });
    h.pay = Number(clamp(h.pay * (coffeeFor(id) / earned) ** 0.8, 0.2, 2).toFixed(2));
    if (step >= steps - 3) tail.push({ ...h, waves: [...h.waves] });
  }
  if (!tail.length) return h;
  return { waves: h.waves.map((_, i) => mean(tail.map((t) => t.waves[i]))), pay: Number(mean(tail.map((t) => t.pay)).toFixed(2)), boss: h.boss };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [which = 'all', steps = '6'] = process.argv.slice(2);
  if (process.env.JOB) console.log(JSON.stringify(tune(Number(which), Number(steps))));
  else {
    const ids = levelIds(which).sort((a, b) => b - a);
    const all = hefts();
    await spread<Heft>(fileURLToPath(import.meta.url), ids.map((id) => [String(id), steps]), (i, h) => {
      all[ids[i]] = h;
      keep(all);
    });
  }
}
