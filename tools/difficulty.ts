// How hard is every floor? The bots play a day in which nobody can lose, and we look for how much heavier
// (or lighter) everybody may get before a full Focus meter is gone. 1.30 means: 30% to spare.
//   npx tsx tools/difficulty.ts [levels, e.g. 1,3-5] [rounds] [bots]
//   EASY=1 for an easy day, FORMAT=json for other tools.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { follower } from '../src/sim/advice';
import { BOTS as ALL, play, type Bot } from '../src/sim/bots';
import { COLLEAGUES } from '../src/sim/data/colleagues';
import type { LevelDef } from '../src/sim/data/level-types';
import { LEVELS } from '../src/sim/data/levels';
import { parseWave } from '../src/sim/waves';

const BOTS: Record<string, () => Bot> = { ...ALL, follower: () => follower() };
/** A day this bad does not have to be played to the end: from there on everybody gets through. */
const ENOUGH = 180;
/** Nobody runs out of Focus: what gets through is counted instead. */
const SAFE = 100_000;

/** The same floor with everybody this much heavier. The people a boss calls and a lunch crowd stay as they are. */
export function heavier(level: LevelDef, by: number, boss = by): LevelDef {
  return { ...level, waves: level.waves.map((w) => parseWave(w).map((g) => `${g.who}:${g.n}@${g.gap}x${((g.hp ?? 1) * (COLLEAGUES[g.who].boss ? boss : by)).toFixed(3)}`).join(' + ')) };
}

export interface Day {
  /** Focus lost, a hundred is a day that went wrong. Boss: how many of the rounds he got there. */
  lost: number;
  boss: number;
  /** Focus lost to the people of every wave, and how far people came in every wave (0 to 1). */
  leaks: number[];
  far: number[];
  earned: number;
  left: number;
  seconds: number;
}

export function days(level: LevelDef, bot: string, rounds: number, easy = false, seed = 11): Day {
  const out: Day = { lost: 0, boss: 0, leaks: level.waves.map(() => 0), far: level.waves.map(() => 0), earned: 0, left: 0, seconds: 0 };
  for (let i = 0; i < rounds; i++) {
    /** The wave somebody came in with: they may get to the desk two waves later. */
    const wave = new Map<number, number>();
    let stopped = -1;
    const { r } = play(level, BOTS[bot](), {
      seed: seed + i * 7, easy, cad: bot !== 'idle', extraFocus: SAFE,
      each: (g) => {
        for (const e of g.events) {
          if (e.t === 'spawn') wave.set(e.id, Math.max(0, g.s.wave - 1));
          else if (e.t === 'leak') out.leaks[wave.get(e.id) ?? 0] += e.focus / rounds;
        }
        if (SAFE + 100 - g.s.focus > ENOUGH) {
          stopped = g.s.wave;
          g.s.phase = 'lost';
        }
        if (g.s.tick % 10) return;
        for (const f of g.s.foes) {
          const w = wave.get(f.id) ?? 0;
          if (!f.gone) out.far[w] = Math.max(out.far[w], f.d / g.board.tracks[f.track].len);
        }
      },
    });
    out.lost += (SAFE + 100 - r.focus) / rounds;
    if (stopped >= 0) for (let w = stopped; w < out.leaks.length; w++) out.leaks[w] += 100 / rounds;
    if (stopped >= 0 || Object.keys(r.lost).some((k) => COLLEAGUES[k].boss)) out.boss += 1 / rounds;
    out.earned += r.earned / rounds;
    out.left += r.left / rounds;
    out.seconds += r.seconds / rounds;
  }
  return out;
}

/** How much heavier everybody may be before `most` Focus is gone. */
export function room(level: LevelDef, bot: string, rounds: number, most = 100, easy = false): number {
  let [lo, hi] = [0.4, 3.2];
  for (let i = 0; i < 6; i++) {
    const m = Math.sqrt(lo * hi);
    if (days(heavier(level, m), bot, rounds, easy).lost < most) lo = m;
    else hi = m;
  }
  return Math.sqrt(lo * hi);
}

export interface Row {
  id: number;
  name: string;
  room: Record<string, number>;
  day: Record<string, Day>;
}

/** Every job in a process of its own, as many at a time as there are cores to spare. */
export async function spread<T>(file: string, jobs: string[][], ready?: (i: number, x: T) => void): Promise<T[]> {
  const out: T[] = [];
  let next = 0;
  const work = async (): Promise<void> => {
    while (next < jobs.length) {
      const i = next++;
      out[i] = await new Promise<T>((ok, no) => {
        const p = spawn('npx', ['tsx', file, ...jobs[i]], { env: { ...process.env, JOB: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
        let s = '';
        p.stdout.on('data', (d) => (s += d));
        p.on('close', (c) => (c ? no(new Error(`job ${jobs[i].join(' ')} failed`)) : ok(JSON.parse(s) as T)));
      });
      ready?.(i, out[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, work));
  return out;
}

export const levelIds = (which: string): number[] => (which === 'all' ? Object.keys(LEVELS).map(Number) : which.split(',').flatMap((p) => {
  const [a, b = a] = p.split('-').map(Number);
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}));

const bar = (far: number[], leaks: number[]): string => far.map((f, i) => (leaks[i] >= 1 ? 'x' : String(Math.min(9, Math.floor(f * 10))))).join('');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [which = 'all', n = '3', list = 'beginner,casual,follower,greedy'] = process.argv.slice(2);
  const [rounds, bots, easy] = [Number(n), list.split(','), process.env.EASY === '1'];
  if (process.env.JOB) {
    const level = LEVELS[Number(which)];
    console.log(JSON.stringify({ room: room(level, bots[0], rounds, 100, easy), day: days(level, bots[0], rounds, easy) }));
  } else {
    const ids = levelIds(which);
    const jobs = ids.flatMap((id) => bots.map((b) => [String(id), n, b]));
    const done = await spread<{ room: number; day: Day }>(fileURLToPath(import.meta.url), jobs);
    console.log(`floor                 all   ${bots.map((b) => b.padEnd(19)).join('')}how far they come, wave by wave (${bots[1] ?? bots[0]}; x: somebody got through)`);
    ids.forEach((id, i) => {
      const r = done.slice(i * bots.length, (i + 1) * bots.length);
      const all = Math.exp(r.reduce((s, x) => s + Math.log(x.room), 0) / r.length);
      const c = r[1] ?? r[0];
      console.log(`${String(id).padStart(2)} ${LEVELS[id].name.padEnd(18)} ${all.toFixed(2)}  ${r.map((x) => `${x.room.toFixed(2)} (-${x.day.lost.toFixed(0)}${x.day.boss ? ` b${x.day.boss.toFixed(1)}` : ''})`.padEnd(19)).join('')}${bar(c.day.far, c.day.leaks)}  earned ${c.day.earned.toFixed(0)} left ${c.day.left.toFixed(0)} ${c.day.seconds.toFixed(0)}s`);
    });
  }
}
