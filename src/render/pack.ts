// Reads the model files that art/blender/pack.py writes.
import * as THREE from 'three';

export interface Part {
  name: string;
  pivot: [number, number, number];
  anim: number;
  /** When this piece is there: a condition on upgrade tiers, or '' for always. */
  show: string;
}

export interface RawMesh {
  name: string;
  v: number;
  i: number;
  vo: number;
  io: number;
  stride: number;
  u32: boolean;
  lo: [number, number, number];
  span: [number, number, number];
  parts: Part[];
}

export interface LampInfo {
  at: [number, number, number];
  color: [number, number, number];
  size: number;
  energy: number;
}

/** Undoes `squeeze` in art/blender/pack.py, in place: rows of differences become vertices and indices again. */
export function unsqueeze(data: Uint8Array, meshes: readonly RawMesh[]): void {
  for (const m of meshes) {
    const { v, stride } = m;
    let src = data.slice(m.vo, m.vo + v * stride);
    for (let c = 0; c < 3; c++) {
      let at = 0;
      for (let k = 0, o = m.vo + c * 2; k < v; k++, o += stride) {
        const z = src[c * v + k] | (src[(3 + c) * v + k] << 8);
        at = (at + ((z >>> 1) ^ -(z & 1))) & 0xffff;
        data[o] = at & 255;
        data[o + 1] = at >> 8;
      }
    }
    for (let b = 6; b < stride; b++) {
      let at = 0;
      for (let k = 0, o = m.vo + b; k < v; k++, o += stride) data[o] = at = (at + src[b * v + k]) & 255;
    }
    const n = m.i;
    const wide = m.u32 ? 4 : 2;
    src = data.slice(m.io, m.io + n * wide);
    let at = 0;
    for (let k = 0, o = m.io; k < n; k++, o += wide) {
      const z = m.u32 ? (src[k] | (src[n + k] << 8) | (src[2 * n + k] << 16) | (src[3 * n + k] << 24)) >>> 0 : src[k] | (src[n + k] << 8);
      at += (z >>> 1) ^ -(z & 1);
      for (let b = 0; b < wide; b++) data[o + b] = at >> (8 * b);
    }
  }
}

export class Pack {
  readonly meshes = new Map<string, RawMesh>();
  readonly lights: LampInfo[];
  private readonly base: number;

  constructor(private readonly buf: ArrayBuffer) {
    const len = new DataView(buf).getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))) as { squeezed?: 1; meshes: RawMesh[]; lights?: LampInfo[] };
    for (const m of head.meshes) this.meshes.set(m.name, m);
    this.lights = head.lights ?? [];
    this.base = 4 + len;
    if (head.squeezed) unsqueeze(new Uint8Array(buf, this.base), head.meshes);
  }

  static async load(url: string): Promise<Pack> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: ${res.status}`);
    return new Pack(await res.arrayBuffer());
  }

  bytes(m: RawMesh): Uint8Array {
    return new Uint8Array(this.buf, this.base + m.vo, m.v * m.stride);
  }

  index(m: RawMesh): Uint16Array | Uint32Array {
    return m.u32 ? new Uint32Array(this.buf, this.base + m.io, m.i) : new Uint16Array(this.buf, this.base + m.io, m.i);
  }

  /**
   * A mesh as geometry. `keep` picks the parts, `paint` recolours tinted vertices (1 trim, 2 hull),
   * `pivots` adds what the puppet shader needs to move the parts.
   */
  geometry(name: string, opt: { keep?: (p: Part) => boolean; paint?: (tint: number) => [number, number, number] | null; pivots?: boolean; into?: THREE.BufferGeometry } = {}): THREE.BufferGeometry | null {
    const m = this.meshes.get(name);
    if (!m) return null;
    const g = opt.into ?? new THREE.BufferGeometry();
    let bytes = this.bytes(m);
    let idx = this.index(m);
    if (opt.keep) {
      const on = m.parts.map(opt.keep);
      const partAt = (v: number): number => bytes[v * m.stride + 6];
      const map = new Int32Array(m.v).fill(-1);
      let n = 0;
      for (let v = 0; v < m.v; v++) if (on[partAt(v)]) map[v] = n++;
      const nb = new Uint8Array(n * m.stride);
      for (let v = 0; v < m.v; v++) if (map[v] >= 0) nb.set(bytes.subarray(v * m.stride, (v + 1) * m.stride), map[v] * m.stride);
      const ni: number[] = [];
      for (let i = 0; i < idx.length; i++) if (map[idx[i]] >= 0) ni.push(map[idx[i]]);
      bytes = nb;
      idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    } else if (opt.paint) {
      bytes = bytes.slice();
    }
    const n = bytes.length / m.stride;
    if (opt.paint) {
      for (let v = 0; v < n; v++) {
        const o = v * m.stride;
        const t = bytes[o + 11];
        const c = t ? opt.paint(t) : null;
        if (c) for (let k = 0; k < 3; k++) bytes[o + 12 + k] = c[k];
      }
    }
    const i16 = new THREE.InterleavedBuffer(new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2), m.stride / 2);
    const i8 = new THREE.InterleavedBuffer(new Int8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength), m.stride);
    const u8 = new THREE.InterleavedBuffer(new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength), m.stride);
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(i16, 3, 0, true));
    g.setAttribute('aSurf', new THREE.InterleavedBufferAttribute(u8, 2, 6, false));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(i8, 3, 8, true));
    g.setAttribute('aCol', new THREE.InterleavedBufferAttribute(u8, 4, 12, true));
    if (m.stride >= 24) {
      g.setAttribute('aSky', new THREE.InterleavedBufferAttribute(u8, 3, 16, true));
      g.setAttribute('aLamp', new THREE.InterleavedBufferAttribute(u8, 3, 20, true));
    }
    if (opt.pivots) {
      const pv = new Float32Array(n * 4);
      for (let v = 0; v < n; v++) {
        const p = m.parts[bytes[v * m.stride + 6]];
        pv.set([p.pivot[0], p.pivot[1], p.pivot[2], p.anim], v * 4);
      }
      g.setAttribute('aPivot', new THREE.BufferAttribute(pv, 4));
    }
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.userData = { lo: m.lo, span: m.span };
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(m.lo[0] + m.span[0] / 2, m.lo[1] + m.span[1] / 2, m.lo[2] + m.span[2] / 2), Math.hypot(...m.span) / 2 + 0.5);
    return g;
  }
}
