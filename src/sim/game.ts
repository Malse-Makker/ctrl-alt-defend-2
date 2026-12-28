// One round. All rules live here and in systems/. The same class runs in the browser, in the team
// server, in the tests and under the bots; it never looks at a clock, the screen or Math.random.
import { Board, DIRS, T, inLane } from './board';
import { COLLEAGUES } from './data/colleagues';
import type { Crossing, HazardDef, LevelDef } from './data/level-types';
import { FORK, TARGET_MODES, TOP, TOWERS, TOWER_ORDER, nextModel, type Line, type Near, type TargetMode, type TowerDef } from './data/towers';
import * as E from './economy';
import { clamp, hyp, rollFrom } from './math';
import { RUSH_COFFEE, RUSH_GAP, bossOf, waveSource, type WaveSource } from './modes';
import { trackAt } from './path';
import { TWISTS, type Twist, type TwistId } from './twists';
import { newTotals, type Check, type EndReason, type Ev, type Foe, type Mode, type State, type Rules, type Tower, type Undo } from './state';
import { canCopy, computeStats, copied, needsSight, stronger, type Stats } from './stats';
import { nextTo, stepAuras, stepFoes, spawnFoe } from './systems/foes';
import { stepBosses } from './systems/bosses';
import { hazardOpen, stepHazard } from './systems/hazards';
import { WIND_R, damage, killed, stepCraters, stepPiles, stepTowers } from './systems/towers';

export interface Options {
  seed?: number;
  mode?: Mode;
  /** From the meta shop. */
  costMult?: number;
  easy?: boolean;
  /** Something is different today. */
  twist?: TwistId | null;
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
  readonly twist: Twist | null;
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
    this.twist = s.twist ? TWISTS[s.twist] : null;
    this.waves = waveSource(level, s.mode, s.seed, s.twist);
    const only = this.twist?.only;
    this.shop = opts.shop ?? shopFor(level.id, s.mode).filter((k) => !only || !TOWERS[k].damageClass || TOWERS[k].damageClass === only);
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
    s.twist ??= null;
    s.catAt ??= 0;
    s.cups ??= [];
    s.cupAt ??= 0;
    s.undo ??= s.playerZone.map(() => null);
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

  /** What a tower would do on a tile, before you pay for it. */
  preview(k: string, tx: number, ty: number): Stats {
    return this.live({ id: 0, k, lv: 1, line: 0, stars: 0, tx, ty, x: tx + 0.5, y: ty + 0.5, dir: TOWERS[k].role === 'copy' ? Math.max(0, this.neighbour(tx, ty)) : 0 });
  }

  /** What it would do as another model. */
  asModel(t: Tower, lv: number, line: Line): Stats {
    return this.live({ ...t, lv, line });
  }

  private live(t: Pick<Tower, 'id' | 'k' | 'lv' | 'line' | 'stars' | 'tx' | 'ty' | 'x' | 'y' | 'dir'>): Stats {
    const from = this.original(t);
    const def = TOWERS[(from ?? t).k];
    let s = { ...computeStats(TOWERS[t.k], t.lv, t.line) };
    if (from) s = { ...copied(s, computeStats(def, from.lv, from.line)) };
    const b = this.board;
    const near = this.help(t);
    s.sees ||= near.sees;
    if (!s.global) {
      s.range *= near.range * this.smokeAt(t.x, t.y) * (def.role !== 'beam' && this.isDark(t.tx, t.ty) ? DARK_REACH : 1) * (b.has(t.tx, t.ty, T.raised) ? RAISED_REACH : 1);
    }
    let slower = near.speed;
    if (def.damageClass === 'digital' && b.has(t.tx, t.ty, T.badwifi)) slower /= WIFI_RATE;
    if (this.isCold(t.tx, t.ty)) slower /= COLD_RATE;
    s.interval *= slower;
    s.fill *= slower;
    // Things that never stop do more in the same time.
    const steady = def.role === 'shred' || def.role === 'beam' || def.role === 'fan' ? 1 / slower : 1;
    if (def.role === 'economy') return s;
    s = stronger(s, near.damage * (1 + t.stars * E.STAR_BONUS));
    return steady === 1 ? s : { ...s, dot: s.dot * steady };
  }

