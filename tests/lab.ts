// A bare corridor to try one rule at a time: everybody walks from left to right along y = 4.5.
import type { LevelDef } from '../src/sim/data/level-types';
import { Game, type Options } from '../src/sim/game';
import type { Foe } from '../src/sim/state';
import { spawnFoe } from '../src/sim/systems/foes';
import { TOWER_ORDER, type Line } from '../src/sim/data/towers';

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
  // The cat has the day off: she would keep the first person busy.
  g.s.catAt = 1e9;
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

/** `model`: which one to order straight away: 1, 2, a3 to a5 or b3 to b5. */
export function build(g: Game, k: string, tx: number, ty: number, model = '1', player = 0): number {
  const c = g.place(k, tx, ty, player);
  if (!c.ok) throw new Error(`${k}: ${c.why}`);
  order(g, c.id!, model, player);
  return c.id!;
}

export function order(g: Game, id: number, model: string, player = 0): void {
  const line: Line = model.startsWith('b') ? 2 : model.startsWith('a') ? 1 : 0;
  while (g.tower(id)!.lv < Number(model.at(-1))) {
    const u = g.upgrade(id, line, player);
    if (!u.ok) throw new Error(`${g.tower(id)!.k} ${model}: ${u.why}`);
  }
}
