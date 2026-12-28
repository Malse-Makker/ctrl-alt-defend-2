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
  pay: 0.55,
  bossHp: 10.66,
  waves: [
    'intern:30@0.62 + newhire:10@1.00',
    'courier:27@0.23 + newhire:7@0.98',
    'archivist:2@1.93 + intern:25@0.60',
    'ficus:24@0.94 + courier:42@0.22',
    'speakerphone:3@1.68x1.32 + newhire:32@0.93x1.32',
    'longcoat:24@1.21x1.36 + courier:42@0.21x1.36',
    'safety:3@1.64x1.95 + oldhand:2@1.72x1.95 + intern:40@0.56x1.95',
    'baker:3@2.02x2.18 + newhire:32@0.88x2.18 + courier:42@0.20x2.18',
    'itguy:3@1.96x3.12 + ficus:26@0.84x3.12 + intern:40@0.54x3.12',
    'archivist:7@1.69x2.91 + courier:42@0.19x2.91',
    'longcoat:24@1.13x2.68 + sleepyhead:20@1.18x2.68',
    'speakerphone:7@1.47x3.18 + guide:3@1.91x3.18 + courier:42@0.18x3.18 + newhire:25@0.82x3.18',
    'oldhand:7@1.53x3.22 + ficus:26@0.77x3.22 + newhire:32@0.80x3.22 + longcoat:5@1.09x3.22',
    'courier:17@0.17x5.08 + newhire:28@0.79x5.08 + longcoat:24@1.07x5.08 + oldhand:9@1.50x5.08',
    'archivist:7@1.51x3.18 + itguy:3@1.77x3.18 + newhire:32@0.77x3.18 + longcoat:20@1.06x3.18',
    'baker:5@1.81x3.53 + longcoat:24@1.04x3.53 + courier:17@0.16x3.53 + newhire:28@0.75x3.53 + oldhand:4@1.44x3.53',
    'safety:7@1.38x3.46 + speakerphone:3@1.31x3.46 + intern:16@0.45x3.46 + newhire:31@0.74x3.46 + longcoat:21@1.02x3.46',
    'guide:4@1.76x3.46 + ficus:26@0.67x3.46 + newhire:24@0.72x3.46 + longcoat:24@1.00x3.46',
    'archivist:8@1.37x3.20 + longcoat:24@0.99x3.20 + newhire:24@0.70x3.20',
    'speakerphone:9@1.22x3.46 + baker:3@1.70x3.46 + courier:17@0.14x3.46 + newhire:28@0.69x3.46 + longcoat:21@0.97x3.46',
    'itguy:5@1.59x5.74 + oldhand:7@1.29x5.74 + newhire:32@0.67x5.74 + longcoat:24@0.95x5.74',
    'courier:17@0.13x5.83 + longcoat:24@0.93x5.83 + ficus:15@0.59x5.83 + newhire:13@0.65x5.83 + oldhand:9@1.26x5.83',
    'archivist:7@1.23x3.18 + safety:7@1.23x3.18 + guide:4@1.63x3.18 + newhire:32@0.64x3.18 + longcoat:24@0.92x3.18',
    'finalreview:1@2.00 + newhire:8@0.62 + courier:12@0.12',
  ],
};
