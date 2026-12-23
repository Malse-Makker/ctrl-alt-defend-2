// The stage: renderer, camera, shadow pass, glow and the frame loop's quality control.
import * as THREE from 'three';
import { COMMON } from './glsl';
import { dayLight, type DayLight } from './day';
import type { RoomLook } from '../sim/data/level-types';

export type Quality = 'low' | 'medium' | 'high';
export type View = 'wide' | 'tall';

export interface Insets {
  l: number;
  r: number;
  t: number;
  b: number;
}

/** What a round needs to know about where you are looking from. The small stage on a card has its own. */
export interface Eyes {
  readonly u: Record<string, THREE.IUniform>;
  readonly camera: THREE.PerspectiveCamera;
  readonly view: View;
  addShake(a: number): void;
  setPulse(v: number, color?: [number, number, number]): void;
}

const MAXW = 6;

const FSQ = new THREE.PlaneGeometry(2, 2);
const FSV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`;

export class Stage implements Eyes {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  /** The same things once more, drawn from the light for shadows. */
  readonly casters = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(24, 1, 1, 160);
  private readonly shCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 80);
  private shadowRT!: THREE.WebGLRenderTarget;
  private mainRT!: THREE.WebGLRenderTarget;
  private bloom: THREE.WebGLRenderTarget[] = [];
  private readonly postScene = new THREE.Scene();
  private readonly postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: THREE.Mesh;
  private readonly downMat: THREE.ShaderMaterial;
  private readonly blurMat: THREE.ShaderMaterial;
  private readonly finalMat: THREE.ShaderMaterial;
  private readonly copyMat: THREE.ShaderMaterial;
  quality: Quality = 'high';
  view: View = 'wide';
  /** Render scale, lowered by itself when frames take too long. */
  scale = 1;
  width = 1;
  height = 1;
  dpr = 1;
  room = { w: 22, h: 12 };
  wallH = 2.3;
  insets: Insets = { l: 0, r: 0, t: 0, b: 0 };
  day: DayLight = dayLight(9);
  /** Camera offsets the player controls. */
  zoom = 1;
  pan = new THREE.Vector2();
  private shake = 0;
  private shakeT = 0;
  private readonly base = { pos: new THREE.Vector3(), target: new THREE.Vector3(), dist: 30 };
  private readonly dirWide = new THREE.Vector3(0, Math.sin(0.93), Math.cos(0.93));
  /** Extra camera sway, used by the title screen and by boss entrances. */
  sway = new THREE.Vector2();
  readonly u: Record<string, THREE.IUniform>;

  constructor(readonly canvas: HTMLCanvasElement) {
    THREE.ColorManagement.enabled = false;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false, depth: false });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.autoClear = false;
    this.renderer.info.autoReset = false;
    this.scene.matrixAutoUpdate = false;
    this.u = {
      uTime: { value: 0 },
      uEye: { value: new THREE.Vector3() },
      uKeyDir: { value: new THREE.Vector3(0, 1, 0) },
      uKeyCol: { value: new THREE.Vector3() },
      uSkyCol: { value: new THREE.Vector3() },
      uGndCol: { value: new THREE.Vector3() },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunCol: { value: new THREE.Vector3() },
      uLamp: { value: 0 },
      uExpo: { value: 0.82 },
      uSat: { value: 1 },
      uLift: { value: new THREE.Vector3() },
      uWinR: { value: Array.from({ length: MAXW }, () => new THREE.Vector4()) },
      uWinS: { value: Array.from({ length: MAXW }, () => new THREE.Vector4()) },
      uWinN: { value: 0 },
      uShMat: { value: new THREE.Matrix4() },
      uShadow: { value: null },
      uNoise: { value: noiseTexture() },
      uFloorL: { value: null },
      uRoom: { value: new THREE.Vector4(22, 12, 1 / 2048, 1) },
      uDark: { value: 0 },
      uOut0: { value: new THREE.Vector3() },
      uOut1: { value: new THREE.Vector3() },
      uBg: { value: new THREE.Vector3() },
    };
    this.downMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FSV.replace('varying', 'out'),
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 px; uniform float first;
        vec3 g(vec2 q){ vec4 c=texture(t,q); return first>0.5? c.rgb*c.rgb*c.a : c.rgb; }
        void main(){ o=vec4((g(vUv+px*vec2(-1,-1))+g(vUv+px*vec2(1,-1))+g(vUv+px*vec2(-1,1))+g(vUv+px*vec2(1,1)))*0.25,1.0); }`,
      uniforms: { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: 0 } },
      depthTest: false,
      depthWrite: false,
    });
    this.blurMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FSV.replace('varying', 'out'),
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; uniform vec2 d;
        void main(){ vec3 c=texture(t,vUv).rgb*0.227; c+=(texture(t,vUv+d*1.3846).rgb+texture(t,vUv-d*1.3846).rgb)*0.3162; c+=(texture(t,vUv+d*3.2308).rgb+texture(t,vUv-d*3.2308).rgb)*0.0703; o=vec4(c,1.0); }`,
      uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } },
      depthTest: false,
      depthWrite: false,
    });
    this.finalMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FSV.replace('varying', 'out'),
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t,b0,b1,b2; uniform float amt,vig,pulse; uniform vec3 pulseCol; uniform float asp;
        void main(){
          vec3 c=texture(t,vUv).rgb;
          vec3 g=texture(b0,vUv).rgb*0.55+texture(b1,vUv).rgb*0.6+texture(b2,vUv).rgb*0.75;
          c=1.0-(1.0-c)*(1.0-clamp(sqrt(max(g,0.0))*amt,0.0,1.0)*vec3(1.0));
          vec2 q=(vUv-0.5)*vec2(min(asp,1.6),1.0);
          float r=dot(q,q);
          c*=1.0-vig*smoothstep(0.15,0.95,r);
          c=mix(c,pulseCol,pulse*smoothstep(0.12,0.75,r));
          float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(0.0671,0.00584))))-0.5;
          o=vec4(c+n/255.0,1.0);
        }`,
      uniforms: { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, amt: { value: 0.62 }, vig: { value: 0.34 }, pulse: { value: 0 }, pulseCol: { value: new THREE.Vector3(0.75, 0.12, 0.06) }, asp: { value: 1 } },
      depthTest: false,
      depthWrite: false,
    });
    this.copyMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: FSV.replace('varying', 'out'),
      fragmentShader: `precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D t; void main(){ o=vec4(texture(t,vUv).rgb,1.0); }`,
      uniforms: { t: { value: null } },
      depthTest: false,
      depthWrite: false,
    });
    this.quad = new THREE.Mesh(FSQ, this.finalMat);
    this.quad.frustumCulled = false;
    this.postScene.add(this.quad);
    this.makeShadow(2048);
  }

  private makeShadow(size: number): void {
    this.shadowRT?.dispose();
    const rt = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, stencilBuffer: false });
    const dt = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
    dt.compareFunction = THREE.LessEqualCompare;
    dt.minFilter = dt.magFilter = THREE.LinearFilter;
    rt.depthTexture = dt;
    this.shadowRT = rt;
    // Portraits are taken before the first frame: the texture has to exist by then.
    this.renderer.setRenderTarget(rt);
    this.renderer.clear(false, true, false);
    this.renderer.setRenderTarget(null);
    this.u.uShadow.value = dt;
    (this.u.uRoom.value as THREE.Vector4).z = 1 / size;
  }

  setQuality(q: Quality): void {
    this.quality = q;
    this.makeShadow(q === 'high' ? 2048 : q === 'medium' ? 1536 : 1024);
    (this.u.uRoom.value as THREE.Vector4).w = q === 'low' ? 0 : 1;
    this.resize(this.width, this.height);
  }

  setRoom(w: number, h: number, look: RoomLook, floorLight: THREE.Texture): void {
    this.room = { w, h };
    this.wallH = look.wall.height ?? 2.3;
    const R = this.u.uRoom.value as THREE.Vector4;
    R.x = w;
    R.y = h;
    this.u.uFloorL.value = floorLight;
    const wins = look.windows.slice(0, MAXW);
    this.u.uWinN.value = wins.length;
    wins.forEach((v, i) => {
      (this.u.uWinR.value as THREE.Vector4[])[i].set(v.a, v.b, v.lo, v.hi);
      const side = v.side === 'n' ? 0 : v.side === 'w' ? 1 : 2;
      (this.u.uWinS.value as THREE.Vector4[])[i].set(side, v.n, v.side === 'e' ? w + 0.1 : -0.1, 0);
    });
    this.frame();
  }

  setHour(hour: number, indoor = false): void {
    this.light(dayLight(hour, indoor));
  }

  private light(d: DayLight): void {
    this.day = d;
    (this.u.uSunDir.value as THREE.Vector3).copy(d.sunDir);
    (this.u.uSunCol.value as THREE.Vector3).copy(d.sun);
    (this.u.uKeyDir.value as THREE.Vector3).copy(d.keyDir);
    (this.u.uKeyCol.value as THREE.Vector3).copy(d.key);
    (this.u.uSkyCol.value as THREE.Vector3).copy(d.sky);
    (this.u.uGndCol.value as THREE.Vector3).copy(d.gnd);
    (this.u.uLift.value as THREE.Vector3).copy(d.lift);
    (this.u.uOut0.value as THREE.Vector3).copy(d.out0);
    (this.u.uOut1.value as THREE.Vector3).copy(d.out1);
    (this.u.uBg.value as THREE.Vector3).copy(d.bg);
    this.u.uLamp.value = d.lamp;
    this.u.uSat.value = d.sat;
  }

  resize(w: number, h: number): void {
    this.width = Math.max(1, w);
    this.height = Math.max(1, h);
    const cap = this.quality === 'high' ? 2 : this.quality === 'medium' ? 1.5 : 1;
    this.dpr = Math.min(window.devicePixelRatio || 1, cap);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.view = this.width / this.height < 0.85 ? 'tall' : 'wide';
    this.targets();
    this.frame();
  }

  private targets(): void {
    const s = this.dpr * this.scale;
    const w = Math.max(2, Math.round(this.width * s));
    const h = Math.max(2, Math.round(this.height * s));
    this.mainRT?.dispose();
    for (const b of this.bloom) b.dispose();
    this.mainRT = new THREE.WebGLRenderTarget(w, h, { samples: this.quality === 'low' ? 0 : this.dpr * this.scale > 1.4 ? 2 : 4, depthBuffer: true, stencilBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.bloom = [];
    for (let i = 0; i < 3; i++) {
      const k = 4 << i;
      for (let j = 0; j < 2; j++) this.bloom.push(new THREE.WebGLRenderTarget(Math.max(2, w / k) | 0, Math.max(2, h / k) | 0, { depthBuffer: false, type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }));
    }
  }

  setScale(s: number): void {
    if (Math.abs(s - this.scale) < 0.01) return;
    this.scale = s;
    this.targets();
  }

  /** Put the camera so that the whole room fits between the panels. */
  frame(): void {
    const { w, h } = this.room;
    const cam = this.camera;
    cam.aspect = this.width / this.height;
    cam.fov = this.view === 'tall' ? 30 : 24;
    cam.updateProjectionMatrix();
    const dir = this.view === 'wide' ? this.dirWide.clone() : new THREE.Vector3(Math.cos(0.98), Math.sin(0.98), 0);
    const pts: THREE.Vector3[] = [];
    const top = this.wallH + 0.1;
    if (this.view === 'wide') {
      for (const x of [-0.45, w + 0.45]) pts.push(new THREE.Vector3(x, -0.2, h + 0.45), new THREE.Vector3(x * 0.98, top, -0.2), new THREE.Vector3(x, -0.3, 0));
    } else {
      for (const z of [-0.45, h + 0.45]) pts.push(new THREE.Vector3(w + 0.45, -0.2, z), new THREE.Vector3(-0.2, top, z), new THREE.Vector3(0, -0.3, z));
    }
    const nx0 = (this.insets.l / this.width) * 2 - 1;
    const nx1 = 1 - (this.insets.r / this.width) * 2;
    const ny0 = (this.insets.b / this.height) * 2 - 1;
    const ny1 = 1 - (this.insets.t / this.height) * 2;
    const target = new THREE.Vector3(w / 2, 0, h / 2);
    let dist = 30;
    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const p = new THREE.Vector3();
    for (let k = 0; k < 24; k++) {
      cam.position.copy(target).addScaledVector(dir, dist);
      cam.lookAt(target);
      cam.updateMatrixWorld();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const q of pts) {
        p.copy(q).project(cam);
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      dist *= Math.max((x1 - x0) / (nx1 - nx0), (y1 - y0) / (ny1 - ny0)) ** 0.85;
      right.setFromMatrixColumn(cam.matrixWorld, 0);
      up.setFromMatrixColumn(cam.matrixWorld, 1);
      const hh = Math.tan((cam.fov * Math.PI) / 360) * dist;
      target.addScaledVector(right, ((x0 + x1) / 2 - (nx0 + nx1) / 2) * hh * cam.aspect * 0.9);
      target.addScaledVector(up, ((y0 + y1) / 2 - (ny0 + ny1) / 2) * hh * 0.9);
    }
    this.base.target.copy(target);
    this.base.dist = dist;
    this.base.pos.copy(target).addScaledVector(dir, dist);
  }

  /** Half the size of what you see at the middle of the room, in tiles. */
  private half(zoom: number): { x: number; y: number } {
    const y = (Math.tan((this.camera.fov * Math.PI) / 360) * this.base.dist) / zoom;
    return { x: y * this.camera.aspect, y };
  }

  private hold(): void {
    const a = this.half(1);
    const b = this.half(this.zoom);
    this.pan.x = Math.max(b.x - a.x, Math.min(a.x - b.x, this.pan.x));
    this.pan.y = Math.max(b.y - a.y, Math.min(a.y - b.y, this.pan.y));
  }

  /** Closer or further, while the spot under the pointer stays under the pointer. */
  zoomAt(px: number, py: number, zoom: number): void {
    const z = Math.max(1, Math.min(2.6, zoom));
    const a = this.half(this.zoom);
    const b = this.half(z);
    this.pan.x += ((px / this.width) * 2 - 1) * (a.x - b.x);
    this.pan.y += (1 - (py / this.height) * 2) * (a.y - b.y);
    this.zoom = z;
    this.hold();
  }

  panBy(dx: number, dy: number): void {
    const a = this.half(this.zoom);
    this.pan.x -= (dx / this.width) * 2 * a.x;
    this.pan.y += (dy / this.height) * 2 * a.y;
    this.hold();
  }

  /** Shake and pulses can be switched off. */
  calm = false;

  addShake(a: number): void {
    if (!this.calm) this.shake = Math.min(1, this.shake + a);
  }

  /** How red the edges of the screen are (a leak, low Focus). */
  setPulse(v: number, color?: [number, number, number]): void {
    this.finalMat.uniforms.pulse.value = v;
    if (color) (this.finalMat.uniforms.pulseCol.value as THREE.Vector3).set(...color);
  }

  /** Slide the picture this many pixels, to keep something out from under a panel. Eases there. */
  slide = { x: 0, y: 0 };
  private slid = { x: 0, y: 0 };

  /** A moment in which the camera leans in on somebody. It goes back by itself. */
  private lean: { at: () => { x: number; z: number } | null; zoom: number; left: number; k: number; x: number; z: number } | null = null;

  glance(at: () => { x: number; z: number } | null, zoom: number, seconds: number): void {
    const p = at();
    if (this.calm || !p) return;
    this.lean = { at, zoom, left: seconds, k: this.lean?.k ?? 0, x: this.lean?.x ?? p.x, z: this.lean?.z ?? p.z };
  }

  /** Back at once: somebody wants to do something. */
  letGo(): void {
    if (this.lean) this.lean.left = 0;
  }

  private placeCamera(dt: number): void {
    const cam = this.camera;
    const dir = this.base.pos.clone().sub(this.base.target).normalize();
    const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    const up = dir.clone().cross(right);
    let dist = this.base.dist / this.zoom;
    const t = this.base.target.clone().addScaledVector(right, this.pan.x).addScaledVector(up, this.pan.y);
    const ease = 1 - Math.exp(-dt * 9);
    this.slid.x += (this.slide.x - this.slid.x) * ease;
    this.slid.y += (this.slide.y - this.slid.y) * ease;
    const see = this.half(this.zoom);
    t.addScaledVector(right, (-this.slid.x / this.width) * 2 * see.x).addScaledVector(up, (this.slid.y / this.height) * 2 * see.y);
    const l = this.lean;
    if (l) {
      l.left -= dt;
      const p = l.at();
      if (p) {
        l.x += (p.x - l.x) * Math.min(1, dt * 6);
        l.z += (p.z - l.z) * Math.min(1, dt * 6);
      }
      l.k += ((l.left > 0 ? 1 : 0) - l.k) * (1 - Math.exp(-dt * (l.left > 0 ? 5 : 4)));
      const k = l.k * l.k * (3 - 2 * l.k);
      t.lerp(new THREE.Vector3(l.x, 0.7, l.z), k * 0.85);
      dist += (Math.min(dist, this.base.dist / l.zoom) - dist) * k;
      if (l.left <= 0 && l.k < 0.005) this.lean = null;
    }
    cam.position.copy(t).addScaledVector(dir, dist).addScaledVector(right, this.sway.x * dist * 0.1).addScaledVector(up, this.sway.y * dist * 0.1);
    if (this.shake > 0.001) {
      this.shakeT += dt * 34;
      const a = this.shake * this.shake * dist * 0.012;
      const n = (k: number): number => Math.sin(this.shakeT * k) * Math.cos(this.shakeT * (k * 0.63) + k);
      cam.position.addScaledVector(right, n(1.1) * a).addScaledVector(up, n(1.7) * a);
      t.addScaledVector(right, n(1.1) * a * 0.7).addScaledVector(up, n(1.7) * a * 0.7);
      this.shake *= Math.exp(-dt * 5.5);
    }
    cam.lookAt(t);
    cam.updateMatrixWorld();
    (this.u.uEye.value as THREE.Vector3).copy(cam.position);
  }

  private placeShadow(c = this.shCam): void {
    const { w, h } = this.room;
    const mid = new THREE.Vector3(w / 2, 0.6, h / 2);
    const d = this.u.uKeyDir.value as THREE.Vector3;
    c.position.copy(mid).addScaledVector(d, 30);
    c.up.set(0, 0, -1);
    c.lookAt(mid);
    c.updateMatrixWorld();
    const inv = c.matrixWorld.clone().invert();
    let x = 0, y = 0;
    const p = new THREE.Vector3();
    for (const a of [-1.2, w + 0.6]) for (const b of [0, 2.4]) for (const e of [-0.4, h + 0.4]) {
      p.set(a, b, e).applyMatrix4(inv);
      x = Math.max(x, Math.abs(p.x));
      y = Math.max(y, Math.abs(p.y));
    }
    c.left = -x;
    c.right = x;
    c.top = y;
    c.bottom = -y;
    c.near = 14;
    c.far = 46;
    c.updateProjectionMatrix();
    (this.u.uShMat.value as THREE.Matrix4).multiplyMatrices(c.projectionMatrix, inv);
  }

  private pass(mat: THREE.ShaderMaterial, rt: THREE.WebGLRenderTarget | null): void {
    this.quad.material = mat;
    this.renderer.setRenderTarget(rt);
    this.renderer.render(this.postScene, this.postCam);
  }

  render(dt: number): void {
    const r = this.renderer;
    r.info.reset();
    this.u.uTime.value += dt;
    this.placeCamera(dt);
    this.placeShadow();
    r.setRenderTarget(this.shadowRT);
    r.clear(false, true, false);
    r.render(this.casters, this.shCam);
    r.setRenderTarget(this.mainRT);
    r.setClearColor(0, 0);
    r.clear(true, true, false);
    r.render(this.scene, this.camera);
    const low = this.quality === 'low';
    if (!low) {
      let src: THREE.Texture = this.mainRT.texture;
      let sw = this.mainRT.width;
      let sh = this.mainRT.height;
      for (let i = 0; i < 3; i++) {
        const a = this.bloom[i * 2];
        const b = this.bloom[i * 2 + 1];
        this.downMat.uniforms.t.value = src;
        (this.downMat.uniforms.px.value as THREE.Vector2).set(1 / sw, 1 / sh);
        this.downMat.uniforms.first.value = i === 0 ? 1 : 0;
        this.pass(this.downMat, a);
        this.blurMat.uniforms.t.value = a.texture;
        (this.blurMat.uniforms.d.value as THREE.Vector2).set(1 / a.width, 0);
        this.pass(this.blurMat, b);
        this.blurMat.uniforms.t.value = b.texture;
        (this.blurMat.uniforms.d.value as THREE.Vector2).set(0, 1 / a.height);
        this.pass(this.blurMat, a);
        src = a.texture;
        sw = a.width;
        sh = a.height;
      }
    }
    const f = this.finalMat.uniforms;
    f.t.value = this.mainRT.texture;
    f.b0.value = this.bloom[0].texture;
    f.b1.value = this.bloom[2].texture;
    f.b2.value = this.bloom[4].texture;
    f.amt.value = low ? 0 : 0.62;
    f.asp.value = this.width / this.height;
    this.pass(this.finalMat, null);
  }

  // ---------------------------------------------------------------- the small theatre

  private filmRT: THREE.WebGLRenderTarget | null = null;
  private filmShade: THREE.WebGLRenderTarget | null = null;
  private filmCam: THREE.OrthographicCamera | null = null;

  /**
   * One frame of another scene, on a canvas in the interface. It borrows the main canvas: call it before
   * `render`, which paints over it. `room` is how many tiles the light has to cover.
   */
  film(o: { scene: THREE.Scene; casters: THREE.Scene; camera: THREE.PerspectiveCamera; room: { w: number; h: number }; to: HTMLCanvasElement; dt: number }): void {
    const r = this.renderer;
    const { u } = this;
    const w = Math.min(o.to.width, r.domElement.width);
    const h = Math.min(o.to.height, r.domElement.height);
    if (w < 2 || h < 2) return;
    const size = 512;
    if (!this.filmShade) {
      this.filmShade = new THREE.WebGLRenderTarget(size, size, { depthBuffer: true, stencilBuffer: false });
      const dt = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
      dt.compareFunction = THREE.LessEqualCompare;
      dt.minFilter = dt.magFilter = THREE.LinearFilter;
      this.filmShade.depthTexture = dt;
      this.filmCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 80);
    }
    if (!this.filmRT || this.filmRT.width !== w || this.filmRT.height !== h) {
      this.filmRT?.dispose();
      this.filmRT = new THREE.WebGLRenderTarget(w, h, { samples: 4, depthBuffer: true, stencilBuffer: false });
    }
    const R = u.uRoom.value as THREE.Vector4;
    const keep = {
      day: this.day,
      eye: (u.uEye.value as THREE.Vector3).clone(),
      winN: u.uWinN.value as number,
      room: R.clone(),
      floor: u.uFloorL.value as THREE.Texture | null,
      sh: (u.uShMat.value as THREE.Matrix4).clone(),
      shadow: u.uShadow.value as THREE.Texture,
      expo: u.uExpo.value as number,
      own: this.room,
    };
    this.setHour(10.5);
    u.uWinN.value = 0;
    u.uFloorL.value = evenLight();
    u.uExpo.value = 0.95;
    R.set(o.room.w, o.room.h, 1 / size, 1);
    (u.uKeyDir.value as THREE.Vector3).set(-0.45, 0.72, 0.52).normalize();
    (u.uEye.value as THREE.Vector3).copy(o.camera.position);
    this.room = o.room;
    this.placeShadow(this.filmCam!);
    // Nobody may read the depth they are drawing into.
    u.uShadow.value = keep.shadow;
    r.setRenderTarget(this.filmShade);
    r.clear(false, true, false);
    r.render(o.casters, this.filmCam!);
    u.uShadow.value = this.filmShade.depthTexture;
    r.setRenderTarget(this.filmRT);
    const bg = this.filmBack;
    r.setClearColor(new THREE.Color(bg[0], bg[1], bg[2]), 1);
    r.clear(true, true, false);
    r.render(o.scene, o.camera);
    this.copyMat.uniforms.t.value = this.filmRT.texture;
    const port = r.getPixelRatio();
    r.setRenderTarget(null);
    r.setViewport(0, 0, w / port, h / port);
    this.quad.material = this.copyMat;
    r.render(this.postScene, this.postCam);
    r.setViewport(0, 0, this.width, this.height);
    o.to.getContext('2d')!.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, o.to.width, o.to.height);
    this.light(keep.day);
    (u.uEye.value as THREE.Vector3).copy(keep.eye);
    u.uWinN.value = keep.winN;
    R.copy(keep.room);
    u.uFloorL.value = keep.floor;
    (u.uShMat.value as THREE.Matrix4).copy(keep.sh);
    u.uShadow.value = keep.shadow;
    u.uExpo.value = keep.expo;
    this.room = keep.own;
  }

  /** The wall behind the small stage. */
  private readonly filmBack = [0.059, 0.427, 0.443] as const;

  /** Where a screen point hits the floor (or a plane at `y`), in tiles. */
  pick(px: number, py: number, y = 0): THREE.Vector3 | null {
    const p = new THREE.Vector3((px / this.width) * 2 - 1, 1 - (py / this.height) * 2, 0.5).unproject(this.camera);
    const d = p.sub(this.camera.position);
    if (d.y >= -1e-4) return null;
    return this.camera.position.clone().addScaledVector(d, (y - this.camera.position.y) / d.y);
  }

  /** Where a spot in the room is on screen, in CSS pixels. */
  project(x: number, y: number, z: number): { x: number; y: number } {
    const p = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: ((p.x + 1) / 2) * this.width, y: ((1 - p.y) / 2) * this.height };
  }
}

