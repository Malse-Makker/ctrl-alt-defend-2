// Sparks, puffs, rings on the floor, floating numbers. Everything is one atlas and one draw call.
import * as THREE from 'three';
import { COMMON } from './glsl';
import { Lines, type LineOpt } from './lines';
import type { Eyes } from './stage';
import { paint } from '../ui/signs';

export const CELL = {
  blob: 0, puff: 1, spark: 2, ring: 3, streak: 4, star: 5, paper: 6, drop: 7, note: 8, bang: 9, huh: 10, zed: 11, splat: 12, flake: 13, cross: 14, cup: 15,
  confetti: 16, mail: 17, check: 18, plus: 19, d0: 20, d1: 21, d2: 22, d3: 23, d4: 24, d5: 25, d6: 26, d7: 27, d8: 28, d9: 29, minus: 30, pct: 31, clock: 32,
  bolt: 33, chip: 34, tile: 35, dash: 36, disc: 37, wave: 38, arrow: 39, hole: 40, eye: 41, shield: 42, heart: 43, crown: 44, wifi: 45, focus: 46, glow: 47, bar: 48, staple: 49, slip: 50,
  // The signs over people's heads: the same ones as on their card.
  sBox: 51, sHidden: 52, sHelmet: 53, sNoplug: 54, sOff: 55, sLoud: 56, sHeal: 57, sHaste: 58, sTwo: 59, sSleep: 60, sNo: 61, sUp: 62, sTap: 63,
} as const;
export type Cell = keyof typeof CELL;

type P2 = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

let sheet: THREE.CanvasTexture | null = null;

