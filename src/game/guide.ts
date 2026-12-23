// When the hand comes out, and what it points at. The next best step comes from src/sim/advice.ts.
import { Advisor, type Step } from '../sim/advice';
import { TOWERS, modelKey } from '../sim/data/towers';
import type { Game } from '../sim/game';
import { cls, h } from '../ui/dom';
import { ICON } from '../ui/icons';
import { Pointer, middle, onSheet, type Spot } from '../ui/pointer';
import { sign, type SignName } from '../ui/signs';
import { voice } from '../ui/voice';

export interface Desk {
  g: Game;
  me: number;
  root: HTMLElement;
  /** The middle of a tile on the screen, at the height of what stands there. */
  tile(tx: number, ty: number): Spot;
  tower(id: number): Spot | null;
  pic(k: string, model?: string): string | undefined;
  /** What somebody has in their hand, and which tower is open. */
  hand(): string | null;
  /** On a phone the tower waits on a tile until you say yes: where that button is, if it is the right tile. */
  yes(tx: number, ty: number): Spot | null;
  open(): number | null;
  /** Nothing can be shown now: paused, or a menu on top. */
  away(): boolean;
  /** A card about somebody is on the table. */
  card(): boolean;
  chore(): { to: Spot; from?: Spot } | null;
  /** A cup somebody left, as long as you never picked one up or when you ask. */
  cup(asked: boolean): Spot | null;
  click(): void;
}

type Say = [picture: string | SignName, words: string];

/** Seconds of doing nothing before it comes out by itself. */
function patience(g: Game, first: boolean, hints: boolean): number {
  if (!hints) return Infinity;
  if (first) return g.s.wave < 7 ? 1.3 : 4;
  if (g.s.easy) return 6;
  return g.level.id <= 3 ? 10 : g.level.id <= 6 ? 20 : Infinity;
}

export class Guide {
  private readonly pointer: Pointer;
  private readonly coach: HTMLElement;
  private readonly help: HTMLButtonElement;
  private readonly brain: Advisor;
  private step: Step | null = null;
  private idle = 0;
  /** Asked for with the key: it shows at once, for this many seconds. */
  private asked = 0;
  private thinkT = 0;
  private said = '';
  private readonly quit = new AbortController();

  constructor(
    private readonly d: Desk,
    private readonly first: boolean,
    private readonly hints: () => boolean,
  ) {
    this.brain = new Advisor(d.me);
    this.pointer = new Pointer(d.root);
    this.coach = h('div', { class: 'coach hide', role: 'status' });
    this.help = h('button', { class: 'key dark helpkey', type: 'button', 'aria-label': 'What now?', title: 'What now?', onclick: () => this.ask() }, h('span', { class: 'cap', html: ICON.hand }));
    d.root.append(this.coach, this.help);
    const { signal } = this.quit;
    const busy = (e: Event): void => {
      this.idle = 0;
      if (!(e.target instanceof Node && this.help.contains(e.target))) this.asked = Math.min(this.asked, 7);
    };
    addEventListener('pointerdown', busy, { signal, capture: true });
    addEventListener('keydown', busy, { signal, capture: true });
  }

  /** The tile it is dragging to. */
  get spot(): { tx: number; ty: number } | null {
    return this.pointer.on && this.step?.do === 'place' ? this.step : null;
  }

  ask(): void {
    this.d.click();
    if (this.asked > 0) {
      this.asked = 0;
      return;
    }
    this.asked = 12;
    this.thinkT = 0;
    this.step = null;
  }

  /** Is what it showed still possible? Then it does not change its mind halfway. */
  private holds(s: Step): boolean {
    const { g, me } = this.d;
    if (s.do === 'place') return g.canPlace(s.k, s.tx, s.ty, me).ok;
    if (s.do === 'unwrap') return (g.tower(s.id)?.wrap ?? 0) > 0;
    if (s.do === 'upgrade') {
      const t = g.tower(s.id);
      return !!t && g.canUpgrade(t, s.line, me).ok;
    }
    return s.do === 'cad' ? g.cadReady && g.s.foes.length > 3 : g.s.phase === 'plan';
  }

