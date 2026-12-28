// What to do now: the brain behind the pointing hand. The hand only shows one thing at a time, and
// somebody who does nothing but follow it gets through every floor (tests/advice.test.ts).
import { thinker, spend, type Bot, type Buy } from './bots';
import type { Game } from './game';

export type Step = Buy | { do: 'next' } | { do: 'cad' } | { do: 'unwrap'; id: number };

/** This many people at once, or somebody this far along, is a moment for Ctrl Alt Del. */
const CROWD = 9;
const LATE = 0.8;

export class Advisor {
  private readonly brain;

  constructor(me = 0) {
    this.brain = thinker({ name: 'advice', machines: 1, saves: true, me });
  }

  /** Null: you are doing fine, wait for Coffee. It saves up for the better models, that is what the top floors ask for. */
  step(g: Game): Step | null {
    if (g.over) return null;
    const parcel = g.s.towers.find((t) => t.wrap > 0);
    if (parcel) return { do: 'unwrap', id: parcel.id };
    if (g.cadReady && g.s.phase === 'running') {
      const here = g.s.foes.filter((f) => !f.gone && g.onFloor(f));
      const late = here.filter((f) => f.d > g.board.tracks[f.track].len * LATE).length;
      if (here.length >= CROWD || late >= 2) return { do: 'cad' };
    }
    const buy = this.brain.think(g);
    if (buy) return buy;
    return g.s.phase === 'plan' ? { do: 'next' } : null;
  }
}

export function take(g: Game, s: Step, me = 0): boolean {
  if (s.do === 'next') return g.callWave().ok;
  if (s.do === 'cad') return g.ctrlAltDel(me).ok;
  if (s.do === 'unwrap') return g.unwrap(s.id, me).ok;
  return spend(g, s, me);
}

/** Somebody of nine who does what the hand shows, one thing every few seconds, and nothing else. */
export const follower = (pace = 3): Bot => {
  const a = new Advisor();
  return {
    name: 'follower',
    act(g, first) {
      if (!first && Math.floor(g.time) % pace !== 0) return;
      for (let i = 0; i < (first ? 8 : 1); i++) {
        const s = a.step(g);
        if (!s || s.do === 'next' || !take(g, s)) return;
      }
    },
  };
};
