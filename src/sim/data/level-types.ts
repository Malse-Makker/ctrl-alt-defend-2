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
  kind: 'open' | 'double' | 'revolving' | 'lift' | 'boss';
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

export interface RoomLook {
  floor: FloorLook;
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

export type ZoneKind = 'nobuild' | 'bay' | 'desk' | 'raised' | 'cold' | 'badwifi' | 'digital' | 'physical' | 'tacksonly' | 'dark' | 'boxes' | 'glass';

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
  decor: Decor[];
  zones?: Zone[];
  look: RoomLook;
  /** Things that move: placed by the game, not baked into the room. */
  movers?: { m: string; x: number; y: number; t?: 0 | 1 | 2 | 3 }[];
}
