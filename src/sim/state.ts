// The whole round as plain data. JSON.stringify(state) is a save game, the message a late player
// gets when joining, and what two copies of the game compare to know they still agree.
import type { HazardDef } from './data/level-types';
import type { TargetMode, Tiers } from './data/towers';

export type Mode = 'career' | 'bossrush' | 'endless';
export type Phase = 'plan' | 'running' | 'won' | 'lost';
export type EndReason = 'won' | 'burnout' | 'gaveup';
/** Why a tower is quiet: somebody is restarting it, a crying fit, no internet, a phone call, an audit. */
export type Quiet = 'off' | 'cry' | 'net' | 'phone' | 'audit';

export interface Foe {
  id: number;
  k: string;
  hp: number;
  max: number;
  shield: number;
  shieldMax: number;
  track: number;
  d: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** Came in with a boss or out of someone else, not with the wave. */
  extra: boolean;
  born: number;
  slow: number;
  slowT: number;
  haste: number;
  stunT: number;
  stunTakes: number;
  /** Bosses get used to being stunned: the next one lands this much. */
  stunFall: number;
  stunRest: number;
  vul: number;
  vulT: number;
  bleed: number;
  bleedT: number;
  bleedBy: number;
  /** What they carry around with them, and pass on to whoever they walk next to: a tune (1) or a smell (2). */
  worm: 0 | 1 | 2;
  /** The tower that keeps them waiting: a number, or cake. */
  wait: number;
  /** How the wind changes their pace. */
  wind: number;
  /** Visible to every tower: for good, or until this tick. */
  exposed: boolean;
  shownUntil: number;
  shown: boolean;
  gateT: number;
  /** Seconds of caffeine left, and how much faster it makes them. */
  buzz: number;
  buzzBy: number;
  /** The Sleepyhead has been hit. */
  awake: boolean;
  phase: 1 | 2 | 3;
  callT: number;
  actT: number;
  gone: boolean;
}

export interface Tower {
  id: number;
  k: string;
  owner: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  tiers: Tiers;
  mode: TargetMode;
  spent: number;
  /** What each player put in. */
  paid: number[];
  cd: number;
  /** Second timer: the brew, the thing in the microwave, the gust, the heat. */
  t2: number;
  pot: number;
  quiet: Quiet | null;
  hush: number;
  mop: number;
  rate: number;
  /** Nobody to shoot at although somebody is close: hidden, or behind something. */
  idle: 'hidden' | 'sight' | null;
  idleT: number;
  /** The chair: which way, how far out, rolling out (1), back (-1) or waiting (0). */
  dir: number;
  roll: number;
  rolling: number;
  chair: number;
  knocked: number[];
  /** Whom this tower is busy with (waiting, in the light, on the tape), and a number for each: heat, or the tick it is over. */
  who: number[];
  when: number[];
  /** The catapult: where it lands. The tape: where the strip ends. */
  ax: number;
  ay: number;
  /** Somebody chose that place. */
  aimed: boolean;
  dmg: number;
  kills: number;
  shots: number;
  brewed: number;
}

export interface Pile {
  id: number;
  by: number;
  x: number;
  y: number;
  left: number;
  of: number;
  life: number;
  hit: number[];
}

export interface Cake {
  id: number;
  by: number;
  track: number;
  d: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** Slices left, and how many there were. */
  hp: number;
  max: number;
  life: number;
}

export interface Shell {
  by: number;
  x: number;
  y: number;
  at: number;
}

export interface Crater {
  by: number;
  x: number;
  y: number;
  r: number;
  dps: number;
  life: number;
}

export interface Cloud {
  x: number;
  y: number;
  r: number;
  reach: number;
  life: number;
}

export interface Spawn {
  /** Tick at which this person walks in. */
  at: number;
  who: string;
  track: number;
  hp: number;
}

export interface HazardState {
  on: boolean;
  /** Seconds of play: when the next one starts, and when this one ends. */
  next: number;
  until: number;
  warned: boolean;
  solved: number[];
  /** Where it rings, or where the pizza is. */
  tx: number;
  ty: number;
}

export interface Totals {
  fromKills: number;
  fromSalary: number;
  fromMachines: number;
  fromPots: number;
  fromBonus: number;
  fromSales: number;
  spent: number;
  kills: Record<string, number>;
  leaks: Record<string, number>;
  lost: Record<string, number>;
  built: Record<string, number>;
  tiers: Record<string, number>;
  upgrades: number;
  sold: number;
  early: number;
  firstLeak: number;
  crowd: number;
  cad: number;
}

/** What perks change about a day. */
export interface Rules {
  /** Seconds before Ctrl+Alt+Del works again. */
  cad: number;
  /** What calling a wave early pays, times this. */
  early: number;
  /** Part of the price you get back when you sell. */
  sell: number;
  /** How many of each special one player may have. */
  specials: number;
}

