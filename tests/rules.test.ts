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
      const p = g.price('autoreply');
      build(g, 'autoreply', 2 + i, 3);
      return p;
    });
    expect(prices).toEqual([14, 18, 21, 25, 28, 28]);
  });

  it('selling gives back 60% of everything you put in', () => {
    const g = game();
    const id = build(g, 'autoreply', 5, 3, [2, 0, 0]);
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
    expect(g.canPlace('autoreply', 5, 6).why).toMatch(/walkway/);
    expect(g.canPlace('autoreply', 7, 5).why).toMatch(/already standing/);
    expect(g.canPlace('autoreply', 19, 4).ok).toBe(false);
    expect(g.canPlace('autoreply', 4, 7).ok).toBe(true);
    expect(g.canPlace('headphones', 4, 7).why).toMatch(/Not available/);
  });

  it('refuses a tower that would never reach anyone', () => {
    const g = game();
    expect(g.canPlace('number', 5, 0).why).toMatch(/Too far/);
    expect(g.canPlace('coffee', 5, 0).ok).toBe(true);
    expect(g.canPlace('artillery', 5, 0).ok).toBe(true);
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
    expect(g.canPlace('autoreply', 1, 3).ok).toBe(true);
    expect(g.canPlace('thumbtacks', 1, 3).ok).toBe(false);
    expect(g.canPlace('autoreply', 5, 3).ok).toBe(false);
    expect(g.canPlace('thumbtacks', 5, 3).ok).toBe(true);
    expect(g.canPlace('coffee', 5, 3).ok).toBe(true);
    expect(g.canPlace('thumbtacks', 9, 3).ok).toBe(true);
    expect(g.canPlace('autoreply', 9, 3).ok).toBe(false);
    expect(g.canPlace('autoreply', 13, 3).ok).toBe(false);
    expect(g.canPlace('autoreply', 16, 3).why).toMatch(/boxes/);
    expect(g.clearBoxes(16, 3).ok).toBe(true);
    expect(g.canPlace('autoreply', 16, 3).ok).toBe(true);
  });

  it('some floors only let you build in bays or on desks', () => {
    const g = game({ onlyIn: 'bay', zones: [{ kind: 'bay', x: 5, y: 3, w: 1, h: 1 }] });
    expect(g.canPlace('autoreply', 5, 3).ok).toBe(true);
    expect(g.canPlace('autoreply', 6, 3).ok).toBe(false);
  });
});