  /** Who helps this tower: good neighbours on the tiles around it that are working. */
  neighbours(t: Pick<Tower, 'id' | 'tx' | 'ty'>): { from: Tower; near: Near }[] {
    const out: { from: Tower; near: Near }[] = [];
    for (const p of this.s.towers) {
      if (p.quiet || !nextTo(p, t)) continue;
      const { near } = computeStats(TOWERS[p.k], p.lv, p.line);
      if (near) out.push({ from: p, near });
    }
    return out;
  }

  /** All of that together. Of each kind the best one counts. */
  help(t: Pick<Tower, 'id' | 'tx' | 'ty'>): Required<Near> {
    const a = { speed: 1, range: 1, damage: 1, sees: false, calm: false, discount: 0 };
    for (const { near: n } of this.neighbours(t)) {
      a.speed = Math.min(a.speed, n.speed ?? 1);
      a.range = Math.max(a.range, n.range ?? 1);
      a.damage = Math.max(a.damage, n.damage ?? 1);
      a.discount = Math.max(a.discount, n.discount ?? 0);
      a.sees ||= n.sees ?? false;
      a.calm ||= n.calm ?? false;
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
      // What the bin aims at stays where it was.
      if (TOWERS[o.k].role !== 'mortar') {
        o.ax = o.tx + 0.5;
        o.ay = o.ty + 0.5;
      }
    }
    s.turned++;
    s.spin = 1;
    this.stale();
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
      if (TOWERS[o.k].role !== 'mortar') {
        o.ax = o.x;
        o.ay = o.y;
      }
    });
    if (!moved) return;
    this.stale();
    for (const o of s.towers) {
      if (!board.loops.has(o.ty * board.w + o.tx)) continue;
      if (TOWERS[o.k].role === 'copy' && !this.original(o)) o.dir = Math.max(0, this.neighbour(o.tx, o.ty));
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

  /** On an easy day everybody who walks in has less to say. Some days, and in a team, they have more. */
  get light(): number {
    const team = 1 + E.TEAM_HP * (this.s.players - this.s.gone.length - 1);
    return (this.s.easy ? E.easyHp(this.level.id) : 1) * (this.twist?.hp ?? 1) * team;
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

  /** How many of these one player may have. */
  most(k: string): number {
    return TOWERS[k].special ? this.s.rules.specials : (TOWERS[k].limit ?? Infinity);
  }

  full(k: string, player: number): boolean {
    return this.copies(k, player) >= this.most(k);
  }

  copies(k: string, player: number): number {
    return this.s.towers.filter((t) => t.k === k && t.owner === player).length;
  }

  price(k: string, player = 0): number {
    return E.placePrice(E.towerDef(k), this.copies(k, player), this.s.costMult);
  }

  /** What the next model costs. At the fork `line` says which one. */
  upgradePrice(t: Tower, line: Line = t.line): number | null {
    const m = nextModel(TOWERS[t.k], t.lv, t.lv < FORK - 1 ? 0 : t.line || line);
    return m && Math.round(m.cost * this.s.costMult * (1 - this.help(t).discount));
  }

  /** What comes back when you sell. Before the day starts nothing has been used yet: all of it. */
  sellValue(t: Tower): number {
    return E.sellPrice(t.spent, this.share);
  }

  private get share(): number {
    return this.s.phase === 'plan' ? 1 : this.s.rules.sell;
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
    if (f & T.wet && def.role !== 'trap') return 'That is the queue for the soup. Only a Wet Floor Sign may stand there.';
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
    if (this.full(k, player)) return no(this.most(k) > 1 ? `You only get ${this.most(k)} of these.` : 'You only get one of these.', cost);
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
      lv: 1,
      line: 0,
      stars: 0,
      before: 0,
      mode: 'first',
      spent: cost,
      paid,
      cd: 0,
      t2: 0,
      pot: computeStats(TOWERS[k]).water,
      quiet: null,
      hush: 0,
      mop: 0,
      wrap: 0,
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
      warm: [],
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
    this.remember(t, player, cost, null);
    this.s.totals.built[k] = (this.s.totals.built[k] ?? 0) + 1;
    this.stale();
    this.emit({ t: 'placed', by: t.id, k, player, x: t.x, y: t.y });
    return { ...c, id: t.id };
  }

  /** A tower in a new place finds out for itself which way to face, or where to aim. */
  settle(t: Tower): void {
    const def = TOWERS[t.k];
    const { tx, ty } = t;
    const { range } = computeStats(def, t.lv, t.line);
    t.roll = t.rolling = 0;
    if (def.role === 'chair') t.dir = this.bestLane(tx, ty, range).dir;
    if (def.role === 'fan') t.dir = this.bestWind(tx, ty, range).dir;
    if (def.role === 'copy') t.dir = Math.max(0, this.neighbour(tx, ty));
    if (def.role === 'mortar') {
      if (!t.aimed) this.aimAtRoute(t);
    } else {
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

  /** The bin starts out aimed at the nearest bit of walkway. */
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

  /** Why this one cannot be ordered at all, whatever it costs. */
  modelWhy(t: Tower, line: Line = t.line): string | null {
    if (t.lv >= TOP) return 'This is the best one they make.';
    if (t.lv === FORK - 1 && !line) return 'Pick one of the two lines first.';
    if (t.lv === TOP - 1 && this.s.towers.some((o) => o !== t && o.k === t.k && o.owner === t.owner && o.lv === TOP && o.line === t.line)) return 'There is only one of these, and you have it.';
    return null;
  }

  canUpgrade(t: Tower, line: Line = t.line, player = 0): Check {
    const why = this.modelWhy(t, line);
    if (why) return no(why);
    const cost = this.upgradePrice(t, line)!;
    if (this.over) return no('The day is over.', cost);
    if (!this.mayTouch(t, player)) return no('That is not your tower.', cost);
    if (this.hazardOf('form') && !this.s.hazard.solved.includes(player)) return no('Sign the form first. HR is waiting.', cost);
    if (this.coffee(player) < cost) return no(NO_COFFEE, cost);
    return { ok: true, cost };
  }

  upgrade(id: number, line: Line = 0, player = 0): Check {
    const t = this.tower(id);
    if (!t) return no('No such tower.');
    const c = this.canUpgrade(t, line, player);
    if (!c.ok) return c;
    this.remember(t, player, c.cost!, { lv: t.lv, line: t.line, pot: t.pot });
    this.spend(player, c.cost!);
    t.spent += c.cost!;
    t.paid[player] = (t.paid[player] ?? 0) + c.cost!;
    if (t.lv === FORK - 1) t.line = line;
    t.lv++;
    const tot = this.s.totals;
    tot.upgrades++;
    const key = `${t.k}_${t.line}`;
    tot.models[key] = Math.max(tot.models[key] ?? 0, t.lv);
    this.stale();
    // A new cooler comes with a full bottle.
    t.pot = this.stats(t).water;
    if (TOWERS[t.k].role === 'lure') t.cd = 0;
    this.emit({ t: 'upgraded', by: t.id, k: t.k, player, x: t.x, y: t.y });
    return c;
  }

  // ---------------------------------------------------------------- changing your mind

  private remember(t: Tower, player: number, cost: number, was: Undo['was']): void {
    // Somebody else changed this one: what they remember about it is not true any more.
    this.s.undo.forEach((u, i) => u?.id === t.id && (this.s.undo[i] = null));
    this.s.undo[player] = { id: t.id, cost, was, until: this.time + E.UNDO_TIME, wave: this.s.wave, kills: t.kills, brewed: t.brewed };
  }

  /** What this player can still take back: the last thing, for a moment, as long as it did nothing yet. */
  canUndo(player = 0): Undo | null {
    const u = this.s.undo[player];
    if (!u || this.over || u.wave !== this.s.wave || (this.s.phase !== 'plan' && this.time > u.until)) return null;
    const t = this.tower(u.id);
    return t && t.kills === u.kills && t.brewed === u.brewed && this.mayTouch(t, player) ? u : null;
  }

  /** Back to how it was, with all of the Coffee. */
  undo(player = 0): Check {
    const u = this.canUndo(player);
    const t = u && this.tower(u.id);
    if (!u || !t) return no('Too late to take that back.');
    this.s.undo[player] = null;
    this.s.wallets[this.purse(player)] += u.cost;
    this.s.totals.spent -= u.cost;
    t.spent -= u.cost;
    t.paid[player] -= u.cost;
    if (u.was) {
      t.lv = u.was.lv;
      t.line = u.was.line;
      t.pot = u.was.pot;
      this.s.totals.upgrades--;
    } else {
      this.s.towers = this.s.towers.filter((o) => o !== t);
      this.s.totals.built[t.k]--;
    }
    this.stale();
    this.emit({ t: 'undone', by: t.id, k: t.k, player, x: t.x, y: t.y, gone: !u.was, n: u.cost });
    return { ok: true, cost: -u.cost };
  }

  sell(id: number, player = 0): Check {
    const t = this.tower(id);
    if (!t) return no('No such tower.');
    if (this.over) return no('The day is over.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    const value = this.sellValue(t);
    // Everybody gets their own part back.
    let left = value;
    t.paid.forEach((n, p) => {
      if (!n || p === t.owner) return;
      const part = Math.floor(n * this.share);
      this.payTo(p, part);
      left -= part;
    });
    this.payTo(t.owner, left);
    this.s.totals.fromSales += value;
    this.s.totals.sold++;
    this.s.towers = this.s.towers.filter((o) => o !== t);
    this.stale();
    this.emit({ t: 'sold', by: t.id, k: t.k, player, x: t.x, y: t.y });
    return { ok: true, cost: -value };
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
    if (!t || !['chair', 'fan', 'copy'].includes(TOWERS[t.k].role) || !DIRS[dir]) return no('That one does not turn.');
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
    if (!t || TOWERS[t.k].role !== 'mortar') return no('There is nothing to aim.');
    if (!this.mayTouch(t, player)) return no('That is not your tower.');
    if (!this.board.inside(tx, ty)) return no('That is outside the office.');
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

  /** Opens the parcel on a tower. Anybody in the team can, and there is Coffee in it. */
  unwrap(id: number, player = 0): Check {
    const t = this.tower(id);
    if (!t || !(t.wrap > 0)) return no('There is no parcel.');
    t.wrap = 0;
    this.s.totals.fromBonus += this.earnFor(player, E.PARCEL_COFFEE);
    this.emit({ t: 'unwrap', by: t.id, player, n: E.PARCEL_COFFEE });
    return { ok: true };
  }

  /** Now and then somebody who goes home leaves a cup behind. Who that is follows from the day, not from the dice. */
  leaveCup(f: Foe, after: number): void {
    const { s } = this;
    if (f.extra || this.time < s.cupAt || !this.onFloor(f) || rollFrom((s.seed ^ Math.imul(f.id, 2654435)) | 0).value * E.CUP_ONE_IN >= 1) return;
    const c = { id: s.nextId++, x: f.x, y: f.y, n: E.cupCoffee(s.wave), until: this.time + E.CUP_WARM + after };
    s.cups.push(c);
    s.cupAt = this.time + E.CUP_REST;
    this.emit({ t: 'cup', id: c.id, x: c.x, y: c.y, after });
  }

  /** Whoever is first. */
  sip(id: number, player = 0): Check {
    const c = this.s.cups.find((o) => o.id === id);
    if (!c) return no('Somebody was faster.');
    this.s.cups = this.s.cups.filter((o) => o !== c);
    this.payTo(player, c.n);
    this.s.totals.fromBonus += c.n;
    this.s.totals.cups++;
    this.emit({ t: 'sip', id, player, n: c.n, x: c.x, y: c.y });
    return { ok: true, cost: -c.n };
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
      if (COLLEAGUES[f.k].boss) damage(this, f, f.max * E.CAD_BOSS, { box: 'breaks' });
      else if (!worst || f.hp + f.shield > worst.hp + worst.shield) worst = f;
    }
    if (worst) {
      damage(this, worst, worst.hp + worst.shield + 1, { box: 'breaks' });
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

  /** Start of a wave: what the machines pay out, and every few waves a prize. */
  private payday(): void {
    if (!this.noCoffee) {
      for (const t of this.s.towers) {
        const n = this.stats(t).perWave;
        if (n <= 0) continue;
        this.s.totals.fromMachines += this.earnFor(t.owner, n);
        t.brewed += n;
        this.emit({ t: 'coffee', by: t.id, n });
      }
    }
    if (this.s.wave % E.STAR_EVERY === 0) this.crown();
  }

  /** Employee of the Month: whoever did the most since the last one. It works harder from then on. */
  private crown(): void {
    let best: Tower | null = null;
    for (const t of this.s.towers) if (t.dmg - t.before > (best ? best.dmg - best.before : 0)) best = t;
    for (const t of this.s.towers) t.before = t.dmg;
    if (!best) return;
    best.stars++;
    this.stale();
    this.emit({ t: 'star', by: best.id, n: best.stars });
  }

  step(): void {
    const s = this.s;
    if (s.phase !== 'running') return;
    s.tick++;
    stepHazard(this);
    if (s.cups.length && s.cups[0].until <= this.time) s.cups = s.cups.filter((c) => c.until > this.time);
    if (s.catAt > 0 && s.tick === s.catAt) this.emit({ t: 'awake' });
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
      spawnFoe(this, q.who, q.track, 0, false, q.hp * this.light);
    }
    this.byId.clear();
    for (const f of s.foes) this.byId.set(f.id, f);
    if (s.clouds.length || s.foes.some((f) => COLLEAGUES[f.k].boss?.smoke)) this.stale();
    stepBosses(this);
    stepAuras(this);
    stepTowers(this);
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
  const twist = o.twist ? TWISTS[o.twist] : null;
  const players = clamp(Math.floor(o.players ?? 1), 1, 8);
  const shared = players === 1 || (o.shared ?? false);
  const mode = o.mode ?? 'career';
  const coffee = (mode === 'bossrush' ? RUSH_COFFEE : E.startCoffee(mode === 'endless' ? 5 : level.id)) + (o.extraCoffee ?? 0) + (o.easy ? E.EASY_COFFEE : 0) + (twist?.coffee ?? 0);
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
    costMult: (o.costMult ?? 1) * (twist?.cost ?? 1),
    easy: o.easy ?? false,
    twist: o.twist ?? null,
    rules: { ...newRules(), ...o.rules },
    // Everybody starts with the full amount, so nobody begins unable to build. Only income is split.
    wallets: Array.from({ length: shared ? 1 : players }, () => coffee),
    wave: 0,
    timer: E.WAVE_GAP,
    queue: [],
    foes: [],
    towers: [],
    piles: [],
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
    catAt: 0,
    cups: [],
    cupAt: 0,
    undo: Array.from({ length: players }, () => null),
    zones: null,
    playerZone: [],
    gone: [],
    totals: newTotals(),
  };
}
