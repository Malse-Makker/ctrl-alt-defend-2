// What a floor is made of. The simulation reads the size, the walkway, the furniture that blocks
// building and sight, and the rules. Blender reads the same data to build the room (tools/export-levels.ts),
// so what you see and what counts can never drift apart.

export type Pt = readonly [number, number];
export type Block = 'junior' | 'medior' | 'senior';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** A piece of furniture on whole tiles. Blocks building; blocks sight if its prop is tall. */
export interface Decor extends Rect {
  p: string;
  /** Quarter turns clockwise seen from above. 0: the front faces the camera (south). */
  t?: 0 | 1 | 2 | 3;
  /** Options for the Blender builder (a colour, a word on a sign). */
  o?: Record<string, string | number>;
  /** Hangs on a wall or lies on the floor: does not block anything. */
  flat?: boolean;
  /** A worktop you may build on, this high. */
  top?: number;
}

export type Side = 'n' | 'e' | 's' | 'w';

/** A row of windows in a wall, from tile `a` to `b` along it, `lo` to `hi` above the floor. */
export interface WindowRow {
  side: Side;
  a: number;
  b: number;
  lo: number;
  hi: number;
  /** Panes in the row. */
  n: number;
}

export interface Opening {
  side: Side;
  /** Middle of the doorway along the wall. */
  at: number;
  w: number;
  kind: 'open' | 'double' | 'revolving' | 'lift' | 'boss' | 'home';
}

export interface FloorLook {
  kind: 'terrazzo' | 'carpet' | 'lino' | 'parquet' | 'concrete' | 'tiles' | 'raised';
  a: string;
  b: string;
  /** Third colour: grout, chips, stripes. */
  c: string;
  /** 0 is felt, 1 is a wet mirror: how much of the windows you see in the floor. */
  gloss: number;
}

/** A part of the floor in another material: the kitchen of a house, the other company. */
export interface FloorArea extends FloorLook, Rect {}

export interface RoomLook {
  floor: FloorLook;
  areas?: FloorArea[];
  path: { a: string; edge: string; kind: 'runner' | 'painted' | 'worn' };
  wall: { a: string; b: string; trim: string; height?: number };
  windows: WindowRow[];
  doors: Opening[];
  /** Hours on the clock at the first wave and when the boss is due. */
  day: readonly [number, number];
  /** How bright the lamps are at noon (0..1); after dark they are always on. */
  lamps?: number;
  /** No daylight at all (underground, server room). */
  indoor?: boolean;
}

/**
 * What is special about a piece of floor.
 * nobuild: nothing goes here. bay, desk: a place you may build where the level says `onlyIn`.
 * raised: towers reach further. cold: towers are slow. badwifi: DIGITAL towers are slow.
 * digital, physical, tacks: only those towers. lit: a lamp, on a floor that is dark.
 * boxes: moving boxes you can pay to clear. blinds: glass that closes. mirror: glass you can only
 * see through from the west. closed: a room towers do not reach into or out of.
 */
export type ZoneKind = 'nobuild' | 'bay' | 'desk' | 'raised' | 'cold' | 'badwifi' | 'digital' | 'physical' | 'tacks' | 'lit' | 'boxes' | 'blinds' | 'mirror' | 'closed';

/** Something that happens on a floor now and then. Times in seconds. */
export type HazardDef =
  /** The projector asks you to line up the picture; until you do, you cannot build. */
  | { kind: 'projector'; first: number; every: number; time: number; reward: number; warn: number }
  /** A crowd heads for lunch and everyone hurries. */
  | { kind: 'lunch'; first: number; every: number; time: number; swarm: string; haste: number }
  /** The connection drops: DIGITAL towers stop until you plug the cable back in. */
  | { kind: 'nointernet'; first: number; every: number; time: number; reward: number }
  /** Exhaust fumes over the route: towers in a cloud reach less far. */
  | { kind: 'smoke'; first: number; every: number; time: number; clouds: number; r: number; reach: number }
  /** A desk phone rings. Hang up for Coffee; let it ring and that desk is stuck on the call. */
  | { kind: 'phone'; first: number; every: number; time: number; reward: number; stuck: number }
  /** Everyone stands still, then everyone runs. */
  | { kind: 'firealarm'; first: number; every: number; freeze: number; rush: number; haste: number }
  /** The blinds of the glass room come down: no tower sees through. */
  | { kind: 'blinds'; first: number; every: number; time: number; warn: number }
  /** A form from HR. Until you sign it, you cannot upgrade. */
  | { kind: 'form'; first: number; every: number; time: number; reward: number }
  /** The cooling fails: the cold is gone, but the racks smoke. */
  | { kind: 'overheat'; first: number; every: number; time: number; clouds: number; r: number; reach: number }
  /** A pizza somewhere near the route. Take it for Coffee, and its spot is lit for a while. */
  | { kind: 'pizza'; first: number; every: number; time: number; reward: number; light: number; r: number };

export interface Zone extends Rect {
  kind: ZoneKind;
}

export interface LevelDef {
  id: number;
  name: string;
  block: Block;
  /** One line under the name on the lift panel. */
  tag: string;
  /** The rule of this floor, in one or two short sentences. */
  rule: string;
  w: number;
  h: number;
  /** Walkways in tile units; tile (x, y) has its middle at (x + .5, y + .5). All end at the desk. */
  paths: readonly (readonly Pt[])[];
  /** The side door bosses call people in through. */
  sideDoor?: readonly Pt[];
  desk: Pt;
  /** Which way people walk when they reach it: 0 east, 1 south, 2 west, 3 north. The chair is behind it. */
  deskTurn?: 0 | 1 | 2 | 3;
  decor: Decor[];
  zones?: Zone[];
  /** Building is only allowed inside zones of this kind. */
  onlyIn?: 'bay' | 'desk';
  /** Dark floor: towers outside a lit zone reach less far. */
  dark?: boolean;
  /** Who comes in, wave by wave: "intern:5@0.8 + newhire:2@1.2" is five Interns 0.8 s apart, then two New Hires. */
  waves: readonly string[];
  hazard?: HazardDef;
  /** Every wave uses all the doors at once. */
  allDoors?: boolean;
  /** This many empty flex desks are booked at the start of every wave. */
  booked?: number;
  /** The boss has been here before and comes back heavier. */
  bossHp?: number;
  /** What a colleague pays here compared with the first floors. Later floors are busier for the same money. */
  pay?: number;
  look: RoomLook;
  /** Things that move: placed by the game, not baked into the room. */
  movers?: { m: string; x: number; y: number; t?: 0 | 1 | 2 | 3 }[];
}
