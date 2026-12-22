// Towers: finding somebody, hitting them, and everything that lies on or flies over the floor.
import { DIRS, inLane, offCord } from '../board';
import { COLLEAGUES, killPay } from '../data/colleagues';
import type { TargetMode, TowerRole } from '../data/towers';
import { DT, damping } from '../economy';
import type { Game } from '../game';
import { hyp, ipow } from '../math';
import { trackAt } from '../path';
import type { Ev, Foe, Tower } from '../state';
import type { Stats } from '../stats';
import { bossPhase, collapse } from './bosses';
import { pushBack, slow, spawnFoe, stun } from './foes';

/** Tiles a second for something that flies, and extra colleagues hit right next to the target. */
export const FLY = 16;
export const SPLASH_R = 0.8;
export const PILE_R = 0.42;
const PILES_MAX = 24;
/** Seconds a colleague stays an easier target after a pulse. */
const VUL_AFTER = 1.5;
export const LOB_TIME = 0.7;
const LOB_SECOND = 0.35;
/** A tower that has had nobody to aim at for this long tells you why. */
const IDLE_AFTER = 2;

// ------------------------------------------------------------------ damage

interface Hit {
  by?: Tower;
  /** Goes through a box. */
  box?: boolean;
  /** False for damage that trickles: it gets no extra from Focus Music. */
  hit?: boolean;
}

/** The one place where anybody loses HP, so no shield or cover can be skipped by accident. */
export function damage(g: Game, f: Foe, amount: number, o: Hit): { dealt: number; blocked: boolean } {
  if (f.gone) return { dealt: 0, blocked: false };
  const def = COLLEAGUES[f.k];
  if (g.cover && !def.boss) amount *= g.cover.taken;
  if (o.hit !== false && f.vulT > 0) amount += f.vul;
  if (f.stunT > 0 && f.stunTakes > 1) amount *= f.stunTakes;
  if (f.wait) {
    const desk = g.tower(f.wait);
    if (desk) amount *= g.stats(desk).stunnedTakes;
  }
  let dealt = 0;
  if (f.shield > 0) {
    if (def.box && !o.box) return { dealt: 0, blocked: true };
    dealt = Math.min(f.shield, amount);
    f.shield -= dealt;
    amount -= dealt;
  }
  if (amount > 0) {
    dealt += Math.min(f.hp, amount);
    f.hp -= amount;
  }
  if (o.by) o.by.dmg += dealt;
  if (def.boss) bossPhase(g, f);
  if (f.hp <= 1e-9) {
    f.hp = 0;
    f.gone = true;
    if (def.boss?.cover) collapse(g, f);
  }
  return { dealt, blocked: false };
}

/** Somebody has been dealt with: Coffee, and whoever comes out of them. */
export function killed(g: Game, f: Foe, after: number, by?: Tower): void {
  const def = COLLEAGUES[f.k];
  const tot = g.s.totals;
  const pay = g.earn(killPay(def) * damping(g.s.wave) * (g.s.mode === 'career' ? (g.level.pay ?? 1) : 1));
  tot.fromKills += pay;
  if (by) {
    by.kills++;
    const extra = g.stats(by).killCoffee;
    if (extra > 0) {
      const n = g.earnFor(by.owner, extra);
      tot.fromKills += n;
      by.brewed += n;
    }
  }
  tot.kills[f.k] = (tot.kills[f.k] ?? 0) + 1;
  g.emit({ t: 'kill', id: f.id, k: f.k, x: f.x, y: f.y, pay, after });
  if (def.split) {
    const heavier = f.max / def.hp;
    for (let i = 0; i < def.split.n; i++) spawnFoe(g, def.split.into, f.track, f.d - 0.15 - 0.3 * i, true, heavier);
    g.emit({ t: 'split', id: f.id, into: def.split.into, n: def.split.n });
  }
}

type How = Extract<Ev, { t: 'shot' }>['how'];

