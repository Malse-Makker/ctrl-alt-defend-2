// Colleagues: walking, what they do to the towers around them, and reaching your desk.
import { COLLEAGUES } from '../data/colleagues';
import { DT } from '../economy';
import type { Game } from '../game';
import { hyp } from '../math';
import { trackAt } from '../path';
import type { Foe, Tower } from '../state';
import { hazardPace } from './hazards';
import { damage, killed, sing } from './towers';

/** How far in front of a barrier people stop. */
const BAR_GAP = 0.3;
/** And in front of a lane with cars, or a closed door. */
const CROSS_GAP = { car: 1.35, door: 0.7 };
/** Close enough to catch somebody's song. */
const HUM_R = 0.8;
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
    aura: 1,
    haste: 1,
    stunT: 0,
    stunTakes: 1,
    stunFall: 1,
    stunRest: 0,
    vul: 0,
    vulT: 0,
    bleed: 0,
    bleedT: 0,
    bleedBy: 0,
    worm: 0,
    wait: 0,
    wind: 1,
    exposed: false,
    shownUntil: 0,
    shown: false,
    gateT: 0,
    buzz: 0,
    buzzBy: 1,
    phase: 1,
    callT: 4,
    actT: def.boss?.cry?.every ?? def.boss?.smoke?.every ?? def.heal?.every ?? 0,
    gone: false,
  };
  g.s.foes.push(f);
  g.emit({ t: 'spawn', id: f.id, k });
  return f;
}

export function stun(f: Foe, time: number, from: Tower, takes = 1): boolean {
  const def = COLLEAGUES[f.k];
  if (def.onlyFears && def.onlyFears !== from.k) return false;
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
  if (COLLEAGUES[f.k].onlyFears || time <= 0) return;
  if (f.slowT <= 0 || mult <= f.slow) f.slow = mult;
  f.slowT = Math.max(f.slowT, time);
}

export function pushBack(g: Game, f: Foe, tiles: number): void {
  f.d = Math.max(0, f.d - tiles * (COLLEAGUES[f.k].boss ? 0.2 : 1));
  trackAt(g.board.tracks[f.track], f.d, at);
  f.x = at.x;
  f.y = at.y;
}

function pace(f: Foe, floor: number): number {
  if (f.stunT > 0 || f.wait) return 0;
  const def = COLLEAGUES[f.k];
  let v = def.speed;
  if (!def.onlyFears) v *= f.aura * (f.slowT > 0 ? f.slow : 1);
  if (def.boss && f.phase >= 3) v *= def.boss.hurry;
  return v * f.haste * f.wind * floor * (f.buzz > 0 ? f.buzzBy : 1);
}

