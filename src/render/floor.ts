// Draws the floor of a room on a canvas: the material, the walkway and its edge. Alpha is how
// polished each spot is, so a carpet never mirrors the windows.
import * as THREE from 'three';
import type { FloorLook, LevelDef, Pt } from '../sim/data/level-types';
import { legs } from '../sim/path';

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

/** One material over a rectangle, from tile (X, Y), W by H tiles. */
function paint(c: CanvasRenderingContext2D, f: FloorLook, X: number, Y: number, LW: number, LH: number, px: number, R: () => number): void {
  const W = LW * px;
  const H = LH * px;
  c.save();
  c.translate(X * px, Y * px);
  c.beginPath();
  c.rect(0, 0, W, H);
  c.clip();
  c.fillStyle = f.a;
  c.fillRect(0, 0, W, H);

  if (f.kind === 'terrazzo') {
    for (let i = 0; i < LW * LH * 34; i++) {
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
    for (let x = 2; x < LW; x += 2) line(c, x * px, 0, x * px, H);
    for (let y = 2; y < LH; y += 2) line(c, 0, y * px, W, y * px);
  } else if (f.kind === 'carpet' || f.kind === 'raised') {
    for (let x = 0; x < LW; x++) for (let y = 0; y < LH; y++) {
      c.fillStyle = (x + y) % 2 ? f.a : f.b;
      c.fillRect(x * px, y * px, px + 1, px + 1);
      c.fillStyle = 'rgba(0,0,0,0.05)';
      const vert = (x + y) % 2 === 0;
      for (let k = 0; k < 12; k++) vert ? c.fillRect((x + k / 12) * px, y * px, px / 26, px) : c.fillRect(x * px, (y + k / 12) * px, px, px / 26);
      if (f.kind === 'raised') {
        c.strokeStyle = f.c;
        c.lineWidth = px * 0.03;
        c.strokeRect((x + 0.015) * px, (y + 0.015) * px, px * 0.97, px * 0.97);
        // perforated tiles where the cold comes up
        if (R() < 0.3) {
          c.fillStyle = 'rgba(8,16,20,0.4)';
          for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
            c.beginPath();
            c.arc((x + 0.2 + i * 0.12) * px, (y + 0.2 + j * 0.12) * px, px * 0.028, 0, 7);
            c.fill();
          }
        }
      }
    }
  } else if (f.kind === 'parquet') {
    const u = px / 4;
    for (let y = -4; y < LH * 4 + 4; y++) for (let x = -4; x < LW * 4 + 4; x++) {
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
    for (let y = 0; y < LH * n; y++) for (let x = 0; x < LW * n; x++) {
      c.fillStyle = shadeHex((x + y) % 2 ? f.a : f.b, (R() - 0.5) * 0.05);
      c.fillRect(x * u, y * u, u + 1, u + 1);
    }
    if (f.kind === 'lino') {
      // marbled, like the real thing
      for (let i = 0; i < LW * LH * 9; i++) {
        c.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.05)';
        c.lineWidth = (0.01 + R() * 0.02) * px;
        const x = R() * W;
        const y = R() * H;
        const a = -0.5 + R() * 0.5;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + Math.cos(a) * 0.2 * px, y + Math.sin(a) * 0.3 * px, x + Math.cos(a) * 0.5 * px, y + Math.sin(a) * 0.4 * px);
        c.stroke();
      }
    }
    c.strokeStyle = f.c;
    c.lineWidth = Math.max(1, px * 0.014);
    for (let x = 0; x <= LW * n; x++) line(c, x * u, 0, x * u, H);
    for (let y = 0; y <= LH * n; y++) line(c, 0, y * u, W, y * u);
  } else {
    for (let i = 0; i < LW * LH * 14; i++) {
      c.fillStyle = R() < 0.5 ? f.b : shadeHex(f.a, (R() - 0.5) * 0.12);
      c.globalAlpha = 0.08 + R() * 0.1;
      c.beginPath();
      c.ellipse(R() * W, R() * H, (0.05 + R() * 0.5) * px, (0.03 + R() * 0.25) * px, R() * 3, 0, 7);
      c.fill();
    }
    // joints and a few tyre marks
    c.globalAlpha = 1;
    c.strokeStyle = shadeHex(f.a, -0.18);
    c.lineWidth = px * 0.025;
    for (let x = 6; x < LW; x += 6) line(c, x * px, 0, x * px, H);
    for (let y = 5; y < LH; y += 5) line(c, 0, y * px, W, y * px);
  }
  c.restore();
  c.globalAlpha = 1;
}

