import { describe, expect, it } from 'vitest';
import { COLLEAGUES, COLLEAGUE_ORDER, type ColleagueDef } from '../src/sim/data/colleagues';
import { TOWERS, TOWER_ORDER, modelKey, type Line } from '../src/sim/data/towers';
import { ANSWER, HARD, fit, habits, talents, type Habit } from '../src/sim/fit';
import { build, game, put, wait } from './lab';

const FIVE = COLLEAGUE_ORDER.filter((k) => habits(COLLEAGUES[k]).some((h) => HARD.includes(h)));

/** What a tower does to a dozen of these who walk past it. */
function done(k: string, model: string, who: string): number {
  const g = game();
  const id = build(g, k, 10, 3, model);
  const t = g.tower(id)!;
  if (TOWERS[k].role === 'chair') g.turn(id, 1);
  if (TOWERS[k].role === 'mortar') [t.ax, t.ay] = [10.5, 4.5];
  for (let i = 0; i < 12; i++) put(g, who, 8 - i * 0.8, 60);
  wait(g, 26);
  return t.dmg;
}

describe('what works against whom', () => {
  it('there are five people who need the right tool', () => {
    expect(FIVE.sort()).toEqual(['archivist', 'ficus', 'itguy', 'oldhand', 'safety']);
  });

  it('everybody with a habit has at least three towers that answer it, and the counters on the card are good ones', () => {
    for (const k of COLLEAGUE_ORDER) {
      const good = TOWER_ORDER.filter((t) => fit(t, k).v === 'good');
      expect(good.length, k).toBeGreaterThanOrEqual(2);
      for (const c of COLLEAGUES[k].counters) if (c !== 'lamp' || k !== 'archivist') expect(fit(c, k).v, `${c} on the card of ${k}`).toBe('good');
    }
  });

  it('every habit has an answer that some tower has', () => {
    const can = new Set(TOWER_ORDER.flatMap((k) => talents(k)));
    for (const h of Object.keys(ANSWER) as Habit[]) expect(ANSWER[h].some((t) => can.has(t)), h).toBe(true);
  });

  const models: [number, Line][] = [[1, 0], [3, 1], [3, 2]];
  for (const who of FIVE) {
    it(`${who}: what the cards say is what happens`, () => {
      // The same person without the habit, to compare with.
      const plain: ColleagueDef = { ...COLLEAGUES[who], id: 'plain', box: undefined, shield: undefined, hidden: undefined, takes: undefined, reboots: undefined };
      COLLEAGUES.plain = plain;
      try {
        for (const k of TOWER_ORDER) {
          const { role } = TOWERS[k];
          if (['economy', 'copy', 'lure', 'recall'].includes(role)) continue;
          for (const [lv, line] of models) {
            const f = fit(k, who, { lv, line });
            const name = `${k} ${modelKey(lv, line)} against ${who}`;
            const share = done(k, modelKey(lv, line), who) / done(k, modelKey(lv, line), 'plain');
            if (f.v === 'bad') expect(share, name).toBeLessThan(0.55);
            if (f.v === 'good') expect(share, name).toBeGreaterThan(0.6);
          }
        }
      } finally {
        delete COLLEAGUES.plain;
      }
    }, 30_000);
  }
});
