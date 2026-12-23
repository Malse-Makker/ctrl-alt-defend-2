// Who is this, what goes wrong, and what works: the card you get the first time somebody walks in. It is
// made to be understood without reading: two films, a cross and a tick, and the towers that help.
import './meet.css';
import { h } from './dom';
import { ICON } from './icons';
import { SAY, sign, type SignName } from './signs';
import type { Theatre } from '../game/demo';
import { CARDS, answer, type Act } from '../game/acts';
import { COLLEAGUES } from '../sim/data/colleagues';
import { TOWERS, TOWER_ORDER, modelKey, modelName } from '../sim/data/towers';
import { ANSWER, fit, habits, talents, type Talent } from '../sim/fit';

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
        h('span', { class: 'cast' }, cast.map((t) => h('img', { src: api.towerPic(t.k, modelKey(t.lv ?? 1, t.line ?? 0)) ?? '', alt: modelName(TOWERS[t.k], t.lv ?? 1, t.line ?? 0) })), ok ? badge(trick(a, k), 'power', 34) : habits(d).slice(0, 1).map((x) => badge(x, 'warn', 38))),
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

export function meetCard(api: MeetApi, k: string, close: () => void): HTMLElement {
  const d = COLLEAGUES[k];
  return h(
    'article',
    { class: `meet ${d.boss ? 'boss' : ''}`, role: 'dialog', 'aria-label': d.name },
    h('span', { class: 'hole', 'aria-hidden': 'true' }),
    h('header', {}, h('img', { src: api.face(k, true), alt: '' }), h('div', {}, h('h2', {}, d.name), h('div', { class: 'signs' }, d.boss ? badge('boss', 'warn', 38) : null, habits(d).map((x) => badge(x, 'warn', 38))))),
    films(api, k),
    h('footer', {}, helpers(api, k), h('button', { class: 'key petrol ok', type: 'button', onclick: close }, h('span', { class: 'cap' }, h('span', { html: ICON.check, style: 'display:contents' }), 'Got it'))),
  );
}