export interface State {
  level: number;
  mode: Mode;
  seed: number;
  rng: number;
  tick: number;
  nextId: number;
  phase: Phase;
  reason: EndReason | null;
  focus: number;
  focusMax: number;
  players: number;
  shared: boolean;
  own: boolean;
  costMult: number;
  rules: Rules;
  wallets: number[];
  /** Waves that have started. */
  wave: number;
  /** Seconds until the next one. */
  timer: number;
  queue: Spawn[];
  foes: Foe[];
  towers: Tower[];
  piles: Pile[];
  cakes: Cake[];
  shells: Shell[];
  craters: Crater[];
  clouds: Cloud[];
  hazard: HazardState;
  /** A desk stuck on a call, and a spot lit by a pizza box. */
  stuck: { tx: number; ty: number; until: number } | null;
  glow: { x: number; y: number; r: number; until: number } | null;
  /** Quarter turns the table has made, and when the next one comes (in seconds of play). */
  turned: number;
  turnAt: number;
  /** How much of the last quarter is still to go: 1 to 0. */
  spin: number;
  /** Per motion lamp: the second it goes out. */
  lamps: number[];
  cleared: number[];
  audit: { k: string; until: number } | null;
  /** Ctrl+Alt+Del works again at this second. */
  cadAt: number;
  zones: number[] | null;
  playerZone: number[];
  /** Players who left for good. Their Coffee went to the others, their towers belong to everybody. */
  gone: number[];
  totals: Totals;
}

/** What happened in a tick, for the picture and the sound. Not part of the state. */
export type Ev =
  | { t: 'wave'; n: number; of: number; boss: boolean; early: number }
  | { t: 'salary'; n: number }
  | { t: 'spawn'; id: number; k: string }
  | { t: 'shot'; by: number; foe: number; fx: number; fy: number; x: number; y: number; fly: number; dmg: number; blocked: boolean; dead: boolean; how: 'shot' | 'hop' | 'tack' | 'slam' | 'chair' | 'splat' | 'served' | 'stuck' }
  | { t: 'kill'; id: number; k: string; x: number; y: number; pay: number; after: number }
  | { t: 'leak'; id: number; k: string; focus: number }
  | { t: 'split'; id: number; into: string; n: number }
  | { t: 'gate'; id: number; x: number; y: number; cup: boolean }
  | { t: 'turned'; n: number }
  | { t: 'moved'; route: number }
  | { t: 'cross'; i: number; on: boolean }
  | { t: 'lamp'; i: number; on: boolean }
  | { t: 'coffee'; by: number; n: number; pot: boolean }
  | { t: 'claim'; by: number; n: number }
  | { t: 'placed' | 'upgraded' | 'sold'; by: number; k: string; player: number; x: number; y: number }
  | { t: 'boxes'; tx: number; ty: number; player: number }
  | { t: 'gift'; from: number; to: number; n: number }
  | { t: 'pulse'; by: number; r: number; stun: boolean }
  | { t: 'pop'; by: number; x: number; y: number; r: number; hits: number }
  | { t: 'ticket'; by: number; id: number; n: number }
  | { t: 'gust'; by: number; hits: number }
  | { t: 'cup'; by: number; id: number }
  | { t: 'drawer'; by: number; dirs: number[] }
  | { t: 'cake'; by: number; id: number; x: number; y: number }
  | { t: 'tacks'; by: number; pile: number }
  | { t: 'roll'; by: number }
  | { t: 'lob'; by: number; x: number; y: number; fly: number }
  | { t: 'boom'; by: number; x: number; y: number; r: number }
  | { t: 'phase'; id: number; phase: 2 | 3; called: number }
  | { t: 'calls'; id: number; n: number }
  | { t: 'cry'; id: number; r: number }
  | { t: 'puff'; id: number }
  | { t: 'woke'; id: number }
  | { t: 'swapped'; id: number; a: number; b: number }
  | { t: 'swept'; id: number; n: number }
  | { t: 'mopped'; by: number }
  | { t: 'audit'; k: string }
  | { t: 'collapse'; id: number }
  | { t: 'heal'; id: number; r: number; n: number }
  | { t: 'warn'; kind: HazardDef['kind']; at: number }
  | { t: 'hazard'; kind: HazardDef['kind']; on: boolean; until: number }
  | { t: 'solved'; player: number; n: number }
  | { t: 'phone'; tx: number; ty: number; hung: boolean; n: number }
  | { t: 'pizza'; tx: number; ty: number; player: number; n: number }
  | { t: 'cad'; player: number; hits: number; gone: number | null }
  | { t: 'end'; reason: EndReason };

export interface Check {
  ok: boolean;
  why?: string;
  cost?: number;
}

export function newTotals(): Totals {
  return {
    fromKills: 0,
    fromSalary: 0,
    fromMachines: 0,
    fromPots: 0,
    fromBonus: 0,
    fromSales: 0,
    spent: 0,
    kills: {},
    leaks: {},
    lost: {},
    built: {},
    tiers: {},
    upgrades: 0,
    sold: 0,
    early: 0,
    firstLeak: 0,
    crowd: 0,
    cad: 0,
  };
}
