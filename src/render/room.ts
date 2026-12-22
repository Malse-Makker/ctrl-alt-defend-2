// A room of the office: baked furniture, floor, glass, light shafts and dust.
import * as THREE from 'three';
import { COMMON, LIGHT } from './glsl';
import { ADD_BLEND, floorMaterial, glassMaterial, roomCaster, roomMaterial, tableMaterial } from './materials';
import { drawFloor } from './floor';
import { Pack, type LampInfo } from './pack';
import type { Stage } from './stage';
import type { LevelDef } from '../sim/data/level-types';

const id2 = (n: number): string => `l${String(n).padStart(2, '0')}`;

export class Room {
  readonly group = new THREE.Group();
  readonly shadows = new THREE.Group();
  private readonly walls = new Map<string, THREE.Object3D[]>();
  lamps: LampInfo[] = [];
  private readonly trash: { dispose(): void }[] = [];

  private constructor(readonly level: LevelDef) {}

  static async load(stage: Stage, level: LevelDef, base = 'models/'): Promise<Room> {
    const r = new Room(level);
    const [pack, light] = await Promise.all([Pack.load(`${base}${id2(level.id)}.bin?v=${__MODELS__}`), new THREE.TextureLoader().loadAsync(`${base}${id2(level.id)}.webp?v=${__MODELS__}`)]);
    light.minFilter = THREE.LinearFilter;
    light.magFilter = THREE.LinearFilter;
    light.generateMipmaps = false;
    r.trash.push(light);
    r.lamps = pack.lights;
    for (const name of pack.meshes.keys()) {
      const g = pack.geometry(name);
      if (!g) continue;
      const glass = name.endsWith('.glass');
      const mat = glass ? glassMaterial(stage.u, g) : roomMaterial(stage.u, g);
      const m = new THREE.Mesh(g, mat);
      m.frustumCulled = false;
      if (glass) m.renderOrder = 20;
      r.group.add(m);
      r.trash.push(g, mat);
      const side = /^(wall|kerb)_[nesw]/.exec(name)?.[0];
      if (side) r.walls.set(side, [...(r.walls.get(side) ?? []), m]);
      if (!glass && name === 'room') {
        const cm = roomCaster(stage.u, g);
        const c = new THREE.Mesh(g, cm);
        c.frustumCulled = false;
        r.shadows.add(c);
        r.trash.push(cm);
      }
    }
    const map = drawFloor(level, stage.quality === 'low' ? 64 : 96);
    const fg = new THREE.PlaneGeometry(level.w, level.h);
    fg.rotateX(-Math.PI / 2);
    fg.translate(level.w / 2, 0, level.h / 2);
    const fm = floorMaterial(stage.u, map, level.look.floor.gloss);
    const floor = new THREE.Mesh(fg, fm);
    floor.frustumCulled = false;
    r.group.add(floor);
    r.trash.push(fg, fm, map);
    const tg = new THREE.PlaneGeometry(level.w * 9, level.h * 12);
    tg.rotateX(-Math.PI / 2);
    tg.translate(level.w / 2, -0.37, level.h / 2);
    const tm = tableMaterial(stage.u);
    const table = new THREE.Mesh(tg, tm);
    table.frustumCulled = false;
    table.renderOrder = 5;
    r.group.add(table);
    r.trash.push(tg, tm);
    if (!level.look.indoor) r.addShafts(stage);
    r.addDust(stage);
    stage.setRoom(level.w, level.h, level.look, light);
    r.setView(stage.view);
    return r;
  }

  /** The wall between you and the room is left out. */
  setView(view: 'wide' | 'tall'): void {
    const open = view === 'wide' ? 's' : 'e';
    for (const [k, list] of this.walls) {
      const [kind, side] = k.split('_');
      for (const o of list) o.visible = kind === 'wall' ? side !== open : side === open;
    }
  }

