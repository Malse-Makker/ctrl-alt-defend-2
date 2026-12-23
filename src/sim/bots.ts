// Players made of arithmetic. tools/balance.ts lets them play every level a few times; the tests use
// them to keep the difficulty where it should be, and the title screen lets one play in the background.
import { DIRS, T, inLane } from './board';
import { COLLEAGUES, weight } from './data/colleagues';
import type { LevelDef } from './data/level-types';
import { TOWERS, pathBlock, type TowerDef } from './data/towers';
import { DT, TICK_RATE } from './economy';
import { Game, type Options } from './game';
import type { State, Tower } from './state';
import { CHAIR_R, canCopy, computeStats, needsSight, type Stats } from './stats';
import { trackAt } from './path';
import { answerPhone, hazardOpen, solve, takePizza } from './systems/hazards';
import { DRAWER_R, drawers } from './systems/towers';

export interface Bot {
  name: string;
  /** Called once before the first wave and then every second. */
  act(g: Game, first: boolean): void;
}

export interface BotResult {
  bot: string;
  won: boolean;
  stars: number;
  focus: number;
  wave: number;
  firstLeak: number;
  seconds: number;
  earned: number;
  left: number;
  lost: Record<string, number>;
  build: string;
}

// ------------------------------------------------------------------ where to put things

interface Spot {
  tx: number;
  ty: number;
  cover: number;
  /** The same for each walkway. */
  per?: number[];
}

/** Tiles that take this tower, best view of the walkway first. */
export function spotsFor(g: Game, k: string, range = TOWERS[k].base.range): Spot[] {
  const out: Spot[] = [];
  const def = TOWERS[k];
  const sight = needsSight(def);
  if (def.role === 'copy') {
    for (let ty = 0; ty < g.board.h; ty++) {
      for (let tx = 0; tx < g.board.w; tx++) {
        if (g.tileWhy(k, tx, ty) || g.towerAt(tx, ty)) continue;
        const dir = g.neighbour(tx, ty);
        const o = dir < 0 ? undefined : g.towerAt(tx + DIRS[dir][0], ty + DIRS[dir][1]);
        if (!o || o.k === 'speaker') continue;
        const st = g.stats(o);
        out.push({ tx, ty, cover: o.spent * Math.min(1, g.board.cover(tx, ty, st.range, { sight: g.aims(o.k, o), anywhere: st.global }).tiles / 4) });
      }
    }
    return out.sort((a, b) => b.cover - a.cover || a.ty - b.ty || a.tx - b.tx);
  }
  for (let ty = 0; ty < g.board.h; ty++) {
    for (let tx = 0; tx < g.board.w; tx++) {
      if (g.tileWhy(k, tx, ty) || g.towerAt(tx, ty)) continue;
      const reach = def.base.global ? 99 : range * (g.isDark(tx, ty) ? 0.6 : 1) * (g.board.has(tx, ty, T.raised) ? 1.25 : 1);
      const c = g.board.cover(tx, ty, reach, { sight, anywhere: def.base.global });
      let less = 1;
      if (def.role === 'drawer' || def.role === 'chair') {
        const n = laneTiles(g, tx, ty, reach, 1, def.role === 'chair' ? CHAIR_R : DRAWER_R);
        if (n > 0) out.push({ tx, ty, cover: n, per: c.per });
        continue;
      }
      if (def.role === 'cord') {
        if (c.tiles > 0) out.push({ tx, ty, cover: g.bestCord(tx, ty, reach).trips * 2.2, per: c.per });
        continue;
      }
      if (def.role === 'fan') {
        const w = g.bestWind(tx, ty, reach).tiles;
        if (w > 0) out.push({ tx, ty, cover: w, per: c.per });
        continue;
      }
      if (g.board.has(tx, ty, T.cold)) less *= 0.5;
      if (def.damageClass === 'digital' && g.board.has(tx, ty, T.badwifi)) less *= 0.6;
      out.push({ tx, ty, cover: c.tiles * less, per: c.per.map((n) => n * less) });
    }
  }
  return out.sort((a, b) => b.cover - a.cover || a.ty - b.ty || a.tx - b.tx);
}

