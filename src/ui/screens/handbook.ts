import { cls, fill, h } from '../dom';
import { key, type Screen } from './kit';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../../sim/data/colleagues';
import { TOWERS, TOWER_ORDER } from '../../sim/data/towers';

export interface HandbookApi {
  met: string[];
  reach: number;
  face(k: string): string;
  towerPic(k: string, t?: [number, number, number]): string | undefined;
  back(): void;
  click(): void;
}

/** Who works here, and what you can put in their way. */
export function handbookScreen(api: HandbookApi): Screen {
  let tab: 'people' | 'towers' = 'people';
  const page = h('section', { class: 'page' });
  const index = h('nav', { class: 'index' });
  const tabs = (['people', 'towers'] as const).map((t) => h('button', { type: 'button', class: 'tab', onclick: () => { tab = t; api.click(); draw(); } }, t === 'people' ? 'Colleagues' : 'Towers'));

  const person = (k: string): void => {
    const d = COLLEAGUES[k];
    fill(page,
      h('div', { class: 'top2' }, h('img', { src: api.face(k), alt: '' }), h('div', {}, h('h2', {}, d.name), h('p', { class: 'q' }, d.quote))),
      h('p', {}, d.what), h('p', {}, h('b', {}, 'Helps: '), d.help),
      h('dl', { class: 'num2' }, ([['HP', d.hp], ['Tiles a second', Math.round(d.speed * 10) / 10], ['Costs you', `${d.focus} Focus`], ...(d.shield ? [['Carries', `${d.shield} HP`]] : [])] as [string, string | number][]).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', { class: 'num' }, b)))),
      h('div', { class: 'pics' }, d.counters.filter((c) => TOWERS[c] && TOWERS[c].unlockLevel <= api.reach).map((c) => h('figure', {}, h('img', { src: api.towerPic(c) ?? '', alt: '' }), h('figcaption', {}, TOWERS[c].name)))));
  };
  const tower = (k: string): void => {
    const d = TOWERS[k];
    fill(page,
      h('div', { class: 'top2' }, h('img', { src: api.towerPic(k) ?? '', alt: '' }), h('div', {}, h('h2', {}, d.name), h('p', { class: 'q' }, d.flavour))),
      h('p', {}, d.verb), h('p', { class: 'num2' }, `${d.base.cost} Coffee${d.damageClass ? `, ${d.damageClass.toUpperCase()}` : ''}${d.special ? ', one each' : ''}`),
      d.paths.map((p, i) => h('div', { class: `pp p${i}` }, h('h3', {}, p.name), h('ol', {}, p.tiers.map((t) => h('li', {}, h('b', {}, t.name), ` ${t.desc} `, h('span', { class: 'num' }, t.cost)))))));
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
      const b: HTMLButtonElement = h('button', { type: 'button', 'aria-label': name, title: name, onclick: () => { api.click(); open(k, b); } }, h('img', { src: tab === 'people' ? api.face(k) : (api.towerPic(k) ?? ''), alt: '' }));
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