  private addShafts(stage: Stage): void {
    const L = this.level;
    const v: number[] = [];
    const uv: number[] = [];
    const ix: number[] = [];
    for (const w of L.look.windows) {
      const pw = (w.b - w.a) / w.n;
      for (let i = 0; i < w.n; i++) for (const y of [0.25, 0.5, 0.75]) {
        const yy = w.lo + (w.hi - w.lo) * y;
        const a0 = w.a + i * pw + 0.06;
        const a1 = a0 + pw - 0.12;
        const o = v.length / 3;
        for (const [a, t] of [[a0, 0], [a1, 0], [a1, 1], [a0, 1]]) {
          if (w.side === 'n') v.push(a, yy, 0);
          else v.push(w.side === 'w' ? 0 : L.w, yy, a);
          uv.push(a === a0 ? 0 : 1, t, w.side === 'n' ? 0 : w.side === 'w' ? 1 : 2);
        }
        ix.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    }
    if (!ix.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(uv, 3));
    g.setIndex(ix);
    const m = new THREE.ShaderMaterial({
      uniforms: stage.u,
      vertexShader: `${COMMON} attribute vec3 aT; varying vec3 vT; varying vec3 vP;
        void main(){ vec3 p=position; float s=aT.z<0.5?-uSunDir.z:aT.z<1.5?-uSunDir.x:uSunDir.x;
          p-=uSunDir*(p.y/max(uSunDir.y,0.12))*aT.y; vT=vec3(aT.xy,smoothstep(0.08,0.35,s)); vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); }`,
      fragmentShader: `${COMMON} varying vec3 vT; varying vec3 vP;
        void main(){ float e=smoothstep(0.0,0.3,vT.x)*smoothstep(1.0,0.7,vT.x);
          float n=texture(uNoise,vP.xz*0.05+vec2(uTime*0.004,vP.y*0.1)).r;
          float a=e*(1.0-vT.y)*smoothstep(0.0,0.12,vT.y)*vT.z*(0.5+n)*0.05;
          gl_FragColor=vec4(sqrt(uSunCol)*(1.0-uDark),a); }`,
      side: THREE.DoubleSide,
      ...ADD_BLEND,
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 30;
    this.group.add(o);
    this.trash.push(g, m);
  }

  private addDust(stage: Stage): void {
    const L = this.level;
    const n = 420;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) p.set([Math.random() * L.w, Math.random() * 2.2, Math.random() * L.h], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...stage.u, uPx: { value: 1 } },
      vertexShader: `${COMMON}${LIGHT.replace(/float ign[\s\S]*$/, '')} uniform float uPx; varying float vA;
        void main(){ vec3 p=position; float s=fract(p.x*7.31+p.z*3.7);
          p+=vec3(sin(uTime*0.13+s*40.0),sin(uTime*0.09+s*23.0),cos(uTime*0.11+s*31.0))*0.35;
          p.y=mod(p.y-uTime*0.012*(0.5+s),2.2);
          vA=sunWin(p)*(0.35+0.65*sin(uTime*0.7+s*50.0)*sin(uTime*0.7+s*50.0));
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.0); gl_PointSize=vA>0.02?(1.0+1.6*s)*uPx:0.0; }`,
      fragmentShader: `${COMMON} varying float vA; void main(){ vec2 q=gl_PointCoord-0.5; float d=smoothstep(0.5,0.1,length(q)); gl_FragColor=vec4(sqrt(uSunCol),d*vA*0.55); }`,
      ...ADD_BLEND,
    });
    const o = new THREE.Points(g, m);
    o.frustumCulled = false;
    o.renderOrder = 31;
    o.onBeforeRender = () => {
      m.uniforms.uPx.value = Math.max(1, stage.dpr * stage.scale * (stage.height / 700));
    };
    this.group.add(o);
    this.trash.push(g, m);
  }

  dispose(): void {
    this.group.removeFromParent();
    this.shadows.removeFromParent();
    for (const t of this.trash) t.dispose();
  }
}