/** One hit from a tower on one colleague, with everything that sticks to it. */
function strike(g: Game, t: Tower, s: Stats, f: Foe, amount: number, from: { x: number; y: number }, fly: number, how: How): { dealt: number; blocked: boolean } {
  const def = COLLEAGUES[f.k];
  const x = f.x;
  const y = f.y;
  const r = damage(g, f, amount * (def.boss ? s.bossMult : 1), { by: t, box: s.breaksBoxes });
  if (s.exposes && !f.gone) f.exposed = true;
  if (!f.gone && !r.blocked) {
    if (s.stunOnHit > 0) stun(f, s.stunOnHit, t, s.stunnedTakes);
    if (s.slowOnHit) slow(f, s.slowOnHit.mult, s.slowOnHit.time);
  }
  g.emit({ t: 'shot', by: t.id, foe: f.id, fx: from.x, fy: from.y, x, y, fly, dmg: r.dealt, blocked: r.blocked, dead: f.gone, how });
  if (f.gone) killed(g, f, fly, t);
  return r;
}

// ------------------------------------------------------------------ aiming

function visible(g: Game, f: Foe, seesHidden: boolean): boolean {
  return g.onFloor(f) && (!COLLEAGUES[f.k].hidden || f.shown || seesHidden);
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

/** Who this tower would hit now, best first. */
export function targets(g: Game, t: Tower, s: Stats, n: number, breaks = s.breaksBoxes): Foe[] {
  const out: { f: Foe; w: number }[] = [];
  for (const f of g.s.foes) {
    if (f.gone || !visible(g, f, s.seesHidden)) continue;
    const d = hyp(f.x - t.x, f.y - t.y);
    if (d > s.range && !s.global) continue;
    if (!s.global && !g.board.sameRoom(t.x, t.y, f.x, f.y)) continue;
    if (!g.canSee(t, f)) continue;
    const def = COLLEAGUES[f.k];
    let w = wish(g, t.mode, f, d);
    // All the attention goes to whoever asks for it; a box that will not break comes last.
    if (def.taunt && d <= def.taunt && g.noticed(f, t)) w += 1e6;
    if (def.box && f.shield > 0 && !breaks) w -= 1e5;
    out.push({ f, w });
  }
  if (n >= out.length && n > 4) return out.map((o) => o.f);
  out.sort((a, b) => b.w - a.w || a.f.id - b.f.id);
  return out.slice(0, n).map((o) => o.f);
}

function noteIdle(g: Game, t: Tower, s: Stats): void {
  let why: Tower['idle'] = null;
  for (const f of g.s.foes) {
    if (f.gone || !g.onFloor(f) || (!s.global && hyp(f.x - t.x, f.y - t.y) > s.range)) continue;
    if (!visible(g, f, s.seesHidden)) why = 'hidden';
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
  damage: shoot,
  pulse,
  zone,
  trap: scatter,
  smash,
  chair,
  mortar: lob,
  type,
  queue,
  cord,
  fan,
  beam,
  tube,
};

export function stepTowers(g: Game): void {
  for (const f of g.s.foes) {
    f.shown = f.exposed || f.shownUntil >= g.s.tick;
    f.wait = 0;
    f.wind = 1;
  }
  for (const t of g.s.towers) {
    if (g.role(t) !== 'zone' || t.quiet || t.mop > 0) continue;
    const r = g.stats(t).range;
    for (const f of g.s.foes) if (!f.shown && near(f, t, r)) f.shown = true;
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
      t.who.length = t.when.length = 0;
    } else WORK[role]?.(g, t, s);
  }
}

function brew(g: Game, t: Tower, s: Stats): void {
  t.t2 += DT;
  if (t.t2 < s.brew) return;
  t.t2 -= s.brew;
  if (g.noCoffee) return;
  if (s.bank) t.pot = Math.min(s.bank.cap, t.pot + s.coffee);
  else {
    g.s.totals.fromMachines += g.earnFor(t.owner, s.coffee);
    t.brewed += s.coffee;
  }
  g.emit({ t: 'coffee', by: t.id, n: s.coffee, pot: s.bank !== null });
}

function shoot(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const list = targets(g, t, s, s.targets);
  if (!list.length) {
    t.cd = 0;
    return noteIdle(g, t, s);
  }
  busy(t);
  for (const f of list) if (!f.gone) reply(g, t, s, f);
  reload(t, s);
}

/** One reply: the target, everyone around it, and the jumps after that. */
function reply(g: Game, t: Tower, s: Stats, f: Foe): void {
  const fly = hyp(f.x - t.x, f.y - t.y) / (s.global ? FLY * 2.5 : FLY);
  const hit = new Set<number>([f.id]);
  const spot = { x: f.x, y: f.y };
  const alone = s.targets === 1 && s.aoe === 0 && s.splash === 0 && s.bounce === 0;
  strike(g, t, s, f, s.damage * (alone ? (COLLEAGUES[f.k].alone ?? 1) : 1), t, fly, 'shot');
  const others = (r: number): { o: Foe; d: number }[] =>
    g.s.foes
      .filter((o) => !o.gone && !hit.has(o.id) && visible(g, o, s.seesHidden))
      .map((o) => ({ o, d: hyp(o.x - spot.x, o.y - spot.y) }))
      .filter((e) => e.d <= r)
      .sort((a, b) => a.d - b.d || a.o.id - b.o.id);
  if (s.aoe > 0) {
    for (const { o } of others(s.aoe)) {
      hit.add(o.id);
      strike(g, t, s, o, s.damage, spot, fly + 0.03, 'hop');
    }
  }
  if (s.splash > 0) {
    for (const { o } of others(SPLASH_R).slice(0, s.splash)) {
      hit.add(o.id);
      strike(g, t, s, o, s.damage, spot, fly + 0.04, 'hop');
    }
  }
  let after = fly;
  for (let i = 0; i < s.bounce; i++) {
    const next = others(s.bounceRange)[0];
    if (!next) break;
    hit.add(next.o.id);
    after += next.d / FLY;
    const to = { x: next.o.x, y: next.o.y };
    strike(g, t, s, next.o, s.damage * ipow(s.bounceMult, i + 1), spot, after, 'hop');
    spot.x = to.x;
    spot.y = to.y;
  }
}

function pulse(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const here = g.s.foes.filter((f) => !f.gone && g.onFloor(f) && near(f, t, s.range));
  if (!here.length) {
    t.cd = 0;
    return;
  }
  let stopped = false;
  const every = s.interval * t.rate;
  for (const f of here) {
    if (s.slow < 1) slow(f, s.slow, s.slowTime);
    if (s.stun > 0 && stun(f, s.stun, t, s.stunnedTakes)) stopped = true;
    if (s.vulnerable > 0 && !COLLEAGUES[f.k].onlyFears) {
      f.vul = Math.max(f.vul, s.vulnerable);
      f.vulT = Math.max(f.vulT, s.stun + VUL_AFTER);
    }
    if (s.worm && !COLLEAGUES[f.k].onlyFears) sing(f, s.worm.dps, s.worm.time, t.id, s.worm.box ? 2 : 1);
    if (s.knockback > 0) pushBack(g, f, s.knockback);
    if (s.seesHidden) {
      f.shown = true;
      f.shownUntil = Math.max(f.shownUntil, g.s.tick + Math.ceil(every / DT) + 1);
    }
  }
  t.cd = every;
  t.shots++;
  g.emit({ t: 'pulse', by: t.id, r: s.range, stun: stopped });
}

/** A song in somebody's head. The worst one they heard is the one that sticks. */
export function sing(f: Foe, dps: number, time: number, by: number, kind: 1 | 2): void {
  if (f.worm && f.bleed > dps) return;
  f.bleed = dps;
  f.bleedT = Math.max(f.bleedT, time);
  f.bleedBy = by;
  f.worm = kind;
}

function zone(g: Game, t: Tower, s: Stats): void {
  if (t.mop > 0) return;
  const here = g.s.foes.filter((f) => !f.gone && g.onFloor(f) && near(f, t, s.range) && g.board.sameRoom(t.x, t.y, f.x, f.y));
  if (!here.length) return;
  const each = (s.unshared ? s.dot : s.dot / here.length) / t.rate;
  for (const f of here) {
    if (s.slow < 1) slow(f, s.slow, Math.max(0.25, s.slowTime));
    if (s.bleed > 0 && !f.worm) {
      f.bleed = Math.max(f.bleed, each);
      f.bleedT = s.bleed;
      f.bleedBy = t.id;
    }
    damage(g, f, each * DT, { by: t, hit: false, box: s.breaksBoxes });
    if (!f.gone) continue;
    killed(g, f, 0, t);
    t.count++;
  }
  if (t.count < s.binSize) return;
  // The bin is full, and nobody was going to empty it.
  t.count = 0;
  const r = s.range * s.burstR;
  const near2 = g.s.foes.filter((f) => !f.gone && g.onFloor(f) && near(f, t, r));
  for (const f of near2) {
    damage(g, f, s.burst, { by: t, box: s.breaksBoxes });
    if (f.gone) killed(g, f, 0.1, t);
  }
  g.emit({ t: 'burst', by: t.id, r, hits: near2.length });
}

// ------------------------------------------------------------------ the typewriter

/** How much quicker the last key of a line is than the first. */
const RUSH_KEYS = 0.7;

function type(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const list = targets(g, t, s, s.targets);
  if (!list.length) {
    t.cd = 0;
    return noteIdle(g, t, s);
  }
  busy(t);
  const key = { ...s, stunOnHit: 0 };
  for (const f of list) if (!f.gone) strike(g, t, key, f, s.damage, t, hyp(f.x - t.x, f.y - t.y) / FLY, 'shot');
  t.shots++;
  t.count++;
  if (t.count < s.line) {
    t.cd = Math.max(DT, t.cd + s.interval * t.rate * (1 - (RUSH_KEYS * t.count) / s.line));
    return;
  }
  t.count = 0;
  t.cd = s.interval * t.rate + s.rest * t.rate;
  g.emit({ t: 'bell', by: t.id, r: s.bellR });
  for (const f of [...g.s.foes]) {
    if (f.gone || !g.onFloor(f) || !near(f, t, s.bellR) || !g.board.sameRoom(t.x, t.y, f.x, f.y)) continue;
    strike(g, t, s, f, s.bell, t, 0, 'bell');
    if (!f.gone && s.knockback > 0) pushBack(g, f, s.knockback);
  }
}

// ------------------------------------------------------------------ take a number

const NEVER = 1e9;

/** `who` waits, in order. `knocked` has been served, and may come back at the tick in `when`. */
function queue(g: Game, t: Tower, s: Stats): void {
  t.who = t.who.filter((id) => {
    const f = g.foe(id);
    return f && !f.gone && near(f, t, s.range + 0.3);
  });
  if (g.s.tick % 30 === t.id % 30 && t.knocked.length) {
    const keep = t.knocked.map((id, i) => g.foe(id) !== undefined && t.when[i] > g.s.tick);
    t.knocked = t.knocked.filter((_, i) => keep[i]);
    t.when = t.when.filter((_, i) => keep[i]);
  }
  const empty = !t.who.length;
  for (const f of g.s.foes) {
    if (t.who.length >= s.seats) break;
    const def = COLLEAGUES[f.k];
    if (f.gone || f.wait || def.boss || def.onlyFears || !g.onFloor(f) || !near(f, t, s.range) || t.who.includes(f.id) || t.knocked.includes(f.id)) continue;
    if (!visible(g, f, s.seesHidden) || !g.board.sameRoom(t.x, t.y, f.x, f.y)) continue;
    t.who.push(f.id);
    t.shots++;
    g.emit({ t: 'ticket', by: t.id, id: f.id, n: t.shots });
  }
  if (!t.who.length) return;
  const every = s.interval * t.rate;
  if (empty) t.cd = every;
  for (const id of t.who) g.foe(id)!.wait = t.id;
  if ((t.cd -= DT) > 0) return;
  t.cd += every;
  for (const id of t.who.splice(0, s.targets)) {
    const f = g.foe(id)!;
    strike(g, t, s, f, s.damage, t, 0, 'served');
    f.wait = 0;
    if (f.gone) continue;
    t.knocked.push(id);
    t.when.push(s.again ? g.s.tick + Math.round(s.again / DT) : NEVER);
    if (s.knockback > 0) pushBack(g, f, s.knockback);
  }
}

// ------------------------------------------------------------------ the cord

function cord(g: Game, t: Tower, s: Stats): void {
  if (t.cd > 0) t.cd -= DT;
  if (t.when.some((n) => n <= g.s.tick)) {
    t.who = t.who.filter((_, i) => t.when[i] > g.s.tick);
    t.when = t.when.filter((n) => n > g.s.tick);
  }
  const lines = g.cords(t);
  for (const f of [...g.s.foes]) {
    if (f.gone || !g.onFloor(f) || t.who.includes(f.id) || !g.board.sameRoom(t.x, t.y, f.x, f.y)) continue;
    const l = lines.find((c) => offCord(c, f) <= CORD_R);
    if (!l) continue;
    t.who.push(f.id);
    // Not while they are still getting up, or nobody would ever get past.
    t.when.push(g.s.tick + Math.round((s.rearm + (COLLEAGUES[f.k].boss ? 0 : s.stunOnHit)) / DT));
    t.shots++;
    const at = { x: f.x, y: f.y };
    strike(g, t, s, f, s.damage, at, 0, 'trip');
    if (!s.party || t.cd > 0) continue;
    t.cd = 0.3;
    for (const o of [...g.s.foes]) if (o !== f && !o.gone && g.onFloor(o) && lines.some((c) => offCord(c, o) <= s.party)) strike(g, t, { ...s, stunOnHit: 0 }, o, s.damage, at, 0.05, 'hop');
  }
}

/** How close to the cord you have to walk. */
export const CORD_R = 0.3;

// ------------------------------------------------------------------ the fan

/** Half the width of the wind, and the pace of people who have it from the side or from behind. */
export const WIND_R = 1;
const SIDEWIND = 0.8;
const TAILWIND = 1.12;

function fan(g: Game, t: Tower, s: Stats): void {
  const dirs = s.allRound ? [0, 1, 2, 3] : [g.facing(t)];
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
      if (def.boss) w = 1 + (w - 1) * 0.5;
      if (!def.onlyFears) f.wind = w < 1 || f.wind < 1 ? Math.min(w, f.wind) : w;
      if (s.vulnerable > 0) {
        f.vul = Math.max(f.vul, s.vulnerable);
        f.vulT = Math.max(f.vulT, 0.3);
      }
      if (s.seesHidden) {
        f.shown = true;
        f.shownUntil = Math.max(f.shownUntil, g.s.tick + 2);
      }
      if (gust && into > 0.3 && !def.onlyFears) {
        pushBack(g, f, s.gust!.tiles);
        blown++;
      }
      damage(g, f, (s.dot / t.rate) * DT, { by: t, hit: false, box: s.breaksBoxes });
      if (f.gone) killed(g, f, 0, t);
    }
  }
  if (blown) {
    t.t2 = 0;
    t.shots++;
    g.emit({ t: 'gust', by: t.id, hits: blown });
  }
}

