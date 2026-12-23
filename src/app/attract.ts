// The office behind the title: a real round, played by a bot, on fast afternoons.
import { solid, type Bot } from '../sim/bots';
import { TICK_RATE } from '../sim/economy';
import { Game } from '../sim/game';
import type { LevelDef } from '../sim/data/level-types';
import { TOWERS } from '../sim/data/towers';
import { LocalDriver } from '../game/driver';
import { RoundView } from '../game/view';
import type { App, Scene } from './app';

const QUIET = { play: (): void => undefined };

export class Attract implements Scene {
  private driver!: LocalDriver;
  private view!: RoundView;
  private bot!: Bot;
  private t = 0;
  private hour = 9;

  constructor(
    private readonly app: App,
    private readonly level: LevelDef,
    /** Part of the screen the menu needs, left and bottom, 0..1. */
    private readonly keep: () => { l: number; r: number; t: number; b: number },
  ) {
    this.fresh();
  }

  private fresh(): void {
    const g = new Game(this.level, { seed: (Math.random() * 1e9) | 0, extraCoffee: 420, shop: Object.keys(TOWERS) });
    this.bot = solid();
    this.bot.act(g, true);
    g.start();
    this.driver = new LocalDriver(g);
    // Skip the empty first minute.
    for (let i = 0; i < 70 * TICK_RATE; i++) {
      g.step();
      if (i % TICK_RATE === 0) this.bot.act(g, false);
    }
    g.events.length = 0;
    this.view = new RoundView(g, this.app.pup, this.app.fx, this.app.stage, QUIET);
    this.view.signs = false;
  }

  fit(): void {
    const { stage, room } = this.app;
    stage.insets = this.keep();
    stage.resize(innerWidth, innerHeight);
    room?.setView(stage.view);
  }

  frame(dt: number): void {
    const { stage, pup, fx } = this.app;
    const { game: g } = this.driver;
    this.t += dt;
    if (g.over || g.s.wave > 17) {
      this.fresh();
      fx.clear();
    }
    let bot = false;
    const alpha = this.driver.advance(dt, () => {
      this.view.before();
      bot ||= g.s.tick % TICK_RATE === 0;
    }, (e) => this.view.events(e));
    if (bot) this.bot.act(g, false);
    this.hour = 8 + ((this.t * 0.11 + 1.4) % 11);
    stage.setHour(this.hour, this.level.look.indoor);
    stage.sway.set(Math.sin(this.t * 0.13) * 0.5, Math.sin(this.t * 0.19 + 1) * 0.25);
    pup.begin();
    this.view.draw(alpha, dt, dt, { picked: null, hover: null });
    pup.end();
    fx.end(dt);
    stage.setPulse(0);
    stage.render(dt);
  }

  dispose(): void {
    this.app.stage.sway.set(0, 0);
  }
}
