import type { Decor, LevelDef, RoomLook, Zone } from '../level-types';
import { flat, put } from './put';

/** The boardroom comes back twice, a little different every time. */
export const BOARD_LOOK: RoomLook = {
  floor: { kind: 'parquet', a: '#8f5f38', b: '#80522e', c: '#5a3520', gloss: 0.7 },
  path: { a: '#7d1f1b', edge: '#cf9d4a', kind: 'runner' },
  wall: { a: '#7b4d2c', b: '#5a3520', trim: '#a97a3c' },
  windows: [
    { side: 'n', a: 15.2, b: 20.2, lo: 0.55, hi: 2.14, n: 4 },
    { side: 'w', a: 1.2, b: 7.2, lo: 0.55, hi: 2.14, n: 5 },
  ],
  doors: [
    { side: 'w', at: 9.5, w: 1.8, kind: 'double' },
    { side: 'n', at: 13.5, w: 1.6, kind: 'boss' },
  ],
  day: [9.5, 17.75],
  lamps: 0.55,
};

export const BOARD_ROOM: Decor[] = [
  put('bookcase', 0, 0, 3, 1),
  flat('portrait', 4, 0),
  flat('portrait', 6, 0),
  put('fireplace', 8, 0, 3, 1),
  flat('portrait', 9, 0, 1, 1, { y: 1.18 }),
  flat('portrait', 11, 0),
  put('flag', 12, 0),
  put('flag', 15, 0, 1, 1, 0, { c: 'petrol' }),
  put('grand_clock', 17, 0),
  put('plant_big', 20, 0),
];

/** The glass room they put round the table, with a doorway at the bottom. */
export const GLASS_ROOM: Decor[] = [
  flat('rug_rect', 5, 3, 11, 5, { a: 'petrol', b: 'mustard', d: 'petrol_d' }),
  put('boardroom_table', 6, 4, 9, 3),
  put('glass_room', 4, 2, 13, 1, 0, { l: 1, r: 1 }),
  put('glass_room', 4, 8, 6, 1, 0, { l: 1 }),
  put('glass_room', 11, 8, 6, 1, 0, { r: 1 }),
  put('glass_room', 4, 3, 1, 5, 0, { e: 1 }),
  put('glass_room', 16, 3, 1, 5, 0, { e: 1 }),
];
export const GLASS_ZONES: Zone[] = [
  { kind: 'blinds', x: 4, y: 2, w: 13, h: 1 },
  { kind: 'blinds', x: 4, y: 8, w: 6, h: 1 },
  { kind: 'blinds', x: 11, y: 8, w: 6, h: 1 },
  { kind: 'blinds', x: 4, y: 3, w: 1, h: 5 },
  { kind: 'blinds', x: 16, y: 3, w: 1, h: 5 },
];

/** Boardroom. One lap round a table that turns a quarter every time new people come in. */
export const L5: LevelDef = {
  id: 5,
  name: 'Boardroom',
  block: 'junior',
  tag: 'Everybody was invited except you',
  rule: 'You can build on the table, and at every new wave it makes a quarter turn. Your Line Manager uses the side door.',
  w: 20,
  h: 12,
  paths: [
    [
      [-1.4, 6.5],
      [5.5, 6.5],
      [5.5, 1.5],
      [14.5, 1.5],
      [14.5, 10.5],
      [5.1, 10.5],
    ],
  ],
  sideDoor: [
    [10, -1.4],
    [10, 1.5],
    [14.5, 1.5],
    [14.5, 10.5],
    [5.1, 10.5],
  ],
  desk: [4, 10],
  deskTurn: 2,
  turn: { x: 7, y: 3, n: 6, every: 'wave' },
  zones: [
    { kind: 'nobuild', x: 6, y: 2, w: 8, h: 1 },
    { kind: 'nobuild', x: 6, y: 9, w: 8, h: 1 },
    { kind: 'nobuild', x: 6, y: 3, w: 1, h: 6 },
    { kind: 'nobuild', x: 13, y: 3, w: 1, h: 6 },
  ],
  look: {
    ...BOARD_LOOK,
    windows: [
      { side: 'n', a: 14.2, b: 19.2, lo: 0.55, hi: 2.14, n: 4 },
      { side: 'w', a: 0.8, b: 5, lo: 0.55, hi: 2.14, n: 3 },
    ],
    doors: [
      { side: 'w', at: 6.5, w: 1.8, kind: 'double' },
      { side: 'n', at: 10, w: 1.6, kind: 'boss' },
    ],
  },
  decor: [
    { ...flat('table_ring', 7, 3, 6, 6), top: 0.48 },
    put('bookcase', 0, 0, 3, 1),
    flat('portrait', 4, 0),
    put('fireplace', 5, 0, 3, 1),
    flat('portrait', 6, 0, 1, 1, { y: 1.18 }),
    put('flag', 8, 0),
    put('flag', 11, 0, 1, 1, 0, { c: 'petrol' }),
    flat('portrait', 12, 0),
    put('grand_clock', 13, 0),
    put('plant_big', 19, 0),
    put('globe_lamp', 0, 2),
    put('armchair', 0, 3, 1, 1, 3, { c: 'leather' }),
    put('low_table', 0, 4),
    put('plant_snake', 0, 8),
    put('coat_stand', 0, 11),
    put('sofa', 16, 11, 3, 1, 2, { c: 'leather' }),
    put('credenza', 19, 3, 1, 3, 1),
    put('globe_bar', 18, 7),
    put('globe_lamp', 19, 9),
    put('planter', 7, 11, 3, 1),
    put('plant_big', 19, 11),
  ],
  waves: [
    'intern:15@0.62 + newhire:3@1.00',
    'courier:17@0.23 + newhire:4@0.98',
    'archivist:1@1.92 + intern:11@0.60',
    'longcoat:3@1.24 + courier:22@0.22',
    'oldhand:1@1.77 + intern:27@0.57',
    'ficus:7@0.89 + newhire:7@0.91',
    'archivist:2@1.77 + courier:18@0.21',
    'oldhand:2@1.67 + newhire:11@0.87',
    'courier:42@0.23x1.4 + longcoat:4@1.15',
    'baker:2@1.94 + sleepyhead:9@1.19',
    'archivist:2@1.62 + ficus:12@0.79',
    'safety:2@1.49 + oldhand:2@1.53 + intern:41@0.49',
    'courier:42@0.21x1.5 + newhire:16@0.78',
    'archivist:3@1.50 + longcoat:7@1.05',
    'oldhand:5@1.43 + courier:42@0.20x1.6',
    'baker:3@1.77 + ficus:13@0.68 + newhire:14@0.73',
    'archivist:3@1.39 + safety:2@1.34 + intern:40@0.46x1.1',
    'courier:42@0.21x2.9 + oldhand:4@1.33',
    'sleepyhead:7@0.97 + longcoat:7@0.96 + ficus:13@0.61',
    'archivist:4@1.28 + baker:2@1.66 + courier:42@0.17x1.7',
    'oldhand:4@1.23 + safety:3@1.23 + newhire:26@0.64',
    'linemanager:1@2.00 + newhire:6@0.62',
  ],
};
