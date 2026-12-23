// The hand that shows what to do: it taps on something, or drags a tower to a tile. No words needed.
import './pointer.css';
import { calm, h } from './dom';

export interface Spot {
  x: number;
  y: number;
}

const HAND = `<svg viewBox="0 0 110 122" width="88" height="98" aria-hidden="true"><g transform="rotate(-18 40 50)" stroke="#1d2421" stroke-width="4.500" stroke-linejoin="round" stroke-linecap="round"><path d="M41 93h45v21H41z" fill="#14696a"/><path d="M31 12a8 8 0 0 1 16 0v31c2-6 14-6 16 1 2-5 13-4 14.500 3 3-4 11.500-2 11.500 5v21c0 13-8 22-20 22H51c-9 0-14-4-18-11L18 63c-5-8 5-16 11-9l2 3z" fill="#fbf8f0"/><path d="M47 43v15M63 44v14M77.500 48v11" fill="none" stroke-width="3.500"/><circle cx="50" cy="103.500" r="2.600" fill="#fbf8f0" stroke="none"/></g></svg>`;
/** Where the tip of the finger is in that picture. */
const TIP = { x: 20, y: 6 };

const ease = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Pointer {
  readonly el: HTMLElement;
  private readonly hand: HTMLElement;
  private readonly ghost: HTMLImageElement;
  private readonly ring: HTMLElement;
  /** What it is showing now. tools/follow.ts does the same with a real mouse. */
  now: { to: Spot; from?: Spot } | null = null;
  private t = 0;
  private key = '';

  constructor(root: HTMLElement) {
    this.hand = h('div', { class: 'finger', html: HAND });
    this.ghost = h('img', { class: 'carry hide', alt: '' });
    this.ring = h('i', { class: 'ripple' });
    this.el = h('div', { class: 'pointer hide', 'aria-hidden': 'true' }, this.ring, this.ghost, this.hand);
    root.append(this.el);
  }

  get on(): boolean {
    return !this.el.classList.contains('hide');
  }

  hide(): void {
    if (!this.on) return;
    this.el.classList.add('hide');
    this.key = '';
    this.now = null;
  }

  /** Every frame: the camera and the papers on the desk move. With `from` it is a drag. */
  show(dt: number, to: Spot, from?: Spot, image?: string): void {
    const key = `${from ? 'd' : 't'}${image ?? ''}`;
    if (!this.on || key !== this.key) {
      this.t = 0;
      this.key = key;
      this.el.classList.remove('hide');
      if (image) this.ghost.src = image;
      this.ghost.classList.toggle('hide', !image || !from);
    }
    this.t += dt;
    this.now = { to, from };
    let at = to;
    let press: number;
    let ripple: number;
    if (from) {
      // Press, carry, let go, and a moment to look at it.
      const t = calm() ? 1.5 : this.t % 2.6;
      const k = ease(Math.max(0, Math.min(1, (t - 0.45) / 1.15)));
      at = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
      press = Math.min(1, t / 0.35) * (t > 1.75 ? Math.max(0, 1 - (t - 1.75) / 0.25) : 1);
      ripple = t > 1.6 ? (t - 1.6) / 0.7 : t < 0.7 ? t / 0.7 : 1;
      this.ghost.style.opacity = String(t < 0.3 ? 0 : t > 2.2 ? Math.max(0, 1 - (t - 2.2) / 0.3) : 0.92);
      this.ghost.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -58%)`;
      this.hand.style.opacity = String(t > 2.25 ? Math.max(0, 1 - (t - 2.25) / 0.25) : Math.min(1, t / 0.2));
    } else {
      const t = calm() ? 0.5 : (this.t % 1.05) / 1.05;
      press = t < 0.4 ? ease(t / 0.4) : t < 0.6 ? 1 : Math.max(0, 1 - ease((t - 0.6) / 0.4));
      ripple = t > 0.4 ? (t - 0.4) / 0.6 : 1;
      this.hand.style.opacity = '1';
    }
    const off = (1 - press) * 20;
    this.hand.style.transform = `translate(${at.x - TIP.x + off * 0.5}px, ${at.y - TIP.y + off}px) scale(${1 - press * 0.07})`;
    this.ring.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(${0.25 + ripple * 0.95})`;
    this.ring.style.opacity = String(Math.max(0, 1 - ripple));
  }
}

/** The middle of something on a sheet, scrolled into sight if it has to be. */
export function onSheet(e: Element | null | undefined): Spot | null {
  const sheet = e?.closest('.sheet')?.getBoundingClientRect();
  const r = e?.getBoundingClientRect();
  if (e && sheet && r && (r.top < sheet.top || r.bottom > sheet.bottom)) e.scrollIntoView({ block: 'nearest' });
  return middle(e);
}

/** The middle of something on the page. */
export function middle(e: Element | null | undefined): Spot | null {
  const r = e?.getBoundingClientRect();
  return r && r.width > 0 && r.bottom > 0 && r.top < innerHeight ? { x: r.left + r.width / 2, y: r.top + r.height * 0.56 } : null;
}
