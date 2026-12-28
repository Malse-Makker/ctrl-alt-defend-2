import { describe, expect, it } from 'vitest';
import { apply, parseCommand } from '../src/sim/commands';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../src/sim/data/colleagues';
import { FORK, TARGET_MODES, TOP, TOWERS, TOWER_ORDER, modelName, models, type Line, type TargetMode } from '../src/sim/data/towers';
import { targets } from '../src/sim/systems/towers';
import * as E from '../src/sim/economy';
import { Game } from '../src/sim/game';
import { hashText } from '../src/sim/math';
import { computeStats } from '../src/sim/stats';
import { parseWave } from '../src/sim/waves';
import { LEVELS } from '../src/sim/data/levels';
import { L1 } from '../src/sim/data/levels/l01';
import { TWISTS, twistsFor, type TwistId } from '../src/sim/twists';
import { build, game, order, put, wait } from './lab';

describe('Coffee', () => {
  it('every copy costs a quarter more, up to double', () => {
    const g = game();
    const prices = Array.from({ length: 6 }, (_, i) => {
      const p = g.price('stapler');
      build(g, 'stapler', 2 + i, 3);
      return p;
    });
    expect(prices).toEqual([14, 18, 21, 25, 28, 28]);
  });

  it('selling gives back 60% of everything you put in', () => {
    const g = game();
    const id = build(g, 'stapler', 5, 3, 'a3');
    const before = g.coffee();
    expect(g.tower(id)!.spent).toBe(14 + 18 + 50);
    g.sell(id);
    expect(g.coffee() - before).toBe(49);
  });

  it('colleagues pay less after wave 5, never under 40%', () => {
    expect([1, 5, 6, 10, 20, 60].map((w) => Math.round(E.damping(w) * 100))).toEqual([100, 100, 96, 80, 40, 40]);
  });

  it('a better machine brews more, and pays at the start of every wave', () => {
    const g = game({ waves: Array(9).fill('intern:1@1') });
    const id = build(g, 'coffee', 1, 0, 'a3');
    const before = g.coffee();
    wait(g, 5.1);
    expect(g.coffee() - before).toBeCloseTo(4);
    g.callWave();
    expect(g.tower(id)!.brewed).toBeCloseTo(8);
  });

  it('a Vending Machine sells everybody one thing, unless their hands are full', () => {
    const g = game();
    const id = build(g, 'coffee', 8, 3, 'b3');
    const a = put(g, 'newhire', 7, 500);
    const b = put(g, 'archivist', 7, 500);
    const before = g.coffee();
    wait(g, 0.3);
    expect([a.stunT > 0, b.stunT > 0]).toEqual([true, false]);
    wait(g, 2);
    expect(g.tower(id)!.shots).toBe(1);
    expect(g.coffee() - before).toBeCloseTo(0.25);
  });

  it('nobody buys twice, however many machines there are', () => {
    const g = game();
    const all = [6, 8, 10].map((x) => g.tower(build(g, 'coffee', x, 3, 'b4'))!);
    put(g, 'newhire', 5, 5000);
    wait(g, 14);
    expect(all.map((t) => t.shots)).toEqual([1, 0, 0]);
  });

  it('three Coffee Machines each is enough', () => {
    const g = game({}, { players: 2, shared: false });
    for (const x of [6, 8, 10]) expect(g.place('coffee', x, 0, 0).ok).toBe(true);
    expect(g.canPlace('coffee', 12, 0, 0).why).toBe('You only get 3 of these.');
    expect(g.full('coffee', 0)).toBe(true);
    expect(g.canPlace('coffee', 12, 0, 1).ok).toBe(true);
    expect(g.full('stapler', 0)).toBe(false);
  });

  it('calling a wave early pays for the time you did not take', () => {
    const g = new Game(L1);
    g.start();
    const c = g.callWave();
    expect(c.cost).toBe(-4);
  });
});

describe('building', () => {
  it('keeps the walkway, the furniture and the desk free', () => {
    const g = new Game(L1);
    g.s.wallets[0] = 999;
    expect(g.canPlace('stapler', 5, 6).why).toMatch(/walkway/);
    expect(g.canPlace('stapler', 7, 5).why).toMatch(/already standing/);
    expect(g.canPlace('stapler', 19, 4).ok).toBe(false);
    expect(g.canPlace('stapler', 4, 7).ok).toBe(true);
    expect(g.canPlace('headphones', 4, 7).why).toMatch(/Not available/);
  });

  it('refuses a tower that would never reach anyone', () => {
    const g = game();
    expect(g.canPlace('stamp', 5, 0).why).toMatch(/Too far/);
    expect(g.canPlace('coffee', 5, 0).ok).toBe(true);
    expect(g.canPlace('phone', 5, 0).ok).toBe(true);
  });

  it('one special each', () => {
    const g = game();
    build(g, 'chair', 5, 3);
    expect(g.canPlace('chair', 7, 3).why).toMatch(/one of these/);
  });

  it('special floor takes only some towers', () => {
    const g = game({
      zones: [
        { kind: 'digital', x: 0, y: 0, w: 4, h: 4 },
        { kind: 'physical', x: 4, y: 0, w: 4, h: 4 },
        { kind: 'wet', x: 8, y: 0, w: 4, h: 4 },
        { kind: 'nobuild', x: 12, y: 0, w: 4, h: 4 },
        { kind: 'boxes', x: 16, y: 3, w: 1, h: 1 },
      ],
    });
    expect(g.canPlace('computer', 1, 3).ok).toBe(true);
    expect(g.canPlace('wetfloor', 1, 3).ok).toBe(false);
    expect(g.canPlace('computer', 5, 3).ok).toBe(false);
    expect(g.canPlace('wetfloor', 5, 3).ok).toBe(true);
    expect(g.canPlace('coffee', 5, 3).ok).toBe(true);
    expect(g.canPlace('wetfloor', 9, 3).ok).toBe(true);
    expect(g.canPlace('stapler', 9, 3).ok).toBe(false);
    expect(g.canPlace('stapler', 13, 3).ok).toBe(false);
    expect(g.canPlace('stapler', 16, 3).why).toMatch(/boxes/);
    expect(g.clearBoxes(16, 3).ok).toBe(true);
    expect(g.canPlace('stapler', 16, 3).ok).toBe(true);
  });

  it('some floors only let you build in bays or on desks', () => {
    const g = game({ onlyIn: 'bay', zones: [{ kind: 'bay', x: 5, y: 3, w: 1, h: 1 }] });
    expect(g.canPlace('stapler', 5, 3).ok).toBe(true);
    expect(g.canPlace('stapler', 6, 3).ok).toBe(false);
  });
});

