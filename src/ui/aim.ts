// Who a tower aims at, as a picture: three people on the walkway on their way to your desk, and the one
// it picks in red with a circle round them.
import type { TargetMode } from '../sim/data/towers';

const man = (x: number, k: number, on: boolean): string => {
  const y = 27;
  const c = on ? '#c9331d' : '#a99f86';
  return `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="-15" r="3.900" fill="${c}"/><path d="M-5 0c0-7 1.500-10 5-10s5 3 5 10z" fill="${c}"/></g>${on ? `<ellipse cx="${x}" cy="${y - 9 * k}" rx="${8.5 * k}" ry="${12 * k}" fill="none" stroke="#c9331d" stroke-width="2"/>` : ''}`;
};

/** The walkway goes from the door on the left to the desk on the right. */
export function aimPic(mode: TargetMode, trap = false): string {
  const at = mode === 'last' ? 0 : mode === 'closest' ? 1 : mode === 'farthest' ? 2 : 2;
  const xs = [21, 44, 67];
  const size = mode === 'strongest' || mode === 'weakest' ? [0.72, 1.22, 0.95] : [1, 1, 1];
  const pick = mode === 'strongest' ? (trap ? -1 : 1) : mode === 'weakest' ? 0 : at;
  const tower = mode === 'closest' ? 44 : mode === 'farthest' ? 14 : -1;
  const drop = (x: number): string => `<ellipse cx="${x}" cy="27" rx="9" ry="3.600" fill="#2b8fa3"/>`;
  return `<svg viewBox="0 0 96 40" width="96" height="40" aria-hidden="true"><path d="M2 28.500h92" stroke="#e0a83a" stroke-width="7"/><path d="M3 9h7v19H3z" fill="#4d4a3e"/><circle cx="8.200" cy="19" r="1" fill="#f6eeda"/><path d="M80 17h14v3h-1.500v9h-2.500v-9h-6v9h-2.500v-9H80z" fill="#6b4429"/>${trap ? (pick < 0 ? xs.map(drop).join('') : drop(xs[pick])) : xs.map((x, i) => man(x, size[i], i === pick)).join('')}${tower >= 0 ? `<path d="M${tower - 5} 33.500h10v5h-10z" fill="#14696a"/>` : ''}</svg>`;
}
