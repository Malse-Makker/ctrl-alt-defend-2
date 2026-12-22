// Small pictures of towers and colleagues for the interface, taken with the game's own lights.
import * as THREE from 'three';
import { Puppets, type Pose } from './puppets';
import type { Stage } from './stage';

export interface Shot {
  kind: string;
  size: number;
  pose?: Partial<Pose>;
  /** Height in tiles that has to fit, and where its middle is. */
  tall?: number;
  mid?: number;
  /** Camera height angle in radians. */
  pitch?: number;
  also?: { kind: string; pose: Partial<Pose> }[];
}

/**
 * Takes the same picture on black and on white: the difference is how see-through each pixel is,
 * edges included.
 */
export class Portraits {
  private readonly scene = new THREE.Scene();
  private readonly pup: Puppets;
  private readonly cam = new THREE.PerspectiveCamera(16, 1, 0.5, 60);
  private readonly cache = new Map<string, string>();

  constructor(
    private readonly stage: Stage,
    source: Puppets,
  ) {
    this.pup = source.twin();
    this.scene.matrixAutoUpdate = false;
    this.scene.add(this.pup.group);
  }

  take(s: Shot): string {
    const key = JSON.stringify(s);
    const hit = this.cache.get(key);
    if (hit) return hit;
    const cv = this.canvas(s);
    const url = cv.toDataURL('image/png');
    this.cache.set(key, url);
    return url;
  }

  canvas(s: Shot): HTMLCanvasElement {
    const { stage } = this;
    const r = stage.renderer;
    const u = stage.u;
    const keep = {
      hour: stage.day,
      eye: (u.uEye.value as THREE.Vector3).clone(),
      winN: u.uWinN.value as number,
      room: (u.uRoom.value as THREE.Vector4).clone(),
      floor: u.uFloorL.value as THREE.Texture | null,
      sh: (u.uShMat.value as THREE.Matrix4).clone(),
      expo: u.uExpo.value as number,
    };
    stage.setHour(10.5);
    u.uWinN.value = 0;
    u.uFloorL.value = grey();
    u.uExpo.value = 0.92;
    (u.uShMat.value as THREE.Matrix4).makeTranslation(9, 9, 9);
    (u.uKeyDir.value as THREE.Vector3).set(-0.45, 0.72, 0.52).normalize();
    const mid = s.mid ?? 0.45;
    const tall = s.tall ?? 1.3;
    const pitch = s.pitch ?? 0.5;
    const d = tall / 2 / Math.tan((this.cam.fov * Math.PI) / 360) + 0.4;
    this.cam.position.set(0, mid + Math.sin(pitch) * d, Math.cos(pitch) * d);
    this.cam.lookAt(0, mid, 0);
    this.cam.updateMatrixWorld();
    (u.uEye.value as THREE.Vector3).copy(this.cam.position);
    this.pup.begin();
    this.pup.add(s.kind, { x: 0, y: 0, z: 0, turn: -0.5, ...s.pose });
    for (const o of s.also ?? []) this.pup.add(o.kind, { x: 0, y: 0, z: 0, turn: -0.5, ...o.pose });
    this.pup.end();
    const n = s.size;
    const rt = new THREE.WebGLRenderTarget(n, n, { samples: 4 });
    const shots = [0, 1].map((k) => {
      r.setRenderTarget(rt);
      r.setClearColor(k ? 0xffffff : 0, 1);
      r.clear(true, true, false);
      r.render(this.scene, this.cam);
      const b = new Uint8Array(n * n * 4);
      r.readRenderTargetPixels(rt, 0, 0, n, n, b);
      return b;
    });
    rt.dispose();
    r.setRenderTarget(null);
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const c = cv.getContext('2d')!;
    const img = c.createImageData(n, n);
    const [b, w] = shots;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = ((n - 1 - y) * n + x) * 4;
      const o = (y * n + x) * 4;
      const a = 1 - Math.max(0, w[i] - b[i], w[i + 1] - b[i + 1], w[i + 2] - b[i + 2]) / 255;
      for (let k = 0; k < 3; k++) img.data[o + k] = a > 0.004 ? Math.min(255, b[i + k] / a) : 0;
      img.data[o + 3] = Math.round(a * 255);
    }
    c.putImageData(img, 0, 0);
    stage.day = keep.hour;
    (u.uEye.value as THREE.Vector3).copy(keep.eye);
    u.uWinN.value = keep.winN;
    (u.uRoom.value as THREE.Vector4).copy(keep.room);
    u.uFloorL.value = keep.floor;
    (u.uShMat.value as THREE.Matrix4).copy(keep.sh);
    u.uExpo.value = keep.expo;
    return cv;
  }
}

let g: THREE.DataTexture | null = null;
function grey(): THREE.DataTexture {
  if (!g) {
    g = new THREE.DataTexture(new Uint8Array([60, 60, 60, 255, 245, 245, 245, 255]), 1, 2, THREE.RGBAFormat);
    g.needsUpdate = true;
  }
  return g;
}
