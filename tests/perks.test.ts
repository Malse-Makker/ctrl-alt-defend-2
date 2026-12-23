import { describe, expect, it } from 'vitest';
import { PERKS, perkBlock, perkOptions, perkWaiting, titleOf } from '../src/app/perks';
import type { Profile } from '../src/app/profile';
import { LEVELS } from '../src/sim/data/levels';
import { recordPay, recognitionFor } from '../src/sim/economy';
import { Game } from '../src/sim/game';

const me = (o: Partial<Profile>): Profile => ({ perks: {}, promoted: 0, recognition: 0, ...o }) as Profile;
const day = (perks: Record<string, number>): Game => new Game(LEVELS[5], { seed: 1, ...perkOptions(me({ perks })) });
const spot = (g: Game, k: string): [number, number] => {
  for (let y = 0; y < g.board.h; y++) for (let x = 0; x < g.board.w; x++) if (!g.tileWhy(k, x, y) && !g.towerAt(x, y)) return [x, y];
  throw new Error('full');
};

describe('perks', () => {
  it('change nothing when you have none', () => {
    const plain = new Game(LEVELS[5], { seed: 1 });
    expect(JSON.stringify(day({}).s)).toBe(JSON.stringify(plain.s));
  });

  it('do what the machine says', () => {
    const plain = day({});
    const g = day({ budget: 3, caffeine: 2, discount: 2, reboot: 2, early: 1, refs: 1, union: 1 });
    expect(g.coffee()).toBe(plain.coffee() + 30);
    expect(g.s.focusMax).toBe(120);
    expect(g.price('computer')).toBe(Math.round(plain.price('computer') * 0.9));
    expect(g.s.rules.cad).toBe(plain.s.rules.cad - 24);
    g.payTo(0, 1000);
    const r = g.place('stapler', ...spot(g, 'stapler'));
    // Before the day starts everything comes back.
    expect(g.sellValue(g.tower(r.id!)!)).toBe(r.cost!);
    g.s.phase = 'running';
    expect(g.sellValue(g.tower(r.id!)!)).toBe(Math.floor(r.cost! * 0.75));
    g.s.phase = 'plan';
    expect(g.place('chair', ...spot(g, 'chair')).ok).toBe(true);
    expect(g.place('chair', ...spot(g, 'chair')).ok).toBe(true);
    expect(g.place('chair', ...spot(g, 'chair')).why).toBe('You only get 2 of these.');
    g.start();
    const before = g.coffee();
    const seconds = g.s.timer;
    g.callWave();
    expect(g.coffee() - before).toBeGreaterThanOrEqual(2 * Math.ceil(seconds / 4));
  });

  it('are sold for the right price, to the right people', () => {
    const k = (id: string): (typeof PERKS)[number] => PERKS.find((p) => p.id === id)!;
    expect(perkBlock(me({ recognition: 19 }), k('budget'))).toBe('1 Recognition short');
    expect(perkBlock(me({ recognition: 20 }), k('budget'))).toBeNull();
    expect(perkBlock(me({ recognition: 999, perks: { budget: 3 } }), k('budget'))).not.toBeNull();
    expect(perkBlock(me({ recognition: 999 }), k('union'))).toContain('floor 10');
    expect(perkBlock(me({ recognition: 999, promoted: 10 }), k('union'))).toBeNull();
    expect(perkWaiting(me({ recognition: 15 }))).toBe(false);
    expect(new Set(PERKS.map((p) => p.slot)).size).toBe(PERKS.length);
  });

  it('can all be bought in the end, but not on the way up', () => {
    const all = PERKS.filter((p) => !p.once).flatMap((p) => p.prices).reduce((a, b) => a + b, 0);
    const career = 15 * recognitionFor(3, true) + 3 * 25;
    expect(career).toBeGreaterThan(all * 0.4);
    expect(career).toBeLessThan(all);
  });

  it('pay for records only once', () => {
    expect(recordPay('endless', 0, 23)).toBe(7);
    expect(recordPay('endless', 23, 23)).toBe(0);
    expect(recordPay('endless', 23, 20)).toBe(0);
    expect(recordPay('bossrush', 4, 11)).toBe(14);
  });

  it('come with a title', () => {
    expect([0, 5, 10, 15].map(titleOf)).toEqual(['Trainee', 'Colleague', 'Senior Colleague', 'Specialist']);
  });
});
