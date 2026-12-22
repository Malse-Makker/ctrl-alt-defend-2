// Walkways: a polyline with rounded corners, measured in tiles. Plain arithmetic and square roots
// only, so every browser and the server get the same numbers.
import type { Pt } from './data/level-types';

export interface Track {
  /** x, y, dx, dy per sample, every STEP tiles. */
  readonly s: Float64Array;
  readonly len: number;
}

export const STEP = 0.05;

export function makeTrack(pts: readonly Pt[], r = 0.5): Track {
  // Corners become a quadratic curve that starts r before the corner and ends r after it.
  const out: [number, number][] = [[pts[0][0], pts[0][1]]];
  const push = (x: number, y: number): void => {
    out.push([x, y]);
  };
  for (let i = 1; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const [cx, cy] = pts[i + 1];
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
    cum.push(cum[i - 1] + Math.sqrt(dx * dx + dy * dy));
  }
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
  }
  return { s, len };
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
  out.x = s[a] + (s[a + 4] - s[a]) * k;
  out.y = s[a + 1] + (s[a + 5] - s[a + 1]) * k;
  out.dx = s[a + 2] + (s[a + 6] - s[a + 2]) * k;
  out.dy = s[a + 3] + (s[a + 7] - s[a + 3]) * k;
  return out;
}
