import type { Decor, LevelDef } from '../level-types';
import { flat, put } from './put';

/** A key of the big keyboard. Towers can stand on it. */
const key = (text: string, x: number, y: number, w: number, c: string, ink = 'ink'): Decor => ({ ...put('keycap', x, y, w, 3, 0, { text, c, ink }), top: 0.86 });

/** The desk behind the title: your own, as big as a building, with three keys on it. Not a floor of the game. */
export const TITLE: LevelDef = {
  id: 0,
  name: 'Your Desk',
  block: 'junior',
  tag: '',
  rule: '',
  w: 21,
  h: 13,
  paths: [
    [
      [0.4, 1.5],
      [18.5, 1.5],
      [18.5, 6.5],
      [1.5, 6.5],
      [1.5, 11.5],
      [17.2, 11.5],
    ],
  ],
  desk: [17, 11],
  look: {
    floor: { kind: 'carpet', a: '#1f6263', b: '#1c5c5d', c: '#154a4b', gloss: 0 },
    path: { a: '#e8b23c', edge: '#fbf0d2', kind: 'runner' },
    wall: { a: '#e6dcc3', b: '#6b4429', trim: '#4a2d1a' },
    open: true,
    windows: [],
    doors: [],
    day: [9, 18],
    lamps: 0.5,
  },
  decor: [
    flat('in_tray', 0, 0, 3, 3),
    key('Ctrl', 3, 3, 6, 'bone'),
    key('Alt', 10, 3, 5, 'bone'),
    key('Defend', 3, 8, 9, 'tomato', 'chalk'),
    key('2', 13, 8, 4, 'petrol', 'chalk'),
    put('giant_mug', 16, 3, 2, 3),
    flat('giant_pencil', 4, 12, 9, 1),
    flat('giant_clip', 19, 8, 2, 3),
    flat('giant_note', 18, 0, 3, 1),
  ],
  waves: ['intern:14@1.1', 'newhire:10@1.1', 'courier:14@1.1', 'longcoat:8@1.1', 'ficus:6@1.1 + baker:2@1.1', 'intern:20@0.6 + guide:2@1.1', 'archivist:4@1.1 + newhire:8@1.1', 'sleepyhead:6@1.1 + courier:10@1.1', 'safety:4@1.1 + oldhand:4@1.1', 'itguy:4@1.1 + intern:14@1.1', 'speakerphone:4@1.1 + newhire:12@1.1', 'courier:22@0.6 + baker:3@1.1', 'longcoat:14@1.1 + guide:3@1.1', 'ficus:14@1.1 + archivist:4@1.1', 'safety:6@1.1 + courier:18@1.1', 'oldhand:6@1.1 + newhire:20@0.6', 'intern:40@0.6', 'courier:30@0.6'],
};
