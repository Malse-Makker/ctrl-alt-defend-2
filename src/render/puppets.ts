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

/** `a==1&b==0`: does somebody carry this piece while they look like `100`? */
function shown(show: string, look: readonly number[]): boolean {
  return show.split('&').every((e) => {
    const m = /^\s*([abc])\s*(==|!=|>=|<)\s*(\d)\s*$/.exec(e);
    if (!m) throw new Error(`bad show: ${show}`);
    const x = look['abc'.indexOf(m[1])];
    const y = Number(m[3]);
    return m[2] === '==' ? x === y : m[2] === '!=' ? x !== y : m[2] === '>=' ? x >= y : x < y;
  });
}

/** People have one model with pieces that come and go; everything else has a model for every version. */
const named = (kind: string): { set: 'people'; name: string; look: number[] | null } => {
  const [set, name, v] = kind.split('/');
  const parts = set === 'people' && !!v;
  return { set: set as 'people', name: v && !parts ? `${name}.${v}` : name, look: parts ? [...v].map(Number) : null };
};

export class Puppets {
  readonly group = new THREE.Group();
  readonly shadows = new THREE.Group();
  private readonly batches = new Map<string, Batch[]>();

  constructor(
    private readonly stage: Stage,
    private readonly packs: { people: Pack; towers: Pack; movers: Pack; items: Pack },
  ) {}

  /** `small`: towers with fewer corners, for a screen where nobody can see them. */
  static async load(stage: Stage, small = false, base = 'models/'): Promise<Puppets> {
    const [people, towers, movers, items] = await Promise.all(['people', small ? 'towers.s' : 'towers', 'movers', 'items'].map((n) => Pack.load(`${base}${n}.bin?v=${__MODELS__}`)));
    return new Puppets(stage, { people, towers, movers, items });
  }

  /** The same models in another scene. */
  twin(): Puppets {
    return new Puppets(this.stage, this.packs);
  }

  has(kind: string): boolean {
    const { set, name } = named(kind);
    return this.packs[set].meshes.has(name);
  }

  /** From the floor to the tip, in tiles. */
  height(kind: string): number {
    const { set, name } = named(kind);
    const m = this.packs[set].meshes.get(name);
    return m ? m.lo[1] + m.span[1] : 0;
  }

  private make(kind: string): Batch[] {
    const { set, name, look } = named(kind);
    const pack = this.packs[set];
    const keep = look ? (p: Part): boolean => !p.show || shown(p.show, look) : undefined;
    const out: Batch[] = [];
    for (const n of [name, `${name}.glass`]) {
      const g = pack.geometry(n, { keep, pivots: true });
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

  /** `people/intern`, `towers/coffee/a3`, `movers/gate`. */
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