function farSpot(g: Game, k: string): Spot | null {
  let best: Spot | null = null;
  let far = -1;
  for (let ty = 0; ty < g.board.h; ty++) {
    for (let tx = 0; tx < g.board.w; tx++) {
      if (!g.canPlace(k, tx, ty).ok) continue;
      const d = g.board.walkDistance(tx + 0.5, ty + 0.5);
      if (d > far) {
        far = d;
        best = { tx, ty, cover: 0 };
      }
    }
  }
  return best;
}

// ------------------------------------------------------------------ what is it worth

interface Need {
  /** Average number of people within reach of one shot. */
  crowd: number;
  /** Parts of the HP on its way that is boxed, hidden, or boss. */
  box: number;
  hidden: number;
  boss: number;
  /** HP of a typical colleague: light hits on heavy people are fine, heavy hits on light ones are waste. */
  hp: number;
}

function ahead(g: Game): Need {
  let hp = 0;
  let n = 0;
  let box = 0;
  let hidden = 0;
  let boss = 0;
  let time = 0;
  let peakBox = 0;
  let peakHidden = 0;
  for (let i = g.s.wave; i < Math.min(g.s.wave + 4, g.waves.total); i++) {
    const before = { hp, box, hidden };
    for (const w of g.waves.wave(i)) {
      const d = COLLEAGUES[w.who];
      const h = weight(w.who) * w.n * (w.hp ?? 1);
      hp += h;
      n += w.n;
      time += w.n * w.gap;
      if (d.box) box += h;
      if (d.hidden) hidden += h;
      if (d.boss) boss += h;
    }
    peakBox = Math.max(peakBox, (box - before.box) / Math.max(1, hp - before.hp));
    peakHidden = Math.max(peakHidden, (hidden - before.hidden) / Math.max(1, hp - before.hp));
  }
  if (!hp) return { crowd: 1, box: 0, hidden: 0, boss: 0, hp: 8 };
  return { crowd: Math.min(5, 0.9 + (n / Math.max(1, time)) * 0.9), box: Math.max(box / hp, peakBox * 0.7), hidden: Math.max(hidden / hp, peakHidden * 0.8), boss: boss / hp, hp: hp / n };
}

/** Tiles of walkway in front of its drawers, or under the wheels. */
function laneTiles(g: Game, tx: number, ty: number, range: number, sides: Stats['sides'], wide = DRAWER_R): number {
  const { dir } = g.bestLane(tx, ty, range, wide);
  const lanes = drawers(dir, sides).map((d) => [d, g.board.lane(tx, ty, d, range)] as const);
  const p = { x: 0, y: 0, dx: 0, dy: 0 };
  let n = 0;
  for (const t of g.board.tracks.slice(0, g.board.routes)) for (let d = 0; d <= t.len; d += 0.25) if (lanes.some(([way, len]) => inLane(tx + 0.5, ty + 0.5, way, len, trackAt(t, d, p), wide))) n += 0.25;
  return n;
}

const EYES = new Set(['zone', 'trap', 'mortar', 'chair', 'drawer', 'cake', 'cord', 'fan']);

