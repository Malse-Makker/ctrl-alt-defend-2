// Towers: finding somebody, hitting them, and everything that lies on or flies over the floor.
import { DIRS, inLane } from '../board';
import { COLLEAGUES, killPay } from '../data/colleagues';
import { TOWERS, type TargetMode } from '../data/towers';
import { DT, TIP_MAX, damping } from '../economy';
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

function tips(g: Game, x: number, y: number): number {
  let here = 0;
  let everywhere = 0;
  for (const t of g.s.towers) {
    if (TOWERS[t.k].role !== 'economy') continue;
    const s = g.stats(t);
    if (s.tip > 0 && hyp(t.x - x, t.y - y) <= s.range) here = Math.max(here, s.tip);
    everywhere += s.tipEverywhere;
  }
  return Math.min(TIP_MAX, here + everywhere);
}

/** Somebody has been dealt with: Coffee, and whoever comes out of them. */
export function killed(g: Game, f: Foe, after: number, by?: Tower): void {
  const def = COLLEAGUES[f.k];
  const tot = g.s.totals;
  const pay = g.earn(killPay(def) * damping(g.s.wave) * (g.s.mode === 'career' ? (g.level.pay ?? 1) : 1) * (1 + tips(g, f.x, f.y)));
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
    if (s.stunOnHit > 0) stun(f, s.stunOnHit, t);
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

export function stepTowers(g: Game): void {
  for (const f of g.s.foes) f.shown = f.exposed || f.shownUntil >= g.s.tick;
  for (const t of g.s.towers) {
    if (TOWERS[t.k].role !== 'zone' || t.quiet || t.mop > 0) continue;
    const r = g.stats(t).range;
    for (const f of g.s.foes) if (!f.shown && near(f, t, r)) f.shown = true;
  }
  for (const t of g.s.towers) {
    const s = g.stats(t);
    const role = TOWERS[t.k].role;
    if (role === 'economy') brew(g, t, s);
    else if (t.quiet) busy(t);
    else if (role === 'damage') shoot(g, t, s);
    else if (role === 'pulse') pulse(g, t, s);
    else if (role === 'zone') zone(g, t, s);
    else if (role === 'trap') scatter(g, t, s);
    else if (role === 'smash') smash(g, t, s);
    else if (role === 'chair') chair(g, t, s);
    else if (role === 'mortar') lob(g, t, s);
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
  if (s.ability) inboxZero(g, t, s, s.ability);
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

function inboxZero(g: Game, t: Tower, s: Stats, a: NonNullable<Stats['ability']>): void {
  t.t2 += DT;
  if (t.t2 < a.every) return;
  const here = g.s.foes.filter((f) => !f.gone && visible(g, f, s.seesHidden) && near(f, t, s.range));
  if (!here.length) {
    t.t2 = a.every;
    return;
  }
  t.t2 = 0;
  share(g, t, here, a.hpShare, a.bossShare);
  g.emit({ t: 'ability', by: t.id, r: s.range, hits: here.length });
}

/** Everybody loses a part of the HP they have left. */
function share(g: Game, t: Tower, list: Foe[], part: number, bossPart: number): void {
  for (const f of list) {
    damage(g, f, Math.max(1, (f.hp + f.shield) * (COLLEAGUES[f.k].boss ? bossPart : part)), { by: t, hit: false });
    if (f.gone) killed(g, f, 0.2, t);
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

function zone(g: Game, t: Tower, s: Stats): void {
  if (t.mop > 0) return;
  const here = g.s.foes.filter((f) => !f.gone && g.onFloor(f) && near(f, t, s.range) && g.board.sameRoom(t.x, t.y, f.x, f.y));
  t.t2 += DT;
  if (!here.length) return;
  const each = s.unshared ? s.dot : s.dot / here.length;
  for (const f of here) {
    if (s.slow < 1) slow(f, s.slow, Math.max(0.25, s.slowTime));
    if (s.bleed > 0) {
      f.bleed = Math.max(f.bleed, each);
      f.bleedT = s.bleed;
      f.bleedBy = t.id;
    }
    damage(g, f, each * DT, { by: t, hit: false, box: s.breaksBoxes });
    if (f.gone) killed(g, f, 0, t);
  }
  if (s.hpPulse && t.t2 >= s.hpPulse.every) {
    const left = here.filter((f) => !f.gone);
    if (!left.length) return;
    t.t2 = 0;
    share(g, t, left, s.hpPulse.share, s.hpPulse.bossShare);
    g.emit({ t: 'ability', by: t.id, r: s.range, hits: left.length });
  }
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
