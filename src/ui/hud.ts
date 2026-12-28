// What you see while you work: the meters, the clock, the keyboard with towers, and the sheet of a tower.
import './hud.css';
import { calm, cls, fill, h, text } from './dom';
import { ICON } from './icons';
import { SAY, sign, type SignName } from './signs';
import type { Line } from '../sim/data/towers';

export interface ShopKey {
  id: string;
  name: string;
  short: string;
  price: number;
  /** Letter on the keyboard. */
  hotkey: string;
  special?: boolean;
  /** Not earned yet: the floor it comes with. */
  lockedUntil?: number;
  image?: string;
  /** DIGITAL or PHYSICAL. */
  sort?: 'plug' | 'hammer';
}

export interface HudView {
  focus: number;
  focusMax: number;
  coffee: number;
  hour: number;
  wave: number;
  waves: number;
  phase: 'ready' | 'wave' | 'over';
  speed: number;
  paused: boolean;
  /** 0..1, 1 is ready. */
  cad: number;
  picked: string | null;
  prices: Record<string, number>;
  /** You have as many of these as you may have. */
  full: string[];
  /** Seconds until the next wave comes by itself. */
  timer?: number;
  /** What calling it now pays. */
  early?: number;
  /** Stars you would get if the day ended now. Not on days without stars. */
  stars?: number;
}

export interface HudApi {
  pick(id: string): void;
  /** A finger or mouse goes down on a key: it may be dragged to the floor. */
  grab(id: string, e: PointerEvent): void;
  start(): void;
  cad(): void;
  speed(): void;
  pause(): void;
  menu(): void;
  sound(): boolean;
  /** What is on the note above a key. */
  tip(id: string): Node[];
}

/** One thing on the sheet: a sign, what it is called, and how much. */
export type Fact = [sign: SignName, name: string, value: string];

/** One order page of the catalogue: the next model, and what comes after it. */
export interface OrderPage {
  line: Line;
  /** At the fork: the name of the line, and what is printed under it. */
  head?: { name: string; quote: string };
  name: string;
  desc: string;
  /** The model at work. */
  film: HTMLElement;
  /** What gets better, as bars from 0 to 1. */
  bars: { sign: SignName; from: number; to: number }[];
  /** What it learns. */
  gains: SignName[];
  cost: number;
  /** Why it cannot be ordered. Too little Coffee is not a reason: that only takes time. */
  why: string | null;
  hotkey: string;
  later: { title?: string; list: { name: string; image: string }[] };
  note?: string;
}

export interface TowerSheet {
  name: string;
  /** "Model 3 of 5" */
  model: string;
  image: string;
  facts: Fact[];
  /** What it can do, in signs. */
  can: SignName[];
  pages: OrderPage[];
  /** When there is nothing left to order. */
  end?: string;
  coffee: number;
  sell: number;
  target: { label: string; help: string; pic: string; prev(): void; next(): void } | null;
  buy(line: Line): void;
  sellIt(): void;
  close(): void;
  extra?: HTMLElement | null;
  /** Opens on the left when the tower stands on the right. */
  left?: boolean;
}

class Flap {
  readonly el: HTMLElement;
  private cur = '';
  private readonly s: HTMLElement[];
  constructor(thin = false) {
    const half = (c: string): [HTMLElement, HTMLElement] => {
      const s = h('span');
      return [h('b', { class: c }, s), s];
    };
    const [a, as] = half('u');
    const [b, bs] = half('l');
    const [c, cs] = half('fu');
    const [d, ds] = half('fl');
    this.s = [as, bs, cs, ds];
    this.el = h('span', { class: thin ? 'flap thin' : 'flap' }, a, b, c, d);
  }
  set(c: string): void {
    if (c === this.cur) return;
    const [u, l, fu, fl] = this.s;
    const old = this.cur || c;
    this.cur = c;
    u.textContent = c;
    fl.textContent = c;
    fu.textContent = old;
    l.textContent = old;
    this.el.classList.remove('flip');
    if (calm() || old === c) {
      l.textContent = fu.textContent = c;
      return;
    }
    void this.el.offsetWidth;
    this.el.classList.add('flip');
  }
}

