// Walkways: a polyline with rounded corners, measured in tiles. Plain arithmetic and square roots
// only, so every browser and the server get the same numbers.
import type { Pt } from './data/level-types';

export interface Ride {
  from: number;
  to: number;
  /** Seconds between stepping in and stepping out. */
  time: number;
}

export interface Track {
  /** x, y, dx, dy per sample, every STEP tiles. */
  readonly s: Float64Array;
  readonly len: number;
  /** Stretches nobody sees: in the lift. */
  readonly rides: readonly Ride[];
}

export const STEP = 0.05;
/** How much walkway a ride counts for. */
const RIDE = 2;
/** Where people are while nobody can see them: far outside the building. */
export const AWAY = -99;

/** The parts of a walkway you can see: a ride cuts it in two. */
export function legs(pts: readonly Pt[]): Pt[][] {
  const out: Pt[][] = [[]];
  for (const p of pts) {
    out[out.length - 1].push(p);
    if (p[2]) out.push([]);
  }
  return out.filter((l) => l.length > 1);
}

export function makeTrack(pts: readonly Pt[], r = 0.5): Track {
  // Corners become a quadratic curve that starts r before the corner and ends r after it.
  const out: [number, number][] = [[pts[0][0], pts[0][1]]];
  const push = (x: number, y: number): void => {
    out.push([x, y]);
  };
  const hidden: { j: number; time: number }[] = [];
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by, ride] = pts[i];
    const [cx, cy] = pts[i + 1];
    if (ride || pts[i - 1][2]) {
      push(bx, by);
      if (ride) hidden.push({ j: out.length - 1, time: ride });
      continue;
    }
    const l0 = Math.sqrt((bx - ax) * (bx - ax) + (by - ay) * (by - ay));
    const l1 = Math.sqrt((cx - bx) * (cx - bx) + (cy - by) * (cy - by));
    const k = Math.min(r, l0 / 2, l1 / 2);
    const sx = bx + ((ax - bx) / l0) * k;
    const sy = by + ((ay - by) / l0) * k;
    const ex = bx + ((cx - bx) / l1) * k;
    const ey = by + ((cy - by) / l1) * k;
    for (let j = 0; j <= 8; j++) {
      const t = j / 8;
      const u = 1 - t;
      // pulled a little to the corner, which is closer to a circle
      push(u * u * sx + 2 * u * t * bx + t * t * ex, u * u * sy + 2 * u * t * by + t * t * ey);
    }
  }
  push(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  const cum = [0];
  for (let i = 1; i < out.length; i++) {
    const dx = out[i][0] - out[i - 1][0];
    const dy = out[i][1] - out[i - 1][1];
    cum.push(cum[i - 1] + (hidden.some((h) => h.j === i - 1) ? RIDE : Math.sqrt(dx * dx + dy * dy)));
  }
  const rides = hidden.map((h) => ({ from: cum[h.j], to: cum[h.j + 1], time: h.time }));
  const len = cum[cum.length - 1];
  const n = Math.floor(len / STEP) + 2;
  const s = new Float64Array(n * 4);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const d = Math.min(len, i * STEP);
    while (j < cum.length - 2 && cum[j + 1] < d) j++;
    const seg = cum[j + 1] - cum[j] || 1;
    const t = (d - cum[j]) / seg;
    const dx = (out[j + 1][0] - out[j][0]) / seg;
    const dy = (out[j + 1][1] - out[j][1]) / seg;
    s[i * 4] = out[j][0] + (out[j + 1][0] - out[j][0]) * t;
    s[i * 4 + 1] = out[j][1] + (out[j + 1][1] - out[j][1]) * t;
    s[i * 4 + 2] = dx;
    s[i * 4 + 3] = dy;
    if (rides.some((r) => d > r.from && d < r.to)) s[i * 4] = s[i * 4 + 1] = AWAY;
  }
  return { s, len, rides };
}

export interface Spot {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export function trackAt(t: Track, d: number, out: Spot = { x: 0, y: 0, dx: 1, dy: 0 }): Spot {
  const f = Math.max(0, Math.min(t.len, d)) / STEP;
  const i = Math.min(t.s.length / 4 - 2, Math.floor(f));
  const k = f - i;
  const a = i * 4;
  const s = t.s;
  if (t.rides.length && (s[a] === AWAY || s[a + 4] === AWAY)) {
    // Half in the lift is still in front of it, or already out.
    const b = s[a] === AWAY ? a + 4 : a;
    out.x = s[b];
    out.y = s[b + 1];
    out.dx = s[b + 2];
    out.dy = s[b + 3];
    return out;
  }
  out.x = s[a] + (s[a + 4] - s[a]) * k;
  out.y = s[a + 1] + (s[a + 5] - s[a + 1]) * k;
  out.dx = s[a + 2] + (s[a + 6] - s[a + 2]) * k;
  out.dy = s[a + 3] + (s[a + 7] - s[a + 3]) * k;
  return out;
}
