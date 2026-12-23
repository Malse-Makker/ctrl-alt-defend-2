import { describe, expect, it } from 'vitest';
import { build, game, put, wait } from './lab';

describe('moving floors', () => {
  it('a belt carries you along, even when you stand still', () => {
    const g = game({ belts: [{ x: 5, y: 4, w: 10, h: 1, to: 0, v: 0.8 }] });
    const plain = game();
    const a = put(g, 'intern', 6);
    const b = put(plain, 'intern', 6);
    wait(g, 2);
    wait(plain, 2);
    expect(a.x - b.x).toBeCloseTo(1.6, 1);
    a.stunT = 1;
    const x = a.x;
    wait(g, 1);
    expect(a.x - x).toBeCloseTo(0.8, 1);
  });
  it('a belt against you slows you down and takes you back when you stop, but never wins', () => {
    const g = game({ belts: [{ x: 3, y: 4, w: 15, h: 1, to: 2, v: 5 }] });
    const f = put(g, 'intern', 10);
    wait(g, 1);
    expect(f.x).toBeGreaterThan(10);
    f.stunT = 0.5;
    const x = f.x;
    wait(g, 0.5);
    expect(f.x).toBeLessThan(x - 1);
  });
  it('belts turn round every so many waves, all of them at once', () => {
    const g = game({ belts: [{ x: 3, y: 4, w: 15, h: 1, to: 0, v: 0.8, flip: 4 }] });
    expect([1, 4, 5, 8, 9].map((n) => g.beltWay(n))).toEqual([1, 1, -1, -1, 1]);
    g.s.wave = 5;
    const f = put(g, 'intern', 10);
    f.stunT = 1;
    const { x } = f;
    wait(g, 1);
    expect(f.x - x).toBeCloseTo(-0.8, 1);
  });
  it('everybody takes a coffee and walks faster afterwards', () => {
    const g = game({ stops: [{ at: [[6, 4.5], [7, 4.5]], hold: 1, buzz: { time: 3, mult: 1.5 } }] });
    const f = put(g, 'intern', 5);
    const o = put(g, 'intern', 5);
    let cups = 0;
    for (let i = 0; i < 90; i++) {
      g.step();
      cups += g.drain().filter((e) => e.t === 'gate' && e.cup).length;
    }
    expect(cups).toBe(2);
    expect(Math.abs(f.x - o.x)).toBeLessThan(1.6);
    expect(f.buzz).toBeGreaterThan(0);
  });
});

describe('the lift', () => {
  const ride = { paths: [[[-1.5, 4.5], [8.5, 4.5, 2], [14.5, 4.5], [22.4, 4.5]]] } as const;
  it('when it is stuck people wait in front of it, and in it', () => {
    const g = game({ ...ride, crossings: [{ kind: 'door', at: [[8.5, 4.5]], first: 1, every: 100, time: 5 }] });
    const inside = put(g, 'intern', 8.6);
    const outside = put(g, 'intern', 5);
    wait(g, 5);
    expect(g.onFloor(inside)).toBe(false);
    expect(g.onFloor(outside)).toBe(true);
    expect(outside.x).toBeLessThan(8.5);
    wait(g, 6);
    expect(inside.x).toBeGreaterThan(14.4);
    expect(outside.x).toBeGreaterThan(14.4);
  });
  it('people disappear, cannot be hit, and come out further on', () => {
    const g = game(ride);
    build(g, 'stapler', 10, 3);
    const f = put(g, 'intern', 8.3, 500);
    let gone = 0;
    let far = 0;
    for (let i = 0; i < 30 * 4; i++) {
      const hp = f.hp;
      g.step();
      if (g.onFloor(f)) continue;
      gone++;
      expect(f.hp).toBe(hp);
      far = f.d;
    }
    expect(gone / 30).toBeCloseTo(2, 0);
    expect(far).toBeGreaterThan(10);
    expect(f.x).toBeGreaterThan(14.4);
  });
  it('leaves room to build between the two doors', () => {
    const g = game(ride);
    expect(g.canPlace('stapler', 7, 4).ok).toBe(false);
    expect(g.canPlace('coffee', 11, 4).ok).toBe(true);
  });
});

