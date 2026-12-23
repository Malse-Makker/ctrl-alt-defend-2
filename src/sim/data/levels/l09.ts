import type { Decor, LevelDef } from '../level-types';
import { flat, put } from './put';

/** Rows of the stand: seats you cannot build on, and between them a wide step where you can. */
const stand = (x: number, w: number, from: number, y: number, rows: number, c: string): Decor[] =>
  Array.from({ length: rows * 2 }, (_, i) => {
    const up = from - i * 0.09;
    return i % 2 === 0 ? put('seats', x, y + i, w, 1, 0, { y: up, c }) : { ...put('tribune', x, y + i, w, 1, 0, { y: up }), top: up };
  });

/** Town Hall. Two streams meet at the back of the hall and come down the aisle. You are on the stage. */
export const L9: LevelDef = {
  id: 9,
  name: 'Town Hall',
  block: 'medior',
  tag: 'The whole company, both doors',
  rule: 'Two entrances, both busy every wave, and one aisle to your stage. Towers on the wooden steps reach further. If the alarm goes, everybody runs.',
  w: 21,
  h: 14,
  paths: [
    [
      [-1.4, 9.5],
      [4.5, 9.5],
      [4.5, 1.5],
      [10.5, 1.5],
      [10.5, 10.9],
    ],
    [
      [22.4, 9.5],
      [16.5, 9.5],
      [16.5, 1.5],
      [10.5, 1.5],
      [10.5, 10.9],
    ],
  ],
  desk: [10, 11],
  deskTurn: 1,
  allDoors: true,
  bossHp: 1.3,
  hazard: { kind: 'firealarm', first: 60, every: 60, freeze: 2, rush: 6, haste: 1.4 },
  zones: [
    ...[3, 5, 7].flatMap((y) => [
      { kind: 'raised' as const, x: 6, y, w: 4, h: 1 },
      { kind: 'raised' as const, x: 11, y, w: 4, h: 1 },
    ]),
    ...[4, 6].flatMap((y) => [
      { kind: 'raised' as const, x: 0, y, w: 3, h: 1 },
      { kind: 'raised' as const, x: 18, y, w: 3, h: 1 },
    ]),
  ],
  look: {
    floor: { kind: 'carpet', a: '#3b4d5e', b: '#374858', c: '#2b3947', gloss: 0 },
    areas: [{ kind: 'parquet', a: '#a06a3c', b: '#935f34', c: '#5a3520', gloss: 0.6, x: 5, y: 10, w: 11, h: 4 }],
    path: { a: '#b8341f', edge: '#e0b25a', kind: 'runner' },
    wall: { a: '#b98a58', b: '#5a3520', trim: '#3d2414', height: 2.3 },
    windows: [
      { side: 'w', a: 1.6, b: 7.4, lo: 1.0, hi: 2.14, n: 4 },
      { side: 'e', a: 1.6, b: 7.4, lo: 1.0, hi: 2.14, n: 4 },
    ],
    doors: [
      { side: 'w', at: 9.5, w: 1.8, kind: 'double' },
      { side: 'e', at: 9.5, w: 1.8, kind: 'double' },
    ],
    day: [10, 19],
    lamps: 0.8,
  },
  decor: [
    // The stand: highest at the back.
    ...stand(6, 4, 0.62, 2, 3, 'tomato'),
    ...stand(11, 4, 0.62, 2, 3, 'tomato'),
    ...stand(0, 3, 0.4, 3, 2, 'mustard'),
    ...stand(18, 3, 0.4, 3, 2, 'mustard'),
    flat('banner', 6, 0, 9, 1, { text: 'ONE TEAM/ONE VERY LONG MEETING', size: 0.34 }),
    flat('spotlights', 1, 0, 4, 1),
    flat('spotlights', 16, 0, 4, 1),
    put('sound_desk', 9, 0, 3, 1),
    put('speaker', 5, 0),
    put('speaker', 15, 0),
    // The stage.
    put('footlights', 6, 13, 3, 1, 2),
    put('footlights', 12, 13, 3, 1, 2),
    put('spot_stand', 5, 12, 1, 1, 0, { ry: 60 }),
    put('spot_stand', 15, 12, 1, 1, 0, { ry: -60 }),
    put('speaker', 4, 12),
    put('speaker', 16, 12),
    put('lectern', 13, 11, 1, 1, 2),
    put('flipchart', 7, 11),
    put('flag', 0, 12),
    put('flag', 20, 12, 1, 1, 0, { c: 'petrol' }),
    put('plant_big', 1, 13),
    put('plant_big', 19, 13),
    put('bench', 0, 10, 3, 1),
    put('bench', 18, 10, 3, 1),
  ],
  pay: 0.85,
  waves: [
    'intern:14@0.62',
    'intern:11@0.61 + newhire:2@0.98',
    'guide:1@2.14 + intern:13@0.60',
    'newhire:8@0.95',
    'courier:20@0.22 + intern:15@0.57',
    'guide:1@2.06 + longcoat:5@1.20',
    'archivist:2@1.77 + intern:7@0.55',
    'courier:42@0.26x1.7',
    'guide:2@1.97 + newhire:14@0.86',
    'itguy:2@1.90 + longcoat:9@1.13',
    'ficus:11@0.79 + newhire:12@0.82',
    'guide:2@1.89 + sleepyhead:12@1.14',
    'safety:2@1.46 + oldhand:2@1.50 + intern:40@0.57x1.4',
    'speakerphone:2@1.37 + baker:2@1.83 + newhire:22@0.76',
    'courier:42@0.24x2.7 + ficus:13@0.70',
    'guide:3@1.77 + longcoat:17@1.01',
    'itguy:2@1.67 + archivist:2@1.39 + newhire:29@0.71',
    'baker:3@1.71 + courier:42@0.20x2.0 + intern:40@0.54x1.6',
    'guide:3@1.69 + safety:2@1.29 + newhire:32@0.77x1.3',
    'speakerphone:5@1.17 + longcoat:11@0.94 + courier:42@0.19x2.0',
    'guide:4@1.63 + archivist:2@1.24 + newhire:32@0.73x1.3',
    'repairguy:1@2.00 + intern:16@0.38 + guide:2@1.60',
  ],
};