// ------------------------------------------------------------------ the light

/** `who` is in the light, `when` how hot it is on them. What is left when they go waits in `t2`. */
function beam(g: Game, t: Tower, s: Stats): void {
  const list = targets(g, t, s, 99);
  const who: number[] = [];
  const when: number[] = [];
  t.who.forEach((id, i) => {
    if (who.length < s.targets && list.some((f) => f.id === id)) {
      who.push(id);
      when.push(t.when[i]);
    } else t.t2 = Math.max(t.t2, t.when[i] * s.heatKept);
  });
  for (const f of list) {
    if (who.length >= s.targets) break;
    if (who.includes(f.id)) continue;
    who.push(f.id);
    when.push(t.t2);
    t.shots++;
  }
  t.who = who;
  t.when = when;
  if (!who.length) {
    if (s.heatKept < 1) t.t2 = Math.max(0, t.t2 - DT);
    return noteIdle(g, t, s);
  }
  t.t2 = 0;
  busy(t);
  who.forEach((id, i) => {
    const f = g.foe(id)!;
    when[i] = Math.min(s.heatMax - 1, when[i] + (s.ramp / t.rate) * DT);
    if (s.exposes) f.exposed = true;
    if (s.slowOnHit) slow(f, s.slowOnHit.mult, s.slowOnHit.time);
    damage(g, f, (s.dot / t.rate) * (1 + when[i]) * (COLLEAGUES[f.k].boss ? s.bossMult : 1) * DT, { by: t, hit: false, box: s.breaksBoxes });
    if (f.gone) killed(g, f, 0, t);
  });
}

