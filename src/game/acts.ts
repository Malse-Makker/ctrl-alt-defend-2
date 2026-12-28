// What is on in the little theatre (demo.ts): for everybody you can meet one act that goes wrong and one
// that works. tests/acts.test.ts plays them all.
import type { LevelDef } from '../sim/data/level-types';
import { COLLEAGUES } from '../sim/data/colleagues';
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
  /** Seconds until they do what they are known for, and until they call somebody in. */
  act?: number;
  call?: number;
  /** Which towers, on which tile of the strip. The walkway runs along y = 1. */
  towers: { k: string; x: number; y: number; lv?: number; line?: Line; dir?: number; mode?: 'strongest' }[];
  /** Seconds, if it should stop before everybody is gone. */
  sec?: number;
  /** Somebody opens every parcel after this many seconds. */
  tap?: number;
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
  // No cat here: this is about what the tower does.
  g.s.catAt = 1e9;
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
  for (let i = 0; i < Math.round((a.lead ?? 0) * 30); i++) {
    g.s.timer = 1e6;
    g.step();
  }
  const walk = (who: string, n: number, gap: number, from: number): void => {
    for (let i = 0; i < n; i++) {
      const f = spawnFoe(g, who, 0, 0, false, a.hp ?? 1);
      // Whoever has not come in yet waits before the door.
      f.gateT = from + i * gap;
      // Bosses skip the part where they call half the building in.
      if (COLLEAGUES[who].boss) f.phase = 3;
      if (who === a.who) {
        f.actT = a.act ?? f.actT;
        f.callT = a.call ?? 99;
      }
    }
  };
  walk(a.who, a.n ?? 1, a.gap ?? 0.5, 0);
  for (const w of a.with ?? []) walk(w.who, w.n, w.gap ?? 0.5, -(w.ahead ?? -0.6));
  const { tap } = a;
  if (tap !== undefined) {
    const step = g.step.bind(g);
    const { time } = COLLEAGUES.postmaster.boss!.post!;
    g.step = () => {
      step();
      for (const t of g.s.towers) if (t.wrap > 0 && t.wrap <= time - tap) g.unwrap(t.id);
    };
  }
  g.events.length = 0;
  return g;
}

/** `no`: what does not work, and what happens then. `yes`: what does, best first: the card shows the first one you have the towers for. */
export interface Card {
  no: Act;
  yes: readonly Act[];
}

export function answer(k: string, shop: readonly string[]): Act {
  const { yes } = CARDS[k];
  return yes.find((a) => a.towers.every((t) => shop.includes(t.k))) ?? yes[yes.length - 1];
}

