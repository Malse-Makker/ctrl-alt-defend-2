// Colleagues: walking, what they do to the towers around them, and reaching your desk.
import { COLLEAGUES } from '../data/colleagues';
import { CAT_NAP, DT, TICK_RATE } from '../economy';
import type { Game } from '../game';
import { hyp } from '../math';
import { trackAt } from '../path';
import type { Foe, Tower } from '../state';
import { hazardPace } from './hazards';

/** How far people stop in front of a lane with cars, or a closed door. */
const CROSS_GAP = { car: 1.35, door: 0.7 };
/** Tiles a second after the bell. */
const LIFT_V = 8;
/** Tiles a second for somebody who has just been given another date. */
const BACK_V = 3.4;
const at = { x: 0, y: 0, dx: 1, dy: 0 };

export function spawnFoe(g: Game, k: string, track: number, d: number, extra: boolean, hpMult = 1): Foe {
  const def = COLLEAGUES[k];
  if (!def) throw new Error(`Unknown colleague: ${k}`);
  const t = g.board.tracks[track];
  const here = Math.max(0, Math.min(t.len - 0.01, d));
  trackAt(t, here, at);
  const heavier = def.boss && g.s.mode === 'career' ? (g.level.bossHp ?? 1) : 1;
  const hp = Math.round(def.hp * hpMult * heavier * 100) / 100;
  const shield = Math.round((def.shield ?? 0) * hpMult * 100) / 100;
  const f: Foe = {
    id: g.s.nextId++,
    k,
    hp,
    max: hp,
    shield,
    shieldMax: shield,
    track,
    d: here,
    x: at.x,
    y: at.y,
    dx: at.dx,
    dy: at.dy,
    extra,
    born: g.s.tick,
    slow: 1,
    slowT: 0,
    haste: 1,
    stunT: 0,
    stunTakes: 1,
    stunFall: 1,
    stunRest: 0,
    vul: 0,
    vulT: 0,
    wait: 0,
    had: [],
    back: -1,
    sent: 0,
    wind: 1,
    fed: false,
    exposed: false,
    shownUntil: 0,
    shown: false,
    gateT: 0,
    buzz: 0,
    buzzBy: 1,
    awake: false,
    phase: 1,
    callT: 4,
    actT: def.boss?.cry?.every ?? def.boss?.smoke?.every ?? def.boss?.swap?.every ?? def.boss?.bell?.every ?? def.boss?.post?.every ?? def.boss?.copy?.every ?? def.heal?.every ?? 0,
    lift: 0,
    twin: 0,
    gone: false,
  };
  g.s.foes.push(f);
  g.emit({ t: 'spawn', id: f.id, k });
  return f;
}

export function stun(f: Foe, time: number, takes = 1): boolean {
  const def = COLLEAGUES[f.k];
  const t = time * (def.stunShare ?? 1) * f.stunFall;
  if (t <= 0.02) return false;
  f.stunTakes = f.stunT > 0 ? Math.max(f.stunTakes, takes) : takes;
  f.stunT = Math.max(f.stunT, t);
  // Bosses get used to it; anybody else stops every single time.
  if (def.boss) f.stunFall = Math.max(0.15, f.stunFall * 0.5);
  f.stunRest = 5;
  return true;
}

export function slow(f: Foe, mult: number, time: number): void {
  if (time <= 0) return;
  if (f.slowT <= 0 || mult <= f.slow) f.slow = mult;
  f.slowT = Math.max(f.slowT, time);
}

export function pushBack(g: Game, f: Foe, tiles: number): void {
  const def = COLLEAGUES[f.k];
  f.d = Math.max(0, f.d - tiles * (def.boss ? 0.2 : def.wheels ? 2 : 1));
  trackAt(g.board.tracks[f.track], f.d, at);
  f.x = at.x;
  f.y = at.y;
}

function pace(f: Foe, floor: number): number {
  if (f.stunT > 0 || f.wait) return 0;
  const def = COLLEAGUES[f.k];
  let v = def.speed;
  if (f.slowT > 0) v *= f.slow;
  if (def.wakes && f.awake) v *= def.wakes;
  if (def.boss && f.phase >= 3) v *= def.boss.hurry;
  return v * f.haste * f.wind * floor * (f.buzz > 0 ? f.buzzBy : 1);
}

