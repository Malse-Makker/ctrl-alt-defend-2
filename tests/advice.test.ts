import { describe, expect, it } from 'vitest';
import { follower } from '../src/sim/advice';
import { play } from '../src/sim/bots';
import { LEVELS } from '../src/sim/data/levels';

// The promise of the pointing hand: whoever does only what it shows gets home, on every floor.
describe('the hand', () => {
  it.each(Object.keys(LEVELS).map(Number))('floor %i is won by only doing what it shows', (id) => {
    const { r } = play(LEVELS[id], follower(), { seed: 7 });
    expect(r.won, `wave ${r.wave}`).toBe(true);
  }, 30_000);
});
