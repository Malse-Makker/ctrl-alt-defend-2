import { describe, expect, it } from 'vitest';
import { Room, cleanName, fingerprint, randomCode } from '../server/mp/rooms';
import { TeamDriver, type Out } from '../src/net/team-driver';
import { CODE } from '../src/net/protocol';
import { LEVELS } from '../src/sim/data/levels';
import { Game } from '../src/sim/game';
import type { State } from '../src/sim/state';
import { BOTS } from '../src/sim/bots';

const line = (sync: () => void): Out => ({ cmd: () => true, sync, speed: () => {}, pause: () => {}, mark: () => {}, call: () => {} });
const copy = (s: State): State => JSON.parse(JSON.stringify(s)) as State;
const team = (n: number, reach = 3): Room => {
  const r = new Room('TESTS', reach);
  for (let i = 0; i < n; i++) r.join(`P${i}`);
  return r;
};

describe('a team', () => {
  it('gets a code anybody can read out loud', () => {
    for (let i = 0; i < 50; i++) expect(randomCode()).toMatch(CODE);
  });

  it('keeps names short, clean and different', () => {
    expect(cleanName('  <b>Ana</b>  ')).toBe('bAnab');
    expect(cleanName('')).toBe('Colleague');
    expect(cleanName(42)).toBe('Colleague');
    expect(cleanName('Zoë van der Very Long Name')).toBe('Zoë van der Very');
    const r = team(0);
    r.join('Bo');
    r.join('Bo');
    expect(r.seats.map((s) => s.name)).toEqual(['Bo', 'Bo 2']);
  });

  it('takes eight people and nobody halfway a day', () => {
    const r = team(8);
    expect(typeof r.join('Nine')).toBe('string');
    const q = team(2);
    expect(q.start(0)).toBeNull();
    expect(typeof q.join('Late')).toBe('string');
  });

  it('lets only the host decide, and only floors the host has seen', () => {
    const r = team(2, 2);
    expect(r.set(1, { level: 1 })).not.toBeNull();
    expect(r.set(0, { level: 3 })).not.toBeNull();
    expect(r.set(0, { level: 1, shared: true, own: false })).toBeNull();
    expect(r.settings).toMatchObject({ level: 1, shared: true, own: false });
    expect(r.start(1)).not.toBeNull();
    expect(r.set(0, { mode: 'nonsense' })).not.toBeNull();
  });

  it('goes on to the next floor after a day you won', () => {
    const r = team(2, 6);
    expect(r.start(0, 1)).toBeNull();
    r.game!.s.phase = 'won';
    expect(r.lobby(1)).toBeNull();
    expect(r.info()).toMatchObject({ reach: 7, settings: { level: 7 } });
    expect(r.set(0, { level: 6 })).toBeNull();
    expect(r.set(0, { level: 7 })).toBeNull();
    expect(r.set(0, { level: 8 })).not.toBeNull();
  });

  it('stays where it was after a day you lost, called off, or played for the record', () => {
    for (const [phase, mode] of [['lost', 'career'], ['running', 'career'], ['won', 'bossrush']] as const) {
      const r = team(2, 6);
      r.set(0, { mode });
      r.start(0, 1);
      r.game!.s.phase = phase;
      expect(r.lobby(0)).toBeNull();
      expect(r.info()).toMatchObject({ reach: 6, settings: { level: 6 } });
    }
  });

  it('has no floor above the last one', () => {
    const top = Object.keys(LEVELS).length;
    const r = team(1, 99);
    r.start(0, 1);
    r.game!.s.phase = 'won';
    r.lobby(0);
    expect(r.info()).toMatchObject({ reach: top, settings: { level: top } });
  });

  it('goes as high as anybody in it has been, whoever is host', () => {
    const r = team(1, 2);
    r.join('Far', 9);
    expect(r.info()).toMatchObject({ reach: 9, settings: { level: 2 } });
    expect(r.set(0, { level: 9 })).toBeNull();
    r.leave(0);
    expect(r.set(0, { level: 8 })).toBeNull();
    for (const odd of ['x', -4, NaN, undefined, 1e9]) r.join('Odd', odd);
    expect(r.reach).toBe(Object.keys(LEVELS).length);
  });

  it('hands the lead to somebody who is there', () => {
    const r = team(3);
    r.lost(0);
    expect(r.host).toBe(1);
    r.back(r.seats[0].token);
    expect(r.host).toBe(1);
    r.leave(0);
    expect(r.seats.length).toBe(2);
    expect(r.host).toBe(0);
  });

  it('divides what a leaver had, and leaves the towers to everyone', () => {
    const r = team(3);
    r.start(0, 7);
    const g = r.game!;
    const spot = { tx: -1, ty: -1 };
    for (let ty = 0; ty < g.board.h && spot.tx < 0; ty++) for (let tx = 0; tx < g.board.w; tx++) if (g.canPlace('stapler', tx, ty, 1).ok) Object.assign(spot, { tx, ty });
    expect(r.command(1, { c: 'place', k: 'stapler', ...spot })).toBeNull();
    const id = g.s.towers[0].id;
    expect(r.command(0, { c: 'sell', id })).toBe('That is not your tower.');
    const before = g.s.wallets.reduce((a, b) => a + b, 0);
    r.leave(1);
    expect(g.s.wallets.reduce((a, b) => a + b, 0)).toBeCloseTo(before);
    expect(g.s.wallets[1]).toBe(0);
    g.earn(10);
    expect(g.s.wallets[1]).toBe(0);
    expect(r.command(0, { c: 'sell', id })).toBeNull();
    expect(g.s.wallets[1]).toBe(0);
  });
});

