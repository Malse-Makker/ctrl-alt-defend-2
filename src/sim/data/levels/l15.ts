import type { LevelDef, Zone } from '../level-types';
import { arc, flat, put } from './put';

/** The middle of the ring, and how far out it goes. */
const [CX, CY, R] = [11, 7, 7] as const;

/** Tiles that lie half on the ring and half beside it: nobody builds there, or the ring would run over it. */
const seams: Zone[] = Array.from({ length: 14 * 14 }, (_, i) => ({ x: 4 + (i % 14), y: Math.floor(i / 14) }))
  .filter(({ x, y }) => (x + 0.5 - CX) ** 2 + (y + 0.5 - CY) ** 2 > (x < 6 || y < 2 || x > 15 || y > 11 ? R - 0.42 : 4.78) ** 2)
  .map(({ x, y }) => ({ kind: 'nobuild' as const, x, y, w: 1, h: 1 }));

/** The Top Floor. A restaurant that turns, on the night of your annual review. */
export const L15: LevelDef = {
  id: 15,
  name: 'The Top Floor',
  block: 'senior',
  tag: 'Your annual review',
  rule: 'The restaurant turns. At every new wave the outer ring makes a quarter turn, with everything you built on it. The middle stays where it is.',
  w: 22,
  h: 14,
  paths: [
    [
      [7.5, -1.4],
      [7.5, -0.6, 1.6],
      ...arc(CX, CY, 4.3, 215, -40, 22),
      ...arc(CX, CY, 2.45, -62, -262, 14),
      [11.5, 9.4],
      [11.5, 7.1],
    ],
  ],
  rides: ['up'],
  desk: [11, 6],
  deskTurn: 3,
  turn: { x: 4, y: 0, n: 14, still: 10, every: 'wave' },
  zones: seams,
  look: {
    floor: { kind: 'parquet', a: '#6d4a33', b: '#61402b', c: '#40281a', gloss: 0.85 },
    path: { a: '#8d1f1b', edge: '#e0b25a', kind: 'runner' },
    wall: { a: '#3f4a5c', b: '#4a2d1c', trim: '#c08f45' },
    windows: [
      { side: 'n', a: 0.5, b: 21.5, lo: 0.3, hi: 2.16, n: 15 },
      { side: 'w', a: 0.5, b: 13.5, lo: 0.3, hi: 2.16, n: 10 },
      { side: 'e', a: 0.5, b: 13.5, lo: 0.3, hi: 2.16, n: 10 },
    ],
    doors: [],
    day: [17.5, 25],
    lamps: 1,
  },
  decor: [
    flat('ring_edge', 4, 0, 14, 14),
    put('lift_core', 7, 3),
    // The bar on one side, the piano on the other.
    put('sky_bar', 0, 2, 2, 6, 3),
    put('bar_stool', 2, 3, 1, 1, 0, { c: 'tomato' }),
    put('bar_stool', 2, 5, 1, 1, 0, { c: 'tomato' }),
    put('bar_stool', 2, 6, 1, 1, 0, { c: 'tomato' }),
    put('plant_big', 0, 0),
    put('globe_lamp', 0, 9),
    put('dinner_table', 1, 11, 2, 2),
    put('plant_big', 0, 13),
    put('piano', 19, 1, 2, 1),
    put('globe_lamp', 21, 0),
    put('dinner_table', 19, 4, 2, 2),
    put('dinner_table', 19, 8, 2, 2),
    put('globe_lamp', 21, 7),
    put('plant_big', 21, 13),
    put('plant_big', 21, 11),
  ],
  pay: 0.52,
  bossHp: 2.99,
  waves: [
    'intern:22@0.62 + newhire:7@1.00',
    'courier:19@0.23 + newhire:5@0.98',
    'archivist:1@1.93 + intern:21@0.60',
    'ficus:11@0.94 + courier:42@0.22',
    'speakerphone:3@1.68 + newhire:22@0.93',
    'longcoat:17@1.21 + courier:42@0.21',
    'safety:3@1.64x1.23 + oldhand:2@1.72x1.23 + intern:40@0.56x1.23',
    'baker:3@2.02x1.33 + newhire:32@0.88x1.33 + courier:42@0.20x1.33',
    'itguy:3@1.96x1.55 + ficus:26@0.84x1.55 + intern:40@0.54x1.55',
    'archivist:6@1.69x1.49 + courier:42@0.19x1.49',
    'longcoat:24@1.13x1.18 + sleepyhead:20@1.18x1.18',
    'speakerphone:7@1.47x2.17 + guide:3@1.91x2.17 + courier:42@0.18x2.17',
    'oldhand:7@1.53x2.32 + ficus:26@0.77x2.32',
    'courier:31@0.17x3.36 + newhire:32@0.79x3.36 + longcoat:15@1.07x3.36',
    'archivist:7@1.51x2.07 + itguy:3@1.77x2.07 + newhire:32@0.77x2.07',
    'baker:5@1.81x2.18 + longcoat:24@1.04x2.18 + courier:42@0.16x2.18',
    'safety:7@1.38x3.18 + speakerphone:3@1.31x3.18 + intern:40@0.45x3.18 + newhire:4@0.74x3.18',
    'guide:4@1.76x2.23 + ficus:26@0.67x2.23 + newhire:32@0.72x2.23',
    'archivist:8@1.37x1.64 + longcoat:24@0.99x1.64',
    'speakerphone:9@1.22x3.18 + baker:3@1.70x3.18 + courier:42@0.14x3.18 + newhire:9@0.69x3.18',
    'itguy:5@1.59x3.54 + oldhand:7@1.29x3.54 + newhire:32@0.67x3.54 + longcoat:24@0.95x3.54',
    'courier:17@0.13x4.25 + longcoat:24@0.93x4.25 + ficus:17@0.59x4.25 + newhire:13@0.65x4.25 + oldhand:7@1.26x4.25',
    'archivist:7@1.23x3.00 + safety:7@1.23x3.00 + guide:4@1.63x3.00 + newhire:32@0.64x3.00',
    'finalreview:1@2.00 + newhire:8@0.62 + courier:12@0.12',
  ],
};
