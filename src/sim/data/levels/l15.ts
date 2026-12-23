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
  pay: 0.45,
  waves: [
    'intern:19@0.62 + newhire:6@1.00',
    'courier:29@0.23 + newhire:7@0.98',
    'archivist:2@1.93 + intern:17@0.60',
    'ficus:10@0.94 + courier:42@0.22',
    'speakerphone:2@1.68 + newhire:18@0.93',
    'longcoat:8@1.21 + courier:42@0.26x1.5',
    'safety:2@1.64 + oldhand:1@1.72 + intern:40@0.79x2.0',
    'baker:2@2.02 + newhire:19@0.88 + courier:42@0.27x1.8',
    'itguy:2@1.96 + ficus:20@0.84 + intern:40@0.68x1.6',
    'archivist:4@1.69 + courier:42@0.29x3.0',
    'longcoat:17@1.13 + sleepyhead:17@1.18',
    'speakerphone:4@1.47 + guide:2@1.91 + courier:42@0.27x4.7',
    'oldhand:4@1.53 + ficus:24@1.15x2.4',
    'courier:42@0.26x4.5 + newhire:32@0.96x1.5',
    'archivist:4@1.51 + itguy:2@1.77 + newhire:32@1.11x2.1',
    'baker:4@1.81 + longcoat:23@1.04 + courier:42@0.24x4.4',
    'safety:4@1.38 + speakerphone:2@1.31 + intern:40@0.68x6.9',
    'guide:3@1.76 + ficus:24@0.99x2.2 + newhire:32@0.96x1.8',
    'archivist:5@1.37 + longcoat:24@1.43x2.1',
    'speakerphone:5@1.22 + baker:2@1.70 + courier:42@0.21x10.9',
    'itguy:4@1.59 + oldhand:4@1.29 + newhire:32@1.00x3.9',
    'courier:42@0.20x8.3 + longcoat:22@0.93 + ficus:24@0.77x1.7',
    'archivist:4@1.23 + safety:4@1.23 + guide:3@1.63 + newhire:32@0.95x4.0',
    'finalreview:1@2.00 + newhire:8@0.62 + courier:12@0.12',
  ],
};
