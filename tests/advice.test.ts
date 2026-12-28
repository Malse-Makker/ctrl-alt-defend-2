import { describe, expect, it } from 'vitest';
import { follower } from '../src/sim/advice';
import { play } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';

// The promise of the pointing hand: whoever does only what it shows gets home, on every floor. On a normal day that
// goes for the floors where it comes out by itself; higher up you have to think along.
describe('the hand', () => {
  it.each(Object.keys(LEVELS).map(Number))('floor %i is won on an easy day by only doing what it shows', (id) => {
    const { r } = play(LEVELS[id], follower(), { seed: 7, easy: true });
    expect(r.won, `wave ${r.wave}`).toBe(true);
  }, 30_000);

  it.each([1, 2, 3, 4, 5, 6])('floor %i is won on a normal day by only doing what it shows', (id) => {
    const { r } = play(LEVELS[id], follower(), { seed: 7 });
    expect(r.won, `wave ${r.wave}`).toBe(true);
  }, 30_000);
});