export const clockText = (hour: number): string => {
  const m = Math.floor((hour * 60) / 5) * 5;
  return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
};

export class Hud {
  readonly el: HTMLElement;
  readonly top: HTMLElement;
  readonly board: HTMLElement;
  private readonly well: HTMLElement;
  private readonly needle: SVGElement;
  private readonly gauge: HTMLElement;
  private readonly focusVal: HTMLElement;
  private readonly rating: HTMLElement;
  private readonly reel: HTMLElement[] = [];
  private readonly count: HTMLElement;
  private readonly countSr: HTMLElement;
  private readonly time = [0, 1, 2, 3, 4].map((i) => new Flap(i === 2));
  private readonly wave = [0, 1, 2, 3, 4].map((i) => new Flap(i === 2));
  private readonly telex: HTMLElement;
  private readonly cad: HTMLButtonElement;
  private readonly cadBar: HTMLElement;
  private readonly go: HTMLButtonElement;
  private readonly speedCap: HTMLElement;
  private readonly pauseCap: HTMLElement;
  private readonly keys = new Map<string, HTMLButtonElement>();
  private tip: HTMLElement | null = null;
  private sheet: HTMLElement | null = null;
  private goSmall: HTMLElement | null = null;
  private goCup: HTMLElement | null = null;
  private ang = -48;
  private vel = 0;
  private want = 48;
  private last: Partial<HudView> = {};

