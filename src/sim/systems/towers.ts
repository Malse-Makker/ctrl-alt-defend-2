// Towers: finding somebody, sending them away, and everything that lies on or flies over the floor.
import { DIRS, inLane } from '../board';
import { COLLEAGUES, killPay } from '../data/colleagues';
import type { TargetMode, TowerRole } from '../data/towers';
import { DT, damping } from '../economy';
import type { Game } from '../game';
import { hyp } from '../math';
import { trackAt } from '../path';
import type { Ev, Foe, Tower } from '../state';
import type { Stats } from '../stats';
import { bossPhase, collapse } from './bosses';
import { pushBack, slow, spawnFoe, stun } from './foes';

/** Tiles a second for something that flies, and how close behind somebody you have to walk to get it too. */
export const FLY = 16;
export const BEHIND_R = 0.9;
export const PUDDLE_R = 0.42;
const PUDDLES_MAX = 24;
export const LOB_TIME = 0.7;
const LOB_NEXT = 0.12;
/** Nobody accepts another date more often than this. */
export const DATES_MAX = 2;
/** How far into the floor somebody has to be before it is worth sending them back. */
const BACK_MIN = 3;
/** Water a boss drinks in a second. Anybody else: one for every point of Focus they would cost you. */
const BOSS_THIRST = 9;
/** A tower that has had nobody to aim at for this long tells you why. */
const IDLE_AFTER = 2;

// ------------------------------------------------------------------ damage

interface Hit {
  by?: Tower;
  /** What a box does about it: nothing, or it gets smashed. By default it stops everything. */
  box?: 'past' | 'breaks';
}

interface Dealt {
  dealt: number;
  blocked: boolean;
  /** The share of it nobody needed any more. */
  left: number;
}

/** The one place where anybody loses HP, so no shield or cover can be skipped by accident. */
export function damage(g: Game, f: Foe, amount: number, o: Hit): Dealt {
  if (f.gone) return { dealt: 0, blocked: false, left: 0 };
  const def = COLLEAGUES[f.k];
  if (g.cover && !def.boss) amount *= g.cover.taken;
  if (f.vulT > 0) amount *= 1 + f.vul;
  if (def.takes && o.by) amount *= def.takes[g.sort(o.by) ?? 'physical'] ?? 1;
  if (f.stunT > 0 && f.stunTakes > 1) amount *= f.stunTakes;
  if (f.wait) {
    const cooler = g.tower(f.wait);
    if (cooler) amount *= g.stats(cooler).held;
  }
  const all = amount;
  let dealt = 0;
  if (f.shield > 0 && !(def.box && o.box === 'past')) {
    if (def.box && !o.box) return { dealt: 0, blocked: true, left: 0 };
    dealt = Math.min(f.shield, amount);
    f.shield -= dealt;
    amount -= dealt;
  }
  if (amount > 0) {
    dealt += Math.min(f.hp, amount);
    f.hp -= amount;
  }
  if (o.by) o.by.dmg += dealt;
  if (def.wakes && !f.awake && f.hp > 0) {
    f.awake = true;
    g.emit({ t: 'woke', id: f.id });
  }
  if (def.boss) bossPhase(g, f);
  if (f.hp <= 1e-9) {
    f.hp = 0;
    f.gone = true;
    if (def.boss?.cover) collapse(g, f);
  }
  return { dealt, blocked: false, left: all > 0 ? (all - dealt) / all : 0 };
}