// ------------------------------------------------------------------ the tube

/** Seconds in the tube. */
export const TUBE_TIME = 0.9;
/** A boss slides back a fifth of this at most. */
const TUBE_BOSS = 15;

function tube(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  const here = g.s.foes
    .filter((f) => !f.gone && g.onFloor(f) && f.d > 1.5 && near(f, t, s.range))
    .map((f) => ({ f, w: wish(g, t.mode, f, hyp(f.x - t.x, f.y - t.y)) }))
    .sort((a, b) => b.w - a.w || a.f.id - b.f.id)
    .slice(0, s.targets);
  if (!here.length) {
    t.cd = 0;
    return;
  }
  for (const { f } of here) {
    const fx = f.x;
    const fy = f.y;
    pushBack(g, f, COLLEAGUES[f.k].boss ? Math.min(TUBE_BOSS, s.back) : s.back);
    f.gateT = Math.max(f.gateT, TUBE_TIME);
    g.emit({ t: 'mailed', by: t.id, id: f.id, fx, fy, x: f.x, y: f.y });
    strike(g, t, s, f, s.damage, f, TUBE_TIME, 'land');
  }
  reload(t, s);
}

// ------------------------------------------------------------------ tacks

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

const TACK_ORDER: Partial<Record<TargetMode, (a: WalkSpot, b: WalkSpot) => number>> = {
  first: (a, b) => a.left - b.left,
  last: (a, b) => b.left - a.left,
  closest: (a, b) => a.gap - b.gap,
  farthest: (a, b) => b.gap - a.gap,
};

