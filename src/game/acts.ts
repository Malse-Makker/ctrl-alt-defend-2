// What is on in the little theatre (demo.ts): for everybody you can meet one act that goes wrong and one
// that works. tests/acts.test.ts plays them all.
import type { LevelDef } from '../sim/data/level-types';
import type { Line } from '../sim/data/towers';
import { Game } from '../sim/game';
import { spawnFoe } from '../sim/systems/foes';

export interface Act {
  /** Who walks in, how many, and how far apart. */
  who: string;
  n?: number;
  gap?: number;
  /** Somebody else who comes along, ahead of the rest. */
  with?: { who: string; n: number; gap?: number; ahead?: number }[];
  /** How much of their HP they have, to make the point within a few seconds. */
  hp?: number;
  /** Which towers, on which tile of the strip. The walkway runs along y = 1. */
  towers: { k: string; x: number; y: number; lv?: number; line?: Line; dir?: number; mode?: 'strongest' }[];
  /** Seconds, if it should stop before everybody is gone. */
  sec?: number;
  /** Seconds that have already gone by when the film starts: puddles on the floor, for one. */
  lead?: number;
}

export const STRIP: LevelDef = {
  id: 0,
  name: 'Strip',
  block: 'junior',
  tag: '',
  rule: '',
  w: 6,
  h: 3,
  paths: [
    [
      [-0.2, 1.5],
      [5.35, 1.5],
    ],
  ],
  desk: [5, 1],
  look: {
    floor: { kind: 'carpet', a: '#1f6263', b: '#1c5c5d', c: '#154a4b', gloss: 0 },
    path: { a: '#e8b23c', edge: '#fbf0d2', kind: 'runner' },
    wall: { a: '#e6dcc3', b: '#6b4429', trim: '#4a2d1a' },
    windows: [],
    doors: [],
    day: [9, 18],
  },
  decor: [],
  waves: ['intern:1@1'],
};

/** The round of an act, ready to run. The test runs the same one. */
export function rehearse(a: Act): Game {
  const g = new Game(STRIP, { seed: 7, shop: a.towers.map((t) => t.k) });
  g.s.wallets = g.s.wallets.map(() => 1e6);
  g.s.phase = 'running';
  g.s.timer = 1e6;
  g.s.focus = g.s.focusMax = 1e4;
  for (const t of a.towers) {
    const c = g.place(t.k, t.x, t.y);
    if (!c.ok) throw new Error(`demo: ${t.k} at ${t.x},${t.y}: ${c.why}`);
    const own = g.tower(c.id!)!;
    while (own.lv < (t.lv ?? 1)) if (!g.upgrade(own.id, t.line ?? 0).ok) break;
    if (t.dir !== undefined) g.turn(own.id, t.dir);
    if (t.mode) own.mode = t.mode;
    if (t.k === 'bin') [own.ax, own.ay] = [t.x + 0.5, 1.5];
  }
  for (let i = 0; i < Math.round((a.lead ?? 0) * 30); i++) g.step();
  const walk = (who: string, n: number, gap: number, from: number): void => {
    for (let i = 0; i < n; i++) {
      const f = spawnFoe(g, who, 0, 0, false, a.hp ?? 1);
      // Whoever has not come in yet waits before the door.
      f.gateT = from + i * gap;
    }
  };
  walk(a.who, a.n ?? 1, a.gap ?? 0.5, 0);
  for (const w of a.with ?? []) walk(w.who, w.n, w.gap ?? 0.5, -(w.ahead ?? -0.6));
  g.events.length = 0;
  return g;
}

/** `no`: what does not work, and what happens then. `yes`: what does. */
export interface Card {
  no: Act;
  yes: Act;
}

export const CARDS: Record<string, Card> = {
  intern: { no: { who: 'intern', n: 9, gap: 0.22, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: { who: 'intern', n: 9, gap: 0.22, towers: [{ k: 'computer', x: 2, y: 0, lv: 3, line: 1 }] } },
  newhire: { no: { who: 'newhire', n: 2, gap: 0.7, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: { who: 'newhire', n: 2, gap: 0.7, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] } },
  courier: { no: { who: 'courier', n: 7, gap: 0.18, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: { who: 'courier', n: 7, gap: 0.18, towers: [{ k: 'fan', x: 4, y: 0, dir: 2, lv: 2 }, { k: 'headphones', x: 2, y: 0, lv: 2 }] } },
  longcoat: { no: { who: 'longcoat', n: 1, towers: [{ k: 'stapler', x: 0, y: 0, lv: 2 }] }, yes: { who: 'longcoat', n: 1, towers: [{ k: 'stapler', x: 0, y: 0, lv: 2 }, { k: 'computer', x: 4, y: 0, lv: 2 }] } },
  sleepyhead: { no: { who: 'sleepyhead', n: 1, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: { who: 'sleepyhead', n: 1, towers: [{ k: 'stamp', x: 2, y: 0, lv: 3, line: 1 }] } },
  safety: { no: { who: 'safety', n: 1, hp: 0.6, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: { who: 'safety', n: 1, hp: 0.6, towers: [{ k: 'computer', x: 2, y: 0, lv: 3, line: 2 }] } },
  ficus: { no: { who: 'ficus', n: 2, gap: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: { who: 'ficus', n: 2, gap: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }, { k: 'lamp', x: 3, y: 0 }] } },
  baker: { no: { who: 'baker', n: 1, with: [{ who: 'newhire', n: 3, gap: 0.45, ahead: 0 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: { who: 'baker', n: 1, with: [{ who: 'newhire', n: 3, gap: 0.45, ahead: 0 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 2, mode: 'strongest' }, { k: 'stapler', x: 3, y: 0, lv: 2 }] } },
  archivist: { no: { who: 'archivist', n: 1, hp: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: { who: 'archivist', n: 1, hp: 0.8, towers: [{ k: 'shredder', x: 2, y: 0, lv: 2 }] } },
  oldhand: { no: { who: 'oldhand', n: 1, hp: 0.6, towers: [{ k: 'computer', x: 2, y: 0, lv: 2 }] }, yes: { who: 'oldhand', n: 1, hp: 0.6, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] } },
  speakerphone: { no: { who: 'speakerphone', n: 1, with: [{ who: 'intern', n: 4, gap: 0.3, ahead: -0.3 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: { who: 'speakerphone', n: 1, hp: 0.6, with: [{ who: 'intern', n: 4, gap: 0.3, ahead: -0.3 }], towers: [{ k: 'headphones', x: 2, y: 0, lv: 4, line: 1 }] } },
  itguy: { no: { who: 'itguy', n: 1, towers: [{ k: 'computer', x: 2, y: 0, lv: 2 }] }, yes: { who: 'itguy', n: 1, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] } },
  guide: { no: { who: 'guide', n: 1, with: [{ who: 'intern', n: 6, gap: 0.25, ahead: 0.3 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: { who: 'guide', n: 1, with: [{ who: 'intern', n: 6, gap: 0.25, ahead: 0.3 }], towers: [{ k: 'notes', x: 2, y: 0, lv: 3, line: 2 }, { k: 'computer', x: 4, y: 0, lv: 2 }] } },
};