export const CARDS: Record<string, Card> = {
  intern: { no: { who: 'intern', n: 9, gap: 0.22, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'intern', n: 9, gap: 0.22, towers: [{ k: 'computer', x: 2, y: 0, lv: 3, line: 1 }] }, { who: 'intern', n: 9, gap: 0.22, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 3, line: 1 }] }] },
  newhire: { no: { who: 'newhire', n: 2, gap: 0.7, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'newhire', n: 2, gap: 0.7, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] }] },
  courier: { no: { who: 'courier', n: 7, gap: 0.18, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'courier', n: 7, gap: 0.18, towers: [{ k: 'fan', x: 4, y: 0, dir: 2, lv: 2 }, { k: 'headphones', x: 2, y: 0, lv: 2 }] }, { who: 'courier', n: 7, gap: 0.18, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 4, line: 1 }] }] },
  longcoat: { no: { who: 'longcoat', n: 1, towers: [{ k: 'stapler', x: 0, y: 0, lv: 2 }] }, yes: [{ who: 'longcoat', n: 1, towers: [{ k: 'stapler', x: 0, y: 0, lv: 2 }, { k: 'computer', x: 4, y: 0, lv: 2 }] }] },
  sleepyhead: { no: { who: 'sleepyhead', n: 1, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'sleepyhead', n: 1, towers: [{ k: 'stamp', x: 2, y: 0, lv: 3, line: 1 }] }, { who: 'sleepyhead', n: 1, towers: [{ k: 'stapler', x: 2, y: 0, lv: 4, line: 2 }] }] },
  safety: { no: { who: 'safety', n: 1, hp: 0.6, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'safety', n: 1, hp: 0.6, towers: [{ k: 'computer', x: 2, y: 0, lv: 3, line: 2 }] }] },
  ficus: { no: { who: 'ficus', n: 2, gap: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'ficus', n: 2, gap: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }, { k: 'lamp', x: 3, y: 0 }] }, { who: 'ficus', n: 2, gap: 0.8, towers: [{ k: 'headphones', x: 2, y: 0, lv: 3, line: 1 }] }] },
  baker: { no: { who: 'baker', n: 1, with: [{ who: 'newhire', n: 3, gap: 0.45, ahead: 0 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'baker', n: 1, hp: 0.85, with: [{ who: 'newhire', n: 3, gap: 0.45, ahead: 0 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 2, mode: 'strongest' }, { k: 'stapler', x: 3, y: 0, lv: 2 }] }] },
  archivist: { no: { who: 'archivist', n: 1, hp: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'archivist', n: 1, hp: 0.8, towers: [{ k: 'shredder', x: 2, y: 0, lv: 2 }] }] },
  oldhand: { no: { who: 'oldhand', n: 1, hp: 0.6, towers: [{ k: 'computer', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'oldhand', n: 1, hp: 0.6, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] }] },
  speakerphone: { no: { who: 'speakerphone', n: 1, with: [{ who: 'intern', n: 4, gap: 0.3, ahead: -0.3 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'speakerphone', n: 1, hp: 0.6, with: [{ who: 'intern', n: 4, gap: 0.3, ahead: -0.3 }], towers: [{ k: 'headphones', x: 2, y: 0, lv: 4, line: 1 }] }] },
  itguy: { no: { who: 'itguy', n: 1, towers: [{ k: 'computer', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'itguy', n: 1, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] }] },
  guide: { no: { who: 'guide', n: 1, with: [{ who: 'intern', n: 6, gap: 0.25, ahead: 0.3 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'guide', n: 1, with: [{ who: 'intern', n: 6, gap: 0.25, ahead: 0.3 }], towers: [{ k: 'notes', x: 1, y: 0, lv: 3, line: 2 }, { k: 'computer', x: 3, y: 0, lv: 3, line: 1 }] }] },
  headofcomms: { no: { who: 'headofcomms', hp: 0.07, call: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'headofcomms', hp: 0.07, call: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1, mode: 'strongest' }, { k: 'stapler', x: 3, y: 0, lv: 2 }] }] },
  repairguy: { no: { who: 'repairguy', hp: 0.07, towers: [{ k: 'coffee', x: 1, y: 0, lv: 3, line: 1 }, { k: 'coffee', x: 3, y: 0, lv: 3, line: 1 }] }, yes: [{ who: 'repairguy', hp: 0.07, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stamp', x: 3, y: 0, lv: 3, line: 1 }] }, { who: 'repairguy', hp: 0.07, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 3, line: 1 }] }] },
  presenter: { no: { who: 'presenter', hp: 0.05, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'presenter', hp: 0.05, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'shredder', x: 3, y: 0, lv: 2 }] }, { who: 'presenter', hp: 0.05, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 3, line: 1 }] }] },
  cleaner: { no: { who: 'cleaner', hp: 0.06, lead: 9, towers: [{ k: 'wetfloor', x: 1, y: 0 }, { k: 'wetfloor', x: 3, y: 0 }] }, yes: [{ who: 'cleaner', hp: 0.06, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 2 }] }] },
  linemanager: { no: { who: 'linemanager', hp: 0.05, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'linemanager', hp: 0.05, towers: [{ k: 'phone', x: 4, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 3, line: 1 }] }, { who: 'linemanager', hp: 0.05, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 3, y: 0, lv: 3, line: 1 }] }] },
  baby: { no: { who: 'baby', hp: 0.05, act: 1.6, sec: 9.6, towers: [{ k: 'stapler', x: 2, y: 0 }, { k: 'stapler', x: 3, y: 0 }] }, yes: [{ who: 'baby', hp: 0.05, act: 1.6, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }, { k: 'headphones', x: 3, y: 0, lv: 2 }] }] },
  smoker: { no: { who: 'smoker', hp: 0.05, act: 0.8, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'smoker', hp: 0.05, act: 0.8, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'fan', x: 4, y: 0, dir: 2, lv: 2 }] }] },
  facilities: { no: { who: 'facilities', hp: 0.05, act: 1.4, towers: [{ k: 'stapler', x: 1, y: 0, lv: 2 }, { k: 'coffee', x: 4, y: 0 }] }, yes: [{ who: 'facilities', hp: 0.05, act: 1.4, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stapler', x: 4, y: 0, lv: 3, line: 1 }] }] },
  attendant: { no: { who: 'attendant', hp: 0.05, act: 1.1, with: [{ who: 'newhire', n: 3, gap: 0.4, ahead: 0.3 }], towers: [{ k: 'stapler', x: 1, y: 0, lv: 2 }] }, yes: [{ who: 'attendant', hp: 0.05, act: 1.1, with: [{ who: 'newhire', n: 3, gap: 0.4, ahead: 0.3 }], towers: [{ k: 'stapler', x: 4, y: 0, lv: 3, line: 1 }, { k: 'headphones', x: 3, y: 0, lv: 3, line: 2 }] }] },
  postmaster: { no: { who: 'postmaster', hp: 0.05, act: 1.2, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'postmaster', hp: 0.05, act: 1.2, tap: 0.9, towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1 }] }] },
  sysadmin: { no: { who: 'sysadmin', hp: 0.05, act: 0.9, with: [{ who: 'newhire', n: 2, gap: 0.5, ahead: 0.4 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'sysadmin', hp: 0.05, act: 0.9, with: [{ who: 'newhire', n: 2, gap: 0.5, ahead: 0.4 }], towers: [{ k: 'stapler', x: 1, y: 0, lv: 4, line: 1, mode: 'strongest' }, { k: 'stamp', x: 3, y: 0, lv: 3, line: 1 }] }] },
  consultant: { no: { who: 'consultant', hp: 0.05, with: [{ who: 'intern', n: 5, gap: 0.3, ahead: 0.4 }], towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'consultant', hp: 0.05, with: [{ who: 'intern', n: 5, gap: 0.3, ahead: 0.4 }], towers: [{ k: 'stapler', x: 2, y: 0, lv: 3, line: 1, mode: 'strongest' }, { k: 'computer', x: 3, y: 0, lv: 3, line: 1 }] }] },
  hrmanager: { no: { who: 'hrmanager', hp: 0.05, act: 0.6, towers: [{ k: 'stapler', x: 1, y: 0, lv: 2 }, { k: 'stapler', x: 2, y: 0, lv: 2 }, { k: 'stapler', x: 3, y: 0, lv: 2 }] }, yes: [{ who: 'hrmanager', hp: 0.05, act: 0.6, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'computer', x: 2, y: 0, lv: 3, line: 2 }, { k: 'shredder', x: 3, y: 0, lv: 2 }] }] },
  projectmanager: { no: { who: 'projectmanager', hp: 0.05, towers: [{ k: 'stapler', x: 2, y: 0 }] }, yes: [{ who: 'projectmanager', hp: 0.05, towers: [{ k: 'stapler', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stamp', x: 3, y: 0, lv: 3, line: 1 }] }] },
  finalreview: { no: { who: 'finalreview', hp: 0.07, towers: [{ k: 'stapler', x: 2, y: 0, lv: 2 }] }, yes: [{ who: 'finalreview', hp: 0.07, towers: [{ k: 'lamp', x: 1, y: 0, lv: 3, line: 1 }, { k: 'stamp', x: 3, y: 0, lv: 3, line: 1 }] }] },
};

/** What is left of the HP of the people in a showcase, so that this model just manages: 1, 2, 3 left, 3 right, 4, 4, 5, 5. */
const LEFT: Record<string, readonly number[]> = {
  stapler: [0.35, 0.6, 0.85, 0.7, 2.2, 1.6, 7, 6],
  computer: [0.7, 1, 0.85, 1.2, 1.6, 4.2, 3.6, 9],
  headphones: [0.6, 1, 1.2, 0.7, 2.2, 1.4, 8, 4.2],
  stamp: [1.6, 3, 2.4, 2.4, 8, 6, 9, 9],
  notes: [1, 1.9, 1.2, 1.4, 2.2, 2.6, 2.6, 8],
  wetfloor: [1.6, 2.2, 1.9, 2.6, 3.6, 9, 6, 9],
  bin: [3, 4, 3.2, 3.2, 8, 6, 9, 9],
  shredder: [0.42, 0.7, 1.4, 1, 2.2, 2.2, 5, 6],
  phone: [2.6, 3.2, 1.5, 2.7, 6, 6, 9, 9],
  fan: [1.7, 2.6, 1.4, 2.6, 2, 7, 4, 9],
  lamp: [1.6, 1.9, 3.6, 2.6, 6, 3, 9, 4.2],
  calendar: [1.9, 1.9, 0.85, 1, 0.85, 1, 0.85, 1],
  copier: [1.4, 1.6, 0.85, 0.7, 1, 0.85, 1.1, 1.2],
  chair: [4, 6, 4.5, 2.4, 8, 3.3, 9, 9],
  cooler: [3.4, 3.4, 1.8, 1.1, 6, 1, 9, 0.9],
};
const MODEL = (lv: number, line: Line): number => (lv < 3 ? lv - 1 : 2 * (lv - 2) + (line === 2 ? 1 : 0));

/** A tower at work: for the tips on the keyboard, the card of a new tower, and both sides of the catalogue. */
export function showcase(k: string, lv = 1, line: Line = 0): Act {
  const own = { k, lv, line, y: 0 };
  const a = { who: lv < 3 ? 'intern' : 'newhire', n: 5, gap: 0.45, hp: LEFT[k]?.[MODEL(lv, line)] ?? 1, sec: 7.5 };
  const stapler = { k: 'stapler', y: 0, lv: 2 };
  switch (k) {
    case 'coffee':
      return line === 2 ? { ...a, hp: 1, towers: [{ ...own, x: 2 }] } : { ...a, who: 'intern', hp: 1, n: 3, gap: 0.8, lead: 3.4, towers: [{ ...own, x: 2 }, { ...stapler, x: 3, lv: 1 }] };
    case 'stamp':
    case 'chair':
    case 'bin':
      return { ...a, n: 2, gap: 0.13, towers: [{ ...own, x: 2 }] };
    case 'notes':
      return { ...a, towers: [{ ...own, x: 1 }, { ...stapler, x: 3 }] };
    case 'wetfloor':
      return { ...a, lead: 5, towers: [{ ...own, x: 2 }] };
    case 'fan':
      return { ...a, towers: [{ ...own, x: 4, dir: 2 }, { ...stapler, x: 2 }] };
    case 'lamp':
      return { ...a, who: 'ficus', n: 2, gap: 1, towers: [{ ...own, x: 2 }, { ...stapler, x: 3 }] };
    case 'copier':
      return { ...a, towers: [{ ...stapler, x: 2 }, { ...own, x: 3, dir: 2 }] };
    case 'calendar':
      return { ...a, n: 2, sec: 8, towers: [{ ...own, x: 3 }, { ...stapler, x: 1 }] };
    case 'cooler':
      return { ...a, towers: [{ ...own, x: 2, y: 2 }, { k: 'headphones', x: 2, y: 0, lv: 2 }] };
    case 'shredder':
      return { ...a, who: 'archivist', n: 1, towers: [{ ...own, x: 2 }] };
    case 'phone':
      return { ...a, n: 2, gap: 1.4, towers: [{ ...own, x: 4 }] };
    default:
      return { ...a, towers: [{ ...own, x: 2 }] };
  }
}
