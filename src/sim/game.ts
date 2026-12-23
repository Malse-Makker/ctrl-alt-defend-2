// One round. All rules live here and in systems/. The same class runs in the browser, in the team
// server, in the tests and under the bots; it never looks at a clock, the screen or Math.random.
import { Board, DIRS, T, inLane, offCord, type Line } from './board';
import { COLLEAGUES } from './data/colleagues';
import type { Crossing, HazardDef, LevelDef } from './data/level-types';
import { TARGET_MODES, TOWERS, TOWER_ORDER, pathBlock, type TargetMode, type TowerDef } from './data/towers';
import * as E from './economy';
import { clamp, hyp, rollFrom } from './math';
import { RUSH_COFFEE, RUSH_GAP, bossOf, waveSource, type WaveSource } from './modes';
import { trackAt } from './path';
import { newTotals, type Check, type EndReason, type Ev, type Foe, type Mode, type State, type Rules, type Tower } from './state';
import { canCopy, computeStats, copied, needsSight, type Stats } from './stats';
import { stepAuras, stepFoes, spawnFoe } from './systems/foes';
import { stepBosses } from './systems/bosses';
import { hazardOpen, stepHazard } from './systems/hazards';
import { CORD_R, DRAWER_R, WIND_R, damage, killed, stepCakes, stepCraters, stepPiles, stepTowers } from './systems/towers';

export interface Options {
  seed?: number;
  mode?: Mode;
  /** From the meta shop. */
  costMult?: number;
  extraCoffee?: number;
  extraFocus?: number;
  rules?: Partial<Rules>;
  players?: number;
  /** One wallet for the whole team instead of one each. */
  shared?: boolean;
  /** Only the owner may change a tower (the default). */
  own?: boolean;
  /** Towers for sale; by default everything this floor has unlocked. */
  shop?: readonly string[];
}

export const DARK_REACH = 0.6;
export const COLD_RATE = 0.5;
export const RAISED_REACH = 1.25;
export const WIFI_RATE = 0.6;
/** Seconds a motion lamp burns after the last colleague has passed. */
const LAMP_STAYS = 3;
/** Seconds a quarter turn of the table takes. */
const TURN_TIME = 1.6;

const NO_COFFEE = 'Not enough Coffee.';
const no = (why: string, cost?: number): Check => ({ ok: false, why, cost });

export function shopFor(level: number, mode: Mode = 'career'): string[] {
  return TOWER_ORDER.filter((k) => mode !== 'career' || TOWERS[k].unlockLevel <= level);
}

export class Game {
  readonly board: Board;
  readonly waves: WaveSource;
  readonly shop: readonly string[];
  events: Ev[] = [];
  /** Colleagues by id, rebuilt every tick. */
  private byId = new Map<number, Foe>();
  private cache = new Map<number, Stats>();
  private lanes = new Map<string, number>();
  /** Set every tick by the auras. */
  rush = 1;
  cover: { taken: number; haste: number } | null = null;
  noCoffee = false;

  constructor(
    readonly level: LevelDef,
    opts: Options = {},
    public s: State = freshState(level, opts),
  ) {
    this.board = new Board(level);
    for (const i of s.cleared) this.board.open(i);
    this.waves = waveSource(level, s.mode, s.seed);
    this.shop = opts.shop ?? shopFor(level.id, s.mode);
  }

  /** Continue from a state that came over the network or out of a save. */
  static from(level: LevelDef, s: State): Game {
    // Days saved by an older version of the rules.
    s.gone ??= [];
    s.rules ??= newRules();
    s.turned ??= 0;
    s.turnAt ??= 0;
    s.spin ??= 0;
    s.lamps ??= [];
    return new Game(level, {}, s);
  }

  /** The same day from another copy: whatever this one thought is forgotten. */
  load(s: State): void {
    this.s = s;
    for (const i of s.cleared) this.board.open(i);
    this.byId.clear();
    this.lanes.clear();
    this.stale();
  }

  // ---------------------------------------------------------------- small helpers

  get time(): number {
    return this.s.tick / E.TICK_RATE;
  }

  get over(): boolean {
    return this.s.phase === 'won' || this.s.phase === 'lost';
  }

  get stars(): 0 | 1 | 2 | 3 {
    if (this.s.mode !== 'career') return 0;
    return this.s.phase === 'won' ? E.starsFor(this.s.focus, this.s.focusMax) : 0;
  }

  emit(e: Ev): void {
    this.events.push(e);
  }