function leak(g: Game, f: Foe): void {
  f.gone = true;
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
  const floor = hazardPace(g);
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
    if (f.bleedT > 0) {
      f.bleedT -= DT;
      const by = g.tower(f.bleedBy);
      damage(g, f, f.bleed * DT, { by, hit: false, box: f.worm === 2 });
      if (f.gone) {
        killed(g, f, 0, by);
        continue;
      }
      if (f.worm && g.s.tick % 10 === f.id % 10) {
        for (const o of g.s.foes) if (!o.gone && o.bleedT <= 0 && !COLLEAGUES[o.k].onlyFears && hyp(o.x - f.x, o.y - f.y) <= HUM_R) sing(o, f.bleed, f.bleedT, f.bleedBy, f.worm);
      }
      if (f.bleedT <= 0) f.bleed = f.worm = 0;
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
      // In the lift everybody is equally fast.
      f.d = Math.min(ride.to, f.d + ((ride.to - ride.from) / ride.time) * DT);
      trackAt(track, f.d, at);
      f.x = at.x;
      f.y = at.y;
      f.dx = at.dx;
      f.dy = at.dy;
      continue;
    }
    const legsGo = pace(f, floor);
    const belt = g.board.belt(f.track, f.d);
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
    for (const b of g.s.bars) {
      if (b.track !== f.track || b.hp <= 0) continue;
      const stop = b.d - BAR_GAP;
      if (f.d > stop + 1e-6 || next <= stop) continue;
      // A keyboard across the walkway: kick it until it gives.
      next = Math.max(f.d, stop);
      b.hp -= (def.boss ? 25 : Math.max(1, def.focus)) * DT;
      if (b.thorns > 0) {
        const by = g.tower(b.by);
        damage(g, f, b.thorns * DT, { by, hit: false, box: true });
        if (f.gone) {
          killed(g, f, 0, by);
          break;
        }
      }
    }
    if (f.gone) continue;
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

interface Ring {
  x: number;
  y: number;
  r: number;
  f: number;
  id: number;
}

/** Everything that works by standing near something. Worked out again every tick. */
export function stepAuras(g: Game): void {
  const s = g.s;
  const slows: Ring[] = [];
  const buffs: Ring[] = [];
  const quietZones: Ring[] = [];
  for (const t of s.towers) {
    const st = g.stats(t);
    if (st.silenceProof) quietZones.push({ x: t.x, y: t.y, r: st.range, f: 1, id: t.id });
    // A quiet tower does nothing, and that includes helping.
    if (t.quiet) continue;
    if (st.slowAura < 1) slows.push({ x: t.x, y: t.y, r: st.range, f: st.slowAura, id: t.id });
    if (st.buffRate < 1) buffs.push({ x: t.x, y: t.y, r: st.range, f: st.buffRate, id: t.id });
  }

  const hurry: Foe[] = [];
  const talkers: Foe[] = [];
  const nags: Foe[] = [];
  let consultant: Foe | null = null;
  let manager: Foe | null = null;
  g.noCoffee = false;
  for (const f of s.foes) {
    const def = COLLEAGUES[f.k];
    if (def.silence && f.stunT <= 0) talkers.push(f);
    const b = def.boss;
    if (!b) continue;
    if (b.blocksCoffee && g.onFloor(f)) g.noCoffee = true;
    if (b.haste) hurry.push(f);
    if (b.nag && f.phase >= b.nag.from) nags.push(f);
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
    let aura = 1;
    for (const a of slows) if (a.f < aura && hyp(f.x - a.x, f.y - a.y) <= a.r) aura = a.f;
    f.aura = aura;
    let h = g.rush;
    for (const b of hurry) {
      const hz = COLLEAGUES[b.k].boss!.haste!;
      if (b !== f && hyp(f.x - b.x, f.y - b.y) <= hz.r) h = Math.max(h, hz.mult);
    }
    if (g.cover && !COLLEAGUES[f.k].boss) h = Math.max(h, g.cover.haste);
    f.haste = h;
  }

  const offline = g.hazardOf('nointernet') !== null;
  let givers = false;
  for (const t of s.towers) {
    let rate = 1;
    for (const b of buffs) if (b.id !== t.id && b.f < rate && hyp(t.x - b.x, t.y - b.y) <= b.r) rate = b.f;
    for (const n of nags) {
      const nag = COLLEAGUES[n.k].boss!.nag!;
      if (hyp(t.x - n.x, t.y - n.y) <= nag.r && g.noticed(n, t)) rate *= nag.mult;
    }
    t.rate = rate;
    if (t.hush > 0) t.hush = Math.max(0, t.hush - DT);
    if (t.mop > 0) t.mop = Math.max(0, t.mop - DT);
    const was = t.quiet;
    t.quiet = null;
    if (s.stuck && s.stuck.tx === t.tx && s.stuck.ty === t.ty) t.quiet = 'phone';
    else if (s.audit && s.audit.k === t.k && g.time < s.audit.until) t.quiet = 'audit';
    else if (g.role(t) !== 'economy') {
      const proof = quietZones.some((q) => q.id === t.id);
      if (
        talkers.length &&
        !quietZones.some((q) => hyp(q.x - t.x, q.y - t.y) <= q.r) &&
        talkers.some((f) => hyp(f.x - t.x, f.y - t.y) <= COLLEAGUES[f.k].silence! && g.onFloor(f) && g.noticed(f, t))
      )
        t.quiet = 'chat';
      else if (t.hush > 0 && !proof) t.quiet = 'cry';
      else if (offline && g.sort(t) === 'digital' && !s.hazard.solved.includes(t.owner)) t.quiet = 'net';
    }
    if (!was !== !t.quiet && (g.role(t) === 'economy' || t.k === 'copier')) givers = true;
  }
  if (givers) g.stale();
}
