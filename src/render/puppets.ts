// Everything that moves: colleagues, towers and doors. One draw call per kind, however many there are.
import * as THREE from 'three';
import { puppetCaster, puppetGlass, puppetMaterial } from './materials';
import { Pack, type Part } from './pack';
import type { Stage } from './stage';

export interface Pose {
  x: number;
  y: number;
  z: number;
  /** Radians; 0 faces the camera (south). */
  turn: number;
  phase?: number;
  stride?: number;
  kick?: number;
  squash?: number;
  aim?: number;
  spin?: number;
  open?: number;
  lean?: number;
  flash?: number;
  chill?: number;
  fade?: number;
  scale?: number;
}

const ATTR = ['iPos', 'iA', 'iB', 'iC'] as const;

class Batch {
  readonly mesh: THREE.Mesh;
  readonly caster: THREE.Mesh | null;
  private readonly geo = new THREE.InstancedBufferGeometry();
  private data: Float32Array[] = [];
  private cap = 0;
  n = 0;

  constructor(stage: Stage, g: THREE.BufferGeometry, glass: boolean) {
    this.geo.index = g.index;
    for (const k of Object.keys(g.attributes)) this.geo.setAttribute(k, g.attributes[k]);
    this.geo.userData = g.userData;
    this.grow(8);
    this.mesh = new THREE.Mesh(this.geo, glass ? puppetGlass(stage.u, g) : puppetMaterial(stage.u, g));
    this.mesh.frustumCulled = false;
    this.caster = glass ? null : new THREE.Mesh(this.geo, puppetCaster(stage.u, g));
    if (glass) this.mesh.renderOrder = 21;
    if (this.caster) this.caster.frustumCulled = false;
  }

  private grow(cap: number): void {
    const old = this.data;
    this.cap = cap;
    this.data = ATTR.map((_, i) => {
      const a = new Float32Array(cap * 4);
      if (old[i]) a.set(old[i]);
      return a;
    });
    // A new buffer needs a new vertex array: tell three the geometry is another one.
    this.geo.dispose();
    ATTR.forEach((k, i) => this.geo.setAttribute(k, new THREE.InstancedBufferAttribute(this.data[i], 4).setUsage(THREE.DynamicDrawUsage)));
  }

  add(p: Pose): void {
    if (this.n >= this.cap) this.grow(this.cap * 2);
    const o = this.n++ * 4;
    const [a, b, c, d] = this.data;
    a[o] = p.x;
    a[o + 1] = p.y;
    a[o + 2] = p.z;
    a[o + 3] = p.turn;
    b[o] = p.phase ?? 0;
    b[o + 1] = p.stride ?? 0;
    b[o + 2] = p.kick ?? 0;
    b[o + 3] = p.squash ?? 0;
    c[o] = p.aim ?? 0;
    c[o + 1] = p.spin ?? 0;
    c[o + 2] = p.open ?? 0;
    c[o + 3] = p.lean ?? 0;
    d[o] = p.flash ?? 0;
    d[o + 1] = p.chill ?? 0;
    d[o + 2] = p.fade ?? 0;
    d[o + 3] = p.scale ?? 1;
  }

  end(): void {
    this.geo.instanceCount = this.n;
    this.mesh.visible = this.n > 0;
    if (this.caster) this.caster.visible = this.n > 0;
    if (!this.n) return;
    for (const k of ATTR) {
      const at = this.geo.getAttribute(k) as THREE.InstancedBufferAttribute;
      at.clearUpdateRanges();
      at.addUpdateRange(0, this.n * 4);
      at.needsUpdate = true;
    }
  }

  dispose(): void {
    this.mesh.removeFromParent();
    this.caster?.removeFromParent();
    this.geo.dispose();
    (this.mesh.material as THREE.Material).dispose();
    (this.caster?.material as THREE.Material | undefined)?.dispose();
  }
}

/** `a>=3`, `b==4`, `max<3`: is this piece on the tower with these tiers? */
export function shown(show: string, t: readonly number[]): boolean {
  if (!show) return true;
  const v: Record<string, number> = { a: t[0], b: t[1], c: t[2], max: Math.max(t[0], t[1], t[2]), sum: t[0] + t[1] + t[2] };
  return show.split('&').every((e) => {
    const m = /^\s*(a|b|c|max|sum)\s*(>=|<=|==|!=|<|>)\s*(\d)\s*$/.exec(e);
    if (!m) throw new Error(`bad show: ${show}`);
    const x = v[m[1]];
    const y = Number(m[3]);
    return m[2] === '>=' ? x >= y : m[2] === '<=' ? x <= y : m[2] === '==' ? x === y : m[2] === '!=' ? x !== y : m[2] === '<' ? x < y : x > y;
  });
}

/** Path colours, everywhere the same: on the keys, on the tower, in the upgrade panel. */
export const PATH_COLOR: readonly [number, number, number][] = [
  [212, 74, 44],
  [22, 118, 122],
  [226, 160, 46],
];
const PATH_HULL: readonly [number, number, number][] = [
  [176, 48, 30],
  [14, 82, 88],
  [190, 126, 28],
];

export class Puppets {
  readonly group = new THREE.Group();
  readonly shadows = new THREE.Group();
  private readonly batches = new Map<string, Batch[]>();

  constructor(
    private readonly stage: Stage,
    private readonly packs: { people: Pack; towers: Pack; movers: Pack; items: Pack },
  ) {}

  static async load(stage: Stage, base = 'models/'): Promise<Puppets> {
    const [people, towers, movers, items] = await Promise.all(['people', 'towers', 'movers', 'items'].map((n) => Pack.load(`${base}${n}.bin?v=${__MODELS__}`)));
    return new Puppets(stage, { people, towers, movers, items });
  }

  /** The same models in another scene. */
  twin(): Puppets {
    return new Puppets(this.stage, this.packs);
  }

  has(kind: string): boolean {
    const [set, name] = kind.split('/');
    return this.packs[set as 'people'].meshes.has(name);
  }

  private make(kind: string): Batch[] {
    const [set, name, tiers] = kind.split('/');
    const pack = this.packs[set as 'people'];
    const out: Batch[] = [];
    const t = tiers ? [...tiers].map(Number) : [0, 0, 0];
    const top = t.indexOf(Math.max(...t));
    const keep = tiers ? (p: Part): boolean => shown(p.show, t) : undefined;
    const paint = tiers && t[top] >= 3 ? (k: number): [number, number, number] | null => (k === 1 ? PATH_COLOR[top] : t[top] >= 4 ? PATH_HULL[top] : null) : undefined;
    for (const n of [name, `${name}.glass`]) {
      const g = pack.geometry(n, { keep, paint, pivots: true });
      if (!g || !g.index?.count) continue;
      const b = new Batch(this.stage, g, n.endsWith('.glass'));
      this.group.add(b.mesh);
      if (b.caster) this.shadows.add(b.caster);
      out.push(b);
    }
    if (!out.length) console.warn(`no model: ${kind}`);
    return out;
  }

  begin(): void {
    for (const l of this.batches.values()) for (const b of l) b.n = 0;
  }

  /** `people/intern`, `towers/coffee/310`, `movers/gate`. */
  add(kind: string, p: Pose): void {
    let l = this.batches.get(kind);
    if (!l) this.batches.set(kind, (l = this.make(kind)));
    for (const b of l) b.add(p);
  }

  end(): void {
    for (const l of this.batches.values()) for (const b of l) b.end();
  }

  dispose(): void {
    for (const l of this.batches.values()) for (const b of l) b.dispose();
    this.batches.clear();
  }
}