  constructor(
    root: HTMLElement,
    private readonly api: HudApi,
  ) {
    const ticks = Array.from({ length: 11 }, (_, i) => {
      const a = ((-48 + i * 9.6) * Math.PI) / 180;
      const r0 = i % 5 ? 47 : 43;
      return `<path d="M${(60 + Math.sin(a) * r0).toFixed(1)} ${(66 - Math.cos(a) * r0).toFixed(1)}L${(60 + Math.sin(a) * 52).toFixed(1)} ${(66 - Math.cos(a) * 52).toFixed(1)}" stroke="${i < 3 ? '#c03a24' : '#3a372c'}" stroke-width="${i % 5 ? 1.4 : 2.4}"/>`;
    }).join('');
    const arc = (a0: number, a1: number, r: number): string => {
      const p = (a: number): string => `${(60 + Math.sin((a * Math.PI) / 180) * r).toFixed(1)} ${(66 - Math.cos((a * Math.PI) / 180) * r).toFixed(1)}`;
      return `M${p(a0)}A${r} ${r} 0 0 1 ${p(a1)}`;
    };
    this.focusVal = h('span', { class: 'val num' });
    this.gauge = h('div', { class: 'gauge', role: 'meter', 'aria-label': 'Focus', 'aria-valuemin': 0 }, h('span', { class: 'name' }, 'Focus'), this.focusVal);
    this.gauge.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 120 64" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="${arc(-48, -28.8, 55)}" stroke="#d8402a" stroke-width="5" fill="none"/><path d="${arc(-28.8, 48, 55)}" stroke="#3a372c" stroke-width="1.4" fill="none"/>${ticks}<g class="ndl"><path d="M60 66V13" stroke="#b22c17" stroke-width="2.4"/></g><path d="M32 64V55a8 8 0 0 1 8-8h40a8 8 0 0 1 8 8v9z" fill="#232927"/></svg>`);
    this.needle = this.gauge.querySelector('.ndl')!;
    const reel = h('span', { class: 'reel', 'aria-hidden': true });
    for (let i = 0; i < 4; i++) {
      const it = h('i');
      it.innerHTML = Array.from({ length: 10 }, (_, k) => k).join('<br>');
      this.reel.push(it);
      reel.append(h('span', { class: 'd' }, it));
    }
    this.countSr = h('span', { class: 'sr' });
    this.count = h('div', { class: 'count', title: 'Coffee' }, h('span', { html: ICON.cup, style: 'display:contents' }), reel, this.countSr);
    this.speedCap = h('span', { class: 'cap' });
    this.pauseCap = h('span', { class: 'cap', html: ICON.pause });
    const sq = (label: string, cap: HTMLElement, f: () => void, k = ''): HTMLButtonElement => h('button', { class: `key square dark ${k}`, type: 'button', 'aria-label': label, title: label, onclick: f }, cap);
    const snd = h('span', { class: 'cap', html: ICON.sound });
    this.top = h(
      'div',
      { class: 'top' },
      h('div', { class: 'left' }, h('div', { class: 'meter' }, this.gauge, this.count), (this.rating = h('div', { class: 'rating hide', role: 'img' }, [0, 1, 2].map(() => h('i', { html: ICON.star }))))),
      h(
        'div',
        { class: 'flaps', role: 'group', 'aria-label': 'Clock and wave' },
        h('span', { class: 'grp time' }, this.time.map((f) => f.el)),
        h('span', { class: 'grp' }, h('span', { class: 'word' }, 'Wave'), this.wave.map((f) => f.el)),
        (this.telex = h('div', { class: 'telex up' })),
      ),
      h(
        'div',
        { class: 'right' },
        sq('Speed', this.speedCap, () => api.speed(), 'keep sp'),
        sq('Pause', this.pauseCap, () => api.pause(), 'pz'),
        sq('Sound', snd, () => {
          snd.innerHTML = api.sound() ? ICON.sound : ICON.mute;
        }),
        sq('Menu', h('span', { class: 'cap', html: ICON.menu }), () => api.menu(), 'keep'),
      ),
    );
    this.well = h('div', { class: 'well', role: 'group', 'aria-label': 'Towers' });
    const k = (t: string, red = false): HTMLElement => h('span', { class: `key ${red ? 'red' : ''}` }, h('span', { class: 'cap' }, t));
    this.cadBar = h('i');
    this.cad = h('button', { class: 'cad', type: 'button', 'aria-label': 'Ctrl Alt Del: freeze everyone on the floor', onclick: () => this.pressCad() }, k('Ctrl'), k('Alt'), k('Del', true), h('span', { class: 'does', html: sign('hold', 'power', 22) }), h('span', { class: 'bar' }, this.cadBar));
    this.go = h('button', { class: 'key red go', type: 'button', onclick: () => api.start() }, h('span', { class: 'cap' }));
    this.board = h('div', { class: 'board' }, this.well, this.cad, this.go);
    this.el = h('div', { class: 'hud', style: 'position:absolute;inset:0;pointer-events:none' }, this.top, this.board);
    this.board.style.pointerEvents = 'auto';
    root.append(this.el);
  }

  private pressCad(): void {
    if (!this.cad.classList.contains('ready')) return;
    [...this.cad.querySelectorAll('.key')].forEach((e, i) => {
      setTimeout(() => e.classList.add('down'), i * 70);
      setTimeout(() => e.classList.remove('down'), 420);
    });
    setTimeout(() => this.api.cad(), 150);
  }

  setShop(keys: ShopKey[]): void {
    this.keys.clear();
    fill(
      this.well,
      keys.map((s) => {
        if (s.lockedUntil) return h('span', { class: 'sw', title: `Comes with floor ${s.lockedUntil}` }, h('i'), h('span', { class: 'sr' }, `${s.name}: comes with floor ${s.lockedUntil}`));
        const b: HTMLButtonElement = h(
          'button',
          { class: `key tk ${s.special ? 'special' : ''}`, type: 'button', 'aria-label': `${s.name}, ${s.price} Coffee`, 'data-id': s.id, onclick: () => this.api.pick(s.id), onpointerdown: (e) => this.api.grab(s.id, e as PointerEvent), onpointerenter: (e) => (e as PointerEvent).pointerType === 'mouse' && this.showTip(s.id), onpointerleave: (e) => (e as PointerEvent).pointerType === 'mouse' && this.hideTip() },
          h('span', { class: 'cap' }, h('span', { class: 'hk' }, s.hotkey), s.image ? h('img', { src: s.image, alt: '', draggable: 'false' }) : null, s.sort ? h('span', { class: 'sort', html: sign(s.sort, 'power', 18) }) : null),
          h('span', { class: 'price num' }, s.price),
        );
        this.keys.set(s.id, b);
        return b;
      }),
    );
  }