/** What is painted on the floor: parking bays, the line for the soup. */
function marks(c: CanvasRenderingContext2D, L: LevelDef, px: number): void {
  let bay = 0;
  for (const z of L.zones ?? []) {
    const [x, y, w, h] = [z.x * px, z.y * px, z.w * px, z.h * px];
    if (z.kind === 'bay') {
      bay++;
      c.strokeStyle = 'rgba(246,240,225,0.85)';
      c.lineWidth = px * 0.07;
      c.strokeRect(x, y, w, h);
      c.fillStyle = 'rgba(246,240,225,0.75)';
      c.font = `700 ${px * 0.62}px "Barlow Condensed", sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(String(bay + L.id * 10), x + w / 2, y + h - px * 0.42);
    } else if (z.kind === 'tacks') {
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      c.strokeStyle = 'rgba(216,64,42,0.30)';
      c.lineWidth = px * 0.12;
      for (let k = -h; k < w; k += px * 0.5) line(c, x + k, y + h, x + k + h, y);
      c.restore();
      c.strokeStyle = 'rgba(216,64,42,0.8)';
      c.lineWidth = px * 0.05;
      c.setLineDash([px * 0.3, px * 0.2]);
      c.strokeRect(x + px * 0.05, y + px * 0.05, w - px * 0.1, h - px * 0.1);
      c.setLineDash([]);
    } else if (z.kind === 'badwifi') {
      c.fillStyle = 'rgba(38,56,90,0.16)';
      c.fillRect(x, y, w, h);
    }
  }
}

export function drawFloor(L: LevelDef, px: number): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = L.w * px;
  cv.height = L.h * px;
  const c = cv.getContext('2d')!;
  const R = rng(L.id * 977 + 13);
  const W = cv.width;
  const H = cv.height;
  paint(c, L.look.floor, 0, 0, L.w, L.h, px, R);
  for (const a of L.look.areas ?? []) paint(c, a, a.x, a.y, a.w, a.h, px, R);
  marks(c, L, px);

  // The walkway. Same line three times: shadow, edge, runner.
  const walk = L.look.path;
  const all = [...L.paths, ...(L.sideDoor ? [L.sideDoor] : [])].flatMap(legs);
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
  if (walk.kind === 'painted') {
    // a lane on the ground: two lines and arrows
    stroke(0.92, walk.edge);
    stroke(0.8, walk.a);
    c.fillStyle = walk.edge;
    for (const p of all) along(p, 2, (x, y, a) => {
      c.save();
      c.translate(x * px, y * px);
      c.rotate(a);
      c.globalAlpha = 0.9;
      c.fillRect(-px * 0.45, -px * 0.06, px * 0.5, px * 0.12);
      c.beginPath();
      c.moveTo(0, -px * 0.2);
      c.lineTo(px * 0.4, 0);
      c.lineTo(0, px * 0.2);
      c.fill();
      c.restore();
    });
  } else {
    stroke(1.0, 'rgba(20,16,10,0.25)');
    stroke(0.95, walk.edge);
    stroke(0.86, walk.a);
  }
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
  } else if (walk.kind === 'worn') {
    // a hall runner with a stripe down both sides and a pattern of diamonds
    stroke(0.66, shadeHex(walk.a, 0.16));
    stroke(0.6, walk.a);
    c.fillStyle = shadeHex(walk.a, 0.2);
    for (const p of all) along(p, 0.5, (x, y, a) => {
      c.save();
      c.translate(x * px, y * px);
      c.rotate(a + Math.PI / 4);
      c.globalAlpha = 0.55;
      c.fillRect(-px * 0.08, -px * 0.08, px * 0.16, px * 0.16);
      c.restore();
    });
  }
  c.globalAlpha = 1;

  // Where cars cross: their lane, and stripes to walk on.
  for (const x of L.crossings ?? []) {
    if (x.kind !== 'car') continue;
    const [[ax, ay], [bx, by]] = [x.from!, x.to!];
    const n = Math.hypot(bx - ax, by - ay);
    const [ux, uy] = [(bx - ax) / n, (by - ay) / n];
    c.strokeStyle = 'rgba(246,240,225,0.7)';
    c.lineWidth = px * 0.06;
    c.setLineDash([px * 0.5, px * 0.4]);
    for (const s of [-1, 1]) line(c, (ax - uy * s) * px, (ay + ux * s) * px, (bx - uy * s) * px, (by + ux * s) * px);
    c.setLineDash([]);
    for (const [cx, cy] of x.at) {
      c.save();
      c.translate(cx * px, cy * px);
      c.rotate(Math.atan2(uy, ux));
      c.fillStyle = walk.a;
      c.fillRect(-px * 0.5, -px * 1.05, px, px * 2.1);
      c.fillStyle = '#f3ecda';
      for (let k = 0; k < 5; k++) c.fillRect(-px * 0.46, (-0.98 + k * 0.42) * px, px * 0.92, px * 0.24);
      // stop lines for the cars
      c.fillRect(-px * 0.95, -px * 0.95, px * 0.13, px * 1.9);
      c.restore();
    }
  }

  // Polish goes into alpha: the walkway is matte, the rest as the look says.
  const img = c.getImageData(0, 0, W, H);
  const mk = document.createElement('canvas');
  mk.width = W;
  mk.height = H;
  const m = mk.getContext('2d')!;
  m.fillStyle = '#fff';
  m.fillRect(0, 0, W, H);
  m.strokeStyle = walk.kind === 'painted' ? '#909090' : '#101010';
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
