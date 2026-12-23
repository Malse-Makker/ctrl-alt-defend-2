// What bosses do besides walking.
import { COLLEAGUES } from '../data/colleagues';
import { TOWERS } from '../data/towers';
import { DT } from '../economy';
import type { Game } from '../game';
import { hyp } from '../math';
import type { Foe } from '../state';
import { spawnFoe } from './foes';

/** Through the side door if this floor has one, otherwise right behind the boss. */
function callIn(g: Game, boss: Foe, who: string, n: number): void {
  const door = g.board.door;
  for (let i = 0; i < n; i++) spawnFoe(g, who, door ?? boss.track, (door !== null ? 0 : boss.d) - 0.35 * (i + 1) - g.between(0, 0.15), true, g.light);
}

export function stepBosses(g: Game): void {
  const s = g.s;
  for (const f of [...s.foes]) {
    const b = COLLEAGUES[f.k].boss;
    if (!b || f.gone || !g.onFloor(f)) continue;
    if (b.sweep) sweep(g, f, b.sweep);
    if (b.swap && (f.actT -= DT) <= 0) {
      f.actT = f.phase >= 3 ? b.swap.every3 : b.swap.every;
      trade(g, f);
    }
    if (b.audit && (f.actT -= DT) <= 0) {
      f.actT = f.phase >= 3 ? b.audit.every3 : b.audit.every;
      const spent = new Map<string, number>();
      for (const t of s.towers) if (TOWERS[t.k].role !== 'economy') spent.set(t.k, (spent.get(t.k) ?? 0) + t.spent);
      const top = [...spent].sort((a, c) => c[1] - a[1] || (a[0] < c[0] ? -1 : 1))[0];
      if (top) {
        s.audit = { k: top[0], until: g.time + b.audit.time };
        g.emit({ t: 'audit', k: top[0] });
      }
    }
    if (b.smoke && (f.actT -= DT) <= 0) {
      f.actT = b.smoke.every;
      s.clouds.push({ x: f.x, y: f.y, r: b.smoke.cloudR, reach: b.smoke.reach, life: b.smoke.cloudTime });
      g.emit({ t: 'puff', id: f.id });
    }
    if (b.bell && (f.actT -= DT) <= 0) {
      f.actT = f.phase >= 3 ? b.bell.every3 : b.bell.every;
      const who = s.foes.filter((o) => o !== f && !o.gone && o.back < 0 && o.stunT <= 0 && g.onFloor(o) && hyp(o.x - f.x, o.y - f.y) <= b.bell!.r);
      for (const o of who) o.lift = b.bell.tiles;
      g.emit({ t: 'bell', id: f.id, r: b.bell.r, who: who.map((o) => o.id) });
    }
    if (b.post && (f.actT -= DT) <= 0) {
      f.actT = f.phase >= 3 ? b.post.every3 : b.post.every;
      const top = s.towers.filter((t) => t.wrap <= 0 && TOWERS[t.k].role !== 'economy').sort((a, c) => c.spent - a.spent || a.id - c.id)[0];
      if (top) {
        top.wrap = b.post.time;
        g.emit({ t: 'parcel', id: f.id, by: top.id });
      }
    }
    if (b.copy && (f.actT -= DT) <= 0) {
      f.actT = f.phase >= 3 ? b.copy.every3 : b.copy.every;
      copyOne(g, f, b.copy.r);
    }
    if (b.cry && (f.actT -= DT) <= 0) {
      f.actT = b.cry.every;
      for (const t of s.towers) if (TOWERS[t.k].role !== 'economy' && hyp(t.x - f.x, t.y - f.y) <= b.cry.r && g.noticed(f, t)) t.hush = Math.max(t.hush, b.cry.time);
      g.emit({ t: 'cry', id: f.id, r: b.cry.r });
    }
    const c = b.calls;
    if (c && f.phase >= (c.from ?? 1) && (f.callT -= DT) <= 0) {
      f.callT += c.every;
      callIn(g, f, c.who, c.n);
      g.emit({ t: 'calls', id: f.id, n: c.n });
    }
  }
}

