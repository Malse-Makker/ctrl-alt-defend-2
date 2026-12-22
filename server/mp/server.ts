// Teams over WebSockets on /mp. Everything that comes in is checked: size, rate, shape, and then the rules
// of the game itself.
import { createServer, type IncomingMessage, type Server } from 'node:http';
import { WebSocketServer, type WebSocket } from 'ws';
import { parseCommand } from '../../src/sim/commands';
import { CALLS, FLUSH, cleanCode, type ToClient } from '../../src/net/protocol';
import { Room, randomCode } from './rooms';

export interface Options {
  port: number;
  /** Extra origins that may connect. A page on the same host as the server always may. */
  origins?: string[];
  version: string;
  maxRooms?: number;
  /** Connections from one address. */
  perAddress?: number;
  /** Ms before somebody whose line went dead loses their seat: in the lobby, and during a day. */
  waitLobby?: number;
  waitDay?: number;
}

interface Conn {
  ws: WebSocket;
  room: Room | null;
  token: string;
  /** Messages it may still send: 25 a second, 50 at once. */
  credit: number;
  at: number;
  alive: boolean;
  address: string;
}

const host = (s: string): string => s.replace(/:\d+$/, '').toLowerCase();

export function startServer(o: Options): { server: Server; rooms: Map<string, Room>; close(): Promise<void> } {
  const rooms = new Map<string, Room>();
  const conns = new Set<Conn>();
  const maxRooms = o.maxRooms ?? 60;
  const perAddress = o.perAddress ?? 40;

  const server = createServer((req, res) => {
    if (req.url === '/mp/health') {
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: true, version: o.version, teams: rooms.size, players: conns.size }));
      return;
    }
    res.writeHead(404).end();
  });
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });

  /** Other websites cannot use a visitor's browser to get in. */
  const allowed = (req: IncomingMessage): boolean => {
    const origin = req.headers.origin;
    if (!origin) return false;
    if (o.origins?.includes(origin)) return true;
    try {
      return new URL(origin).hostname.toLowerCase() === host(req.headers.host ?? '');
    } catch {
      return false;
    }
  };
  const addressOf = (req: IncomingMessage): string => String(req.headers['x-real-ip'] ?? req.socket.remoteAddress ?? '');

  server.on('upgrade', (req, socket, head) => {
    const address = addressOf(req);
    const many = [...conns].filter((c) => c.address === address).length >= perAddress;
    if (req.url !== '/mp' || !allowed(req) || many) {
      socket.end(`HTTP/1.1 ${many ? '429 Too Many Requests' : '403 Forbidden'}\r\nConnection: close\r\n\r\n`);
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  });

  const send = (c: Conn, m: ToClient): void => {
    if (c.ws.readyState === c.ws.OPEN) c.ws.send(JSON.stringify(m));
  };
  /** Seats move up when somebody leaves the lobby, so the number is looked up every time. */
  const seatOf = (c: Conn): number => c.room?.seats.findIndex((s) => s.token === c.token) ?? -1;
  const inRoom = (r: Room): Conn[] => [...conns].filter((c) => c.room === r);
  const tell = (r: Room): void => {
    const team = r.info();
    for (const c of inRoom(r)) send(c, { t: 'team', you: seatOf(c), team });
  };
  const flush = (r: Room): void => {
    const q = r.take();
    if (!q.length) return;
    const m = JSON.stringify({ t: 'log', q } satisfies ToClient);
    for (const c of inRoom(r)) if (c.ws.readyState === c.ws.OPEN) c.ws.send(m);
  };
  const begin = (c: Conn): void => {
    if (c.room?.game) send(c, { t: 'begin', state: c.room.game.s });
  };
  const seat = (c: Conn, r: Room, token: string): void => {
    c.room = r;
    c.token = token;
    send(c, { t: 'in', you: seatOf(c), token, team: r.info() });
    if (r.game) {
      flush(r);
      begin(c);
    }
    tell(r);
  };
  const unseat = (c: Conn, onPurpose: boolean): void => {
    const r = c.room;
    if (!r) return;
    const i = seatOf(c);
    c.room = null;
    if (i < 0) return;
    if (onPurpose) r.leave(i);
    else r.lost(i);
    tell(r);
  };

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const c: Conn = { ws, room: null, token: '', credit: 50, at: Date.now(), alive: true, address: addressOf(req) };
    conns.add(c);
    ws.on('pong', () => (c.alive = true));
    ws.on('error', () => ws.close());
    ws.on('close', () => {
      unseat(c, false);
      conns.delete(c);
    });
    ws.on('message', (data, binary) => {
      const now = Date.now();
      c.credit = Math.min(50, c.credit + ((now - c.at) / 1000) * 25);
      c.at = now;
      if (c.credit < 1 || binary) return;
      c.credit--;
      let m: Record<string, unknown>;
      try {
        m = JSON.parse(String(data));
      } catch {
        return;
      }
      if (!m || typeof m !== 'object') return;
      handle(c, m);
    });
  });

  function handle(c: Conn, m: Record<string, unknown>): void {
    const bad = (why: string, gone = false): void => send(c, { t: 'bad', why, gone });
    if (m.t === 'ping') return send(c, { t: 'pong' });
    if (m.t === 'create' || m.t === 'join' || m.t === 'back') {
      if (c.room) return;
      if (m.v !== o.version) return bad('There is a newer version of the game. Reload the page.');
      if (m.t === 'create') {
        if (rooms.size >= maxRooms) return bad('Every meeting room is taken. Try again in a few minutes.');
        let code = randomCode();
        while (rooms.has(code)) code = randomCode();
        const r = new Room(code, Math.max(1, Math.min(99, Math.floor(Number(m.reach)) || 1)));
        const s = r.join(m.name);
        if (typeof s === 'string') return bad(s);
        rooms.set(code, r);
        return seat(c, r, s.token);
      }
      const r = rooms.get(cleanCode(String(m.code ?? '')));
      if (!r) return bad(m.t === 'join' ? 'No team with that code. Check it with whoever sent it.' : 'That team has gone home.', true);
      if (m.t === 'join') {
        const s = r.join(m.name);
        return typeof s === 'string' ? bad(s) : seat(c, r, s.token);
      }
      const s = r.back(m.token);
      if (!s) return bad('That team went on without you.', true);
      // The same seat in an old tab lets go.
      for (const old of conns) if (old !== c && old.room === r && old.token === s.token) old.room = null;
      return seat(c, r, s.token);
    }
    const r = c.room;
    const me = seatOf(c);
    if (!r || me < 0) return bad('You are not in a team.', true);
    let why: string | null = null;
    switch (m.t) {
      case 'cmd': {
        const cmd = parseCommand(m.c);
        const was = r.paused;
        why = cmd ? r.command(me, cmd) : 'That did not make sense.';
        if (why) send(c, { t: 'no', why });
        else flush(r);
        if (was !== r.paused) tell(r);
        return;
      }
      case 'mark': {
        const [x, y] = [Number(m.x), Number(m.y)];
        if (r.game && x >= 0 && y >= 0 && x < 99 && y < 99) for (const p of inRoom(r)) send(p, { t: 'mark', by: me, x, y });
        return;
      }
      case 'call':
        if (Number.isInteger(m.n) && CALLS[m.n as number]) for (const p of inRoom(r)) send(p, { t: 'call', by: me, n: m.n as number });
        return;
      case 'sync':
        flush(r);
        return begin(c);
      case 'leave':
        return unseat(c, true);
      case 'set':
        why = r.set(me, m.s);
        break;
      case 'go':
        why = r.start(me);
        if (!why) {
          tell(r);
          for (const p of inRoom(r)) begin(p);
          return;
        }
        break;
      case 'lobby':
        why = r.lobby(me);
        break;
      case 'speed':
        why = r.setSpeed(me, m.n);
        break;
      case 'pause':
        why = r.pause(me, m.on);
        break;
      default:
        return;
    }
    if (why) send(c, { t: 'no', why });
    else tell(r);
  }

  let last = performance.now();
  let since = 0;
  const loop = setInterval(() => {
    const now = performance.now();
    const dt = (now - last) / 1000;
    last = now;
    since += dt;
    const out = since >= FLUSH;
    if (out) since = 0;
    for (const r of rooms.values()) {
      try {
        r.tick(dt);
        if (out) flush(r);
      } catch (e) {
        // One broken day must not take the other teams with it.
        console.error(`team ${r.code}:`, e);
        for (const c of inRoom(r)) {
          send(c, { t: 'bad', why: 'Something broke on our side. This day is over.', gone: true });
          c.room = null;
        }
        rooms.delete(r.code);
      }
    }
  }, 1000 / 60);

  const care = setInterval(() => {
    const now = Date.now();
    for (const c of conns) {
      if (!c.alive) c.ws.terminate();
      c.alive = false;
      c.ws.ping();
    }
    for (const r of rooms.values()) {
      if (r.tidy(now, r.playing ? (o.waitDay ?? 150_000) : (o.waitLobby ?? 45_000))) tell(r);
      const empty = !r.seats.some((s) => !s.gone);
      if (empty || now - r.touched > 40 * 60_000) {
        for (const c of inRoom(r)) {
          send(c, { t: 'bad', why: 'Nobody did anything for a while, so the team went home.', gone: true });
          c.room = null;
        }
        rooms.delete(r.code);
      }
    }
  }, 15_000);

  server.listen(o.port);
  return {
    server,
    rooms,
    close: () =>
      new Promise((done) => {
        clearInterval(loop);
        clearInterval(care);
        for (const c of conns) c.ws.terminate();
        wss.close();
        server.close(() => done());
      }),
  };
}
