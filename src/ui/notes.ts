// Paper that turns up while you work: refusals, announcements, cards of new people, the name on the door of a boss.
import './notes.css';
import { sign, type SignName } from './signs';
import { cls, h, text } from './dom';
import { voice } from './voice';

export class Notes {
  readonly el: HTMLElement;
  private readonly slip: HTMLElement;
  private readonly memo: HTMLElement;
  private readonly plate: HTMLElement;
  private readonly plateName: HTMLElement;
  private readonly plateBar: HTMLElement;
  private readonly plateHp: HTMLElement;
  private readonly live: HTMLElement;
  private slipT = 0;
  private memoT = 0;
  private queue: { title: string; line: string; img?: string; sign?: [SignName, 'warn' | 'power' | 'good']; sec: number; boss: boolean }[] = [];
  private card: { el: HTMLElement; t: number } | null = null;
  private readonly waiting: { make: (close: () => void) => HTMLElement; sec: number }[] = [];

  constructor(root: HTMLElement) {
    this.slip = h('div', { class: 'slip hide' });
    this.memo = h('div', { class: 'memo off' });
    this.plateName = h('span', { class: 'nm' });
    this.plateBar = h('i');
    this.plateHp = h('span', { class: 'num' });
    this.plate = h('div', { class: 'plate off' }, h('div', { class: 'row' }, this.plateName, this.plateHp), h('div', { class: 'hp' }, this.plateBar, h('b'), h('b')));
    this.live = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
    this.el = h('div', { class: 'notes' }, this.plate, this.memo, this.slip, this.live);
    root.append(this.el);
  }

  /** A few words where you pointed, usually why something is not possible. */
  say(words: string, x: number, y: number, bad = true): void {
    text(this.slip, words);
    cls(this.slip, 'hide', false);
    cls(this.slip, 'bad', bad);
    const w = Math.min(280, this.slip.offsetWidth);
    this.slip.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px`;
    this.slip.style.top = `${Math.max(8, y - this.slip.offsetHeight - 22)}px`;
    this.slip.classList.remove('pop');
    void this.slip.offsetWidth;
    this.slip.classList.add('pop');
    this.slipT = 1.2 + words.length * 0.035;
    text(this.live, words);
  }

  hush(): void {
    this.slipT = 0;
    cls(this.slip, 'hide', true);
  }

  /** One line for everybody: a wave, a hazard, a boss. */
  announce(title: string, line = '', o: { img?: string; sign?: [SignName, 'warn' | 'power' | 'good']; sec?: number; boss?: boolean } = {}): void {
    this.queue.push({ title, line, img: o.img, sign: o.sign, sec: o.sec ?? 2.2, boss: o.boss ?? false });
    if (this.queue.length > 3) this.queue.shift();
    if (this.memoT <= 0) this.nextMemo();
    text(this.live, `${title}. ${line}`);
  }

  private nextMemo(): void {
    const m = this.queue.shift();
    if (!m) {
      cls(this.memo, 'off', true);
      return;
    }
    this.memo.replaceChildren(...[m.img ? h('img', { src: m.img, alt: '' }) : m.sign ? h('span', { class: 'sgn', html: sign(m.sign[0], m.sign[1], 46) }) : null, h('div', {}, h('b', {}, m.title), m.line ? h('span', {}, m.line) : null)].filter((e) => e !== null));
    if (voice.auto && m.line) voice.say(`${m.title}. ${m.line}`);
    cls(this.memo, 'boss', m.boss);
    this.memo.classList.remove('off');
    this.memo.classList.remove('in');
    void this.memo.offsetWidth;
    this.memo.classList.add('in');
    this.memoT = m.sec;
  }

  /** The card of somebody new. They come one at a time, and stay until you say you have seen them. */
  meet(make: (close: () => void) => HTMLElement, sec = Infinity): void {
    this.waiting.push({ make, sec });
    if (!this.card) this.nextCard();
  }

  private nextCard(): void {
    const n = this.waiting.shift();
    this.card?.el.remove();
    this.card = null;
    if (!n) return;
    const el = h('div', { class: 'meetings' }, n.make(() => this.close()));
    this.card = { el, t: n.sec };
    this.el.append(el);
    el.querySelector<HTMLElement>('.ok')?.focus({ preventScroll: true });
  }

  /** Puts the card away. Returns whether there was one. */
  close(): boolean {
    if (!this.card) return false;
    this.nextCard();
    return true;
  }

  get busy(): boolean {
    return !!this.card;
  }

  boss(name: string | null, hp = 0, max = 1): void {
    cls(this.plate, 'off', name === null);
    if (name === null) return;
    text(this.plateName, name);
    text(this.plateHp, Math.ceil(hp));
    this.plateBar.style.transform = `scaleX(${Math.max(0, hp / max).toFixed(4)})`;
  }

  /** `gap`: where the equipment at the top ends. */
  step(dt: number, gap: number): void {
    this.el.style.setProperty('--gap', `${Math.round(gap)}px`);
    if (this.slipT > 0 && (this.slipT -= dt) <= 0) cls(this.slip, 'hide', true);
    if (this.memoT > 0 && (this.memoT -= dt) <= 0) this.nextMemo();
    if (this.card && (this.card.t -= dt) <= 0) this.nextCard();
  }

  dispose(): void {
    this.el.remove();
  }
}