/** `blind`: nothing nearby shows the hidden ones yet, so a tower that does is worth a lot more here. */
function worth(def: TowerDef, s: Stats, cover: number, need: Need, blind = false): number {
  const crowd = need.crowd;
  let perHit = 0;
  const spill = Math.min(1, need.hp / Math.max(0.5, s.damage));
  const dmg = s.damage * (0.35 + 0.65 * spill) * (1 + (s.bossMult - 1) * need.boss);
  let hits = 1;
  // Somebody who stands still in front of it is easy work for all the others.
  const held = (time: number): number => time * 2.4 * (1 + (s.stunnedTakes - 1) * 0.8);
  switch (def.role) {
    case 'damage': {
      hits = Math.min(s.targets, crowd * 1.3);
      hits += Math.min(s.splash, (crowd - 1) * 0.6);
      if (s.aoe > 0) hits += (crowd - 1) * s.aoe * 0.8;
      hits += Math.min(s.bounce, Math.ceil(crowd)) * 0.7;
      if (s.everyone) hits = crowd * s.range * 0.75;
      perHit = (dmg * hits) / s.interval;
      if (s.global) perHit += (held(s.stunOnHit) * Math.min(s.targets, crowd)) / s.interval / 2;
      break;
    }
    case 'zone':
      perHit = s.dot * crowd * (s.clothes ? 1.35 : 1);
      if (s.pop) perHit += (Math.min(need.hp, s.pop.damage) * (0.35 + 0.65 * Math.min(1, need.hp / s.pop.damage)) * crowd + held(s.pop.stun ?? 0)) / s.pop.every;
      break;
    case 'trap':
      perHit = (dmg * s.pierce * s.piles * 0.55) / s.interval;
      cover = Math.min(cover, 3);
      break;
    case 'drawer':
      perHit = (dmg * crowd * 1.4) / s.interval + (s.knockback * 1.6) / s.interval;
      break;
    case 'cake': {
      // Everybody in one place, for as long as there is cake.
      const time = Math.min(s.cakeTime, s.slices / (crowd * 3)) * (s.double ? 2 : 1);
      perHit = (time * (4 + s.candles) * crowd * (1 + (s.stunnedTakes - 1) * 0.6) + Math.min(need.hp, s.bang) * crowd * 1.5) / (s.interval + time);
      cover = 4;
      break;
    }
    case 'chair':
      perHit = (dmg * Math.min(s.bumps, crowd * 3 * (s.wide > 0.6 ? 1.4 : 1)) * (s.rollBack ? 1.5 : 1)) / (s.interval + 1.5);
      cover = 4;
      break;
    case 'mortar':
      perHit = (dmg * crowd * s.aoe * 1.3 * (s.double ? 2 : 1)) / s.interval + (s.crater ? s.crater.dps * crowd * 0.6 : 0);
      cover = 4;
      break;
    case 'pulse':
      perHit = (held(s.stun) * 1.25 + s.vulnerable * 3 + s.knockback * 2) / s.interval;
      if (s.worm) perHit += Math.min(need.hp, s.worm.dps * s.worm.time) * crowd * 0.25;
      break;
    case 'queue':
      // One hit each, but they stand still for it.
      perHit = (dmg * Math.min(s.targets, crowd * 1.5)) / s.interval + s.seats * 0.5 * s.stunnedTakes + s.knockback * 0.5;
      perHit *= 1 - need.boss;
      cover = Math.min(cover, 3);
      break;
    case 'cord':
      perHit = (dmg * crowd * (s.party ? 1.5 : 1) * (s.rearm < 1 ? 1.2 : 1)) / 1.6 + held(s.stunOnHit) * 0.6;
      break;
    case 'fan':
      perHit = (1 - s.headwind) * 4 + s.dot * crowd * 1.3 + s.vulnerable * 1.5 + (s.gust ? (s.gust.tiles * 3) / s.gust.every : 0);
      break;
    case 'beam':
      perHit = s.dot * Math.min(s.targets, crowd * 1.2) * (1 + (Math.min(s.heatMax - 1, s.ramp * 3) * (0.5 + s.heatKept * 0.5 + need.boss)) ) * (1 + (s.bossMult - 1) * need.boss) + (s.slowOnHit ? 2 : 0);
      break;
    default:
      return 0;
  }
  // Holding people up is worth something too.
  if (s.stunOnHit > 0 && !s.global) perHit *= 1 + Math.min(0.6, s.stunOnHit);
  let v = perHit * cover;
  // The more of what is coming only opens to box breakers or eyes that see everything, the more those count.
  const eyes = s.seesHidden || EYES.has(def.role);
  v *= 1 - need.box * (s.breaksBoxes || s.pastBox ? -1.2 : 0.75);
  v *= 1 - need.hidden * (eyes ? (blind ? -9 : -1.5) : 0.7);
  return v;
}

interface Plan {
  cost: number;
  gain: number;
  buy(): boolean;
}

