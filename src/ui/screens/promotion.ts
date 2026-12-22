import './machine.css';
import { h } from '../dom';
import { key, trap, type Screen } from './kit';
import { PROMOTION_RECOGNITION, TITLES } from '../../app/perks';

export interface PromotionApi {
  floor: number;
  name: string;
  go(): void;
  sound(name: 'paper' | 'stamp'): void;
}

const LINE: Record<number, [title: string, line: string, extra: [string, string][]]> = {
  5: ['You have been promoted', 'There was no budget for new cards.', [['Endless', 'any floor you finished, until you drop'], ['Three new things', 'in the machine by the lift']]],
  10: ['Promoted again', 'Same desk, same salary, longer title.', [['Boss Rush', 'every boss in a row, on one floor'], ['Union Card', 'in the machine by the lift']]],
  15: ['Top of the building', 'You finished every floor. There is nowhere left to promote you to.', [['The whole building', 'three stars on every floor is a different job']]],
};

/** Your business card, corrected by hand. */
export function promotionScreen(api: PromotionApi): Screen {
  const i = TITLES.findIndex((t) => t.floor === api.floor);
  const [title, line, extra] = LINE[api.floor];
  const el = h(
    'main',
    { class: 'paper-screen', role: 'dialog', 'aria-label': title },
    h(
      'div',
      { class: 'promo' },
      h('h2', {}, title),
      h('p', {}, line),
      h('div', { class: 'bizcard' }, h('b', {}, api.name || 'You'), h('s', { class: 'old', style: 'text-decoration:none' }, TITLES[i - 1].name), h('span', { class: 'new' }, TITLES[i].name), h('div', { class: 'co' }, h('span', {}, `Floor ${api.floor}`), h('i', { 'aria-hidden': 'true' }))),
      h('ul', {}, h('li', {}, h('b', {}, `${PROMOTION_RECOGNITION} Recognition`), 'to spend as you like'), extra.map(([a, b]) => h('li', {}, h('b', {}, a), b))),
      key('Back to work', api.go, { tone: 'red' }),
    ),
  );
  const timers = [setTimeout(() => api.sound('paper'), 300), setTimeout(() => api.sound('stamp'), 1350)];
  const free = trap(el);
  requestAnimationFrame(() => el.querySelector('button')?.focus({ preventScroll: true }));
  return { el, dispose: () => { timers.forEach(clearTimeout); free(); } };
}
