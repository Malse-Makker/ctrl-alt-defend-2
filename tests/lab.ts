// A bare corridor to try one rule at a time: everybody walks from left to right along y = 4.5.
import type { LevelDef } from '../src/sim/data/level-types';
import { Game, type Options } from '../src/sim/game';
import type { Foe } from '../src/sim/state';
import { spawnFoe } from '../src/sim/systems/foes';
import { TOWER_ORDER } from '../src/sim/data/towers';

export function lab(extra: Partial<LevelDef> = {}): LevelDef {
  return {
    id: 1,
    name: 'Lab',
    block: 'junior',
    tag: '',
    rule: '',
    w: 24,
    h: 9,
    paths: [
      [
        [-1.5, 4.5],
        [22.4, 4.5],
      ],
    ],
    desk: [22, 4],
    decor: [],
    waves: ['intern:1@1', 'intern:1@1', 'intern:1@1'],
    look: {
      floor: { kind: 'carpet', a: '#fff', b: '#fff', c: '#fff', gloss: 0 },
      path: { a: '#fff', edge: '#fff', kind: 'runner' },
      wall: { a: '#fff', b: '#fff', trim: '#fff' },
      windows: [],
      doors: [],
      day: [9, 17],
    },
    ...extra,
  };
}

/** A round that is running, with nobody on the floor and all the Coffee in the world. */
export function game(extra: Partial<LevelDef> = {}, o: Options = {}): Game {
  const g = new Game(lab(extra), { shop: TOWER_ORDER, ...o });
  g.s.wallets = g.s.wallets.map(() => 1e5);
  g.s.phase = 'running';
  g.s.timer = 1e6;
  return g;
}

/** Puts somebody on the walkway at x tiles from the left wall. */
export function put(g: Game, k: string, x: number, hp?: number): Foe {
  const f = spawnFoe(g, k, 0, x + 1.5, false);
  if (hp) f.hp = f.max = hp;
  return f;
}

export function wait(g: Game, seconds: number): void {
  g.run(seconds);
}

export function build(g: Game, k: string, tx: number, ty: number, tiers: [number, number, number] = [0, 0, 0], player = 0): number {
  const c = g.place(k, tx, ty, player);
  if (!c.ok) throw new Error(`${k}: ${c.why}`);
  tiers.forEach((n, p) => {
    for (let i = 0; i < n; i++) {
      const u = g.upgrade(c.id!, p, player);
      if (!u.ok) throw new Error(`${k} ${p}: ${u.why}`);
    }
  });
  return c.id!;
}
