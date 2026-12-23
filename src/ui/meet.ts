// Who is this, what goes wrong, and what works: the card you get the first time somebody walks in. It is
// made to be understood without reading: two films, a cross and a tick, and the towers that help.
import './meet.css';
import { h } from './dom';
import { ICON } from './icons';
import { SAY, sign, type SignName } from './signs';
import { voice } from './voice';
import type { Theatre } from '../game/demo';
import { CARDS, answer, showcase, type Act } from '../game/acts';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../sim/data/colleagues';
import { TOWERS, TOWER_ORDER, modelKey, modelName } from '../sim/data/towers';
import { ANSWER, fit, habits, talents, type Talent } from '../sim/fit';
import type { Line } from '../sim/data/towers';

export interface MeetApi {
  face(k: string, big?: boolean): string;
  towerPic(k: string, model?: string): string | undefined;
  films: Theatre;
  /** Towers you have. */
  shop: readonly string[];
}

export const badge = (name: SignName, tone: 'warn' | 'power' | 'good' | 'bad', size = 30): HTMLElement => h('span', { class: 'sgn', role: 'img', 'aria-label': SAY[name], title: SAY[name], html: sign(name, tone, size) });

/** What this act answers the habit with, in one sign. */
function trick(a: Act, k: string): Talent {
  const can = a.towers.flatMap((t) => talents(t.k, t.lv, t.line));
  for (const x of habits(COLLEAGUES[k])) for (const t of ANSWER[x]) if (can.includes(t)) return t;
  return 'hit';
}

/** The two films next to each other, each with who is in it and one short line. */
export function films(api: MeetApi, k: string): HTMLElement {
  const d = COLLEAGUES[k];
  const small = innerWidth < 700 || innerHeight < 520;
  const [w, tall] = small ? [250, 150] : [290, 176];
  const side = (a: Act, ok: boolean): HTMLElement => {
    const cast = [...new Map(a.towers.map((t) => [`${t.k}${modelKey(t.lv ?? 1, t.line ?? 0)}`, t])).values()];
    return h(
      'figure',
      { class: ok ? 'yes' : 'no' },
      h('div', { class: 'win' }, api.films.film(a, w, tall), badge(ok ? 'yes' : 'no', ok ? 'good' : 'bad', 46)),
      h(
        'figcaption',
        {},
        h('span', { class: 'cast' }, cast.map((t) => h('img', { src: api.towerPic(t.k, modelKey(t.lv ?? 1, t.line ?? 0)) ?? '', alt: modelName(TOWERS[t.k], t.lv ?? 1, t.line ?? 0) })), ok ? badge(a.tap !== undefined ? 'tap' : trick(a, k), 'power', 34) : habits(d).slice(0, 1).map((x) => badge(x, 'warn', 38))),
        h('span', { class: 'say' }, ok ? d.help : d.what),
      ),
    );
  };
  return h('div', { class: 'films' }, side(CARDS[k].no, false), side(answer(k, api.shop), true));
}

/** Every tower you have that is good against them. */
export function helpers(api: MeetApi, k: string, most = innerWidth < 700 ? 4 : 6): HTMLElement | null {
  const d = COLLEAGUES[k];
  const good = [...new Set([...d.counters, ...TOWER_ORDER])].filter((t) => api.shop.includes(t) && fit(t, k).v === 'good').slice(0, most);
  return good.length ? h('div', { class: 'good', role: 'group', 'aria-label': 'Towers that help' }, badge('yes', 'good', 28), good.map((t) => h('img', { src: api.towerPic(t) ?? '', alt: TOWERS[t].name, title: TOWERS[t].name }))) : null;
}

/** Closing the card also stops the reading. */
const hushed = (close: () => void) => (): void => {
  voice.hush();
  close();
};

