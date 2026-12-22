// Which screen comes after which.
import { Game, type Options } from '../sim/game';
import { recognitionFor } from '../sim/economy';
import { LEVELS } from '../sim/data/levels';
import { LocalDriver } from '../game/driver';
import { Round } from '../game/round';
import type { Screen } from '../ui/screens/kit';
import { titleScreen } from '../ui/screens/title';
import { liftScreen } from '../ui/screens/lift';
import { resultScreen } from '../ui/screens/result';
import { menuScreen, optionsScreen } from '../ui/screens/menu';
import { handbookScreen } from '../ui/screens/handbook';
import { Attract } from './attract';
import type { App } from './app';
import { savedRound, saveRound, type Saved } from './profile';
import { roundReport, sendFeedback, sendRound } from './report';

export class Flow {
  private screen: Screen | null = null;
  private sheet: Screen | null = null;
  private round: Round | null = null;
  private busy = false;

  constructor(private readonly app: App) {}

  // ---------------------------------------------------------------- putting things on screen

  private put(s: Screen | null): void {
    this.screen?.dispose?.();
    this.screen?.el.remove();
    this.screen = s;
    if (s) this.app.top.append(s.el);
  }

  private over(s: Screen | null): void {
    this.sheet?.dispose?.();
    this.sheet?.el.remove();
    this.sheet = s;
    if (s) this.app.top.append(s.el);
    if (this.round) this.round.covered = !!s;
  }

  private click = (): void => this.app.sound.play('click');

