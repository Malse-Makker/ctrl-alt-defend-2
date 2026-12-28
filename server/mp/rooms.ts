// A team: a code, up to eight players, and the one game that counts. No sockets in here, so tests can use it.
import { randomBytes } from 'node:crypto';
import { apply, type Command } from '../../src/sim/commands';
import { LEVELS, LEVEL_COUNT } from '../../src/sim/data/levels';
import { DT } from '../../src/sim/economy';
import { Game } from '../../src/sim/game';
import { hashText } from '../../src/sim/math';
import type { Mode, State } from '../../src/sim/state';
import { HASH_EVERY, MAX_PLAYERS, type Op, type TeamInfo, type TeamSettings } from '../../src/net/protocol';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MODES: readonly Mode[] = ['career', 'endless', 'bossrush'];

export function randomCode(): string {
  // 32 letters: every byte lands evenly.
  return Array.from(randomBytes(5), (b) => LETTERS[b % LETTERS.length]).join('');
}

/** Names come from strangers: letters, digits and a few signs, never empty, never long. */
export function cleanName(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.normalize('NFC').replace(/[^\p{L}\p{N} .'_-]/gu, '').replace(/\s+/g, ' ').trim() : '';
  return [...s].slice(0, 16).join('') || 'Colleague';
}

/** The highest floor somebody says they may go to. Browsers can say anything. */
const cleanReach = (raw: unknown): number => Math.max(1, Math.min(LEVEL_COUNT, Math.floor(Number(raw)) || 1));

export const fingerprint = (s: State): number => hashText(JSON.stringify(s));

export interface Seat {
  name: string;
  token: string;
  here: boolean;
  gone: boolean;
  /** When this seat was last connected (ms). */
  seen: number;
}

export class Room {
  host = 0;
  seats: Seat[] = [];
  settings: TeamSettings;
  game: Game | null = null;
  speed = 1;
  paused = false;
  touched = Date.now();
  private acc = 0;
  private log: Op[] = [];

  /** The highest floor this team may go to: as high as anybody in it has been, and one up for every day it wins. */
  reach: number;

  constructor(
    readonly code: string,
    reach: unknown = 1,
  ) {
    this.reach = cleanReach(reach);
    this.settings = { level: this.reach, mode: 'career', shared: false, own: true, easy: false };
  }

  get playing(): boolean {
    return this.game !== null;
  }

  info(): TeamInfo {
    return {
      code: this.code,
      host: this.host,
      playing: this.playing,
      settings: this.settings,
      reach: this.reach,
      players: this.seats.map(({ name, here, gone }) => ({ name, here, gone })),
      speed: this.speed,
      paused: this.paused,
    };
  }

  // ---------------------------------------------------------------- who is here

  join(name: unknown, reach: unknown = 1): Seat | string {
    if (this.playing) return 'That team is in the middle of a day. Ask them to come back to the lobby.';
    if (this.seats.length >= MAX_PLAYERS) return 'That team is full.';
    const seat: Seat = { name: cleanName(name), token: randomBytes(18).toString('base64url'), here: true, gone: false, seen: Date.now() };
    let n = 2;
    const base = seat.name;
    while (this.seats.some((s) => s.name === seat.name)) seat.name = `${base} ${n++}`;
    this.seats.push(seat);
    this.reach = Math.max(this.reach, cleanReach(reach));
    this.touched = Date.now();
    return seat;
  }

  back(token: unknown): Seat | null {
    const s = this.seats.find((p) => p.token === token && !p.gone);
    if (!s) return null;
    s.here = true;
    s.seen = this.touched = Date.now();
    return s;
  }

  /** The line went dead. In the lobby the seat stays for a moment; during a day it stays much longer. */
  lost(i: number): void {
    const s = this.seats[i];
    if (!s) return;
    s.here = false;
    s.seen = Date.now();
    this.pickHost();
  }

  /** Gone on purpose, or for too long. */
  leave(i: number): void {
    const s = this.seats[i];
    if (!s || s.gone) return;
    s.here = false;
    s.gone = true;
    if (this.game) {
      if (this.seats.some((o) => !o.gone)) {
        this.game.leave(i);
        this.log.push({ left: i });
      }
    } else {
      this.seats.splice(i, 1);
      if (this.host > i) this.host--;
      else if (this.host === i) this.host = 0;
    }
    this.pickHost();
  }

  private pickHost(): void {
    if (this.seats[this.host]?.here) return;
    const i = this.seats.findIndex((s) => s.here);
    if (i >= 0) this.host = i;
  }

  /** Empty the seats of people who did not come back. Says whether anything changed. */
  tidy(now: number, wait: number): boolean {
    let changed = false;
    for (let i = this.seats.length - 1; i >= 0; i--) {
      const s = this.seats[i];
      if (!s.here && !s.gone && now - s.seen > wait) {
        this.leave(i);
        changed = true;
      }
    }
    return changed;
  }

  // ---------------------------------------------------------------- before the day

  /** Null when it is fine, otherwise why not. */
  set(i: number, raw: unknown): string | null {
    if (i !== this.host) return 'The host decides that.';
    if (this.playing) return 'Not during the day.';
    if (!raw || typeof raw !== 'object') return 'That did not make sense.';
    const o = raw as Record<string, unknown>;
    const s = { ...this.settings };
    if (o.level !== undefined) {
      const n = Number(o.level);
      if (!Number.isInteger(n) || !LEVELS[n] || n > this.reach) return 'Nobody in your team has been to that floor yet.';
      s.level = n;
    }
    if (o.mode !== undefined) {
      if (!MODES.includes(o.mode as Mode)) return 'That did not make sense.';
      s.mode = o.mode as Mode;
    }
    if (typeof o.shared === 'boolean') s.shared = o.shared;
    if (typeof o.own === 'boolean') s.own = o.own;
    if (typeof o.easy === 'boolean') s.easy = o.easy;
    this.settings = s;
    this.touched = Date.now();
    return null;
  }

  start(i: number, seed = randomBytes(4).readUInt32LE() | 0): string | null {
    if (i !== this.host) return 'The host starts the day.';
    if (this.playing) return 'You are already at work.';
    this.seats = this.seats.filter((s) => s.here || Date.now() - s.seen < 20_000);
    this.host = Math.max(0, this.seats.findIndex((s) => s.here));
    const { level, mode, shared, own, easy } = this.settings;
    this.game = new Game(LEVELS[level], { seed, mode, players: this.seats.length, shared, own, easy });
    this.speed = 1;
    this.paused = false;
    this.acc = 0;
    this.log = [];
    this.touched = Date.now();
    return null;
  }

  lobby(i: number): string | null {
    if (i !== this.host && !this.game?.over) return 'The host decides that.';
    const day = this.game?.s;
    if (day?.phase === 'won' && day.mode === 'career') {
      // On to the next floor, all together.
      const next = Math.min(LEVEL_COUNT, day.level + 1);
      this.reach = Math.max(this.reach, next);
      this.settings = { ...this.settings, level: next };
    }
    this.game = null;
    this.log = [];
    this.seats = this.seats.filter((s) => !s.gone);
    this.host = Math.max(0, this.seats.findIndex((s) => s.here));
    this.touched = Date.now();
    return null;
  }

  setSpeed(i: number, n: unknown): string | null {
    if (i !== this.host) return 'The host sets the speed.';
    if (n !== 1 && n !== 2 && n !== 3) return 'That did not make sense.';
    this.speed = n;
    return null;
  }

  pause(i: number, on: unknown): string | null {
    if (i !== this.host) return 'Only the host can pause.';
    this.paused = on === true;
    return null;
  }

  // ---------------------------------------------------------------- the day

  command(i: number, c: Command): string | null {
    const g = this.game;
    if (!g) return 'The day has not started.';
    if (this.paused && c.c === 'next') this.paused = false;
    const r = apply(g, i, c);
    g.events.length = 0;
    this.touched = Date.now();
    if (!r.ok) return r.why ?? 'That is not possible now.';
    this.log.push([i, c]);
    return null;
  }

  /** Let real time pass. */
  tick(seconds: number): void {
    const g = this.game;
    if (!g || this.paused || g.s.phase !== 'running') return;
    this.acc = Math.min(this.acc + seconds * this.speed, 1);
    while (this.acc >= DT && g.s.phase === 'running') {
      this.acc -= DT;
      g.step();
      g.events.length = 0;
      const last = this.log.length - 1;
      if (typeof this.log[last] === 'number') (this.log[last] as number)++;
      else this.log.push(1);
      if (g.s.tick % HASH_EVERY === 0) this.log.push({ hash: fingerprint(g.s) });
    }
  }

  /** What happened since last time. */
  take(): Op[] {
    const q = this.log;
    this.log = [];
    return q;
  }
}
