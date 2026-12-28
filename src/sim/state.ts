// The whole round as plain data. JSON.stringify(state) is a save game, the message a late player
// gets when joining, and what two copies of the game compare to know they still agree.
import type { HazardDef } from './data/level-types';
import type { Line, TargetMode } from './data/towers';
import type { TwistId } from './twists';

export type Mode = 'career' | 'bossrush' | 'endless';
export type Phase = 'plan' | 'running' | 'won' | 'lost';
export type EndReason = 'won' | 'burnout' | 'gaveup';
/** Why a tower is quiet: somebody is restarting it, a crying fit, no internet, a phone call, an audit, a parcel on top. */
export type Quiet = 'off' | 'cry' | 'net' | 'phone' | 'audit' | 'parcel';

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
  /** The note on them: how much more they take from every tower, and for how long. */
  vul: number;
  vulT: number;
  /** The water cooler they are standing at. */
  wait: number;
  /** Has bought something from a machine. Once a day is enough. */
  fed: boolean;
  /** Coolers they have been to already. */
  had: number[];
  /** Another date: walking back until here (-1: just walking), and how often they have fallen for it. */
  back: number;
  sent: number;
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
  /** Tiles still to go after the bell. */
  lift: number;
  /** 1: has been copied. 2: is the copy. */
  twin: 0 | 1 | 2;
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
  /** Which model it is (1 to 5), and from 3 on which line of the catalogue. */
  lv: number;
  line: Line;
  /** How often it was Employee of the Month, and what it had done when the last one was picked. */
  stars: number;
  before: number;
  mode: TargetMode;
  spent: number;
  /** What each player put in. */
  paid: number[];
  cd: number;
  /** Second timer: the brew, the gust, the heat. */
  t2: number;
  /** The Water Cooler: what is left in the bottle. */
  pot: number;
  quiet: Quiet | null;
  hush: number;
  mop: number;
  /** Seconds until the parcel on top of it opens by itself. */
  wrap: number;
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
  /** Whom this tower is busy with (in the light, in the teeth), and a number for each: the heat. */
  who: number[];
  when: number[];
  /** The Desk Lamp: who has just been in the light, and how warm they still are. */
  warm: [id: number, heat: number][];
  /** The Paper Bin: where it lands. */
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

export interface Shell {
  by: number;
  /** Which of the balls of one throw. */
  n: number;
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
  /** How fast people get through it. */
  mult: number;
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

/** A cup somebody left behind. Tap it before it is cold. */
export interface Cup {
  id: number;
  x: number;
  y: number;
  /** Coffee in it, and the second it is cold. */
  n: number;
  until: number;
}

/** The last thing somebody bought, for as long as they can still change their mind. */
export interface Undo {
  id: number;
  cost: number;
  /** A better model: what it was before. Null when the whole tower was new. */
  was: { lv: number; line: Line; pot: number } | null;
  until: number;
  wave: number;
  /** What the tower had done by then. Once it has been useful it is too late. */
  kills: number;
  brewed: number;
}

export interface Totals {
  fromKills: number;
  fromSalary: number;
  fromMachines: number;
  fromBonus: number;
  fromSales: number;
  spent: number;
  kills: Record<string, number>;
  leaks: Record<string, number>;
  lost: Record<string, number>;
  built: Record<string, number>;
  /** The best model of every tower and line that was ordered. */
  models: Record<string, number>;
  upgrades: number;
  sold: number;
  early: number;
  firstLeak: number;
  crowd: number;
  cad: number;
  /** People the cat kept busy, and cups you picked up. */
  cat: number;
  cups: number;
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
  /** An easy day: everybody gives up sooner. */
  easy: boolean;
  /** What is different today. */
  twist: TwistId | null;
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
  /** The cat on your desk is awake from this tick on. */
  catAt: number;
  cups: Cup[];
  /** Nobody leaves another cup before this second. */
  cupAt: number;
  /** Per player. */
  undo: (Undo | null)[];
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
  | { t: 'shot'; by: number; foe: number; fx: number; fy: number; x: number; y: number; fly: number; dmg: number; blocked: boolean; dead: boolean; how: 'shot' | 'hop' | 'slip' | 'slam' | 'chair' | 'splat' | 'beat' }
  | { t: 'kill'; id: number; k: string; x: number; y: number; pay: number; after: number }
  | { t: 'leak'; id: number; k: string; focus: number }
  | { t: 'split'; id: number; into: string; n: number }
  | { t: 'gate'; id: number; x: number; y: number; cup: boolean }
  | { t: 'turned'; n: number }
  | { t: 'moved'; route: number }
  | { t: 'cross'; i: number; on: boolean }
  | { t: 'lamp'; i: number; on: boolean }
  | { t: 'coffee'; by: number; n: number }
  | { t: 'sale'; by: number; id: number; n: number }
  | { t: 'star'; by: number; n: number }
  | { t: 'placed' | 'upgraded' | 'sold'; by: number; k: string; player: number; x: number; y: number }
  | { t: 'boxes'; tx: number; ty: number; player: number }
  | { t: 'gift'; from: number; to: number; n: number }
  | { t: 'pulse'; by: number; r: number; hits: number }
  | { t: 'slam'; by: number; spots: { x: number; y: number }[]; r: number }
  | { t: 'burst'; by: number; x: number; y: number; r: number }
  | { t: 'sent'; by: number; id: number }
  | { t: 'meeting'; by: number; r: number; hits: number }
  | { t: 'gust'; by: number; hits: number }
  | { t: 'water'; by: number; empty: boolean }
  | { t: 'puddle'; by: number; pile: number }
  | { t: 'roll'; by: number }
  | { t: 'lob'; by: number; x: number; y: number; fly: number; i: number }
  | { t: 'boom'; by: number; x: number; y: number; r: number; i: number }
  | { t: 'phase'; id: number; phase: 2 | 3; called: number }
  | { t: 'calls'; id: number; n: number }
  | { t: 'cry'; id: number; r: number }
  | { t: 'puff'; id: number }
  | { t: 'woke'; id: number }
  | { t: 'swapped'; id: number; a: number; b: number }
  | { t: 'swept'; id: number; n: number }
  | { t: 'mopped'; by: number }
  | { t: 'audit'; k: string }
  | { t: 'bell'; id: number; r: number; who: number[] }
  | { t: 'parcel'; id: number; by: number }
  | { t: 'unwrap'; by: number; player: number; n: number }
  | { t: 'copied'; id: number; from: number; to: number }
  | { t: 'collapse'; id: number }
  | { t: 'heal'; id: number; r: number; n: number }
  | { t: 'warn'; kind: HazardDef['kind']; at: number }
  | { t: 'hazard'; kind: HazardDef['kind']; on: boolean; until: number }
  | { t: 'solved'; player: number; n: number }
  | { t: 'phone'; tx: number; ty: number; hung: boolean; n: number }
  | { t: 'pizza'; tx: number; ty: number; player: number; n: number }
  | { t: 'cat'; id: number; k: string; x: number; y: number }
  | { t: 'awake' }
  | { t: 'cup'; id: number; x: number; y: number; after: number }
  | { t: 'sip'; id: number; player: number; n: number; x: number; y: number }
  | { t: 'undone'; by: number; k: string; player: number; x: number; y: number; gone: boolean; n: number }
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
    fromBonus: 0,
    fromSales: 0,
    spent: 0,
    kills: {},
    leaks: {},
    lost: {},
    built: {},
    models: {},
    upgrades: 0,
    sold: 0,
    early: 0,
    firstLeak: 0,
    crowd: 0,
    cad: 0,
    cat: 0,
    cups: 0,
  };
}
