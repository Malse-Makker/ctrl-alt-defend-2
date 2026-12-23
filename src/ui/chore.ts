// The small jobs that land on your desk while the game goes on behind them: a crooked projector,
// a loose cable, a form from HR, a ringing phone. Each is a few seconds of work.
import './chore.css';
import { cls, h, text } from './dom';

export interface ChoreHooks {
  /** The job is done. */
  done(): void;
  /** A phone: hang up or pick up. */
  phone?(hang: boolean): void;
  sound(name: 'click' | 'key' | 'refuse' | 'stamp' | 'paper'): void;
}

export type ChoreKind = 'projector' | 'nointernet' | 'form' | 'phone';

const TITLE: Record<ChoreKind, [string, string]> = {
  projector: ['Fix the projector', 'You cannot build until the picture is straight and sharp.'],
  nointernet: ['No internet', 'Which plug belongs to the modem? DIGITAL towers wait for you.'],
  form: ['A form from HR', 'You cannot upgrade until it is signed.'],
  phone: ['The desk phone is ringing', 'Hang up for Coffee. Pick up, and that desk is stuck on the call.'],
};

export class Chore {
  readonly el: HTMLElement;
  private readonly bar: HTMLElement;
  private readonly secs: HTMLElement;
  private finished = false;
  private readonly t0: number;

  constructor(
    root: HTMLElement,
    readonly kind: ChoreKind,
    left: number,
    private readonly hooks: ChoreHooks,
    /** On the other side of the room, when your desk is on the left. */
    right = false,
  ) {
    this.t0 = Math.max(0.1, left);
    const [title, line] = TITLE[kind];
    this.bar = h('i');
    this.secs = h('span', { class: 'num' });
    const body = kind === 'projector' ? this.projector() : kind === 'nointernet' ? this.cables() : kind === 'form' ? this.form() : this.phone();
    this.el = h('section', { class: `chore ${kind}${right ? ' other' : ''}`, role: 'dialog', 'aria-label': title }, h('header', {}, h('h3', {}, title), this.secs), h('p', {}, line), body, h('div', { class: 'left' }, this.bar));
    root.append(this.el);
    this.step(left);
    hooks.sound('paper');
  }