describe('sight', () => {
  it('a pillar hides people, a low table does not', () => {
    for (const [p, sees] of [['pillar', false], ['low_table', true]] as const) {
      const g = game({ decor: [{ p, x: 10, y: 3, w: 1, h: 1 }] });
      build(g, 'computer', 10, 1);
      const f = put(g, 'newhire', 10, 500);
      f.stunT = 99;
      wait(g, 3);
      expect(f.hp < 500).toBe(sees);
    }
  });

  it('a mirror only works one way', () => {
    const g = game({ zones: [{ kind: 'mirror', x: 10, y: 0, w: 1, h: 3 }] });
    expect(g.board.sight(8.5, 1.5, 12.5, 1.5, false)).toBe(true);
    expect(g.board.sight(12.5, 1.5, 8.5, 1.5, false)).toBe(false);
  });

  it('nobody reaches into or out of a closed room, except towers that reach everywhere', () => {
    const g = game({ zones: [{ kind: 'closed', x: 10, y: 0, w: 14, h: 9 }] });
    build(g, 'stapler', 9, 3);
    const f = put(g, 'newhire', 10.6, 500);
    f.stunT = 99;
    wait(g, 3);
    expect(f.hp).toBe(500);
    build(g, 'phone', 8, 3);
    wait(g, 3);
    expect(f.hp).toBeLessThan(500);
  });
});

