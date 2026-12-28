import type { Decor, LevelDef, Zone } from '../level-types';
import { flat, put } from './put';

const BOXES: Zone[] = [
  { kind: 'boxes', x: 8, y: 0, w: 5, h: 1 },
  { kind: 'boxes', x: 9, y: 2, w: 3, h: 1 },
  { kind: 'boxes', x: 8, y: 4, w: 2, h: 4 },
  { kind: 'boxes', x: 11, y: 4, w: 2, h: 4 },
];

const island = (x: number, y: number): Decor => put('desk_island', x, y, 2, 2);

/** The Merger. The old company on the left, the start-up on the right, and everybody is in the wrong half. */
export const L11: LevelDef = {
  id: 11,
  name: 'The Merger',
  block: 'senior',
  tag: 'Two companies, one coffee machine',
  rule: 'Both companies walk through the other one first. The carpet takes DIGITAL towers only, the wooden floor PHYSICAL only. Clear a stack of boxes for 40 Coffee and anything goes there.',
  w: 21,
  h: 12,
  paths: [
    [
      [-1.4, 1.5],
      [17.5, 1.5],
      [17.5, 6.5],
      [14.5, 6.5],
      [14.5, 10.5],
      [10.9, 10.5],
    ],
    [
      [22.4, 3.5],
      [3.5, 3.5],
      [3.5, 6.5],
      [6.5, 6.5],
      [6.5, 10.5],
      [10.1, 10.5],
    ],
  ],
  desk: [10, 10],
  deskTurn: 1,
  allDoors: true,
  zones: [{ kind: 'digital', x: 0, y: 0, w: 8, h: 12 }, { kind: 'physical', x: 13, y: 0, w: 8, h: 12 }, ...BOXES],
  look: {
    floor: { kind: 'concrete', a: '#b8ae9a', b: '#a69c88', c: '#8a816f', gloss: 0.4 },
    areas: [
      { kind: 'carpet', a: '#54708a', b: '#4f6a83', c: '#3d5468', gloss: 0, x: 0, y: 0, w: 8, h: 12 },
      { kind: 'parquet', a: '#dcb27a', b: '#d1a56b', c: '#a87c46', gloss: 0.6, x: 13, y: 0, w: 8, h: 12 },
    ],
    path: { a: '#e0a02c', edge: '#fbf3df', kind: 'runner' },
    wall: { a: '#e3dcc9', b: '#c9bfa8', trim: '#6b4a30' },
    windows: [
      { side: 'n', a: 4.2, b: 7.6, lo: 0.75, hi: 2.14, n: 3 },
      { side: 'n', a: 13.4, b: 16.8, lo: 0.4, hi: 2.14, n: 3 },
      { side: 'w', a: 3.4, b: 10.2, lo: 0.75, hi: 2.14, n: 5 },
      { side: 'e', a: 5.4, b: 10.6, lo: 0.4, hi: 2.14, n: 4 },
    ],
    doors: [
      { side: 'w', at: 1.5, w: 1.8, kind: 'double' },
      { side: 'e', at: 3.5, w: 1.8, kind: 'double' },
    ],
    day: [9, 18],
  },
  decor: [
    // The old company.
    put('cabinets', 1, 0, 3, 1),
    put('plant_snake', 0, 0),
    put('telex', 7, 0),
    put('cooler', 0, 3, 1, 1, 3),
    island(1, 5),
    put('cabinets', 0, 7, 1, 2, 3),
    island(3, 8),
    put('plant_big', 0, 11),
    put('bookcase', 1, 11, 2, 1, 2),
    put('coat_stand', 7, 11),
    // The start-up.
    flat('neon', 18, 0, 3, 1, { text: 'PIVOT' }),
    put('counter', 18, 0, 3, 1, 0, { on: 'espresso,fruit', c: 'chalk', top: 'oak', ts: 'wood' }),
    put('arcade', 20, 5, 1, 1, 1),
    put('arcade', 20, 6, 1, 1, 1, { c: 'tomato', text: 'SCALE' }),
    put('pingpong', 16, 9, 3, 1),
    put('bean_bag', 16, 7, 1, 1, 0, { c: 'tomato' }),
    put('bean_bag', 20, 8, 1, 1, 0, { c: 'mustard' }),
    put('whiteboard', 14, 5, 1, 1, 0, { text: 'YES' }),
    put('scooter', 18, 11, 1, 1, 1, { c: 'mint' }),
    put('plant_big', 20, 11),
    put('bean_bag', 16, 11, 1, 1, 0, { c: 'petrol' }),
    // The middle: whatever has not been unpacked yet.
    put('moving_dolly', 8, 9),
    put('moving_dolly', 12, 9, 1, 1, 2),
  ],
  pay: 0.65,
  bossHp: 3.38,
  waves: [
    'intern:14@0.62',
    'newhire:3@0.98 + intern:9@0.61',
    'oldhand:1@1.84 + intern:15@0.60',
    'safety:2@1.72 + newhire:5@0.95',
    'courier:35@0.22 + intern:26@0.58',
    'oldhand:2@1.74 + longcoat:4@1.21',
    'safety:3@1.64 + ficus:4@0.88',
    'itguy:3@1.98x1.10 + newhire:32@0.88x1.10',
    'courier:42@0.20x2.95',
    'oldhand:3@1.61x1.13 + safety:3@1.55x1.13 + intern:40@0.52x1.13',
    'archivist:3@1.64x1.46 + longcoat:24@1.12x1.46',
    'guide:3@1.90x1.29 + newhire:32@0.81x1.29 + courier:42@0.18x1.29',
    'speakerphone:5@1.42x1.11 + sleepyhead:20@1.13x1.11',
    'oldhand:5@1.49x1.30 + baker:3@1.85x1.30 + newhire:32@0.78x1.30',
    'ficus:26@0.71x2.50 + courier:42@0.16x2.50',
    'safety:7@1.39x1.91 + longcoat:24@1.03x1.91',
    'itguy:5@1.69x3.19 + archivist:3@1.42x3.19 + intern:40@0.45x3.19 + newhire:10@0.72x3.19',
    'oldhand:7@1.36x3.38 + guide:3@1.74x3.38 + newhire:32@0.71x3.38 + longcoat:24@0.99x3.38',
    'courier:17@0.14x3.63 + longcoat:24@0.97x3.63 + newhire:28@0.69x3.63 + oldhand:9@1.33x3.63',
    'safety:7@1.28x3.19 + oldhand:3@1.30x3.19 + ficus:26@0.61x3.19 + newhire:26@0.67x3.19',
    'baker:5@1.65x3.31 + archivist:3@1.27x3.31 + courier:32@0.13x3.31 + newhire:32@0.65x3.31 + longcoat:6@0.94x3.31',
    'oldhand:9@1.23x3.19 + safety:7@1.23x3.19 + newhire:32@0.64x3.19 + longcoat:3@0.92x3.19',
    'consultant:1@2.00 + longcoat:6@0.90 + newhire:6@0.62',
  ],
};
