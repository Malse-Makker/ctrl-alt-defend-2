// The floor as the simulation sees it: which tiles are walkway, furniture or special, who can see
// what, and how much of the walkway a spot covers. Worked out once per level; the only thing that
// changes during a round is moving boxes being cleared.
import type { Crossing, LevelDef, ZoneKind } from './data/level-types';
import { TALL } from './data/props';
import { hyp } from './math';
import { makeTrack, trackAt, type Spot, type Track } from './path';
import { WALK_CLEAR } from './economy';

export const T = {
  block: 1,
  walk: 2,
  nobuild: 4,
  bay: 8,
  desk: 16,
  raised: 32,
  cold: 64,
  badwifi: 128,
  digital: 256,
  physical: 512,
  tacks: 1024,
  lit: 2048,
  boxes: 4096,
  blinds: 8192,
  mirror: 16384,
  tall: 32768,
  closed: 65536,
  motion: 131072,
} as const satisfies Record<ZoneKind | 'block' | 'walk' | 'tall', number>;

/** Sight is remembered per tile for every quarter tile of walkway. */
const GRAIN = 0.25;

export interface Gate {
  track: number;
  d: number;
  x: number;
  y: number;
  hold: number;
  /** One of a row: only every `of`th colleague stops here. */
  nr: number;
  of: number;
  buzz?: { time: number; mult: number };
}

/** A door in the walkway, or a car across it. */
export interface Cross {
  track: number;
  d: number;
  def: Crossing;
}

/** Seconds it takes to find your pass at a gate. */
export const GATE_HOLD = 0.4;

export interface Cover {
  /** Tiles of each walkway. */
  per: number[];
  /** Points on the walkway you reach, every quarter tile. */
  pts: { x: number; y: number }[];
  /** Tiles of walkway covered, and which part of all walkway that is. */
  tiles: number;
  share: number;
}

export class Board {
  readonly w: number;
  readonly h: number;
  /** The routes the waves take, then the boss's side door if there is one. */
  readonly tracks: Track[];
  readonly routes: number;
  readonly door: number | null;
  readonly tiles: Uint32Array;
  /** Height of the worktop on a tile you may build on. */
  readonly tops: Float32Array;
  readonly gates: Gate[] = [];
  readonly crossings: Cross[] = [];
  /** Per walkway, every quarter tile: how fast the floor itself moves you ahead. */
  readonly push: (Float32Array | null)[];
  /** Per tile of a belt that goes round: the tile before it, the tile after it and which belt. */
  readonly loops = new Map<number, { prev: number; next: number; every: number }>();
  /** The same belts as rows of tiles, in the order they go round. */
  readonly rings: { tiles: number[]; every: number }[] = [];
  /** Lamps that only burn while somebody walks there: the tiles of each. */
  readonly lamps: { x: number; y: number; w: number; h: number }[];
  /** Tiles with moving boxes, in reading order. */
  readonly boxes: number[] = [];
  readonly flex: number[] = [];
  private seen = new Map<number, Uint8Array>();
  private readonly spot: Spot = { x: 0, y: 0, dx: 1, dy: 0 };