/**
 * Somebody who thinks before buying: looks at the next four waves, compares every tower and every
 * upgrade on what it adds per Coffee, and waits for the best one if it is worth it.
 */
export function thinker(o: { name: string; machines: number; saves: boolean }): Bot {
  const coverOf = new Map<string, number[]>();
  let spots = new Map<string, Spot[]>();
  let seen = '';
  // Saving up is for quiet times: after somebody got through, anything that helps now is better.
  let focus = 0;
  let calm = 0;
  return {
    name: o.name,
    act(g, first) {
      if (first) {
        coverOf.clear();
        seen = '';
        focus = g.s.focus;
        calm = 0;
      }
      if (g.s.focus < focus) calm = g.time + 20;
      focus = g.s.focus;
      const saves = o.saves && g.time > calm && g.s.towers.length > 1;
      const layout = `${g.s.towers.length},${g.s.cleared.length},${g.route(Math.max(1, g.s.wave))}`;
      if (layout !== seen) {
        spots = new Map();
        seen = layout;
      }
      for (let guard = 0; guard < 12; guard++) {
        const need = ahead(g);
        const plans: Plan[] = [];
        const mine = g.s.towers.filter((t) => t.owner === 0);
        const fighting = mine.filter((t) => TOWERS[t.k].role !== 'economy').length;
        const machines = mine.length - fighting;
        // With two busy entrances, the one with the least in front of it counts most.
        const held = g.board.tracks.map(() => 6);
        if (g.level.allDoors) for (const t of mine) coverPer(g, t, coverOf).forEach((n, i) => (held[i] += (n * (20 + t.spent)) / 20));
        const most = Math.max(...held);
        const pull = held.map((n) => Math.min(3, most / n));
        const useful = (c: Spot): number => (g.level.allDoors && c.per ? c.per.reduce((sum, n, i) => sum + n * pull[i], 0) : c.cover);
        const wavesLeft = Math.min(30, g.waves.total - g.s.wave);
        if (machines < o.machines && fighting >= 2 + machines * 2 && wavesLeft > 9 && g.shop.includes('coffee')) {
          const s = farSpot(g, 'coffee');
          if (s) {
            if (g.place('coffee', s.tx, s.ty).ok) continue;
          } else if (g.coffee() < g.price('coffee')) return;
        }
        for (const k of g.shop) {
          const def = TOWERS[k];
          if (def.role === 'economy') continue;
          if (def.role === 'copy' && !mine.some((t) => canCopy(TOWERS[t.k]) && t.spent > 90)) continue;
          if (def.special && g.copies(k, 0) > 0) continue;
          if (g.copies(k, 0) >= 4) continue;
          let list = spots.get(k);
          if (!list) spots.set(k, (list = spotsFor(g, k)));
          // One pair of eyes per stretch of walkway.
          const eyes = def.role === 'zone' || def.role === 'trap';
          const dark = (x: number, y: number): boolean => !mine.some((t) => ['zone', 'trap'].includes(TOWERS[t.k].role) && Math.hypot(t.tx - x, t.ty - y) < 5);
          if (g.level.allDoors) list = [...list].sort((a, b) => useful(b) - useful(a));
          const s = list.find((c) => {
            if (eyes && need.hidden > 0.1 && !dark(c.tx, c.ty) && list!.some((o) => o.cover > c.cover * 0.6 && dark(o.tx, o.ty))) return false;
            const chk = g.canPlace(k, c.tx, c.ty);
            return chk.ok || chk.why === 'Not enough Coffee.';
          });
          if (!s || s.cover <= 0) continue;
          const cost = g.price(k);
          const same = g.copies(k, 0);
          if (def.role === 'copy') {
            const o = g.towerAt(s.tx + DIRS[g.neighbour(s.tx, s.ty)][0], s.ty + DIRS[g.neighbour(s.tx, s.ty)][1])!;
            plans.push({ cost, gain: worth(TOWERS[o.k], g.stats(o), cover(g, o, coverOf), need) * 0.55, buy: () => g.place(k, s.tx, s.ty).ok });
            continue;
          }
          plans.push({ cost, gain: worth(def, computeStats(def, [0, 0, 0]), useful(s), need, eyes && dark(s.tx, s.ty)) * (def.base.global ? 0.4 : 1) * (same ? 0.9 : 1.15), buy: () => g.place(k, s.tx, s.ty).ok });
        }
        for (const t of mine) {
          const def = TOWERS[t.k];
          if (def.role === 'economy') {
            const p = t.tiers[0] < 2 ? 0 : -1;
            if (p < 0 || wavesLeft < 10 || fighting < 4) continue;
            plans.push({ cost: g.upgradePrice(t, p)!, gain: 4 * wavesLeft * 0.1, buy: () => g.upgrade(t.id, p).ok });
            continue;
          }
          if (def.role === 'copy') {
            const o = g.original(t);
            const base = o ? worth(TOWERS[o.k], g.stats(o), cover(g, o, coverOf), need) : 0;
            const step = t.tiers[0] < 4 ? 0 : -1;
            if (base && step === 0) plans.push({ cost: g.upgradePrice(t, 0)!, gain: base * [0.15, 0.2, 0.35, 0.9][t.tiers[0]], buy: () => g.upgrade(t.id, 0).ok });
            continue;
          }
          const now = worth(def, g.stats(t), cover(g, t, coverOf), need) * (def.base.global ? 0.4 : 1);
          for (let p = 0; p < 3; p++) {
            // Look a tier ahead, so a dull first step to a great third one still counts.
            let cost = 0;
            const tiers = [...t.tiers] as Tower['tiers'];
            for (let step = 0; step < 2; step++) {
              if (pathBlock(tiers, p)) break;
              tiers[p]++;
              cost += Math.round(def.paths[p].tiers[tiers[p] - 1].cost * g.s.costMult);
              const st = computeStats(def, tiers);
              const gain = worth(def, st, cover(g, t, coverOf) * Math.min(1.3, st.range / Math.max(0.1, computeStats(def, t.tiers).range)), need) * (def.base.global ? 0.4 : 1) - now;
              if (gain > 0) plans.push({ cost, gain, buy: () => g.upgrade(t.id, p).ok });
            }
          }
        }
        plans.sort((a, b) => b.gain / b.cost - a.gain / a.cost);
        const best = plans[0];
        if (!best) return;
        const pick = best.cost <= g.coffee() || saves ? best : plans.find((p) => p.cost <= g.coffee());
        if (!pick || pick.cost > g.coffee() || !pick.buy()) return;
      }
    },
  };
}