function scatter(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  let spots = walkSpots(g, t, s.range);
  if (!spots.length) {
    t.cd = 0;
    return;
  }
  const order = TACK_ORDER[t.mode];
  if (order) spots = spots.sort(order).slice(0, Math.max(1, Math.ceil(spots.length / 3)));
  for (let i = 0; i < s.piles; i++) {
    const p = g.pick(spots);
    const pile = { id: g.s.nextId++, by: t.id, x: p.x + g.between(-0.12, 0.12), y: p.y + g.between(-0.12, 0.12), left: s.pierce, of: s.pierce, life: s.pileLife, hit: [] };
    g.s.piles.push(pile);
    g.emit({ t: 'tacks', by: t.id, pile: pile.id });
  }
  const mine = g.s.piles.filter((p) => p.by === t.id);
  if (mine.length > PILES_MAX) {
    const old = new Set(mine.slice(0, mine.length - PILES_MAX));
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
      if (f.gone || !g.onFloor(f) || !near(f, p, PILE_R) || p.hit.includes(f.id)) continue;
      p.hit.push(f.id);
      p.left--;
      strike(g, t, s, f, s.damage, p, 0, 'tack');
    }
  }
  g.s.piles = g.s.piles.filter((p) => p.life > 0 && p.left > 0);
}

