// A day at the office from the player's side: pointing, building, upgrading, and everything the
// interface shows. The rules are in src/sim, the picture is in view.ts.
import type { Command } from '../sim/commands';
import { DIRS, T } from '../sim/board';
import { WIND_R } from '../sim/systems/towers';
import { COLLEAGUES } from '../sim/data/colleagues';
import { TARGET_HELP, TARGET_LABELS, TARGET_MODES, TOWERS, TOWER_ORDER, TRAP_TARGET_HELP, TRAP_TARGET_LABELS, TRAP_TARGET_MODES, FORK, TOP, modelKey, modelName, models, nextModel, type Line, type TargetMode, type TowerDef } from '../sim/data/towers';
import { BOX_COST, CUP_WARM, EARLY_PER_COFFEE, STAR_BONUS, TICK_RATE, UNDO_TIME, starsFor } from '../sim/economy';
import type { Ev, Tower } from '../sim/state';
import { bossOf } from '../sim/modes';
import { parseWave } from '../sim/waves';
import { habits, marks, talents } from '../sim/fit';
import type { App } from '../app/app';
import type { Room } from '../render/room';
import { C, along } from '../render/fx';
import { Hud, type HudView, type OrderPage } from '../ui/hud';
import { meetCard, toolCard, toolTip, type MeetApi } from '../ui/meet';
import { aimPic } from '../ui/aim';
import { ICON } from '../ui/icons';
import { changes } from './gauges';
import { showcase } from './acts';
import { computeStats } from '../sim/stats';
import { spotsFor } from '../sim/bots';
import { Notes } from '../ui/notes';
import { buzz } from '../ui/buzz';
import { cls, h, text } from '../ui/dom';
import type { Driver } from './driver';
import { Guide } from './guide';
import { middle } from '../ui/pointer';
import { Reach } from './overlay';
import { HELP, RoundView } from './view';
import { HAZARD_LINE, QUIET, facts, favour, traits } from './facts';
import { Chore } from '../ui/chore';
import { CrewPanel } from '../ui/crew';
import { CALLS } from '../net/protocol';
import { PLAYER } from './colours';
import type { HazardDef } from '../sim/data/level-types';

export const HOTKEYS = '1234567890QWERYU';

const pct = (v: number): string => `${Math.round(v * 100)}%`;

export interface RoundHooks {
  /** The day is over and the dust has settled. */
  end(r: Round): void;
  menu(): void;
  /** Start of every wave, for the save. */
  wave?(r: Round): void;
}

interface Tile {
  tx: number;
  ty: number;
}

export class Round {
  readonly hud: Hud;
  readonly notes: Notes;
  readonly view: RoundView;
  private readonly reach: Reach;
  private readonly abort = new AbortController();
  private readonly shown: HudView;
  /** Kind of tower in your hand. */
  private hand: string | null = null;
  private ghost: Tile | null = null;
  /** Where it was before this finger came down. */
  private held: Tile | null = null;
  /** Touch: the tower waits on this tile until you say yes. */
  private readonly ask: HTMLElement;
  private askYes!: HTMLButtonElement;
  private askCost!: HTMLElement;
  /** The best tiles for the tower in your hand. */
  private best: Tile[] = [];
  private readonly reels = new Map<string, HTMLElement>();
  private picked: number | null = null;
  private hover: Tile | null = null;
  /** Choosing where the paper lands. */
  private aiming: number | null = null;
  private touch = false;
  private last = { x: 0, y: 0 };
  private drag: { id: string; pointer: number; x: number; y: number; on: boolean } | null = null;
  private swallow = false;
  private pointers = new Map<number, { x: number; y: number }>();
  private pan: { x: number; y: number; far: number; pinch: number; zoom: number } | null = null;
  private free: Tile[] = [];
  private sheetKey = '';
  private factsT = 0;
  private hour: number;
  private endT = -1;
  private ended = false;
  /** Look once, when the upgrade sheet opens, whether it lies on top of the tower. */
  private aside = false;
  paused = false;
  /** Something lies on top of the desk (menu, mini-game). */
  covered = false;
  private chore: Chore | null = null;
  private crew: CrewPanel | null = null;
  /** Your next tap shows the others a spot. */
  private pointing = false;
  private marks: { by: number; x: number; y: number; t: number }[] = [];
  /** In a team: towers you put down that the server has not answered yet. */
  private wanted: { k: string; tx: number; ty: number; t: number }[] = [];
  private readonly guide: Guide;
  private time = 0;

  constructor(
    readonly app: App,
    readonly room: Room,
    readonly driver: Driver,
    private readonly hooks: RoundHooks,
  ) {
    const { g } = this;
    const { stage, pup, fx, sound, ui } = app;
    this.cards = { face: (k, big) => app.face(k, big), towerPic: (k, m) => app.towerPic(k, m), films: app.films, shop: g.shop };
    this.view = new RoundView(g, pup, fx, stage, sound, this.me);
    this.view.tips = true;
    this.reach = new Reach(stage);
    stage.scene.add(this.reach.mesh);
    this.shown = { focus: g.s.focus, focusMax: g.s.focusMax, coffee: 0, hour: 9, wave: 0, waves: 0, phase: 'ready', speed: app.store.p.settings.speed, paused: false, cad: 0, picked: null, full: [], prices: {} };
    this.hud = new Hud(ui, {
      pick: (id) => (this.swallow ? (this.swallow = false) : this.take(id)),
      grab: (id, e) => (this.drag = { id, pointer: e.pointerId, x: e.clientX, y: e.clientY, on: false }),
      start: () => this.next(),
      cad: () => this.cad(),
      speed: () => this.faster(),
      pause: () => this.pause(),
      menu: () => hooks.menu(),
      sound: () => app.toggleSound(),
      tip: (id) => toolTip(this.cards, id, this.g.price(id, this.me)),
    });
    this.notes = new Notes(this.hud.el);
    this.hud.setShop(
      TOWER_ORDER.map((id, i) => {
        const t = TOWERS[id];
        return { id, name: t.name, short: t.short, price: t.cost, hotkey: HOTKEYS[i], special: t.special, lockedUntil: g.shop.includes(id) ? undefined : t.unlockLevel, image: app.towerPic(id), sort: t.damageClass === 'digital' ? 'plug' : t.damageClass ? 'hammer' : undefined };
      }),
    );
    this.ask = h(
      'div',
      { class: 'hand hide' },
      h('button', { class: 'key dark', type: 'button', 'aria-label': 'Cancel', onclick: () => this.drop() }, h('span', { class: 'cap', html: ICON.close })),
      (this.askYes = h('button', { class: 'key petrol', type: 'button', 'aria-label': 'Place it here', onclick: () => this.confirm() }, h('span', { class: 'cap' }, h('span', { html: ICON.check, style: 'display:contents' }), (this.askCost = h('span', { class: 'num' })), h('span', { html: ICON.cup, style: 'display:contents' })))),
    );
    this.hud.el.append(this.ask, this.undoKey);
    this.hour = this.targetHour();
    if (driver.crew) this.withCrew(driver.crew);
    this.listen();
    this.fit();
    if (g.s.phase === 'plan') this.newTools();
    this.nextUp();
    this.guide = new Guide(
      {
        g,
        me: this.me,
        root: this.hud.el,
        tile: (tx, ty) => stage.project(tx + 0.5, g.board.tops[ty * g.board.w + tx], ty + 0.5),
        tower: (id) => {
          const t = g.tower(id);
          return t ? stage.project(t.x, g.board.tops[t.ty * g.board.w + t.tx] + 0.35, t.y) : null;
        },
        pic: (k, m) => app.towerPic(k, m),
        hand: () => this.hand,
        yes: (tx, ty) => (this.touch && this.ghost?.tx === tx && this.ghost.ty === ty ? middle(this.askYes) : null),
        open: () => this.picked,
        away: () => this.paused || this.covered || this.aiming !== null || !!this.drag?.on,
        card: () => this.notes.busy,
        chore: () => this.chore?.hint() ?? null,
        cup: (asked) => (asked || (app.store.p.settings.hints && !app.store.p.tools.includes('cup')) ? this.cupSpot(g.s.cups.find((c) => g.time > c.until - CUP_WARM + 0.3 && c.until > g.time + 1.5)) : null),
        click: () => sound.play('click'),
      },
      g.level.id === 1 && g.s.mode === 'career' && !app.store.p.stars[1],
      () => app.store.p.settings.hints,
    );
  }