describe('the turning table', () => {
  it('takes its towers along, and four turns bring them home', () => {
    const g = game({ turn: { x: 4, y: 0, n: 4, every: 5 } });
    const id = build(g, 'fan', 4, 3);
    const other = build(g, 'stapler', 9, 3);
    const t = g.tower(id)!;
    const dir = t.dir;
    wait(g, 5.8);
    expect(t.x).toBeLessThan(4.4);
    expect(Math.hypot(t.x - 6, t.y - 2)).toBeCloseTo(Math.hypot(1.5, 1.5), 5);
    wait(g, 1);
    expect([t.tx, t.ty, t.x, t.y]).toEqual([4, 0, 4.5, 0.5]);
    expect(t.dir).toBe((dir + 1) % 4);
    expect(g.tower(other)!.tx).toBe(9);
    wait(g, 15);
    expect([t.tx, t.ty, t.dir]).toEqual([4, 3, dir]);
  });
  it('turns at every wave when the floor says so, and leaves the middle alone', () => {
    const g = game({ turn: { x: 4, y: 0, n: 4, still: 2, every: 'wave' } });
    const mid = build(g, 'stapler', 5, 2);
    const rim = build(g, 'stapler', 4, 3);
    g.s.wave = 1;
    g.callWave();
    expect(g.tower(mid)!.tx).toBe(5);
    expect(g.tower(rim)!.ty).toBe(0);
  });
});

describe('the belt that goes round', () => {
  it('carries towers from tile to tile without a jump, and back to where they began', () => {
    const g = game({ carousels: [{ x: 4, y: 0, w: 4, h: 3, every: 2 }] });
    const t = g.tower(build(g, 'stapler', 4, 0))!;
    const line = g.tower(build(g, 'tape', 5, 2))!;
    let { x, y } = t;
    for (let i = 0; i < 30 * 20; i++) {
      g.step();
      expect(Math.hypot(t.x - x, t.y - y)).toBeLessThan(0.03);
      expect(Math.hypot(t.x - t.tx - 0.5, t.y - t.ty - 0.5)).toBeLessThan(0.51);
      ({ x, y } = t);
      expect(Math.hypot(line.ax - line.x, line.ay - line.y)).toBeLessThan(g.stats(line).range + 0.6);
      if (i === 30 * 4) expect([t.tx, t.ty]).toEqual([6, 0]);
    }
    expect([t.tx, t.ty]).toEqual([4, 0]);
    expect(t.x).toBeCloseTo(4.5, 5);
  });
});

describe('things in the way', () => {
  it('people wait for a car', () => {
    const g = game({ crossings: [{ at: [[10, 4.5]], first: 0, every: 100, time: 6, kind: 'car' }] });
    const f = put(g, 'courier', 7);
    wait(g, 5);
    expect(f.x).toBeCloseTo(8.65, 1);
    wait(g, 3);
    expect(f.x).toBeGreaterThan(10);
  });
  it('the walls move every few waves', () => {
    const p = [[-1.5, 4.5], [22.4, 4.5]] as const;
    const q = [[-1.5, 7.5], [20, 7.5], [20, 4.5], [22.4, 4.5]] as const;
    const g = game({ paths: [p, q], shift: { every: 2, walls: [] } });
    expect([1, 2, 3, 4, 5].map((n) => g.route(n))).toEqual([0, 0, 1, 1, 0]);
  });
  it('a lamp goes on when somebody walks under it', () => {
    const g = game({ dark: true, zones: [{ kind: 'motion', x: 4, y: 2, w: 4, h: 5 }] });
    const t = g.tower(build(g, 'stapler', 5, 3))!;
    wait(g, 0.5);
    const dark = g.stats(t).range;
    const f = put(g, 'intern', 5);
    wait(g, 0.5);
    expect(g.stats(t).range).toBeGreaterThan(dark * 1.4);
    f.gone = true;
    wait(g, 4);
    expect(g.stats(t).range).toBeCloseTo(dark, 5);
  });
});
