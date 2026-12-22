import type { Decor, LevelDef } from '../level-types';
import { flat, put } from './put';

/** Rows of the stand: seats you cannot build on, and between them a wide step where you can. */
const stand = (x: number, w: number, from: number, y: number, rows: number, c: string): Decor[] =>
  Array.from({ length: rows * 2 }, (_, i) => {
    const up = from - i * 0.09;
    return i % 2 === 0 ? put('seats', x, y + i, w, 1, 0, { y: up, c }) : { ...put('tribune', x, y + i, w, 1, 0, { y: up }), top: up };
  });

/** Town Hall. Two streams down the sides of the stand, one stage, and you are on it. */
export const L9: LevelDef = {
  id: 9,
  name: 'Town Hall',
  block: 'medior',
  tag: 'The whole company, both doors',
  rule: 'Two entrances, both busy every wave. Towers on the wooden steps reach further. If the alarm goes, everybody runs.',
  w: 21,
  h: 14,
  paths: [
    [
      [-1.4, 1.5],
      [4.5, 1.5],
      [4.5, 9.5],
      [10.5, 9.5],
      [10.5, 10.9],
    ],
    [
      [22.4, 1.5],
      [16.5, 1.5],
      [16.5, 9.5],
      [10.5, 9.5],
      [10.5, 10.9],
    ],
  ],
  desk: [10, 11],
  deskTurn: 1,
  allDoors: true,
  bossHp: 1.8,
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
      { side: 'w', a: 4.2, b: 9.6, lo: 1.0, hi: 2.14, n: 4 },
      { side: 'e', a: 4.2, b: 9.6, lo: 1.0, hi: 2.14, n: 4 },
    ],
    doors: [
      { side: 'w', at: 1.5, w: 1.8, kind: 'double' },
      { side: 'e', at: 1.5, w: 1.8, kind: 'double' },
    ],
    day: [10, 19],
    lamps: 0.8,
  },
  decor: [
    // The stand: highest at the back.
    ...stand(6, 4, 0.62, 2, 3, 'tomato'),
    ...stand(11, 4, 0.62, 2, 3, 'tomato'),
    put('aisle', 10, 2, 1, 6, 0, { y: 0.62 }),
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
  waves: [
    'intern:20@0.40 + newhire:4@0.85 + chaser:6@0.18',
    'intern:16@0.40 + newhire:6@0.80 + coldcaller:2@1.00 + chaser:6@0.16',
    'chaser:20@0.13 + phonecaller:2@1.00 + newhire:6@0.80 + intern:8@0.40',
    'oldguard:1@1.60 + intern:14@0.40 + coldcaller:2@0.90 + chaser:6@0.16',
    'impersonator:5@0.70 + newhire:8@0.75 + phonecaller:2@0.90 + chaser:12@0.14',
    'boardmember:1@1.40 + coldcaller:3@0.85 + intern:20@0.38 + chaser:12@0.13',
    'oldguard:1@1.40 + chatterbox:2@1.40 + phonecaller:3@0.85 + requester:4@0.90 + intern:14@0.38',
    'chaser:48@0.09 + phonecaller:3@0.80 + newhire:12@0.70',
    'requester:5@0.90 + boardmember:2@1.30 + coldcaller:3@0.80 + impersonator:6@0.55 + chaser:22@0.11',
    'oldguard:2@1.30 + phonecaller:4@0.80 + coldcaller:4@0.80 + intern:24@0.34',
    'chaser:58@0.08 + newhire:14@0.60 + phonecaller:4@0.75 + chatterbox:2@1.40',
    'oldguard:2@1.20 + requester:6@0.85 + boardmember:2@1.20 + impersonator:6@0.50 + newhire:8@0.65',
    'boardmember:2@1.20 + phonecaller:6@0.70 + newhire:18@0.55 + chaser:44@0.08 + coldcaller:4@0.75',
    'oldguard:2@1.60 + phonecaller:6@0.65 + requester:7@0.85 + chaser:48@0.08 + coldcaller:4@0.75',
    'repairguy:1@2.00 + newhire:12@0.60 + chaser:24@0.10',
  ],
};