describe('towers', () => {
  it('a direct line puts what is left of the call through to the next person', () => {
    const calls = (model: string, hp: number[]): number[] => {
      const g = game();
      const id = build(g, 'phone', 8, 3, model);
      const all = hp.map((h, i) => put(g, 'newhire', 9 - i, h));
      wait(g, 0.1);
      expect(g.tower(id)!.shots).toBe(1);
      return all.map((f) => Math.round(f.hp));
    };
    expect(calls('b5', [100, 100, 60, 500])).toEqual([0, 0, 0, 460]);
    // Nobody else there, and somebody who can take it all by themselves.
    expect(calls('b4', [10])).toEqual([0]);
    expect(calls('b4', [200, 200])).toEqual([115, 200]);
    // The other line does not do this: it calls more people instead.
    expect(calls('a3', [10, 100])).toEqual([0, 100]);
  });

  const hurt = (k: string, model = '1', who = 'newhire', seconds = 6): number => {
    const g = game();
    const id = build(g, k, 8, 3, model);
    const { role } = TOWERS[k];
    if (role === 'mortar') g.aimAt(id, 8, 4);
    const f = put(g, who, role === 'trap' ? 5 : role === 'fan' ? 7 : 8.5, 50000);
    if (role !== 'trap') f.stunT = 99;
    wait(g, seconds);
    return 50000 - f.hp;
  };

  it('every fighting tower hurts somebody standing next to it', () => {
    for (const k of TOWER_ORDER) {
      if (['economy', 'copy', 'recall', 'lure'].includes(TOWERS[k].role)) continue;
      expect(hurt(k), k).toBeGreaterThan(2);
    }
  });

  it('every model has its own name, costs more than the one before, and does something else', () => {
    const names = new Set<string>();
    for (const k of TOWER_ORDER) {
      const def = TOWERS[k];
      for (const line of [1, 2] as Line[]) {
        for (let lv = 2; lv <= TOP; lv++) {
          const at = `${k} ${line} ${lv}`;
          expect(computeStats(def, lv, lv < FORK ? 0 : line), at).not.toEqual(computeStats(def, lv - 1, lv - 1 < FORK ? 0 : line));
          const list = models(def, lv, line);
          if (lv > FORK) expect(list.at(-1)!.cost, at).toBeGreaterThan(list.at(-2)!.cost);
          if (lv >= FORK) names.add(modelName(def, lv, line));
        }
      }
      names.add(modelName(def, 1, 0));
      names.add(modelName(def, 2, 0));
    }
    // "Direct Line" and the like: two that sound the same would be hard to talk about.
    expect(names.size).toBe(TOWER_ORDER.length * 8);
  });

  it('what a model says it does is what it does', () => {
    for (const k of TOWER_ORDER) {
      const def = TOWERS[k];
      for (const m of [def.better, ...def.lines[0].models, ...def.lines[1].models]) {
        for (const [, n] of m.desc.matchAll(/([\d.]+) damage/g)) expect([m.set.damage, m.set.dot, m.set.burst?.damage], `${m.name}: ${n}`).toContain(Number(n));
        for (const [, n] of m.desc.matchAll(/([\d.]+) a second/g)) expect(m.set.dot, `${m.name}: ${n}`).toBe(Number(n));
      }
    }
  });

  it('you choose a line at the third model, and stay with it', () => {
    const g = game();
    const id = build(g, 'stapler', 8, 3, '2');
    expect(g.upgrade(id).why).toMatch(/one of the two/);
    expect(g.upgrade(id, 2).ok).toBe(true);
    expect(g.upgrade(id, 1).ok).toBe(true);
    const t = g.tower(id)!;
    expect([t.lv, t.line, modelName(TOWERS.stapler, t.lv, t.line)]).toEqual([4, 2, 'Block Stapler']);
  });

  it('there is one of every top model', () => {
    const g = game();
    const a = build(g, 'stapler', 8, 3, 'a5');
    expect(g.upgrade(a).why).toMatch(/best one/);
    const b = build(g, 'stapler', 9, 3, 'a4');
    expect(g.upgrade(b).why).toMatch(/only one/);
    build(g, 'stapler', 10, 3, 'b5');
    g.sell(a);
    expect(g.upgrade(b).ok).toBe(true);
  });

  it('good neighbours: only next to each other, and the best one counts', () => {
    const g = game();
    const a = g.tower(build(g, 'stapler', 8, 3))!;
    const far = g.tower(build(g, 'stapler', 11, 3))!;
    build(g, 'coffee', 7, 3);
    expect(g.stats(a).interval).toBeCloseTo(0.45 * 0.9);
    build(g, 'coffee', 9, 3, 'a4');
    expect(g.stats(a).interval).toBeCloseTo(0.45 * 0.85);
    build(g, 'lamp', 8, 2);
    expect(g.stats(a).sees).toBe(true);
    expect(g.stats(a).range).toBeCloseTo(3.2 * 1.1);
    expect(g.stats(far).sees).toBe(false);
    const was = g.upgradePrice(a)!;
    build(g, 'copier', 9, 2, 'b3');
    expect(g.stats(a).damage).toBeCloseTo(1.4 * 1.2);
    expect(g.upgradePrice(a)).toBe(Math.round(was * 0.9));
    expect(g.neighbours(a)).toHaveLength(4);
  });

  it('Employee of the Month: every five waves whoever did the most works harder', () => {
    const g = game({ waves: Array(12).fill('intern:1@1') });
    const a = g.tower(build(g, 'stapler', 8, 3))!;
    const b = g.tower(build(g, 'stapler', 12, 3))!;
    a.dmg = 50;
    b.dmg = 20;
    g.s.wave = 5;
    g.callWave();
    expect([a.stars, b.stars]).toEqual([1, 0]);
    expect(g.stats(a).damage).toBeCloseTo(1.4 * 1.1);
    // What you did last month does not count any more.
    a.dmg += 5;
    b.dmg += 30;
    g.s.wave = 10;
    g.callWave();
    expect([a.stars, b.stars]).toEqual([1, 1]);
  });

  it('putting Coffee into one Stapler beats spreading it over copies', () => {
    const copies = (n: number): number => {
      let cost = 0;
      for (let i = 0; i < n; i++) cost += E.placePrice(TOWERS.stapler, i);
      return cost;
    };
    // 14 + 18 + 50 = 82 for the Electric one; four copies cost 78.
    expect(copies(4)).toBe(78);
    expect(hurt('stapler', 'a3')).toBeGreaterThan(hurt('stapler') * 4);
  });

  it('Headphones: everybody close by, box or plant or not', () => {
    const g = game();
    build(g, 'headphones', 8, 3);
    const f = ['newhire', 'archivist', 'ficus'].map((k) => put(g, k, 8, 500));
    for (const o of f) o.stunT = 99;
    wait(g, 0.1);
    expect(f.map((o) => o.hp < 500)).toEqual([true, true, true]);
    expect(f[1].shield).toBe(30);
  });

  it('a stamp comes down on people, through their box, and the big one sends the weak home', () => {
    const g = game();
    const id = build(g, 'stamp', 8, 3);
    const box = put(g, 'archivist', 8.5, 500);
    box.stunT = 99;
    wait(g, 0.1);
    expect(box.shield).toBe(21);
    order(g, id, 'a5');
    const weak = put(g, 'newhire', 8.5, 2000);
    weak.hp = 480;
    g.tower(id)!.cd = 0;
    wait(g, 0.1);
    expect(weak.gone).toBe(true);
    expect(box.gone).toBe(false);
  });

  it('a note: more damage from every tower, and the next one goes to somebody without', () => {
    const g = game();
    const id = build(g, 'notes', 8, 3);
    const f = [8, 8.4].map((x) => put(g, 'newhire', x, 500));
    for (const o of f) o.stunT = 99;
    wait(g, 1);
    expect(f.every((o) => o.vulT > 0)).toBe(true);
    expect(f[0].vul).toBe(0.25);
    g.sell(id);
    const before = f[0].hp;
    f[1].gone = true;
    build(g, 'stapler', 9, 3);
    wait(g, 0.1);
    expect(before - f[0].hp).toBeCloseTo(1.4 * 1.25);
  });

  it('a puddle dries up after so many people', () => {
    const h = game();
    build(h, 'wetfloor', 8, 3);
    wait(h, 5);
    expect(h.s.piles.length).toBeGreaterThan(1);
    for (let i = 0; i < 30; i++) put(h, 'intern', 4 + i * 0.1);
    wait(h, 4);
    expect(h.s.totals.kills.intern ?? 0).toBeGreaterThan(0);
  });

  it('a shredder eats a box three times as fast, and confetti gets everybody close', () => {
    const g = game();
    build(g, 'shredder', 8, 3);
    const f = put(g, 'archivist', 8.5, 500);
    f.stunT = 99;
    wait(g, 0.5);
    expect(30 - f.shield).toBeCloseTo((TOWERS.shredder.base.dot! * 3) / 2, 0);
    const h = game();
    build(h, 'shredder', 8, 3, 'a3');
    put(h, 'newhire', 8.6).stunT = 99;
    const o = put(h, 'newhire', 8.2, 500);
    o.stunT = 99;
    wait(h, 1.5);
    expect(h.s.foes.length).toBe(1);
    expect(500 - o.hp).toBeGreaterThan(13);
  });

  it('nobody walks past a water cooler until the bottle is empty', () => {
    const g = game();
    const id = build(g, 'cooler', 8, 3);
    const f = [6, 5.5].map((x) => put(g, 'newhire', x, 500));
    wait(g, 3);
    expect(f.map((o) => o.wait)).toEqual([id, id]);
    for (let i = 0; i < 60 && g.tower(id)!.pot > 0; i++) wait(g, 1);
    expect(g.tower(id)!.pot).toBe(0);
    expect(f.every((o) => o.wait === 0)).toBe(true);
    wait(g, TOWERS.cooler.base.fill! + 0.2);
    expect(g.tower(id)!.pot).toBe(TOWERS.cooler.base.water);
  });

  it('a calendar sends people back to the door, twice at most, and a boss a few tiles', () => {
    const g = game();
    const id = build(g, 'calendar', 8, 3);
    const f = put(g, 'newhire', 8, 500);
    wait(g, 0.5);
    expect(f.back).toBe(0);
    expect(f.dx).toBeLessThan(0);
    wait(g, 3);
    expect(f.back).toBe(-1);
    expect(f.d).toBeLessThan(3);
    f.sent = 2;
    f.d = 9.5;
    g.tower(id)!.cd = 0;
    wait(g, 0.2);
    expect(f.back).toBe(-1);
    const boss = put(g, 'headofcomms', 8);
    const d = boss.d;
    wait(g, 0.1);
    expect(d - boss.back).toBeCloseTo(TOWERS.calendar.base.back!, 0);
  });

  it('a mail is passed on, and the Mainframe replies to everyone at once', () => {
    const g = game();
    const id = build(g, 'computer', 8, 3);
    const f = [8, 8.6, 9.2, 9.8].map((x) => put(g, 'newhire', x, 500));
    for (const o of f) o.stunT = 99;
    wait(g, 0.1);
    expect(f.filter((o) => o.hp < 500)).toHaveLength(2);
    order(g, id, 'a5');
    for (const o of f) o.hp = 500;
    g.tower(id)!.cd = 0;
    wait(g, 0.1);
    expect(f.map((o) => 500 - o.hp)).toEqual([38, 38, 38, 38]);
  });

  it('the Telephone reaches everybody everywhere, except with their hands full or behind a plant', () => {
    const g = game({ decor: [{ p: 'pillar', x: 10, y: 3, w: 1, h: 1 }] });
    build(g, 'phone', 1, 0);
    const box = put(g, 'archivist', 20, 500);
    const plant = put(g, 'ficus', 19, 500);
    wait(g, 1);
    expect([box.hp, box.shield, plant.hp]).toEqual([500, 30, 500]);
    const f = put(g, 'newhire', 10, 500);
    wait(g, 3.2);
    expect(f.hp).toBeLessThan(500);
  });

  it('the Desk Fan slows whoever walks into the wind and clears smoke', () => {
    const g = game();
    const id = build(g, 'fan', 12, 3);
    // It sees for itself that people come from the left.
    expect(g.tower(id)!.dir).toBe(2);
    const into = put(g, 'newhire', 10, 500);
    wait(g, 0.5);
    expect(into.wind).toBeCloseTo(0.45);
    g.turn(id, 0);
    const behind = put(g, 'newhire', 13.5, 500);
    wait(g, 0.2);
    expect(behind.wind).toBeGreaterThan(1);
    expect(into.wind).toBe(1);
    g.s.clouds.push({ x: 14, y: 4, r: 1, reach: 0.5, life: 30 });
    wait(g, 8);
    expect(g.s.clouds).toHaveLength(0);
  });

  it('the Desk Lamp heats up on one person and starts again on the next', () => {
    const g = game();
    const id = build(g, 'lamp', 8, 3);
    const a = put(g, 'newhire', 8.5, 5000);
    a.stunT = 99;
    wait(g, 1);
    const first = 5000 - a.hp;
    wait(g, 5);
    const before = a.hp;
    wait(g, 1);
    expect((before - a.hp) / first).toBeGreaterThan(3);
    expect(g.tower(id)!.when[0]).toBeCloseTo(4, 1);
    a.d = a.x = 20;
    put(g, 'newhire', 8, 5000).stunT = 99;
    wait(g, 0.1);
    expect(g.tower(id)!.when[0]).toBeLessThan(0.2);
  });

  it('every tower with a target setting listens to it', () => {
    // In the order they came in: neither the first nor the last of the row is the one that is asked for.
    const row = [[8.6, 500], [9.4, 900], [7.4, 300], [8.1, 700]] as const;
    const want: Record<TargetMode, number> = { first: 1, last: 2, closest: 0, farthest: 2, strongest: 1, weakest: 2 };
    for (const k of TOWER_ORDER) {
      if (!['shoot', 'beam', 'slam', 'shred', 'recall'].includes(TOWERS[k].role)) continue;
      for (const mode of TARGET_MODES) {
        const g = game();
        const t = g.tower(build(g, k, 8, 3))!;
        g.aimMode(t.id, mode);
        const foes = row.map(([x, hp]) => put(g, 'newhire', x, hp));
        expect(targets(g, t, { ...g.stats(t), range: 9 }, 99)[0].id, `${k} on ${mode}`).toBe(foes[want[mode]].id);
      }
    }
  });

  it('the Desk Lamp on First moves on to whoever overtakes, and somebody still warm stays warm', () => {
    const g = game();
    const lamp = g.tower(build(g, 'lamp', 8, 3))!;
    const a = put(g, 'newhire', 8, 9000);
    const b = put(g, 'newhire', 7, 9000);
    a.stunT = b.stunT = 99;
    wait(g, 3);
    expect(lamp.who).toEqual([a.id]);
    const heat = lamp.when[0];
    b.d = a.d + 0.2;
    wait(g, 0.2);
    // Side by side it stays where it is, or it would flicker.
    expect(lamp.who).toEqual([a.id]);
    b.d = a.d + 1;
    wait(g, 0.2);
    expect(lamp.who).toEqual([b.id]);
    // Half of the heat goes along.
    expect(lamp.when[0] / heat).toBeGreaterThan(0.45);
    expect(lamp.when[0] / heat).toBeLessThan(0.75);
    b.d = a.d - 1;
    wait(g, 0.1);
    expect(lamp.who).toEqual([a.id]);
    expect(lamp.when[0]).toBeGreaterThan(heat * 0.7);
    // Out of the light for long enough, and it starts from cold.
    a.d = b.d = 20;
    wait(g, 9);
    expect(lamp.warm).toEqual([]);
  });

  it('the Desk Lamp turns at once when you choose somebody else', () => {
    const g = game();
    const lamp = g.tower(build(g, 'lamp', 8, 3))!;
    const [weak, strong] = [put(g, 'newhire', 8.3, 800), put(g, 'newhire', 8, 9000)];
    weak.stunT = strong.stunT = 99;
    wait(g, 0.2);
    expect(lamp.who).toEqual([weak.id]);
    g.aimMode(lamp.id, 'strongest');
    wait(g, 0.1);
    expect(lamp.who).toEqual([strong.id]);
  });

  it('the Copier does what its neighbour does, a bit weaker, and gets better when it does', () => {
    const g = game();
    expect(g.canPlace('copier', 8, 3).why).toMatch(/next to/);
    const a = build(g, 'stapler', 8, 3);
    const c = g.tower(build(g, 'copier', 9, 3))!;
    expect(g.role(c)).toBe('shoot');
    expect(g.stats(c).damage).toBeCloseTo(1.4 * 0.6);
    g.upgrade(a);
    expect(g.stats(c).damage).toBeCloseTo(2.6 * 0.6);
    const f = put(g, 'newhire', 9, 5000);
    f.stunT = 99;
    wait(g, 2);
    expect(c.dmg).toBeGreaterThan(3);
    g.sell(a);
    wait(g, 0.5);
    const was = c.dmg;
    wait(g, 2);
    expect(c.dmg).toBe(was);
  });

  it('the chair rolls out, knocks people back and comes home', () => {
    const g = game();
    const id = build(g, 'chair', 8, 3);
    expect(g.tower(id)!.dir).toBe(1);
    g.turn(id, 0);
    expect(g.tower(id)!.dir).toBe(0);
    g.turn(id, 1);
    const f = put(g, 'newhire', 8.3, 500);
    f.stunT = 99;
    wait(g, 0.6);
    expect(g.tower(id)!.rolling).not.toBe(0);
    wait(g, 4);
    expect(f.hp).toBeLessThan(500);
  });
});

