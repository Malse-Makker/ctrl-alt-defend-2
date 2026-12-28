// Tells the relay on our own server how a round went. No names, no addresses, nothing about you
// except a random number that belongs to this browser.
import type { Game } from '../sim/game';
import { TICK_RATE } from '../sim/economy';
import type { Profile } from './profile';

type Json = Record<string, unknown>;

const ints = (o: Record<string, number>): Record<string, number> => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.max(0, Math.round(v))]));

export function roundReport(g: Game, p: Profile, realSeconds: number): Json {
  const s = g.s;
  const t = s.totals;
  return {
    version: __VERSION__,
    commit: __COMMIT__,
    player: p.id,
    level: s.level,
    mode: s.players > 1 ? 'multiplayer' : s.twist ? 'daily' : s.mode,
    players: s.players,
    easy: s.easy,
    seed: s.seed >>> 0,
    result: s.reason ?? 'gaveup',
    stars: g.stars,
    focusStart: Math.round(s.focusMax),
    focusLeft: Math.max(0, Math.round(s.focus)),
    wavesReached: s.wave,
    totalWaves: Number.isFinite(g.waves.total) ? g.waves.total : Math.max(1, s.wave),
    simSeconds: Math.round(s.tick / TICK_RATE),
    realSeconds: Math.round(realSeconds),
    score: score(g),
    upgrades: t.upgrades,
    sold: t.sold,
    earlyCalls: t.early,
    firstLeakWave: t.firstLeak,
    peakOnFloor: t.crowd,
    cad: t.cad,
    kills: ints(t.kills),
    leaks: ints(t.leaks),
    leakFocus: ints(t.lost),
    built: ints(t.built),
    models: ints(t.models),
    speedUse: {},
    coffee: ints({ kills: t.fromKills, salary: t.fromSalary, machines: t.fromMachines, bonus: t.fromBonus, sales: t.fromSales, spent: t.spent }),
    towers: s.towers.slice(0, 200).map((w) => ({ type: w.k, model: w.lv, line: w.line, stars: w.stars, owner: w.owner, damage: Math.round(w.dmg), kills: w.kills, invested: Math.round(w.spent) })),
  };
}

/** Waves count, Focus counts, and so does not wasting time. */
export function score(g: Game): number {
  const s = g.s;
  const people = Object.values(s.totals.kills).reduce((a, b) => a + b, 0);
  return Math.round(s.wave * 100 + Math.max(0, s.focus) * 10 + people * 2 + s.totals.early * 15);
}

async function post(path: string, body: Json): Promise<boolean> {
  // While developing nothing leaves this computer.
  if (import.meta.env.DEV) return true;
  try {
    const r = await fetch(`api/${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), keepalive: true });
    return r.ok;
  } catch {
    return false;
  }
}

export const sendRound = (r: Json): Promise<boolean> => post('round', r);
export const sendFeedback = (round: Json, fun: number, comment: string, name: string): Promise<boolean> => post('feedback', { round, fun, comment, name });