// ------------------------------------------------------------------ the keyboard

function smash(g: Game, t: Tower, s: Stats): void {
  // Autorepeat: the second one half a second after the first.
  if (t.t2 > 0 && (t.t2 -= DT) <= 0) {
    t.t2 = 0;
    const again = targets(g, t, { ...s, seesHidden: true }, 1)[0];
    if (again) slam(g, t, s, again);
  }
  t.cd -= DT;
  if (t.cd > 0) return;
  const f = targets(g, t, { ...s, seesHidden: true }, 1)[0];
  if (!f) {
    t.cd = 0;
    return;
  }
  slam(g, t, s, f);
  if (s.twice) t.t2 = 0.5;
  reload(t, s);
}

function slam(g: Game, t: Tower, s: Stats, f: Foe): void {
  const at = { x: f.x, y: f.y };
  const { track, d } = f;
  for (const o of [...g.s.foes]) if (!o.gone && g.onFloor(o) && near(o, at, s.smashR)) strike(g, t, s, o, s.damage, at, 0, 'slam');
  g.emit({ t: 'smash', by: t.id, x: at.x, y: at.y, r: s.smashR });
  // It stays lying there, just ahead of where it hit. One keyboard per tower.
  const tr = g.board.tracks[track];
  const to = Math.min(tr.len - 0.6, d + 0.6);
  const p = trackAt(tr, to);
  g.s.bars = g.s.bars.filter((b) => b.by !== t.id);
  g.s.bars.push({ id: g.s.nextId++, by: t.id, track, d: to, x: p.x, y: p.y, dx: p.dx, dy: p.dy, hp: s.barHp, max: s.barHp, life: s.barTime, thorns: s.thorns });
}