describe('colleagues', () => {
  it('a box: staples bounce off, music goes past it, a stamp breaks it', () => {
    const g = game();
    build(g, 'stapler', 8, 3);
    const f = put(g, 'archivist', 9.1, 500);
    f.stunT = 99;
    wait(g, 5);
    expect([f.shield, f.hp]).toEqual([30, 500]);
    const m = build(g, 'headphones', 9, 3);
    wait(g, 2);
    expect(f.shield).toBe(30);
    expect(f.hp).toBeLessThan(500);
    g.sell(m);
    build(g, 'stamp', 9, 5);
    wait(g, 9);
    expect(f.shield).toBe(0);
  });

  it('hidden people are safe from aim, except next to a lamp', () => {
    const g = game();
    const id = build(g, 'stapler', 8, 3);
    const f = put(g, 'ficus', 8.5, 500);
    f.stunT = 99;
    wait(g, 3);
    expect(f.hp).toBe(500);
    expect(g.tower(id)!.idle).toBe('hidden');
    build(g, 'lamp', 9, 3);
    wait(g, 1);
    expect(g.tower(id)!.dmg).toBeGreaterThan(0);
  });

  it('a helmet is no help against e-mail, and the Old Hand has none', () => {
    const lost = (tower: string, who: string): number => {
      const g = game();
      build(g, tower, 8, 3);
      const f = put(g, who, 8.5, 500);
      f.stunT = 99;
      wait(g, 4);
      return 500 - f.hp;
    };
    expect(lost('stapler', 'safety') / lost('stapler', 'newhire')).toBeCloseTo(0.35);
    expect(lost('computer', 'safety') / lost('computer', 'newhire')).toBeCloseTo(1);
    expect(lost('computer', 'oldhand') / lost('computer', 'newhire')).toBeCloseTo(0.25);
    expect(lost('stapler', 'oldhand') / lost('stapler', 'newhire')).toBeCloseTo(1);
  });

  it('the IT Guy turns DIGITAL towers off, unless you wear headphones', () => {
    const quiet = (k: string, calm = false): string | null => {
      const g = game();
      const id = build(g, k, 8, 3);
      if (calm) build(g, 'headphones', 9, 3);
      const f = put(g, 'itguy', 8, 5000);
      g.step();
      f.stunT = 0;
      g.step();
      return g.tower(id)!.quiet;
    };
    expect(quiet('computer')).toBe('off');
    expect(quiet('stapler')).toBe(null);
    expect(quiet('computer', true)).toBe(null);
  });

  it('a Long Coat turns out to be two Interns', () => {
    const g = game();
    build(g, 'stamp', 7, 3, '2');
    put(g, 'longcoat', 7, 10);
    wait(g, 0.2);
    expect(g.s.foes.map((f) => f.k)).toEqual(['intern', 'intern']);
  });

  it('the Home Baker hands out HP, the Tour Guide hurries everyone', () => {
    const g = game();
    const f = put(g, 'newhire', 5);
    f.hp = 2;
    put(g, 'baker', 5.5);
    wait(g, 2.2);
    expect(f.hp).toBe(7);
    const h = game();
    const slow = put(h, 'newhire', 12);
    const fast = put(h, 'newhire', 5);
    put(h, 'guide', 5);
    wait(h, 1);
    expect(fast.haste).toBe(1.5);
    expect(slow.haste).toBe(1);
  });

  it('the Sleepyhead runs once awake, and a Courier rolls back in the wind', () => {
    const g = game();
    const f = put(g, 'sleepyhead', 5, 500);
    const o = put(g, 'sleepyhead', 5, 500);
    build(g, 'stapler', 5, 3);
    wait(g, 2);
    expect(f.x - o.x).toBeGreaterThan(3);
    const h = game();
    build(h, 'fan', 12, 3);
    const c = put(h, 'courier', 10, 500);
    wait(h, 1);
    expect(c.x).toBeLessThan(10);
  });

  it('whoever reaches your desk costs Focus', () => {
    const g = game();
    put(g, 'archivist', 21.5);
    wait(g, 3);
    expect(g.s.focus).toBe(93);
    expect(g.s.totals.leaks.archivist).toBe(1);
  });

  it('everyone has something that answers him in the shop when he turns up', () => {
    for (const k of COLLEAGUE_ORDER) for (const c of COLLEAGUES[k].counters) expect(TOWERS[c], `${k}: ${c}`).toBeDefined();
  });
});

