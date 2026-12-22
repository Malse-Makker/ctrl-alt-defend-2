// A team from the browser's side: the line to the server, who is in it, and the day it is playing.
import { Link } from '../net/link';
import type { TeamInfo, TeamSettings, ToServer } from '../net/protocol';
import { TeamDriver } from '../net/team-driver';
import { LEVELS } from '../sim/data/levels';
import { Game } from '../sim/game';

export interface TeamHooks {
  /** Somebody came, left, or changed the plan. */
  changed(): void;
  /** A new day starts for everyone. */
  begin(d: TeamDriver): void;
  /** The server said no to something small. */
  no(why: string): void;
  /** It is over, and why. */
  end(why: string): void;
}

export class Team {
  info: TeamInfo | null = null;
  you = 0;
  driver: TeamDriver | null = null;
  private readonly link: Link;

  constructor(hello: ToServer, hooks: TeamHooks) {
    this.link = new Link(hello, {
      team: (info, you) => {
        this.info = info;
        this.you = you;
        const { driver } = this;
        if (driver) {
          driver.speed = info.speed;
          driver.paused = info.paused;
          driver.crew.info = info;
          driver.crew.changed();
        }
        hooks.changed();
      },
      message: (m) => {
        const { driver } = this;
        switch (m.t) {
          case 'begin': {
            const same = driver && driver.game.s.seed === m.state.seed && driver.game.s.level === m.state.level;
            if (same) return driver.load(m.state);
            this.driver = new TeamDriver(Game.from(LEVELS[m.state.level], m.state), this.you, this.info!, {
              cmd: (c) => this.link.send({ t: 'cmd', c }),
              sync: () => this.link.send({ t: 'sync' }),
              speed: (n) => this.link.send({ t: 'speed', n }),
              pause: (on) => this.link.send({ t: 'pause', on }),
              mark: (x, y) => this.link.send({ t: 'mark', x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }),
              call: (n) => this.link.send({ t: 'call', n }),
            });
            this.driver.speed = this.info!.speed;
            this.driver.paused = this.info!.paused;
            return hooks.begin(this.driver);
          }
          case 'log':
            return driver?.feed(m.q);
          case 'mark':
            return driver?.crew.mark(m.by, m.x, m.y);
          case 'call':
            return driver?.crew.call(m.by, m.n);
          case 'no':
            if (driver && this.info?.playing) driver.crew.no(m.why);
            else hooks.no(m.why);
            return;
        }
      },
      waiting: (on) => {
        this.driver?.crew.waiting(on);
        if (on) hooks.no('Connection lost. Holding your chair.');
        else hooks.no('');
      },
      end: (why) => hooks.end(why),
    });
  }

  get host(): boolean {
    return this.info?.host === this.you;
  }

  set(s: Partial<TeamSettings>): void {
    this.link.send({ t: 'set', s });
  }

  go(): void {
    this.link.send({ t: 'go' });
  }

  /** The day is over or called off: everybody back to the meeting room. */
  lobby(): void {
    this.driver = null;
    if (this.info?.playing) this.link.send({ t: 'lobby' });
  }

  leave(): void {
    this.driver = null;
    this.link.close();
  }
}
