// What you see while you work: the meters, the clock, the keyboard with towers, and the sheet of a tower.
import './hud.css';
import { calm, cls, fill, h, text } from './dom';
import { ICON } from './icons';
import { MAX_TIER, pathBlock, type Tiers, type TowerDef } from '../sim/data/towers';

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
  /** Seconds until the next wave comes by itself. */
  timer?: number;
  /** What calling it now pays. */
  early?: number;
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
}

export interface TowerSheet {
  def: TowerDef;
  tiers: Tiers;
  image: string;
  facts: [string, string][];
  costs: (number | null)[];
  coffee: number;
  sell: number;
  target: { label: string; prev(): void; next(): void } | null;
  buy(path: number): void;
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
      h('div', { class: 'left' }, h('div', { class: 'meter' }, this.gauge, this.count)),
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
    this.cad = h('button', { class: 'cad', type: 'button', 'aria-label': 'Ctrl Alt Del: freeze everyone on the floor', onclick: () => this.pressCad() }, k('Ctrl'), k('Alt'), k('Del', true), h('span', { class: 'bar' }, this.cadBar));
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
          { class: `key tk ${s.special ? 'special' : ''}`, type: 'button', 'aria-label': `${s.name}, ${s.price} Coffee`, 'data-id': s.id, onclick: () => this.api.pick(s.id), onpointerdown: (e) => this.api.grab(s.id, e as PointerEvent), onpointerenter: (e) => (e as PointerEvent).pointerType === 'mouse' && this.showTip(s, b), onpointerleave: () => this.hideTip() },
          h('span', { class: 'cap' }, h('span', { class: 'hk' }, s.hotkey), s.image ? h('img', { src: s.image, alt: '', draggable: 'false' }) : null),
          h('span', { class: 'price num' }, s.price),
        );
        this.keys.set(s.id, b);
        return b;
      }),
    );
  }

  private showTip(s: ShopKey, at: HTMLElement): void {
    this.hideTip();
    const r = at.getBoundingClientRect();
    const b = this.board.getBoundingClientRect();
    const x = Math.max(146 - b.left, Math.min(innerWidth - 146 - b.left, r.left + r.width / 2 - b.left));
    this.tip = h('div', { class: 'tip', style: `left:${x}px` }, h('b', {}, h('span', {}, s.name), h('span', { class: 'num' }, `${this.last.prices?.[s.id] ?? s.price}`)), s.short);
    this.board.append(this.tip);
  }

  hideTip(): void {
    this.tip?.remove();
    this.tip = null;
  }

  /** Who walks in next: pictures with a count. */
  setNext(list: { image: string; n: number; name: string }[] | null): void {
    cls(this.telex, 'up', !list?.length);
    if (list?.length) fill(this.telex, list.map((w) => h('span', { class: 'who num', title: w.name }, h('img', { src: w.image, alt: w.name }), `${w.n}`)));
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
      if (v.phase === 'ready') fill(cap, v.wave ? 'Next wave' : 'Clock in', (this.goSmall = h('small', {}, 'Space')));
      else {
        this.goSmall = null;
        fill(cap, 'Last wave');
      }
    }
    if (this.goSmall && v.wave && v.timer !== undefined) text(this.goSmall, v.early ? `${Math.ceil(v.timer)} s, now +${v.early}` : `in ${Math.ceil(v.timer)} s`);
    for (const [id, b] of this.keys) {
      const p = v.prices[id];
      const pr = b.querySelector('.price')!;
      if (p !== undefined) text(pr, p);
      cls(b, 'poor', p !== undefined && v.coffee < p);
      cls(b, 'on', v.picked === id);
    }
    this.last = { ...v };
  }

  /** Is this inside the open sheet? */
  onSheet(e: EventTarget | null): boolean {
    return !!this.sheet && e instanceof Node && this.sheet.contains(e);
  }

  /** Numbers that change while the sheet is open. */
  sheetFacts(facts: [string, string][], sell: number): void {
    if (!this.sheet) return;
    this.sheet.querySelectorAll('.facts b').forEach((b, i) => text(b, facts[i]?.[1] ?? ''));
    const n = this.sheet.querySelector('.sell .num');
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
    const paths = s.def.paths.map((p, i) => {
      const t = s.tiers[i];
      const block = pathBlock(s.tiers, i);
      const next = t < MAX_TIER ? p.tiers[t] : null;
      const cost = s.costs[i];
      const reach = (() => {
        const probe = [...s.tiers] as Tiers;
        while (!pathBlock(probe, i)) probe[i]++;
        return probe[i];
      })();
      return h(
        'section',
        { class: `path p${i}` },
        h('div', { class: 'pips', 'aria-label': `Tier ${t} of 4` }, [0, 1, 2, 3].map((k) => h('i', { class: k < t ? 'on' : k >= reach ? 'shut' : '' }))),
        block || !next ? h('div', {}, h('h3', {}, t ? p.tiers[t - 1].name : p.tiers[0].name), h('p', {}, t ? p.tiers[t - 1].desc : 'Two other paths are in use.')) : h('div', {}, h('h3', {}, next.name), h('p', {}, next.desc)),
        block || cost === null
          ? h('div', { class: 'done' }, t >= MAX_TIER ? 'Complete' : t ? 'As far as it goes' : 'Closed')
          : h('button', { class: 'key buy', type: 'button', 'data-k': `p${i}`, disabled: s.coffee < cost, 'aria-label': `Buy ${next!.name} for ${cost} Coffee`, onclick: () => s.buy(i) }, h('span', { class: 'cap' }, cost, h('span', { html: ICON.cup, style: 'display:contents' }))),
      );
    });
    this.sheet = h(
      'aside',
      { class: `sheet ${s.left ? 'left' : ''} ${had ? '' : 'in'}`, 'aria-label': s.def.name },
      h('header', {}, h('img', { src: s.image, alt: '' }), h('div', {}, h('h2', {}, s.def.name), h('p', { class: 'fl' }, s.def.flavour)), x),
      h('div', { class: 'facts' }, s.facts.map(([a, b]) => h('span', {}, a, h('b', {}, b)))),
      s.extra ?? null,
      paths,
      h(
        'footer',
        {},
        s.target
          ? h('div', { class: 'dial' }, h('button', { type: 'button', 'data-k': 'prev', 'aria-label': 'Previous target', html: ICON.back, onclick: () => s.target!.prev() }), h('span', {}, s.target.label), h('button', { type: 'button', 'data-k': 'next', 'aria-label': 'Next target', html: ICON.next, onclick: () => s.target!.next() }))
          : h('span'),
        h('button', { class: 'key sell', type: 'button', 'data-k': 'sell', onclick: () => s.sellIt() }, h('span', { class: 'cap' }, 'Sell for', h('span', { class: 'num' }, s.sell))),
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