  drain(): Ev[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  random(): number {
    const r = rollFrom(this.s.rng);
    this.s.rng = r.state;
    return r.value;
  }

  between(lo: number, hi: number): number {
    return lo + this.random() * (hi - lo);
  }

  pick<A>(list: readonly A[]): A {
    return list[Math.floor(this.random() * list.length) % list.length];
  }

  tower(id: number): Tower | undefined {
    return this.s.towers.find((t) => t.id === id);
  }

  foe(id: number): Foe | undefined {
    return this.byId.get(id) ?? this.s.foes.find((f) => f.id === id);
  }

  towerAt(tx: number, ty: number): Tower | undefined {
    return this.s.towers.find((t) => t.tx === tx && t.ty === ty);
  }

  /** 1 while the belts run the way they are drawn on the plan, -1 while they run back. */
  beltWay(wave = this.s.wave): number {
    const n = this.level.belts?.[0]?.flip;
    return n && Math.floor((Math.max(1, wave) - 1) / n) % 2 ? -1 : 1;
  }

  onFloor(f: { x: number; y: number }): boolean {
    return this.board.onFloor(f);
  }

  get blindsDown(): boolean {
    return this.s.hazard.on && this.level.hazard?.kind === 'blinds';
  }

  hazardOf<K extends HazardDef['kind']>(kind: K): Extract<HazardDef, { kind: K }> | null {
    const h = this.level.hazard;
    return this.s.hazard.on && h?.kind === kind ? (h as Extract<HazardDef, { kind: K }>) : null;
  }

  // ---------------------------------------------------------------- Coffee

  coffee(player = 0): number {
    return this.s.wallets[this.s.shared ? 0 : player];
  }

  private purse(player: number): number {
    return this.s.shared ? 0 : clamp(player, 0, this.s.wallets.length - 1);
  }

  /** Income for the team. With a wallet each, everybody gets an equal part. */
  earn(n: number): number {
    if (this.noCoffee) return 0;
    this.split(n);
    return n;
  }

  private split(n: number): void {
    const { wallets: w, shared, gone } = this.s;
    if (shared) w[0] += n;
    else for (let i = 0; i < w.length; i++) if (!gone.includes(i)) w[i] += n / (w.length - gone.length);
  }

  earnFor(player: number, n: number): number {
    if (this.noCoffee) return 0;
    this.payTo(player, n);
    return n;
  }

  /** Money that is not income (a sale, a pot): never blocked. */
  payTo(player: number, n: number): void {
    if (this.s.gone.includes(player)) this.split(n);
    else this.s.wallets[this.purse(player)] += n;
  }

  private spend(player: number, n: number): void {
    this.s.wallets[this.purse(player)] -= n;
    this.s.totals.spent += n;
  }

  // ---------------------------------------------------------------- what a tower does right now

  /** Something changed that towers care about: work their numbers out again. */
  stale(): void {
    this.cache.clear();
  }

  stats(t: Tower): Stats {
    let s = this.cache.get(t.id);
    if (!s) this.cache.set(t.id, (s = this.live(t)));
    return s;
  }

  /** What a copier is copying: the tower it faces, if that one can be copied. */
  original(t: Pick<Tower, 'k' | 'tx' | 'ty' | 'dir'>): Tower | null {
    if (TOWERS[t.k].role !== 'copy') return null;
    const o = this.towerAt(t.tx + DIRS[t.dir][0], t.ty + DIRS[t.dir][1]);
    return o && canCopy(TOWERS[o.k]) ? o : null;
  }

  /** What a tower does. A copier does what the tower it faces does. */
  role(t: Tower): TowerDef['role'] {
    return TOWERS[(this.original(t) ?? t).k].role;
  }

  /** DIGITAL, PHYSICAL or neither. */
  sort(t: Tower): TowerDef['damageClass'] {
    return TOWERS[(this.original(t) ?? t).k].damageClass;
  }

  /** Which way it blows. */
  facing(t: Tower): number {
    return (this.original(t) ?? t).dir;
  }

  /** Every strip a dispenser has on the floor. */
  cords(t: Tower): Line[] {
    const s = this.stats(t);
    const end = this.board.turns(t.tx, t.ty) ? this.onTable(t.ax, t.ay) : { x: t.ax, y: t.ay };
    const out: Line[] = [[t.x, t.y, end.x, end.y]];
    if (s.network) for (const o of this.s.towers) if (o !== t && o.owner === t.owner && this.role(o) === 'cord' && hyp(o.x - t.x, o.y - t.y) <= s.network) out.push([t.x, t.y, o.x, o.y]);
    return out;
  }

  /** What a tower would do on a tile, before you pay for it. */
  preview(k: string, tx: number, ty: number): Stats {
    return this.live({ id: 0, k, tiers: [0, 0, 0], tx, ty, x: tx + 0.5, y: ty + 0.5, dir: TOWERS[k].role === 'copy' ? Math.max(0, this.neighbour(tx, ty)) : 0 });
  }

  private live(t: Pick<Tower, 'id' | 'k' | 'tiers' | 'tx' | 'ty' | 'x' | 'y' | 'dir'>): Stats {
    const from = this.original(t);
    const def = TOWERS[(from ?? t).k];
    let s = computeStats(TOWERS[t.k], t.tiers);
    if (from) s = copied(s, computeStats(def, from.tiers));
    const b = this.board;
    if (!s.global) {
      s.range *= this.smokeAt(t.x, t.y) * (def.role !== 'beam' && this.isDark(t.tx, t.ty) ? DARK_REACH : 1) * (b.has(t.tx, t.ty, T.raised) ? RAISED_REACH : 1);
    }
    if (def.damageClass === 'digital' && b.has(t.tx, t.ty, T.badwifi)) s.interval /= WIFI_RATE;
    if (this.isCold(t.tx, t.ty)) s.interval /= COLD_RATE;
    if (def.role !== 'economy') {
      const p = this.help(t).damage;
      s.damage *= p;
      s.dot *= p;
      if (s.pop) s.pop = { ...s.pop, damage: s.pop.damage * p };
    }
    return s;
  }

  /** What the machines around a tower give it. Of each kind the best one counts. */
  help(t: { id: number; x: number; y: number }): { damage: number; discount: number } {
    const a = { damage: 1, discount: 0 };
    for (const p of this.s.towers) {
      const def = TOWERS[p.k];
      if (p.id === t.id || p.quiet || (def.role !== 'economy' && def.role !== 'copy')) continue;
      const s = computeStats(def, p.tiers);
      if (hyp(p.x - t.x, p.y - t.y) > s.range) continue;
      a.damage = Math.max(a.damage, s.auraDamage);
      a.discount = Math.max(a.discount, s.discount);
    }
    return a;
  }

  smokeAt(x: number, y: number): number {
    let f = 1;
    for (const c of this.s.clouds) if (hyp(x - c.x, y - c.y) <= c.r) f = Math.min(f, c.reach);
    for (const e of this.s.foes) {
      const sm = COLLEAGUES[e.k].boss?.smoke;
      if (sm && this.onFloor(e) && hyp(x - e.x, y - e.y) <= sm.r) f = Math.min(f, sm.reach);
    }
    return f;
  }

  isDark(tx: number, ty: number): boolean {
    if (!this.level.dark || this.board.has(tx, ty, T.lit)) return false;
    if (this.board.has(tx, ty, T.motion) && this.board.lamps.some((l, i) => (this.s.lamps[i] ?? 0) > this.time && tx >= l.x && ty >= l.y && tx < l.x + l.w && ty < l.y + l.h)) return false;
    const g = this.s.glow;
    return !(g && this.time < g.until && hyp(tx + 0.5 - g.x, ty + 0.5 - g.y) <= g.r);
  }

  isCold(tx: number, ty: number): boolean {
    return this.board.has(tx, ty, T.cold) && !this.hazardOf('overheat');
  }

  /** Is there a car in the way, or is the door closed? */
  shut(c: Crossing, now = this.time): boolean {
    const t = now - c.first;
    return t >= 0 && t % c.every < c.time;
  }

  /** Which way the people of a wave walk. */
  route(wave: number): number {
    const { shift } = this.level;
    return (shift ? Math.floor((wave - 1) / shift.every) : wave - 1) % this.board.routes;
  }

  /** Where something that belongs at (x, y) on the table is right now, while the table turns. */
  onTable(x: number, y: number): { x: number; y: number } {
    const t = this.level.turn;
    const k = this.s.spin;
    if (!t || k <= 0) return { x, y };
    // Slow at both ends. No sines: every machine has to find the same number.
    const e = k * k * (3 - 2 * k);
    const n = Math.sqrt((1 - e) * (1 - e) + e * e);
    const c = (1 - e) / n;
    const v = e / n;
    const mx = t.x + t.n / 2;
    const my = t.y + t.n / 2;
    return { x: mx + (x - mx) * c + (y - my) * v, y: my - (x - mx) * v + (y - my) * c };
  }

  /** A quarter turn of the table, with every tower that stands on it. */
  private quarter(): void {
    const { s, board } = this;
    const t = this.level.turn!;
    const mx = t.x + t.n / 2;
    const my = t.y + t.n / 2;
    for (const o of s.towers) {
      if (!board.turns(o.tx, o.ty)) continue;
      const [x, y] = [o.tx + 0.5, o.ty + 0.5];
      o.tx = Math.floor(mx - (y - my));
      o.ty = Math.floor(my + (x - mx));
      o.dir = (o.dir + 1) % 4;
      o.roll = o.rolling = 0;
      const role = TOWERS[o.k].role;
      // What the catapult aims at stays where it was; a strip of tape comes along.
      if (role === 'cord') {
        const ax = mx - (o.ay - my);
        o.ay = my + (o.ax - mx);
        o.ax = ax;
      } else if (role !== 'mortar') {
        o.ax = o.tx + 0.5;
        o.ay = o.ty + 0.5;
      }
    }
    s.turned++;
    s.spin = 1;
    this.stale();
    for (const o of s.towers) {
      if (TOWERS[o.k].role !== 'cord' || !board.turns(o.tx, o.ty)) continue;
      if (!board.inside(Math.floor(o.ax), Math.floor(o.ay))) Object.assign(o, this.bestCord(o.tx, o.ty, this.stats(o).range).end);
    }
    this.emit({ t: 'turned', n: s.turned });
  }

  /** Floors that take your towers for a ride: the table that turns, the belt that goes round. */
  private stepRides(): void {
    const { s, board } = this;
    const { turn } = this.level;
    if (turn) {
      if (typeof turn.every === 'number' && this.time >= (s.turnAt ||= turn.every)) {
        s.turnAt += turn.every;
        this.quarter();
      }
      if (s.spin > 0) {
        s.spin = Math.max(0, s.spin - E.DT / TURN_TIME);
        for (const o of s.towers) if (board.turns(o.tx, o.ty)) Object.assign(o, this.onTable(o.tx + 0.5, o.ty + 0.5));
      }
    }
    if (!board.loops.size) return;
    let moved = false;
    const mid = (i: number): [number, number] => [(i % board.w) + 0.5, Math.floor(i / board.w) + 0.5];
    const steps = (tick: number, every: number): number => Math.floor(tick / E.TICK_RATE / every + 0.5);
    const at = s.towers.map((o) => board.loops.get(o.ty * board.w + o.tx));
    s.towers.forEach((o, i) => {
      let l = at[i];
      if (!l) return;
      if (steps(s.tick, l.every) !== steps(s.tick - 1, l.every)) {
        o.tx = l.next % board.w;
        o.ty = Math.floor(l.next / board.w);
        l = board.loops.get(l.next)!;
        moved = true;
      }
      const k = this.time / l.every - steps(s.tick, l.every);
      const here = mid(o.ty * board.w + o.tx);
      const there = mid(k < 0 ? l.prev : l.next);
      o.x = here[0] + (there[0] - here[0]) * Math.abs(k);
      o.y = here[1] + (there[1] - here[1]) * Math.abs(k);
      if (TOWERS[o.k].role !== 'mortar' && TOWERS[o.k].role !== 'cord') {
        o.ax = o.x;
        o.ay = o.y;
      }
    });
    if (!moved) return;
    this.stale();
    for (const o of s.towers) {
      if (!board.loops.has(o.ty * board.w + o.tx)) continue;
      const role = TOWERS[o.k].role;
      // Nobody can hold on to a strip that is going round, so it finds its own place.
      if (role === 'cord') Object.assign(o, this.bestCord(o.tx, o.ty, this.stats(o).range).end);
      if (role === 'copy' && !this.original(o)) o.dir = Math.max(0, this.neighbour(o.tx, o.ty));
    }
  }

  private stepCrossings(): void {
    this.level.crossings?.forEach((c, i) => {
      const on = this.shut(c);
      if (on !== this.shut(c, this.time - E.DT)) this.emit({ t: 'cross', i, on });
      // What the car leaves behind.
      if (!c.fumes || this.shut(c, this.time - c.time / 2) === this.shut(c, this.time - c.time / 2 - E.DT) || !this.shut(c, this.time - c.time / 2)) return;
      for (const [x, y] of c.at) this.s.clouds.push({ x, y, r: c.fumes.r, reach: c.fumes.reach, life: c.fumes.life });
      this.stale();
    });
  }

  /** Lamps that go on when somebody walks under them. */
  private stepLamps(): void {
    const { s, board } = this;
    if (!board.lamps.length || s.tick % 6) return;
    board.lamps.forEach((l, i) => {
      const was = (s.lamps[i] ?? 0) > this.time - 0.2;
      const now = s.foes.some((f) => !f.gone && f.x >= l.x && f.y >= l.y && f.x <= l.x + l.w && f.y <= l.y + l.h);
      if (now) s.lamps[i] = this.time + LAMP_STAYS;
      const on = (s.lamps[i] ??= 0) > this.time;
      if (on === was) return;
      this.stale();
      this.emit({ t: 'lamp', i, on });
    });
  }

  canSee(t: Tower, f: Foe): boolean {
    return this.board.sees(t.tx, t.ty, f.track, f.d, this.blindsDown);
  }

  /** Does this colleague notice the tower? Not one behind a one-way mirror. */
  noticed(f: Foe, t: Tower): boolean {
    return !this.level.zones?.some((z) => z.kind === 'mirror') || this.board.sight(f.x, f.y, t.x, t.y, false);
  }

  laneOf(t: Tower, range = this.stats(t).range, dir = t.dir): number {
    const key = `${t.tx},${t.ty},${dir},${range},${this.s.cleared.length}`;
    let l = this.lanes.get(key);
    if (l === undefined) this.lanes.set(key, (l = this.board.lane(t.tx, t.ty, dir, range)));
    return l;
  }

  // ---------------------------------------------------------------- building

  copies(k: string, player: number): number {
    return this.s.towers.filter((t) => t.k === k && t.owner === player).length;
  }

  price(k: string, player = 0): number {
    return E.placePrice(E.towerDef(k), this.copies(k, player), this.s.costMult);
  }

  upgradePrice(t: Tower, path: number): number | null {
    if (t.tiers[path] >= 4) return null;
    return Math.round(E.tierPrice(TOWERS[t.k], path, t.tiers[path] + 1, this.s.costMult) * (1 - this.help(t).discount));
  }

  sellValue(t: Tower): number {
    return E.sellPrice(t.spent, this.s.rules.sell) + Math.floor(t.pot);
  }

  mayTouch(t: Tower, player: number): boolean {
    return !this.s.own || t.owner === player || this.s.gone.includes(t.owner);
  }

  mayBuildAt(player: number, tx: number, ty: number): boolean {
    const z = this.s.zones;
    const mine = this.s.playerZone[player];
    return !z || mine === undefined || mine < 0 || z[ty * this.board.w + tx] === mine;
  }

  /** Why this tile takes no tower at all, whoever asks and whatever it costs. Null when it does. */
  tileWhy(k: string, tx: number, ty: number): string | null {
    const b = this.board;
    if (!b.inside(tx, ty)) return 'That is outside the office.';
    const f = b.at(tx, ty);
    if (f & T.walk) return 'That is the walkway. People need to get through.';
    if (f & T.boxes) return `Moving boxes. Tap them to clear them for ${E.BOX_COST} Coffee.`;
    if (f & T.block) return 'Something is already standing there.';
    if (f & T.nobuild) return 'Nothing can stand there.';
    if (this.level.onlyIn && !(f & T[this.level.onlyIn])) return this.level.onlyIn === 'bay' ? 'Only in the empty parking bays.' : 'Only on the flex desks.';
    const def = TOWERS[k];
    if (f & T.digital && def.damageClass === 'physical') return 'This is the old company. DIGITAL towers only.';
    if (f & T.physical && def.damageClass === 'digital') return 'This is the startup. PHYSICAL towers only.';
    if (f & T.tacks && def.role !== 'trap') return 'That is the queue for the soup. Only Thumbtacks go there.';
    // Whatever rides along comes past the walkway sooner or later.
    const rides = b.turns(tx, ty) || b.loops.has(ty * b.w + tx);
    if (!rides && def.role !== 'economy' && def.role !== 'copy' && !def.base.global && b.walkDistance(tx + 0.5, ty + 0.5) > def.base.range - 0.2) return 'Too far from the walkway to reach anyone.';
    return null;
  }

  canPlace(k: string, tx: number, ty: number, player = 0): Check {
    if (!TOWERS[k] || !this.shop.includes(k)) return no('Not available on this floor yet.');
    if (this.over) return no('The day is over.');
    const cost = this.price(k, player);
    const why = this.tileWhy(k, tx, ty);
    if (why) return no(why, cost);
    if (this.towerAt(tx, ty)) return no('You already put something there.', cost);
    if (this.s.stuck && this.s.stuck.tx === tx && this.s.stuck.ty === ty) return no('Someone is on the phone at that desk.', cost);
    if (TOWERS[k].special && this.copies(k, player) >= this.s.rules.specials) return no(this.s.rules.specials > 1 ? `You only get ${this.s.rules.specials} of these.` : 'You only get one of these.', cost);
    if (TOWERS[k].role === 'copy' && this.neighbour(tx, ty) < 0) return no('Put it right next to a tower it can copy.', cost);
    if (this.hazardOf('projector') && !this.s.hazard.solved.includes(player)) return no('The projector first. Nobody can concentrate.', cost);
    if (!this.mayBuildAt(player, tx, ty)) return no('That part of the office belongs to someone else.', cost);
    if (this.coffee(player) < cost) return no(NO_COFFEE, cost);
    return { ok: true, cost };
  }

  place(k: string, tx: number, ty: number, player = 0): Check & { id?: number } {
    const c = this.canPlace(k, tx, ty, player);
    if (!c.ok) return c;
    const cost = c.cost!;
    const paid = Array.from({ length: this.s.players }, (_, i) => (i === player ? cost : 0));
    const t: Tower = {
      id: this.s.nextId++,
      k,
      owner: player,
      tx,
      ty,
      x: tx + 0.5,
      y: ty + 0.5,
      tiers: [0, 0, 0],
      mode: 'first',
      spent: cost,
      paid,
      cd: 0,
      t2: 0,
      pot: 0,
      quiet: null,
      hush: 0,
      mop: 0,
      rate: 1,
      idle: null,
      idleT: 0,
      dir: 0,
      roll: 0,
      rolling: 0,
      chair: 0,
      knocked: [],
      who: [],
      when: [],
      aimed: false,
      ax: tx + 0.5,
      ay: ty + 0.5,
      dmg: 0,
      kills: 0,
      shots: 0,
      brewed: 0,
    };
    this.settle(t);
    this.spend(player, cost);
    this.s.towers.push(t);
    this.s.totals.built[k] = (this.s.totals.built[k] ?? 0) + 1;
    this.stale();
    this.emit({ t: 'placed', by: t.id, k, player, x: t.x, y: t.y });
    return { ...c, id: t.id };
  }

  /** A tower in a new place finds out for itself which way to face, or where to aim. */
  settle(t: Tower): void {
    const def = TOWERS[t.k];
    const { tx, ty } = t;
    const { range } = computeStats(def, t.tiers);
    t.roll = t.rolling = 0;
    if (def.role === 'chair') t.dir = this.bestLane(tx, ty, range).dir;
    if (def.role === 'drawer') t.dir = this.bestLane(tx, ty, range, DRAWER_R).dir;
    if (def.role === 'fan') t.dir = this.bestWind(tx, ty, range).dir;
    if (def.role === 'copy') t.dir = Math.max(0, this.neighbour(tx, ty));
    if (def.role === 'mortar') {
      if (!t.aimed) this.aimAtRoute(t);
    } else if (def.role === 'cord') Object.assign(t, this.bestCord(tx, ty, range).end);
    else {
      t.ax = t.x;
      t.ay = t.y;
    }
  }

  /** The lane that crosses the most walkway. */
  bestLane(tx: number, ty: number, range: number, wide?: number): { dir: number; length: number } {
    let best = { dir: 0, length: 0 };
    let most = -1;
    const p = { x: 0, y: 0, dx: 0, dy: 0 };
    for (let dir = 0; dir < 4; dir++) {
      const length = this.board.lane(tx, ty, dir, range);
      let n = 0;
      for (const t of this.board.tracks) for (let d = 0; d <= t.len; d += 0.25) if (inLane(tx + 0.5, ty + 0.5, dir, length, trackAt(t, d, p), wide)) n++;
      if (n > most) {
        most = n;
        best = { dir, length };
      }
    }
    return best;
  }

  /** The direction with the most people walking into the wind. */
  bestWind(tx: number, ty: number, range: number): { dir: number; tiles: number } {
    let best = { dir: 0, tiles: -Infinity };
    const p = { x: 0, y: 0, dx: 0, dy: 0 };
    for (let dir = 0; dir < 4; dir++) {
      const length = this.board.lane(tx, ty, dir, range);
      let tiles = 0;
      for (const t of this.board.tracks.slice(0, this.board.routes)) {
        for (let d = 0; d <= t.len; d += 0.25) {
          if (!inLane(tx + 0.5, ty + 0.5, dir, length, trackAt(t, d, p), WIND_R)) continue;
          const into = -(p.dx * DIRS[dir][0] + p.dy * DIRS[dir][1]);
          tiles += into > 0.3 ? into * 0.25 : into < -0.3 ? -0.1 : 0.05;
        }
      }
      if (tiles > best.tiles) best = { dir, tiles };
    }
    return best;
  }

  /** The neighbour a copier would face: the one with the most Coffee in it. -1 when there is none. */
  neighbour(tx: number, ty: number): number {
    let best = -1;
    let most = -1;
    DIRS.forEach(([dx, dy], dir) => {
      const o = this.towerAt(tx + dx, ty + dy);
      if (!o || !canCopy(TOWERS[o.k]) || o.spent <= most) return;
      most = o.spent;
      best = dir;
    });
    return best;
  }

  /** Where the other end of the cord makes the most people trip, and how often one person would. */
  bestCord(tx: number, ty: number, range: number): { end: { ax: number; ay: number }; trips: number } {
    const x = tx + 0.5;
    const y = ty + 0.5;
    const near: { x: number; y: number; d: number; t: number }[] = [];
    this.board.tracks.slice(0, this.board.routes).forEach((t, i) => {
      for (let d = 0; d <= t.len; d += 0.25) {
        const p = trackAt(t, d, { x: 0, y: 0, dx: 0, dy: 0 });
        if (this.onFloor(p) && hyp(p.x - x, p.y - y) <= range + 0.5) near.push({ x: p.x, y: p.y, d, t: i });
      }
    });
    let best = { end: { ax: x, ay: y }, trips: 0 };
    const n = Math.ceil(range);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        const long = hyp(i, j);
        if (long > range || long < 1 || !this.board.inside(tx + i, ty + j) || this.board.has(tx + i, ty + j, T.walk)) continue;
        const line: Line = [x, y, x + i, y + j];
        let trips = 0;
        let last = -9;
        let track = -1;
        for (const p of near) {
          if (offCord(line, p) > CORD_R || (p.t === track && p.d - last < 1.6)) continue;
          trips++;
          last = p.d;
          track = p.t;
        }
        // Of two that trip as many, the shorter one: easier to see what it does.
        if (trips - long * 0.01 > best.trips) best = { end: { ax: x + i, ay: y + j }, trips: trips - long * 0.01 };
      }
    }
    return best;
  }

  /** The tomato timer starts out aimed at the nearest bit of walkway. */
  private aimAtRoute(t: Tower): void {
    let gap = Infinity;
    const p = { x: 0, y: 0, dx: 0, dy: 0 };
    for (const tr of this.board.tracks.slice(0, this.board.routes)) {
      for (let d = 0; d <= tr.len; d += 0.25) {
        trackAt(tr, d, p);
        const g = hyp(p.x - t.x, p.y - t.y);
        if (this.onFloor(p) && g < gap) {
          gap = g;
          t.ax = Math.floor(p.x) + 0.5;
          t.ay = Math.floor(p.y) + 0.5;
        }
      }
    }
  }

  canUpgrade(t: Tower, path: number, player = 0): Check {
    if (path !== 0 && path !== 1 && path !== 2) return no('No such path.');
    const why = pathBlock(t.tiers, path);
    if (why) return no(why);
    const cost = this.upgradePrice(t, path)!;
    if (this.over) return no('The day is over.', cost);
    if (!this.mayTouch(t, player)) return no('That is not your tower.', cost);
    if (this.hazardOf('form') && !this.s.hazard.solved.includes(player)) return no('Sign the form first. HR is waiting.', cost);
    if (this.coffee(player) < cost) return no(NO_COFFEE, cost);
    return { ok: true, cost };
  }

  upgrade(id: number, path: number, player = 0): Check {
    const t = this.tower(id);
    if (!t) return no('No such tower.');
    const c = this.canUpgrade(t, path, player);
    if (!c.ok) return c;
    this.spend(player, c.cost!);
    t.spent += c.cost!;
    t.paid[player] = (t.paid[player] ?? 0) + c.cost!;
    t.tiers[path]++;
    const tot = this.s.totals;
    tot.upgrades++;
    const key = `${t.k}_${path}`;
    tot.tiers[key] = Math.max(tot.tiers[key] ?? 0, t.tiers[path]);
    this.stale();
    // A longer cord finds a better place by itself, unless you laid it.
    if (TOWERS[t.k].role === 'cord' && !t.aimed) Object.assign(t, this.bestCord(t.tx, t.ty, this.stats(t).range).end);
    this.emit({ t: 'upgraded', by: t.id, k: t.k, player, x: t.x, y: t.y });
    return c;
  }

  sell(id: number, player = 0): Check {
    const t = this.tower(id);
    if (!t) return no('No such tower.');
    if (this.over) return no('The day is over.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    const value = this.sellValue(t);
    // Everybody gets their own part back; what is in the pot belongs to the owner.
    let left = value;
    t.paid.forEach((n, p) => {
      if (!n || p === t.owner) return;
      const part = Math.floor(n * this.s.rules.sell);
      this.payTo(p, part);
      left -= part;
    });
    this.payTo(t.owner, left);
    this.s.totals.fromSales += value;
    this.s.totals.sold++;
    this.s.towers = this.s.towers.filter((o) => o !== t);
    this.s.cakes = this.s.cakes.filter((b) => b.by !== t.id);
    this.stale();
    this.emit({ t: 'sold', by: t.id, k: t.k, player, x: t.x, y: t.y });
    return { ok: true, cost: -value };
  }

  /** What emptying this pot pays now. An Offshore Account empties all of yours. */
  claimValue(t: Tower): number {
    const bank = this.stats(t).bank;
    if (!bank) return 0;
    const pots = bank.claimAll ? this.s.towers.filter((o) => o.owner === t.owner) : [t];
    return pots.reduce((sum, o) => sum + Math.floor(Math.floor(o.pot) * (1 + (bank.claimBonus ?? 0))), 0);
  }

  claim(id: number, player = 0): Check {
    const t = this.tower(id);
    if (!t) return no('No such tower.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    const bank = this.stats(t).bank;
    let sum = 0;
    for (const o of bank?.claimAll ? this.s.towers.filter((o) => o.owner === t.owner) : [t]) {
      const inside = Math.floor(o.pot);
      if (inside <= 0) continue;
      const n = Math.floor(inside * (1 + (bank?.claimBonus ?? 0)));
      o.pot -= inside;
      o.brewed += n;
      sum += n;
      this.emit({ t: 'claim', by: o.id, n });
    }
    if (sum <= 0) return no('The pot is empty.');
    this.payTo(t.owner, sum);
    this.s.totals.fromPots += sum;
    return { ok: true, cost: -sum };
  }

  aimMode(id: number, mode: TargetMode, player = 0): Check {
    const t = this.tower(id);
    if (!t || !TARGET_MODES.includes(mode)) return no('No such tower.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    t.mode = mode;
    return { ok: true };
  }

  turn(id: number, dir: number, player = 0): Check {
    const t = this.tower(id);
    if (!t || !['chair', 'fan', 'drawer', 'copy'].includes(TOWERS[t.k].role) || !DIRS[dir]) return no('That one does not turn.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    t.dir = dir;
    t.roll = 0;
    t.rolling = 0;
    t.cd = Math.min(t.cd, 0.5);
    this.stale();
    return { ok: true };
  }

  aimAt(id: number, tx: number, ty: number, player = 0): Check {
    const t = this.tower(id);
    const role = t && TOWERS[t.k].role;
    if (!t || (role !== 'mortar' && role !== 'cord')) return no('There is nothing to aim.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    if (!this.board.inside(tx, ty)) return no('That is outside the office.');
    if (role === 'cord' && hyp(tx + 0.5 - t.x, ty + 0.5 - t.y) > this.stats(t).range + 0.01) return no('The roll is not that long.');
    t.ax = tx + 0.5;
    t.ay = ty + 0.5;
    t.aimed = true;
    return { ok: true };
  }

  clearBoxes(tx: number, ty: number, player = 0): Check {
    const i = ty * this.board.w + tx;
    if (this.over) return no('The day is over.');
    if (!this.board.has(tx, ty, T.boxes)) return no('There are no boxes there.');
    if (!this.mayBuildAt(player, tx, ty)) return no('That part of the office belongs to someone else.');
    if (this.coffee(player) < E.BOX_COST) return no(NO_COFFEE, E.BOX_COST);
    this.spend(player, E.BOX_COST);
    this.board.open(i);
    this.s.cleared.push(i);
    this.emit({ t: 'boxes', tx, ty, player });
    return { ok: true, cost: E.BOX_COST };
  }

  gift(from: number, to: number, n: number): Check {
    if (this.s.shared) return no('You share one wallet already.');
    if (from === to || to < 0 || to >= this.s.players || this.s.gone.includes(to)) return no('Nobody to give it to.');
    const a = Math.floor(n);
    if (a <= 0 || this.coffee(from) < a) return no(NO_COFFEE);
    this.s.wallets[from] -= a;
    this.s.wallets[to] += a;
    this.emit({ t: 'gift', from, to, n: a });
    return { ok: true, cost: a };
  }

  /** Somebody went home: what they had is divided, what they built stays. */
  leave(player: number): void {
    const { s } = this;
    if (s.players < 2 || player < 0 || player >= s.players || s.gone.includes(player) || s.gone.length >= s.players - 1) return;
    s.gone.push(player);
    if (s.shared) return;
    const left = s.wallets[player];
    s.wallets[player] = 0;
    this.split(left);
  }

  /** A smoke break from the meta shop: Focus back, up to what you started with. */
  breather(n: number): Check {
    if (this.over || this.s.focus >= this.s.focusMax) return no('You are as focused as you will ever be.');
    this.s.focus = Math.min(this.s.focusMax, this.s.focus + n);
    return { ok: true };
  }

  // ---------------------------------------------------------------- Ctrl+Alt+Del

  get cadReady(): boolean {
    return this.s.phase === 'running' && this.time >= this.s.cadAt;
  }

  /** Everything hangs for a moment, the biggest problem is closed, and bosses lose a piece. */
  ctrlAltDel(player = 0): Check {
    if (this.s.phase !== 'running') return no('Nothing is running.');
    if (!this.cadReady) return no('Still restarting.');
    const here = this.s.foes.filter((f) => !f.gone && this.onFloor(f));
    if (!here.length) return no('Nothing is running.');
    let worst: Foe | null = null;
    for (const f of here) {
      f.stunT = Math.max(f.stunT, E.CAD_FREEZE);
      f.stunTakes = 1;
      if (COLLEAGUES[f.k].boss) damage(this, f, f.max * E.CAD_BOSS, { box: 'breaks', hit: false });
      else if (!worst || f.hp + f.shield > worst.hp + worst.shield) worst = f;
    }
    if (worst) {
      damage(this, worst, worst.hp + worst.shield + 1, { box: 'breaks', hit: false });
      killed(this, worst, 0.35);
    }
    for (const f of here) if (f.gone && f !== worst) killed(this, f, 0.35);
    this.s.cadAt = this.time + this.s.rules.cad;
    this.s.totals.cad++;
    this.emit({ t: 'cad', player, hits: here.length, gone: worst?.id ?? null });
    return { ok: true };
  }

  // ---------------------------------------------------------------- the day

  start(): void {
    if (this.s.phase !== 'plan') return;
    this.s.phase = 'running';
    this.nextWave(0);
  }

  /** Do not wait for the timer. Pays a little for the time you did not take. */
  callWave(): Check {
    if (this.s.phase === 'plan') {
      this.start();
      return { ok: true };
    }
    if (this.s.phase !== 'running' || this.s.wave >= this.waves.total) return no('No more waves to call.');
    if (this.s.mode === 'bossrush' && this.s.foes.some((f) => COLLEAGUES[f.k].boss)) return no('One boss at a time.');
    const n = Math.ceil(Math.max(0, this.s.timer) / E.EARLY_PER_COFFEE) * this.s.rules.early;
    this.s.totals.early++;
    this.nextWave(n);
    return { ok: true, cost: -n };
  }

  giveUp(): void {
    if (this.s.phase === 'plan') this.s.phase = 'running';
    this.finish('gaveup');
  }

  finish(reason: EndReason): void {
    if (this.over) return;
    this.s.phase = reason === 'won' ? 'won' : 'lost';
    this.s.reason = reason;
    this.emit({ t: 'end', reason });
  }

  private nextWave(early: number): void {
    const s = this.s;
    if (s.wave > 0) {
      const pay = E.salary(Math.min(s.wave, 25));
      s.totals.fromSalary += this.earn(pay);
      this.emit({ t: 'salary', n: pay });
      if (early > 0) s.totals.fromBonus += this.earn(early);
      this.payday();
    }
    const groups = this.waves.wave(s.wave);
    s.wave++;
    const b = this.board;
    const track = this.route(s.wave);
    const { shift, turn } = this.level;
    if (shift && s.wave > 1 && track !== this.route(s.wave - 1)) this.emit({ t: 'moved', route: track });
    if (turn?.every === 'wave' && s.wave > 1) this.quarter();
    let at = 0;
    let n = 0;
    for (const g of groups) {
      for (let i = 0; i < g.n; i++) {
        s.queue.push({ at: s.tick + Math.round(at * E.TICK_RATE), who: g.who, track: this.level.allDoors ? n % b.routes : track, hp: g.hp ?? 1 });
        at += g.gap;
        n++;
      }
    }
    s.queue.sort((a, c) => a.at - c.at);
    s.timer = s.mode === 'bossrush' ? RUSH_GAP : Math.max(E.WAVE_GAP, s.mode === 'endless' ? 13 : 0);
    this.emit({ t: 'wave', n: s.wave, of: this.waves.total, boss: bossOf(groups) !== null, early });
  }

  /** Start of a wave: pots and fresh pots. */
  private payday(): void {
    if (this.noCoffee) return;
    for (const t of this.s.towers) {
      const st = this.stats(t);
      if (st.bank) t.pot = Math.min(st.bank.cap, (t.pot + st.bank.perWave) * (1 + st.bank.interest));
      if (st.waveIncome > 0) {
        this.s.totals.fromMachines += this.earnFor(t.owner, st.waveIncome);
        t.brewed += st.waveIncome;
        this.emit({ t: 'coffee', by: t.id, n: st.waveIncome, pot: false });
      }
    }
  }

  step(): void {
    const s = this.s;
    if (s.phase !== 'running') return;
    s.tick++;
    stepHazard(this);
    this.stepRides();
    this.stepCrossings();
    this.stepLamps();
    if (s.stuck && this.time >= s.stuck.until) s.stuck = null;
    if (s.glow && this.time >= s.glow.until) {
      s.glow = null;
      this.stale();
    }
    while (s.queue.length && s.queue[0].at <= s.tick) {
      const q = s.queue.shift()!;
      spawnFoe(this, q.who, q.track, 0, false, q.hp);
    }
    this.byId.clear();
    for (const f of s.foes) this.byId.set(f.id, f);
    if (s.clouds.length || s.foes.some((f) => COLLEAGUES[f.k].boss?.smoke)) this.stale();
    stepBosses(this);
    stepAuras(this);
    stepTowers(this);
    stepCakes(this);
    stepFoes(this);
    stepPiles(this);
    stepCraters(this);
    if (s.clouds.length) {
      for (const c of s.clouds) c.life -= E.DT;
      s.clouds = s.clouds.filter((c) => c.life > 0);
      if (!s.clouds.length) this.stale();
    }
    s.foes = s.foes.filter((f) => !f.gone);
    s.totals.crowd = Math.max(s.totals.crowd, s.foes.length);
    if (this.over) return;
    const empty = s.foes.length === 0 && s.queue.length === 0;
    if (s.wave < this.waves.total) {
      if (empty && s.timer > E.CLEAR_GAP) s.timer = E.CLEAR_GAP;
      // In Boss Rush the next one waits politely until the last one has gone.
      if (s.mode === 'bossrush' && !empty) s.timer = Math.max(s.timer, E.CLEAR_GAP);
      s.timer -= E.DT;
      if (s.timer <= 0) this.nextWave(0);
    } else if (empty) this.finish('won');
  }

  /** Play on until the round ends or this many seconds have passed. For tests and bots. */
  run(seconds: number, each?: (g: Game) => void): void {
    const end = this.s.tick + Math.round(seconds * E.TICK_RATE);
    while (this.s.phase === 'running' && this.s.tick < end) {
      this.step();
      each?.(this);
    }
  }

  needsPlayer(player: number): boolean {
    return hazardOpen(this, player);
  }

  def(t: Tower): TowerDef {
    return TOWERS[t.k];
  }

  aims(k: string, t?: Tower): boolean {
    return needsSight(TOWERS[(t ? (this.original(t) ?? t) : { k }).k]);
  }
}

const newRules = (): Rules => ({ cad: E.CAD_COOLDOWN, early: 1, sell: E.SELL_SHARE, specials: 1 });

export function freshState(level: LevelDef, o: Options): State {
  const players = clamp(Math.floor(o.players ?? 1), 1, 8);
  const shared = players === 1 || (o.shared ?? false);
  const mode = o.mode ?? 'career';
  const coffee = (mode === 'bossrush' ? RUSH_COFFEE : E.startCoffee(mode === 'endless' ? 5 : level.id)) + (o.extraCoffee ?? 0);
  const focus = 100 + (o.extraFocus ?? 0);
  const seed = (o.seed ?? 1) | 0;
  return {
    level: level.id,
    mode,
    seed,
    rng: seed,
    tick: 0,
    nextId: 1,
    phase: 'plan',
    reason: null,
    focus,
    focusMax: focus,
    players,
    shared,
    own: players > 1 && (o.own ?? true),
    costMult: o.costMult ?? 1,
    rules: { ...newRules(), ...o.rules },
    // Everybody starts with the full amount, so nobody begins unable to build. Only income is split.
    wallets: Array.from({ length: shared ? 1 : players }, () => coffee),
    wave: 0,
    timer: E.WAVE_GAP,
    queue: [],
    foes: [],
    towers: [],
    piles: [],
    cakes: [],
    shells: [],
    craters: [],
    clouds: [],
    hazard: { on: false, next: level.hazard?.first ?? 0, until: 0, warned: false, solved: [], tx: -1, ty: -1 },
    stuck: null,
    glow: null,
    turned: 0,
    turnAt: 0,
    spin: 0,
    lamps: [],
    cleared: [],
    audit: null,
    cadAt: E.CAD_FIRST,
    zones: null,
    playerZone: [],
    gone: [],
    totals: newTotals(),
  };
}
