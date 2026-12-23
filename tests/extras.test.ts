import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Profile } from '../src/app/profile';
import { STICKERS, STICKER_PAY, award, remember } from '../src/app/stickers';
import { dayOf, jobOf, jobOptions } from '../src/app/today';
import { COLLEAGUES } from '../src/sim/data/colleagues';
import { LEVELS } from '../src/sim/data/levels';
import { TOWERS } from '../src/sim/data/towers';
import { Game } from '../src/sim/game';
import { twistsFor } from '../src/sim/twists';

/** A drawer, like the one of the browser. */
const drawer = (): Map<string, string> => {
  const m = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) });
  return m;
};
const load = async () => {
  vi.resetModules();
  return import('../src/app/profile');
};
const me = (o: Partial<Profile> = {}): Profile => ({ stars: {}, best: {}, records: {}, met: [], tally: {}, done: [], stickers: [], looked: 0, recognition: 0, ...o }) as Profile;

describe('today’s job', () => {
  it('is on a floor you know, with a twist that works there', () => {
    for (let d = 0; d < 400; d++) {
      const day = dayOf(new Date(2026, 0, 1 + d));
      for (const known of [2, 3, 8, 15]) {
        const j = jobOf(day, known);
        expect(j.floor).toBeGreaterThanOrEqual(2);
        expect(j.floor).toBeLessThanOrEqual(known);
        expect(twistsFor(LEVELS[j.floor])).toContain(j.twist);
      }
    }
  });

  it('is the same for two people who both know that floor', () => {
    for (let d = 0; d < 200; d++) {
      const far = jobOf(20260101 + d, 12);
      if (far.floor <= 7) expect(jobOf(20260101 + d, 7)).toEqual(far);
    }
  });

  it('comes to every floor now and then', () => {
    const floors = new Set([...Array(300)].map((_, d) => jobOf(dayOf(new Date(2026, 0, 1 + d)), 15).floor));
    expect(floors.size).toBe(14);
  });

  it('changes from day to day and gives everybody the same start', () => {
    const jobs = new Set([...Array(30)].map((_, i) => { const j = jobOf(20260601 + i, 9); return `${j.floor}/${j.twist}`; }));
    expect(jobs.size).toBeGreaterThan(12);
    const j = jobOf(20261223, 9);
    expect(new Game(LEVELS[j.floor], jobOptions(j)).s).toEqual(new Game(LEVELS[j.floor], jobOptions(j)).s);
  });
});

describe('stickers', () => {
  it('all have their own name and can be earned', () => {
    expect(new Set(STICKERS.map((s) => s.id)).size).toBe(STICKERS.length);
    const all = me({
      stars: Object.fromEntries([...Array(15)].map((_, i) => [i + 1, 3])), records: { 'endless:3': 31 }, met: Object.keys(COLLEAGUES),
      tally: { people: 1000, cups: 25, cat: 10, pets: 20, cad: 10, jobs: 7, team: 1 },
      done: [...Object.keys(TOWERS).map((k) => `best:${k}1`), ...Object.keys(COLLEAGUES).filter((k) => COLLEAGUES[k].boss).map((k) => `boss:${k}`), 'feat:few', 'feat:nomachine', 'feat:whole'],
    });
    expect(award(all).map((s) => s.id)).toEqual(STICKERS.map((s) => s.id));
    expect(all.recognition).toBe(STICKERS.length * STICKER_PAY);
    expect(award(all)).toEqual([]);
  });

  it('start empty', () => {
    expect(award(me())).toEqual([]);
  });

  it('remember what happened on a day', () => {
    const g = new Game(LEVELS[3], { seed: 1 });
    g.s.totals.kills = { intern: 40, linemanager: 1 };
    g.s.totals.built = { stapler: 3 };
    g.s.totals.cups = 4;
    g.s.phase = 'won';
    const p = me();
    remember(p, g, false);
    remember(p, g, true);
    expect(p.tally).toMatchObject({ people: 82, cups: 8, team: 1 });
    expect(p.done).toEqual(['boss:linemanager', 'feat:whole', 'feat:few', 'feat:nomachine']);
  });

  it('do not count a floor you lost as tidy', () => {
    const g = new Game(LEVELS[3], { seed: 1 });
    g.s.phase = 'lost';
    const p = me();
    remember(p, g, true);
    expect(p.done).toEqual([]);
    expect(p.tally.team).toBeUndefined();
  });
});

describe('passes', () => {
  let m: Map<string, string>;
  beforeEach(() => {
    m = drawer();
  });

  it('keep the first player where it was', async () => {
    m.set('cad2.profile', JSON.stringify({ v: 1, name: 'A', stars: { 1: 3, 2: 2 } }));
    const p = await load();
    expect(p.badges()).toEqual([{ slot: 0, name: 'A', face: '', stars: 5, you: true }]);
  });

  it('give everybody a drawer of their own', async () => {
    m.set('cad2.profile', JSON.stringify({ v: 1, name: 'A', stars: { 1: 3 } }));
    let p = await load();
    const store = new p.Store();
    const slot = p.newBadge('B', 'baker', store.p.settings)!;
    expect(slot).toBe(1);
    p.sitDown(slot);
    p = await load();
    const b = new p.Store();
    expect(b.p.name).toBe('B');
    expect(b.p.stars).toEqual({});
    b.p.stars[1] = 1;
    b.keep();
    expect(p.badges().map((x) => [x.name, x.stars, x.you])).toEqual([['A', 3, false], ['B', 1, true]]);
    // Starting over only empties your own drawer.
    b.wipe();
    p = await load();
    expect(new p.Store().p.name).toBe('A');
    expect(p.badges()).toHaveLength(1);
  });

  it('stop at six', async () => {
    m.set('cad2.profile', JSON.stringify({ v: 1, name: 'A' }));
    const p = await load();
    const { settings } = new p.Store().p;
    const made = [...Array(7)].map(() => p.newBadge('x', '', settings));
    expect(made).toEqual([1, 2, 3, 4, 5, null, null]);
  });
});
