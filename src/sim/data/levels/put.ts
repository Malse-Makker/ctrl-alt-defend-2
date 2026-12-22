// Short ways to write down furniture, so a floor reads like a floor plan.
import type { Decor, Pt } from '../level-types';

type Opts = Record<string, string | number>;
type Turn = 0 | 1 | 2 | 3;

/** A piece of furniture that blocks its tiles. */
export const put = (p: string, x: number, y: number, w = 1, h = 1, t: Turn = 0, o?: Opts): Decor => ({ p, x, y, w, h, ...(t ? { t } : {}), ...(o ? { o } : {}) });

/** The same, but it hangs on a wall or lies on the floor. */
export const flat = (p: string, x: number, y: number, w = 1, h = 1, o?: Opts, t: Turn = 0): Decor => ({ ...put(p, x, y, w, h, t, o), flat: true });

/** Part of a circle as corners of a walkway, from angle `a` to `b` in degrees (0 is east, 90 south). Rounded, so every machine reads the same numbers. */
export const arc = (x: number, y: number, r: number, a: number, b: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [Math.round((x + r * Math.cos(t)) * 100) / 100, Math.round((y + r * Math.sin(t)) * 100) / 100];
  });
