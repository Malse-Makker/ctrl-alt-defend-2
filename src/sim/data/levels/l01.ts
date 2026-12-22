import type { LevelDef } from '../level-types';

/** Reception. Everyone comes in through the revolving door, round the counter and through the gates. */
export const L1: LevelDef = {
  id: 1,
  name: 'Reception',
  block: 'junior',
  tag: 'Everybody has to come past here',
  rule: 'Everyone stops at the gates to find their pass. That is a good moment to reply.',
  w: 22,
  h: 12,
  paths: [
    [
      [-1.4, 8.5],
      [5.5, 8.5],
      [5.5, 3.5],
      [11.5, 3.5],
      [11.5, 8.5],
      [17.5, 8.5],
      [17.5, 4.5],
      [19.4, 4.5],
    ],
  ],
  desk: [19, 4],
  look: {
    floor: { kind: 'terrazzo', a: '#cdbd9c', b: '#bcab88', c: '#b04a35', gloss: 0.75 },
    path: { a: '#0f5b5c', edge: '#c99a45', kind: 'runner' },
    wall: { a: '#d9cba9', b: '#7a4a2b', trim: '#54301b' },
    windows: [
      { side: 'n', a: 0.6, b: 5.4, lo: 0.55, hi: 2.15, n: 4 },
      { side: 'n', a: 14.2, b: 19.0, lo: 0.75, hi: 2.15, n: 4 },
      { side: 'w', a: 0.6, b: 5.6, lo: 0.4, hi: 2.15, n: 4 },
    ],
    doors: [{ side: 'w', at: 8.5, w: 1.9, kind: 'revolving' }],
    day: [8.75, 17.5],
  },
  movers: [
    { m: 'revolving', x: -0.35, y: 8.5 },
    { m: 'gate', x: 13.5, y: 8.5, t: 1 },
  ],
  decor: [
    // The waiting corner by the window.
    { p: 'rug_round', x: 1, y: 1, w: 3, h: 3, flat: true, o: { a: 'mustard', b: 'tomato' } },
    { p: 'sofa', x: 1, y: 0, w: 3, h: 1, o: { c: 'tomato' } },
    { p: 'armchair', x: 0, y: 2, w: 1, h: 1, t: 3, o: { c: 'mustard' } },
    { p: 'low_table', x: 2, y: 2, w: 1, h: 1 },
    { p: 'plant_big', x: 0, y: 0, w: 1, h: 1 },
    { p: 'globe_lamp', x: 4, y: 0, w: 1, h: 1 },
    { p: 'coat_stand', x: 0, y: 5, w: 1, h: 1 },
    { p: 'plant_big', x: 0, y: 6, w: 1, h: 1 },
    // The counter, with the wall of post behind it.
    { p: 'reception_desk', x: 7, y: 5, w: 3, h: 2 },
    { p: 'mail_slots', x: 7, y: 0, w: 4, h: 1 },
    { p: 'brochures', x: 6, y: 0, w: 1, h: 1 },
    { p: 'plant_snake', x: 11, y: 0, w: 1, h: 1 },
    { p: 'wall_word', x: 7, y: 0, w: 4, h: 1, flat: true, o: { text: 'RECEPTION' } },
    { p: 'pillar', x: 3, y: 5, w: 1, h: 1 },
    { p: 'pillar', x: 8, y: 9, w: 1, h: 1 },
    // Bottom of the lobby.
    { p: 'bench', x: 2, y: 11, w: 3, h: 1, t: 2 },
    { p: 'planter', x: 6, y: 11, w: 2, h: 1 },
    { p: 'sculpture', x: 10, y: 10, w: 1, h: 1 },
    { p: 'plant_big', x: 0, y: 11, w: 1, h: 1 },
    // The glass wall with the gates.
    { p: 'glass_wall', x: 13, y: 0, w: 1, h: 7 },
    { p: 'gate_post', x: 13, y: 7, w: 1, h: 1 },
    { p: 'gate_post', x: 13, y: 9, w: 1, h: 1, t: 2 },
    { p: 'glass_wall', x: 13, y: 10, w: 1, h: 2 },
    // The office side.
    { p: 'cabinets', x: 15, y: 0, w: 2, h: 1 },
    { p: 'cooler', x: 17, y: 0, w: 1, h: 1 },
    { p: 'telex', x: 18, y: 0, w: 1, h: 1 },
    { p: 'plant_big', x: 21, y: 0, w: 1, h: 1 },
    { p: 'globe_lamp', x: 21, y: 6, w: 1, h: 1 },
    { p: 'desk_island', x: 19, y: 8, w: 2, h: 2 },
    { p: 'plant_snake', x: 21, y: 11, w: 1, h: 1 },
    { p: 'cabinets', x: 15, y: 11, w: 2, h: 1, t: 2 },
    { p: 'wall_clock', x: 12, y: 0, w: 1, h: 1, flat: true },
  ],
};
