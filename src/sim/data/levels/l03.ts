import type { Decor, LevelDef, Zone } from '../level-types';
import { arc, flat, put } from './put';

/** The middle of the hall: everything is a circle round the stage. */
const [CX, CY] = [11, 2];
const STEP = 0.3;
const BACK = 0.6;

/** Every tile of the hall: the steps between the two aisles, the back rows, the floor in front of the stage. */
const HALL: { x: number; y: number; r: number; a: number }[] = [];
for (let y = 3; y < 12; y++) for (let x = 0; x < 22; x++) HALL.push({ x, y, r: Math.hypot(x + 0.5 - CX, y + 0.5 - CY), a: (Math.atan2(y + 0.5 - CY, x + 0.5 - CX) * 180) / Math.PI });
const step = HALL.filter((t) => t.r > 5.85 && t.r < 7.65);
const back = HALL.filter((t) => t.r > 9.6);
const zones: Zone[] = [
  ...step.map(({ x, y }): Zone => ({ kind: 'raised', x, y, w: 1, h: 1, top: STEP })),
  ...back.map(({ x, y }): Zone => ({ kind: 'raised', x, y, w: 1, h: 1, top: BACK })),
  ...HALL.filter((t) => (t.r >= 4.35 && t.r <= 5.85) || (t.r >= 7.65 && t.r <= 9.6)).map(({ x, y }): Zone => ({ kind: 'nobuild', x, y, w: 1, h: 1 })),
];
/** Folding chairs in blocks, with room for towers between them. */
const seat = (up: number, c: string) => (t: (typeof HALL)[number]): Decor => put('fold_seat', t.x, t.y, 1, 1, 0, { up, c, a: Math.round(270 - t.a) });
const seats = [
  ...step.filter((t) => (t.a > 22 && t.a < 48) || (t.a > 80 && t.a < 100) || (t.a > 132 && t.a < 158)).map(seat(STEP, 'tomato')),
  ...back.filter((t) => t.y < 11 && ((t.a > 30 && t.a < 47) || (t.a > 133 && t.a < 150))).map(seat(BACK, 'mustard')),
];

/** Presentation Room. Round the back row, along the front, and round the first rows to where you are standing. */
export const L3: LevelDef = {
  id: 3,
  name: 'Presentation Room',
  block: 'junior',
  tag: 'Nobody closed their laptop',
  rule: 'From the steps your towers see further. The projector cuts out now and then, and until you line it up you cannot build.',
  w: 22,
  h: 12,
  paths: [[[-1.4, 2.5], [2.5, 2.5], ...arc(CX, CY, 8.5, 165, 15, 10), [19.5, 2.5], [16, 2.5], ...arc(CX, CY, 5, 15, 165, 8), [6, 2.5], [9.6, 2.5]]],
  sideDoor: [[23.4, 2.5], [16, 2.5], ...arc(CX, CY, 5, 15, 165, 8), [6, 2.5], [9.6, 2.5]],
  desk: [10, 2],
  hazard: { kind: 'projector', first: 45, every: 40, time: 10, reward: 5, warn: 3 },
  zones,
  look: {
    floor: { kind: 'carpet', a: '#74332b', b: '#6a2d26', c: '#54211c', gloss: 0.05 },
    areas: [{ kind: 'parquet', a: '#a5713f', b: '#986536', c: '#5a3520', gloss: 0.7, x: 6, y: 0, w: 10, h: 6 }],
    path: { a: '#b27826', edge: '#5a3018', kind: 'runner' },
    wall: { a: '#c79c68', b: '#5a3520', trim: '#3d2414' },
    windows: [
      { side: 'w', a: 4.6, b: 10.6, lo: 1.1, hi: 2.12, n: 5 },
      { side: 'e', a: 4.6, b: 10.6, lo: 1.1, hi: 2.12, n: 5 },
    ],
    doors: [
      { side: 'w', at: 2.5, w: 1.8, kind: 'double' },
      { side: 'e', at: 2.5, w: 1.6, kind: 'boss' },
    ],
    day: [9, 17],
    lamps: 0.6,
  },
  decor: [
    flat('terrace', 0, 3, 22, 9, { cz: -5.5, r0: 5.62, r1: 7.88, h: STEP, a0: 11, c: 'tomato_d' }),
    flat('terrace', 0, 3, 22, 9, { cz: -5.5, r0: 9.12, r1: 0, h: BACK, a0: 9, c: 'petrol_d' }),
    ...seats,
    flat('screen_wall', 7, 0, 8, 1, { text: 'ANY QUESTIONS?' }),
    put('stage_curtain', 6, 0),
    put('stage_curtain', 15, 0),
    put('speaker', 5, 0),
    put('speaker', 16, 0),
    put('lectern', 13, 2),
    put('projector_cart', 11, 4),
    put('flag', 4, 0),
    put('flag', 17, 0, 1, 1, 0, { c: 'petrol' }),
    put('cabinets', 1, 0, 2, 1, 0, { c: 'petrol' }),
    put('credenza', 18, 0, 3, 1, 0, { on: 'trophies' }),
    put('plant_big', 0, 0),
    put('plant_big', 21, 0),
    // The last row: whoever films it, and whoever has to leave early.
    put('camera_stand', 10, 11),
    put('plant_big', 0, 11, 1, 1, 0, { up: BACK }),
    put('plant_big', 21, 11, 1, 1, 0, { up: BACK }),
    put('globe_lamp', 0, 4, 1, 1, 0, { up: BACK }),
    put('globe_lamp', 21, 4, 1, 1, 0, { up: BACK }),
    put('coat_stand', 0, 7, 1, 1, 0, { up: BACK }),
  ],
  pay: 0.5,
  bossHp: 0.85,
  waves: [
    'intern:12@0.62 + newhire:2@1.00',
    'courier:8@0.23 + intern:6@0.61',
    'newhire:2@0.96 + intern:6@0.60',
    'safety:1@1.71 + intern:4@0.58',
    'courier:19@0.22',
    'longcoat:3@1.20 + intern:17@0.56',
    'safety:2@1.62 + newhire:5@0.89',
    'sleepyhead:2@1.22 + intern:13@0.54',
    'courier:36@0.19 + newhire:5@0.85',
    'safety:3@1.53 + intern:28@0.51',
    'longcoat:5@1.10 + courier:40@0.18',
    'safety:3@1.47x1.06 + newhire:4@0.79x1.06',
    'courier:42@0.17x2.71',
    'sleepyhead:20@1.07 + longcoat:22@1.04',
    'safety:14@1.38x1.10 + courier:42@0.16x1.10',
    'longcoat:14@1.00 + newhire:28@0.71',
    'courier:42@0.14x1.09 + sleepyhead:20@1.00x1.09',
    'safety:14@1.29 + longcoat:10@0.96',
    'newhire:32@0.66x1.67 + courier:26@0.13x1.67 + sleepyhead:20@0.95x1.67',
    'safety:14@1.23x1.14 + longcoat:24@0.92x1.14 + courier:40@0.13x1.14',
    'presenter:1@2.00 + intern:12@0.38',
  ],
};