  /** One thing at a time: doors that are closing do not listen. */
  private async once(f: () => Promise<void>): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    try {
      await f();
    } finally {
      this.busy = false;
    }
  }

  // ---------------------------------------------------------------- the lobby

  private async lobby(): Promise<void> {
    const { app } = this;
    this.round = null;
    const level = LEVELS[1];
    await app.floor(level);
    app.show(
      new Attract(app, level, () => {
        const wide = innerWidth / innerHeight >= 0.85;
        return wide ? { l: innerWidth * 0.2, r: -innerWidth * 0.06, t: -innerHeight * 0.02, b: -innerHeight * 0.02 } : { l: -30, r: -30, t: 10, b: innerHeight * 0.42 };
      }),
    );
    app.sound.music({ scene: 'title', heat: 0, tune: 0 });
  }

  async start(): Promise<void> {
    await this.lobby();
    this.title();
    await this.app.doors.open();
  }

  title(): void {
    const { app } = this;
    const { p } = app.store;
    const save = savedRound();
    const id = app.store.reach;
    this.put(
      titleScreen({
        floor: p.rounds > 0 && LEVELS[id] ? { id, name: LEVELS[id].name } : null,
        resume: save && LEVELS[save.level] ? { floor: LEVELS[save.level].name, wave: save.state.wave } : null,
        settings: p.settings,
        play: () => {
          this.click();
          void this.play(LEVELS[id] ? id : Math.max(...Object.keys(LEVELS).map(Number)));
        },
        resumeDay: () => {
          this.click();
          if (save) void this.play(save.level, {}, save);
        },
        lift: () => {
          this.click();
          this.lift();
        },
        handbook: () => {
          app.sound.play('paper');
          this.handbook();
        },
        options: () => {
          this.click();
          this.options();
        },
        extras: [],
      }),
    );
  }

  private lift(at = this.app.store.reach): void {
    const { app } = this;
    this.put(
      liftScreen({
        profile: app.store.p,
        reach: app.store.reach,
        at,
        face: (k) => app.face(k),
        towerPic: (k) => app.towerPic(k),
        go: (level) => {
          this.click();
          void this.play(level);
        },
        back: () => {
          this.click();
          this.title();
        },
        click: this.click,
      }),
    );
  }

  private handbook(): void {
    const { app } = this;
    this.put(
      handbookScreen({
        met: app.store.p.met,
        reach: app.store.reach,
        face: (k) => app.face(k),
        towerPic: (k, t) => app.towerPic(k, t),
        back: () => {
          app.sound.play('paper');
          this.title();
        },
        click: this.click,
      }),
    );
  }

  private options(): void {
    const { app } = this;
    const { settings } = app.store.p;
    const under = this.round;
    this.over(
      optionsScreen({
        set: settings,
        changed: (what) => {
          if (what === 'sound') {
            Object.assign(app.sound.vol, { on: settings.sound, sfx: settings.sfx, music: settings.music });
            app.sound.apply();
            this.click();
          } else if (what === 'quality') {
            app.gov.choose();
            app.fit();
          } else {
            app.stage.calm = settings.calm;
            document.documentElement.dataset.calm = settings.calm ? '1' : '';
          }
          app.store.keep();
        },
        back: () => {
          this.click();
          if (under) this.menu();
          else this.over(null);
        },
        wipe: () => {
          app.store.wipe();
          location.reload();
        },
        fps: () => app.gov.fps,
      }),
    );
  }

  // ---------------------------------------------------------------- a day

  async play(id: number, o: Options = {}, save?: Saved): Promise<void> {
    await this.once(async () => {
      const { app } = this;
      const level = LEVELS[id];
      await app.doors.around(
        String(id),
        level.name,
        async () => {
          const room = await app.floor(level);
          this.put(null);
          this.over(null);
          const g = save ? Game.from(level, save.state) : new Game(level, { seed: (Math.random() * 2 ** 31) | 0, ...o });
          const started = performance.now();
          const round: Round = new Round(app, room, new LocalDriver(g), {
            end: (r) => this.done(r, (performance.now() - started) / 1000),
            menu: () => this.menu(),
            wave: (r) => saveRound({ v: __VERSION__, level: id, state: JSON.parse(JSON.stringify(r.g.s)) }),
          });
          this.round = round;
          app.show({ frame: (dt) => round.frame(dt), fit: () => round.fit(), dispose: () => round.dispose() });
          app.sound.music({ scene: 'plan', heat: 0, tune: id - 1 });
        },
        () => app.sound.play('lift'),
      );
    });
  }

  private menu(): void {
    const { round, app } = this;
    if (!round || round.g.over) return;
    this.click();
    const { g } = round;
    this.over(
      menuScreen({
        floor: g.level.name,
        team: g.s.players > 1,
        resume: () => {
          this.click();
          this.over(null);
        },
        again: () => {
          this.click();
          saveRound(null);
          void this.play(g.level.id, { mode: g.s.mode });
        },
        options: () => {
          this.click();
          this.options();
        },
        leave: () => {
          this.click();
          // A day you walk out of can be picked up later, from the start of the wave you were in.
          if (g.s.phase === 'plan') saveRound(null);
          void this.home(app.store.reach);
        },
      }),
    );
  }

  private async home(at?: number): Promise<void> {
    await this.once(async () => {
      await this.app.doors.around('', 'Lobby', async () => {
        this.over(null);
        this.put(null);
        await this.lobby();
        if (at === undefined) this.title();
        else if (savedRound()) this.title();
        else this.lift(at);
      }, () => this.app.sound.play('lift'));
    });
  }

  private done(r: Round, real: number): void {
    const { app } = this;
    const { p } = app.store;
    const { g } = r;
    const id = g.level.id;
    saveRound(null);
    p.rounds++;
    const flawless = g.s.focus >= g.s.focusMax;
    const before = p.stars[id] ?? 0;
    const wasBest = p.best[id];
    let gain = 0;
    if (g.s.phase === 'won' && g.s.mode === 'career') {
      const had = before ? recognitionFor(before, (wasBest ?? 0) >= 100) : 0;
      // The first time counts in full, doing better counts for the difference, and showing up again for a little.
      gain = Math.max(before ? 2 : 0, recognitionFor(g.stars, flawless) - had);
      p.stars[id] = Math.max(before, g.stars);
      p.best[id] = Math.max(wasBest ?? 0, Math.min(100, Math.ceil(g.s.focus)));
      p.recognition += gain;
    }
    app.store.keep();
    const report = roundReport(g, p, real);
    void sendRound(report);
    const next = LEVELS[id + 1];
    this.over(null);
    this.put(
      resultScreen({
        g,
        seconds: r.seconds,
        recognition: gain,
        record: wasBest !== undefined && (p.best[id] ?? 0) > wasBest,
        sound: app.sound,
        face: (k) => app.face(k),
        towerPic: (k, t) => app.towerPic(k, t),
        next: next ? { label: `Up to floor ${id + 1}`, go: () => { this.click(); void this.play(id + 1); } } : null,
        again: () => {
          this.click();
          void this.play(id, { mode: g.s.mode });
        },
        lift: () => {
          this.click();
          void this.home(Math.min(id + (g.s.phase === 'won' ? 1 : 0), app.store.reach));
        },
        feedback: (fun, words, name) => {
          p.name = name;
          app.store.keep();
          return sendFeedback(report, fun, words, name);
        },
        name: p.name,
      }),
    );
    app.sound.music({ scene: 'title', heat: 0, tune: id - 1 });
  }
}
