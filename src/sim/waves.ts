import { COLLEAGUES, weight } from './data/colleagues';

export interface Group {
  who: string;
  n: number;
  gap: number;
  /** HP times this: a stressed version, a bit bigger too. Keeps a busy wave from being three hundred people. */
  hp?: number;
}

const PART = /^([a-z]+):(\d+)@(\d+(?:\.\d+)?)(?:x(\d+(?:\.\d+)?))?$/;

/** Reads "intern:5@0.8 + newhire:2@1.2x1.5": who, how many, seconds apart, and how heavy. Throws on anything it does not understand. */
export function parseWave(spec: string): Group[] {
  return spec.split('+').map((raw) => {
    const m = PART.exec(raw.trim());
    if (!m) throw new Error(`Bad group "${raw.trim()}" in wave "${spec}"`);
    const [, who, n, gap, hp] = m;
    if (!COLLEAGUES[who]) throw new Error(`Unknown colleague "${who}" in wave "${spec}"`);
    if (Number(n) < 1 || Number(gap) <= 0) throw new Error(`Empty group in wave "${spec}"`);
    return hp ? { who, n: Number(n), gap: Number(gap), hp: Number(hp) } : { who, n: Number(n), gap: Number(gap) };
  });
}

export function waveWeight(groups: readonly Group[]): number {
  return groups.reduce((sum, g) => sum + g.n * weight(g.who) * (g.hp ?? 1), 0);
}

export function isBossWave(groups: readonly Group[]): boolean {
  return groups.some((g) => COLLEAGUES[g.who].boss !== undefined);
}