/** Somebody has been dealt with: Coffee, and whoever comes out of them. */
export function killed(g: Game, f: Foe, after: number, by?: Tower): void {
  const def = COLLEAGUES[f.k];
  const tot = g.s.totals;
  const pay = g.earn(killPay(def) * damping(g.s.wave) * (g.s.mode === 'career' ? (g.level.pay ?? 1) : 1) * (g.twist?.pay ?? 1));
  tot.fromKills += pay;
  if (by) by.kills++;
  tot.kills[f.k] = (tot.kills[f.k] ?? 0) + 1;
  g.emit({ t: 'kill', id: f.id, k: f.k, x: f.x, y: f.y, pay, after });
  g.leaveCup(f, after);
  if (def.split) {
    const heavier = f.max / def.hp;
    for (let i = 0; i < def.split.n; i++) spawnFoe(g, def.split.into, f.track, f.d - 0.15 - 0.3 * i, true, heavier);
    g.emit({ t: 'split', id: f.id, into: def.split.into, n: def.split.n });
  }
}

const boxed = (s: Stats): Hit['box'] => (s.breaks ? 'breaks' : s.past ? 'past' : undefined);
/** With a box in your hands you do not take a cup or a call. */
const handsFull = (f: Foe): boolean => f.shield > 0 && !!COLLEAGUES[f.k].box;

function tag(f: Foe, mark: NonNullable<Stats['mark']>): void {
  if (f.vulT <= 0 || mark.more >= f.vul) f.vul = mark.more;
  f.vulT = Math.max(f.vulT, mark.time);
}

/** Everything that stays with somebody after a hit. */
function stick(g: Game, s: Stats, f: Foe): void {
  if (s.hold > 0) stun(f, s.hold, s.held);
  if (s.slow) slow(f, s.slow.mult, s.slow.time);
  if (s.mark) tag(f, s.mark);
  if (s.push > 0) pushBack(g, f, s.push);
}

type How = Extract<Ev, { t: 'shot' }>['how'];

/** One hit from a tower on one colleague. */
function strike(g: Game, t: Tower, s: Stats, f: Foe, amount: number, from: { x: number; y: number }, fly: number, how: How): Dealt {
  const { x, y } = f;
  const r = damage(g, f, amount * (COLLEAGUES[f.k].boss ? s.boss : 1), { by: t, box: boxed(s) });
  if (s.exposes && !f.gone) f.exposed = true;
  if (!f.gone && !r.blocked) stick(g, s, f);
  g.emit({ t: 'shot', by: t.id, foe: f.id, fx: from.x, fy: from.y, x, y, fly, dmg: r.dealt, blocked: r.blocked, dead: f.gone, how });
  if (f.gone) killed(g, f, fly, t);
  return r;
}

// ------------------------------------------------------------------ aiming

function visible(g: Game, f: Foe, sees: boolean): boolean {
  return g.onFloor(f) && (!COLLEAGUES[f.k].hidden || f.shown || sees);
}

function wish(g: Game, mode: TargetMode, f: Foe, d: number): number {
  switch (mode) {
    case 'first':
      return f.d - g.board.tracks[f.track].len;
    case 'last':
      return g.board.tracks[f.track].len - f.d;
    case 'closest':
      return -d;
    case 'farthest':
      return d;
    case 'strongest':
      return f.hp + f.shield;
    case 'weakest':
      return -(f.hp + f.shield);
  }
}

/** How much better somebody has to be before a light turns away from whoever is in it: tiles, or a share of their HP. */
const LEAD = 0.4;
const LEAD_HP = 0.2;
const lead = (mode: TargetMode, f: Foe): number => (mode === 'strongest' || mode === 'weakest' ? (f.hp + f.shield) * LEAD_HP : LEAD);