function coverPer(g: Game, t: Tower, memo: Map<string, number[]>): number[] {
  const def = TOWERS[t.k];
  const s = g.stats(t);
  const key = `${t.k},${t.tx},${t.ty},${Math.round(s.range * 10)},${s.sides},${g.s.cleared.length}`;
  let c = memo.get(key);
  if (c === undefined && (def.role === 'cord' || def.role === 'fan' || def.role === 'drawer')) {
    const n = def.role === 'drawer' ? laneTiles(g, t.tx, t.ty, s.range, s.sides) : def.role === 'cord' ? g.bestCord(t.tx, t.ty, s.range).trips * 2.2 : Math.max(0, g.bestWind(t.tx, t.ty, s.range).tiles) * (s.allRound ? 1.8 : 1);
    memo.set(key, (c = g.board.tracks.map((_, i) => (i ? 0 : n))));
  }
  if (c === undefined) memo.set(key, (c = g.board.cover(t.tx, t.ty, s.range, { sight: needsSight(def), anywhere: s.global }).per));
  return c;
}

const cover = (g: Game, t: Tower, memo: Map<string, number[]>): number => coverPer(g, t, memo).reduce((a, b) => a + b, 0);

/** Puts one tower down and watches. */
export const idle: Bot = {
  name: 'idle',
  act(g, first) {
    if (!first) return;
    const s = spotsFor(g, 'stapler').find((c) => g.canPlace('stapler', c.tx, c.ty).ok);
    if (s) g.place('stapler', s.tx, s.ty);
  },
};