describe('sight', () => {
  it('a pillar hides people, a low table does not', () => {
    for (const [p, sees] of [['pillar', false], ['low_table', true]] as const) {
      const g = game({ decor: [{ p, x: 10, y: 3, w: 1, h: 1 }] });
      build(g, 'artillery', 10, 1);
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
    build(g, 'autoreply', 9, 3);
    const f = put(g, 'newhire', 10.6, 500);
    f.stunT = 99;
    wait(g, 3);
    expect(f.hp).toBe(500);
    build(g, 'artillery', 8, 3);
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
      if (r === 'economy' || r === 'copy' || r === 'pulse') continue;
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

  it('putting Coffee into one Auto-Reply beats spreading it over copies', () => {
    const copies = (n: number): number => {
      let cost = 0;
      for (let i = 0; i < n; i++) cost += E.placePrice(TOWERS.autoreply, i);
      return cost;
    };
    // 14 + 8 + 14 + 12 + 18 = 66 for a 2-2-0; three copies cost 53, four 78.
    expect(copies(3)).toBe(53);
    expect(hurt('autoreply', [2, 2, 0])).toBeGreaterThan(hurt('autoreply') * 4);
  });

  it('Headphones stop people and wear off on bosses', () => {
    const g = game();
    build(g, 'headphones', 8, 3);
    const a = put(g, 'newhire', 7, 500);
    const b = put(g, 'headofcomms', 7);
    wait(g, 0.2);
    expect(a.stunT).toBeGreaterThan(0.35);
    expect(b.stunT).toBeLessThan(0.25);
    expect(a.hp).toBe(500);
  });

  it('Thumbtacks run out, a keyboard blocks the way', () => {
    const h = game();
    build(h, 'thumbtacks', 8, 3);
    wait(h, 5);
    const tacks = h.s.piles.length;
    expect(tacks).toBeGreaterThan(1);
    for (let i = 0; i < 30; i++) put(h, 'intern', 4 + i * 0.1);
    wait(h, 4);
    expect(h.s.totals.kills.intern ?? 0).toBeGreaterThan(0);

    const k = game();
    build(k, 'keyboardsmash', 8, 3);
    const m = put(k, 'newhire', 7, 500);
    wait(k, 3);
    expect(k.s.bars.length).toBe(1);
    expect(m.d).toBeLessThan(k.s.bars[0].d);
  });

  it('a round of coffee speeds up the neighbours', () => {
    const g = game();
    const a = build(g, 'autoreply', 8, 3);
    build(g, 'coffee', 7, 3, [0, 0, 3]);
    wait(g, 0.1);
    expect(g.tower(a)!.rate).toBe(0.8);
    expect(g.stats(g.tower(a)!).damage).toBeCloseTo(1.4 * 1.2);
  });

  it('the typewriter speeds up, dings at the end of the line, and the carriage hits everyone close by', () => {
    const g = game();
    const id = build(g, 'typewriter', 8, 3);
    const a = put(g, 'newhire', 8.5, 5000);
    const b = put(g, 'newhire', 7.5, 5000);
    a.stunT = b.stunT = 99;
    const at: number[] = [];
    let dings = 0;
    g.run(6, () => {
      for (const e of g.events) {
        if (e.t === 'bell') dings++;
        if (e.t === 'shot' && e.how === 'shot' && !dings) at.push(g.s.tick);
      }
      g.events.length = 0;
    });
    expect(at).toHaveLength(12);
    expect(at[11] - at[10]).toBeLessThan((at[1] - at[0]) / 2);
    expect(dings).toBeGreaterThan(0);
    expect(Math.min(5000 - a.hp, 5000 - b.hp)).toBeGreaterThanOrEqual(7);
    expect(g.tower(id)!.count).toBeLessThan(12);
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

  it('the Landline trips whoever crosses the cord, and lets go again', () => {
    const g = game();
    const id = build(g, 'landline', 8, 3);
    const t = g.tower(id)!;
    expect(t.ay).toBeGreaterThan(4.5);
    expect(g.aimAt(id, 20, 4).why).toMatch(/not that long/);
    expect(g.aimAt(id, 8, 6).ok).toBe(true);
    const f = put(g, 'newhire', 7, 500);
    wait(g, 8);
    expect(f.hp).toBe(496);
    expect(f.x).toBeGreaterThan(10);
    // Even with the longest fall and the quickest cord nobody is stuck there forever.
    const h = game();
    build(h, 'landline', 8, 3, [0, 2, 4]);
    const p = put(h, 'newhire', 7, 5000);
    wait(h, 20);
    expect(p.x).toBeGreaterThan(9.5);
  });

  it('a Switchboard runs cords to your other phones', () => {
    const g = game();
    const a = build(g, 'landline', 6, 3);
    build(g, 'landline', 10, 5);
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

  it('the Overhead Projector heats up on one person and starts again on the next', () => {
    const g = game();
    const id = build(g, 'projector', 8, 3);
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
    const a = build(g, 'autoreply', 8, 3);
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

  it('Internal Mail sends people back, and a boss only a little', () => {
    const g = game();
    build(g, 'tube', 14, 3);
    const f = put(g, 'newhire', 13, 500);
    wait(g, 0.2);
    expect(f.x).toBeLessThan(4);
    expect(f.hp).toBe(492);
    const h = game();
    build(h, 'tube', 14, 3);
    const b = put(h, 'headofcomms', 13);
    wait(h, 0.2);
    expect(b.x).toBeGreaterThan(10);
  });

  it('the bin of the Shredder bursts when it is full', () => {
    const g = game();
    const id = build(g, 'shredder', 8, 3);
    for (let i = 0; i < 10; i++) put(g, 'intern', 8, 0.05);
    const f = put(g, 'newhire', 8.4, 500);
    let burst = 0;
    g.run(1.5, () => {
      burst += g.events.filter((e) => e.t === 'burst').length;
      g.events.length = 0;
    });
    expect(burst).toBe(1);
    expect(f.hp).toBeLessThan(488);
    expect(g.tower(id)!.count).toBe(0);
  });

  it('a song jumps to whoever they walk next to, and dies out', () => {
    const g = game();
    build(g, 'headphones', 8, 3, [0, 0, 3]);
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
  it('a box only opens to towers that break boxes', () => {
    const g = game();
    build(g, 'autoreply', 8, 3);
    const f = put(g, 'oldguard', 8.5);
    f.stunT = 99;
    wait(g, 5);
    expect(f.shield).toBe(30);
    build(g, 'artillery', 9, 3);
    wait(g, 9);
    expect(f.shield).toBe(0);
    expect(f.hp).toBeLessThan(46);
  });

  it('hidden people are safe from aim until a Shredder shows them', () => {
    const g = game();
    const id = build(g, 'autoreply', 8, 3);
    const f = put(g, 'impersonator', 8.5, 500);
    f.stunT = 99;
    wait(g, 3);
    expect(f.hp).toBe(500);
    expect(g.tower(id)!.idle).toBe('hidden');
    build(g, 'shredder', 9, 3);
    wait(g, 1);
    expect(g.tower(id)!.dmg).toBeGreaterThan(0);
  });

  it('the Chatterbox silences towers, unless Noise Cancelling is around', () => {
    const quiet = (tiers: [number, number, number] | null): string | null => {
      const g = game();
      const id = build(g, 'autoreply', 8, 3);
      if (tiers) build(g, 'headphones', 9, 3, tiers);
      put(g, 'chatterbox', 8, 5000);
      g.step();
      g.step();
      return g.tower(id)!.quiet;
    };
    expect(quiet(null)).toBe('chat');
    const proof = TOWERS.headphones.paths.findIndex((p) => p.tiers.slice(0, 2).some((t) => t.effect.silenceProof));
    const tiers = [0, 0, 0] as [number, number, number];
    tiers[proof] = 2;
    expect(quiet(tiers)).toBe(null);
  });

  it('a Requester leaves two Chasers behind', () => {
    const g = game();
    build(g, 'artillery', 8, 3);
    put(g, 'requester', 6, 10);
    wait(g, 0.5);
    expect(g.s.foes.map((f) => f.k)).toEqual(['chaser', 'chaser']);
  });

  it('The Birthday hands out HP', () => {
    const g = game();
    const f = put(g, 'newhire', 5);
    f.hp = 2;
    put(g, 'birthday', 5.5);
    wait(g, 2.2);
    expect(f.hp).toBe(7);
  });

  it('whoever reaches your desk costs Focus', () => {
    const g = game();
    put(g, 'oldguard', 21.5);
    wait(g, 3);
    expect(g.s.focus).toBe(92);
    expect(g.s.totals.leaks.oldguard).toBe(1);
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
    build(g, 'artillery', 8, 3);
    f.hp = f.max * 0.67;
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

  it('the Cleaner sweeps tacks and mops the Shredder', () => {
    const { g } = boss('cleaner');
    build(g, 'thumbtacks', 8, 3);
    const z = build(g, 'shredder', 9, 3);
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
    g.aimMode(build(g, 'artillery', 8, 3), 'weakest');
    wait(g, 0.5);
    expect(f.gone).toBe(true);
    expect(n.hp).toBeLessThanOrEqual(50);
  });

  it('the HR Manager audits what you rely on, the Baby cries, the Smoker fogs, the Project Manager rushes', () => {
    const hr = boss('hrmanager');
    const a = build(hr.g, 'autoreply', 8, 3);
    wait(hr.g, 9.5);
    expect(hr.g.tower(a)!.quiet).toBe('audit');

    const baby = boss('baby');
    const b = build(baby.g, 'autoreply', 10, 3);
    baby.f.d = 11;
    baby.f.actT = 0.2;
    wait(baby.g, 0.4);
    expect(baby.g.tower(b)!.quiet).toBe('cry');

    const smoker = boss('smoker');
    const c = build(smoker.g, 'autoreply', 8, 3);
    wait(smoker.g, 0.2);
    expect(smoker.g.stats(smoker.g.tower(c)!).range).toBeCloseTo(3.375 * 0.6);

    const pm = boss('projectmanager');
    wait(pm.g, 8);
    expect(pm.g.rush).toBeCloseTo(1.2, 1);
  });

  it('the annual review brings back earlier bosses', () => {
    const { g, f } = boss('finalreview');
    build(g, 'artillery', 8, 3);
    f.shield = 0;
    f.hp = f.max * 0.34;
    wait(g, 0.2);
    expect(g.s.foes.some((o) => o.k === 'headofcomms')).toBe(true);
    expect(g.s.foes.some((o) => o.k === 'presenter')).toBe(true);
  });
});

describe('Ctrl+Alt+Del', () => {
  it('freezes the floor, closes the biggest problem, dents the boss and needs a restart', () => {
    const g = game();
    const small = put(g, 'newhire', 5);
    const big = put(g, 'oldguard', 6);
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
    expect(g.canPlace('autoreply', 5, 3).why).toMatch(/projector/);
    const before = g.coffee();
    expect(apply(g, 0, { c: 'solve' }).ok).toBe(true);
    expect(g.coffee() - before).toBeGreaterThan(15);
    expect(g.canPlace('autoreply', 5, 3).ok).toBe(true);
    expect(apply(g, 0, { c: 'solve' }).ok).toBe(false);
  });

  it('no internet: DIGITAL towers wait, PHYSICAL ones do not care', () => {
    const g = game({ hazard: { kind: 'nointernet', first: 1, every: 60, time: 15, reward: 5 } });
    const a = build(g, 'autoreply', 5, 3);
    const b = build(g, 'thumbtacks', 6, 3);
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
    const id = build(h, 'autoreply', 5, 3);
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
    const a = build(g, 'autoreply', 5, 3);
    const b = build(g, 'autoreply', 9, 3);
    expect(g.stats(g.tower(a)!).range).toBeCloseTo(3.375);
    expect(g.stats(g.tower(b)!).range).toBeCloseTo(3.375 * 0.6);
    wait(g, 1.2);
    expect(g.s.hazard.on).toBe(true);
    g.s.hazard.tx = 9;
    g.s.hazard.ty = 3;
    expect(apply(g, 0, { c: 'pizza' }).ok).toBe(true);
    expect(g.stats(g.tower(b)!).range).toBeCloseTo(3.375);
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
    const [a, b, c] = [2, 5, 9].map((x) => build(g, 'autoreply', x, 3));
    expect(g.stats(g.tower(a)!).interval).toBeCloseTo(0.9);
    expect(g.stats(g.tower(b)!).range).toBeCloseTo(3.375 * 1.25);
    expect(g.stats(g.tower(c)!).interval).toBeCloseTo(0.75);
    wait(g, 1.2);
    expect(g.stats(g.tower(a)!).interval).toBeCloseTo(0.45);
  });
});

describe('a team', () => {
  it('everybody has their own wallet and towers, and income is split', () => {
    const g = game({}, { players: 4 });
    g.s.wallets = [100, 100, 100, 100];
    const id = build(g, 'autoreply', 5, 3, [0, 0, 0], 1);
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
    build(g, 'autoreply', 4, 7, [2, 0, 0]);
    build(g, 'autoreply', 10, 7);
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
