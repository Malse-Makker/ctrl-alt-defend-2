// Plain arithmetic and square roots only. Math.sin, cos, pow and hypot may round differently from
// one browser to the next, and in a team game every screen runs the same simulation.

export function hyp(dx: number, dy: number): number {
  return Math.sqrt(dx * dx + dy * dy);
}

/** x to a whole power, by multiplying. */
export function ipow(x: number, n: number): number {
  let r = 1;
  for (let i = 0; i < n; i++) r *= x;
  return r;
}

export function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** One step of mulberry32. The state lives in the game state, so a saved round rolls on the same way. */
export function rollFrom(state: number): { state: number; value: number } {
  const s = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return { state: s, value: ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
}

/** A short fingerprint of a piece of text, to compare two copies of the game. */
export function hashText(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return h >>> 0;
}
