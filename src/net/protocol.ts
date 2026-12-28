// What the browser and the team server say to each other. JSON, one object per message, `t` says what it is.
//
// The server plays the real game. It sends a log of what it did: so many ticks, then this command from that
// player, then so many ticks. Every browser plays the same log on its own copy, so nobody has to send
// positions around, and a fingerprint now and then shows whether the copies still agree.
import type { Command } from '../sim/commands';
import type { Mode, State } from '../sim/state';

export const MAX_PLAYERS = 8;
/** Seconds between two pieces of the log. */
export const FLUSH = 0.1;
/** Ticks between two fingerprints. */
export const HASH_EVERY = 90;

export interface TeamSettings {
  level: number;
  mode: Mode;
  /** One wallet for the whole team. */
  shared: boolean;
  /** Only the one who built a tower may upgrade or sell it. */
  own: boolean;
  /** Everybody who walks in gives up sooner. */
  easy: boolean;
}

export interface TeamPlayer {
  name: string;
  here: boolean;
  gone: boolean;
}

export interface TeamInfo {
  code: string;
  host: number;
  playing: boolean;
  settings: TeamSettings;
  /** The highest floor the host may pick. */
  reach: number;
  players: TeamPlayer[];
  speed: number;
  paused: boolean;
}

/** A piece of the log: ticks to play, a command to carry out, somebody who left, or a fingerprint to compare. */
export type Op = number | [player: number, c: Command] | { left: number } | { hash: number };

/** Things to call across the floor. The words live here, so nobody can type at strangers. */
export const CALLS = ['Help over here', 'I am saving up', 'Next wave, go', 'Wait a second', 'Nice one', 'Thank you', 'Coffee?'] as const;

export type ToServer =
  | { t: 'create'; name: string; v: string; reach: number }
  | { t: 'join'; code: string; name: string; v: string; reach: number }
  | { t: 'back'; code: string; token: string; v: string }
  | { t: 'set'; s: Partial<TeamSettings> }
  | { t: 'cmd'; c: Command }
  | { t: 'speed'; n: number }
  | { t: 'pause'; on: boolean }
  | { t: 'mark'; x: number; y: number }
  | { t: 'call'; n: number }
  | { t: 'go' | 'lobby' | 'leave' | 'sync' | 'ping' };

export type ToClient =
  | { t: 'in'; you: number; token: string; team: TeamInfo }
  | { t: 'team'; you: number; team: TeamInfo }
  | { t: 'begin'; state: State }
  | { t: 'log'; q: Op[] }
  | { t: 'no'; why: string }
  | { t: 'bad'; why: string; gone?: boolean }
  | { t: 'mark'; by: number; x: number; y: number }
  | { t: 'call'; by: number; n: number }
  | { t: 'pong' };

export const CODE = /^[A-HJ-NP-Z2-9]{5}$/;
export const cleanCode = (raw: string): string => raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
