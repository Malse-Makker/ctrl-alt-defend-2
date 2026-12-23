// What this browser remembers about you: stars, Recognition, what you bought, how you like the sound.
import { LEVEL_COUNT } from '../sim/data/levels';
import type { State } from '../sim/state';

export interface Settings {
  sfx: number;
  music: number;
  sound: boolean;
  /** auto measures and decides by itself. */
  quality: 'auto' | 'low' | 'medium' | 'high';
  /** No screen shake, no pulses. */
  calm: boolean;
  speed: number;
  /** The hand comes out by itself when you do nothing. */
  hints: boolean;
  /** An easy day: everybody gives up sooner. */
  easy: boolean;
  /** Read the cards and the notes out loud. */
  voice: boolean;
}

export interface Profile {
  v: 1;
  /** Random, only used to tell rounds apart in the statistics. */
  id: string;
  name: string;
  /** The picture on your badge: a colleague. */
  face: string;
  stars: Record<number, number>;
  /** Best Focus left, per floor. */
  best: Record<number, number>;
  recognition: number;
  perks: Record<string, number>;
  /** Colleagues and towers you have been introduced to. */
  met: string[];
  /** Hints that have been shown. */
  told: string[];
  /** Towers you have seen the card of. */
  tools: string[];
  rounds: number;
  /** Most waves (Endless) or bosses (Boss Rush) per floor, as `endless:4`. */
  records: Record<string, number>;
  /** Highest promotion that has been celebrated: 0, 5, 10, 15. */
  promoted: number;
  /** Things you did, added up over all your days: people, cat, pets, cups, cad, team, jobs. */
  tally: Record<string, number>;
  /** Model 5 towers and bosses you have had, and special days: `best:computer1`, `boss:ceo`, `feat:nomachine`. */
  done: string[];
  /** Stickers on your laptop, and how many of them you have looked at. */
  stickers: string[];
  looked: number;
  /** Today's job, the last one you did. */
  today: { day: number; known: number; score: number; stars: number; won: boolean } | null;
  settings: Settings;
}

/** More people can play on one device: everybody has a badge, and every badge has its own drawer. */
export const BADGES = 6;
const WHO = 'cad2.who';
const who = (): number => {
  try {
    const n = Number(localStorage.getItem(WHO));
    return Number.isInteger(n) && n > 0 && n < BADGES ? n : 0;
  } catch {
    return 0;
  }
};
const SLOT = who();
const drawer = (what: 'profile' | 'save', slot = SLOT): string => `cad2.${what}${slot ? `.${slot}` : ''}`;
const KEY = drawer('profile');
const SAVE = drawer('save');

const fresh = (): Profile => ({
  v: 1,
  id: Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''),
  name: '',
  face: '',
  stars: {},
  best: {},
  recognition: 0,
  perks: {},
  met: [],
  told: [],
  tools: [],
  rounds: 0,
  records: {},
  promoted: 0,
  tally: {},
  done: [],
  stickers: [],
  looked: 0,
  today: null,
  settings: { sfx: 0.8, music: 0.6, sound: true, quality: 'auto', calm: false, speed: 1, hints: true, easy: false, voice: false },
});

const read = <A>(key: string): A | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as A | null;
  } catch {
    return null;
  }
};

const write = (key: string, v: unknown): void => {
  try {
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(v));
  } catch {
    // Private window or full disk: the game goes on, it just does not remember.
  }
};

export class Store {
  readonly p: Profile;

  constructor() {
    const base = fresh();
    const old = read<Partial<Profile>>(KEY);
    this.p = old?.v === 1 ? { ...base, ...old, settings: { ...base.settings, ...old.settings } } : base;
  }

  keep(): void {
    write(KEY, this.p);
  }

  /** The highest floor the lift goes to. */
  get reach(): number {
    let n = 1;
    while (n < LEVEL_COUNT && (this.p.stars[n] ?? 0) > 0) n++;
    return n;
  }

  /** True the first time you ask about something. */
  first(list: 'met' | 'told' | 'tools', key: string): boolean {
    if (this.p[list].includes(key)) return false;
    this.p[list].push(key);
    this.keep();
    return true;
  }

  /** Did something, so many times. */
  count(key: string, n = 1): void {
    if (n > 0) this.p.tally[key] = (this.p.tally[key] ?? 0) + n;
  }

  wipe(): void {
    write(KEY, null);
    write(SAVE, null);
    write(WHO, null);
  }
}

/** A day you walked away from, as it was at the start of its last wave. */
export interface Saved {
  v: string;
  level: number;
  state: State;
}

export const saveRound = (s: Saved | null): void => write(SAVE, s);
export const savedRound = (): Saved | null => {
  const s = read<Saved>(SAVE);
  return s && s.v === __VERSION__ && s.state?.phase === 'running' ? s : null;
};

// ---------------------------------------------------------------- badges

export interface Badge {
  slot: number;
  name: string;
  face: string;
  stars: number;
  you: boolean;
}

/** Everybody who plays on this device. */
export function badges(): Badge[] {
  const out: Badge[] = [];
  for (let slot = 0; slot < BADGES; slot++) {
    const p = read<Partial<Profile>>(drawer('profile', slot));
    if (p?.v !== 1 && slot !== SLOT) continue;
    out.push({ slot, name: p?.name ?? '', face: p?.face ?? '', stars: Object.values(p?.stars ?? {}).reduce((a, b) => a + b, 0), you: slot === SLOT });
  }
  return out;
}

/** Somebody else sits down. The page has to load again after this. */
export function sitDown(slot: number): void {
  write(WHO, slot);
}

/** A new badge, with the settings of whoever is here now. Null when the box is empty. */
export function newBadge(name: string, face: string, like: Settings): number | null {
  for (let slot = 0; slot < BADGES; slot++) {
    if (read<Partial<Profile>>(drawer('profile', slot))?.v === 1 || slot === SLOT) continue;
    write(drawer('profile', slot), { ...fresh(), name, face, settings: { ...like } });
    write(drawer('save', slot), null);
    return slot;
  }
  return null;
}
