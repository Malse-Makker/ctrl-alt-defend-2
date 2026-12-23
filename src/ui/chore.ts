// The small jobs that land on your desk while the game goes on behind them: a crooked projector,
// a loose cable, a form from HR, a ringing phone. Each is a few seconds of work.
import './chore.css';
import { cls, h, text } from './dom';
import { ICON } from './icons';
import { middle, type Spot } from './pointer';
import { sign, type SignName } from './signs';

export interface ChoreHooks {
  /** The job is done. */
  done(): void;
  /** A phone: hang up or pick up. */
  phone?(hang: boolean): void;
  sound(name: 'click' | 'key' | 'refuse' | 'stamp' | 'paper'): void;
}

export type ChoreKind = 'projector' | 'nointernet' | 'form' | 'phone';

const TITLE: Record<ChoreKind, [string, string]> = {
  projector: ['Fix the projector', 'Slide until you can read it. You cannot build before that.'],
  nointernet: ['No internet', 'Which plug belongs to the modem? DIGITAL towers are off.'],
  form: ['A form from HR', 'Tick all the boxes. You cannot upgrade before that.'],
  phone: ['Ring ring!', 'Hang up: you get Coffee.'],
};

/** What does not work until it is done. */
const STOPS: Partial<Record<ChoreKind, SignName>> = { projector: 'nobuild', nointernet: 'noplug', form: 'noup' };

const art = (body: string, w = 44): string => `<svg viewBox="0 0 44 34" width="${w}" height="${(w * 34) / 44}" fill="none" stroke="#1d2421" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${body}</svg>`;
const THING = {
  Modem: art('<path d="M5 20h34v10H5z" fill="#c9331d"/><path d="M11 25h.1M17 25h.1M23 25h9" stroke="#fbf8f0"/><path d="M15 12.500a10 10 0 0 1 14 0M18.500 16a5 5 0 0 1 7 0M11.500 8.500a15 15 0 0 1 21 0"/>', 52),
  Toaster: art('<path d="M12 10h20a5 5 0 0 1 5 5v13H7V15a5 5 0 0 1 5-5z" fill="#c9c0a8"/><path d="M14 10V5h7v5M23 10V5h7v5" fill="#dc9626"/><path d="M37 17h4v5"/>'),
  Printer: art('<path d="M11 13V4h22v9" fill="#fbf8f0"/><path d="M6 13h32v13H6z" fill="#8fb4ac"/><path d="M12 21h20v9H12z" fill="#fbf8f0"/>'),
  'Fish tank': art('<path d="M7 5h30v24H7z" fill="#a9d8e6"/><path d="M7 10h30"/><path d="M15 19c3-5 9-5 12 0-3 5-9 5-12 0zM27 19l5-3.500v7z" fill="#e0752a"/>'),
  Lamp: art('<path d="M14 29h16M22 29V17"/><path d="M15 5h14l5 12H10z" fill="#efb640"/>'),
};
const KNOB = {
  tilt: art('<g transform="rotate(-14 20 17)"><path d="M6 7h26v18H6z" fill="#fbf8f0"/><path d="M10 20l5-6 4 4 5-7"/></g><path d="M38 9a14 14 0 0 1 1 13M36.500 20l2.300 3 2.700-2.700" stroke="#c9331d"/>', 52),
  blur: art('<path d="M3 17C10 6 26 6 33 17 26 28 10 28 3 17z" fill="#fbf8f0"/><circle cx="18" cy="17" r="5" fill="#14696a"/><path d="M38 9v16M34.500 12 38 8.500 41.500 12M34.500 22l3.500 3.500 3.500-3.500" stroke="#c9331d"/>', 52),
};
const RECEIVER = (turn: number): string => `<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path transform="rotate(${turn} 12 12)" d="M6.500 2.500 10 3l1 5-2.500 2c1 2.200 3.300 4.500 5.500 5.500l2-2.500 5 1 .5 3.500c0 2-1.500 4-4 4C10 21.500 2.500 14 2.500 6.500c0-2.500 2-4 4-4z"/></svg>`;