/** Who this tower would hit now, best first. Whoever is in `held` keeps their place until somebody is clearly better. */
export function targets(g: Game, t: Tower, s: Stats, n: number, held?: readonly number[]): Foe[] {
  const out: { f: Foe; w: number }[] = [];
  for (const f of g.s.foes) {
    if (f.gone || !visible(g, f, s.sees)) continue;
    const d = hyp(f.x - t.x, f.y - t.y);
    if (!s.global && (d > s.range || !g.board.sameRoom(t.x, t.y, f.x, f.y))) continue;
    if (!s.calls && !g.canSee(t, f)) continue;
    const def = COLLEAGUES[f.k];
    let w = wish(g, t.mode, f, d);
    if (held?.includes(f.id)) w += lead(t.mode, f);
    // All the attention goes to whoever asks for it; a box that will not break comes last, and so does
    // somebody who already has a note.
    if (def.taunt && d <= def.taunt && g.noticed(f, t)) w += 1e6;
    if (def.box && f.shield > 0 && !s.breaks && !s.past) w -= 1e5;
    if (s.mark && f.vulT > 0.4 && f.vul >= s.mark.more) w -= 1e4;
    out.push({ f, w });
  }
  // Everyone means everyone: then the order does not matter.
  if (n === Infinity) return out.map((o) => o.f);
  out.sort((a, b) => b.w - a.w || a.f.id - b.f.id);
  return out.slice(0, n).map((o) => o.f);
}

/** For things that hit whatever is there, seen or not. */
const blind = (s: Stats): Stats => ({ ...s, sees: true, calls: true });

function around(g: Game, t: Tower, r: number): Foe[] {
  return g.s.foes.filter((f) => !f.gone && g.onFloor(f) && near(f, t, r) && g.board.sameRoom(t.x, t.y, f.x, f.y));
}

function noteIdle(g: Game, t: Tower, s: Stats): void {
  let why: Tower['idle'] = null;
  for (const f of g.s.foes) {
    if (f.gone || !g.onFloor(f) || (!s.global && hyp(f.x - t.x, f.y - t.y) > s.range)) continue;
    if (!visible(g, f, s.sees)) why = 'hidden';
    else why ??= 'sight';
  }
  if (!why) return busy(t);
  t.idleT += DT;
  if (t.idleT >= IDLE_AFTER) t.idle = why;
}

function busy(t: Tower): void {
  t.idle = null;
  t.idleT = 0;
}

function reload(t: Tower, s: Stats): void {
  const every = s.interval * t.rate;
  t.cd += every;
  if (t.cd < 0) t.cd = every;
  t.shots++;
}

const near = (f: { x: number; y: number }, p: { x: number; y: number }, r: number): boolean => hyp(f.x - p.x, f.y - p.y) <= r;

// ------------------------------------------------------------------ the towers

const WORK: Partial<Record<TowerRole, (g: Game, t: Tower, s: Stats) => void>> = {
  shoot,
  pulse,
  slam,
  trap: mopUp,
  mortar: lob,
  shred,
  fan,
  beam,
  recall,
  lure,
  chair,
};

export function stepTowers(g: Game): void {
  for (const f of g.s.foes) {
    f.shown = f.exposed || f.shownUntil >= g.s.tick;
    f.wait = 0;
    f.wind = 1;
  }
  for (const t of g.s.towers) {
    if (t.quiet) continue;
    const s = g.stats(t);
    if (s.reveals) for (const f of g.s.foes) if (!f.shown && near(f, t, s.range)) f.shown = true;
  }
  for (const t of g.s.towers) {
    const s = g.stats(t);
    const role = g.role(t);
    const from = g.original(t);
    if (from) {
      t.mode = from.mode;
      t.ax = from.ax;
      t.ay = from.ay;
    }
    if (role === 'economy') brew(g, t, s);
    else if (t.quiet) {
      busy(t);
      t.who.length = t.when.length = t.warm.length = 0;
    } else WORK[role]?.(g, t, s);
  }
}

function brew(g: Game, t: Tower, s: Stats): void {
  if (s.sells && !t.quiet && !g.noCoffee) sell(g, t, s, s.sells);
  t.t2 += DT;
  if (t.t2 < s.brew) return;
  t.t2 -= s.brew;
  if (g.noCoffee) return;
  g.s.totals.fromMachines += g.earnFor(t.owner, s.coffee);
  t.brewed += s.coffee;
  g.emit({ t: 'coffee', by: t.id, n: s.coffee });
}