/** Two bots on one team, on the server's copy, and a browser that only gets the log. */
function day(level: number, seconds: number, o: { shared?: boolean; late?: number; leave?: number } = {}): { r: Room; d: TeamDriver; syncs: number } {
  const r = team(2, 15);
  r.set(0, { level, shared: o.shared ?? false });
  expect(r.start(0, 99)).toBeNull();
  let syncs = 0;
  const d: TeamDriver = new TeamDriver(Game.from(LEVELS[level], copy(r.game!.s)), 1, r.info(), line(() => syncs++));
  const bot = BOTS.greedy();
  // The bot thinks on a copy, and what it does goes through the front door like everybody's.
  bot.act(new Game(LEVELS[level], {}, copy(r.game!.s)), true);
  const pipe: ReturnType<Room['take']>[] = [];
  const late = o.late ?? 2;
  const order = (): void => {
    const think = new Game(LEVELS[level], {}, copy(r.game!.s));
    const had = new Map(think.s.towers.map((t) => [t.id, t.lv]));
    bot.act(think, false);
    for (const t of think.s.towers) {
      const old = had.get(t.id);
      if (!old) r.command(0, { c: 'place', k: t.k, tx: t.tx, ty: t.ty });
      else for (let k = old; k < t.lv; k++) r.command(0, { c: 'upgrade', id: t.id, line: t.line });
    }
  };
  order();
  r.command(1, { c: 'next' });
  for (let i = 0; i < seconds * 10 && !r.game!.over; i++) {
    for (let k = 0; k < 6; k++) r.tick(1 / 60);
    if (i % 10 === 0) order();
    if (i % 170 === 0) r.command(1, { c: 'next' });
    if (o.leave && i === o.leave * 10) r.leave(1);
    pipe.push(r.take());
    if (pipe.length > late) d.feed(pipe.shift()!);
    for (let k = 0; k < 6; k++) d.advance(1 / 60, () => {}, () => {});
  }
  for (const q of pipe) d.feed(q);
  for (let i = 0; i < 600; i++) d.advance(1 / 60, () => {}, () => {});
  return { r, d, syncs };
}

describe('the copy in the browser', () => {
  it.each([1, 3, 8, 11])('is the same day as on the server (floor %i)', (level) => {
    const { r, d, syncs } = day(level, 45);
    expect(syncs).toBe(0);
    expect(d.game.s.tick).toBe(r.game!.s.tick);
    expect(fingerprint(d.game.s)).toBe(fingerprint(r.game!.s));
    expect(r.game!.s.towers.length).toBeGreaterThan(0);
    expect(r.game!.s.tick).toBeGreaterThan(900);
  }, 30_000);

  it('survives late mail, a shared wallet and somebody walking out', () => {
    const { r, d, syncs } = day(2, 40, { shared: true, late: 9, leave: 20 });
    expect(syncs).toBe(0);
    expect(fingerprint(d.game.s)).toBe(fingerprint(r.game!.s));
  });

  it('asks for a fresh copy when it went wrong, and is right again after', () => {
    const r = team(2);
    r.start(0, 5);
    let syncs = 0;
    const d: TeamDriver = new TeamDriver(Game.from(LEVELS[3], copy(r.game!.s)), 1, r.info(), line(() => { syncs++; r.take(); d.load(copy(r.game!.s)); }));
    r.command(0, { c: 'next' });
    d.game.s.wallets[0] += 1;
    for (let i = 0; i < 80; i++) {
      for (let k = 0; k < 6; k++) r.tick(1 / 60);
      d.feed(r.take());
      for (let k = 0; k < 6; k++) d.advance(1 / 60, () => {}, () => {});
    }
    expect(syncs).toBe(1);
    d.feed(r.take());
    for (let i = 0; i < 300; i++) d.advance(1 / 60, () => {}, () => {});
    expect(fingerprint(d.game.s)).toBe(fingerprint(r.game!.s));
  });

  it('catches up after a long sleep without playing it all', () => {
    const r = team(2);
    r.start(0, 5);
    const d = new TeamDriver(Game.from(LEVELS[3], copy(r.game!.s)), 1, r.info(), line(() => {}));
    let jumps = 0;
    d.crew.jumped = () => jumps++;
    r.command(0, { c: 'next' });
    for (let i = 0; i < 60 * 30; i++) r.tick(1 / 60);
    d.feed(r.take());
    d.advance(1 / 60, () => {}, () => {});
    expect(jumps).toBe(1);
    expect(r.game!.s.tick - d.game.s.tick).toBeLessThan(20);
  });
});