function atlas(): THREE.CanvasTexture {
  const S = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = S * 8;
  const c = cv.getContext('2d')!;
  const cell = (k: Cell, f: (c: P2) => void): void => {
    const i = CELL[k];
    c.save();
    c.beginPath();
    c.rect((i % 8) * S, Math.floor(i / 8) * S, S, S);
    c.clip();
    c.translate((i % 8) * S + S / 2, Math.floor(i / 8) * S + S / 2);
    c.fillStyle = c.strokeStyle = '#fff';
    c.lineCap = c.lineJoin = 'round';
    f(c);
    c.restore();
  };
  const disc = (c2: P2, x: number, y: number, r: number): void => {
    c2.beginPath();
    c2.arc(x, y, r, 0, TAU);
    c2.fill();
  };
  const poly = (c2: P2, pts: number[]): void => {
    c2.beginPath();
    for (let i = 0; i < pts.length; i += 2) c2.lineTo(pts[i], pts[i + 1]);
    c2.closePath();
  };
  const grad = (c2: P2, r: number, stops: [number, number][]): void => {
    const g = c2.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [t, a] of stops) g.addColorStop(t, `rgba(255,255,255,${a})`);
    c2.fillStyle = g;
    c2.fillRect(-64, -64, 128, 128);
  };
  cell('blob', (x) => grad(x, 60, [[0, 1], [0.35, 0.8], [0.7, 0.25], [1, 0]]));
  cell('glow', (x) => grad(x, 62, [[0, 1], [0.12, 0.62], [0.35, 0.2], [0.7, 0.05], [1, 0]]));
  cell('puff', (x) => {
    x.fillStyle = '#cfcfcf';
    for (const [a, b, r] of [[-20, 8, 26], [18, 12, 28], [0, -14, 32], [-26, -8, 18], [28, -8, 18]]) disc(x, a, b, r);
    x.fillStyle = '#fff';
    for (const [a, b, r] of [[-20, 1, 22], [15, 4, 24], [-2, -19, 27], [26, -13, 14]]) disc(x, a, b, r);
  });
  cell('spark', (x) => {
    x.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 11 : 58;
      x.lineTo(Math.cos((i * TAU) / 8) * r, Math.sin((i * TAU) / 8) * r);
    }
    x.fill();
  });
  cell('ring', (x) => {
    x.lineWidth = 9;
    x.beginPath();
    x.arc(0, 0, 54, 0, TAU);
    x.stroke();
  });
  cell('wave', (x) => grad(x, 62, [[0, 0], [0.55, 0], [0.86, 0.5], [0.94, 1], [1, 0]]));
  cell('streak', (x) => {
    const g = x.createLinearGradient(-60, 0, 60, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(1, '#fff');
    x.fillStyle = g;
    poly(x, [-60, 0, 40, -9, 60, 0, 40, 9]);
    x.fill();
  });
  cell('star', (x) => {
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 24 : 56;
      x.lineTo(Math.sin((i * TAU) / 10) * r, -Math.cos((i * TAU) / 10) * r + 4);
    }
    x.closePath();
    x.lineWidth = 8;
    x.fill();
    x.stroke();
  });
  cell('paper', (x) => {
    poly(x, [-36, -48, 36, -48, 36, 48, -36, 48]);
    x.fill();
    x.fillStyle = '#b8b8b8';
    for (let i = 0; i < 5; i++) x.fillRect(-26, -32 + i * 15, i === 4 ? 28 : 52, 5);
  });
  cell('drop', (x) => {
    x.beginPath();
    x.moveTo(0, -52);
    x.bezierCurveTo(10, -20, 34, 0, 34, 20);
    x.arc(0, 20, 34, 0, Math.PI);
    x.bezierCurveTo(-34, 0, -10, -20, 0, -52);
    x.fill();
  });
  cell('note', (x) => {
    x.beginPath();
    x.ellipse(-18, 34, 20, 15, -0.4, 0, TAU);
    x.fill();
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(-2, 30);
    x.lineTo(-2, -44);
    x.quadraticCurveTo(10, -20, 32, -14);
    x.stroke();
  });
  const word = (k: Cell, t: string, px = 116): void =>
    cell(k, (x) => {
      x.font = `800 ${px}px "National Park Variable", "National Park", sans-serif`;
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.lineWidth = 13;
      x.strokeStyle = 'rgba(29,36,33,1)';
      x.strokeText(t, 0, 6);
      x.fillText(t, 0, 6);
    });
  word('bang', '!');
  word('huh', '?');
  word('zed', 'Z');
  for (let i = 0; i < 10; i++) word(`d${i}` as Cell, String(i));
  word('plus', '+');
  word('minus', '−');
  word('pct', '%', 92);
  cell('splat', (x) => {
    disc(x, 0, 0, 34);
    for (let i = 0; i < 11; i++) {
      const a = i * 0.571 + (i % 3) * 0.13;
      const r = 34 + ((i * 37) % 20);
      x.lineWidth = 9 + ((i * 13) % 9);
      x.beginPath();
      x.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
      x.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      x.stroke();
    }
  });
  cell('flake', (x) => {
    x.lineWidth = 8;
    for (let i = 0; i < 6; i++) {
      x.rotate(TAU / 6);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, -52);
      x.moveTo(-13, -44);
      x.lineTo(0, -30);
      x.lineTo(13, -44);
      x.stroke();
    }
  });
  cell('cross', (x) => {
    x.lineWidth = 22;
    x.beginPath();
    x.moveTo(-34, -34);
    x.lineTo(34, 34);
    x.moveTo(34, -34);
    x.lineTo(-34, 34);
    x.stroke();
  });
  cell('cup', (x) => {
    x.strokeStyle = '#1d2421';
    x.lineWidth = 12;
    const cup = (): void => {
      x.beginPath();
      x.moveTo(-38, -22);
      x.lineTo(26, -22);
      x.lineTo(20, 30);
      x.quadraticCurveTo(18, 42, 6, 42);
      x.lineTo(-18, 42);
      x.quadraticCurveTo(-30, 42, -32, 30);
      x.closePath();
    };
    x.beginPath();
    x.arc(30, 4, 16, -1.3, 1.5);
    x.lineWidth = 20;
    x.stroke();
    cup();
    x.lineWidth = 12;
    x.stroke();
    x.strokeStyle = '#fff';
    x.beginPath();
    x.arc(30, 4, 16, -1.3, 1.5);
    x.lineWidth = 9;
    x.stroke();
    cup();
    x.fill();
  });
  cell('confetti', (x) => x.fillRect(-26, -40, 52, 80));
  cell('mail', (x) => {
    x.fillRect(-52, -34, 104, 68);
    x.strokeStyle = '#8c8c8c';
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(-50, -32);
    x.lineTo(0, 8);
    x.lineTo(50, -32);
    x.stroke();
  });
  cell('check', (x) => {
    x.lineWidth = 20;
    x.beginPath();
    x.moveTo(-36, 4);
    x.lineTo(-10, 30);
    x.lineTo(38, -28);
    x.stroke();
  });
  cell('clock', (x) => {
    x.lineWidth = 10;
    x.beginPath();
    x.arc(0, 0, 46, 0, TAU);
    x.moveTo(0, -28);
    x.lineTo(0, 0);
    x.lineTo(20, 12);
    x.stroke();
  });
  cell('bolt', (x) => {
    poly(x, [10, -58, -32, 8, -4, 8, -12, 58, 34, -12, 4, -12]);
    x.fill();
  });
  cell('chip', (x) => {
    poly(x, [-40, -20, 10, -44, 44, 6, 6, 40, -30, 28]);
    x.fill();
  });
  cell('tile', (x) => {
    x.lineWidth = 7;
    x.beginPath();
    x.roundRect(-56, -56, 112, 112, 18);
    x.globalAlpha = 0.28;
    x.fill();
    x.globalAlpha = 1;
    x.stroke();
  });
  cell('dash', (x) => {
    x.lineWidth = 6;
    x.setLineDash([16, 13]);
    x.beginPath();
    x.arc(0, 0, 56, 0, TAU);
    x.stroke();
  });
  cell('disc', (x) => disc(x, 0, 0, 58));
  cell('bar', (x) => x.fillRect(-62, -62, 124, 124));
  cell('staple', (x) => {
    x.lineWidth = 14;
    x.beginPath();
    x.moveTo(-40, 26);
    x.lineTo(-40, -22);
    x.lineTo(40, -22);
    x.lineTo(40, 26);
    x.stroke();
  });
  cell('slip', (x) => {
    x.fillRect(-24, -50, 48, 100);
    x.fillStyle = '#b0b0b0';
    for (let i = 0; i < 4; i++) x.fillRect(-15, -34 + i * 19, 30, 6);
  });
  cell('hole', (x) => {
    x.globalAlpha = 0.9;
    disc(x, 0, 0, 40);
    x.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7;
      x.beginPath();
      x.moveTo(Math.cos(a) * 36, Math.sin(a) * 36);
      x.lineTo(Math.cos(a + 0.12) * 60, Math.sin(a + 0.12) * 60);
      x.stroke();
    }
  });
  cell('arrow', (x) => {
    poly(x, [-14, 50, -14, -4, -40, -4, 0, -52, 40, -4, 14, -4, 14, 50]);
    x.fill();
  });
  cell('eye', (x) => {
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(-54, 0);
    x.quadraticCurveTo(0, -52, 54, 0);
    x.quadraticCurveTo(0, 52, -54, 0);
    x.stroke();
    disc(x, 0, 0, 17);
  });
  cell('shield', (x) => {
    x.beginPath();
    x.moveTo(0, -54);
    x.quadraticCurveTo(24, -38, 46, -38);
    x.quadraticCurveTo(48, 24, 0, 56);
    x.quadraticCurveTo(-48, 24, -46, -38);
    x.quadraticCurveTo(-24, -38, 0, -54);
    x.fill();
  });
  cell('heart', (x) => {
    x.beginPath();
    x.moveTo(0, 46);
    x.bezierCurveTo(-70, -6, -44, -58, 0, -24);
    x.bezierCurveTo(44, -58, 70, -6, 0, 46);
    x.fill();
  });
  cell('crown', (x) => {
    poly(x, [-50, 34, -54, -26, -24, 0, 0, -44, 24, 0, 54, -26, 50, 34]);
    x.fill();
  });
  cell('wifi', (x) => {
    x.lineWidth = 11;
    for (const r of [22, 42, 62]) {
      x.beginPath();
      x.arc(0, 34, r, -Math.PI * 0.78, -Math.PI * 0.22);
      x.stroke();
    }
    disc(x, 0, 34, 9);
  });
  cell('focus', (x) => {
    x.lineWidth = 10;
    x.beginPath();
    x.arc(0, 0, 40, 0, TAU);
    x.stroke();
    disc(x, 0, 0, 17);
    for (let i = 0; i < 4; i++) {
      x.rotate(TAU / 4);
      x.beginPath();
      x.moveTo(0, -44);
      x.lineTo(0, -60);
      x.stroke();
    }
  });
  for (const [k, name] of [['sBox', 'box'], ['sHidden', 'hidden'], ['sHelmet', 'helmet'], ['sNoplug', 'noplug'], ['sOff', 'off'], ['sLoud', 'loud'], ['sHeal', 'heal'], ['sHaste', 'haste'], ['sTwo', 'two'], ['sSleep', 'sleep']] as const) cell(k, (x) => paint(x, name, 'warn'));
  cell('sNo', (x) => paint(x, 'no', 'bad'));
  cell('sUp', (x) => paint(x, 'up', 'good'));
  cell('sTap', (x) => paint(x, 'tap', 'good'));
  const t = new THREE.CanvasTexture(cv);
  t.flipY = false;
  t.premultiplyAlpha = false;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

