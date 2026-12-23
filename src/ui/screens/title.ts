import { h } from '../dom';
import { key, type Screen } from './kit';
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
  extras: { label: string; go(): void; /** Something new behind it. */ dot?: boolean }[];
}

const cap = (word: string, tone = ''): HTMLElement => h('span', { class: `big ${tone}` }, h('span', {}, word));

export function titleScreen(api: TitleApi): Screen {
  const el = h(
    'main',
    { class: `title${api.keys ? ' desk' : ''}` },
    h('h1', { class: 'logo', 'aria-label': 'Ctrl Alt Defend 2' }, h('span', { class: 'row' }, cap('Ctrl'), cap('Alt')), h('span', { class: 'row' }, cap('Defend', 'red'), cap('2', 'two'))),
    h('p', { class: 'line' }, 'You have one desk, one deadline and a whole building that needs a minute of your time.'),
    h(
      'nav',
      { class: 'menu', 'aria-label': 'Main menu' },
      api.resume ? key(['Back to work', h('small', {}, `${api.resume.floor}, wave ${api.resume.wave}`)], api.resumeDay, { tone: 'red', cls: 'main' }) : key(['Clock in', h('small', {}, api.floor ? `Floor ${api.floor.id}, ${api.floor.name}` : 'Your first day')], api.play, { tone: 'red', cls: 'main' }),
      h('div', { class: 'more' }, key('Choose a floor', api.lift), api.extras.map((x) => key(x.label, x.go, { cls: x.dot ? 'dot' : '' })), key('Handbook', api.handbook), key('Settings', api.options)),
    ),
    h('p', { class: 'build num' }, `${__VERSION__}`),
  );
  return { el };
}
