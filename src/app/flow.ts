// Which screen comes after which.
import { Game, shopFor, type Options } from '../sim/game';
import { recognitionFor, recordPay } from '../sim/economy';
import { machineScreen } from '../ui/screens/machine';
import { promotionScreen } from '../ui/screens/promotion';
import { PROMOTION_RECOGNITION, SMOKE_FOCUS, owned, perkOptions, perkWaiting } from './perks';
import { LEVELS, LEVEL_COUNT } from '../sim/data/levels';
import type { Room } from '../render/room';
import { TITLE } from '../sim/data/levels/title';
import { LocalDriver } from '../game/driver';
import { Round } from '../game/round';
import type { Screen } from '../ui/screens/kit';
import { titleScreen } from '../ui/screens/title';
import { liftScreen } from '../ui/screens/lift';
import { resultScreen } from '../ui/screens/result';
import { menuScreen, optionsScreen } from '../ui/screens/menu';
import { handbookScreen } from '../ui/screens/handbook';
import { doorScreen, lobbyScreen, noticeScreen, type Lobby } from '../ui/screens/team';
import type { Driver } from '../game/driver';
import type { TeamDriver } from '../net/team-driver';
import type { ToServer } from '../net/protocol';
import { lastSeat } from '../net/link';
import { Attract } from './attract';
import { Team } from './team';
import type { App } from './app';
import { BADGES, badges, newBadge, savedRound, saveRound, sitDown, type Saved } from './profile';
import { award, remember, type Sticker } from './stickers';
import { JOB_FROM, JOB_PAY, dayOf, jobOf, jobOptions, type Job } from './today';
import { canFill, fetchAhead, fill, stayAwake } from './device';
import { corner, faceOf, freshStickers, passScreen, stickerScreen, todayScreen, twistSign } from '../ui/screens/extras';
import { voice } from '../ui/voice';
import { buzzing } from '../ui/buzz';
import { roundReport, score, sendFeedback, sendRound } from './report';

export class Flow {
  private screen: Screen | null = null;
  private sheet: Screen | null = null;
  private round: Round | null = null;
  private busy = false;
  private team: Team | null = null;
  private meeting: Lobby | null = null;

  constructor(private readonly app: App) {}

  // ---------------------------------------------------------------- putting things on screen

  private put(s: Screen | null): void {
    this.screen?.dispose?.();
    this.screen?.el.remove();
    this.screen = s;
    if (s !== this.meeting) this.meeting = null;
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
  private ahead = 0;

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
    // On a phone held upright the room is turned, and the big keys would lie on their side.
    const level = innerWidth / innerHeight >= 0.85 ? TITLE : LEVELS[1];
    await app.floor(level);
    app.show(
      new Attract(app, level, () => {
        const wide = innerWidth / innerHeight >= 0.85;
        if (wide && level === TITLE) return { l: Math.min(410, innerWidth * 0.4), r: -innerWidth * 0.02, t: 0, b: 0 };
        return wide ? { l: innerWidth * 0.2, r: -innerWidth * 0.06, t: -innerHeight * 0.02, b: -innerHeight * 0.02 } : { l: -30, r: -30, t: 10, b: innerHeight * 0.42 };
      }),
    );
    app.sound.music({ scene: 'title', heat: 0, tune: 0 });
  }

  async start(): Promise<void> {
    const { settings } = this.app.store.p;
    voice.auto = settings.voice;
    buzzing(!settings.calm);
    await this.lobby();
    this.title();
    const code = new URLSearchParams(location.search).get('join');
    const seat = lastSeat();
    if (seat) this.connect({ t: 'back', code: seat.code, token: seat.token, v: __VERSION__ });
    else if (code !== null) this.door(code.slice(0, 9));
    await this.app.doors.open();
  }

