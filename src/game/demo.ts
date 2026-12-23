// The little films on the cards: a real round on a strip of office, with one tower and the person the
// card is about. What you see is what the rules do, so a film can never tell you something that is not so.
import * as THREE from 'three';
import type { Game } from '../sim/game';
import { Fx } from '../render/fx';
import type { Puppets } from '../render/puppets';
import type { Eyes, Stage } from '../render/stage';
import { STRIP, rehearse, type Act } from './acts';
import { LocalDriver } from './driver';
import { RoundView } from './view';

const QUIET = { play: (): void => undefined };
/** Seconds between the last one gone and the next showing. */
const PAUSE = 1.1;

class Window {
  g!: Game;
  driver!: LocalDriver;
  view!: RoundView;
  t = 0;
  rest = 0;
  wait = 0;

  constructor(
    readonly to: HTMLCanvasElement,
    readonly act: Act,
    readonly fx: Fx,
  ) {}
}

/** One small stage that plays every film on the screen, one after the other. */
export class Theatre {
  private readonly scene = new THREE.Scene();
  private readonly casters = new THREE.Scene();
  private readonly pup: Puppets;
  private readonly camera = new THREE.PerspectiveCamera(20, 1.6, 1, 60);
  private readonly eyes: Eyes;
  private readonly fx: Fx[] = [];
  private windows: Window[] = [];
  private turn = 0;

  constructor(
    private readonly stage: Stage,
    source: Puppets,
  ) {
    this.pup = source.twin();
    this.scene.matrixAutoUpdate = false;
    this.scene.add(this.pup.group);
    this.casters.add(this.pup.shadows);
    this.eyes = { u: stage.u, camera: this.camera, view: 'wide', addShake: () => undefined, setPulse: () => undefined };
  }

  /** A canvas that shows this act over and over for as long as it is on the page. */
  film(a: Act, w = 232, h = 150): HTMLCanvasElement {
    const cv = document.createElement('canvas');
    const k = Math.min(2, Math.max(1, devicePixelRatio || 1));
    cv.width = Math.round(w * k);
    cv.height = Math.round(h * k);
    cv.className = 'film';
    cv.setAttribute('aria-hidden', 'true');
    const used = new Set(this.windows.map((x) => x.fx));
    let fx = this.fx.find((f) => !used.has(f));
    if (!fx) this.fx.push((fx = new Fx(this.eyes)));
    fx.clear();
    const win = new Window(cv, a, fx);
    this.open(win);
    this.windows.push(win);
    return cv;
  }

  private open(w: Window): void {
    w.g = rehearse(w.act);
    w.driver = new LocalDriver(w.g);
    w.view = new RoundView(w.g, this.pup, w.fx, this.eyes, QUIET);
    w.t = w.rest = 0;
    w.fx.clear();
  }

  private place(aspect: number): void {
    const c = this.camera;
    if (Math.abs(c.aspect - aspect) > 0.001) {
      c.aspect = aspect;
      c.updateProjectionMatrix();
    }
    const at = new THREE.Vector3(3, 0.36, 1.32);
    const half = Math.tan((c.fov * Math.PI) / 360);
    // The whole strip from left to right, and room for a head and a bar above it.
    const d = Math.max(3.32 / (half * aspect), 1.72 / half);
    const pitch = 0.78;
    c.position.set(at.x, at.y + Math.sin(pitch) * d, at.z + Math.cos(pitch) * d);
    c.lookAt(at);
    c.updateMatrixWorld();
  }

  get busy(): boolean {
    return this.windows.length > 0;
  }

  /** Call before the big stage draws. `half`: draw every window every other frame. */
  frame(dt: number, half: boolean): void {
    if (!this.windows.length) return;
    // Whoever left the page is not coming back; a card that has not been put down yet gets a moment.
    this.windows = this.windows.filter((w) => {
      w.wait = w.to.isConnected ? 0 : w.wait + dt;
      return w.wait < 1.5;
    });
    this.turn++;
    this.windows.forEach((w, i) => {
      w.t += dt;
      if (!w.to.isConnected || (half && (this.turn + i) % 2)) return;
      const step = Math.min(0.1, w.t);
      w.t = 0;
      this.draw(w, step);
    });
  }

  private draw(w: Window, dt: number): void {
    const { g } = w;
    const { pup } = this;
    this.place(w.to.width / w.to.height);
    const alpha = w.driver.advance(dt, () => w.view.before(), (e) => w.view.events(e));
    pup.begin();
    pup.add('movers/set', { x: 3, y: 0, z: 1.5, turn: 0 });
    w.view.draw(alpha, dt, dt, { picked: null, hover: null });
    pup.end();
    w.fx.end(dt);
    this.scene.add(w.fx.mesh, w.fx.lines.mesh);
    this.stage.film({ scene: this.scene, casters: this.casters, camera: this.camera, room: { w: STRIP.w, h: STRIP.h }, to: w.to, dt });
    this.scene.remove(w.fx.mesh, w.fx.lines.mesh);
    const over = w.act.sec !== undefined ? g.time > w.act.sec + (w.act.lead ?? 0) : !g.s.foes.length;
    if (over && (w.rest += dt) > PAUSE) this.open(w);
  }
}
