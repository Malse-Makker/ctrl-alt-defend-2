// The thing that happens on a floor now and then: the projector, lunch, the phone, the alarm.
import { T } from '../board';
import type { Game } from '../game';
import { DT, TICK_RATE } from '../economy';
import { trackAt } from '../path';
import type { Check } from '../state';
import { parseWave } from '../waves';

/** Is there something this player has to do? */
export function hazardOpen(g: Game, player: number): boolean {
  const kind = g.level.hazard?.kind;
  const asks = kind === 'projector' || kind === 'nointernet' || kind === 'form' || kind === 'phone' || kind === 'pizza';
  return asks && g.s.hazard.on && !g.s.hazard.solved.includes(player);
}

/** How fast everyone walks because of it: 1 is normal, 0 is standing still. */
export function hazardPace(g: Game): number {
  const fire = g.hazardOf('firealarm');
  if (fire) return g.time < g.s.hazard.until - fire.rush ? 0 : fire.haste;
  return g.hazardOf('lunch')?.haste ?? 1;
}

function close(g: Game): void {
  const h = g.s.hazard;
  h.on = false;
  h.next = g.time + g.level.hazard!.every;
  h.warned = false;
  h.tx = h.ty = -1;
  g.stale();
  g.emit({ t: 'hazard', kind: g.level.hazard!.kind, on: false, until: g.time });
}

function bonus(g: Game, player: number, reward: number): number {
  const n = g.earnFor(player, reward + Math.max(0, Math.ceil(g.s.hazard.until - g.time)));
  g.s.totals.fromBonus += n;
  return n;
}

/** The projector is straight, the cable is in, the form is signed. */
export function solve(g: Game, player: number): Check {
  const h = g.level.hazard;
  if (!g.s.hazard.on || !h || (h.kind !== 'projector' && h.kind !== 'nointernet' && h.kind !== 'form')) return { ok: false, why: 'There is nothing to fix right now.' };
  if (g.s.hazard.solved.includes(player)) return { ok: false, why: 'You already did your part.' };
  g.s.hazard.solved.push(player);
  const n = bonus(g, player, h.reward);
  g.emit({ t: 'solved', player, n });
  if (g.s.hazard.solved.length >= g.s.players) close(g);
  return { ok: true, cost: -n };
}

export function answerPhone(g: Game, player: number, hang: boolean): Check {
  const h = g.hazardOf('phone');
  if (!h) return { ok: false, why: 'Nothing is ringing.' };
  const { tx, ty } = g.s.hazard;
  const n = hang ? bonus(g, player, h.reward) : 0;
  if (!hang) g.s.stuck = { tx, ty, until: g.time + h.stuck };
  g.emit({ t: 'phone', tx, ty, hung: hang, n });
  close(g);
  return { ok: true, cost: -n };
}

export function takePizza(g: Game, player: number): Check {
  const h = g.hazardOf('pizza');
  if (!h) return { ok: false, why: 'There is no pizza. There never is.' };
  const { tx, ty } = g.s.hazard;
  const n = bonus(g, player, h.reward);
  g.s.glow = { x: tx + 0.5, y: ty + 0.5, r: h.r, until: g.time + h.light };
  g.emit({ t: 'pizza', tx, ty, player, n });
  close(g);
  return { ok: true, cost: -n };
}

export function stepHazard(g: Game): void {
  const def = g.level.hazard;
  if (!def || g.s.mode === 'bossrush') return;
  const h = g.s.hazard;
  if (h.on) {
    if (g.time < h.until) return;
    // Nobody picked up: that desk is stuck on the call.
    if (def.kind === 'phone') g.s.stuck = { tx: h.tx, ty: h.ty, until: g.time + def.stuck };
    close(g);
    return;
  }
  const warn = def.kind === 'projector' || def.kind === 'blinds' ? def.warn : 0;
  if (warn && !h.warned && g.time >= h.next - warn) {
    h.warned = true;
    g.emit({ t: 'warn', kind: def.kind, at: h.next });
  }
  if (g.time < h.next) return;
  const later = (): void => {
    h.next = g.time + def.every;
  };
  const b = g.board;
  if (def.kind === 'smoke' || def.kind === 'overheat') {
    for (let i = 0; i < def.clouds; i++) {
      const t = b.tracks[i % b.routes];
      let p = trackAt(t, g.between(t.len * 0.1, t.len * 0.9));
      // The racks only smoke inside the server room.
      for (let k = 0; k < 8 && def.kind === 'overheat' && !b.has(Math.floor(p.x), Math.floor(p.y), T.closed); k++) p = trackAt(t, g.between(0, t.len));
      g.s.clouds.push({ x: p.x, y: p.y, r: def.r, reach: def.reach, life: def.time });
    }
  }
  if (def.kind === 'lunch') {
    // No lunch while the boss is in: the day should be able to end.
    if (g.s.wave >= g.waves.total) return later();
    const track = Math.max(0, g.s.wave - 1) % b.routes;
    let at = 0;
    for (const w of parseWave(def.swarm)) {
      for (let i = 0; i < w.n; i++) {
        g.s.queue.push({ at: g.s.tick + Math.round(at * TICK_RATE), who: w.who, track, hp: 1 });
        at += w.gap;
      }
    }
    g.s.queue.sort((a, c) => a.at - c.at);
  }
  if (def.kind === 'pizza') {
    const free: [number, number][] = [];
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!(b.at(x, y) & (T.block | T.walk | T.nobuild)) && !g.towerAt(x, y) && b.walkDistance(x + 0.5, y + 0.5) < 2) free.push([x, y]);
    if (!free.length) return later();
    [h.tx, h.ty] = g.pick(free);
  }
  if (def.kind === 'phone') {
    // It rings on a desk with something on it, if there is one: that is where it hurts.
    const free = b.flex.map((i) => [i % b.w, Math.floor(i / b.w)] as const).filter(([x, y]) => !(g.s.stuck && g.s.stuck.tx === x && g.s.stuck.ty === y));
    const busy = free.filter(([x, y]) => g.towerAt(x, y));
    const pool = busy.length ? busy : free;
    if (!pool.length) return later();
    [h.tx, h.ty] = g.pick(pool);
  }
  h.on = true;
  h.until = g.time + (def.kind === 'firealarm' ? def.freeze + def.rush : def.time) - DT / 2;
  h.solved = [];
  g.stale();
  g.emit({ t: 'hazard', kind: def.kind, on: true, until: h.until });
}