describe('bosses', () => {
  const boss = (k: string, hp?: number, extra = {}): { g: Game; f: ReturnType<typeof put> } => {
    const g = game(extra);
    return { g, f: put(g, k, 8, hp) };
  };

  it('change at two thirds and one third', () => {
    const { g, f } = boss('headofcomms');
    build(g, 'stapler', 8, 3);
    f.hp = f.max * 0.665;
    wait(g, 3.5);
    expect(f.phase).toBe(2);
    expect(g.s.foes.filter((o) => o.k === 'intern').length).toBeGreaterThanOrEqual(5);
  });

  it('the Repair Guy stops the Coffee', () => {
    const { g } = boss('repairguy');
    build(g, 'coffee', 2, 0);
    const before = g.coffee();
    wait(g, 6);
    expect(g.coffee()).toBe(before);
  });

  it('the Facilities Manager lets two towers trade places', () => {
    const { g } = boss('facilities');
    const a = g.tower(build(g, 'stapler', 8, 3))!;
    const b = g.tower(build(g, 'fan', 12, 5))!;
    wait(g, 9.2);
    expect([a.tx, a.ty, b.tx, b.ty]).toEqual([12, 5, 8, 3]);
  });

  it('the Cleaner takes everything off the floor and empties the water cooler', () => {
    const { g } = boss('cleaner');
    build(g, 'wetfloor', 8, 3);
    const z = build(g, 'cooler', 9, 3);
    wait(g, 1);
    expect(g.s.piles.filter((p) => Math.abs(p.x - 9) < 0.5).length).toBe(0);
    expect(g.tower(z)!.mop).toBeGreaterThan(0);
    expect(g.tower(z)!.pot).toBe(0);
  });

  it('the Consultant covers for the rest, and they fall apart without him', () => {
    const { g, f } = boss('consultant');
    const n = put(g, 'newhire', 9, 100);
    wait(g, 0.1);
    expect(g.cover?.taken).toBe(0.7);
    f.hp = 0.1;
    g.aimMode(build(g, 'stapler', 8, 3), 'weakest');
    wait(g, 0.5);
    expect(f.gone).toBe(true);
    expect(n.hp).toBeLessThanOrEqual(50);
  });

  it('the HR Manager audits what you rely on, the Baby cries, the Smoker fogs, the Project Manager rushes', () => {
    const hr = boss('hrmanager');
    const a = build(hr.g, 'stapler', 8, 3);
    wait(hr.g, 9.5);
    expect(hr.g.tower(a)!.quiet).toBe('audit');

    const baby = boss('baby');
    const b = build(baby.g, 'stapler', 10, 3);
    baby.f.d = 11;
    baby.f.actT = 0.2;
    wait(baby.g, 0.4);
    expect(baby.g.tower(b)!.quiet).toBe('cry');

    const smoker = boss('smoker');
    const c = build(smoker.g, 'stapler', 8, 3);
    wait(smoker.g, 0.2);
    expect(smoker.g.stats(smoker.g.tower(c)!).range).toBeCloseTo(3.2 * 0.72);

    const pm = boss('projectmanager');
    wait(pm.g, 8);
    expect(pm.g.rush).toBeCloseTo(1.2, 1);
  });

  it('the Lift Attendant takes everybody close by a bit further, except who stands still', () => {
    const { g, f } = boss('attendant');
    const near = put(g, 'intern', 9);
    const held = put(g, 'intern', 9);
    const far = put(g, 'intern', 1);
    held.stunT = 2;
    f.actT = 0.1;
    const [a, b, c] = [near.d, held.d, far.d];
    wait(g, 0.7);
    expect(near.d - a).toBeGreaterThan(3.9);
    expect(held.d - b).toBe(0);
    expect(far.d - c).toBeLessThan(2);
  });

  it('the Postmaster puts a parcel on your best tower, and it works again when you open it', () => {
    const { g, f } = boss('postmaster');
    const good = build(g, 'stapler', 8, 3);
    build(g, 'stapler', 11, 3);
    g.upgrade(good, 0);
    f.actT = 0.1;
    wait(g, 0.3);
    const t = g.tower(good)!;
    expect(t.quiet).toBe('parcel');
    const before = g.coffee();
    expect(g.unwrap(good).ok).toBe(true);
    expect(g.coffee()).toBeGreaterThan(before);
    wait(g, 0.1);
    expect(t.quiet).toBe(null);
    expect(g.unwrap(good).ok).toBe(false);
    f.actT = 0.01;
    wait(g, 0.1);
    // Nobody looks: after a while it falls open by itself.
    f.actT = 99;
    expect(t.quiet).toBe('parcel');
    wait(g, 9);
    expect(t.quiet).toBe(null);
  });

  it('the Sysadmin copies the strongest person, once, and never a copy', () => {
    const { g, f } = boss('sysadmin');
    put(g, 'intern', 9);
    const big = put(g, 'newhire', 7);
    big.hp = 5;
    f.actT = 0.1;
    wait(g, 0.2);
    const two = g.s.foes.filter((o) => o.k === 'newhire');
    expect(two.length).toBe(2);
    expect(two[1].hp).toBe(5);
    f.actT = 0.01;
    wait(g, 0.1);
    expect(g.s.foes.filter((o) => o.k === 'newhire').length).toBe(2);
    expect(g.s.foes.filter((o) => o.k === 'intern').length).toBe(2);
    f.actT = 0.01;
    wait(g, 0.1);
    expect(g.s.foes.length).toBe(5);
  });

  it('the annual review brings back earlier bosses', () => {
    const { g, f } = boss('finalreview');
    build(g, 'stapler', 8, 3);
    f.shield = 0;
    f.hp = f.max * 0.331;
    wait(g, 0.2);
    expect(g.s.foes.some((o) => o.k === 'headofcomms')).toBe(true);
    expect(g.s.foes.some((o) => o.k === 'presenter')).toBe(true);
  });
});

