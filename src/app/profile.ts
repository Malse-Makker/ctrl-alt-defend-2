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
}

export interface Profile {
  v: 1;
  /** Random, only used to tell rounds apart in the statistics. */
  id: string;
  name: string;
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
  settings: Settings;
}

const KEY = 'cad2.profile';
const SAVE = 'cad2.save';

const fresh = (): Profile => ({
  v: 1,
  id: Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join(''),
  name: '',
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
  settings: { sfx: 0.8, music: 0.6, sound: true, quality: 'auto', calm: false, speed: 1, hints: true, easy: false },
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

  wipe(): void {
    write(KEY, null);
    write(SAVE, null);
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