function leak(g: Game, f: Foe): void {
  f.gone = true;
  // The cat on your desk. Whoever sees her forgets what they came for. Bosses do not like cats.
  if (g.s.tick >= g.s.catAt && !COLLEAGUES[f.k].boss) {
    g.s.catAt = g.s.tick + Math.round((g.twist?.nap ?? CAT_NAP) * TICK_RATE);
    g.s.totals.cat++;
    g.emit({ t: 'cat', id: f.id, k: f.k, x: f.x, y: f.y });
    return;
  }
  const lost = COLLEAGUES[f.k].focus;
  const t = g.s.totals;
  g.s.focus = Math.max(0, g.s.focus - lost);
  t.leaks[f.k] = (t.leaks[f.k] ?? 0) + 1;
  t.lost[f.k] = (t.lost[f.k] ?? 0) + lost;
  if (!t.firstLeak) t.firstLeak = g.s.wave;
  g.emit({ t: 'leak', id: f.id, k: f.k, focus: lost });
  if (g.s.focus <= 0) g.finish('burnout');
}

export function stepFoes(g: Game): void {
  const floor = hazardPace(g) * (g.twist?.speed ?? 1);
  for (const f of g.s.foes) {
    if (f.gone) continue;
    const def = COLLEAGUES[f.k];
    if (f.stunT > 0) f.stunT = Math.max(0, f.stunT - DT);
    else if ((f.stunRest -= DT) <= 0) {
      f.stunRest = 0;
      f.stunFall = 1;
    }
    if (f.slowT > 0) f.slowT = Math.max(0, f.slowT - DT);
    if (f.buzz > 0) f.buzz = Math.max(0, f.buzz - DT);
    if (f.vulT > 0 && (f.vulT -= DT) <= 0) f.vul = f.vulT = 0;
    if (f.back >= 0) {
      // Reading the calendar on the way back. Whoever stands still for a moment goes on after it.
      if (f.stunT <= 0) f.d = Math.max(f.back, f.d - BACK_V * DT);
      trackAt(g.board.tracks[f.track], f.d, at);
      f.x = at.x;
      f.y = at.y;
      f.dx = -at.dx;
      f.dy = -at.dy;
      if (f.d <= f.back) f.back = -1;
      continue;
    }
    if (def.heal && g.onFloor(f) && f.stunT <= 0 && (f.actT -= DT) <= 0) {
      f.actT = def.heal.every;
      let n = 0;
      for (const o of g.s.foes) {
        if (o === f || o.gone || o.hp >= o.max || COLLEAGUES[o.k].boss || hyp(o.x - f.x, o.y - f.y) > def.heal.r) continue;
        o.hp = Math.min(o.max, o.hp + def.heal.hp * (f.max / def.hp));
        n++;
      }
      if (n) g.emit({ t: 'heal', id: f.id, r: def.heal.r, n });
    }
    if (f.gateT > 0) {
      f.gateT = Math.max(0, f.gateT - DT);
      continue;
    }
    const track = g.board.tracks[f.track];
    const ride = track.rides.find((r) => f.d >= r.from && f.d < r.to);
    if (ride) {
      // Stuck: whoever is inside waits as well.
      if (g.board.crossings.some((c) => c.track === f.track && c.def.kind === 'door' && Math.abs(c.d - ride.from) < 1 && g.shut(c.def))) continue;
      // In the lift everybody is equally fast.
      f.d = Math.min(ride.to, f.d + ((ride.to - ride.from) / ride.time) * DT);
      trackAt(track, f.d, at);
      f.x = at.x;
      f.y = at.y;
      f.dx = at.dx;
      f.dy = at.dy;
      continue;
    }
    const going = f.lift > 0 && f.stunT <= 0;
    const legsGo = going ? LIFT_V : pace(f, floor);
    if (going) f.lift = Math.max(0, f.lift - LIFT_V * DT);
    const belt = going ? 0 : g.board.belt(f.track, f.d) * g.beltWay();
    // A moving floor carries you even when you stand still. Walking against it you always win a little.
    const v = belt ? (legsGo > 0 ? Math.max(legsGo * 0.3, legsGo + belt) : belt) : legsGo;
    let next = Math.max(0, f.d + v * DT);
    for (const gate of g.board.gates) {
      if (gate.track !== f.track || f.d >= gate.d || next < gate.d || f.id % gate.of !== gate.nr) continue;
      next = gate.d;
      f.gateT = gate.hold;
      if (gate.buzz) {
        f.buzz = gate.buzz.time;
        f.buzzBy = gate.buzz.mult;
      }
      g.emit({ t: 'gate', id: f.id, x: gate.x, y: gate.y, cup: !!gate.buzz });
    }
    for (const c of g.board.crossings) {
      if (c.track !== f.track || !g.shut(c.def)) continue;
      const stop = c.d - CROSS_GAP[c.def.kind];
      if (f.d <= stop + 1e-6 && next > stop) next = Math.max(f.d, stop);
    }
    f.d = next;
    if (f.d >= track.len) {
      leak(g, f);
      continue;
    }
    trackAt(track, f.d, at);
    f.x = at.x;
    f.y = at.y;
    f.dx = at.dx;
    f.dy = at.dy;
  }
}

