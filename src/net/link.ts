// The line to the team server: opens it, keeps it open, and gets your seat back when it drops.
import type { TeamInfo, ToClient, ToServer } from './protocol';

export interface LinkHooks {
  /** You have a seat, or something about the team changed. */
  team(info: TeamInfo, you: number): void;
  message(m: ToClient): void;
  /** Trying to get back (true), or back again (false). */
  waiting(on: boolean): void;
  /** It is over: refused, or the team is gone. */
  end(why: string): void;
}

const SEAT = 'cad2.seat';
const DEAD_AFTER = 9000;

export interface SeatNote {
  code: string;
  token: string;
  at: number;
}

/** The seat this tab had, if it is not too old. */
export function lastSeat(): SeatNote | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SEAT) ?? 'null') as SeatNote | null;
    return s && Date.now() - s.at < 10 * 60_000 ? s : null;
  } catch {
    return null;
  }
}

export class Link {
  private ws: WebSocket | null = null;
  private seat: { code: string; token: string } | null = null;
  private tries = 0;
  private timer = 0;
  private heard = 0;
  private readonly watch: number;
  private done = false;

  constructor(
    private readonly hello: ToServer,
    private readonly hooks: LinkHooks,
  ) {
    this.watch = window.setInterval(() => this.check(), 2500);
    this.open();
  }

  private open(): void {
    if (this.done) return;
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/mp`);
    this.ws = ws;
    this.heard = performance.now();
    ws.onopen = () => {
      ws.send(JSON.stringify(this.seat ? ({ t: 'back', ...this.seat, v: __VERSION__ } satisfies ToServer) : this.hello));
    };
    ws.onmessage = (e) => {
      if (ws !== this.ws) return;
      this.heard = performance.now();
      let m: ToClient;
      try {
        m = JSON.parse(String(e.data)) as ToClient;
      } catch {
        return;
      }
      if (m.t === 'in') {
        this.tries = 0;
        this.seat = { code: m.team.code, token: m.token };
        this.note();
        this.hooks.waiting(false);
        this.hooks.team(m.team, m.you);
      } else if (m.t === 'team') this.hooks.team(m.team, m.you);
      else if (m.t === 'bad') this.end(m.why);
      else if (m.t !== 'pong') this.hooks.message(m);
    };
    ws.onclose = () => {
      if (ws !== this.ws || this.done) return;
      this.ws = null;
      if (++this.tries > (this.seat ? 14 : 2)) return this.end(this.seat ? 'The connection to your team did not come back.' : 'Cannot reach the team server right now. Playing on your own still works.');
      if (this.seat) this.hooks.waiting(true);
      this.timer = window.setTimeout(() => this.open(), Math.min(5000, 400 * this.tries));
    };
  }

  private note(): void {
    try {
      if (this.seat) sessionStorage.setItem(SEAT, JSON.stringify({ ...this.seat, at: Date.now() }));
      else sessionStorage.removeItem(SEAT);
    } catch {
      // No storage: then a refresh loses your seat, and that is all.
    }
  }

  /** A line can be dead without anybody saying so. */
  private check(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    if (performance.now() - this.heard > DEAD_AFTER) this.ws.close();
    else this.send({ t: 'ping' });
    this.note();
  }

  send(m: ToServer): boolean {
    if (this.ws?.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify(m));
    return true;
  }

  get open_(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  private end(why: string): void {
    if (this.done) return;
    this.close();
    this.hooks.end(why);
  }

  /** Leave for good. */
  close(): void {
    if (this.done) return;
    this.done = true;
    this.send({ t: 'leave' });
    clearInterval(this.watch);
    clearTimeout(this.timer);
    this.seat = null;
    this.note();
    this.ws?.close();
    this.ws = null;
  }
}
