// The building: one stage, one set of puppets, and whichever screen you are looking at.
import { Fx } from '../render/fx';
import { Portraits } from '../render/portrait';
import { Puppets } from '../render/puppets';
import { Room } from '../render/room';
import { Stage } from '../render/stage';
import type { LevelDef } from '../sim/data/level-types';
import { Sound } from '../audio/sound';
import { h } from '../ui/dom';
import { Doors } from '../ui/doors';
import { Theatre } from '../game/demo';
import { Store } from './profile';
import { Governor } from './governor';

/** Something on screen that wants to be drawn every frame. */
export interface Scene {
  frame(dt: number): void;
  fit?(): void;
  dispose(): void;
}

/** On a machine that has to work for it, the films run at half the pace of the floor. */
const stageBusy = (s: Stage): boolean => s.quality === 'low' || s.scale < 0.9;

export class App {
  readonly ui: HTMLElement;
  /** Menus and papers on top of the scene. */
  readonly top: HTMLElement;
  readonly store = new Store();
  readonly sound: Sound;
  readonly doors: Doors;
  readonly gov: Governor;
  /** The films on the cards. */
  readonly films: Theatre;
  room: Room | null = null;
  scene: Scene | null = null;
  shift = false;
  private last = 0;

  private constructor(
    readonly stage: Stage,
    readonly pup: Puppets,
    readonly fx: Fx,
    readonly shots: Portraits,
    root: HTMLElement,
  ) {
    this.ui = h('div', { class: 'layer' });
    this.top = h('div', { class: 'layer' });
    root.append(this.ui, this.top);
    this.doors = new Doors(root);
    const { settings } = this.store.p;
    this.sound = new Sound({ sfx: settings.sfx, music: settings.music, on: settings.sound });
    this.gov = new Governor(stage, settings);
    stage.calm = settings.calm;
    this.films = new Theatre(stage, pup);
    for (const e of ['keydown', 'keyup'] as const) addEventListener(e, (k) => (this.shift = k.shiftKey));
    addEventListener('resize', () => this.fit());
  }

  static async open(): Promise<App> {
    const stage = new Stage(document.querySelector<HTMLCanvasElement>('#stage')!);
    const font = (f: string): Promise<unknown> => document.fonts.load(f).catch(() => null);
    const [pup] = await Promise.all([Puppets.load(stage, matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600), font('750 20px "National Park Variable"'), font('700 20px "Barlow Condensed"')]);
    const fx = new Fx(stage);
    const app = new App(stage, pup, fx, new Portraits(stage, pup), document.querySelector('#ui')!);
    stage.resize(innerWidth, innerHeight);
    stage.scene.add(pup.group, fx.mesh, fx.lines.mesh);
    stage.casters.add(pup.shadows);
    return app;
  }

  fit(): void {
    if (this.scene?.fit) this.scene.fit();
    else {
      this.stage.resize(innerWidth, innerHeight);
      this.room?.setView(this.stage.view);
    }
  }

  /** Load another floor and throw the old one out. */
  async floor(level: LevelDef): Promise<Room> {
    if (this.room?.level === level) return this.room;
    const room = await Room.load(this.stage, level);
    this.leave();
    this.room = room;
    this.stage.scene.add(room.group);
    this.stage.casters.add(room.shadows);
    this.fx.clear();
    return room;
  }

  private leave(): void {
    if (!this.room) return;
    this.stage.scene.remove(this.room.group);
    this.stage.casters.remove(this.room.shadows);
    this.room.dispose();
    this.room = null;
  }

  show(s: Scene): void {
    this.scene?.dispose();
    this.fx.clear();
    this.stage.zoom = 1;
    this.stage.pan.set(0, 0);
    this.stage.sway.set(0, 0);
    this.stage.setPulse(0);
    this.scene = s;
    this.gov.pause(2.5);
    this.fit();
  }

  run(): void {
    const loop = (now: number): void => {
      requestAnimationFrame(loop);
      const real = this.last ? (now - this.last) / 1000 : 0;
      this.last = now;
      this.gov.tick(real);
      const dt = Math.min(0.1, real);
      this.films.frame(dt, stageBusy(this.stage));
      this.scene?.frame(dt);
      const w = window as unknown as { __n?: number };
      w.__n = (w.__n ?? 0) + 1;
    };
    requestAnimationFrame(loop);
  }

  // ---------------------------------------------------------------- pictures and sound

  /** A picture of one model of a tower: `1`, `2`, `a3` … `b5`. */
  towerPic(k: string, model = '1'): string | undefined {
    if (!this.pup.has(`towers/${k}/${model}`)) return undefined;
    // The better ones stand taller. Everything has to fit, with the same air around it.
    const high = this.pup.height(`towers/${k}/${model}`);
    return this.shots.take({ kind: `towers/${k}/${model}`, size: 176, tall: Math.max(1.12, high * 0.88 + 0.5), mid: high * 0.44 });
  }

  /** The cat on your desk. */
  catPic(): string {
    return this.shots.take({ kind: 'items/cat', size: 176, tall: 0.62, mid: 0.25, pitch: 0.2, pose: { turn: 0.25 } });
  }

  /** What is printed on a sticker. */
  stickerPic(kind: string, tall?: number, mid?: number): string {
    const high = this.pup.height(kind);
    return this.shots.take({ kind, size: 208, tall: tall ?? Math.max(1.05, high * 0.86 + 0.42), mid: mid ?? high * 0.44, pitch: kind.startsWith('towers') ? 0.5 : 0.24, pose: { turn: kind.startsWith('towers') ? -0.5 : 0.3 } });
  }

  /** Something out of the vending machine. */
  perkPic(id: string): string {
    return this.shots.take({ kind: `items/perk_${id}`, size: 256, tall: 0.74, mid: 0.27, pitch: 0.3, pose: { turn: 0.42 } });
  }

  /** Head and shoulders, or down to the waist for a staff pass. */
  face(k: string, big = false): string {
    if (!this.pup.has(`people/${k}`)) return '';
    const kind = `people/${k}/100`;
    if (k === 'baby') return this.shots.take({ kind, size: big ? 216 : 104, tall: big ? 1.35 : 0.95, mid: big ? 0.78 : 1.02, pitch: 0.16 });
    // Two people in one coat are a head taller than everybody else.
    if (k === 'longcoat' && !big) return this.shots.take({ kind, size: 104, tall: 0.86, mid: 1.2, pitch: 0.18 });
    return this.shots.take(big ? { kind, size: 216, tall: 0.98, mid: 0.84, pitch: 0.14, pose: { turn: 0.25 } } : { kind, size: 104, tall: 0.72, mid: 0.98, pitch: 0.18 });
  }

  toggleSound(): boolean {
    const { settings } = this.store.p;
    settings.sound = this.sound.vol.on = !settings.sound;
    this.sound.apply();
    this.store.keep();
    return settings.sound;
  }
}
