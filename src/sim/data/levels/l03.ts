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
  waves: [
    'intern:10@0.70 + newhire:2@1.20',
    'intern:13@0.65 + newhire:3@1.10',
    'chaser:12@0.22 + intern:9@0.60 + newhire:2@1.00',
    'intern:8@0.60 + newhire:6@1.00',
    'oldguard:1@2.00 + intern:6@0.65 + newhire:1@1.00',
    'chaser:16@0.18 + intern:8@0.60 + newhire:4@1.00',
    'intern:10@0.55 + newhire:4@1.00 + requester:2@1.50 + chaser:2@0.20',
    'oldguard:1@2.00 + chaser:20@0.14 + newhire:1@1.00',
    'chaser:27@0.13 + newhire:6@0.90',
    'intern:13@0.50 + newhire:4@0.95 + oldguard:1@2.00',
    'chaser:34@0.11 + requester:4@1.40',
    'oldguard:2@1.80 + intern:14@0.50 + chaser:2@0.20',
    'chaser:30@0.11 + newhire:7@0.90 + requester:2@1.40 + intern:2@0.50',
    'intern:16@0.45 + oldguard:2@1.70 + newhire:1@0.90 + chaser:6@0.15',
    'chaser:40@0.10 + newhire:8@0.85 + intern:3@0.50 + requester:2@1.30',
    'oldguard:2@1.60 + requester:4@1.20 + intern:14@0.45',
    'chaser:36@0.10 + intern:18@0.42 + newhire:8@0.80 + requester:2@1.20',
    'oldguard:3@1.50 + chaser:18@0.10 + requester:3@1.20',
    'intern:20@0.40 + newhire:10@0.75 + oldguard:2@1.50 + chaser:10@0.12',
    'chaser:44@0.09 + oldguard:3@1.40 + requester:4@1.10',
    'presenter:1@2.00 + chaser:12@0.14',
  ],
};