  step(left: number): void {
    text(this.secs, Math.max(0, Math.ceil(left)));
    this.bar.style.transform = `scaleX(${Math.max(0, Math.min(1, left / this.t0)).toFixed(3)})`;
  }

  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    cls(this.el, 'good', true);
    this.hooks.done();
  }

  close(): void {
    this.finished = true;
    this.el.classList.add('out');
    setTimeout(() => this.el.remove(), 220);
  }

  /** Two knobs: turn until the slide hangs straight and you can read it. */
  private projector(): HTMLElement {
    const want = { tilt: 25 + Math.random() * 50, blur: 25 + Math.random() * 50 };
    const now = { tilt: want.tilt > 50 ? 4 : 96, blur: want.blur > 50 ? 6 : 94 };
    const slide = h('div', { class: 'slide', html: SLIDE });
    const show = (): void => {
      const a = (now.tilt - want.tilt) * 0.3;
      const b = Math.abs(now.blur - want.blur) * 0.11;
      slide.style.transform = `rotate(${a.toFixed(2)}deg) scale(${(1 - Math.abs(a) * 0.006).toFixed(3)})`;
      slide.style.filter = b < 0.35 ? 'none' : `blur(${b.toFixed(2)}px)`;
      if (Math.abs(now.tilt - want.tilt) < 4.5 && Math.abs(now.blur - want.blur) < 5) this.finish();
    };
    const knob = (key: 'tilt' | 'blur', label: string): HTMLElement =>
      h('label', { class: 'knob' }, h('span', {}, label), h('input', { type: 'range', min: 0, max: 100, step: 1, value: now[key], oninput: (e) => {
        if (this.finished) return;
        now[key] = Number((e.target as HTMLInputElement).value);
        show();
      } }));
    show();
    return h('div', { class: 'job' }, h('div', { class: 'screen' }, slide), knob('tilt', 'Straighten'), knob('blur', 'Focus'));
  }

  /** Four cables in a knot. Follow the one from the modem and push that plug in. */
  private cables(): HTMLElement {
    const n = 4;
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    if (order.every((v, i) => v === i)) order.reverse();
    const from = Math.floor(Math.random() * n);
    const top = ['Toaster', 'Printer', 'Fish tank', 'Lamp'].sort(() => Math.random() - 0.5);
    top[from] = 'Modem';
    const X = (i: number): number => 38 + i * 75;
    const paths = order.map((to, i) => {
      const a = X(i);
      const b = X(to);
      const w = 40 + Math.random() * 40;
      const s = Math.random() < 0.5 ? -1 : 1;
      return `<path d="M${a} 4 C${a} 40 ${a + s * w} 36 ${(a + b) / 2 + s * 20} 62 S${b} 92 ${b} 122"/>`;
    });
    const knot = h('div', { class: 'knot', html: `<svg viewBox="0 0 300 126" aria-hidden="true"><g class="u">${paths.join('')}</g><g class="c">${paths.join('')}</g></svg>` });
    const plugs = [0, 1, 2, 3].map((i) =>
      h('button', { class: 'plug', type: 'button', 'aria-label': `Plug ${i + 1}`, onclick: (e) => {
        if (this.finished) return;
        const b = e.currentTarget as HTMLElement;
        if (order[from] === i) {
          cls(b, 'in', true);
          this.finish();
          return;
        }
        this.hooks.sound('refuse');
        cls(b, 'no', true);
        (b as HTMLButtonElement).disabled = true;
      } }, h('i')),
    );
    return h('div', { class: 'job' }, h('div', { class: 'names' }, top.map((t, i) => h('span', { class: i === from ? 'me' : '' }, t))), knot, h('div', { class: 'plugs' }, plugs));
  }

  /** Three boxes that turn up one after the other, and your name. */
  private form(): HTMLElement {
    const lines = ['I have read this form.', 'I have also read the line above.', 'I look forward to the next form.'];
    const list = h('div', { class: 'boxes' });
    const sign = h('button', { class: 'autograph', type: 'button', disabled: true, onclick: () => {
      if (this.finished) return;
      cls(sign, 'on', true);
      this.hooks.sound('stamp');
      this.finish();
    } }, h('span', {}, 'Sign here'), h('i', { html: '<svg viewBox="0 0 160 40" aria-hidden="true"><path d="M6 28C20 2 26 6 22 26s14-18 18-10-6 16 4 12 12-22 16-10 0 14 10 6 10-18 18-8 2 14 14 4 14-6 20 0 10 2 20-4"/></svg>' }));
    const next = (i: number): void => {
      if (i === lines.length) {
        sign.disabled = false;
        return;
      }
      const row = h('button', { class: `tick${i % 2 ? ' r' : ''}`, type: 'button', role: 'checkbox', 'aria-checked': 'false', onclick: () => {
        if (row.classList.contains('on')) return;
        cls(row, 'on', true);
        row.setAttribute('aria-checked', 'true');
        this.hooks.sound('key');
        next(i + 1);
      } }, h('i'), h('span', {}, lines[i]));
      list.append(row);
    };
    next(0);
    return h('div', { class: 'job' }, list, sign);
  }

  private phone(): HTMLElement {
    const go = (hang: boolean) => (): void => {
      if (this.finished) return;
      this.finished = true;
      this.hooks.phone?.(hang);
    };
    return h('div', { class: 'job two' }, h('button', { class: 'key red', type: 'button', onclick: go(true) }, h('span', { class: 'cap' }, 'Hang up')), h('button', { class: 'key', type: 'button', onclick: go(false) }, h('span', { class: 'cap' }, 'Pick up')));
  }
}

const SLIDE = `<svg viewBox="0 0 240 135" aria-hidden="true"><rect width="240" height="135" fill="#fbf8f0"/><rect width="240" height="25" fill="#d8402a"/><text x="12" y="18" font-size="15" font-weight="800" fill="#fbf8f0">Any questions?</text>
<g fill="#0f5b5c"><rect x="18" y="92" width="14" height="24"/><rect x="38" y="80" width="14" height="36"/><rect x="58" y="86" width="14" height="30"/><rect x="78" y="62" width="14" height="54"/></g><rect x="98" y="42" width="14" height="74" fill="#dc9626"/><path d="M14 117h106" stroke="#1d2421" stroke-width="2"/>
<g fill="#1d2421"><rect x="138" y="44" width="84" height="6"/><rect x="138" y="62" width="70" height="6"/><rect x="138" y="80" width="78" height="6"/><rect x="138" y="98" width="46" height="6"/></g></svg>`;
