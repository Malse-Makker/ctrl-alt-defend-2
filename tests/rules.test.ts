import { describe, expect, it } from 'vitest';
import { apply, parseCommand } from '../src/sim/commands';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../src/sim/data/colleagues';
import { TOWERS, TOWER_ORDER } from '../src/sim/data/towers';
import * as E from '../src/sim/economy';
import { Game } from '../src/sim/game';
import { hashText } from '../src/sim/math';
import { computeStats } from '../src/sim/stats';
import { parseWave } from '../src/sim/waves';
import { L1 } from '../src/sim/data/levels/l01';
import { build, game, put, wait } from './lab';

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
    const id = build(g, 'stapler', 5, 3, [2, 0, 0]);
    const before = g.coffee();
    expect(g.tower(id)!.spent).toBe(14 + 12 + 18);
    g.sell(id);
    expect(g.coffee() - before).toBe(26);
  });

  it('colleagues pay less after wave 5, never under 40%', () => {
    expect([1, 5, 6, 10, 20, 60].map((w) => Math.round(E.damping(w) * 100))).toEqual([100, 100, 96, 80, 40, 40]);
  });

  it('a pot grows every wave, stops at its cap, and pays out when claimed', () => {
    const g = game({ waves: Array(9).fill('intern:1@1') });
    const id = build(g, 'coffee', 1, 0, [0, 1, 0]);
    g.s.wave = 1;
    g.callWave();
    expect(g.tower(id)!.pot).toBeCloseTo(3.3);
    for (let i = 0; i < 5; i++) g.callWave();
    const before = g.coffee();
    const n = -g.claim(id).cost!;
    expect(n).toBeGreaterThan(20);
    expect(g.coffee() - before).toBe(n);
    expect(g.claim(id).ok).toBe(false);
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
    expect(g.canPlace('speaker', 4, 7).why).toMatch(/Not available/);
  });

  it('refuses a tower that would never reach anyone', () => {
    const g = game();
    expect(g.canPlace('number', 5, 0).why).toMatch(/Too far/);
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
        { kind: 'tacks', x: 8, y: 0, w: 4, h: 4 },
        { kind: 'nobuild', x: 12, y: 0, w: 4, h: 4 },
        { kind: 'boxes', x: 16, y: 3, w: 1, h: 1 },
      ],
    });
    expect(g.canPlace('computer', 1, 3).ok).toBe(true);
    expect(g.canPlace('tacks', 1, 3).ok).toBe(false);
    expect(g.canPlace('computer', 5, 3).ok).toBe(false);
    expect(g.canPlace('tacks', 5, 3).ok).toBe(true);
    expect(g.canPlace('coffee', 5, 3).ok).toBe(true);
    expect(g.canPlace('tacks', 9, 3).ok).toBe(true);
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
  const hurt = (k: string, tiers: [number, number, number] = [0, 0, 0], who = 'newhire', seconds = 6): number => {
    const g = game();
    const id = build(g, k, 8, 3, tiers);
    if (TOWERS[k].role === 'mortar') g.aimAt(id, 8, 4);
    const role = TOWERS[k].role;
    const f = put(g, who, role === 'trap' ? 2 : role === 'fan' || role === 'cord' ? 7 : 8.5, 5000);
    if (role !== 'trap' && role !== 'cord') f.stunT = 99;
    wait(g, seconds);
    return 5000 - f.hp;
  };

  it('every fighting tower hurts somebody standing next to it', () => {
    for (const k of TOWER_ORDER) {
      const r = TOWERS[k].role;
      if (r === 'economy' || r === 'copy' || r === 'pulse' || r === 'cake') continue;
      expect(hurt(k), k).toBeGreaterThan(3);
    }
  });

  it('every tier of every path changes something', () => {
    for (const k of TOWER_ORDER) {
      for (let p = 0; p < 3; p++) {
        for (let n = 1; n <= 4; n++) {
          const tiers = [0, 0, 0] as [number, number, number];
          tiers[p] = n;
          const before = [...tiers] as [number, number, number];
          before[p]--;
          expect(computeStats(TOWERS[k], tiers), `${k} ${p} ${n}`).not.toEqual(computeStats(TOWERS[k], before));
        }
      }
    }
  });

  it('putting Coffee into one Stapler beats spreading it over copies', () => {
    const copies = (n: number): number => {
      let cost = 0;
      for (let i = 0; i < n; i++) cost += E.placePrice(TOWERS.stapler, i);
      return cost;
    };
    // 14 + 7 + 12 + 12 + 18 = 63 for a 2-2-0; three copies cost 53, four 78.
    expect(copies(3)).toBe(53);
    expect(hurt('stapler', [2, 2, 0])).toBeGreaterThan(hurt('stapler') * 4);
  });

  it('the Loudspeaker makes people stop, and bosses get used to it', () => {
    const g = game();
    build(g, 'speaker', 8, 3);
    const a = put(g, 'newhire', 7, 500);
    const b = put(g, 'headofcomms', 7);
    wait(g, 0.2);
    expect(a.stunT).toBeGreaterThan(0.35);
    expect(b.stunT).toBeLessThan(0.25);
    expect(a.hp).toBe(500);
  });

  it('Thumbtacks run out', () => {
    const h = game();
    build(h, 'tacks', 8, 3);
    wait(h, 5);
    expect(h.s.piles.length).toBeGreaterThan(1);
    for (let i = 0; i < 30; i++) put(h, 'intern', 4 + i * 0.1);
    wait(h, 4);
    expect(h.s.totals.kills.intern ?? 0).toBeGreaterThan(0);
  });

  it('nobody walks past cake until it is gone', () => {
    const g = game();
    const id = build(g, 'cake', 8, 3, [0, 0, 2]);
    const a = put(g, 'newhire', 7, 500);
    const b = put(g, 'courier', 5, 500);
    wait(g, 1.5);
    const [c] = g.s.cakes;
    expect(a.wait).toBe(id);
    expect(b.wait).toBe(id);
    expect(Math.max(a.d, b.d)).toBeLessThanOrEqual(c.d + 0.1);
    expect(c.hp).toBeLessThan(c.max);
    wait(g, 5);
    expect(g.s.cakes).toHaveLength(0);
    expect(a.wait).toBe(0);
    expect(a.slowT).toBeGreaterThan(0);
  });

  it('a cake with fireworks goes off when it is finished', () => {
    const g = game();
    build(g, 'cake', 8, 3, [3, 0, 0]);
    const f = Array.from({ length: 12 }, () => put(g, 'newhire', 7, 500));
    wait(g, 5);
    expect(f[0].hp).toBeLessThan(440);
  });

  it('a drawer hits everyone in front of it, and a second one opens at the back', () => {
    const g = game();
    const id = build(g, 'cabinet', 8, 3);
    expect(g.tower(id)!.dir).toBe(1);
    const all = [7.8, 8.5, 9.2].map((x) => put(g, 'newhire', x, 500));
    for (const f of all) f.stunT = 99;
    wait(g, 0.1);
    expect(all.map((f) => f.hp)).toEqual([492, 492, 492]);
    g.turn(id, 3);
    wait(g, 4);
    expect(all[1].hp).toBe(492);
    for (let i = 0; i < 3; i++) g.upgrade(id, 1);
    wait(g, 4);
    expect(all[1].hp).toBeLessThan(492);
  });

  it('decaf: everybody who comes past takes one cup, unless their hands are full', () => {
    const g = game();
    const id = build(g, 'coffee', 8, 3, [0, 0, 3]);
    const a = put(g, 'newhire', 6.5, 500);
    const b = put(g, 'archivist', 6.5, 500);
    wait(g, 0.5);
    expect(a.stunT).toBeGreaterThan(0);
    expect(b.stunT).toBe(0);
    wait(g, 2);
    expect(a.stunT).toBe(0);
    expect(a.slow).toBe(0.5);
    expect(g.tower(id)!.shots).toBe(1);
  });

  it('a Mainframe helps the DIGITAL towers around it, and nobody else', () => {
    const g = game();
    build(g, 'computer', 8, 3, [0, 0, 4]);
    const a = build(g, 'speaker', 7, 3);
    const b = build(g, 'stapler', 9, 3);
    wait(g, 0.1);
    expect(g.tower(a)!.rate).toBe(0.66);
    expect(g.tower(b)!.rate).toBe(1);
  });

  it('a mail is passed on, and All Staff goes to everyone at once', () => {
    const g = game();
    const id = build(g, 'computer', 8, 3);
    const f = [8, 8.6, 9.2, 9.8].map((x) => put(g, 'newhire', x, 500));
    for (const o of f) o.stunT = 99;
    wait(g, 0.1);
    expect(f.filter((o) => o.hp < 500)).toHaveLength(2);
    for (let i = 0; i < 4; i++) g.upgrade(id, 1);
    for (const o of f) o.hp = 500;
    g.tower(id)!.cd = 0;
    wait(g, 0.1);
    expect(f.map((o) => 500 - o.hp)).toEqual([13, 13, 13, 13]);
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

  it('Take a Number: three wait, the rest walks on, everybody once', () => {
    const g = game();
    const id = build(g, 'number', 8, 3);
    const f = Array.from({ length: 5 }, (_, i) => put(g, 'newhire', 6.8 - i * 0.1, 500));
    wait(g, 0.9);
    expect(f.map((o) => o.wait === id)).toEqual([true, true, true, false, false]);
    expect(f[4].x).toBeGreaterThan(f[2].x);
    wait(g, 4);
    expect(f.slice(0, 3).map((o) => o.hp)).toEqual([495, 495, 495]);
    expect(f.every((o) => o.wait === 0)).toBe(true);
    const boss = put(g, 'headofcomms', 8);
    wait(g, 0.5);
    expect(boss.wait).toBe(0);
  });

  it('the tape catches whoever steps on it, and lets go again', () => {
    const g = game();
    const id = build(g, 'tape', 8, 3);
    const t = g.tower(id)!;
    expect(t.ay).toBeGreaterThan(4.5);
    expect(g.aimAt(id, 20, 4).why).toMatch(/not that long/);
    expect(g.aimAt(id, 8, 6).ok).toBe(true);
    const f = put(g, 'newhire', 7, 500);
    wait(g, 8);
    expect(f.hp).toBe(496);
    expect(f.x).toBeGreaterThan(10);
    // Even with the best glue and the freshest strip nobody is stuck there forever.
    const h = game();
    build(h, 'tape', 8, 3, [0, 2, 4]);
    const p = put(h, 'newhire', 7, 5000);
    wait(h, 20);
    expect(p.x).toBeGreaterThan(9.5);
  });

  it('Red Tape runs strips to your other dispensers', () => {
    const g = game();
    const a = build(g, 'tape', 6, 3);
    build(g, 'tape', 10, 5);
    expect(g.cords(g.tower(a)!)).toHaveLength(1);
    for (let i = 0; i < 4; i++) g.upgrade(a, 1);
    expect(g.cords(g.tower(a)!)).toHaveLength(2);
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

  it('the Copier does what its neighbour does, a bit weaker, and gets better when it does', () => {
    const g = game();
    expect(g.canPlace('copier', 8, 3).why).toMatch(/next to/);
    const a = build(g, 'stapler', 8, 3);
    const c = g.tower(build(g, 'copier', 9, 3))!;
    expect(g.role(c)).toBe('damage');
    expect(g.stats(c).damage).toBeCloseTo(1.4 * 0.6);
    g.upgrade(a, 0);
    expect(g.stats(c).damage).toBeCloseTo(2.4 * 0.6);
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

  it('fish stays in your clothes, and an egg goes off now and then', () => {
    const g = game();
    const id = build(g, 'microwave', 8, 3, [0, 3, 0]);
    const f = put(g, 'newhire', 8, 500);
    f.stunT = 0.5;
    wait(g, 0.4);
    expect(f.worm).toBe(2);
    g.sell(id);
    const hp = f.hp;
    wait(g, 2);
    expect(f.hp).toBeLessThan(hp - 1);
    const h = game();
    build(h, 'microwave', 8, 3, [0, 0, 1]);
    put(h, 'newhire', 8, 500).stunT = 99;
    let pops = 0;
    h.run(11, () => {
      pops += h.events.filter((e) => e.t === 'pop').length;
      h.events.length = 0;
    });
    expect(pops).toBe(2);
  });

  it('a jingle jumps to whoever they walk next to, and dies out', () => {
    const g = game();
    build(g, 'speaker', 8, 3, [0, 0, 3]);
    const a = put(g, 'newhire', 7, 500);
    wait(g, 0.2);
    const b = put(g, 'newhire', a.x - 0.4, 500);
    b.stunT = 1;
    wait(g, 1);
    expect(b.worm).toBe(1);
    g.s.towers = [];
    wait(g, 7);
    expect(a.worm + b.worm).toBe(0);
    expect(500 - b.hp).toBeGreaterThan(5);
  });

  it('the chair rolls out, knocks people back and comes home', () => {
    const g = game();
    const id = build(g, 'chair', 8, 3, [0, 0, 0]);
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
  it('a box: staples bounce off, a smell goes past it, a drawer breaks it', () => {
    const g = game();
    build(g, 'stapler', 8, 3);
    const f = put(g, 'archivist', 9.1, 500);
    f.stunT = 99;
    wait(g, 5);
    expect([f.shield, f.hp]).toEqual([30, 500]);
    const m = build(g, 'microwave', 9, 3);
    wait(g, 2);
    expect(f.shield).toBe(30);
    expect(f.hp).toBeLessThan(500);
    g.sell(m);
    build(g, 'cabinet', 8, 5);
    wait(g, 9);
    expect(f.shield).toBe(0);
  });

  it('hidden people are safe from aim until a microwave gives them away', () => {
    const g = game();
    const id = build(g, 'stapler', 8, 3);
    const f = put(g, 'ficus', 8.5, 500);
    f.stunT = 99;
    wait(g, 3);
    expect(f.hp).toBe(500);
    expect(g.tower(id)!.idle).toBe('hidden');
    build(g, 'microwave', 9, 3);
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

  it('the IT Guy turns DIGITAL towers off, unless there are batteries', () => {
    const quiet = (k: string, tiers: [number, number, number] | null = null): string | null => {
      const g = game();
      const id = build(g, k, 8, 3);
      if (tiers) build(g, 'speaker', 9, 3, tiers);
      const f = put(g, 'itguy', 8, 5000);
      g.step();
      f.stunT = 0;
      g.step();
      return g.tower(id)!.quiet;
    };
    expect(quiet('computer')).toBe('off');
    expect(quiet('stapler')).toBe(null);
    expect(quiet('computer', [0, 0, 2])).toBe(null);
  });

  it('a Long Coat turns out to be two Interns', () => {
    const g = game();
    build(g, 'cabinet', 7, 3, [1, 0, 0]);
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
    const b = g.tower(build(g, 'cabinet', 12, 5))!;
    expect(b.dir).toBe(3);
    wait(g, 9.2);
    expect([a.tx, a.ty, b.tx, b.ty]).toEqual([12, 5, 8, 3]);
    expect(b.dir).toBe(1);
  });

  it('the Cleaner takes everything off the floor and airs the microwave', () => {
    const { g } = boss('cleaner');
    build(g, 'tacks', 8, 3);
    const z = build(g, 'microwave', 9, 3);
    wait(g, 1);
    expect(g.s.piles.filter((p) => Math.abs(p.x - 9) < 0.5).length).toBe(0);
    expect(g.tower(z)!.mop).toBeGreaterThan(0);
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
    expect(smoker.g.stats(smoker.g.tower(c)!).range).toBeCloseTo(3.2 * 0.6);

    const pm = boss('projectmanager');
    wait(pm.g, 8);
    expect(pm.g.rush).toBeCloseTo(1.2, 1);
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
    const b = build(g, 'tacks', 6, 3);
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
    const id = build(g, 'stapler', 5, 3, [0, 0, 0], 1);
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
    build(g, 'stapler', 4, 7, [2, 0, 0]);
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

describe('what comes in from outside', () => {
  it('waves with a typo throw', () => {
    expect(parseWave('intern:5@0.80 + newhire:2@1.20')).toHaveLength(2);
    for (const bad of ['intern:5', 'intrn:5@1', 'intern:0@1', 'intern:5@2.00*1.8', '']) expect(() => parseWave(bad)).toThrow();
  });

  it('commands with junk are dropped', () => {
    expect(parseCommand({ c: 'place', k: 'coffee', tx: 1, ty: 2, extra: 1 })).toEqual({ c: 'place', k: 'coffee', tx: 1, ty: 2 });
    for (const bad of [null, 5, {}, { c: 'place', k: 'coffee', tx: 1.5, ty: 2 }, { c: 'upgrade', id: 1, path: 3 }, { c: 'gift', to: 1, n: -5 }, { c: 'mode', id: 1, mode: 'x' }]) expect(parseCommand(bad)).toBeNull();
  });
});