/** Everyone buys one thing a day, wherever they see it first. */
function sell(g: Game, t: Tower, s: Stats, deal: NonNullable<Stats['sells']>): void {
  for (const f of around(g, t, s.range)) {
    if (f.fed || handsFull(f) || f.back >= 0) continue;
    f.fed = true;
    stun(f, deal.stop);
    g.s.totals.fromMachines += g.earnFor(t.owner, deal.pay);
    t.brewed += deal.pay;
    t.shots++;
    g.emit({ t: 'sale', by: t.id, id: f.id, n: deal.pay });
  }
}

function shoot(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const list = targets(g, t, s, s.everyone ? Infinity : s.targets);
  if (!list.length) {
    t.cd = 0;
    return noteIdle(g, t, s);
  }
  busy(t);
  const each = s.everyone ? { ...s, hops: 0, pierce: 0 } : s;
  for (const f of list) if (!f.gone) send(g, t, each, f);
  reload(t, s);
}

/** One mail, staple, note or call: the target, whoever stands behind, and whoever they pass it on to. */
function send(g: Game, t: Tower, s: Stats, f: Foe): void {
  const fly = hyp(f.x - t.x, f.y - t.y) / (s.global ? FLY * 2.5 : FLY);
  const hit = new Set<number>([f.id]);
  const spot = { x: f.x, y: f.y };
  const { blocked, left } = strike(g, t, s, f, s.damage, t, fly, 'shot');
  const others = (r: number): { o: Foe; d: number }[] =>
    g.s.foes
      .filter((o) => !o.gone && !hit.has(o.id) && visible(g, o, s.sees))
      .map((o) => ({ o, d: hyp(o.x - spot.x, o.y - spot.y) }))
      .filter((e) => e.d <= r)
      .sort((a, b) => a.d - b.d || a.o.id - b.o.id);
  if (s.pierce > 0 && !blocked) {
    for (const { o } of others(BEHIND_R).slice(0, s.pierce)) {
      hit.add(o.id);
      strike(g, t, s, o, s.damage, spot, fly + 0.04, 'hop');
    }
  }
  let after = fly;
  if (s.through) {
    let [amount, last] = [s.damage * left, f];
    while (last.gone && amount >= 1) {
      const next = targets(g, t, s, 1)[0];
      if (!next) break;
      after += 0.06;
      const to = { x: next.x, y: next.y };
      amount *= strike(g, t, s, next, amount, spot, after, 'hop').left;
      [spot.x, spot.y, last] = [to.x, to.y, next];
    }
  }
  for (let i = 0; i < s.hops; i++) {
    const next = others(s.hopRange)[0];
    if (!next) break;
    hit.add(next.o.id);
    after += next.d / FLY;
    const to = { x: next.o.x, y: next.o.y };
    strike(g, t, s, next.o, s.damage, spot, after, 'hop');
    spot.x = to.x;
    spot.y = to.y;
  }
}

/** A beat: everyone close by hears it. */
function pulse(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const here = around(g, t, s.range);
  if (!here.length) {
    t.cd = 0;
    return;
  }
  g.emit({ t: 'pulse', by: t.id, r: s.range, hits: here.length });
  for (const f of here) strike(g, t, s, f, s.damage, t, 0, 'beat');
  reload(t, s);
}

// ------------------------------------------------------------------ the rubber stamp

function slam(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const list = targets(g, t, blind(s), 99);
  if (!list.length) {
    t.cd = 0;
    return;
  }
  // Every stamp looks for its own place.
  const spots: { x: number; y: number }[] = [];
  for (const f of list) {
    if (spots.length >= s.spots) break;
    if (!spots.some((p) => near(f, p, s.aoe))) spots.push({ x: f.x, y: f.y });
  }
  // Nobody left to stamp: the others come down on the same people again.
  const twice = s.spots - spots.length;
  g.emit({ t: 'slam', by: t.id, spots, r: s.aoe });
  for (const f of g.s.foes.filter((o) => !o.gone && g.onFloor(o))) {
    const i = spots.findIndex((p) => near(f, p, s.aoe));
    if (i < 0) continue;
    const times = 1 + (twice > 0 ? Math.min(twice, Math.ceil((twice - i) / spots.length)) : 0);
    let amount = s.damage * Math.max(1, times);
    if (s.finish && !COLLEAGUES[f.k].boss && f.hp <= f.max * s.finish) amount = Math.max(amount, (f.hp + f.shield) * 10);
    strike(g, t, s, f, amount, spots[i], 0, 'slam');
  }
  reload(t, s);
}

