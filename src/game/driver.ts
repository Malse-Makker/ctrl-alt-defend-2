// Who decides what happens next: this browser on its own, or the team server (src/net).
import { apply, type Command } from '../sim/commands';
import { DT } from '../sim/economy';
import type { Game } from '../sim/game';
import type { Check, Ev } from '../sim/state';

export interface Driver {
  readonly game: Game;
  /** Which player you are. */
  readonly me: number;
  /** Ask for something. The answer is what this browser thinks; the server has the last word. */
  send(c: Command): Check & { id?: number };
  /** Let time pass. Calls `before` ahead of every tick and `after` with what happened in it. Returns how far into the next tick we are, 0..1. */
  advance(seconds: number, before: () => void, after: (e: Ev[]) => void): number;
}

export class LocalDriver implements Driver {
  readonly me = 0;
  private left = 0;

  constructor(readonly game: Game) {}

  send(c: Command): Check & { id?: number } {
    return apply(this.game, 0, c);
  }

  advance(seconds: number, before: () => void, after: (e: Ev[]) => void): number {
    this.left = Math.min(this.left + seconds, 0.35);
    // What you just did (placing, selling) shows at once, also while paused.
    if (this.game.events.length) after(this.game.drain());
    while (this.left >= DT) {
      this.left -= DT;
      before();
      this.game.step();
      after(this.game.drain());
    }
    return this.left / DT;
  }
}