  title(): void {
    const { app } = this;
    const { p } = app.store;
    const save = savedRound();
    const id = app.store.reach;
    // What you did before there were stickers counts as well.
    if (award(p).length) app.store.keep();
    clearTimeout(this.ahead);
    this.ahead = window.setTimeout(() => {
      if (!this.round) void fetchAhead([...Array(Math.min(LEVEL_COUNT, id + 1))].map((_, i) => i + 1).reverse());
    }, 4000);
    this.put(
      titleScreen({
        floor: p.rounds > 0 && LEVELS[id] ? { id, name: LEVELS[id].name } : null,
        resume: save && LEVELS[save.level] ? { floor: LEVELS[save.level].name, wave: save.state.wave } : null,
        settings: p.settings,
        keys: app.room?.level === TITLE,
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
        easy: this.easy,
        corner: corner({ name: p.name, face: app.face(faceOf(p.face)), pass: () => {
          this.click();
          this.passes();
        }, fill: canFill() && matchMedia('(pointer: coarse)').matches ? () => {
          this.click();
          void fill();
        } : null }),
        extras: [
          ...(this.known >= JOB_FROM ? [{ label: 'Today’s job', icon: 'day' as const, dot: p.today?.day !== dayOf(new Date()), go: () => {
            this.click();
            this.today();
          } }] : []),
          // On your very first day there is one thing to do.
          ...(p.rounds > 0 ? [{ label: 'Stickers', icon: 'sticker' as const, dot: p.stickers.length > p.looked, go: () => {
            app.sound.play('paper');
            this.stickers();
          } }] : []),
          { label: 'Team', icon: 'people', go: () => {
            this.click();
            this.door('');
          } },
          ...(p.rounds > 0 ? [{ label: 'Perks', icon: 'gift' as const, dot: perkWaiting(p), go: () => {
            this.click();
            this.machine();
          } }] : []),
        ],
      }),
    );
  }

  private readonly stickerPic = (s: Sticker): string => ('kind' in s.pic ? this.app.stickerPic(s.pic.kind, s.pic.tall, s.pic.mid) : '');

  /** The lid of your laptop. */
  private stickers(): void {
    const { store } = this.app;
    this.put(
      stickerScreen({
        profile: store.p,
        pic: this.stickerPic,
        back: () => {
          this.click();
          this.title();
        },
      }),
    );
    store.p.looked = store.p.stickers.length;
    store.keep();
  }

  /** The job of the day. */
  private today(): void {
    const { app } = this;
    const { p } = app.store;
    const job = this.jobFor(dayOf(new Date()));
    this.put(
      todayScreen({
        job,
        had: p.today,
        cat: app.catPic(),
        go: () => {
          this.click();
          void this.job(job.day);
        },
        back: () => {
          this.click();
          this.title();
        },
      }),
    );
  }

  /** The highest floor you have finished. */
  private get known(): number {
    return Math.max(0, ...Object.entries(this.app.store.p.stars).filter(([, n]) => n > 0).map(([f]) => Number(f)));
  }

  /** What you started today stays your job, also after you have learned a new floor. */
  private jobFor(day: number): Job {
    const { today } = this.app.store.p;
    return jobOf(day, today?.day === day ? today.known : this.known);
  }

  private async job(day: number): Promise<void> {
    const job = this.jobFor(day);
    await this.once(() => this.work(new LocalDriver(new Game(LEVELS[job.floor], { ...jobOptions(job), easy: this.app.store.p.settings.easy }))));
  }

  /** Who is playing? Somebody else means another drawer, so the page starts again. */
  private passes(): void {
    const { app } = this;
    const { p } = app.store;
    const sit = (slot: number): void => {
      sitDown(slot);
      location.reload();
    };
    app.store.keep();
    this.over(
      passScreen({
        list: badges(),
        most: BADGES,
        face: (k) => app.face(k),
        click: this.click,
        sit,
        make: (name, face) => {
          const slot = newBadge(name, face, p.settings);
          if (slot !== null) sit(slot);
        },
        change: (name, face) => {
          this.click();
          Object.assign(p, { name, face });
          app.store.keep();
          this.over(null);
          this.title();
        },
        close: () => {
          this.click();
          this.over(null);
        },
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
        go: (level, mode) => {
          this.click();
          void this.play(level, { mode });
        },
        back: () => {
          this.click();
          this.title();
        },
        click: this.click,
        easy: this.easy,
      }),
    );
  }