  /** The note above a key: what this tower does. Without a key it is the tower in your hand. */
  showTip(id: string): void {
    const at = this.keys.get(id);
    if (!at) return;
    this.hideTip();
    const r = at.getBoundingClientRect();
    const b = this.board.getBoundingClientRect();
    const side = b.height > innerHeight * 0.8;
    const x = Math.max(142 - b.left, Math.min(innerWidth - 142 - b.left, r.left + r.width / 2 - b.left));
    this.tip = h('div', { class: `tip ${side ? 'side' : ''}`, style: side ? '' : `left:${x}px` }, this.api.tip(id));
    this.board.append(this.tip);
  }

  hideTip(): void {
    this.tip?.remove();
    this.tip = null;
  }

  /** Who walks in next: pictures with a count. */
  setNext(list: { image: string; n: number; name: string; habit?: SignName; open(): void }[] | null): void {
    cls(this.telex, 'up', !list?.length);
    if (list?.length) fill(this.telex, list.map((w) => h('button', { class: 'who num', type: 'button', title: w.name, 'aria-label': `${w.n} times ${w.name}: what helps?`, onclick: w.open }, h('img', { src: w.image, alt: '' }), w.habit ? h('span', { class: 'sgn', html: sign(w.habit, 'warn', 24) }) : null, `${w.n}`)));
  }

  /** A tick on every tower that answers the next wave, a cross on every one that does nothing for it. */
  setMarks(m: Map<string, 'good' | 'bad'>): void {
    for (const [id, b] of this.keys) {
      const v = m.get(id);
      b.querySelector('.mk')?.remove();
      if (v) b.firstElementChild!.append(h('span', { class: `mk ${v}`, role: 'img', 'aria-label': v === 'good' ? 'Helps against the next wave' : 'No use against the next wave', html: sign(v === 'good' ? 'yes' : 'no', v, 22) }));
    }
  }

  /** The Coffee counter shakes its head. */
  refuse(): void {
    this.count.classList.remove('no');
    void this.count.offsetWidth;
    this.count.classList.add('no');
  }

