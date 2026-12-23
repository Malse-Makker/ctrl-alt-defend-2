import { describe, expect, it } from 'vitest';
import { BOTS, play } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';
import { waveWeight, parseWave } from '../src/sim/waves';

const ids = Object.keys(LEVELS).map(Number);

// How hard a floor is comes from tools/difficulty.ts, which takes minutes. This only keeps the edges in place.
describe('every floor', () => {
  it.each(ids)('%i can be won by somebody who has played a few evenings', (id) => {
    // The top floors are close: one good day out of two is enough.
    expect([4, 5].some((seed) => play(LEVELS[id], BOTS.casual(), { seed, cad: true }).r.won)).toBe(true);
  });

  it.each(ids)('%i can be won on an easy day by somebody who picks at random', (id) => {
    expect(play(LEVELS[id], BOTS.beginner(), { seed: 4, cad: true, easy: true }).r.won).toBe(true);
  });

  it.each(ids.filter((id) => id > 2))('%i is lost with a row of Staplers and nothing else', (id) => {
    expect(play(LEVELS[id], BOTS.spam(), { seed: 4, cad: true }).r.won).toBe(false);
  });

  it.each(ids)('%i starts quietly and gets busier', (id) => {
    const w = LEVELS[id].waves.slice(0, -1).map((x) => waveWeight(parseWave(x)));
    const part = (a: number, b: number): number => w.slice(a, b).reduce((s, x) => s + x, 0) / (b - a);
    const third = Math.floor(w.length / 3);
    expect(part(third, 2 * third)).toBeGreaterThan(part(0, third) * 1.5);
    expect(part(2 * third, w.length)).toBeGreaterThan(part(third, 2 * third) * 1.5);
  });
});