let even: THREE.DataTexture | null = null;
/** The light on a floor without a room around it: the same everywhere. */
export function evenLight(): THREE.DataTexture {
  if (!even) {
    even = new THREE.DataTexture(new Uint8Array([60, 60, 60, 255, 245, 245, 245, 255]), 1, 2, THREE.RGBAFormat);
    even.needsUpdate = true;
  }
  return even;
}

/** Four channels of tiling noise: soft grain, coarse grain, weave, speckle. */
function noiseTexture(): THREE.DataTexture {
  const n = 128;
  const d = new Uint8Array(n * n * 4);
  let s = 1234567;
  const rnd = (): number => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const layer = (cell: number): Float32Array => {
    const m = n / cell;
    const g = Float32Array.from({ length: m * m }, rnd);
    const o = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const fx = x / cell, fy = y / cell;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      const tx = fx - ix, ty = fy - iy;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (a: number, b: number): number => g[((b % m) * m) + (a % m)];
      o[y * n + x] = (at(ix, iy) * (1 - sx) + at(ix + 1, iy) * sx) * (1 - sy) + (at(ix, iy + 1) * (1 - sx) + at(ix + 1, iy + 1) * sx) * sy;
    }
    return o;
  };
  const a = layer(16), b = layer(8), c = layer(4), e = layer(2);
  for (let i = 0; i < n * n; i++) {
    const x = i % n, y = (i / n) | 0;
    d[i * 4] = 255 * (a[i] * 0.5 + b[i] * 0.3 + c[i] * 0.2);
    d[i * 4 + 1] = 255 * (b[i] * 0.45 + c[i] * 0.3 + e[i] * 0.25);
    d[i * 4 + 2] = 255 * (0.5 + 0.25 * Math.sin((x / n) * Math.PI * 64) * Math.sin((y / n) * Math.PI * 64) + 0.25 * (e[i] - 0.5));
    d[i * 4 + 3] = 255 * rnd();
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

export function shaderDefs(extra: Record<string, unknown> = {}): { header: string; defines: Record<string, unknown> } {
  return { header: COMMON, defines: extra };
}