  /** The vending machine by the lift. */
  private machine(): void {
    const { app } = this;
    const { p } = app.store;
    this.put(
      machineScreen({
        profile: p,
        pic: (id) => app.perkPic(id),
        sound: app.sound,
        buy: (k) => {
          const n = owned(p, k.id);
          p.recognition -= k.prices[n];
          p.perks[k.id] = n + 1;
          app.store.keep();
        },
        back: () => {
          this.click();
          this.title();
        },
      }),
    );
  }

  private handbook(): void {
    const { app } = this;
    this.put(
      handbookScreen({
        met: app.store.p.met,
        reach: app.store.reach,
        cards: { face: (k, big) => app.face(k, big), towerPic: (k, t) => app.towerPic(k, t), films: app.films, shop: shopFor(app.store.reach) },
        back: () => {
          app.sound.play('paper');
          this.title();
        },
        click: this.click,
      }),
    );
  }

  private readonly easy = (on: boolean): void => {
    this.click();
    this.app.store.p.settings.easy = on;
    this.app.store.keep();
  };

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
          } else if (what === 'voice') {
            voice.auto = settings.voice;
            if (settings.voice) voice.say('Hello! I will read for you.');
            else voice.hush();
          } else {
            app.stage.calm = settings.calm;
            document.documentElement.dataset.calm = settings.calm ? '1' : '';
            buzzing(!settings.calm);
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

  // ---------------------------------------------------------------- a team

  private address(code: string | null): string {
    const u = new URL(location.href);
    u.search = code ? `?join=${code}` : '';
    u.hash = '';
    return u.href;
  }

  private door(code: string, why?: string): void {
    const { store } = this.app;
    const go = (hello: ToServer, name: string): void => {
      this.click();
      store.p.name = name.trim();
      store.keep();
      this.connect(hello);
    };
    this.over(
      doorScreen({
        name: store.p.name,
        code,
        why,
        create: (name) => go({ t: 'create', name, reach: store.reach, v: __VERSION__ }, name),
        join: (c, name) => go({ t: 'join', code: c, name, v: __VERSION__ }, name),
        back: () => {
          this.click();
          this.quit();
          this.over(null);
        },
      }),
    );
  }

  private connect(hello: ToServer): void {
    this.team?.leave();
    let seated = false;
    const team: Team = new Team(hello, {
      changed: () => {
        if (team !== this.team || !team.info) return;
        if (!seated) {
          seated = true;
          history.replaceState(null, '', this.address(team.info.code));
          if (!team.info.playing) this.meet();
          // Whoever likes an easy day starts the team with one.
          if (hello.t !== 'back' && team.you === team.info.host && this.app.store.p.settings.easy) team.set({ easy: true });
        } else if (this.meeting) this.meeting.show(team.info, team.you);
        // Somebody called the day off while you were working.
        else if (this.round && !team.info.playing && !this.round.g.over) void this.toMeeting();
      },
      begin: (d) => void this.teamDay(d),
      no: (why) => this.meeting?.say(why),
      end: (why) => {
        if (team !== this.team) return;
        this.team = null;
        history.replaceState(null, '', this.address(null));
        if (hello.t === 'back' && !seated) return;
        if (!seated) return this.door(hello.t === 'join' ? hello.code : '', why);
        this.over(noticeScreen('The team is gone', why, 'To the lobby', () => {
          this.click();
          void this.home();
        }));
      },
    });
    this.team = team;
  }

  /** The meeting room, on top of the lobby. */
  private meet(): void {
    const { team, app } = this;
    if (!team?.info) return;
    this.over(null);
    this.meeting = lobbyScreen({
      invite: this.address(team.info.code),
      reach: app.store.reach,
      modes: app.store.p.promoted >= 15,
      set: (s) => {
        this.click();
        team.set(s);
      },
      go: () => {
        this.click();
        team.go();
      },
      leave: () => {
        this.click();
        this.quit();
        this.title();
      },
      click: this.click,
    });
    this.put(this.meeting);
    this.meeting.show(team.info, team.you);
  }

  private quit(): void {
    this.team?.leave();
    this.team = null;
    history.replaceState(null, '', this.address(null));
  }

  /** Back to the others, wherever you are now. */
  private async toMeeting(): Promise<void> {
    const { team, app } = this;
    if (!team) return this.home();
    team.lobby();
    await this.once(async () => {
      await app.doors.around('', 'Meeting room', async () => {
        this.over(null);
        this.put(null);
        await this.lobby();
        this.meet();
      }, () => app.sound.play('lift'));
    });
  }

  private async teamDay(d: TeamDriver): Promise<void> {
    // The doors may just be moving for something else: everybody leaves together, so wait for them.
    while (this.busy) await new Promise((ok) => setTimeout(ok, 120));
    if (!this.team || this.team.driver !== d) return;
    await this.once(() => this.work(d));
  }

  // ---------------------------------------------------------------- a day

  async play(id: number, o: Options = {}, save?: Saved): Promise<void> {
    await this.once(async () => {
      const g = save ? Game.from(LEVELS[id], save.state) : new Game(LEVELS[id], { seed: (Math.random() * 2 ** 31) | 0, ...perkOptions(this.app.store.p), easy: this.app.store.p.settings.easy, ...o });
      await this.work(new LocalDriver(g));
    });
  }

  private async work(driver: Driver): Promise<void> {
    const { app } = this;
    const { level } = driver.game;
    const { id } = level;
    stayAwake(true);
    await app.doors.around(
      String(id),
      level.name,
      async () => {
        let room: Room;
        try {
          room = await app.floor(level);
        } catch {
          // No connection, and this floor has not been here before. The doors open where you were.
          stayAwake(false);
          this.over(noticeScreen('The lift does not go there', 'This floor is not on your device yet. Try again when you have a connection.', 'OK', () => {
            this.click();
            this.over(null);
          }));
          return;
        }
        this.put(null);
        this.over(null);
        const started = performance.now();
        const round: Round = new Round(app, room, driver, {
          end: (r) => this.done(r, (performance.now() - started) / 1000),
          menu: () => this.menu(),
          wave: (r) => {
            if (!driver.crew) saveRound({ v: __VERSION__, level: id, state: JSON.parse(JSON.stringify(r.g.s)) });
          },
        });
        this.round = round;
        if (!driver.crew) round.breather(owned(app.store.p, 'smoke'), app.perkPic('smoke'), () => this.smoke(round));
        app.show({ frame: (dt) => round.frame(dt), fit: () => round.fit(), dispose: () => round.dispose() });
        app.sound.music({ scene: 'plan', heat: 0, tune: id - 1 });
        const { twist } = driver.game;
        const now = driver.game.s.twist;
        if (twist && now) round.notes.announce(twist.name, twist.line, { sec: 4.5, sign: twistSign(now), img: twistSign(now) ? undefined : app.catPic() });
      },
      () => app.sound.play('lift'),
    );
  }

  /** A Smoke Break: out of your pocket, into your lungs. Says how many are left. */
  private smoke(round: Round): number {
    const { store } = this.app;
    const n = owned(store.p, 'smoke');
    if (n < 1 || !round.g.breather(SMOKE_FOCUS).ok) return -1;
    store.p.perks.smoke = n - 1;
    store.keep();
    return n - 1;
  }

  private menu(): void {
    const { round, app } = this;
    if (!round || round.g.over) return;
    this.click();
    const { g } = round;
    this.over(
      menuScreen({
        floor: g.level.name,
        team: !!this.team,
        stop: this.team?.host ? () => {
          this.click();
          void this.toMeeting();
        } : undefined,
        resume: () => {
          this.click();
          this.over(null);
        },
        again: () => {
          this.click();
          saveRound(null);
          void (g.s.twist ? this.job(g.s.seed) : this.play(g.level.id, { mode: g.s.mode }));
        },
        options: () => {
          this.click();
          this.options();
        },
        leave: () => {
          this.click();
          if (this.team) {
            this.quit();
            void this.home();
            return;
          }
          // A day you walk out of can be picked up later, from the start of the wave you were in.
          if (g.s.phase === 'plan') saveRound(null);
          void this.home(app.store.reach);
        },
      }),
    );
  }

  private async home(at?: number): Promise<void> {
    stayAwake(false);
    voice.hush();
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
    const { team } = this;
    if (!team) saveRound(null);
    p.rounds++;
    stayAwake(false);
    remember(p, g, !!team);
    const job = g.s.twist !== null;
    const flawless = g.s.focus >= g.s.focusMax;
    const before = p.stars[id] ?? 0;
    const wasBest = p.best[id];
    let gain = 0;
    if (g.s.phase === 'won' && g.s.mode === 'career' && !job) {
      const had = before ? recognitionFor(before, (wasBest ?? 0) >= 100) : 0;
      // The first time counts in full, doing better counts for the difference, and showing up again for a little.
      gain = Math.max(before ? 2 : 0, recognitionFor(g.stars, flawless) - had);
      p.stars[id] = Math.max(before, g.stars);
      p.best[id] = Math.max(wasBest ?? 0, flawless ? 100 : Math.min(99, Math.ceil((g.s.focus / g.s.focusMax) * 100)));
    }
    let record = !job && wasBest !== undefined && (p.best[id] ?? 0) > wasBest;
    if (job) {
      const old = p.today?.day === g.s.seed ? p.today : null;
      const won = g.s.phase === 'won';
      const now = { day: g.s.seed, known: old?.known ?? this.known, score: score(g), stars: g.stars, won };
      if (won && !old?.won) {
        gain = JOB_PAY;
        app.store.count('jobs');
      }
      record = !!old && now.score > old.score;
      p.today = old && old.score > now.score ? { ...old, won: old.won || won } : now;
    }
    if (g.s.mode !== 'career') {
      // Waves you got through. The one that sent you home does not count.
      const key = `${g.s.mode}:${id}`;
      const got = g.s.phase === 'won' ? g.s.wave : Math.max(0, g.s.wave - 1);
      const had = p.records[key] ?? 0;
      gain = recordPay(g.s.mode, had, got);
      record = got > had;
      p.records[key] = Math.max(had, got);
    }
    // The first time you finish floor 5, 10 or 15 somebody upstairs notices.
    const promoted = !job && g.s.phase === 'won' && g.s.mode === 'career' && id % 5 === 0 && p.promoted < id;
    if (promoted) {
      p.promoted = id;
      p.recognition += PROMOTION_RECOGNITION;
    }
    p.recognition += gain;
    const fresh = award(p);
    app.store.keep();
    const report = roundReport(g, p, real);
    // One report per day: the host sends it.
    if (!team || team.host) void sendRound(report);
    const next = g.s.mode === 'career' && !job ? LEVELS[id + 1] : undefined;
    let told = !promoted;
    /** Whatever you choose next, the news comes first. */
    const first = (go: () => void) => (): void => {
      this.click();
      if (told) return go();
      told = true;
      this.over(promotionScreen({ floor: id, name: p.name, sound: (n) => app.sound.play(n), go: () => {
        this.click();
        go();
      } }));
    };
    this.over(null);
    this.put(
      resultScreen({
        g,
        seconds: r.seconds,
        recognition: gain,
        record,
        stickers: freshStickers(fresh, this.stickerPic),
        sound: app.sound,
        cards: { face: (k, big) => app.face(k, big), towerPic: (k, t) => app.towerPic(k, t), films: app.films, shop: g.shop },
        easy: team ? null : { on: p.settings.easy, set: this.easy },
        next: next ? { label: `Floor ${id + 1}`, go: first(() => void this.play(id + 1)) } : null,
        again: first(() => void (job ? this.job(g.s.seed) : this.play(id, { mode: g.s.mode }))),
        lift: first(() => void this.home(Math.min(id + (g.s.phase === 'won' && next ? 1 : 0), app.store.reach))),
        team: team ? {
          back: first(() => void this.toMeeting()),
          leave: first(() => {
            this.quit();
            void this.home();
          }),
        } : undefined,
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
