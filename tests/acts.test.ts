import { describe, expect, it } from 'vitest';
import { CARDS, answer, rehearse, showcase, type Act } from '../src/game/acts';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../src/sim/data/colleagues';
import { LEVELS } from '../src/sim/data/levels';
import { shopFor } from '../src/sim/game';
import { TOWER_ORDER } from '../src/sim/data/towers';
import { parseWave } from '../src/sim/waves';

/** Who got to the desk, and how long it took. */
function play(a: Act): { through: number; leaks: number; sec: number } {
  const g = rehearse(a);
  let i = 0;
  while (g.s.foes.length && i < 30 * 12) {
    g.step();
    i++;
  }
  const leaks = Object.values(g.s.totals.leaks).reduce((x, y) => x + y, 0);
  return { through: leaks + (g.s.foes.length ? 1 : 0), leaks, sec: i / 30 };
}

describe('the films on the cards', () => {
  it('there is one for everybody', () => {
    expect(Object.keys(CARDS).sort()).toEqual([...COLLEAGUE_ORDER].sort());
  });
  for (const k of COLLEAGUE_ORDER) {
    it(`${COLLEAGUES[k].name}: the wrong way goes wrong, the right way works, and both are short`, () => {
      const { no, yes } = CARDS[k];
      const bad = play(no);
      expect(bad.through).toBeGreaterThan(0);
      expect(bad.sec).toBeLessThan(8);
      for (const a of yes) {
        const good = play(a);
        expect(good.through).toBe(0);
        expect(good.sec).toBeLessThan(8);
      }
    });
  }
  it('the first time you meet somebody you have the towers from the film', () => {
    const met = new Set<string>();
    for (const l of Object.values(LEVELS)) {
      const shop = shopFor(l.id);
      for (const w of l.waves.flatMap((x) => parseWave(x))) {
        if (met.has(w.who)) continue;
        met.add(w.who);
        for (const a of [CARDS[w.who].no, answer(w.who, shop)]) for (const t of a.towers) expect(shop, `${w.who} on floor ${l.id}`).toContain(t.k);
      }
    }
  });
  it('every model of every tower manages the people in its own film', () => {
    for (const k of TOWER_ORDER) {
      for (const [lv, line] of [[1, 0], [2, 0], [3, 1], [3, 2], [4, 1], [4, 2], [5, 1], [5, 2]] as const) {
        const a = showcase(k, lv, line);
        expect(rehearse(a).s.towers.find((t) => t.k === k)!.lv).toBe(lv);
        // Customers of the vending machine walk on, with a snack.
        if (k !== 'coffee') expect(play(a).leaks, `${k} ${lv} ${line}`).toBe(0);
      }
    }
  });
});
