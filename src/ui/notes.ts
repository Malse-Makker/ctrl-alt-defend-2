// Paper that turns up while you work: refusals, announcements, staff passes, the name on the door of a boss.
import './notes.css';
import { cls, h, text } from './dom';
import { ICON } from './icons';
import type { ColleagueDef } from '../sim/data/colleagues';

export class Notes {
  readonly el: HTMLElement;
  private readonly slip: HTMLElement;
  private readonly memo: HTMLElement;
  private readonly side: HTMLElement;
  private readonly plate: HTMLElement;
  private readonly plateName: HTMLElement;
  private readonly plateBar: HTMLElement;
  private readonly plateHp: HTMLElement;
  private readonly live: HTMLElement;
  private slipT = 0;
  private memoT = 0;
  private queue: { title: string; line: string; img?: string; sec: number; boss: boolean }[] = [];
  private passes: { el: HTMLElement; t: number }[] = [];
  private waiting: (() => HTMLElement)[] = [];

  constructor(root: HTMLElement) {
    this.slip = h('div', { class: 'slip hide' });
    this.memo = h('div', { class: 'memo off' });
    this.side = h('div', { class: 'passes' });
    this.plateName = h('span', { class: 'nm' });
    this.plateBar = h('i');
    this.plateHp = h('span', { class: 'num' });
    this.plate = h('div', { class: 'plate off' }, h('div', { class: 'row' }, this.plateName, this.plateHp), h('div', { class: 'hp' }, this.plateBar, h('b'), h('b')));
    this.live = h('div', { class: 'sr', role: 'status', 'aria-live': 'polite' });
    this.el = h('div', { class: 'notes' }, this.plate, this.memo, this.side, this.slip, this.live);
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
  announce(title: string, line = '', o: { img?: string; sec?: number; boss?: boolean } = {}): void {
    this.queue.push({ title, line, img: o.img, sec: o.sec ?? 2.2, boss: o.boss ?? false });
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
    this.memo.replaceChildren(...[m.img ? h('img', { src: m.img, alt: '' }) : null, h('div', {}, h('b', {}, m.title), m.line ? h('span', {}, m.line) : null)].filter((e) => e !== null));
    cls(this.memo, 'boss', m.boss);
    this.memo.classList.remove('off');
    this.memo.classList.remove('in');
    void this.memo.offsetWidth;
    this.memo.classList.add('in');
    this.memoT = m.sec;
  }

  /** The staff pass of somebody you have not met. */
  pass(d: ColleagueDef, img: string, counters: { name: string; img: string }[]): void {
    this.waiting.push(() =>
      h(
        'article',
        { class: 'pass' },
        h('button', { class: 'x', type: 'button', 'aria-label': 'Close', html: ICON.close, onclick: (e) => this.drop((e.currentTarget as HTMLElement).closest('.pass') as HTMLElement) }),
        h('span', { class: 'hole' }),
        h('div', { class: 'who' }, h('img', { src: img, alt: '' }), h('div', {}, h('h3', {}, d.name), h('p', { class: 'q' }, d.quote))),
        h('p', {}, d.what),
        h('p', { class: 'help' }, h('b', {}, 'Helps: '), d.help),
        counters.length ? h('div', { class: 'with' }, counters.map((c) => h('img', { src: c.img, alt: c.name, title: c.name }))) : null,
      ),
    );
  }

  private drop(el: HTMLElement): void {
    const p = this.passes.find((q) => q.el === el);
    if (p) p.t = Math.min(p.t, 0);
  }

  get busy(): boolean {
    return this.passes.length + this.waiting.length > 0;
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
    if (this.waiting.length && this.passes.length < 1) {
      const el = this.waiting.shift()!();
      this.side.append(el);
      this.passes.push({ el, t: 9 });
    }
    for (const p of this.passes) {
      const was = p.t;
      p.t -= dt;
      if (was > 0 && p.t <= 0) p.el.classList.add('out');
      if (p.t < -0.35) p.el.remove();
    }
    this.passes = this.passes.filter((p) => p.t >= -0.35);
  }

  dispose(): void {
    this.el.remove();
  }
}
