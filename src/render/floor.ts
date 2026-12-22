// Draws the floor of a room on a canvas: the material, the walkway and its edge. Alpha is how
// polished each spot is, so a carpet never mirrors the windows.
import * as THREE from 'three';
import type { LevelDef, Pt } from '../sim/data/level-types';

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const hex = (c: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
export const shadeHex = (c: string, k: number): string => {
  const [r, g, b] = hex(c);
  const f = (x: number): number => Math.max(0, Math.min(255, Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};

/** A walkway as a smooth line with rounded corners. */
export function trace(c: CanvasRenderingContext2D, pts: readonly Pt[], s: number, r: number): void {
  c.beginPath();
  c.moveTo(pts[0][0] * s, pts[0][1] * s);
  for (let i = 1; i < pts.length - 1; i++) c.arcTo(pts[i][0] * s, pts[i][1] * s, pts[i + 1][0] * s, pts[i + 1][1] * s, r * s);
  const e = pts[pts.length - 1];
  c.lineTo(e[0] * s, e[1] * s);
}

export function drawFloor(L: LevelDef, px: number): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = L.w * px;
  cv.height = L.h * px;
  const c = cv.getContext('2d')!;
  const f = L.look.floor;
  const R = rng(L.id * 977 + 13);
  c.fillStyle = f.a;
  c.fillRect(0, 0, cv.width, cv.height);
  const W = cv.width;
  const H = cv.height;

  if (f.kind === 'terrazzo') {
    for (let i = 0; i < L.w * L.h * 34; i++) {
      const x = R() * W;
      const y = R() * H;
      const r = (0.012 + R() * R() * 0.05) * px;
      const k = R();
      c.fillStyle = k < 0.34 ? f.b : k < 0.58 ? shadeHex(f.a, -0.22) : k < 0.74 ? f.c : k < 0.86 ? '#5d7f78' : k < 0.93 ? '#d8a84a' : '#f7f1e2';
      c.globalAlpha = 0.5 + R() * 0.4;
      c.beginPath();
      const n = 4 + Math.floor(R() * 3);
      const a0 = R() * 6.3;
      for (let j = 0; j < n; j++) {
        const a = a0 + (j / n) * 6.283;
        const q = r * (0.6 + R() * 0.6);
        c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
      }
      c.fill();
    }
    c.globalAlpha = 1;
    // brass strips every other tile
    c.strokeStyle = 'rgba(166,124,58,0.55)';
    c.lineWidth = Math.max(1, px * 0.016);
    for (let x = 2; x < L.w; x += 2) line(c, x * px, 0, x * px, H);
    for (let y = 2; y < L.h; y += 2) line(c, 0, y * px, W, y * px);
  } else if (f.kind === 'carpet' || f.kind === 'raised') {
    for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
      c.fillStyle = (x + y) % 2 ? f.a : f.b;
      c.fillRect(x * px, y * px, px, px);
      c.fillStyle = 'rgba(0,0,0,0.05)';
      const vert = (x + y) % 2 === 0;
      for (let k = 0; k < 12; k++) vert ? c.fillRect((x + k / 12) * px, y * px, px / 26, px) : c.fillRect(x * px, (y + k / 12) * px, px, px / 26);
      if (f.kind === 'raised') {
        c.strokeStyle = f.c;
        c.lineWidth = px * 0.03;
        c.strokeRect((x + 0.015) * px, (y + 0.015) * px, px * 0.97, px * 0.97);
      }
    }
  } else if (f.kind === 'parquet') {
    const u = px / 4;
    for (let y = -4; y < L.h * 4 + 4; y++) for (let x = -4; x < L.w * 4 + 4; x++) {
      const m = (((x + y) % 4) + 4) % 4;
      if (m !== 0 && m !== 2) continue;
      const base = R() < 0.5 ? f.a : f.b;
      c.fillStyle = shadeHex(base, (R() - 0.5) * 0.16);
      if (m === 0) c.fillRect(x * u, y * u, u * 2 - 1, u - 1);
      else c.fillRect(x * u, y * u - u, u - 1, u * 2 - 1);
    }
  } else if (f.kind === 'tiles' || f.kind === 'lino') {
    const n = f.kind === 'tiles' ? 2 : 1;
    const u = px / n;
    for (let y = 0; y < L.h * n; y++) for (let x = 0; x < L.w * n; x++) {
      c.fillStyle = shadeHex((x + y) % 2 ? f.a : f.b, (R() - 0.5) * 0.05);
      c.fillRect(x * u, y * u, u, u);
    }
    c.strokeStyle = f.c;
    c.lineWidth = Math.max(1, px * 0.014);
    for (let x = 0; x <= L.w * n; x++) line(c, x * u, 0, x * u, H);
    for (let y = 0; y <= L.h * n; y++) line(c, 0, y * u, W, y * u);
  } else {
    for (let i = 0; i < L.w * L.h * 14; i++) {
      c.fillStyle = R() < 0.5 ? f.b : shadeHex(f.a, (R() - 0.5) * 0.12);
      c.globalAlpha = 0.08 + R() * 0.1;
      c.beginPath();
      c.ellipse(R() * W, R() * H, (0.05 + R() * 0.5) * px, (0.03 + R() * 0.25) * px, R() * 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }

  // The walkway. Same line three times: shadow, edge, runner.
  const walk = L.look.path;
  const all = [...L.paths, ...(L.sideDoor ? [L.sideDoor] : [])];
  c.lineCap = 'butt';
  c.lineJoin = 'round';
  const stroke = (w: number, style: string, r = 0.5): void => {
    c.strokeStyle = style;
    c.lineWidth = w * px;
    for (const p of all) {
      trace(c, p, px, r);
      c.stroke();
    }
  };
  stroke(1.0, 'rgba(20,16,10,0.25)');
  stroke(0.95, walk.edge);
  stroke(0.86, walk.a);
  if (walk.kind === 'runner') {
    stroke(0.7, shadeHex(walk.a, 0.13));
    stroke(0.66, walk.a);
    // woven chevrons, all pointing at your desk
    c.fillStyle = shadeHex(walk.a, 0.1);
    for (const p of all) along(p, 0.5, (x, y, a) => {
      c.save();
      c.translate(x * px, y * px);
      c.rotate(a);
      c.globalAlpha = 0.6;
      c.beginPath();
      const k = px * 0.13;
      c.moveTo(-k, -k * 1.5);
      c.lineTo(-k * 0.1, -k * 1.5);
      c.lineTo(k * 0.9, 0);
      c.lineTo(-k * 0.1, k * 1.5);
      c.lineTo(-k, k * 1.5);
      c.lineTo(0, 0);
      c.fill();
      c.restore();
    });
  } else if (walk.kind === 'painted') {
    c.setLineDash([px * 0.3, px * 0.25]);
    stroke(0.05, walk.edge);
    c.setLineDash([]);
  }
  c.globalAlpha = 1;

  // Polish goes into alpha: the walkway is matte, the rest as the look says.
  const img = c.getImageData(0, 0, W, H);
  const mk = document.createElement('canvas');
  mk.width = W;
  mk.height = H;
  const m = mk.getContext('2d')!;
  m.fillStyle = '#fff';
  m.fillRect(0, 0, W, H);
  m.strokeStyle = walk.kind === 'runner' ? '#101010' : '#909090';
  m.lineWidth = 0.95 * px;
  for (const p of all) {
    trace(m, p, px, 0.5);
    m.stroke();
  }
  const mm = m.getImageData(0, 0, W, H).data;
  for (let i = 0; i < mm.length; i += 4) {
    const g = ((i >> 2) * 2654435761) >>> 24;
    const n = (g / 255 - 0.5) * 7;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
    img.data[i + 3] = Math.max(2, mm[i]);
  }
  const t = new THREE.DataTexture(new Uint8Array(img.data.buffer), W, H, THREE.RGBAFormat) as unknown as THREE.CanvasTexture;
  t.flipY = true;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function line(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): void {
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
}

export function along(p: readonly Pt[], step: number, f: (x: number, y: number, a: number) => void): void {
  for (let i = 0; i < p.length - 1; i++) {
    const dx = p[i + 1][0] - p[i][0];
    const dy = p[i + 1][1] - p[i][1];
    const n = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    for (let d = step; d < n - step * 0.7; d += step) f(p[i][0] + (dx / n) * d, p[i][1] + (dy / n) * d, a);
  }
}
