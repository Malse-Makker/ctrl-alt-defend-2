import { describe, expect, it } from 'vitest';
import { follower } from '../src/sim/advice';
import { BOTS, play, type Bot } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';
import { waveWeight, parseWave } from '../src/sim/waves';

const ids = Object.keys(LEVELS).map(Number);

// How hard a floor is comes from tools/difficulty.ts, which takes minutes. This only keeps the edges in place.
describe('every floor', () => {
  it.each(ids)('%i can be won by somebody who saves up for the best models', (id) => {
    // Normal is meant to be close: one good day out of four is enough, two players with two days each.
    const won = (who: () => Bot, seed: number): boolean => play(LEVELS[id], who(), { seed, cad: true }).r.won;
    expect([4, 5].some((seed) => won(BOTS.banker, seed) || won(follower, seed))).toBe(true);
  }, 60_000);

  it.each(ids)('%i can be won on an easy day by somebody who picks at random', (id) => {
    expect(play(LEVELS[id], BOTS.beginner(), { seed: 4, cad: true, easy: true }).r.won).toBe(true);
  }, 30_000);

  it.each(ids.filter((id) => id > 2))('%i is lost with a row of Staplers and nothing else', (id) => {
    expect(play(LEVELS[id], BOTS.spam(), { seed: 4, cad: true }).r.won).toBe(false);
  }, 30_000);

  it.each(ids)('%i starts quietly and gets busier', (id) => {
    const w = LEVELS[id].waves.slice(0, -1).map((x) => waveWeight(parseWave(x)));
    const part = (a: number, b: number): number => w.slice(a, b).reduce((s, x) => s + x, 0) / (b - a);
    const third = Math.floor(w.length / 3);
    expect(part(third, 2 * third)).toBeGreaterThan(part(0, third) * 1.5);
    expect(part(2 * third, w.length)).toBeGreaterThan(part(third, 2 * third) * 1.5);
  });
});