  constructor(readonly level: LevelDef) {
    this.w = level.w;
    this.h = level.h;
    this.tracks = [...level.paths, ...(level.sideDoor ? [level.sideDoor] : [])].map((p) => makeTrack(p));
    this.routes = level.paths.length;
    this.door = level.sideDoor ? level.paths.length : null;
    this.tiles = new Uint32Array(this.w * this.h);
    this.tops = new Float32Array(this.w * this.h);
    for (const d of level.decor) {
      if (d.flat && d.top === undefined) continue;
      const f = d.top !== undefined ? 0 : T.block | (TALL.has(d.p) ? T.tall : 0);
      this.mark(d.x, d.y, d.w, d.h, f);
      if (d.top !== undefined) this.each(d.x, d.y, d.w, d.h, (i) => (this.tops[i] = d.top!));
    }
    for (const z of level.zones ?? []) {
      this.mark(z.x, z.y, z.w, z.h, T[z.kind]);
      if (z.top) this.each(z.x, z.y, z.w, z.h, (i) => (this.tops[i] = z.top!));
    }
    // Your desk, and the chair behind it.
    this.mark(level.desk[0], level.desk[1], 1, 1, T.block);
    const [cx, cy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][level.deskTurn ?? 0];
    this.mark(level.desk[0] + cx, level.desk[1] + cy, 1, 1, T.block);
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        // Whatever stands on the walkway (a gate) never hides the people walking through it.
        if (this.tracks.some((t) => this.distTo(t, x + 0.5, y + 0.5) < WALK_CLEAR)) this.tiles[i] = (this.tiles[i] | T.walk) & ~T.tall;
        if (this.tiles[i] & T.boxes) {
          this.boxes.push(i);
          this.tiles[i] |= T.tall;
        }
        if (this.tiles[i] & T.desk) this.flex.push(i);
      }
    }
    for (const m of level.movers ?? []) {
      if (m.m !== 'gate') continue;
      this.tracks.forEach((t, track) => {
        const near = this.nearest(t, m.x, m.y);
        if (near.gap < 0.4) this.gates.push({ track, d: near.d, x: m.x, y: m.y, hold: GATE_HOLD, nr: 0, of: 1 });
      });
    }
    for (const s of level.stops ?? []) {
      s.at.forEach(([x, y], nr) =>
        this.tracks.forEach((t, track) => {
          const near = this.nearest(t, x, y);
          if (near.gap < 0.4) this.gates.push({ track, d: near.d, x, y, hold: s.hold, nr, of: s.at.length, buzz: s.buzz });
        }),
      );
    }
    for (const def of level.crossings ?? []) {
      for (const [x, y] of def.at) {
        this.tracks.forEach((t, track) => {
          const near = this.nearest(t, x, y);
          if (near.gap < 0.4) this.crossings.push({ track, d: near.d, def });
        });
      }
    }
    for (const c of level.carousels ?? []) {
      const ring: number[] = [];
      for (let x = c.x; x < c.x + c.w - 1; x++) ring.push(c.y * this.w + x);
      for (let y = c.y; y < c.y + c.h - 1; y++) ring.push(y * this.w + c.x + c.w - 1);
      for (let x = c.x + c.w - 1; x > c.x; x--) ring.push((c.y + c.h - 1) * this.w + x);
      for (let y = c.y + c.h - 1; y > c.y; y--) ring.push(y * this.w + c.x);
      if (c.back) ring.reverse();
      this.rings.push({ tiles: ring, every: c.every });
      ring.forEach((i, k) => this.loops.set(i, { prev: ring[(k + ring.length - 1) % ring.length], next: ring[(k + 1) % ring.length], every: c.every }));
    }
    this.push = this.tracks.map((t) => {
      if (!level.belts) return null;
      const row = new Float32Array(Math.ceil(t.len / GRAIN) + 2);
      let any = false;
      for (let i = 0; i < row.length; i++) {
        const p = trackAt(t, i * GRAIN, this.spot);
        for (const b of level.belts) {
          if (p.x < b.x || p.y < b.y || p.x > b.x + b.w || p.y > b.y + b.h) continue;
          const along = p.dx * DIRS[b.to][0] + p.dy * DIRS[b.to][1];
          if (along * along < 0.25) continue;
          row[i] = along * b.v;
          any = true;
        }
      }
      return any ? row : null;
    });
    this.lamps = (level.zones ?? []).filter((z) => z.kind === 'motion');
  }

  /** How fast the floor moves you ahead here (minus: back). */
  belt(track: number, d: number): number {
    const row = this.push[track];
    return row ? row[Math.round(d / GRAIN)] : 0;
  }

  /** Does this tile turn with the table? */
  turns(tx: number, ty: number): boolean {
    const t = this.level.turn;
    if (!t || tx < t.x || ty < t.y || tx >= t.x + t.n || ty >= t.y + t.n) return false;
    const e = (t.n - (t.still ?? 0)) / 2;
    return !t.still || tx < t.x + e || ty < t.y + e || tx >= t.x + t.n - e || ty >= t.y + t.n - e;
  }

  private each(x: number, y: number, w: number, h: number, f: (i: number) => void): void {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) f(j * this.w + i);
  }

  private mark(x: number, y: number, w: number, h: number, flag: number): void {
    this.each(x, y, w, h, (i) => (this.tiles[i] |= flag));
  }

  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  /** Is this point on the floor, or still outside the door? */
  onFloor(p: { x: number; y: number }): boolean {
    return p.x >= 0 && p.y >= 0 && p.x <= this.w && p.y <= this.h;
  }

  at(tx: number, ty: number): number {
    return this.inside(tx, ty) ? this.tiles[ty * this.w + tx] : T.block;
  }

  has(tx: number, ty: number, flag: number): boolean {
    return this.inside(tx, ty) && (this.tiles[ty * this.w + tx] & flag) !== 0;
  }

  private nearest(t: Track, x: number, y: number): { d: number; gap: number } {
    let d = 0;
    let gap = Infinity;
    for (let k = 0; k <= t.len; k += 0.05) {
      const p = trackAt(t, k, this.spot);
      const g = hyp(p.x - x, p.y - y);
      if (g < gap) {
        gap = g;
        d = k;
      }
    }
    return { d, gap };
  }

  distTo(t: Track, x: number, y: number): number {
    let best = Infinity;
    for (let i = 0; i < t.s.length; i += 4) {
      const dx = t.s[i] - x;
      const dy = t.s[i + 1] - y;
      const q = dx * dx + dy * dy;
      if (q < best) best = q;
    }
    return Math.sqrt(best);
  }

  walkDistance(x: number, y: number): number {
    return Math.min(...this.tracks.map((t) => this.distTo(t, x, y)));
  }

  /** A stack of boxes is gone: that tile is ordinary floor from now on. */
  open(i: number): void {
    this.tiles[i] &= ~(T.boxes | T.tall | T.block | T.digital | T.physical);
    this.seen.clear();
  }

  /** Can somebody at a see somebody at b? */
  sight(ax: number, ay: number, bx: number, by: number, blinds: boolean): boolean {
    const n = Math.ceil(hyp(bx - ax, by - ay) / 0.2);
    const stop = T.tall | (blinds ? T.blinds : 0) | (bx <= ax ? T.mirror : 0);
    for (let i = 1; i < n; i++) {
      const k = i / n;
      if (this.at(Math.floor(ax + (bx - ax) * k), Math.floor(ay + (by - ay) * k)) & stop) return false;
    }
    return true;
  }

  /** The same from the middle of a tile to a place on a walkway, remembered. */
  sees(tx: number, ty: number, track: number, d: number, blinds: boolean): boolean {
    const key = ((ty * this.w + tx) * 8 + track) * 2 + (blinds ? 1 : 0);
    const t = this.tracks[track];
    let row = this.seen.get(key);
    if (!row) {
      row = new Uint8Array(Math.ceil(t.len / GRAIN) + 2);
      this.seen.set(key, row);
    }
    const i = Math.max(0, Math.round(Math.min(d, t.len) / GRAIN));
    if (row[i] === 0) {
      const p = trackAt(t, i * GRAIN, this.spot);
      row[i] = this.sight(tx + 0.5, ty + 0.5, p.x, p.y, blinds) ? 2 : 1;
    }
    return row[i] === 2;
  }

  /** Does a tower here work on somebody there? A closed room keeps the two apart. */
  sameRoom(ax: number, ay: number, bx: number, by: number): boolean {
    return this.has(Math.floor(ax), Math.floor(ay), T.closed) === this.has(Math.floor(bx), Math.floor(by), T.closed);
  }

  /** What a tower on this tile covers of the walkway. */
  cover(tx: number, ty: number, range: number, o: { sight: boolean; anywhere?: boolean; blinds?: boolean; door?: boolean }): Cover {
    const pts: Cover['pts'] = [];
    const per = this.tracks.map(() => 0);
    let all = 0;
    const x = tx + 0.5;
    const y = ty + 0.5;
    this.tracks.forEach((t, track) => {
      if (track >= this.routes && !o.door) return;
      for (let d = 0; d <= t.len; d += GRAIN) {
        const p = trackAt(t, d, this.spot);
        if (!this.onFloor(p)) continue;
        all++;
        if (hyp(p.x - x, p.y - y) > range) continue;
        if (!o.anywhere && !this.sameRoom(x, y, p.x, p.y)) continue;
        if (o.sight && !this.sees(tx, ty, track, d, o.blinds ?? false)) continue;
        pts.push({ x: p.x, y: p.y });
        per[track] += GRAIN;
      }
    });
    return { pts, per, tiles: pts.length * GRAIN, share: all ? pts.length / all : 0 };
  }

  /** Straight ahead from a tile until a tall thing or the edge of the floor. */
  lane(tx: number, ty: number, dir: number, max: number): number {
    const [dx, dy] = DIRS[dir];
    const x = tx + 0.5;
    const y = ty + 0.5;
    let room = dx > 0 ? this.w - x : dx < 0 ? x : dy > 0 ? this.h - y : y;
    for (let k = 0.5; k < room; k += 0.25) {
      if (this.has(Math.floor(x + dx * k), Math.floor(y + dy * k), T.tall)) {
        room = k;
        break;
      }
    }
    return Math.max(0, Math.min(max, room - 0.3));
  }
}

/** East, south, west, north. */
export const DIRS: readonly (readonly [number, number])[] = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];

/** From one place to another, in tiles. */
export type Line = readonly [number, number, number, number];

/** How far somebody is from a cord on the floor. */
export function offCord([x1, y1, x2, y2]: Line, p: { x: number; y: number }): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l = dx * dx + dy * dy;
  const k = l > 0 ? Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / l)) : 0;
  return hyp(p.x - x1 - dx * k, p.y - y1 - dy * k);
}

export function inLane(x: number, y: number, dir: number, length: number, p: { x: number; y: number }, wide = 0.55): boolean {
  const [dx, dy] = DIRS[dir];
  const ax = p.x - x;
  const ay = p.y - y;
  const along = ax * dx + ay * dy;
  return along > 0.3 && along <= length + 0.3 && Math.abs(ax * dy - ay * dx) <= wide;
}