  frame(dt: number): void {
    const { d } = this;
    const { g } = d;
    this.idle += dt;
    this.asked = Math.max(0, this.asked - dt);
    const wait = patience(g, this.first, this.hints());
    if (g.over || d.away()) return this.rest();
    if (d.card()) {
      const ok = this.idle > (this.first ? 3.5 : 7) && wait < Infinity ? middle(d.root.querySelector('.meet .ok')) : null;
      return ok ? this.point(dt, ok) : this.rest();
    }
    // A job on the desk is new for everybody the first time.
    const job = this.idle > (wait < 8 ? 1.5 : 4) || this.asked > 0 ? d.chore() : null;
    if (job) return this.point(dt, job.to, job.from);
    // So is a parcel on a tower, and it does not wait either.
    const box = g.s.towers.find((t) => t.wrap > 0);
    if (box && (this.idle > (wait < 8 ? 0.9 : 3) || this.asked > 0)) {
      this.step = { do: 'unwrap', id: box.id };
      return this.act(dt);
    }
    const cup = this.idle > 0.7 || this.asked > 0 ? d.cup(this.asked > 0) : null;
    if (cup) {
      this.step = null;
      this.tell(['coffee', 'Free Coffee! Tap the cup.']);
      return this.point(dt, cup);
    }
    if (this.asked <= 0 && this.idle < wait) return this.rest();
    this.thinkT -= dt;
    if (this.step && !this.holds(this.step)) {
      this.step = null;
      this.thinkT = Math.min(this.thinkT, 0.25);
      if (this.asked > 0) this.asked = Math.min(this.asked, 1.2);
    }
    if (this.thinkT <= 0) {
      this.thinkT = 0.8;
      const next = this.brain.step(g);
      if (!this.step || next?.do === 'cad') this.step = next;
    }
    this.act(dt);
  }

  private act(dt: number): void {
    const { d, step } = this;
    const { g } = d;
    const $ = (q: string): Spot | null => middle(d.root.querySelector(q));
    if (!step) {
      // Nothing to buy yet. Only somebody who asked wants to know that.
      if (this.asked <= 0) return this.rest();
      this.tell(['coffee', 'Wait for more Coffee.']);
      const cup = $('.count');
      return cup ? this.point(dt, cup) : this.rest(true);
    }
    // Another sheet lies on top of what you need.
    const open = d.open();
    if (open !== null && !(step.do === 'upgrade' && step.id === open)) {
      const x = onSheet(d.root.querySelector('.sheet .x'));
      return x ? this.point(dt, x) : this.rest();
    }
    switch (step.do) {
      case 'next':
        this.tell(['yes', g.s.wave ? 'Start the next wave.' : 'Start the day!']);
        return this.at(dt, $('.go'));
      case 'unwrap':
        this.tell(['tap', 'Open the parcel!']);
        return this.at(dt, d.tower(step.id));
      case 'cad':
        this.tell(['many', 'Too many people! Press this.']);
        return this.at(dt, $('.cad'));
      case 'place': {
        const { name, role } = TOWERS[step.k];
        this.tell([d.pic(step.k) ?? '', role === 'economy' ? 'Put a Coffee Machine here. It makes Coffee.' : `Put the ${name.replace(/^The /, '')} here.`]);
        const to = d.tile(step.tx, step.ty);
        const hand = d.hand();
        // A tile under one of the keys cannot be tapped, but you can drag something there.
        const bare = document.elementFromPoint(to.x, to.y)?.tagName === 'CANVAS';
        const yes = d.yes(step.tx, step.ty);
        if (hand === step.k && (yes || bare)) return this.point(dt, yes ?? to);
        return this.at(dt, to, $(`[data-id="${step.k}"]`), d.pic(step.k));
      }
      case 'upgrade': {
        const t = g.tower(step.id);
        if (!t) return this.rest();
        this.tell([d.pic(t.k, modelKey(t.lv, t.line)) ?? '', 'Make this one better.']);
        if (open !== step.id) return this.at(dt, d.tower(step.id));
        const keys = [...d.root.querySelectorAll('.sheet .buy')];
        const b = keys.length > 1 ? keys[step.line === 2 ? 1 : 0] : keys[0];
        return this.at(dt, onSheet(b));
      }
    }
  }

  private at(dt: number, to: Spot | null, from?: Spot | null, image?: string): void {
    if (!to || from === null) return this.rest();
    this.point(dt, to, from, image);
  }

  private point(dt: number, to: Spot, from?: Spot, image?: string): void {
    this.pointer.show(dt, to, from, image);
    if (this.d.card() || this.d.chore()) this.tell(null);
  }

  private tell(s: Say | null): void {
    cls(this.coach, 'hide', !s);
    if (!s || s[1] === this.said) return;
    this.said = s[1];
    if (voice.auto) voice.say(s[1]);
    const pic = s[0].includes('/') || s[0].includes(':') ? h('img', { src: s[0], alt: '' }) : h('span', { class: 'sgn', html: sign(s[0] as SignName, s[0] === 'many' ? 'warn' : s[0] === 'yes' ? 'good' : 'power', 32) });
    this.coach.replaceChildren(pic, h('span', {}, s[1]));
  }

  private rest(keepWords = false): void {
    this.pointer.hide();
    if (!keepWords) this.tell(null);
  }

  dispose(): void {
    this.quit.abort();
    this.pointer.el.remove();
  }
}