describe('Ctrl+Alt+Del', () => {
  it('freezes the floor, closes the biggest problem, dents the boss and needs a restart', () => {
    const g = game();
    const small = put(g, 'newhire', 5);
    const big = put(g, 'archivist', 6);
    const boss = put(g, 'headofcomms', 7);
    expect(g.ctrlAltDel().ok).toBe(false);
    wait(g, E.CAD_FIRST + 0.1 - 25);
    g.s.tick = E.CAD_FIRST * E.TICK_RATE;
    expect(g.cadReady).toBe(true);
    expect(g.ctrlAltDel().ok).toBe(true);
    expect(big.gone).toBe(true);
    expect(small.stunT).toBeCloseTo(E.CAD_FREEZE);
    expect(boss.hp).toBeCloseTo(600 * 0.92);
    expect(g.ctrlAltDel().why).toMatch(/restarting/);
  });
});

describe('things that happen', () => {
  const at = (hazard: NonNullable<Parameters<typeof game>[0]>['hazard'], extra = {}, o = {}): Game => {
    const g = game({ hazard, ...extra }, o);
    wait(g, 1.1);
    return g;
  };

  it('the projector stops you building until it is straight', () => {
    const g = at({ kind: 'projector', first: 1, every: 60, time: 15, reward: 5, warn: 0 });
    expect(g.canPlace('stapler', 5, 3).why).toMatch(/projector/);
    const before = g.coffee();
    expect(apply(g, 0, { c: 'solve' }).ok).toBe(true);
    expect(g.coffee() - before).toBeGreaterThan(15);
    expect(g.canPlace('stapler', 5, 3).ok).toBe(true);
    expect(apply(g, 0, { c: 'solve' }).ok).toBe(false);
  });

  it('no internet: DIGITAL towers wait, PHYSICAL ones do not care', () => {
    const g = game({ hazard: { kind: 'nointernet', first: 1, every: 60, time: 15, reward: 5 } });
    const a = build(g, 'computer', 5, 3);
    const b = build(g, 'wetfloor', 6, 3);
    wait(g, 1.2);
    expect(g.tower(a)!.quiet).toBe('net');
    expect(g.tower(b)!.quiet).toBe(null);
  });

  it('the phone: hang up and get paid, or lose the desk for a while', () => {
    const zones = [{ kind: 'desk' as const, x: 5, y: 3, w: 1, h: 1 }];
    const hazard = { kind: 'phone' as const, first: 1, every: 60, time: 6, reward: 4, stuck: 20 };
    const g = at(hazard, { zones });
    expect(apply(g, 0, { c: 'phone', hang: true }).cost).toBeLessThan(-5);
    const h = at(hazard, { zones });
    const id = build(h, 'stapler', 5, 3);
    wait(h, 7);
    expect(h.tower(id)!.quiet).toBe('phone');
  });

  it('the fire alarm: nobody moves, then everybody does', () => {
    const g = game({ hazard: { kind: 'firealarm', first: 1, every: 60, freeze: 2, rush: 3, haste: 2 } });
    const f = put(g, 'newhire', 3);
    wait(g, 1.2);
    const d = f.d;
    wait(g, 1);
    expect(f.d).toBe(d);
    wait(g, 1.9);
    expect(f.d - d).toBeGreaterThan(3);
  });

  it('dark floors shorten your reach, a pizza lights a spot', () => {
    const g = game({ dark: true, zones: [{ kind: 'lit', x: 0, y: 0, w: 6, h: 9 }], hazard: { kind: 'pizza', first: 1, every: 60, time: 10, reward: 5, light: 20, r: 2.5 } });
    const a = build(g, 'stapler', 5, 3);
    const b = build(g, 'stapler', 9, 3);
    expect(g.stats(g.tower(a)!).range).toBeCloseTo(3.2);
    expect(g.stats(g.tower(b)!).range).toBeCloseTo(3.2 * 0.6);
    wait(g, 1.2);
    expect(g.s.hazard.on).toBe(true);
    g.s.hazard.tx = 9;
    g.s.hazard.ty = 3;
    expect(apply(g, 0, { c: 'pizza' }).ok).toBe(true);
    expect(g.stats(g.tower(b)!).range).toBeCloseTo(3.2);
  });

  it('the server room is cold until the cooling fails, the tribune sees further, bad wifi is slow', () => {
    const g = game({
      zones: [
        { kind: 'cold', x: 0, y: 0, w: 4, h: 4 },
        { kind: 'raised', x: 4, y: 0, w: 4, h: 4 },
        { kind: 'badwifi', x: 8, y: 0, w: 4, h: 4 },
      ],
      hazard: { kind: 'overheat', first: 1, every: 60, time: 10, clouds: 0, r: 2, reach: 0.6 },
    });
    const [a, b] = [2, 5].map((x) => build(g, 'stapler', x, 3));
    const c = build(g, 'computer', 9, 3);
    expect(g.stats(g.tower(a)!).interval).toBeCloseTo(0.9);
    expect(g.stats(g.tower(b)!).range).toBeCloseTo(3.2 * 1.25);
    expect(g.stats(g.tower(c)!).interval).toBeCloseTo(1.1 / 0.6);
    wait(g, 1.2);
    expect(g.stats(g.tower(a)!).interval).toBeCloseTo(0.45);
  });
});