// ------------------------------------------------------------------ the shredder

/** `who` has something between the teeth. */
function shred(g: Game, t: Tower, s: Stats): void {
  const list = targets(g, t, blind(s), 99);
  if (s.drag < 1) for (const f of list) f.wind = Math.min(f.wind, COLLEAGUES[f.k].boss ? 1 - (1 - s.drag) * 0.5 : s.drag);
  const now = list.slice(0, s.targets);
  if (now.length && !t.who.length) t.shots++;
  t.who = now.map((f) => f.id);
  for (const f of now) {
    const inBox = f.shield > 0 && COLLEAGUES[f.k].box;
    const spot = { x: f.x, y: f.y };
    damage(g, f, (s.dot / t.rate) * (inBox ? s.boxes : 1) * (COLLEAGUES[f.k].boss ? s.boss : 1) * DT, { by: t, box: boxed(s) });
    if (!f.gone) continue;
    killed(g, f, 0, t);
    if (!s.burst) continue;
    g.emit({ t: 'burst', by: t.id, x: spot.x, y: spot.y, r: s.burst.r });
    for (const o of g.s.foes.filter((e) => !e.gone && g.onFloor(e) && near(e, spot, s.burst!.r))) {
      damage(g, o, s.burst.damage, { by: t, box: 'past' });
      if (o.gone) killed(g, o, 0.1, t);
    }
  }
}

// ------------------------------------------------------------------ the calendar

function recall(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const list = targets(g, t, blind(s), 99);
  const sent = list.filter((f) => f.back < 0 && f.sent < DATES_MAX && f.d > BACK_MIN).slice(0, s.targets);
  if (!sent.length && !(s.meet && list.length)) {
    t.cd = 0;
    return;
  }
  for (const f of sent) {
    const boss = COLLEAGUES[f.k].boss;
    f.sent++;
    f.back = boss ? Math.max(0, f.d - s.back) : 0;
    f.stunT = 0;
    if (s.nap) slow(f, s.nap.mult, s.nap.time);
    g.emit({ t: 'sent', by: t.id, id: f.id });
    if (s.forget && !boss) damage(g, f, f.hp * s.forget, { by: t, box: 'past' });
  }
  if (s.meet) {
    const rest = list.filter((f) => !f.gone && !sent.includes(f));
    for (const f of rest) {
      stun(f, s.meet);
      if (s.mark) tag(f, s.mark);
    }
    if (rest.length) g.emit({ t: 'meeting', by: t.id, r: s.range, hits: rest.length });
  }
  reload(t, s);
}

// ------------------------------------------------------------------ the water cooler

function lure(g: Game, t: Tower, s: Stats): void {
  if (t.cd > 0) {
    t.cd -= DT;
    if (t.cd > 0) return;
    t.cd = 0;
    t.pot = s.water;
    g.emit({ t: 'water', by: t.id, empty: false });
  }
  const here: Foe[] = [];
  for (const f of around(g, t, s.range)) {
    // They do not all stop on the same tile.
    if (f.had.includes(t.id) || f.back >= 0 || f.gateT > 0 || !near(f, t, s.range - (f.id % 4) * 0.2)) continue;
    here.push(f);
    f.wait = t.id;
    t.pot -= (COLLEAGUES[f.k].boss ? BOSS_THIRST : Math.max(1, COLLEAGUES[f.k].focus)) * DT;
  }
  if (s.dot > 0) {
    for (const f of here) {
      damage(g, f, s.dot * DT, { by: t, box: 'past' });
      if (f.gone) killed(g, f, 0, t);
    }
  }
  if (t.pot > 0) return;
  t.pot = 0;
  t.cd = s.fill * t.rate;
  t.shots++;
  for (const f of here) {
    f.had.push(t.id);
    f.wait = 0;
    if (s.slow) slow(f, s.slow.mult, s.slow.time);
  }
  g.emit({ t: 'water', by: t.id, empty: true });
}

