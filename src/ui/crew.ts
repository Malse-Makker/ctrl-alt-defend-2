// Your team during the day: who is here, what they have, and a few things to say to each other.
import './crew.css';
import { cls, fill, h, text } from './dom';
import { css } from '../game/colours';
import { CALLS, type TeamInfo } from '../net/protocol';

export interface CrewApi {
  coffee(i: number): number;
  gift(to: number, n: number): void;
  call(n: number): void;
  point(): void;
  click(): void;
}

export class CrewPanel {
  readonly el: HTMLElement;
  private readonly strip: HTMLButtonElement;
  private readonly said: HTMLElement;
  private readonly lost: HTMLElement;
  private card: HTMLElement | null = null;
  private info: TeamInfo | null = null;
  private you = 0;
  private shared = false;
  private t = 0;

  constructor(
    root: HTMLElement,
    private readonly api: CrewApi,
  ) {
    this.strip = h('button', { class: 'crew', type: 'button', 'aria-expanded': 'false', onclick: () => this.toggle() });
    this.said = h('div', { class: 'said', role: 'log', 'aria-label': 'What your team says' });
    this.lost = h('div', { class: 'lostline hide', role: 'status' }, 'Connection lost. Holding your chair.');
    this.el = h('div', { class: 'crewbox' }, this.strip, this.said, this.lost);
    root.append(this.el);
  }

  show(info: TeamInfo, you: number, shared: boolean): void {
    this.info = info;
    this.you = you;
    this.shared = shared;
    fill(
      this.strip,
      h('span', { class: 'sr' }, 'Team'),
      info.players.map((p, i) =>
        p.gone ? null : h('span', { class: `mate ${p.here ? '' : 'away'} ${i === you ? 'me' : ''}`, 'data-i': i }, h('i', { style: `background:${css(i)}` }, [...p.name][0]?.toUpperCase()), h('b', {}, p.name), shared ? null : h('span', { class: 'num' }, Math.floor(this.api.coffee(i)))),
      ),
    );
    if (this.card) this.open();
  }

  /** The numbers behind the names, a few times a second. */
  step(dt: number): void {
    if ((this.t -= dt) > 0 || this.shared) return;
    this.t = 0.3;
    for (const e of this.el.querySelectorAll<HTMLElement>('[data-i] > .num')) text(e, Math.floor(this.api.coffee(Number(e.parentElement!.dataset.i))));
  }

  say(by: number, words: string): void {
    const p = this.info?.players[by];
    if (!p) return;
    const line = h('p', {}, h('i', { style: `background:${css(by)}` }), h('b', {}, p.name), words);
    this.said.append(line);
    while (this.said.childElementCount > 3) this.said.firstElementChild!.remove();
    setTimeout(() => line.classList.add('out'), 4200);
    setTimeout(() => line.remove(), 4600);
  }

  waiting(on: boolean): void {
    cls(this.lost, 'hide', !on);
  }

  private toggle(): void {
    this.api.click();
    if (this.card) this.close();
    else this.open();
  }

  close(): boolean {
    if (!this.card) return false;
    this.card.remove();
    this.card = null;
    this.strip.setAttribute('aria-expanded', 'false');
    return true;
  }

  private open(): void {
    const { info, api } = this;
    if (!info) return;
    this.close();
    const give = (to: number, n: number): HTMLElement => h('button', { class: 'key', type: 'button', 'aria-label': `Give ${n} Coffee to ${info.players[to].name}`, disabled: api.coffee(this.you) < n, onclick: () => api.gift(to, n) }, h('span', { class: 'cap num' }, n));
    const others = info.players.map((p, i) => ({ p, i })).filter(({ p, i }) => !p.gone && i !== this.you);
    this.card = h(
      'div',
      { class: 'crewcard' },
      this.shared || !others.length ? null : [h('h3', {}, 'Give Coffee to'), others.map(({ p, i }) => h('div', { class: 'give', 'data-i': i }, h('i', { style: `background:${css(i)}` }), h('b', {}, p.name), h('span', { class: 'num' }, Math.floor(api.coffee(i))), give(i, 25), give(i, 100)))],
      h('h3', {}, 'Say something'),
      h('div', { class: 'calls' }, CALLS.map((c, n) => h('button', { type: 'button', onclick: () => { api.call(n); this.close(); } }, c)), h('button', { type: 'button', onclick: () => { this.close(); api.point(); } }, 'Look here')),
    );
    this.el.append(this.card);
    this.strip.setAttribute('aria-expanded', 'true');
  }
}
