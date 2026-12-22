// What a tower reaches, drawn on the floor: the exact shape, with the dark side of every pillar in it.
import * as THREE from 'three';
import { T, type Board } from '../sim/board';
import { COMMON } from '../render/glsl';
import type { Stage } from '../render/stage';
import type { RGB } from '../render/fx';

const N = 144;

export class Reach {
  readonly mesh: THREE.Mesh;
  private readonly pos = new Float32Array((N + 1) * 3 * 3);
  private readonly geo = new THREE.BufferGeometry();
  private readonly mat: THREE.ShaderMaterial;
  private key = '';

  constructor(stage: Stage) {
    // Three rings: the middle, just inside the edge, the edge.
    const edge = new Float32Array((N + 1) * 3);
    const ix: number[] = [];
    for (let i = 0; i <= N; i++) {
      edge[i * 3] = 0;
      edge[i * 3 + 1] = 0;
      edge[i * 3 + 2] = 1;
      if (i < N) {
        const a = i * 3;
        const b = a + 3;
        ix.push(a, a + 1, b + 1, a + 1, a + 2, b + 2, a + 1, b + 2, b + 1);
      }
    }
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geo.setAttribute('aE', new THREE.BufferAttribute(edge, 1));
    this.geo.setIndex(ix);
    this.mat = new THREE.ShaderMaterial({
      uniforms: { ...stage.u, uC: { value: new THREE.Vector3(1, 1, 1) }, uMid: { value: new THREE.Vector3() } },
      vertexShader: `${COMMON} attribute float aE; varying float vE; varying vec3 vP; void main(){ vE=aE; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }`,
      fragmentShader: `${COMMON} varying float vE; varying vec3 vP; uniform vec3 uC,uMid;
        void main(){ float r=length(vP.xz-uMid.xz);
          float line=smoothstep(0.02,0.5,vE);
          float a=mix(0.13+0.03*sin(r*9.0-uTime*3.0),0.95,line);
          gl_FragColor=vec4(uC*a,a*0.75); }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 24;
    this.mesh.visible = false;
  }

  hide(): void {
    this.mesh.visible = false;
  }

  show(board: Board, tx: number, ty: number, range: number, o: { sight: boolean; c: RGB; blinds?: boolean }): void {
    this.mesh.visible = range > 0;
    (this.mat.uniforms.uC.value as THREE.Vector3).set(...o.c);
    const key = `${tx},${ty},${range},${o.sight},${o.blinds},${board.w},${board.boxes.length}`;
    if (key === this.key) return;
    this.key = key;
    const x = tx + 0.5;
    const y = ty + 0.5;
    (this.mat.uniforms.uMid.value as THREE.Vector3).set(x, 0, y);
    const stop = T.tall | (o.blinds ? T.blinds : 0);
    const W = 0.07;
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      // Never past the walls, and with sight never past something tall.
      let r = range;
      if (dx > 0) r = Math.min(r, (board.w - x) / dx);
      if (dx < 0) r = Math.min(r, -x / dx);
      if (dy > 0) r = Math.min(r, (board.h - y) / dy);
      if (dy < 0) r = Math.min(r, -y / dy);
      if (o.sight) {
        for (let k = 0.3; k < r; k += 0.05) {
          if (board.at(Math.floor(x + dx * k), Math.floor(y + dy * k)) & (stop | (dx < 0 ? T.mirror : 0))) {
            r = k;
            break;
          }
        }
      }
      for (let j = 0; j < 3; j++) {
        const q = j === 0 ? 0 : j === 1 ? Math.max(0, r - W) : r;
        this.pos.set([x + dx * q, 0.02, y + dy * q], (i * 3 + j) * 3);
      }
    }
    this.geo.attributes.position.needsUpdate = true;
  }
}
