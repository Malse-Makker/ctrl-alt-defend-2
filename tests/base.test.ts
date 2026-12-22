import { readFileSync, existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { makeTrack, trackAt } from '../src/sim/path';
import { LEVELS, READY } from '../src/sim/data/levels';
import { TOWERS, TOWER_ORDER, pathBlock, type Tiers } from '../src/sim/data/towers';
import { shown } from '../src/render/puppets';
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
  it('follow the 4-2-0 rule', () => {
    expect(pathBlock([4, 2, 0], 2)).not.toBeNull();
    expect(pathBlock([2, 2, 0], 0)).toBeNull();
    expect(pathBlock([3, 2, 0], 1)).not.toBeNull();
  });
  it('are all on a key', () => {
    expect([...TOWER_ORDER].sort()).toEqual(Object.keys(TOWERS).sort());
  });
  it('look different after every upgrade', () => {
    const p = pack('towers');
    for (const [name, m] of p.meshes) {
      if (name.endsWith('.glass')) continue;
      const seen = new Map<string, string>();
      for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) for (let c = 0; c <= 4; c++) {
        const t: Tiers = [a, b, c];
        if (t.filter((x) => x > 0).length > 2 || t.filter((x) => x > 2).length > 1) continue;
        const k = m.parts.filter((q) => shown(q.show, t)).map((q) => q.name + q.show).join('|') + (Math.max(...t) >= 3 ? `#${t.indexOf(Math.max(...t))}${Math.max(...t)}` : '');
        expect(seen.get(k), `${name} ${t} looks like ${seen.get(k)}`).toBeUndefined();
        seen.set(k, String(t));
      }
      expect(seen.size).toBe(49);
    }
  });
});
