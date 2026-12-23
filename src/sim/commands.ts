// Everything a player can do, as plain data. One player alone and a team on the server go through
// the same function, so they are held to the same rules.
import { TARGET_MODES, type Line, type TargetMode } from './data/towers';
import type { Game } from './game';
import type { Check } from './state';
import { answerPhone, solve, takePizza } from './systems/hazards';

export type Command =
  | { c: 'place'; k: string; tx: number; ty: number }
  | { c: 'upgrade'; id: number; line: Line }
  | { c: 'sell' | 'unwrap' | 'cup'; id: number }
  | { c: 'mode'; id: number; mode: TargetMode }
  | { c: 'turn'; id: number; dir: number }
  | { c: 'aim'; id: number; tx: number; ty: number }
  | { c: 'clear'; tx: number; ty: number }
  | { c: 'gift'; to: number; n: number }
  | { c: 'phone'; hang: boolean }
  | { c: 'next' | 'solve' | 'pizza' | 'cad' | 'undo' };

const int = (v: unknown, lo: number, hi: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= lo && v <= hi;

/** Checks the shape of something that came in over the network. Null when it is junk. */
export function parseCommand(raw: unknown): Command | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const { c, id, tx, ty } = o;
  const tile = int(tx, 0, 99) && int(ty, 0, 99);
  const tower = int(id, 1, 1e9);
  switch (c) {
    case 'place':
      return typeof o.k === 'string' && o.k.length < 24 && tile ? { c, k: o.k, tx, ty } : null;
    case 'upgrade':
      return tower && int(o.line, 0, 2) ? { c, id, line: o.line as Line } : null;
    case 'sell':
    case 'unwrap':
    case 'cup':
      return tower ? { c, id } : null;
    case 'mode':
      return tower && TARGET_MODES.includes(o.mode as TargetMode) ? { c, id, mode: o.mode as TargetMode } : null;
    case 'turn':
      return tower && int(o.dir, 0, 3) ? { c, id, dir: o.dir } : null;
    case 'aim':
      return tower && tile ? { c, id, tx, ty } : null;
    case 'clear':
      return tile ? { c, tx, ty } : null;
    case 'gift':
      return int(o.to, 0, 7) && int(o.n, 1, 1e6) ? { c, to: o.to, n: o.n } : null;
    case 'phone':
      return typeof o.hang === 'boolean' ? { c, hang: o.hang } : null;
    case 'next':
    case 'solve':
    case 'pizza':
    case 'cad':
    case 'undo':
      return { c };
    default:
      return null;
  }
}

export function apply(g: Game, player: number, m: Command): Check & { id?: number } {
  switch (m.c) {
    case 'place':
      return g.place(m.k, m.tx, m.ty, player);
    case 'upgrade':
      return g.upgrade(m.id, m.line, player);
    case 'sell':
      return g.sell(m.id, player);
    case 'unwrap':
      return g.unwrap(m.id, player);
    case 'cup':
      return g.sip(m.id, player);
    case 'undo':
      return g.undo(player);
    case 'mode':
      return g.aimMode(m.id, m.mode, player);
    case 'turn':
      return g.turn(m.id, m.dir, player);
    case 'aim':
      return g.aimAt(m.id, m.tx, m.ty, player);
    case 'clear':
      return g.clearBoxes(m.tx, m.ty, player);
    case 'gift':
      return g.gift(player, m.to, m.n);
    case 'next':
      return g.callWave();
    case 'solve':
      return solve(g, player);
    case 'phone':
      return answerPhone(g, player, m.hang);
    case 'pizza':
      return takePizza(g, player);
    case 'cad':
      return g.ctrlAltDel(player);
  }
}