export class Chore {
  readonly el: HTMLElement;
  private readonly bar: HTMLElement;
  private readonly secs: HTMLElement;
  private finished = false;
  /** What to do next, for the pointing hand. */
  private show: () => { to: Spot; from?: Spot } | null = () => null;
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
    this.el = h('section', { class: `chore ${kind}${right ? ' other' : ''}`, role: 'dialog', 'aria-label': title }, h('header', {}, h('h3', {}, title), this.secs), h('p', {}, STOPS[kind] ? h('span', { class: 'sgn', html: sign(STOPS[kind], 'warn', 30) }) : null, h('span', {}, line)), body, h('div', { class: 'left' }, this.bar));
    root.append(this.el);
    this.step(left);
    hooks.sound('paper');
  }

  hint(): { to: Spot; from?: Spot } | null {
    return this.finished ? null : this.show();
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
    const bars = {} as Record<'tilt' | 'blur', HTMLInputElement>;
    const knob = (key: 'tilt' | 'blur', label: string): HTMLElement =>
      h('label', { class: 'knob' }, h('span', { title: label, 'aria-label': label, role: 'img', html: KNOB[key] }), (bars[key] = h('input', { 'aria-label': label, type: 'range', min: 0, max: 100, step: 1, value: now[key], oninput: (e) => {
        if (this.finished) return;
        now[key] = Number((e.target as HTMLInputElement).value);
        show();
      } })));
    show();
    this.show = () => {
      const key = Math.abs(now.tilt - want.tilt) >= 4.5 ? 'tilt' : 'blur';
      const r = bars[key].getBoundingClientRect();
      const x = (v: number): Spot => ({ x: r.left + 17 + ((r.width - 34) * v) / 100, y: r.top + r.height / 2 });
      return { from: x(now[key]), to: x(want[key]) };
    };
    return h('div', { class: 'job' }, h('div', { class: 'screen' }, slide), knob('tilt', 'Straighten'), knob('blur', 'Focus'));
  }

  /** Four cables in a knot. Follow the one from the modem and push that plug in. */
  private cables(): HTMLElement {
    const n = 4;
    const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
    if (order.every((v, i) => v === i)) order.reverse();
    const from = Math.floor(Math.random() * n);
    const top: (keyof typeof THING)[] = (['Toaster', 'Printer', 'Fish tank', 'Lamp'] as const).slice().sort(() => Math.random() - 0.5);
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
    this.show = () => {
      const to = middle(plugs[order[from]]);
      return to && { to };
    };
    return h('div', { class: 'job' }, h('div', { class: 'names' }, top.map((t, i) => h('span', { class: i === from ? 'me' : '', role: 'img', 'aria-label': t, title: t, html: THING[t] }))), knot, h('div', { class: 'plugs' }, plugs));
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
    this.show = () => {
      const to = middle(sign.disabled ? list.querySelector('.tick:not(.on) i') : sign);
      return to && { to };
    };
    return h('div', { class: 'job' }, list, sign);
  }

  private phone(): HTMLElement {
    const go = (hang: boolean) => (): void => {
      if (this.finished) return;
      this.finished = true;
      this.hooks.phone?.(hang);
    };
    const hang = h('button', { class: 'key red', type: 'button', onclick: go(true) }, h('span', { class: 'cap' }, h('span', { html: RECEIVER(135), style: 'display:contents' }), 'Hang up', h('span', { html: ICON.cup, style: 'display:contents' })));
    this.show = () => {
      const to = middle(hang);
      return to && { to };
    };
    return h('div', { class: 'job two' }, hang, h('button', { class: 'key', type: 'button', onclick: go(false) }, h('span', { class: 'cap' }, h('span', { html: RECEIVER(0), style: 'display:contents' }), 'Pick up')));
  }
}

const SLIDE = `<svg viewBox="0 0 240 135" aria-hidden="true"><rect width="240" height="135" fill="#fbf8f0"/><rect width="240" height="25" fill="#d8402a"/><text x="12" y="18" font-size="15" font-weight="800" fill="#fbf8f0">Any questions?</text>
<g fill="#0f5b5c"><rect x="18" y="92" width="14" height="24"/><rect x="38" y="80" width="14" height="36"/><rect x="58" y="86" width="14" height="30"/><rect x="78" y="62" width="14" height="54"/></g><rect x="98" y="42" width="14" height="74" fill="#dc9626"/><path d="M14 117h106" stroke="#1d2421" stroke-width="2"/>
<g fill="#1d2421"><rect x="138" y="44" width="84" height="6"/><rect x="138" y="62" width="70" height="6"/><rect x="138" y="80" width="78" height="6"/><rect x="138" y="98" width="46" height="6"/></g></svg>`;