export type RGB = readonly [number, number, number];
/** How far to turn a flat arrow so that it points this way over the floor. */
export const along = (dx: number, dy: number): number => Math.atan2(-dx, -dy);

export const C = {
  coffee: [0.33, 0.17, 0.09], cream: [0.98, 0.93, 0.82], tomato: [0.88, 0.27, 0.16], mustard: [0.93, 0.64, 0.17], petrol: [0.08, 0.5, 0.5], sky: [0.55, 0.82, 0.92],
  white: [1, 1, 1], ink: [0.09, 0.12, 0.11], pink: [0.95, 0.62, 0.6], leaf: [0.42, 0.68, 0.32], grey: [0.7, 0.68, 0.62], screen: [0.55, 0.95, 0.72], cork: [0.78, 0.6, 0.4],
} as const satisfies Record<string, RGB>;

interface Bit {
  cell: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  g: number;
  drag: number;
  s0: number;
  s1: number;
  rot: number;
  vr: number;
  c: RGB;
  a: number;
  /** 0 paints over, 1 adds light. */
  add: number;
  flat: boolean;
  t: number;
  life: number;
  /** Share of the life spent fading in. */
  rise: number;
  stretch: number;
  floor: boolean;
}

export type BitOpt = Partial<Omit<Bit, 'cell'>> & { life: number };