describe('a team', () => {
  it('everybody has their own wallet and towers, and income is split', () => {
    const g = game({}, { players: 4 });
    g.s.wallets = [100, 100, 100, 100];
    const id = build(g, 'stapler', 5, 3, '1', 1);
    expect(g.s.wallets).toEqual([100, 86, 100, 100]);
    expect(g.upgrade(id, 0, 0).why).toMatch(/not your tower/);
    g.earn(8);
    expect(g.s.wallets).toEqual([102, 88, 102, 102]);
    expect(apply(g, 0, { c: 'gift', to: 3, n: 10 }).ok).toBe(true);
    expect(g.s.wallets).toEqual([92, 88, 102, 112]);
    expect(apply(g, 0, { c: 'gift', to: 0, n: 10 }).ok).toBe(false);
  });
});

describe('the same round twice', () => {
  const script = (g: Game): void => {
    g.s.wallets[0] = 400;
    build(g, 'stapler', 4, 7, 'a3');
    build(g, 'stapler', 10, 7);
    g.start();
  };

  it('plays out exactly the same, also after saving and loading halfway', () => {
    const a = new Game(L1, { seed: 7 });
    const b = new Game(L1, { seed: 7 });
    script(a);
    script(b);
    a.run(40);
    b.run(17);
    const c = Game.from(L1, JSON.parse(JSON.stringify(b.s)));
    c.run(23);
    expect(hashText(JSON.stringify(c.s))).toBe(hashText(JSON.stringify(a.s)));
  });
});