  update(v: HudView, dt: number): void {
    const l = this.last;
    this.want = -48 + 96 * Math.max(0, Math.min(1, v.focus / v.focusMax));
    this.vel += (this.want - this.ang) * 90 * dt - this.vel * 9 * dt;
    this.ang += this.vel * dt;
    if (Math.abs(this.vel) > 0.02 || Math.abs(this.want - this.ang) > 0.02) this.needle.setAttribute('transform', `rotate(${this.ang.toFixed(2)} 60 66)`);
    if (l.focus !== v.focus) {
      text(this.focusVal, Math.ceil(v.focus));
      this.gauge.setAttribute('aria-valuenow', String(Math.ceil(v.focus)));
      this.gauge.setAttribute('aria-valuemax', String(v.focusMax));
      cls(this.gauge, 'low', v.focus / v.focusMax <= 0.25);
    }
    if (l.stars !== v.stars) {
      cls(this.rating, 'hide', v.stars === undefined);
      this.rating.setAttribute('aria-label', `${v.stars ?? 0} of 3 stars left`);
      [...this.rating.children].forEach((s, i) => cls(s as HTMLElement, 'gone', i >= (v.stars ?? 0)));
    }
    const c = Math.max(0, Math.min(9999, Math.floor(v.coffee)));
    if (l.coffee === undefined || Math.floor(l.coffee) !== c) {
      const s = String(c).padStart(4, '0');
      this.reel.forEach((r, i) => {
        r.style.transform = `translateY(-${Number(s[i]) * 10}%)`;
        cls(r.parentElement!, 'mute', i < 4 - String(c).length);
        cls(r.parentElement!, 'hide', i === 0 && c < 1000);
      });
      text(this.countSr, `${c} Coffee`);
    }
    [...clockText(v.hour)].forEach((ch, i) => this.time[i].set(ch));
    if (l.wave !== v.wave || l.waves !== v.waves) {
      const s = v.waves ? `${String(v.wave).padStart(2, '0')}/${String(v.waves).padStart(2, '0')}` : ` ${String(v.wave).padStart(3, '0')} `;
      [...s].forEach((ch, i) => this.wave[i].set(ch));
    }
    if (l.speed !== v.speed) this.speedCap.innerHTML = ICON[v.speed === 1 ? 'one' : v.speed === 2 ? 'two' : 'three'];
    if (l.paused !== v.paused) this.pauseCap.innerHTML = v.paused ? ICON.play : ICON.pause;
    if (l.cad !== v.cad) {
      this.cadBar.style.transform = `scaleX(${v.cad.toFixed(3)})`;
      cls(this.cad, 'ready', v.cad >= 1);
    }
    if (l.phase !== v.phase || !l.wave !== !v.wave) {
      this.go.disabled = v.phase !== 'ready';
      const cap = this.go.firstElementChild!;
      if (v.phase === 'ready') fill(cap, h('span', { class: 'ic', html: ICON.play }), v.wave ? 'Next wave' : 'Clock in', h('small', {}, (this.goSmall = h('span', {}, 'Space')), (this.goCup = h('span', { class: 'cup hide', html: ICON.cup }))));
      else {
        this.goSmall = null;
        fill(cap, 'Last wave');
      }
    }
    if (this.goSmall && v.wave && v.timer !== undefined) {
      // Early is worth something: that many cups.
      text(this.goSmall, v.early ? `${Math.ceil(v.timer)} s  +${v.early}` : `${Math.ceil(v.timer)} s`);
      if (this.goCup) cls(this.goCup, 'hide', !v.early);
    }
    for (const [id, b] of this.keys) {
      const p = v.prices[id];
      const pr = b.querySelector('.price')!;
      const full = v.full.includes(id);
      if (p !== undefined) text(pr, full ? 'max' : p);
      cls(b, 'poor', full || (p !== undefined && v.coffee < p));
      cls(b, 'on', v.picked === id);
    }
    this.last = { ...v };
  }

  /** Is this inside the open sheet? */
  onSheet(e: EventTarget | null): boolean {
    return !!this.sheet && e instanceof Node && this.sheet.contains(e);
  }

  /** Numbers that change while the sheet is open. */
  sheetFacts(facts: Fact[], sell: number): void {
    if (!this.sheet) return;
    this.sheet.querySelectorAll('.facts b').forEach((b, i) => text(b, facts[i]?.[2] ?? ''));
    const n = this.sheet.querySelector('.sell .amt');
    if (n) text(n, sell);
  }

