import { h } from '../dom';
import type { IconName } from '../icons';
import { key, pace, type Screen } from './kit';
import type { Settings } from '../../app/profile';

export interface TitleApi {
  /** Null on somebody's very first day. */
  floor: { id: number; name: string } | null;
  resume: { floor: string; wave: number } | null;
  settings: Settings;
  /** The name of the game is already lying on the desk, in keys. */
  keys: boolean;
  play(): void;
  resumeDay(): void;
  lift(): void;
  handbook(): void;
  options(): void;
  /** An easy day or a normal one. */
  easy(on: boolean): void;
  /** The pass and the whole screen, top right. */
  corner: HTMLElement;
  extras: { label: string; icon: IconName; go(): void; /** Something new behind it. */ dot?: boolean }[];
}

const cap = (word: string, tone = ''): HTMLElement => h('span', { class: `big ${tone}` }, h('span', {}, word));

export function titleScreen(api: TitleApi): Screen {
  const x = (icon: IconName): HTMLElement[] => api.extras.filter((e) => e.icon === icon).map((e) => key(e.label, e.go, { cls: e.dot ? 'dot' : '', icon: e.icon }));
  const el = h(
    'main',
    { class: `title${api.keys ? ' desk' : ''}` },
    h('h1', { class: 'logo', 'aria-label': 'Ctrl Alt Defend 2' }, h('span', { class: 'row' }, cap('Ctrl'), cap('Alt')), h('span', { class: 'row' }, cap('Defend', 'red'), cap('2', 'two'))),
    h('p', { class: 'line' }, 'Everybody wants something from you. Keep them away from your desk.'),
    h(
      'nav',
      { class: 'menu', 'aria-label': 'Main menu' },
      api.resume ? key(['Back to work', h('small', {}, `${api.resume.floor}, wave ${api.resume.wave}`)], api.resumeDay, { tone: 'red', cls: 'main', icon: 'play' }) : key(['Clock in', h('small', {}, api.floor ? `Floor ${api.floor.id}, ${api.floor.name}` : 'Your first day')], api.play, { tone: 'red', cls: 'main', icon: 'play' }),
      pace(api.settings.easy, api.easy),
      h('div', { class: 'more' }, api.floor ? key('Floors', api.lift, { icon: 'lift' }) : null, x('day'), x('people'), x('sticker'), x('gift'), key('Handbook', api.handbook, { icon: 'book' }), key('Settings', api.options, { icon: 'gear' })),
    ),
    api.corner,
    h('p', { class: 'build num' }, `${__VERSION__}`),
  );
  return { el };
}
