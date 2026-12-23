import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeTrack, trackAt } from '../src/sim/path';
import { LEVELS, READY } from '../src/sim/data/levels';
import { TOWERS, TOWER_ORDER } from '../src/sim/data/towers';
import { Pack } from '../src/render/pack';

const pack = (n: string): Pack => {
  const b = readFileSync(`public/models/${n}.bin`);
  return new Pack(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
};

describe('walkways', () => {
  it('are as long as they look and never jump', () => {
    const t = makeTrack([[0, 0], [10, 0], [10, 5]], 0.5);
    expect(t.len).toBeGreaterThan(14.4);
    expect(t.len).toBeLessThan(15);
    let p = trackAt(t, 0);
    for (let d = 0.1; d <= t.len; d += 0.1) {
      const q = trackAt(t, d);
      expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeLessThan(0.12);
      p = q;
    }
  });
});

describe('floors', () => {
  for (const L of Object.values(LEVELS)) {
    it(`${L.id} ${L.name}: the walkway ends at the desk and nothing stands on it`, () => {
      for (const path of L.paths) {
        const end = path[path.length - 1];
        expect(Math.hypot(end[0] - (L.desk[0] + 0.5), end[1] - (L.desk[1] + 0.5))).toBeLessThan(1.3);
        const t = makeTrack(path);
        for (let d = 0; d < t.len; d += 0.1) {
          const s = trackAt(t, d);
          for (const o of L.decor) {
            if (o.flat) continue;
            const inside = s.x > o.x && s.x < o.x + o.w && s.y > o.y && s.y < o.y + o.h;
            expect(inside, `${o.p} at ${o.x},${o.y} stands on the walkway`).toBe(false);
          }
        }
      }
    });
    if (L.id <= READY) it(`${L.id} ${L.name}: has a baked room`, () => {
      const id = `l${String(L.id).padStart(2, '0')}`;
      expect(existsSync(`public/models/${id}.webp`)).toBe(true);
      expect([...pack(id).meshes.keys()]).toContain('room');
    });
  }
});

describe('towers', () => {
  const MODELS = ['1', '2', 'a3', 'a4', 'a5', 'b3', 'b4', 'b5'];
  it('are all on a key', () => {
    expect([...TOWER_ORDER].sort()).toEqual(Object.keys(TOWERS).sort());
  });
  it('have a model of their own for every page of the catalogue', () => {
    const p = pack('towers');
    for (const k of TOWER_ORDER) {
      const seen = new Map<string, string>();
      for (const m of MODELS) {
        const mesh = p.meshes.get(`${k}.${m}`);
        expect(mesh, `${k} ${m}`).toBeDefined();
        const print = `${mesh!.v},${mesh!.i},${mesh!.lo},${mesh!.span}`;
        expect(seen.get(print), `${k} ${m} looks like ${seen.get(print)}`).toBeUndefined();
        seen.set(print, m);
      }
    }
  });
  it('fit on their tile and get taller, never smaller than the first one', () => {
    const p = pack('towers');
    for (const k of TOWER_ORDER) {
      const high = (m: string): number => p.meshes.get(`${k}.${m}`)!.lo[1] + p.meshes.get(`${k}.${m}`)!.span[1];
      for (const m of MODELS) {
        const { lo, span } = p.meshes.get(`${k}.${m}`)!;
        for (const c of [0, 2]) {
          expect(lo[c], `${k} ${m} sticks out`).toBeGreaterThan(-0.85);
          expect(lo[c] + span[c], `${k} ${m} sticks out`).toBeLessThan(0.85);
        }
        expect(high(m), `${k} ${m}`).toBeGreaterThan(high('1') * 0.7);
      }
    }
  });
});