const MAX = 1400;

export class Fx {
  readonly mesh: THREE.Mesh;
  readonly lines: Lines;
  private readonly geo = new THREE.InstancedBufferGeometry();
  private readonly bits: Bit[] = [];
  private n = 0;
  private readonly a = new Float32Array(MAX * 4);
  private readonly b = new Float32Array(MAX * 4);
  private readonly c = new Float32Array(MAX * 4);
  /** Fewer sparks on slow machines and with reduced motion. */
  amount = 1;

  constructor(stage: Eyes) {
    this.lines = new Lines(stage);
    const q = new THREE.PlaneGeometry(1, 1);
    this.geo.index = q.index;
    this.geo.setAttribute('position', q.attributes.position);
    this.geo.setAttribute('uv', q.attributes.uv);
    this.geo.setAttribute('a', new THREE.InstancedBufferAttribute(this.a, 4).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('b', new THREE.InstancedBufferAttribute(this.b, 4).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('c', new THREE.InstancedBufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...stage.u, uAtlas: { value: (sheet ??= atlas()) } },
      vertexShader: `${COMMON}
        attribute vec4 a,b,c; varying vec2 vUv; varying vec4 vC; varying float vAdd; varying float vFlat;
        void main(){
          float cell=floor(b.y); float st=fract(b.y)*8.0; if(st<0.01) st=1.0;
          float mode=b.z; vFlat=step(1.5,mode); vAdd=mode-2.0*vFlat;
          vec2 q=position.xy*vec2(st,1.0)*a.w; float s=sin(b.x), k=cos(b.x); q=vec2(k*q.x-s*q.y,s*q.x+k*q.y);
          vUv=(vec2(mod(cell,8.0),floor(cell/8.0))+vec2(uv.x,1.0-uv.y)*0.96+0.02)/8.0; vC=vec4(c.rgb,c.a);
          vec4 p;
          if(vFlat>0.5) p=viewMatrix*vec4(a.xyz+vec3(q.x,0.0,-q.y),1.0);
          else { p=viewMatrix*vec4(a.xyz,1.0); p.xy+=q; p.z+=b.w; }
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader: `${COMMON} uniform sampler2D uAtlas; varying vec2 vUv; varying vec4 vC; varying float vAdd,vFlat;
        void main(){ vec4 t=texture(uAtlas,vUv); float al=t.a*vC.a; if(al<0.004) discard;
          vec3 l=mix(vec3(1.0),clamp(sqrt(uSkyCol+uKeyCol*0.6+uLamp*0.25),0.35,1.0),0.55*(1.0-vAdd));
          gl_FragColor=vec4(t.rgb*vC.rgb*l*al,al*(1.0-vAdd)); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.mesh = new THREE.Mesh(this.geo, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 25;
  }

  /** Draw something for this frame only. */
  now(cell: Cell, x: number, y: number, z: number, size: number, c: RGB, a: number, o: { rot?: number; add?: number; flat?: boolean; stretch?: number; near?: number } = {}): void {
    if (this.n >= MAX) return;
    const i = this.n++ * 4;
    this.a[i] = x;
    this.a[i + 1] = y;
    this.a[i + 2] = z;
    this.a[i + 3] = size;
    this.b[i] = o.rot ?? 0;
    this.b[i + 1] = CELL[cell] + (o.stretch && o.stretch !== 1 ? Math.min(7.9, o.stretch) / 8 : 0);
    this.b[i + 2] = (o.add ?? 0) + (o.flat ? 2 : 0);
    this.b[i + 3] = o.near ?? 0.12;
    this.c[i] = c[0];
    this.c[i + 1] = c[1];
    this.c[i + 2] = c[2];
    this.c[i + 3] = a;
  }

  /** A cord, a beam, a streak of wind, for this frame only. */
  line(p: readonly number[], w: number, c: RGB, a: number, o?: LineOpt): void {
    this.lines.line(p, w, c, a, o);
  }

  bit(cell: Cell, x: number, y: number, z: number, o: BitOpt): void {
    if (this.bits.length > MAX * 0.75) return;
    this.bits.push({ cell: CELL[cell], x, y, z, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, s0: 0.2, s1: 0.2, rot: 0, vr: 0, c: C.white, a: 1, add: 0, flat: false, t: 0, rise: 0, stretch: 1, floor: false, ...o });
  }

  /** `n` bits flying out of one spot. */
  burst(cell: Cell, n: number, x: number, y: number, z: number, o: { speed: number; up?: number; g?: number; size: number; to?: number; life: number; c: readonly RGB[]; add?: number; drag?: number; a?: number; spread?: number; floor?: boolean; spin?: number; stretch?: number }): void {
    const k = Math.max(1, Math.round(n * this.amount));
    for (let i = 0; i < k; i++) {
      const a = Math.random() * TAU;
      const v = o.speed * (0.45 + Math.random() * 0.75);
      const sp = o.spread ?? 0.05;
      this.bit(cell, x + (Math.random() - 0.5) * sp, y + (Math.random() - 0.5) * sp, z + (Math.random() - 0.5) * sp, {
        vx: Math.cos(a) * v,
        vz: Math.sin(a) * v,
        vy: (o.up ?? o.speed * 0.6) * (0.5 + Math.random() * 0.8),
        g: o.g ?? 0,
        drag: o.drag ?? 1.5,
        s0: o.size * (0.7 + Math.random() * 0.6),
        s1: (o.to ?? 0) * (0.7 + Math.random() * 0.6),
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * (o.spin ?? 6),
        c: o.c[Math.floor(Math.random() * o.c.length)],
        a: o.a ?? 1,
        add: o.add ?? 0,
        life: o.life * (0.7 + Math.random() * 0.6),
        floor: o.floor ?? false,
        stretch: o.stretch ?? 1,
      });
    }
  }

  /** A number that rises and fades: `+12` with a cup, `-3` with a focus mark. */
  number(text: string, x: number, y: number, z: number, c: RGB, size = 0.34, icon?: Cell): void {
    const glyph: Record<string, Cell> = { '+': 'plus', '-': 'minus', '%': 'pct', '!': 'bang', '?': 'huh' };
    const cells: Cell[] = [...text].map((k) => glyph[k] ?? (`d${k}` as Cell));
    if (icon) cells.push(icon);
    const w = size * 0.6;
    cells.forEach((k, i) =>
      this.bit(k, x + (i - (cells.length - 1) / 2) * w, y, z, { vy: 0.9, drag: 2.2, s0: size * 1.25, s1: size, c: k === icon ? C.cream : c, life: 1.05, rise: 0.08, a: 1 }),
    );
  }

  /** Move the bits along and hand everything to the GPU. */
  end(dt: number): void {
    this.lines.end();
    const l = this.bits;
    let w = 0;
    for (const p of l) {
      p.t += dt;
      if (p.t >= p.life) continue;
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vz *= k;
      p.vy = p.vy * k - p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.vr * dt;
      if (p.floor && p.y < 0.03) {
        p.y = 0.03;
        p.vy *= -0.3;
        p.vx *= 0.6;
        p.vz *= 0.6;
        p.vr *= 0.5;
      }
      const t = p.t / p.life;
      const e = 1 - (1 - t) * (1 - t);
      const fade = p.rise > 0 && t < p.rise ? t / p.rise : Math.min(1, (1 - t) * 2.6);
      if (this.n < MAX) {
        const i = this.n++ * 4;
        this.a[i] = p.x;
        this.a[i + 1] = p.y;
        this.a[i + 2] = p.z;
        this.a[i + 3] = p.s0 + (p.s1 - p.s0) * e;
        this.b[i] = p.rot;
        this.b[i + 1] = p.cell + (p.stretch !== 1 ? Math.min(7.9, p.stretch) / 8 : 0);
        this.b[i + 2] = p.add + (p.flat ? 2 : 0);
        this.b[i + 3] = 0.12;
        this.c[i] = p.c[0];
        this.c[i + 1] = p.c[1];
        this.c[i + 2] = p.c[2];
        this.c[i + 3] = p.a * fade;
      }
      l[w++] = p;
    }
    l.length = w;
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    for (const k of ['a', 'b', 'c']) {
      const at = this.geo.getAttribute(k) as THREE.InstancedBufferAttribute;
      at.clearUpdateRanges();
      at.addUpdateRange(0, this.n * 4);
      at.needsUpdate = true;
    }
    this.n = 0;
  }

  clear(): void {
    this.bits.length = 0;
  }
}
