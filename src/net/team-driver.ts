// Plays the server's log on this browser's own copy of the game, a fraction of a second behind.
import type { Crew, Driver } from '../game/driver';
import { apply, type Command } from '../sim/commands';
import { DT } from '../sim/economy';
import type { Game } from '../sim/game';
import { hashText } from '../sim/math';
import type { Check, Ev, State } from '../sim/state';
import type { Op, TeamInfo } from './protocol';

/** The line to the server. Every call says whether it went out. */
export interface Out {
  cmd(c: Command): boolean;
  sync(): void;
  speed(n: number): void;
  pause(on: boolean): void;
  mark(x: number, y: number): void;
  call(n: number): void;
}

const nothing = (): void => {};

/** Ticks we like to have in hand, so a late message does not stop the picture. */
const HAND_MIN = 4;
const HAND_MAX = 16;

export class TeamDriver implements Driver {
  speed = 1;
  paused = false;
  private queue: Op[] = [];
  private ahead = 0;
  private acc = 0;
  private want = HAND_MIN;
  private calm = 0;
  private asked = false;
  /** How often this copy had to be replaced. Zero, unless a browser does arithmetic its own way. */
  repairs = 0;
  readonly crew: Crew;

  constructor(
    readonly game: Game,
    readonly me: number,
    info: TeamInfo,
    private readonly out: Out,
  ) {
    this.crew = { info, speed: (n) => out.speed(n), pause: (on) => out.pause(on), tellMark: (x, y) => out.mark(x, y), tellCall: (n) => out.call(n), changed: nothing, mark: nothing, call: nothing, no: nothing, waiting: nothing, jumped: nothing };
  }

  // ---------------------------------------------------------------- from the server

  feed(q: Op[]): void {
    for (const op of q) {
      this.queue.push(op);
      if (typeof op === 'number') this.ahead += op;
    }
  }

  /** A fresh copy of everything. */
  load(s: State): void {
    this.queue = [];
    this.ahead = 0;
    this.acc = 0;
    this.asked = false;
    this.game.load(s);
    this.game.events.length = 0;
    this.crew.jumped();
  }

  // ---------------------------------------------------------------- to the server

  send(c: Command): Check & { id?: number } {
    const { game: g, me } = this;
    // What would certainly be refused is refused right here, so you hear it at once.
    let r: Check = { ok: true };
    if (c.c === 'place') r = g.canPlace(c.k, c.tx, c.ty, me);
    else if (c.c === 'upgrade') {
      const t = g.tower(c.id);
      r = t ? g.canUpgrade(t, c.line, me) : { ok: false };
    } else if (c.c === 'sell' || c.c === 'mode' || c.c === 'turn' || c.c === 'aim') {
      const t = g.tower(c.id);
      if (!t) r = { ok: false };
      else if (!g.mayTouch(t, me)) r = { ok: false, why: 'That is not your tower.' };
    } else if (c.c === 'cad' && !g.cadReady) r = { ok: false, why: 'The keys need a moment.' };
    if (!r.ok) return r;
    return this.out.cmd(c) ? r : { ok: false, why: 'No connection right now.' };
  }

  // ---------------------------------------------------------------- time

  advance(seconds: number, before: () => void, after: (e: Ev[]) => void): number {
    const g = this.game;
    if (this.ahead > 100 * this.speed) this.skip(after);
    // Run a little faster when too much is waiting, a little slower when we are about to run dry.
    const over = this.ahead - this.want * this.speed;
    const rate = Math.max(0.6, Math.min(2.5, 1 + (over * 0.05) / this.speed));
    this.acc = Math.min(this.acc + seconds * rate, 0.35);
    this.orders(after);
    while (this.acc >= DT) {
      if (!this.ahead) {
        // Dry: wait here, and keep a bit more in hand from now on.
        if (g.s.phase === 'running' && !this.paused) this.want = Math.min(HAND_MAX, this.want + 1);
        this.calm = 0;
        this.acc = DT * 0.999;
        break;
      }
      this.acc -= DT;
      before();
      this.tick();
      after(g.drain());
      this.orders(after);
    }
    if ((this.calm += seconds) > 12) {
      this.calm = 0;
      this.want = Math.max(HAND_MIN, this.want - 1);
    }
    return Math.min(1, this.acc / DT);
  }

  private tick(): void {
    const n = this.queue[0] as number;
    if (n > 1) this.queue[0] = n - 1;
    else this.queue.shift();
    this.ahead--;
    this.game.step();
  }

  /** Everything up to the next tick: commands, somebody leaving, a fingerprint. */
  private orders(after?: (e: Ev[]) => void): void {
    const g = this.game;
    while (this.queue.length && typeof this.queue[0] !== 'number') {
      const op = this.queue.shift()!;
      if (Array.isArray(op)) {
        apply(g, op[0], op[1]);
        if (after && g.events.length) after(g.drain());
      } else if (typeof op === 'object' && 'left' in op) g.leave(op.left);
      else if (typeof op === 'object' && !this.asked && op.hash !== hashText(JSON.stringify(g.s))) {
        this.asked = true;
        this.repairs++;
        this.out.sync();
      }
    }
  }

  /** The tab was asleep: play what we missed without showing it. */
  private skip(after: (e: Ev[]) => void): void {
    const g = this.game;
    this.orders();
    while (this.ahead > this.want * this.speed) {
      this.tick();
      this.orders();
      if (g.events.length > 200) g.events = g.events.filter((e) => e.t === 'end');
    }
    const end = g.drain().filter((e) => e.t === 'end');
    this.crew.jumped();
    if (end.length) after(end);
  }
}