describe('the cat on your desk', () => {
  it('keeps one person busy, and then she sleeps', () => {
    const g = game();
    g.s.catAt = 0;
    const seen: string[] = [];
    for (const x of [21, 20]) put(g, 'archivist', x);
    while (g.s.foes.length) {
      g.step();
      seen.push(...g.drain().map((e) => e.t).filter((t) => t === 'cat' || t === 'leak'));
    }
    expect(seen).toEqual(['cat', 'leak']);
    expect(g.s.focus).toBe(g.s.focusMax - COLLEAGUES.archivist.focus);
    expect(g.s.totals.leaks.archivist).toBe(1);
    // The day in the lab is shorter than her nap.
    expect(g.s.catAt - g.s.tick).toBeGreaterThan((E.CAT_NAP - 10) * E.TICK_RATE);
    g.s.catAt = g.s.tick + 5;
    g.run(1);
    expect(g.drain().filter((e) => e.t === 'awake')).toHaveLength(1);
  });

  it('does nothing about a boss', () => {
    const g = game();
    g.s.catAt = 0;
    put(g, 'headofcomms', 21);
    wait(g, 8);
    expect(g.s.focus).toBeLessThan(g.s.focusMax);
    expect(g.s.catAt).toBe(0);
  });
});

describe('changing your mind', () => {
  it('gives everything back, for a tower and for a model', () => {
    const g = game();
    const id = g.place('stapler', 5, 3).id!;
    const full = g.coffee();
    g.upgrade(id);
    expect([g.tower(id)!.lv, g.coffee() < full]).toEqual([2, true]);
    expect(g.undo().ok).toBe(true);
    expect([g.tower(id)!.lv, g.coffee(), g.tower(id)!.spent]).toEqual([1, full, 14]);
    expect(g.undo().ok).toBe(false);
    g.place('computer', 7, 3);
    g.undo();
    expect([g.s.towers.length, g.coffee()]).toEqual([1, full]);
  });

  it('is too late after ten seconds, after a new wave, or once it sent somebody away', () => {
    const late = game();
    late.place('stapler', 5, 3);
    wait(late, E.UNDO_TIME + 0.2);
    expect(late.canUndo()).toBeNull();
    const wave = game();
    wave.place('coffee', 5, 3);
    wave.callWave();
    expect(wave.canUndo()).toBeNull();
    const used = game();
    used.place('stapler', 5, 3);
    put(used, 'intern', 4, 1);
    wait(used, 1.5);
    expect([used.s.foes.length, used.canUndo()]).toEqual([0, null]);
  });

  it('before the day starts you sell for what you paid', () => {
    const g = game();
    g.s.phase = 'plan';
    const before = g.coffee();
    const id = build(g, 'stapler', 5, 3, '2');
    g.sell(id);
    expect(g.coffee()).toBe(before);
  });

  it('nobody can take back what somebody else paid for', () => {
    const g = game({}, { players: 2 });
    g.place('stapler', 5, 3, 0);
    expect([g.undo(1).ok, g.undo(0).ok]).toEqual([false, true]);
  });
});

describe('cups people leave behind', () => {
  const messy = (): Game => {
    const g = game();
    for (let i = 0; i < 60 && !g.s.cups.length; i++) {
      const f = put(g, 'intern', 8);
      g.leaveCup(f, 0);
      f.gone = true;
      g.step();
    }
    return g;
  };

  it('whoever taps first gets the Coffee, and they get cold', () => {
    const g = messy();
    const [cup] = g.s.cups;
    const before = g.coffee();
    expect(g.sip(cup.id).ok).toBe(true);
    expect(g.coffee() - before).toBe(cup.n);
    expect(g.sip(cup.id).ok).toBe(false);
    const cold = messy();
    wait(cold, E.CUP_WARM + 0.5);
    expect(cold.s.cups).toHaveLength(0);
  });

  it('never two at once', () => {
    const g = messy();
    for (let i = 0; i < 40; i++) g.leaveCup(put(g, 'intern', 8), 0);
    expect(g.s.cups).toHaveLength(1);
  });
});

describe('a day with a twist', () => {
  it('changes the one thing it says', () => {
    const day = (twist: TwistId): Game => new Game(LEVELS[7], { twist });
    const plain = new Game(LEVELS[7], {});
    const people = (g: Game): number => g.waves.wave(4).reduce((n, w) => n + w.n, 0);
    expect(people(day('openday'))).toBe(people(plain) * 2);
    expect(day('bonus').coffee()).toBe(plain.coffee() + 140);
    expect(day('sale').price('stapler')).toBeLessThan(plain.price('stapler'));
    expect(new Set(day('powercut').shop.map((k) => TOWERS[k].damageClass))).toEqual(new Set(['physical', undefined]));
    // One boss is enough.
    expect(day('openday').waves.wave(plain.waves.total - 1).filter((w) => COLLEAGUES[w.who].boss).map((w) => w.n)).toEqual([1]);
  });

  it('leaves you a choice of towers on every floor it is meant for', () => {
    for (const l of Object.values(LEVELS))
      for (const twist of twistsFor(l)) {
        if (!TWISTS[twist].only) continue;
        const g = new Game(l, { twist });
        expect(g.shop.filter((k) => TOWERS[k].damageClass).length, `${l.name}: ${twist}`).toBeGreaterThan(1);
      }
  });
});

describe('what comes in from outside', () => {
  it('waves with a typo throw', () => {
    expect(parseWave('intern:5@0.80 + newhire:2@1.20')).toHaveLength(2);
    for (const bad of ['intern:5', 'intrn:5@1', 'intern:0@1', 'intern:5@2.00*1.8', '']) expect(() => parseWave(bad)).toThrow();
  });

  it('commands with junk are dropped', () => {
    expect(parseCommand({ c: 'place', k: 'coffee', tx: 1, ty: 2, extra: 1 })).toEqual({ c: 'place', k: 'coffee', tx: 1, ty: 2 });
    for (const bad of [null, 5, {}, { c: 'place', k: 'coffee', tx: 1.5, ty: 2 }, { c: 'upgrade', id: 1, line: 3 }, { c: 'gift', to: 1, n: -5 }, { c: 'mode', id: 1, mode: 'x' }]) expect(parseCommand(bad)).toBeNull();
  });
});
