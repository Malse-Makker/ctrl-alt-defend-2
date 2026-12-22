// Everything that runs from one place to another: cords on the floor, light, wind. One mesh, filled again every frame.
import * as THREE from 'three';
import { COMMON } from './glsl';
import type { RGB } from './fx';
import type { Stage } from './stage';

const MAX = 6000;

export interface LineOpt {
  /** Width at the end; the same as at the start if you leave it out. */
  to?: number;
  /** 0 paints over, 1 adds light. */
  add?: number;
  /** Lies flat instead of turning to you. */
  flat?: boolean;
  /** 0 is a cable with a shine on it, 1 fades out to its edges. */
  soft?: number;
  /** Fades in at the start and out at the end, this share of the length. */
  ends?: number;
}

export class Lines {
  readonly mesh: THREE.Mesh;
  private readonly geo = new THREE.BufferGeometry();
  private readonly pos = new Float32Array(MAX * 3);
  private readonly col = new Float32Array(MAX * 4);
  /** Across (-1 to 1), adds light, soft. */
  private readonly how = new Float32Array(MAX * 3);
  private n = 0;
  private quads = 0;

  constructor(private readonly stage: Stage) {
    const ix = new Uint16Array(MAX * 3);
    // Lines are pairs of points; `skip` below makes the quad between two lines invisible.
    for (let i = 0; i < MAX / 2 - 1; i++) ix.set([i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2], i * 6);
    this.geo.setIndex(new THREE.BufferAttribute(ix, 1));
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('aC', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('aH', new THREE.BufferAttribute(this.how, 3).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...stage.u },
      vertexShader: `${COMMON} attribute vec4 aC; attribute vec3 aH; varying vec4 vC; varying vec3 vH;
        void main(){ vC=aC; vH=aH; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }`,
      fragmentShader: `${COMMON} varying vec4 vC; varying vec3 vH;
        void main(){ float e=1.0-abs(vH.x); float al=vC.a*mix(smoothstep(0.0,0.25,e),e*e*(3.0-2.0*e),vH.z); if(al<0.004) discard;
          vec3 l=mix(vec3(1.0),clamp(sqrt(uSkyCol+uKeyCol*0.6+uLamp*0.25),0.35,1.0),0.7*(1.0-vH.y));
          float shine=mix(0.62+0.5*smoothstep(0.5,0.0,abs(vH.x+0.25)),1.0,vH.z);
          gl_FragColor=vec4(vC.rgb*l*shine*al,al*(1.0-vH.y)); }`,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    this.mesh = new THREE.Mesh(this.geo, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 23;
  }

  private put(x: number, y: number, z: number, c: RGB, a: number, side: number, add: number, soft: number): void {
    const i = this.n++;
    this.pos[i * 3] = x;
    this.pos[i * 3 + 1] = y;
    this.pos[i * 3 + 2] = z;
    this.col[i * 4] = c[0];
    this.col[i * 4 + 1] = c[1];
    this.col[i * 4 + 2] = c[2];
    this.col[i * 4 + 3] = a;
    this.how[i * 3] = side;
    this.how[i * 3 + 1] = add;
    this.how[i * 3 + 2] = soft;
  }

  /** For this frame only. `p`: x, y, z, x, y, z and so on. */
  line(p: readonly number[], w: number, c: RGB, a: number, o: LineOpt = {}): void {
    const k = p.length / 3;
    if (k < 2 || this.n + k * 2 + 4 > MAX) return;
    const m = this.stage.camera.matrixWorld.elements;
    // Towards you: the way the camera looks, turned round.
    const [vx, vy, vz] = o.flat ? [0, 1, 0] : [m[8], m[9], m[10]];
    const add = o.add ?? 0;
    const soft = o.soft ?? 0;
    for (let i = 0; i < k; i++) {
      const b = Math.max(0, i - 1) * 3;
      const f = Math.min(k - 1, i + 1) * 3;
      const dx = p[f] - p[b];
      const dy = p[f + 1] - p[b + 1];
      const dz = p[f + 2] - p[b + 2];
      let sx = dy * vz - dz * vy;
      let sy = dz * vx - dx * vz;
      let sz = dx * vy - dy * vx;
      const t = i / (k - 1);
      const len = Math.hypot(sx, sy, sz) || 1;
      const half = (w + ((o.to ?? w) - w) * t) / 2 / len;
      sx *= half;
      sy *= half;
      sz *= half;
      const [x, y, z] = [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]];
      const al = o.ends ? a * Math.min(1, t / o.ends, (1 - t) / o.ends) : a;
      // Twice the first and twice the last point: the quad to the next line has no width.
      if (i === 0) this.pair(x, y, z, 0, 0, 0, c, 0, add, soft);
      this.pair(x, y, z, sx, sy, sz, c, al, add, soft);
      if (i === k - 1) this.pair(x, y, z, 0, 0, 0, c, 0, add, soft);
    }
  }

  private pair(x: number, y: number, z: number, sx: number, sy: number, sz: number, c: RGB, a: number, add: number, soft: number): void {
    this.put(x - sx, y - sy, z - sz, c, a, -1, add, soft);
    this.put(x + sx, y + sy, z + sz, c, a, 1, add, soft);
  }

  end(): void {
    this.quads = Math.max(0, this.n / 2 - 1);
    this.mesh.visible = this.quads > 0;
    this.geo.setDrawRange(0, this.quads * 6);
    if (this.n) {
      for (const [k, w] of [['position', 3], ['aC', 4], ['aH', 3]] as const) {
        const at = this.geo.getAttribute(k) as THREE.BufferAttribute;
        at.clearUpdateRanges();
        at.addUpdateRange(0, this.n * w);
        at.needsUpdate = true;
      }
    }
    this.n = 0;
  }
}