// ------------------------------------------------------------------ the fan

/** Half the width of the wind, and the pace of people who have it from the side or from behind. */
export const WIND_R = 1;
const SIDEWIND = 0.8;
const TAILWIND = 1.12;

function fan(g: Game, t: Tower, s: Stats): void {
  const dirs = s.around ? [0, 1, 2, 3] : [g.facing(t)];
  t.t2 += DT;
  const gust = s.gust !== null && t.t2 >= s.gust.every * t.rate;
  let blown = 0;
  for (const dir of dirs) {
    const length = g.laneOf(t, s.range, dir);
    const [dx, dy] = DIRS[dir];
    for (const c of g.s.clouds) if (inLane(t.x, t.y, dir, length, c, WIND_R + c.r * 0.5)) c.life -= DT * 6;
    for (const f of g.s.foes) {
      if (f.gone || !g.onFloor(f) || !inLane(t.x, t.y, dir, length, f, WIND_R)) continue;
      const def = COLLEAGUES[f.k];
      const into = -(f.dx * dx + f.dy * dy);
      let w = into > 0.3 ? 1 - (1 - s.headwind) * into : into < -0.3 ? TAILWIND : SIDEWIND;
      // On wheels there is no holding on: they roll back.
      if (def.boss) w = 1 + (w - 1) * 0.5;
      else if (def.wheels) w = 1 + (w - 1) * 2;
      f.wind = w < 1 || f.wind < 1 ? Math.min(w, f.wind) : w;
      if (s.mark) tag(f, s.mark);
      if (gust && into > 0.3) {
        pushBack(g, f, s.gust!.tiles);
        blown++;
      }
      damage(g, f, (s.dot / t.rate) * DT, { by: t, box: boxed(s) });
      if (f.gone) killed(g, f, 0, t);
    }
  }
  if (blown) {
    t.t2 = 0;
    t.shots++;
    g.emit({ t: 'gust', by: t.id, hits: blown });
  }
}

// ------------------------------------------------------------------ the lamp

/** `who` is in the light, `when` how hot it is on them. */
/** What a light keeps of its heat when it turns from one person to another, and how fast people cool down again. */
const HEAT_KEPT = 0.5;
const COOLING = 0.5;

/** A light goes wherever the setting says. */
function beam(g: Game, t: Tower, s: Stats): void {
  const step = (s.ramp / t.rate) * DT;
  const heat = new Map<number, number>(t.warm);
  t.who.forEach((id, i) => heat.set(id, t.when[i]));
  const who = targets(g, t, s, s.targets, t.who).map((f) => f.id);
  const left = t.who.filter((id) => {
    const f = g.foe(id);
    return f && !f.gone && !who.includes(id) && near(f, t, s.range);
  });
  const taken = HEAT_KEPT * Math.max(0, ...left.map((id) => heat.get(id)!));
  const when = who.map((id) => (t.who.includes(id) ? heat.get(id)! : Math.max(heat.get(id) ?? 0, taken)));
  t.shots += who.filter((id) => !heat.has(id)).length;
  t.warm = [...heat].filter(([id, h]) => !who.includes(id) && h > step * COOLING && g.foe(id)).map(([id, h]) => [id, h - step * COOLING]);
  t.who = who;
  t.when = when;
  if (!who.length) return noteIdle(g, t, s);
  busy(t);
  who.forEach((id, i) => {
    const f = g.foe(id)!;
    when[i] = Math.min(s.heat - 1, when[i] + step);
    if (s.slow) slow(f, s.slow.mult, s.slow.time);
    damage(g, f, (s.dot / t.rate) * (1 + when[i]) * (COLLEAGUES[f.k].boss ? s.boss : 1) * DT, { by: t, box: boxed(s) });
    if (f.gone) killed(g, f, 0, t);
  });
}