  get g(): Driver['game'] {
    return this.driver.game;
  }

  get me(): number {
    return this.driver.me;
  }

  private withCrew(c: NonNullable<Driver['crew']>): void {
    const { g, app } = this;
    const panel = (this.crew = new CrewPanel(this.hud.el, {
      coffee: (i) => g.coffee(i),
      gift: (to, n) => this.send({ c: 'gift', to, n }),
      call: (n) => c.tellCall(n),
      point: () => {
        this.drop();
        this.select(null);
        this.pointing = true;
        this.notes.say('Tap the spot they should look at.', innerWidth / 2, innerHeight * 0.45, false);
      },
      click: () => app.sound.play('click'),
    }));
    const show = (): void => {
      panel.show(c.info, this.me, g.s.shared);
      cls(this.hud.el, 'guest', c.info.host !== this.me);
    };
    show();
    c.changed = () => {
      show();
      this.paused = c.info.paused;
    };
    c.mark = (by, x, y) => {
      this.marks.push({ by, x, y, t: 0 });
      app.sound.play('warn', { vol: 0.5, pan: x / g.board.w - 0.5 });
    };
    c.call = (by, n) => {
      panel.say(by, CALLS[n] ?? '');
      app.sound.play('paper');
    };
    c.no = (why) => {
      this.wanted = [];
      app.sound.play('refuse');
      if (why) this.notes.say(why, this.last.x || innerWidth / 2, this.last.y || innerHeight / 2);
    };
    c.waiting = (on) => panel.waiting(on);
    c.jumped = () => {
      this.view.bodies.clear();
      this.nextUp();
      this.sheetKey = '';
      this.wanted = [];
      if (g.over && this.endT < 0) this.tell([{ t: 'end', reason: g.s.reason ?? 'gaveup' }]);
    };
    this.paused = c.info.paused;
  }

  /** A Smoke Break in your pocket: a key that shows up once there is Focus to win back. */
  breather(left: number, image: string, use: () => number): void {
    if (left < 1) return;
    const n = h('b', { class: 'num' }, left);
    this.pocket = h('button', { class: 'key pocket hide', type: 'button', onclick: () => {
      const now = use();
      if (now < 0) return void this.app.sound.play('refuse');
      this.app.sound.play('coffee');
      this.notes.announce('Five minutes outside', 'Some Focus back.', { sec: 1.8 });
      text(n, now);
      if (now < 1) {
        this.pocket?.remove();
        this.pocket = null;
      }
    } }, h('span', { class: 'cap' }, h('img', { src: image, alt: '' }), 'Smoke Break', n));
    this.hud.el.append(this.pocket);
  }
  private pocket: HTMLElement | null = null;

  /** The key to take back what you just bought. */
  private readonly undoKey: HTMLButtonElement = h('button', { class: 'key dark undo hide', type: 'button', 'aria-label': 'Take it back', title: 'Take it back', onclick: () => this.undo() }, h('span', { class: 'cap' }));
  private undoFor = '';

  private undo(): void {
    this.drop();
    this.send({ c: 'undo' });
  }

  private undoable(): void {
    const { g } = this;
    const u = this.hand || this.paused ? null : g.canUndo(this.me);
    const t = u && g.tower(u.id);
    cls(this.undoKey, 'hide', !u || !t);
    if (!u || !t) return void (this.undoFor = '');
    const key = `${u.id},${t.lv},${t.line}`;
    if (key !== this.undoFor) {
      this.undoFor = key;
      this.undoKey.firstElementChild!.replaceChildren(h('img', { src: this.app.towerPic(t.k, modelKey(t.lv, t.line)) ?? '', alt: '' }), h('span', { html: ICON.undo, style: 'display:contents' }), h('i'));
    }
    // Before the day starts there is no hurry.
    (this.undoKey.querySelector('i') as HTMLElement).style.transform = `scaleX(${g.s.phase === 'plan' ? 0 : Math.max(0, (u.until - g.time) / UNDO_TIME).toFixed(3)})`;
  }

  private cupSpot(c: { x: number; y: number } | undefined): { x: number; y: number } | null {
    return c ? this.app.stage.project(c.x, 0.25, c.y) : null;
  }

  /** The cup under your finger. They are small, so close is good enough. */
  private cupUnder(x: number, y: number): number | null {
    let best: number | null = null;
    let near = this.touch ? 42 : 30;
    for (const c of this.g.s.cups) {
      const q = this.cupSpot(c)!;
      const d = Math.hypot(q.x - x, q.y - y);
      if (d < near) {
        near = d;
        best = c.id;
      }
    }
    return best;
  }

  private onCat(x: number, y: number): boolean {
    const c = this.view.catAt;
    const q = this.app.stage.project(c.x, c.y + 0.25, c.z);
    return Math.hypot(q.x - x, q.y - y) < (this.touch ? 30 : 24);
  }

  // ---------------------------------------------------------------- pointing

