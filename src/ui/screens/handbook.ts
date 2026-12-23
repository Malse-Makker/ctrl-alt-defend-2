import { cls, fill, h } from '../dom';
import { key, type Screen } from './kit';
import { badge, films, helpers, powers, type MeetApi } from '../meet';
import { habits } from '../../sim/fit';
import { showcase } from '../../game/acts';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../../sim/data/colleagues';
import { FORK, TOWERS, TOWER_ORDER, modelKey, type Line } from '../../sim/data/towers';

export interface HandbookApi {
  met: string[];
  reach: number;
  cards: MeetApi;
  back(): void;
  click(): void;
}

/** Who works here, and what you can put in their way. */
export function handbookScreen(api: HandbookApi): Screen {
  let tab: 'people' | 'towers' = 'people';
  const page = h('section', { class: 'page' });
  const index = h('nav', { class: 'index' });
  const tabs = (['people', 'towers'] as const).map((t) => h('button', { type: 'button', class: 'tab', onclick: () => { tab = t; api.click(); draw(); } }, h('img', { src: t === 'people' ? api.cards.face('intern') : (api.cards.towerPic('stapler') ?? ''), alt: '' }), t === 'people' ? 'Colleagues' : 'Towers'));

  const person = (k: string): void => {
    const d = COLLEAGUES[k];
    fill(page,
      h('div', { class: 'top2' }, h('img', { src: api.cards.face(k), alt: '' }), h('div', {}, h('h2', {}, d.name), h('p', { class: 'q' }, d.quote), h('div', { class: 'signs' }, d.boss ? badge('boss', 'warn', 32) : null, habits(d).map((x) => badge(x, 'warn', 32))))),
      films(api.cards, k), helpers(api.cards, k),
      h('dl', { class: 'num2' }, ([['HP', d.hp], ['Tiles a second', Math.round(d.speed * 10) / 10], ['Costs you', `${d.focus} Focus`], ...(d.shield ? [['Carries', `${d.shield} HP`]] : [])] as [string, string | number][]).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', { class: 'num' }, b)))));
  };
  const tower = (k: string): void => {
    const d = TOWERS[k];
    const model = (key: string, m: { name: string; desc: string; cost: number }): HTMLElement => h('li', {}, h('img', { src: api.cards.towerPic(k, key) ?? '', alt: '' }), h('div', {}, h('h4', {}, m.name, h('span', { class: 'num' }, m.cost)), h('p', {}, m.desc)));
    fill(page,
      h('div', { class: 'top2' }, h('img', { src: api.cards.towerPic(k) ?? '', alt: '' }), h('div', {}, h('h2', {}, d.name), h('p', { class: 'q' }, d.flavour), powers(k, 1, 0, 30, 8))),
      h('div', { class: 'tfilm' }, api.cards.films.film(showcase(k), 420, 190)), h('p', {}, d.verb), h('p', { class: 'num2' }, `${d.cost} Coffee${d.damageClass ? `, ${d.damageClass.toUpperCase()}` : ''}${d.special ? ', one each' : ''}`),
      h('ul', { class: 'models' }, model('2', d.better)),
      h('p', { class: 'num2' }, 'Then you choose one of two lines. Of every last model you can have one.'),
      h('div', { class: 'lines' }, d.lines.map((l, i) => h('section', {}, h('h3', {}, l.name), h('p', { class: 'q' }, l.quote), h('ul', { class: 'models' }, l.models.map((m, n) => model(modelKey(FORK + n, (i + 1) as Line), m)))))));
  };

  const draw = (): void => {
    tabs.forEach((b, i) => cls(b, 'on', (i === 0) === (tab === 'people')));
    const list = tab === 'people' ? COLLEAGUE_ORDER : TOWER_ORDER;
    const known = (k: string): boolean => (tab === 'people' ? api.met.includes(k) : TOWERS[k].unlockLevel <= api.reach);
    const open = (k: string, b: Element): void => {
      index.querySelectorAll('.on').forEach((e) => e.classList.remove('on'));
      b.classList.add('on');
      (tab === 'people' ? person : tower)(k);
      page.scrollTop = 0;
    };
    const buttons = list.map((k) => {
      const name = tab === 'people' ? COLLEAGUES[k].name : TOWERS[k].name;
      if (!known(k)) return h('span', { class: 'unk', title: 'You have not met yet' }, '?');
      const b: HTMLButtonElement = h('button', { type: 'button', 'aria-label': name, title: name, onclick: () => { api.click(); open(k, b); } }, h('img', { src: tab === 'people' ? api.cards.face(k) : (api.cards.towerPic(k) ?? ''), alt: '' }));
      return b;
    });
    fill(index, buttons);
    const first = list.findIndex(known);
    if (first >= 0) open(list[first], buttons[first]);
    else fill(page, h('p', {}, 'Empty for now. Everybody you meet at work gets a page here.'));
  };

  const el = h('main', { class: 'paper-screen' }, h('div', { class: 'book' }, h('header', {}, h('h1', {}, 'Staff handbook'), h('div', { class: 'tabs' }, tabs), key('Close', api.back, { icon: 'close' })), h('div', { class: 'spread' }, index, page)));
  draw();
  return { el };
}