// ------------------------------------------------------------------ the wet floor

interface WalkSpot {
  x: number;
  y: number;
  left: number;
  gap: number;
}

function walkSpots(g: Game, t: Tower, range: number): WalkSpot[] {
  const out: WalkSpot[] = [];
  const p = { x: 0, y: 0, dx: 0, dy: 0 };
  for (const tr of g.board.tracks) {
    for (let d = 0; d <= tr.len; d += 0.25) {
      trackAt(tr, d, p);
      const gap = hyp(p.x - t.x, p.y - t.y);
      if (gap <= range && g.onFloor(p) && g.board.sameRoom(t.x, t.y, p.x, p.y)) out.push({ x: p.x, y: p.y, left: tr.len - d, gap });
    }
  }
  return out;
}

const WET_ORDER: Partial<Record<TargetMode, (a: WalkSpot, b: WalkSpot) => number>> = {
  first: (a, b) => a.left - b.left,
  last: (a, b) => b.left - a.left,
  closest: (a, b) => a.gap - b.gap,
  farthest: (a, b) => b.gap - a.gap,
};

function mopUp(g: Game, t: Tower, s: Stats): void {
  if (t.mop > 0) return;
  t.cd -= DT;
  if (t.cd > 0) return;
  let spots = walkSpots(g, t, s.range);
  if (!spots.length) {
    t.cd = 0;
    return;
  }
  const order = WET_ORDER[t.mode];
  if (order) spots = spots.sort(order).slice(0, Math.max(1, Math.ceil(spots.length / 3)));
  for (let i = 0; i < s.puddles; i++) {
    const p = g.pick(spots);
    const pile = { id: g.s.nextId++, by: t.id, x: p.x + g.between(-0.12, 0.12), y: p.y + g.between(-0.12, 0.12), left: s.steps, of: s.steps, life: s.wet, hit: [] };
    g.s.piles.push(pile);
    g.emit({ t: 'puddle', by: t.id, pile: pile.id });
  }
  const mine = g.s.piles.filter((p) => p.by === t.id);
  if (mine.length > PUDDLES_MAX) {
    const old = new Set(mine.slice(0, mine.length - PUDDLES_MAX));
    g.s.piles = g.s.piles.filter((p) => !old.has(p));
  }
  reload(t, s);
}

export function stepPiles(g: Game): void {
  if (!g.s.piles.length) return;
  for (const p of g.s.piles) {
    p.life -= DT;
    const t = g.tower(p.by);
    if (!t) p.left = 0;
    if (!t || p.life <= 0) continue;
    const s = g.stats(t);
    for (const f of g.s.foes) {
      if (p.left <= 0) break;
      if (f.gone || f.back >= 0 || !g.onFloor(f) || !near(f, p, PUDDLE_R) || p.hit.includes(f.id)) continue;
      p.hit.push(f.id);
      p.left--;
      const at = { x: f.x, y: f.y };
      strike(g, t, s, f, s.damage, p, 0, 'slip');
      if (s.aoe > 0) for (const o of g.s.foes.filter((e) => e !== f && !e.gone && g.onFloor(e) && near(e, at, s.aoe))) strike(g, t, s, o, s.damage, at, 0.05, 'hop');
    }
  }
  g.s.piles = g.s.piles.filter((p) => p.life > 0 && p.left > 0);
}

// ------------------------------------------------------------------ the chair