/** On one of the eight tiles around it. */
export const nextTo = (a: Pick<Tower, 'id' | 'tx' | 'ty'>, b: Pick<Tower, 'id' | 'tx' | 'ty'>): boolean => a.id !== b.id && Math.abs(a.tx - b.tx) <= 1 && Math.abs(a.ty - b.ty) <= 1;

/** Everything that works by standing near something. Worked out again every tick. */
export function stepAuras(g: Game): void {
  const s = g.s;
  const calm: Tower[] = [];
  for (const t of s.towers) {
    const st = g.stats(t);
    if (st.near?.calm) calm.push(t);
  }

  const hurry: Foe[] = [];
  const nerds: Foe[] = [];
  const nags: Foe[] = [];
  let consultant: Foe | null = null;
  let manager: Foe | null = null;
  g.noCoffee = false;
  for (const f of s.foes) {
    const def = COLLEAGUES[f.k];
    if (def.reboots && f.stunT <= 0 && !f.wait) nerds.push(f);
    if (def.haste) hurry.push(f);
    const b = def.boss;
    if (!b) continue;
    if (b.blocksCoffee && g.onFloor(f)) g.noCoffee = true;
    if (b.nag) nags.push(f);
    if (!g.onFloor(f)) continue;
    if (b.cover && !consultant) consultant = f;
    if (b.rush && !manager) manager = f;
  }
  g.rush = 1;
  if (manager) {
    const r = COLLEAGUES[manager.k].boss!.rush!;
    manager.actT += DT;
    g.rush = Math.min(r.max, 1 + manager.actT * r.perSec);
  }
  const c = consultant ? COLLEAGUES[consultant.k].boss!.cover! : null;
  g.cover = c ? { taken: consultant!.phase >= 3 ? c.taken3 : c.taken, haste: c.haste } : null;

  for (const f of s.foes) {
    let h = g.rush;
    for (const b of hurry) {
      const hz = COLLEAGUES[b.k].haste!;
      if (b !== f && hyp(f.x - b.x, f.y - b.y) <= hz.r) h = Math.max(h, hz.mult);
    }
    if (g.cover && !COLLEAGUES[f.k].boss) h = Math.max(h, g.cover.haste);
    f.haste = h;
  }

  const offline = g.hazardOf('nointernet') !== null;
  let givers = false;
  for (const t of s.towers) {
    let rate = 1;
    for (const n of nags) {
      const nag = COLLEAGUES[n.k].boss!.nag!;
      if (hyp(t.x - n.x, t.y - n.y) <= nag.r && g.noticed(n, t)) rate *= nag.mult;
    }
    t.rate = rate;
    if (t.hush > 0) t.hush = Math.max(0, t.hush - DT);
    if (t.mop > 0) t.mop = Math.max(0, t.mop - DT);
    if (t.wrap > 0 && (t.wrap = Math.max(0, t.wrap - DT)) === 0) g.emit({ t: 'unwrap', by: t.id, player: -1, n: 0 });
    const was = t.quiet;
    t.quiet = null;
    const undisturbed = calm.some((q) => q === t || nextTo(q, t));
    if (t.wrap > 0) t.quiet = 'parcel';
    else if (s.stuck && s.stuck.tx === t.tx && s.stuck.ty === t.ty) t.quiet = 'phone';
    else if (s.audit && s.audit.k === t.k && g.time < s.audit.until) t.quiet = 'audit';
    else if (g.role(t) !== 'economy') {
      if (
        nerds.length &&
        g.sort(t) === 'digital' &&
        !undisturbed &&
        nerds.some((f) => hyp(f.x - t.x, f.y - t.y) <= COLLEAGUES[f.k].reboots! && g.onFloor(f) && g.noticed(f, t))
      )
        t.quiet = 'off';
      else if (t.hush > 0 && !undisturbed) t.quiet = 'cry';
      else if (offline && g.sort(t) === 'digital' && !s.hazard.solved.includes(t.owner)) t.quiet = 'net';
    }
    if (!was !== !t.quiet && g.stats(t).near) givers = true;
  }
  if (givers) g.stale();
}