/** A key that reads the card to you. By itself when you asked for that in the settings. */
function hear(words: string): HTMLElement | null {
  if (!voice.ok()) return null;
  if (voice.auto) voice.say(words);
  return h('button', { class: 'key square petrol hear', type: 'button', 'aria-label': 'Read it to me', title: 'Read it to me', onclick: () => voice.say(words) }, h('span', { class: 'cap', html: ICON.sound }));
}

export function meetCard(api: MeetApi, k: string, close: () => void): HTMLElement {
  const d = COLLEAGUES[k];
  return h(
    'article',
    { class: `meet ${d.boss ? 'boss' : ''}`, role: 'dialog', 'aria-label': d.name },
    h('span', { class: 'hole', 'aria-hidden': 'true' }),
    h('header', {}, h('img', { src: api.face(k, true), alt: '' }), h('div', {}, h('h2', {}, d.name), h('div', { class: 'signs' }, d.boss ? badge('boss', 'warn', 38) : null, habits(d).map((x) => badge(x, 'warn', 38)))), hear(`${d.name}. ${d.what} ${d.help}`)),
    films(api, k),
    h('footer', {}, helpers(api, k), h('button', { class: 'key petrol ok', type: 'button', onclick: hushed(close) }, h('span', { class: 'cap' }, h('span', { html: ICON.check, style: 'display:contents' }), 'Got it'))),
  );
}

/** What a tower can do, in signs. */
export const powers = (k: string, lv = 1, line: Line = 0, size = 30, most = 6): HTMLElement => h('div', { class: 'signs' }, talents(k, lv, line).slice(0, most).map((t) => badge(t, 'power', size)));

/** Who it is good for, and who does not mind it. */
function against(api: MeetApi, k: string, who: readonly string[]): HTMLElement | null {
  const row = (v: 'good' | 'bad'): HTMLElement | null => {
    const list = who.filter((w) => fit(k, w).v === v).slice(0, innerWidth < 700 ? 4 : 5);
    return list.length ? h('div', { class: 'faces', role: 'group', 'aria-label': v === 'good' ? 'Good against' : 'No use against' }, badge(v === 'good' ? 'yes' : 'no', v, 28), list.map((w) => h('img', { src: api.face(w), alt: COLLEAGUES[w].name, title: COLLEAGUES[w].name }))) : null;
  };
  const [good, bad] = [row('good'), row('bad')];
  return good || bad ? h('div', { class: 'versus' }, good, bad) : null;
}

/** A new tower: what it does, and against whom. */
export function toolCard(api: MeetApi, k: string, met: readonly string[], close: () => void, cost = TOWERS[k].cost): HTMLElement {
  const d = TOWERS[k];
  const small = innerWidth < 700 || innerHeight < 520;
  return h(
    'article',
    { class: 'meet tool', role: 'dialog', 'aria-label': d.name },
    h('header', {}, h('img', { src: api.towerPic(k) ?? '', alt: '' }), h('div', {}, h('h2', {}, d.name), powers(k, 1, 0, 38, small ? 4 : 6)), hear(`${d.name}. ${d.short}`)),
    h('div', { class: 'win' }, api.films.film(showcase(k), small ? 300 : 460, small ? 156 : 224), h('span', { class: 'cost num' }, cost, h('span', { html: ICON.cup, style: 'display:contents' }))),
    h('p', { class: 'say' }, d.short),
    h('footer', {}, against(api, k, COLLEAGUE_ORDER.filter((w) => met.includes(w))), h('button', { class: 'key petrol ok', type: 'button', onclick: hushed(close) }, h('span', { class: 'cap' }, h('span', { html: ICON.check, style: 'display:contents' }), 'Got it'))),
  );
}

/** The note above a key: the same, small. */
export function toolTip(api: MeetApi, k: string, cost: number): Node[] {
  const d = TOWERS[k];
  return [
    api.films.film(showcase(k), 244, 128),
    h('b', {}, h('span', {}, d.name), h('span', { class: 'cost num' }, cost, h('span', { html: ICON.cup, style: 'display:contents' }))),
    powers(k, 1, 0, 28, 7),
    h('p', {}, d.short),
  ];
}