/** Only ever buys more of the same, never an upgrade. */
export const spam: Bot = {
  name: 'spam',
  act(g) {
    while (g.coffee() >= g.price('stapler')) {
      const s = spotsFor(g, 'stapler').find((c) => g.canPlace('stapler', c.tx, c.ty).ok);
      if (!s || !g.place('stapler', s.tx, s.ty).ok) return;
    }
  },
};

/** First day: buys whatever is affordable, puts it somewhere sensible, upgrades now and then. */
export const beginner: Bot = {
  name: 'beginner',
  act(g, first) {
    // Looks up from the phone every four seconds.
    if (!first && Math.floor(g.time) % 4 !== 0) return;
    const fighters = g.shop.filter((k) => TOWERS[k].role !== 'economy' && TOWERS[k].role !== 'copy');
    const turn = g.s.towers.length + g.s.totals.upgrades;
    if (g.s.towers.length < 7 && (turn % 3 !== 2 || g.s.towers.length < 2)) {
      const k = fighters[(turn * 3 + (turn >> 1)) % fighters.length];
      const all = spotsFor(g, k).filter((c) => c.cover > 0);
      // A decent spot, not the best one.
      const s = all[Math.floor(all.length * 0.15) + (turn % 5)];
      if (s) g.place(k, s.tx, s.ty);
      return;
    }
    const t = g.s.towers[turn % Math.max(1, g.s.towers.length)];
    for (let p = 0; t && p < 3; p++) if (g.upgrade(t.id, (turn + p) % 3).ok) return;
  },
};

export const solid = (): Bot => thinker({ name: 'solid', machines: 1, saves: true });
export const greedy = (): Bot => thinker({ name: 'greedy', machines: 0, saves: false });

export const BOTS: Record<string, () => Bot> = { idle: () => idle, spam: () => spam, beginner: () => beginner, greedy, solid };

/** What any player does with a phone, a pizza or a crooked projector, a few seconds late. */
function chores(g: Game, late: number): void {
  if (!hazardOpen(g, 0) || g.s.hazard.until - g.time > late) return;
  const k = g.level.hazard!.kind;
  if (k === 'phone') answerPhone(g, 0, true);
  else if (k === 'pizza') takePizza(g, 0);
  else solve(g, 0);
}

export function play(level: LevelDef, bot: Bot, o: Options & { maxSeconds?: number; cad?: boolean; each?: (g: Game) => void } = {}): { g: Game; r: BotResult } {
  const g = new Game(level, o);
  bot.act(g, true);
  g.start();
  const max = (o.maxSeconds ?? 1500) * TICK_RATE;
  const h = level.hazard;
  const window = h && 'time' in h ? h.time - 6 : 0;
  while (g.s.phase === 'running' && g.s.tick < max) {
    g.step();
    o.each?.(g);
    if (g.s.tick % TICK_RATE === 0) {
      chores(g, window);
      if (o.cad && g.cadReady && g.s.focus < g.s.focusMax && g.s.foes.length > 6) g.ctrlAltDel();
      bot.act(g, false);
    }
    g.events.length = 0;
  }
  return { g, r: report(bot.name, g) };
}

function report(bot: string, g: Game): BotResult {
  const s: State = g.s;
  const t = s.totals;
  const count = new Map<string, number>();
  for (const w of s.towers) {
    const key = `${w.k}${w.tiers.some((n) => n) ? ` ${w.tiers.join('')}` : ''}`;
    count.set(key, (count.get(key) ?? 0) + 1);
  }
  return {
    bot,
    won: s.phase === 'won',
    stars: g.stars,
    focus: Math.round(s.focus),
    wave: s.wave,
    firstLeak: t.firstLeak,
    seconds: Math.round(s.tick * DT),
    earned: Math.round(t.fromKills + t.fromSalary + t.fromMachines + t.fromPots + t.fromBonus),
    left: Math.round(s.wallets[0]),
    lost: t.lost,
    build: [...count].map(([k, n]) => (n > 1 ? `${n}x ${k}` : k)).join(', '),
  };
}