  private listen(): void {
    const { signal } = this.abort;
    const cv = this.app.stage.canvas;
    cv.addEventListener('pointerdown', (e) => this.down(e), { signal });
    addEventListener('pointermove', (e) => this.move(e), { signal });
    addEventListener('pointerup', (e) => this.up(e, false), { signal });
    addEventListener('pointercancel', (e) => this.up(e, true), { signal });
    cv.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!this.cancel()) this.select(null);
    }, { signal });
    cv.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.app.stage.zoomAt(e.clientX, e.clientY, this.app.stage.zoom * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0016));
    }, { signal, passive: false });
    addEventListener('keydown', (e) => this.key(e), { signal });
    addEventListener('resize', () => this.fit(), { signal });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.g.s.players === 1 && this.g.s.phase === 'running') this.pause(true);
    }, { signal });
  }

  fit(): void {
    const { stage } = this.app;
    stage.insets = this.hud.insets();
    stage.resize(innerWidth, innerHeight);
    this.room.setView(stage.view);
    const b = this.hud.board.getBoundingClientRect();
    this.hud.el.style.setProperty('--deck', b.height > innerHeight * 0.8 ? '56px' : `${Math.round(innerHeight - b.top)}px`);
  }

  /** Where the tower in your hand hangs. Above a finger you can see it; at the very bottom there is no room for that. */
  private lift(y: number): number {
    return this.touch ? y - 54 * Math.max(0, Math.min(1, (innerHeight - y) / 80)) : y;
  }

  /** The tile under this spot. A desk may stand in front of another tile: with a tower in your hand you mean the one where it fits. */
  private tileAt(x: number, y: number): Tile | null {
    const all = this.tilesAt(x, y);
    const { hand, g } = this;
    if (!hand || all.length < 2) return all[0] ?? null;
    const shown = this.guide?.spot;
    return all.find((t) => shown?.tx === t.tx && shown.ty === t.ty) ?? all.find((t) => !g.tileWhy(hand, t.tx, t.ty) && !g.towerAt(t.tx, t.ty)) ?? all[0];
  }

  private tilesAt(x: number, y: number): Tile[] {
    const { board } = this.g;
    const out: Tile[] = [];
    // Worktops are higher than the floor: first see whether you point at one of those.
    for (const top of new Set([...board.tops].filter((v) => v > 0))) {
      const p = this.app.stage.pick(x, y, top);
      if (!p) continue;
      const [tx, ty] = [Math.floor(p.x), Math.floor(p.z)];
      if (board.inside(tx, ty) && board.tops[ty * board.w + tx] === top) out.push({ tx, ty });
    }
    const p = this.app.stage.pick(x, y);
    if (p && board.inside(Math.floor(p.x), Math.floor(p.z))) out.push({ tx: Math.floor(p.x), ty: Math.floor(p.z) });
    return out;
  }

  /** A tower is taller than its tile: the pot of a coffee machine counts as the machine too. */
  private towerUnder(x: number, y: number): Tower | null {
    const t = this.tileAt(x, y);
    const direct = t && this.g.towerAt(t.tx, t.ty);
    if (direct) return direct;
    const p = this.app.stage.pick(x, y, 0.75);
    return (p && this.g.towerAt(Math.floor(p.x), Math.floor(p.z))) || null;
  }

  private foeUnder(x: number, y: number): number | null {
    let best: number | null = null;
    let near = this.touch ? 30 : 22;
    for (const b of this.view.bodies.values()) {
      const q = this.app.stage.project(b.sx, b.tall * 0.55, b.sy);
      const d = Math.hypot(q.x - x, (q.y - y) * 0.7);
      if (d < near) {
        near = d;
        best = b.id;
      }
    }
    return best;
  }

  private down(e: PointerEvent): void {
    this.touch = e.pointerType !== 'mouse';
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.last = { x: e.clientX, y: e.clientY };
    if (e.button > 0) return;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()];
      this.pan = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, far: 99, pinch: Math.hypot(a.x - b.x, a.y - b.y), zoom: this.app.stage.zoom };
      return;
    }
    this.pan = { x: e.clientX, y: e.clientY, far: 0, pinch: 0, zoom: 1 };
    this.held = this.ghost;
    if (this.hand && this.touch) this.hold(e.clientX, e.clientY - 46);
  }

  private move(e: PointerEvent): void {
    const at = this.pointers.get(e.pointerId);
    if (at) {
      at.x = e.clientX;
      at.y = e.clientY;
    }
    const d = this.drag;
    if (d && d.pointer === e.pointerId) {
      if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 16) {
        d.on = true;
        this.swallow = true;
        this.touch = e.pointerType !== 'mouse';
        if (this.hand !== d.id) this.take(d.id);
      }
      if (d.on) this.hold(e.clientX, this.lift(e.clientY));
      return;
    }
    if (this.pointers.size === 2 && this.pan) {
      const [a, b] = [...this.pointers.values()];
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      this.app.stage.panBy(m.x - this.pan.x, m.y - this.pan.y);
      this.app.stage.zoomAt(m.x, m.y, (this.pan.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / Math.max(20, this.pan.pinch));
      this.pan.x = m.x;
      this.pan.y = m.y;
      return;
    }
    if (e.pointerType === 'mouse') this.touch = false;
    if (this.pan && at) {
      if (this.hand && this.touch) {
        this.pan.far = Math.max(this.pan.far, Math.hypot(e.clientX - this.pan.x, e.clientY - this.pan.y));
        return this.hold(e.clientX, e.clientY - 46);
      }
      const dx = e.clientX - this.last.x;
      const dy = e.clientY - this.last.y;
      this.pan.far += Math.abs(dx) + Math.abs(dy);
      if (this.pan.far > 8 && this.app.stage.zoom > 1.01) this.app.stage.panBy(dx, dy);
    }
    this.last = { x: e.clientX, y: e.clientY };
    if (e.target !== this.app.stage.canvas) {
      this.hover = null;
      if (this.hand && !this.touch) this.ghost = null;
      return;
    }
    if (this.touch) return;
    this.hover = this.tileAt(e.clientX, e.clientY);
    this.app.stage.canvas.style.cursor = !this.hand && (this.cupUnder(e.clientX, e.clientY) !== null || this.onCat(e.clientX, e.clientY)) ? 'pointer' : '';
    if (this.hand) this.hold(e.clientX, e.clientY);
  }

  private up(e: PointerEvent, off: boolean): void {
    this.pointers.delete(e.pointerId);
    const d = this.drag;
    if (d?.pointer === e.pointerId) {
      this.drag = null;
      setTimeout(() => (this.swallow = false), 0);
      if (d.on && !off && this.hand) {
        // It goes by where the tower hangs: the finger under it may already be on the desk.
        const over = document.elementFromPoint(e.clientX, this.lift(e.clientY));
        if (this.ghost && !over?.closest('.well')) this.confirm();
        // It does not fit there: back to the shelf.
        if (this.hand && !(this.shift && !this.touch)) this.drop();
      }
      return;
    }
    const p = this.pan;
    if (!p) return;
    if (this.pointers.size === 0) this.pan = null;
    if (off || e.button > 0 || p.far > 8 || p.pinch) return;
    this.tap(e.clientX, e.clientY);
  }

  private tap(x: number, y: number): void {
    const { g } = this;
    if (this.covered) return;
    this.crew?.close();
    if (this.pointing) {
      this.pointing = false;
      const p = this.app.stage.pick(x, y);
      if (p && g.board.inside(Math.floor(p.x), Math.floor(p.z))) this.driver.crew?.tellMark(p.x, p.z);
      return;
    }
    if (this.aiming !== null) {
      const t = this.tileAt(x, y);
      if (t) {
        this.send({ c: 'aim', id: this.aiming, ...t }, x, y);
        this.app.sound.play('click');
      }
      this.aiming = null;
      return;
    }
    if (this.hand) {
      // With a finger the first tap shows it there, and a second one on the same tile builds it.
      const { held } = this;
      this.hold(x, y);
      if (!this.touch || (held && this.ghost && held.tx === this.ghost.tx && held.ty === this.ghost.ty)) this.confirm();
      return;
    }
    const cup = this.cupUnder(x, y);
    if (cup !== null) return void this.send({ c: 'cup', id: cup }, x, y);
    const tile = this.tileAt(x, y);
    const hz = g.s.hazard;
    if (tile && hz.on && hz.tx === tile.tx && hz.ty === tile.ty) {
      const kind = g.level.hazard?.kind;
      if (kind === 'pizza') return void this.send({ c: 'pizza' }, x, y);
      if (kind === 'phone') return void this.send({ c: 'phone', hang: true }, x, y);
    }
    const wrapped = g.s.towers.find((w) => w.wrap > 0 && tile?.tx === w.tx && tile.ty === w.ty);
    const t = wrapped ?? this.towerUnder(x, y);
    if (t && t.wrap > 0) return void this.send({ c: 'unwrap', id: t.id }, x, y);
    if (t) {
      if (this.picked === t.id) this.select(null);
      else this.select(t.id);
      return;
    }
    if (this.onCat(x, y)) {
      this.view.pet();
      buzz([20, 60, 20, 60, 20]);
      this.app.store.count('pets');
      this.app.store.keep();
      return;
    }
    const f = this.foeUnder(x, y);
    if (f !== null) {
      const b = this.view.bodies.get(f);
      if (b) this.meet(b.k);
      return;
    }
    if (tile && g.board.has(tile.tx, tile.ty, T.boxes)) {
      if (this.boxes && this.boxes.tx === tile.tx && this.boxes.ty === tile.ty) {
        this.boxes = null;
        return void this.send({ c: 'clear', ...tile }, x, y);
      }
      this.boxes = tile;
      this.notes.say(`Moving boxes. Tap again to clear them for ${BOX_COST} Coffee.`, x, y, false);
      return;
    }
    this.boxes = null;
    this.select(null);
  }
  private boxes: Tile | null = null;

  private key(e: KeyboardEvent): void {
    if (this.covered || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const on = e.target as HTMLElement;
    if (on.tagName === 'INPUT' || on.tagName === 'TEXTAREA') return;
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    const button = on.tagName === 'BUTTON';
    if (this.notes.busy && k !== 'Escape') return;
    if (k === ' ' && !(button && !on.classList.contains('go'))) {
      e.preventDefault();
      this.next();
    } else if (k === 'Escape') {
      if (!this.cancel()) {
        if (this.picked !== null) this.select(null);
        else this.hooks.menu();
      }
    } else if (k === 'P') this.pause();
    else if (k === 'F') this.faster();
    else if (k === 'M') this.app.toggleSound();
    else if (k === 'Delete' || k === 'Backspace') this.cad();
    else if (this.picked !== null && 'AS'.includes(k)) this.buy(('AS'.indexOf(k) + 1) as Line);
    else if (this.picked !== null && k === 'X') this.sell();
    else if (this.picked !== null && k === 'T') this.aimMode(1);
    else if (k === 'Z') this.undo();
    else {
      const i = HOTKEYS.indexOf(k);
      if (i >= 0 && k.length === 1 && this.g.shop.includes(TOWER_ORDER[i])) this.take(TOWER_ORDER[i]);
    }
  }

  // ---------------------------------------------------------------- doing

  private send(c: Command, x = this.last.x, y = this.last.y): ReturnType<Driver['send']> {
    const r = this.driver.send(c);
    if (!r.ok) {
      this.app.sound.play('refuse');
      if (r.why) this.notes.say(r.why, x, y);
      if (r.why?.startsWith('Not enough')) this.hud.refuse();
    }
    return r;
  }

  /** Pick a tower up from the keyboard, or put it back. */
  private take(id: string): void {
    if (this.hand !== id && this.g.full(id, this.me)) {
      const n = this.g.most(id);
      this.app.sound.play('refuse');
      this.notes.say(n > 1 ? `You only get ${n} of these.` : 'You only get one of these.', this.last.x || innerWidth / 2, this.last.y || innerHeight / 2);
      return;
    }
    this.app.stage.letGo();
    if (this.hand === id) return this.drop();
    this.select(null);
    this.aiming = null;
    this.hand = id;
    this.ghost = this.touch ? null : this.hover;
    this.look();
    this.app.sound.play('click');
    if (this.touch) this.hud.showTip(id);
  }

  /** Where the tower in your hand may stand. */
  private look(): void {
    const { hand, g } = this;
    this.free = [];
    if (hand) for (let ty = 0; ty < g.board.h; ty++) for (let tx = 0; tx < g.board.w; tx++) if (!g.tileWhy(hand, tx, ty) && !g.towerAt(tx, ty)) this.free.push({ tx, ty });
    this.best = hand && TOWERS[hand].role !== 'economy' && !TOWERS[hand].base.global ? spotsFor(g, hand).slice(0, 5) : [];
  }

  private drop(): void {
    if (this.hand) this.hud.hideTip();
    this.hand = null;
    this.ghost = null;
    cls(this.ask, 'hide', true);
  }

  private cancel(): boolean {
    if (this.notes.close()) return true;
    if (this.crew?.close()) return true;
    if (this.pointing) {
      this.pointing = false;
      return true;
    }
    if (this.aiming !== null) {
      this.aiming = null;
      return true;
    }
    if (!this.hand) return false;
    this.drop();
    return true;
  }

  private hold(x: number, y: number): void {
    this.last = { x, y };
    this.ghost = this.tileAt(x, y);
  }

  private confirm(): void {
    if (!this.hand || !this.ghost) return;
    const { hand, ghost } = this;
    const at = this.app.stage.project(ghost.tx + 0.5, 0.6, ghost.ty + 0.5);
    const r = this.send({ c: 'place', k: hand, ...ghost }, at.x, at.y);
    if (!r.ok) return;
    if (this.crew) {
      this.wanted.push({ k: hand, ...ghost, t: 0 });
      this.app.sound.play('click');
    }
    this.free = this.free.filter((f) => f.tx !== ghost.tx || f.ty !== ghost.ty);
    if (this.shift && !this.touch) return;
    this.drop();
  }
  private get shift(): boolean {
    return this.app.shift;
  }

  private select(id: number | null): void {
    if (id !== null) this.app.sound.play('click');
    if (id !== this.picked) this.reels.clear();
    this.picked = id;
    this.sheetKey = '';
    if (id === null) this.hud.showSheet(null);
    this.app.stage.slide.x = this.app.stage.slide.y = 0;
    this.aside = id !== null;
  }

  /** Order the next model. The line only matters where there are two. */
  private buy(line: Line): void {
    if (this.picked === null) return;
    const t = this.g.tower(this.picked);
    if (!t || t.lv >= TOP) return;
    // One page means one button: only the first letter does something.
    if (t.lv !== FORK - 1) line = t.lv < FORK ? (line === 2 ? 1 : 0) : t.line;
    const at = this.app.stage.project(t.x, 1, t.y);
    this.send({ c: 'upgrade', id: t.id, line }, at.x, at.y);
  }

  private sell(): void {
    if (this.picked === null) return;
    if (this.send({ c: 'sell', id: this.picked }).ok) this.select(null);
  }

  private aimMode(by: number): void {
    const t = this.picked !== null ? this.g.tower(this.picked) : null;
    if (!t) return;
    const modes = this.modes(t);
    if (!modes) return;
    const mode = modes[(modes.indexOf(t.mode) + by + modes.length) % modes.length];
    if (this.send({ c: 'mode', id: t.id, mode }).ok) this.app.sound.play('click');
  }

  private modes(t: Tower): readonly TargetMode[] | null {
    const r = this.g.role(t);
    return r === 'trap' ? TRAP_TARGET_MODES : ['shoot', 'beam', 'slam', 'shred', 'recall'].includes(r) && !this.g.stats(t).everyone ? TARGET_MODES : null;
  }

  private next(): void {
    if (this.g.over) return;
    if (this.paused) this.pause(false);
    if (this.send({ c: 'next' }, innerWidth / 2, innerHeight * 0.6).ok) this.app.sound.play('key');
  }

  private cad(): void {
    const b = this.hud.board.getBoundingClientRect();
    this.send({ c: 'cad' }, b.right - 200, b.top);
  }

  private faster(): void {
    this.app.sound.play('click');
    const { crew } = this.driver;
    if (crew) {
      if (crew.info.host === this.me) crew.speed((crew.info.speed % 3) + 1);
      else this.notes.say('The host sets the speed.', innerWidth - 160, 90);
      return;
    }
    const s = this.app.store.p.settings;
    s.speed = (s.speed % 3) + 1;
    this.app.store.keep();
  }

  pause(on = !this.paused): void {
    if (this.g.over) return;
    const { crew } = this.driver;
    if (crew) {
      if (crew.info.host === this.me) crew.pause(on);
      else if (on !== this.paused) this.notes.say('Only the host can pause.', innerWidth - 160, 90);
      return;
    }
    this.paused = on;
    this.app.sound.play('click');
  }

  // ---------------------------------------------------------------- telling

  private readonly cards: MeetApi;

  /** Their card. The day waits while you look, unless there are others in the room. */
  private meet(k: string): void {
    this.card((close) => meetCard(this.cards, k, close));
  }

  private card(make: (close: () => void) => HTMLElement): void {
    if (this.g.over) return;
    const { sound } = this.app;
    sound.play('paper');
    this.drop();
    this.select(null);
    this.notes.meet((close) => make(() => {
      sound.play('click');
      close();
    }), this.driver.crew ? 14 : Infinity);
  }

  /** Towers that came with this floor. On the first floor the hand shows what they do. */
  private newTools(): void {
    const { g, app } = this;
    const met = [...app.store.p.met, ...new Set(g.level.waves.flatMap((w) => parseWave(w)).map((w) => w.who))];
    for (const k of g.shop) if (app.store.first('tools', k) && TOWERS[k].unlockLevel === g.level.id && g.level.id > 1) this.card((close) => toolCard(this.cards, k, met, close, g.price(k)));
  }

  private nextUp(): void {
    const { g } = this;
    const groups = g.s.wave < g.waves.total ? g.waves.wave(g.s.wave) : [];
    const n = new Map<string, number>();
    for (const w of groups) n.set(w.who, (n.get(w.who) ?? 0) + w.n);
    this.hud.setNext([...n].map(([k, c]) => ({ image: this.app.face(k), n: c, name: COLLEAGUES[k].name, habit: COLLEAGUES[k].boss ? 'boss' : habits(COLLEAGUES[k])[0], open: () => this.meet(k) })));
    this.hud.setMarks(marks(g.shop, [...n.keys()]));
    // Somebody new in the next wave: time to see what helps, and to build it.
    for (const k of n.keys()) if (this.app.store.first('met', k)) this.meet(k);
  }

  private tell(list: Ev[]): void {
    const { app, g } = this;
    // The wave first, and then who earned a star.
    for (const e of [...list.filter((x) => x.t !== 'star'), ...list.filter((x) => x.t === 'star')]) {
      switch (e.t) {
        case 'wave': {
          this.nextUp();
          const boss = bossOf(g.waves.wave(e.n - 1));
          app.sound.music({ scene: boss ? 'boss' : 'work', heat: Math.min(1, Number.isFinite(e.of) ? (e.n - 1) / (e.of - 1) : e.n / 30) });
          if (boss) {
            const d = COLLEAGUES[boss];
            app.sound.play('boss');
            this.notes.announce(d.name, d.quote, { img: app.face(boss), sec: 4.5, boss: true });
            app.stage.addShake(0.3);
          } else {
            app.sound.play('wave');
            this.notes.announce(e.n === e.of ? 'Last wave' : `Wave ${e.n}`, e.early ? `Early start: ${e.early} Coffee extra` : '', { sec: 1.5 });
          }
          this.hooks.wave?.(this);
          break;
        }
        case 'spawn':
          if (COLLEAGUES[e.k].boss) this.entrance = e.id;
          break;
        case 'kill':
          if (COLLEAGUES[e.k].boss) {
            this.closer(() => ({ x: e.x, z: e.y }), 1.7, 1.5);
            buzz([40, 40, 40, 40, 160]);
            if (!this.crew && !app.stage.calm) this.slowly = 1.25;
          }
          break;
        case 'cat':
          if (app.store.first('tools', 'cat')) this.notes.announce('The cat helps you!', 'She stops one person. Then she sleeps.', { sec: 3.4, img: app.catPic() });
          break;
        case 'sip':
          if (e.player !== this.me) break;
          app.store.first('tools', 'cup');
          buzz(12);
          break;
        case 'undone':
          if (this.crew && this.hand) this.look();
          if (e.gone && this.picked === e.by) this.select(null);
          break;
        case 'phase': {
          const f = g.foe(e.id);
          if (f) this.notes.announce(COLLEAGUES[f.k].name, e.phase === 2 ? 'Now the voice goes up.' : 'Last warning. Everyone hurries.', { sec: 2, boss: true });
          break;
        }
        case 'end':
          this.endT = e.reason === 'won' ? 2.4 : 1.6;
          this.drop();
          this.select(null);
          this.crew?.close();
          app.sound.music({ scene: 'off' });
          app.sound.play(e.reason === 'won' ? 'win' : 'lose');
          this.notes.boss(null);
          break;
        case 'warn':
          if (e.kind === 'projector') this.notes.announce('The projector flickers', 'Soon you cannot build.', { sec: 2.4, sign: ['nobuild', 'warn'] });
          if (e.kind === 'blinds') this.notes.announce('The blinds rattle', 'Soon nobody can see through the glass.', { sec: 2, sign: ['hidden', 'warn'] });
          app.sound.play('warn');
          break;
        case 'hazard':
          this.hazard(e.kind, e.on);
          break;
        case 'moved':
          this.notes.announce('The walls moved', 'Everybody walks another way now. Follow the arrows.', { sec: 3.2, sign: ['swap', 'warn'] });
          break;
        case 'solved':
          if (e.player === this.me) this.endChore();
          break;
        case 'phone':
          this.endChore();
          break;
        case 'leak':
          buzz(70);
          break;
        case 'upgraded':
          if (e.player === this.me) buzz(16);
          break;
        case 'placed':
          if (e.player === this.me) buzz(12);
          if (this.crew && this.hand) this.look();
          break;
        case 'sold':
          if (this.crew && this.hand) this.look();
          if (this.picked === e.by) this.select(null);
          break;
        case 'star': {
          const t = g.tower(e.by);
          if (!t) break;
          const own = g.s.players < 2 || t.owner === this.me ? '' : ` of ${this.driver.crew?.info.players[t.owner]?.name ?? 'a colleague'}`;
          this.notes.announce('Employee of the Month', `${modelName(TOWERS[t.k], t.lv, t.line)}${own}: ${pct(e.n * STAR_BONUS)} more damage from now on.`, { img: app.towerPic(t.k, modelKey(t.lv, t.line)), sec: 2.8 });
          break;
        }
        case 'gift':
          if (e.to === this.me) this.notes.announce(`${e.n} Coffee for you`, '', { sec: 1.6 });
          break;
        default:
          break;
      }
    }
  }

  /** The camera leans in on somebody, unless you are in the middle of something. */
  private closer(at: () => { x: number; z: number } | null, zoom: number, seconds: number): void {
    if (this.hand || this.drag || this.picked !== null || this.aiming !== null || this.covered) return;
    this.app.stage.glance(at, zoom, seconds);
  }

  private whereIs(id: number): { x: number; z: number } | null {
    const { g } = this;
    const f = g.foe(id);
    // Whoever is still outside comes in through the door.
    return f ? { x: Math.max(0.8, Math.min(g.board.w - 0.8, f.x)), z: Math.max(0.8, Math.min(g.board.h - 0.8, f.y)) } : null;
  }

  /** A boss who is still outside the door. */
  private entrance = 0;

  private curtain(): void {
    if (!this.entrance) return;
    const f = this.g.foe(this.entrance);
    if (f && !this.g.onFloor(f)) return;
    if (f) this.closer(() => this.whereIs(f.id), 1.75, 2);
    this.entrance = 0;
  }

  /** Seconds of slow motion that are left. */
  private slowly = 0;

  // ---------------------------------------------------------------- jobs in between

  private hazard(kind: HazardDef['kind'], on: boolean): void {
    const { app } = this;
    if (!on) return this.endChore();
    const say = HAZARD_LINE[kind];
    if (say) this.notes.announce(say[0], say[1], { sec: 3, sign: [say[2], say[3]] });
    app.sound.play(kind === 'phone' ? 'phone' : kind === 'firealarm' ? 'alarm' : kind === 'lunch' ? 'lift' : 'warn');
    if (kind === 'firealarm') app.stage.addShake(0.3);
    this.openChore();
  }

  /** Also after loading a saved round in the middle of one. */
  private openChore(): void {
    const { app, g } = this;
    const kind = g.level.hazard?.kind;
    if (this.chore || !g.s.hazard.on || g.s.hazard.solved.includes(this.me)) return;
    if (kind !== 'projector' && kind !== 'nointernet' && kind !== 'form' && kind !== 'phone') return;
    if (kind === 'projector') this.drop();
    this.chore = new Chore(this.hud.el, kind, g.s.hazard.until - g.time, {
      done: () => this.send({ c: 'solve' }),
      phone: (hang) => this.send({ c: 'phone', hang }),
      sound: (n) => app.sound.play(n),
    }, g.level.desk[0] < g.level.w * 0.3);
  }

  private endChore(): void {
    this.chore?.close();
    this.chore = null;
  }

  // ---------------------------------------------------------------- the picture

  private targetHour(): number {
    const { g } = this;
    const [a, b] = g.level.look.day;
    if (!Number.isFinite(g.waves.total)) return (a + g.s.wave * 0.75 + g.time * 0.004) % 24;
    if (g.s.wave === 0) return a;
    const part = Math.min(1, Math.max(0, 1 - g.s.timer / 16));
    return a + (b - a) * Math.min(1, (g.s.wave - 1 + (g.s.wave < g.waves.total ? part * 0.8 : 0)) / Math.max(1, g.waves.total - 1));
  }

  frame(real: number): void {
    const { app, g } = this;
    const { stage, pup, fx } = app;
    const { crew } = this.driver;
    const speed = crew ? crew.info.speed : app.store.p.settings.speed;
    const still = this.paused || ((this.covered || this.notes.busy) && !crew);
    this.slowly = Math.max(0, this.slowly - real);
    const dt = still ? 0 : real * speed * (this.slowly > 0 ? 0.22 + 0.78 * Math.max(0, 1 - this.slowly / 0.45) : 1);
    this.time += real;
    const alpha = this.driver.advance(
      crew ? real * speed : dt,
      () => this.view.before(),
      (e) => {
        this.view.events(e);
        this.tell(e);
      },
    );
    const want = this.targetHour();
    this.hour = want < this.hour - 3 ? want : this.hour + (want - this.hour) * Math.min(1, real * 0.8);
    stage.setHour(this.hour, g.level.look.indoor);

    const [p, q] = [stage.project(0, 0, 1), stage.project(1, 0, 1)];
    this.view.big = Math.max(1, Math.min(2.4, 52 / Math.hypot(q.x - p.x, q.y - p.y)));
    pup.begin();
    this.view.draw(alpha, dt, real, { picked: this.picked, hover: this.hover && !this.hand ? (g.towerAt(this.hover.tx, this.hover.ty)?.id ?? null) : null });
    this.overlay();
    pup.end();
    fx.end(still ? real : dt);
    this.curtain();
    this.panel(real);
    this.undoable();
    this.notes.step(real, stage.insets.t);
    if (this.g.s.hazard.on) this.openChore();
    this.chore?.step(this.g.s.hazard.until - this.g.time);
    this.crew?.step(real);
    this.guide.frame(real);
    stage.render(real);
    if (this.endT > 0 && (this.endT -= real) <= 0 && !this.ended) {
      this.ended = true;
      this.hooks.end(this);
    }
  }

  /** The tower in your hand, what it reaches, and where it may stand. */
  private overlay(): void {
    const { g, reach } = this;
    const { pup, fx, stage } = this.app;
    const { board } = g;
    for (const m of this.marks) {
      m.t += 1 / 60;
      const beat = (m.t * 1.4) % 1;
      fx.now('ring', m.x, 0.05, m.y, 0.5 + beat * 1.9, PLAYER[m.by], (1 - beat) * Math.min(1, 4.5 - m.t), { flat: true });
      fx.now('disc', m.x, 0.05, m.y, 0.34, PLAYER[m.by], Math.min(1, 4.5 - m.t), { flat: true });
    }
    this.marks = this.marks.filter((m) => m.t < 4.5);
    const goal = this.guide.spot;
    if (goal) {
      const y = board.tops[goal.ty * board.w + goal.tx] + 0.02;
      const beat = 0.5 + 0.5 * Math.sin(this.time * 5);
      fx.now('tile', goal.tx + 0.5, y, goal.ty + 0.5, 1.02, C.mustard, 0.65 + 0.35 * beat, { flat: true });
      fx.now('ring', goal.tx + 0.5, y, goal.ty + 0.5, 1.3 + 0.25 * beat, C.mustard, 0.9, { flat: true });
    }
    for (const w of this.wanted) {
      w.t += 1 / 60;
      pup.add(`towers/${w.k}/1`, { x: w.tx + 0.5, y: board.tops[w.ty * board.w + w.tx] + 0.02, z: w.ty + 0.5, turn: 0, spin: 0, fade: 0.4 });
    }
    this.wanted = this.wanted.filter((w) => w.t < 2 && !g.towerAt(w.tx, w.ty));
    if (this.hand) {
      const a = 0.2 + 0.05 * Math.sin(this.time * 4);
      for (const f of this.free) fx.now('tile', f.tx + 0.5, board.tops[f.ty * board.w + f.tx] + 0.012, f.ty + 0.5, 0.94, C.cream, a, { flat: true });
      const beat = 0.5 + 0.5 * Math.sin(this.time * 5);
      for (const f of this.best) {
        const top = board.tops[f.ty * board.w + f.tx];
        fx.now('tile', f.tx + 0.5, top + 0.016, f.ty + 0.5, 0.96, C.mustard, 0.55 + 0.35 * beat, { flat: true });
      }
      const at = this.ghost;
      if (at) this.hud.hideTip();
      cls(this.ask, 'hide', !(this.touch && at && !this.drag));
      if (!at) return reach.hide();
      const def = TOWERS[this.hand];
      const check = g.canPlace(this.hand, at.tx, at.ty, this.me);
      const st = g.preview(this.hand, at.tx, at.ty);
      const good = check.ok;
      const [x, y] = [at.tx + 0.5, at.ty + 0.5];
      const top = board.tops[at.ty * board.w + at.tx];
      let turn = 0;
      fx.now('tile', x, top + 0.02, y, 1.04, good ? C.leaf : C.tomato, 0.95, { flat: true });
      const col = good ? C.cream : C.tomato;
      if (def.role === 'chair' || def.role === 'fan') {
        reach.hide();
        const way = this.plan(at, () => (def.role === 'fan' ? g.bestWind(at.tx, at.ty, st.range).dir : g.bestLane(at.tx, at.ty, st.range).dir));
        this.lane(x, y, way, board.lane(at.tx, at.ty, way, st.range), col, def.role === 'fan' ? WIND_R : 0);
        turn = Math.atan2(DIRS[way][0], DIRS[way][1]);
      } else if (def.role === 'copy') {
        reach.hide();
        const way = g.neighbour(at.tx, at.ty);
        if (way >= 0) this.copyOf(x, y, way);
      } else if (def.role === 'mortar' || st.global) {
        reach.hide();
        if (def.role !== 'mortar') this.covers(at, st.range, true, true);
      } else {
        reach.show(board, at.tx, at.ty, st.range, { sight: g.aims(this.hand), c: col, blinds: g.blindsDown });
        if (def.role !== 'economy') this.covers(at, st.range, g.aims(this.hand), false);
      }
      // Who would help it, and whom would it help?
      const seat = { x, y, tx: at.tx, ty: at.ty };
      for (const n of g.neighbours({ id: 0, ...at })) this.view.cord(n.from, seat, HELP(n.near), n.from.id);
      const { near } = def.base;
      if (near) for (const o of g.s.towers) if (Math.max(Math.abs(o.tx - at.tx), Math.abs(o.ty - at.ty)) === 1) this.view.cord(seat, o, HELP(near), o.id);
      pup.add(`towers/${this.hand}/1`, { x, y: top + 0.06 + 0.03 * Math.sin(this.time * 5), z: y, turn: 0, aim: turn, spin: this.time, fade: 0.12, flash: good ? 0.08 : 0 });
      if (this.touch && !this.drag) {
        const q = stage.project(x, 0, y + (stage.view === 'wide' ? 0.6 : 0));
        this.ask.style.left = `${Math.max(100, Math.min(innerWidth - 100, q.x))}px`;
        this.ask.style.top = `${Math.min(innerHeight - 60, q.y + 14)}px`;
        this.askYes.disabled = !good;
        text(this.askCost, check.cost ?? g.price(this.hand, this.me));
      }
      return;
    }
    cls(this.ask, 'hide', true);
    if (this.aiming !== null) {
      reach.hide();
      const t = g.tower(this.aiming);
      const at = this.hover;
      if (t && at && TOWERS[t.k].role === 'mortar') fx.now('ring', at.tx + 0.5, 0.03, at.ty + 0.5, g.stats(t).aoe * 2, C.tomato, 0.95, { flat: true });
      return;
    }
    const id = this.picked ?? (this.hover ? (g.towerAt(this.hover.tx, this.hover.ty)?.id ?? null) : null);
    const t = id === null ? undefined : g.tower(id);
    if (!t) return reach.hide();
    const role = g.role(t);
    const st = g.stats(t);
    if (TOWERS[t.k].role === 'copy') this.copyOf(t.x, t.y, t.dir);
    if (role === 'chair') {
      reach.hide();
      this.lane(t.x, t.y, t.dir, g.laneOf(t), C.cream);
    } else if (role === 'fan') {
      reach.hide();
      for (const dir of st.around ? [0, 1, 2, 3] : [g.facing(t)]) this.lane(t.x, t.y, dir, g.laneOf(t, st.range, dir), C.cream, WIND_R);
    } else if (role === 'copy') reach.hide();
    else if (role === 'mortar') {
      reach.hide();
      fx.now('ring', t.ax, 0.03, t.ay, st.aoe * 2, C.tomato, 0.95, { flat: true });
      fx.now('cross', t.ax, 0.03, t.ay, 0.4, C.tomato, 0.95, { flat: true });
    } else if (st.global) reach.hide();
    else reach.show(board, t.tx, t.ty, st.range, { sight: g.aims(t.k, t), c: C.cream, blinds: g.blindsDown });
  }

  /** Dots on the bits of walkway it can do something about. */
  private covers(at: Tile, range: number, sight: boolean, anywhere: boolean): void {
    const { fx } = this.app;
    const c = this.g.board.cover(at.tx, at.ty, anywhere ? 99 : range, { sight, anywhere, blinds: this.g.blindsDown });
    c.pts.forEach((p, i) => i % 2 === 0 && fx.now('disc', p.x, 0.022, p.y, 0.17, C.mustard, 0.9, { flat: true }));
  }

  private lane(x: number, y: number, dir: number, len: number, c: (typeof C)[keyof typeof C], wide = 0): void {
    const { fx } = this.app;
    const [dx, dy] = DIRS[dir];
    for (const w of wide ? [-0.66 * wide, 0, 0.66 * wide] : [0]) {
      for (let k = 0.6; k < len; k += 0.5) fx.now('arrow', x + dx * k - dy * w, 0.03, y + dy * k + dx * w, wide ? 0.32 : 0.42, c, 0.55 + 0.4 * Math.sin(this.time * 6 - k * 2), { flat: true, rot: along(dx, dy) });
    }
    if (!wide) return;
    for (const w of [-wide, wide]) fx.line([x + dx * 0.4 - dy * w, 0.03, y + dy * 0.4 + dx * w, x + dx * len - dy * w, 0.03, y + dy * len + dx * w], 0.05, c, 0.8, { flat: true });
  }

  private copyOf(x: number, y: number, dir: number): void {
    const { fx } = this.app;
    const [dx, dy] = DIRS[dir];
    fx.now('ring', x + dx, 0.05, y + dy, 1.25, C.mustard, 0.95, { flat: true });
    for (const k of [0.35, 0.65]) fx.now('arrow', x + dx * k, 0.04, y + dy * k, 0.34, C.mustard, 0.95, { flat: true, rot: along(dx, dy) });
  }

  /** Working out the best direction takes a while: once per tile is enough. */
  private plan<T>(at: Tile, f: () => T): T {
    const key = `${this.hand},${at.tx},${at.ty}`;
    if (this.planned?.key !== key) this.planned = { key, v: f() };
    return this.planned.v as T;
  }
  private planned: { key: string; v: unknown } | null = null;

  private panel(dt: number): void {
    const { g, hud, shown: v } = this;
    const s = g.s;
    v.focus = s.focus;
    v.focusMax = s.focusMax;
    v.coffee = g.coffee(this.me);
    v.hour = this.hour;
    v.wave = s.wave;
    v.waves = Number.isFinite(g.waves.total) ? g.waves.total : 0;
    v.phase = g.over ? 'over' : s.phase === 'plan' || s.wave < g.waves.total ? 'ready' : 'over';
    v.speed = this.driver.crew ? this.driver.crew.info.speed : this.app.store.p.settings.speed;
    v.paused = this.paused;
    v.cad = s.phase === 'running' ? Math.max(0, Math.min(1, 1 - (s.cadAt - g.time) / s.rules.cad)) : 0;
    v.picked = this.hand;
    v.timer = s.phase === 'running' ? s.timer : undefined;
    v.stars = s.mode === 'career' ? starsFor(s.focus, s.focusMax) : undefined;
    v.early = Math.ceil(Math.max(0, s.timer) / EARLY_PER_COFFEE) * s.rules.early;
    for (const k of g.shop) v.prices[k] = g.price(k, this.me);
    v.full = g.shop.filter((k) => g.full(k, this.me));
    hud.update(v, dt);
    if (this.pocket) cls(this.pocket, 'hide', s.phase !== 'running' || s.focus > s.focusMax - 5 || !!this.chore);
    const boss = s.foes.find((f) => COLLEAGUES[f.k].boss && !f.gone);
    this.notes.boss(boss && !g.over ? COLLEAGUES[boss.k].name : null, boss?.hp, boss?.max);
    this.sheet(dt);
  }

  private sheet(dt: number): void {
    const { g, hud } = this;
    if (this.picked === null) return;
    const t = g.tower(this.picked);
    if (!t) return this.select(null);
    const def = TOWERS[t.k];
    const role = g.role(t);
    const copied = g.original(t);
    const coffee = g.coffee(this.me);
    const mine = g.mayTouch(t, this.me);
    const lines: Line[] = t.lv >= TOP || !mine ? [] : t.lv === FORK - 1 ? [1, 2] : [t.line];
    const costs = lines.map((l) => g.upgradePrice(t, l)!);
    const near = g.neighbours(t);
    const st = g.stats(t);
    const helps = st.near ? g.s.towers.filter((o) => o !== t && Math.max(Math.abs(o.tx - t.tx), Math.abs(o.ty - t.ty)) === 1).length : 0;
    const key = [t.id, t.lv, t.line, t.stars, copied?.id, copied?.lv, copied?.line, t.mode, t.quiet, t.dir, mine, helps, near.map((n) => `${n.from.id}.${n.from.lv}`), costs, costs.map((c) => coffee >= c), lines.map((l) => g.modelWhy(t, l))].join('|');
    this.factsT -= dt;
    if (key === this.sheetKey) {
      if (this.factsT <= 0) {
        this.factsT = 0.25;
        hud.sheetFacts(facts(def, st, t, copied), g.sellValue(t));
      }
      return;
    }
    this.sheetKey = key;
    const modes = this.modes(t);
    const trap = role === 'trap';
    const tags = traits(copied ? TOWERS[copied.k] : def, st);
    const turns = ({ chair: 'Turn the chair', fan: 'Turn the fan', copy: 'Turn the copier' } as Partial<Record<string, string>>)[def.role];
    const extra = h(
      'div',
      { class: 'extra' },
      tags.length ? h('p', { class: 'tags' }, tags.join(' · ')) : null,
      t.quiet ? h('p', { class: 'quiet' }, QUIET[t.quiet]) : null,
      t.stars ? h('p', { class: 'stars' }, `Employee of the Month${t.stars > 1 ? `, ${t.stars} times` : ''}: ${pct(t.stars * STAR_BONUS)} more damage.`) : null,
      near.map((n) => [n, favour(n.near, role === 'economy' && !st.sells)] as const).filter(([, f]) => f).map(([n, f]) => h('p', { class: 'mode' }, `Thanks to the ${modelName(TOWERS[n.from.k], n.from.lv, n.from.line).replace(/^The /, '')} next to it, it ${f}.`)),
      st.near ? h('p', { class: 'mode' }, `A tower next to it ${favour(st.near)}. ${helps ? (helps === 1 ? 'One stands there now.' : `${helps} stand there now.`) : 'Nothing stands there yet.'}`) : null,
      turns && !(role === 'fan' && st.around && !copied) ? h('button', { class: 'key', type: 'button', 'data-k': 'turn', onclick: () => this.send({ c: 'turn', id: t.id, dir: (t.dir + 1) % 4 }) }, h('span', { class: 'cap' }, turns)) : null,
      def.role === 'mortar' ? h('button', { class: 'key', type: 'button', 'data-k': 'aim', onclick: () => { this.aiming = t.id; this.notes.say('Tap where it should land.', innerWidth / 2, innerHeight / 2, false); } }, h('span', { class: 'cap' }, 'Choose where it lands')) : null,
    );
    const at = this.app.stage.project(t.x, 0.6, t.y);
    hud.showSheet({
      name: modelName(def, t.lv, t.line),
      model: `${t.lv > 1 ? `${def.name}, model` : 'Model'} ${t.lv} of ${TOP}${def.damageClass ? `, ${def.damageClass.toUpperCase()}` : ''}`,
      image: this.app.towerPic(t.k, modelKey(t.lv, t.line)) ?? '',
      facts: facts(def, st, t, copied),
      can: talents(t.k, t.lv, t.line),
      pages: lines.map((l, i) => this.page(t, def, l, costs[i])),
      end: t.lv >= TOP ? 'The last page of the catalogue. There is no better one.' : undefined,
      coffee,
      sell: g.sellValue(t),
      target: modes && mine ? { label: (trap ? TRAP_TARGET_LABELS[t.mode] : null) ?? TARGET_LABELS[t.mode], help: (trap ? TRAP_TARGET_HELP[t.mode] : null) ?? TARGET_HELP[t.mode], pic: aimPic(t.mode, trap), prev: () => this.aimMode(-1), next: () => this.aimMode(1) } : null,
      buy: (l) => this.buy(l),
      sellIt: () => this.sell(),
      close: () => this.select(null),
      extra: extra.childElementCount ? extra : null,
      left: at.x > innerWidth * 0.62,
    });
    if (this.aside) {
      this.aside = false;
      this.makeRoom(at.x, at.y);
    }
  }

  /** One page of the catalogue: the next model, and a look at what it leads to. */
  private page(t: Tower, def: TowerDef, line: Line, cost: number): OrderPage {
    const pic = (lv: number, l: Line): string => this.app.towerPic(def.id, modelKey(lv, l)) ?? '';
    const lv = t.lv + 1;
    const m = nextModel(def, t.lv, line)!;
    const fork = lv === FORK;
    const [now, then] = [computeStats(def, t.lv, t.line), computeStats(def, lv, line)];
    const had = talents(t.k, t.lv, t.line);
    const later =
      lv < FORK
        ? { title: 'After that you choose:', list: ([1, 2] as const).map((l) => ({ name: def.lines[l - 1].name, image: pic(FORK, l) })) }
        : { list: models(def, TOP, line).slice(lv - 1).map((x, i) => ({ name: x.name, image: pic(lv + 1 + i, line) })) };
    return {
      line,
      head: fork ? def.lines[line - 1] : undefined,
      name: m.name,
      desc: m.desc,
      film: this.reel(def.id, lv, line, fork),
      bars: changes(def, now, then),
      gains: talents(t.k, lv, line).filter((x) => !had.includes(x)),
      cost,
      why: this.g.modelWhy(t, line),
      hotkey: line === 2 && fork ? 'S' : 'A',
      later,
      note: lv === TOP ? 'You can have one of these.' : undefined,
    };
  }

  /** The film of a model. The sheet is drawn again whenever your Coffee changes; the film goes on. */
  private reel(k: string, lv: number, line: Line, half: boolean): HTMLElement {
    const key = `${k}${modelKey(lv, line)}`;
    let f = this.reels.get(key);
    if (!f) this.reels.set(key, (f = this.app.films.film(showcase(k, lv, line), half ? 164 : 150, half ? 112 : 112)));
    return f;
  }

  /** On a phone the sheet covers half the floor: slide the floor until the tower is in the other half. */
  private makeRoom(x: number, y: number): void {
    const r = document.querySelector('.sheet')?.getBoundingClientRect();
    if (!r || x < r.left - 30 || x > r.right + 30 || y < r.top - 50 || y > r.bottom + 30) return;
    const { slide, insets } = this.app.stage;
    if (r.width > innerWidth * 0.8) slide.y = (insets.t + r.top) / 2 - y;
    else slide.x = r.left > innerWidth - r.right ? r.left / 2 - x : (r.right + innerWidth) / 2 - x;
  }

  /** Seconds the day took. */
  get seconds(): number {
    return Math.round(this.g.s.tick / TICK_RATE);
  }

  dispose(): void {
    this.guide.dispose();
    this.abort.abort();
    this.hud.dispose();
    this.app.stage.scene.remove(this.reach.mesh);
    this.app.stage.setPulse(0);
    this.app.stage.letGo();
    this.app.stage.canvas.style.cursor = '';
    this.app.stage.slide.x = this.app.stage.slide.y = 0;
  }
}