function chair(g: Game, t: Tower, s: Stats): void {
  const length = g.laneOf(t, s.range);
  if (t.rolling === 0) {
    t.cd -= DT;
    if (t.cd > 0) return;
    if (!g.s.foes.some((f) => !f.gone && g.onFloor(f) && inLane(t.x, t.y, t.dir, length, f, s.wide + 0.05))) {
      t.cd = 0;
      return;
    }
    t.rolling = 1;
    t.roll = 0;
    t.chair = s.bumps;
    t.knocked = [];
    t.shots++;
    g.emit({ t: 'roll', by: t.id });
  }
  const step = s.roll * DT;
  if (t.rolling === 1) {
    t.roll = Math.min(length, t.roll + step);
    knock(g, t, s);
    if (t.chair <= 0 || t.roll >= length) {
      t.rolling = -1;
      t.knocked = [];
    }
    return;
  }
  t.roll = Math.max(0, t.roll - step);
  if (s.both && t.chair > 0) knock(g, t, s);
  if (t.roll <= 0) {
    t.rolling = 0;
    t.cd = s.interval * t.rate;
  }
}

/** A chair is only good for so many people a run. */
function knock(g: Game, t: Tower, s: Stats): void {
  const [dx, dy] = DIRS[t.dir];
  const p = { x: t.x + dx * t.roll, y: t.y + dy * t.roll };
  for (const f of [...g.s.foes]) {
    if (t.chair <= 0) break;
    const side = Math.abs((f.x - p.x) * dy - (f.y - p.y) * dx);
    const along = Math.abs((f.x - p.x) * dx + (f.y - p.y) * dy);
    if (f.gone || !g.onFloor(f) || side > s.wide || along > 0.5 || t.knocked.includes(f.id)) continue;
    t.knocked.push(f.id);
    t.chair--;
    strike(g, t, s, f, s.damage, p, 0, 'chair');
  }
}

// ------------------------------------------------------------------ the paper bin

function lob(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  if (!g.s.foes.some((f) => !f.gone && g.onFloor(f))) {
    t.cd = 0;
    return;
  }
  for (let i = 0; i < s.spots; i++) {
    const fly = LOB_TIME + i * LOB_NEXT;
    const x = t.ax + (i ? g.between(-s.scatter, s.scatter) : 0);
    const y = t.ay + (i ? g.between(-s.scatter, s.scatter) : 0);
    g.s.shells.push({ by: t.id, n: i, x, y, at: g.s.tick + Math.round(fly / DT) });
    g.emit({ t: 'lob', by: t.id, x, y, fly, i });
  }
  reload(t, s);
}

export function stepCraters(g: Game): void {
  const s = g.s;
  if (s.shells.length) {
    const due = s.shells.filter((b) => b.at <= s.tick);
    s.shells = s.shells.filter((b) => b.at > s.tick);
    for (const b of due) {
      const t = g.tower(b.by);
      if (!t) continue;
      const st = g.stats(t);
      for (const f of [...s.foes]) if (!f.gone && g.onFloor(f) && near(f, b, st.aoe)) strike(g, t, st, f, st.damage, b, 0, 'splat');
      if (st.litter) s.craters.push({ by: t.id, x: b.x, y: b.y, r: st.aoe, dps: st.litter.dps, mult: st.litter.mult, life: st.litter.time });
      g.emit({ t: 'boom', by: t.id, x: b.x, y: b.y, r: st.aoe, i: b.n });
    }
  }
  if (!s.craters.length) return;
  for (const c of s.craters) c.life -= DT;
  s.craters = s.craters.filter((c) => c.life > 0);
  // Knee-deep is knee-deep: of all the paper somebody stands in, the worst counts.
  for (const f of [...s.foes]) {
    if (f.gone || !g.onFloor(f)) continue;
    let worst: (typeof s.craters)[number] | null = null;
    for (const c of s.craters) if ((!worst || c.dps > worst.dps) && near(f, c, c.r)) worst = c;
    if (!worst) continue;
    slow(f, worst.mult, 0.15);
    const t = g.tower(worst.by);
    damage(g, f, worst.dps * DT, { by: t, box: 'past' });
    if (f.gone) killed(g, f, 0, t);
  }
}
