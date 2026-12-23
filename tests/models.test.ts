import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Pack } from '../src/render/pack';

const load = (name: string): Pack => {
  const b = readFileSync(new URL(`../public/models/${name}.bin`, import.meta.url));
  return new Pack(b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer);
};

describe('model files', () => {
  it.each(['towers', 'towers.s', 'people', 'items', 'movers', 'l00', 'l01', 'l15'])('%s unpacks into triangles that exist', (name) => {
    const p = load(name);
    expect(p.meshes.size).toBeGreaterThan(0);
    for (const m of p.meshes.values()) {
      const ix = p.index(m);
      let top = 0;
      for (const i of ix) top = Math.max(top, i);
      expect(top, m.name).toBeLessThan(m.v);
      // Every direction a surface faces is about one long.
      const n = new Int8Array(p.bytes(m).slice().buffer);
      for (let k = 0; k < m.v; k += 97) expect(Math.hypot(n[k * m.stride + 8], n[k * m.stride + 9], n[k * m.stride + 10]), m.name).toBeGreaterThan(100);
    }
  });

  it('has every tower and every moving part in the light pack for phones as well', () => {
    const [full, small] = [load('towers'), load('towers.s')];
    expect([...small.meshes.keys()].sort()).toEqual([...full.meshes.keys()].sort());
    for (const [name, m] of full.meshes) {
      const s = small.meshes.get(name)!;
      expect(s.parts.map((p) => [p.name, p.anim, p.show]), name).toEqual(m.parts.map((p) => [p.name, p.anim, p.show]));
      expect(s.lo[1] + s.span[1], name).toBeCloseTo(m.lo[1] + m.span[1], 1);
    }
  });
});