export function stepBars(g: Game): void {
  if (!g.s.bars.length) return;
  for (const b of g.s.bars) b.life -= DT;
  g.s.bars = g.s.bars.filter((b) => b.hp > 0 && b.life > 0);
}

// ------------------------------------------------------------------ the chair

function chair(g: Game, t: Tower, s: Stats): void {
  const length = g.laneOf(t, s.range);
  if (t.rolling === 0) {
    t.cd -= DT;
    if (t.cd > 0) return;
    if (!g.s.foes.some((f) => !f.gone && g.onFloor(f) && inLane(t.x, t.y, t.dir, length, f))) {
      t.cd = 0;
      return;
    }
    t.rolling = 1;
    t.roll = 0;
    t.chair = s.chairHp;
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
  if (s.rollBack && t.chair > 0) knock(g, t, s);
  if (t.roll <= 0) {
    t.rolling = 0;
    t.cd = s.interval * t.rate;
  }
}

/** Every colleague it runs into costs the chair as much as it deals. */
function knock(g: Game, t: Tower, s: Stats): void {
  const [dx, dy] = DIRS[t.dir];
  const p = { x: t.x + dx * t.roll, y: t.y + dy * t.roll };
  for (const f of [...g.s.foes]) {
    if (t.chair <= 0) break;
    if (f.gone || !g.onFloor(f) || !near(f, p, 0.5) || t.knocked.includes(f.id)) continue;
    t.knocked.push(f.id);
    const amount = Math.min(s.damage, t.chair);
    const r = strike(g, t, s, f, amount, p, 0, 'chair');
    t.chair -= r.blocked ? amount : Math.max(1, r.dealt);
    if (!f.gone && !r.blocked && s.knockback > 0) pushBack(g, f, s.knockback);
  }
}

// ------------------------------------------------------------------ tomatoes

function lob(g: Game, t: Tower, s: Stats): void {
  t.cd -= DT;
  if (t.cd > 0) return;
  if (!g.s.foes.some((f) => !f.gone && g.onFloor(f))) {
    t.cd = 0;
    return;
  }
  for (let i = 0; i < (s.double ? 2 : 1); i++) {
    const fly = LOB_TIME + i * LOB_SECOND;
    g.s.shells.push({ by: t.id, x: t.ax, y: t.ay, at: g.s.tick + Math.round(fly / DT) });
    g.emit({ t: 'lob', by: t.id, x: t.ax, y: t.ay, fly });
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
      for (const f of [...s.foes]) {
        if (f.gone || !g.onFloor(f) || !near(f, b, st.aoe)) continue;
        strike(g, t, st, f, st.damage, b, 0, 'splat');
        if (!f.gone && st.knockback > 0) pushBack(g, f, st.knockback);
      }
      if (st.crater) s.craters.push({ by: t.id, x: b.x, y: b.y, r: st.aoe, dps: st.crater.dps, life: st.crater.time });
      g.emit({ t: 'boom', by: t.id, x: b.x, y: b.y, r: st.aoe });
    }
  }
  if (!s.craters.length) return;
  for (const c of s.craters) {
    c.life -= DT;
    const t = g.tower(c.by);
    for (const f of [...s.foes]) {
      if (f.gone || !g.onFloor(f) || !near(f, c, c.r)) continue;
      damage(g, f, c.dps * DT, { by: t, hit: false, box: true });
      if (f.gone) killed(g, f, 0, t);
    }
  }
  s.craters = s.craters.filter((c) => c.life > 0);
}
