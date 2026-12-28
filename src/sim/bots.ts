// Players made of arithmetic. tools/balance.ts lets them play every level a few times; the tests use
// them to keep the difficulty where it should be, and the title screen lets one play in the background.
import { DIRS, T, inLane } from './board';
import { COLLEAGUES, weight } from './data/colleagues';
import type { LevelDef } from './data/level-types';
import { FORK, TOP, TOWERS, modelKey, nextModel, type Line, type TowerDef } from './data/towers';
import { DT, TICK_RATE, WAVE_GAP } from './economy';
import { Game, type Options } from './game';
import type { State, Tower } from './state';
import { CHAIR_R, canCopy, computeStats, needsSight, type Stats } from './stats';
import { hashText, rollFrom } from './math';
import { trackAt } from './path';
import { answerPhone, hazardOpen, solve, takePizza } from './systems/hazards';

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
        if (!o) continue;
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
      if (def.role === 'chair') {
        const n = laneTiles(g, tx, ty, reach, CHAIR_R);
        if (n > 0) out.push({ tx, ty, cover: n, per: c.per });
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

function farSpot(g: Game, k: string, me = 0): Spot | null {
  let best: Spot | null = null;
  let far = -1;
  for (let ty = 0; ty < g.board.h; ty++) {
    for (let tx = 0; tx < g.board.w; tx++) {
      if (!g.canPlace(k, tx, ty, me).ok) continue;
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
  /** Damage a second from all the other towers in one place, more or less: what holding somebody up is worth. */
  team: number;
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
  const team = 1.5 + g.s.towers.reduce((sum, t) => sum + (TOWERS[t.k].role === 'economy' ? 0 : t.spent), 0) * 0.07;
  if (!hp) return { crowd: 1, box: 0, hidden: 0, boss: 0, hp: 8, team };
  return { crowd: Math.min(5, 0.9 + (n / Math.max(1, time)) * 0.9), box: Math.max(box / hp, peakBox * 0.7), hidden: Math.max(hidden / hp, peakHidden * 0.8), boss: boss / hp, hp: hp / n, team };
}

/** Tiles of walkway under the wheels. */
function laneTiles(g: Game, tx: number, ty: number, range: number, wide: number): number {
  const { dir } = g.bestLane(tx, ty, range, wide);
  const len = g.board.lane(tx, ty, dir, range);
  const p = { x: 0, y: 0, dx: 0, dy: 0 };
  let n = 0;
  for (const t of g.board.tracks.slice(0, g.board.routes)) for (let d = 0; d <= t.len; d += 0.25) if (inLane(tx + 0.5, ty + 0.5, dir, len, trackAt(t, d, p), wide)) n += 0.25;
  return n;
}

/** Towers that hit whoever is there, seen or not. */
const EYES = new Set(['pulse', 'slam', 'trap', 'mortar', 'shred', 'chair', 'fan', 'recall', 'lure']);
/** Of those, the ones that stand next to the walkway: one per stretch is enough. */
const WATCH = new Set(['pulse', 'slam', 'trap', 'shred', 'beam']);

/** `blind`: nothing nearby shows the hidden ones yet, so a tower that does is worth a lot more here. */
function worth(def: TowerDef, s: Stats, cover: number, need: Need, blind = false): number {
  const { crowd, team } = need;
  const fits = (d: number): number => (s.through ? Math.min(d, need.hp * crowd * 3) : d * (0.35 + 0.65 * Math.min(1, need.hp / Math.max(0.5, d))));
  const dmg = fits(s.damage) * (1 + (s.boss - 1) * need.boss);
  // Everybody within reach, and how many of them get something every second.
  const here = Math.max(1, crowd * s.range * 0.45);
  const near = 1 + (crowd - 1) * s.aoe * 0.8;
  let dps = 0;
  let touch = 0;
  let help = 0;
  switch (def.role) {
    case 'shoot': {
      let hits = Math.min(s.targets, s.global ? crowd * 2 : here);
      hits += Math.min(s.pierce, (crowd - 1) * 0.6) + Math.min(s.hops, Math.ceil(crowd)) * 0.7;
      if (s.everyone) hits = here;
      touch = hits / s.interval;
      dps = dmg * touch;
      break;
    }
    case 'pulse':
      touch = here / s.interval;
      dps = dmg * touch;
      break;
    case 'slam':
      touch = (near * Math.min(s.spots, 1 + crowd * 0.8)) / s.interval;
      dps = dmg * touch * (s.finish ? 1.2 : 1);
      break;
    case 'trap':
      touch = (Math.min(s.steps, crowd * 2.5) * 0.5 * s.puddles * near) / s.interval;
      dps = dmg * touch;
      cover = Math.min(cover, 3);
      break;
    case 'mortar':
      touch = (near * s.spots * 0.6) / s.interval;
      dps = dmg * touch;
      if (s.litter) {
        dps += s.litter.dps * near;
        help += (1 / s.litter.mult - 1) * 0.5;
      }
      cover = 4;
      break;
    case 'shred':
      dps = s.dot * Math.min(s.targets, here) * (1 + need.box * (s.boxes - 1));
      if (s.burst) dps += (fits(s.burst.damage) * (crowd - 0.5) * Math.min(1, dps / need.hp)) / 1.5;
      help = (1 / s.drag - 1) * 0.8;
      break;
    case 'chair':
      dps = (dmg * Math.min(s.bumps, crowd * 3 * (s.wide > 0.6 ? 1.3 : 1)) * (s.both ? 1.6 : 1)) / (s.interval + 9 / s.roll);
      cover = 4;
      break;
    case 'fan':
      dps = s.dot * crowd * 2 * (s.around ? 1.6 : 1);
      help = (1 / s.headwind - 1) * 0.35 + (s.gust ? (s.gust.tiles / s.gust.every) * 0.8 : 0) + (s.mark?.more ?? 0);
      break;
    case 'beam':
      dps = s.dot * Math.min(s.targets, here) * (1 + Math.min(s.heat - 1, s.ramp * 3) * (0.5 + need.boss)) * (1 + (s.boss - 1) * need.boss);
      if (s.slow) help = (1 / s.slow.mult - 1) * Math.min(1, s.targets / here);
      break;
    case 'recall':
      // Whoever goes back to the door passes everything again.
      help = Math.min(1.6, (s.targets * 5) / s.interval / crowd) * (1 + s.forget) + (s.meet / s.interval) * (1.5 + (s.mark?.more ?? 0));
      cover = 4;
      break;
    case 'lure': {
      const time = s.water / (crowd * 3);
      const share = time / (time + s.fill);
      help = share * (1.3 * s.held + (s.slow ? (1 / s.slow.mult - 1) * 0.6 : 0));
      dps = s.dot * share * crowd;
      cover = 4;
      break;
    }
    default:
      return 0;
  }
  // Holding people up, slowing them down and pointing them out helps everybody else.
  if (touch) {
    const share = (time: number): number => Math.min(1, (touch * time) / here);
    if (s.hold) help += share(s.hold) * (1.2 + (s.held - 1));
    if (s.slow) help += share(s.slow.time) * (1 / s.slow.mult - 1) * 0.6;
    if (s.mark) help += share(s.mark.time) * s.mark.more;
    if (s.push) help += share(s.push) * 0.8;
  }
  let v = (dps + help * team) * cover;
  // The more of what is coming only opens to box breakers or eyes that see everything, the more those count.
  const eyes = s.sees || EYES.has(def.role);
  const open = s.breaks || s.past || def.role === 'recall' || def.role === 'lure';
  v *= 1 - need.box * (open ? -1.2 : 0.75);
  v *= 1 - need.hidden * (eyes ? (blind ? -9 : -1.5) : 0.7);
  return v;
}

/** Something to spend Coffee on, as data: a bot does it, the pointing hand shows it. */
export type Buy = { do: 'place'; k: string; tx: number; ty: number; cost: number } | { do: 'upgrade'; id: number; line: Line; cost: number };

interface Plan {
  cost: number;
  gain: number;
  buy: Buy;
}

export function spend(g: Game, b: Buy, me = 0): boolean {
  return (b.do === 'place' ? g.place(b.k, b.tx, b.ty, me) : g.upgrade(b.id, b.line, me)).ok;
}

/** Coffee a machine should bring back for every Coffee it costs, before somebody with patience buys it. */
const PAYS = 1.35;

/**
 * Coffee that makes Coffee: the next step towards the machine that pays best over the rest of the day.
 * Null when nothing is worth it any more.
 */
function invest(g: Game, me: number, most: number): Buy | null {
  const def = TOWERS.coffee;
  if (!g.shop.includes('coffee') || g.noCoffee) return null;
  const waves = g.waves.total - g.s.wave;
  const time = waves * (WAVE_GAP - 1);
  let people = 0;
  for (let i = g.s.wave; i < g.waves.total; i++) for (const w of g.waves.wave(i)) people += w.n;
  const mine = g.s.towers.filter((t) => t.k === 'coffee' && t.owner === me);
  const brings = (s: Stats, sold: number): number => (s.coffee * time) / s.brew + s.perWave * waves + Math.max(0, (s.sells?.pay ?? 0) - sold) * people * 0.85;
  let best: { ratio: number; buy: Buy } | null = null;
  const look = (t: Tower | null): void => {
    // Everybody buys one thing: a second counter only sells what it charges more.
    const sold = Math.max(0, ...g.s.towers.filter((o) => o !== t && o.k === 'coffee').map((o) => computeStats(def, o.lv, o.line).sells?.pay ?? 0));
    const first = t ? 0 : g.price('coffee', me);
    const now = t ? brings(computeStats(def, t.lv, t.line), sold) : 0;
    for (const line of t?.line ? [t.line] : ([1, 2] as Line[])) {
      let cost = first;
      for (let lv = t?.lv ?? 1; lv <= TOP; lv++) {
        if (lv > (t?.lv ?? 1)) cost += Math.round(nextModel(def, lv - 1, lv < FORK ? 0 : line)!.cost * g.s.costMult);
        else if (t) continue;
        if (lv === TOP && g.s.towers.some((o) => o !== t && o.k === 'coffee' && o.owner === me && o.lv === TOP && o.line === line)) break;
        const ratio = (brings(computeStats(def, lv, lv < FORK ? 0 : line), sold) - now) / cost;
        if (ratio < PAYS || (best && ratio <= best.ratio)) continue;
        best = { ratio, buy: t ? { do: 'upgrade', id: t.id, line, cost: g.upgradePrice(t, line)! } : { do: 'place', k: 'coffee', tx: -1, ty: -1, cost: first } };
      }
    }
  };
  for (const t of mine) if (t.lv < TOP) look(t);
  if (mine.length < most && !g.full('coffee', me)) look(null);
  const buy = (best as { buy: Buy } | null)?.buy ?? null;
  if (buy?.do === 'place') {
    // Where everybody comes past, but not on the best places for something that fights.
    const all = spotsFor(g, 'coffee', 2.2).filter((c) => ['Not enough Coffee.', undefined].includes(g.canPlace('coffee', c.tx, c.ty, me).why));
    const seen = all.filter((c) => (c.per ?? [c.cover]).every((n) => n >= 1));
    const spot = seen.at(-1) ?? all[0];
    return spot ? { ...buy, tx: spot.tx, ty: spot.ty } : null;
  }
  return buy;
}

/**
 * Somebody who thinks before buying: looks at the next four waves, compares every tower and every
 * upgrade on what it adds per Coffee, and waits for the best one if it is worth it.
 * `bank`: puts Coffee into machines first, for as long as nobody comes near the desk.
 * `sloppy`: how far off the guesses are, and how far from the best spot a tower ends up (0 to 1).
 */
export function thinker(o: { name: string; machines: number; saves: boolean; bank?: boolean; sloppy?: number; me?: number }): Bot & { think(g: Game): Buy | null } {
  const me = o.me ?? 0;
  const sloppy = o.sloppy ?? 0;
  /** A guess that stays the same all day, between 0 and 1. */
  const hunch = (g: Game, what: string): number => (sloppy ? rollFrom(hashText(`${g.s.seed}/${what}`)).value : 0.5);
  const guess = (g: Game, what: string): number => 1 + sloppy * (hunch(g, what) * 2 - 1);
  const coverOf = new Map<string, number[]>();
  let spots = new Map<string, Spot[]>();
  let seen = '';
  // Saving up is for quiet times: after somebody got through, anything that helps now is better.
  let focus = 0;
  let calm = 0;
  /** Waiting for this much Coffee: until then, or until something changes, there is nothing to think about. */
  let hold: { key: string; until: number } | null = null;
  const fresh = (g: Game): void => {
    coverOf.clear();
    hold = null;
    seen = '';
    focus = g.s.focus;
    calm = 0;
  };
  /** The best thing to buy now. Null: nothing, or it is better to wait. */
  const think = (g: Game): Buy | null => {
    if (g.s.focus < focus) calm = g.time + 20;
    focus = g.s.focus;
    const saves = o.saves && g.time > calm && g.s.towers.length > 1;
    const near = !!o.bank && g.s.foes.some((f) => !f.gone && f.d > g.board.tracks[f.track].len * 0.7);
    const { sold, upgrades } = g.s.totals;
    const key = [g.s.towers.length, sold, upgrades, g.s.cleared.length, g.s.wave, g.s.costMult, saves, near, g.time >= calm].join();
    if (hold?.key === key && g.coffee(me) < hold.until) return null;
    hold = null;
    const wait = (until: number): null => {
      hold = { key, until };
      return null;
    };
    const layout = `${g.s.towers.length},${g.s.cleared.length},${g.route(Math.max(1, g.s.wave))}`;
    if (layout !== seen) {
      spots = new Map();
      seen = layout;
    }
    const need = ahead(g);
    const plans: Plan[] = [];
    const mine = g.s.towers.filter((t) => t.owner === me);
    const fighting = mine.filter((t) => TOWERS[t.k].role !== 'economy').length;
    const machines = mine.length - fighting;
    // With two busy entrances, the one with the least in front of it counts most.
    const held = g.board.tracks.map(() => 6);
    if (g.level.allDoors) for (const t of mine) coverPer(g, t, coverOf).forEach((n, i) => (held[i] += (n * (20 + t.spent)) / 20));
    const most = Math.max(...held);
    const pull = held.map((n) => Math.min(3, most / n));
    const useful = (c: Spot): number => (g.level.allDoors && c.per ? c.per.reduce((sum, n, i) => sum + n * pull[i], 0) : c.cover);
    const wavesLeft = Math.min(30, g.waves.total - g.s.wave);
    if (o.bank) {
      if (g.time >= calm && !near && fighting >= Math.min(3, 1 + Math.floor(g.s.wave / 5))) {
        const b = invest(g, me, o.machines);
        if (b) return b.cost <= g.coffee(me) ? b : wait(b.cost);
      }
    } else if (machines < o.machines && fighting >= 2 + machines * 2 && wavesLeft > 9 && g.shop.includes('coffee')) {
      const s = farSpot(g, 'coffee', me);
      if (s) return { do: 'place', k: 'coffee', tx: s.tx, ty: s.ty, cost: g.price('coffee', me) };
      if (g.coffee(me) < g.price('coffee', me)) return null;
    }
    for (const k of g.shop) {
      const def = TOWERS[k];
      if (def.role === 'economy') continue;
      if (def.role === 'copy' && !mine.some((t) => canCopy(TOWERS[t.k]) && t.spent > 90)) continue;
      if (g.full(k, me)) continue;
      if (g.copies(k, me) >= 4) continue;
      let list = spots.get(k);
      if (!list) spots.set(k, (list = spotsFor(g, k)));
      // One pair of eyes per stretch of walkway.
      const eyes = WATCH.has(def.role);
      const dark = (x: number, y: number): boolean => !mine.some((t) => WATCH.has(TOWERS[t.k].role) && Math.hypot(t.tx - x, t.ty - y) < 5);
      if (g.level.allDoors) list = [...list].sort((a, b) => useful(b) - useful(a));
      // Somewhere that looks fine is good enough for most people.
      if (sloppy && list.length) {
        const fine = list.filter((c) => c.cover >= list![0].cover * (1 - sloppy * 0.55));
        const skip = Math.floor(hunch(g, `${k}/${mine.length}`) * fine.length);
        list = [...fine.slice(skip), ...fine.slice(0, skip), ...list.slice(fine.length)];
      }
      const s = list.find((c) => {
        if (eyes && need.hidden > 0.1 && !dark(c.tx, c.ty) && list!.some((o) => o.cover > c.cover * 0.6 && dark(o.tx, o.ty))) return false;
        const chk = g.canPlace(k, c.tx, c.ty, me);
        return chk.ok || chk.why === 'Not enough Coffee.';
      });
      if (!s || s.cover <= 0) continue;
      const cost = g.price(k, me);
      const same = g.copies(k, me);
      if (def.role === 'copy') {
        const o = g.towerAt(s.tx + DIRS[g.neighbour(s.tx, s.ty)][0], s.ty + DIRS[g.neighbour(s.tx, s.ty)][1])!;
        plans.push({ cost, gain: worth(TOWERS[o.k], g.stats(o), cover(g, o, coverOf), need) * 0.55, buy: { do: 'place', k, tx: s.tx, ty: s.ty, cost } });
        continue;
      }
      plans.push({ cost, gain: worth(def, computeStats(def), useful(s), need, eyes && dark(s.tx, s.ty)) * (def.base.global ? 0.4 : 1) * (same ? 0.9 : 1.15), buy: { do: 'place', k, tx: s.tx, ty: s.ty, cost } });
    }
    for (const t of mine) {
      const def = TOWERS[t.k];
      if (def.role === 'economy') {
        if (o.bank || t.lv >= 3 || wavesLeft < 10 || fighting < 4 || !g.canUpgrade(t, 1, me).cost) continue;
        plans.push({ cost: g.upgradePrice(t, 1)!, gain: 4 * wavesLeft * 0.1, buy: { do: 'upgrade', id: t.id, line: 1, cost: g.upgradePrice(t, 1)! } });
        continue;
      }
      if (def.role === 'copy') {
        const o = g.original(t);
        const base = o ? worth(TOWERS[o.k], g.stats(o), cover(g, o, coverOf), need) : 0;
        if (base && !g.modelWhy(t, 1)) plans.push({ cost: g.upgradePrice(t, 1)!, gain: base * [0, 0.15, 0.25, 0.5, 1.2][t.lv], buy: { do: 'upgrade', id: t.id, line: 1, cost: g.upgradePrice(t, 1)! } });
        continue;
      }
      const own = computeStats(def, t.lv, t.line);
      const now = worth(def, g.stats(t), cover(g, t, coverOf), need) * (def.base.global ? 0.4 : 1);
      for (const line of t.line ? [t.line] : ([1, 2] as Line[])) {
        // Look a model ahead, so a dull first step to a great next one still counts.
        let cost = 0;
        for (let lv = t.lv; lv < Math.min(TOP, t.lv + 2); lv++) {
          if (lv === TOP - 1 && g.modelWhy({ ...t, lv, line, id: t.id }, line)) break;
          cost += Math.round(nextModel(def, lv, lv < FORK - 1 ? 0 : line)!.cost * g.s.costMult);
          const st = computeStats(def, lv + 1, lv + 1 < FORK ? 0 : line);
          const gain = worth(def, st, cover(g, t, coverOf) * Math.min(1.3, st.range / Math.max(0.1, own.range)), need) * (def.base.global ? 0.4 : 1) - now;
          if (gain > 0) plans.push({ cost, gain, buy: { do: 'upgrade', id: t.id, line, cost: g.upgradePrice(t, line)! } });
        }
      }
    }
    if (sloppy) for (const p of plans) p.gain *= guess(g, p.buy.do === 'place' ? `${p.buy.k}/${g.copies(p.buy.k, me)}` : `${p.buy.id}/${p.buy.line}`);
    plans.sort((a, b) => b.gain / b.cost - a.gain / a.cost);
    const best = plans[0];
    if (!best) return null;
    const pick = best.cost <= g.coffee(me) || saves ? best : plans.find((p) => p.cost <= g.coffee(me));
    return pick && pick.cost <= g.coffee(me) ? pick.buy : wait(saves ? best.cost : Math.min(...plans.map((p) => p.cost)));
  };
  return {
    name: o.name,
    think,
    act(g, first) {
      if (first) fresh(g);
      for (let guard = 0; guard < 12; guard++) {
        const b = think(g);
        if (!b || !spend(g, b, me)) return;
      }
    },
  };
}

function coverPer(g: Game, t: Tower, memo: Map<string, number[]>): number[] {
  const def = TOWERS[t.k];
  const s = g.stats(t);
  const key = `${t.k},${t.tx},${t.ty},${Math.round(s.range * 10)},${g.s.cleared.length}`;
  let c = memo.get(key);
  if (c === undefined && (def.role === 'fan' || def.role === 'chair')) {
    const n = def.role === 'chair' ? laneTiles(g, t.tx, t.ty, s.range, s.wide) : Math.max(0, g.bestWind(t.tx, t.ty, s.range).tiles) * (s.around ? 1.8 : 1);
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
      // Whatever looks nice today.
      const mood = (what: string): number => rollFrom(hashText(`${g.s.seed} ${turn} ${what}`)).value;
      let k = fighters[Math.floor(mood('tower') * fighters.length)];
      // Nobody waits minutes for one expensive thing on their first day.
      if (TOWERS[k].special && g.price(k) > g.coffee()) k = 'stapler';
      const free = (what: string): ReturnType<typeof spotsFor> => spotsFor(g, what).filter((c) => c.cover > 0 || TOWERS[what].base.global);
      let all = free(k);
      // No room for that, or one is all you may have.
      if (!all.length || (!g.canPlace(k, all[0].tx, all[0].ty).ok && g.price(k) <= g.coffee())) all = free((k = 'stapler'));
      // A decent spot, not the best one.
      const s = all[Math.floor(all.length * (0.08 + 0.17 * mood('spot')))];
      if (s) g.place(k, s.tx, s.ty);
      return;
    }
    const t = g.s.towers[turn % Math.max(1, g.s.towers.length)];
    if (t) g.upgrade(t.id, t.line || ((1 + (t.id % 2)) as Line));
  },
};

export const solid = (): Bot => thinker({ name: 'solid', machines: 1, saves: true });
/** Plays like the people who sent in their rounds: machines first, then a few very good towers. */
export const banker = (): Bot => thinker({ name: 'banker', machines: 3, saves: true, bank: true, sloppy: 0.2 });
export const greedy = (): Bot => thinker({ name: 'greedy', machines: 0, saves: false });

/** Somebody who has played a few evenings: knows what the towers do, guesses what is best, and is busy looking. */
export const casual = (): Bot => {
  const b = thinker({ name: 'casual', machines: 1, saves: false, sloppy: 0.6 });
  return {
    name: 'casual',
    act(g, first) {
      if (first) return b.act(g, true);
      if (Math.floor(g.time) % 5 !== 0) return;
      const buy = b.think(g);
      if (buy) spend(g, buy);
    },
  };
};

export const BOTS: Record<string, () => Bot> = { idle: () => idle, spam: () => spam, beginner: () => beginner, casual, greedy, solid, banker };

/** What any player does with a phone, a pizza or a crooked projector, a few seconds late. */
function chores(g: Game, late: number): void {
  // Everybody wants to know what is in a parcel. It takes a moment to see it.
  for (const t of g.s.towers) if (t.wrap > 0 && t.wrap < COLLEAGUES.postmaster.boss!.post!.time - 3) g.unwrap(t.id);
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
    const key = `${w.k}${w.lv > 1 ? ` ${modelKey(w.lv, w.line)}` : ''}`;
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
    earned: Math.round(t.fromKills + t.fromSalary + t.fromMachines + t.fromBonus),
    left: Math.round(s.wallets[0]),
    lost: t.lost,
    build: [...count].map(([k, n]) => (n > 1 ? `${n}x ${k}` : k)).join(', '),
  };
}