  showSheet(s: TowerSheet | null): void {
    const had = this.sheet;
    // Buying something redraws the sheet; the keyboard stays where it was, and so does the scroll.
    const focus = had?.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.k : undefined;
    const top = had?.scrollTop ?? 0;
    had?.remove();
    this.sheet = null;
    if (!s) return;
    const x = h('button', { class: 'x', 'data-k': 'x', type: 'button', 'aria-label': 'Close', html: ICON.close, onclick: () => s.close() });
    const cup = (): HTMLElement => h('span', { html: ICON.cup, style: 'display:contents' });
    const bar = (b: OrderPage['bars'][number]): HTMLElement => h('div', { class: 'grow', title: SAY[b.sign] }, h('span', { class: 'sgn', role: 'img', 'aria-label': `${SAY[b.sign]}: better`, html: sign(b.sign, 'power', 24) }), h('span', { class: 'track' }, h('i', { style: `width:${(b.to * 100).toFixed(1)}%` }), h('b', { style: `width:${(b.from * 100).toFixed(1)}%` })));
    const order = (p: OrderPage): HTMLElement =>
      h(
        'article',
        { class: 'order' },
        p.head ? h('h3', { class: 'line' }, p.head.name) : null,
        h('div', { class: 'next' }, p.film),
        h('div', { class: 'what' }, h('h4', {}, p.name), h('p', {}, p.desc), p.note ? h('p', { class: 'once' }, p.note) : null),
        h('div', { class: 'bars' }, p.bars.map(bar), p.gains.length ? h('div', { class: 'gains' }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), p.gains.map((g) => h('span', { class: 'sgn', role: 'img', 'aria-label': SAY[g], title: SAY[g], html: sign(g, 'power', 28) }))) : null),
        p.why
          ? h('p', { class: 'why' }, h('span', { class: 'sgn', html: sign('no', 'bad', 22) }), p.why)
          : h('button', { class: 'key petrol buy', type: 'button', 'data-k': `b${p.line}`, disabled: s.coffee < p.cost, 'aria-label': `Order ${p.name} for ${p.cost} Coffee`, onclick: () => s.buy(p.line) }, h('span', { class: 'cap' }, h('span', { class: 'hk' }, p.hotkey), h('span', { class: 'upp', html: ICON.up }), p.cost, cup())),
        p.later.list.length ? h('div', { class: 'after' }, p.later.title ? h('p', {}, p.later.title) : null, p.later.list.map((m) => h('figure', {}, h('img', { src: m.image, alt: '' }), h('figcaption', {}, m.name)))) : null,
      );
    this.sheet = h(
      'aside',
      { class: `sheet ${s.left ? 'left' : ''} ${had ? '' : 'in'}`, 'aria-label': s.name },
      h('header', {}, h('img', { src: s.image, alt: '' }), h('div', {}, h('h2', {}, s.name), h('p', { class: 'nth' }, s.model), h('div', { class: 'can' }, s.can.map((c) => h('span', { class: 'sgn', role: 'img', 'aria-label': SAY[c], title: SAY[c], html: sign(c, 'power', 26) })))), x),
      h('div', { class: 'facts' }, s.facts.map(([a, name, v]) => h('span', { title: name }, h('span', { class: 'sgn', role: 'img', 'aria-label': name, html: sign(a, 'power', 22) }), h('b', {}, v)))),
      s.extra ?? null,
      s.pages.length ? h('div', { class: s.pages.length > 1 ? 'orders both' : 'orders' }, s.pages.map(order)) : null,
      s.end ? h('p', { class: 'last' }, s.end) : null,
      h(
        'footer',
        {},
        s.target
          ? h('div', { class: 'dial' }, h('button', { type: 'button', 'data-k': 'prev', 'aria-label': 'Previous target', html: ICON.back, onclick: () => s.target!.prev() }), h('span', { class: 'who' }, h('span', { html: s.target.pic, style: 'display:contents' }), s.target.label), h('button', { type: 'button', 'data-k': 'next', 'aria-label': 'Next target', html: ICON.next, onclick: () => s.target!.next() }))
          : h('span'),
        s.target ? h('p', { class: 'aims' }, s.target.help) : null,
        h('button', { class: 'key sell', type: 'button', 'data-k': 'sell', onclick: () => s.sellIt() }, h('span', { class: 'cap' }, 'Sell', h('span', { class: 'plus num' }, '+'), h('span', { class: 'num amt' }, s.sell), cup())),
      ),
    );
    this.el.append(this.sheet);
    this.sheet.style.pointerEvents = 'auto';
    this.sheet.scrollTop = top;
    if (focus) (this.sheet.querySelector(`[data-k="${focus}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
  }

  /** Room the equipment takes, for the camera. */
  insets(): { l: number; r: number; t: number; b: number } {
    const b = this.board.getBoundingClientRect();
    const t = this.top.getBoundingClientRect();
    const side = b.height > innerHeight * 0.8;
    return { l: 14, r: side ? innerWidth - b.left + 6 : 14, t: side ? 10 : t.bottom + 6, b: side ? 6 : innerHeight - b.top + 8 };
  }

  dispose(): void {
    this.el.remove();
  }
}