/** The strongest person around, once more. Nobody is copied twice, and a copy is not copied at all. */
function copyOne(g: Game, f: Foe, r: number): void {
  let best: Foe | null = null;
  for (const o of g.s.foes) {
    if (o.gone || o.twin || o.back >= 0 || COLLEAGUES[o.k].boss || !g.onFloor(o) || hyp(o.x - f.x, o.y - f.y) > r) continue;
    if (!best || o.hp + o.shield > best.hp + best.shield) best = o;
  }
  if (!best) return;
  const twin = spawnFoe(g, best.k, best.track, best.d - 0.6, true, best.max / COLLEAGUES[best.k].hp);
  twin.hp = best.hp;
  twin.shield = best.shield;
  twin.awake = best.awake;
  best.twin = 1;
  twin.twin = 2;
  g.emit({ t: 'copied', id: f.id, from: best.id, to: twin.id });
}

/** Nothing stays on the floor, and somebody finally opens a window. */
function sweep(g: Game, f: Foe, { r, mop }: { r: number; mop: number }): void {
  const s = g.s;
  const away = (p: { x: number; y: number }): boolean => hyp(p.x - f.x, p.y - f.y) > r;
  const before = s.piles.length + s.craters.length;
  s.piles = s.piles.filter(away);
  s.craters = s.craters.filter(away);
  const n = before - s.piles.length - s.craters.length;
  if (n) g.emit({ t: 'swept', id: f.id, n });
  for (const t of s.towers) {
    const role = g.role(t);
    if ((role !== 'trap' && role !== 'lure') || hyp(t.x - f.x, t.y - f.y) > r + 1.2) continue;
    if (t.mop <= 0) g.emit({ t: 'mopped', by: t.id });
    t.mop = mop;
    // Takes the bottle along as well.
    if (role === 'lure' && t.cd <= 0) t.pot = 0;
  }
}

/** Two towers that fit in each other's place trade it. */
function trade(g: Game, f: Foe): void {
  const list = g.s.towers;
  if (list.length < 2) return;
  for (let i = 0; i < 12; i++) {
    const a = g.pick(list);
    const b = g.pick(list);
    if (a.k === b.k || g.tileWhy(a.k, b.tx, b.ty) || g.tileWhy(b.k, a.tx, a.ty)) continue;
    [a.tx, a.ty, a.x, a.y, b.tx, b.ty, b.x, b.y] = [b.tx, b.ty, b.x, b.y, a.tx, a.ty, a.x, a.y];
    g.settle(a);
    g.settle(b);
    g.stale();
    g.emit({ t: 'swapped', id: f.id, a: a.id, b: b.id });
    return;
  }
}

/** Every time a boss loses a third, the approach changes. */
export function bossPhase(g: Game, f: Foe): void {
  const b = COLLEAGUES[f.k].boss!;
  const left = f.hp / f.max;
  const want = left <= 0.33 ? 3 : left <= 0.66 ? 2 : 1;
  while (f.phase < want && f.hp > 0) {
    f.phase = (f.phase + 1) as 2 | 3;
    if (b.reshield) f.shield = f.shieldMax;
    if (b.calls) callIn(g, f, b.calls.who, b.calls.burst);
    if (b.reviewers) {
      const door = g.board.door;
      const who = f.phase === 2 ? b.reviewers.two : b.reviewers.three;
      spawnFoe(g, who, door ?? f.track, door !== null ? 0 : f.d - 1.2, true, b.reviewers.hp * g.light);
    }
    g.emit({ t: 'phase', id: f.id, phase: f.phase, called: b.calls?.burst ?? 0 });
  }
}

/** The Consultant is gone, and nobody knows any more what they were doing here. */
export function collapse(g: Game, f: Foe): void {
  const c = COLLEAGUES[f.k].boss!.cover!;
  g.cover = null;
  for (const o of g.s.foes) {
    if (o === f || o.gone || !g.onFloor(o)) continue;
    o.hp = Math.min(o.hp, o.max * c.hpLeft);
    o.stunT = Math.max(o.stunT, c.stun);
  }
  g.emit({ t: 'collapse', id: f.id });
}
