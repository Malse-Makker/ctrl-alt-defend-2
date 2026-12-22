// One colour per seat in a team: the ring under your towers and the tag next to your name.
import type { RGB } from '../render/fx';

export const PLAYER: readonly RGB[] = [
  [0.89, 0.3, 0.18],
  [0.1, 0.6, 0.62],
  [0.95, 0.68, 0.2],
  [0.55, 0.75, 0.32],
  [0.94, 0.6, 0.62],
  [0.38, 0.52, 0.85],
  [0.98, 0.95, 0.85],
  [0.62, 0.42, 0.28],
];

/** The same colour for the interface. The picture works in linear light, the page does not. */
export const css = (seat: number): string => {
  const c = PLAYER[seat % PLAYER.length].map((v) => Math.round(255 * v ** 0.8));
  return `rgb(${c.join(' ')})`;
};
