import { fill, h, text } from '../dom';
import { ICON } from '../icons';
import { key, pace, trap, type Screen } from './kit';
import { LEVELS } from '../../sim/data/levels';
import { CODE, MAX_PLAYERS, cleanCode, type TeamInfo, type TeamSettings } from '../../net/protocol';
import { css } from '../../game/colours';

export interface DoorApi {
  name: string;
  code: string;
  /** Why the last try failed. */
  why?: string;
  create(name: string): void;
  join(code: string, name: string): void;
  back(): void;
}

/** Start a team, or walk into one with a code. */
export function doorScreen(api: DoorApi): Screen {
  const name = h('input', { type: 'text', class: 'field', maxlength: 16, value: api.name, autocomplete: 'nickname', id: 'team-name' });
  const code = h('input', { type: 'text', class: 'field code num', maxlength: 9, value: api.code, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', id: 'team-code', placeholder: '5 letters' });
  const why = h('p', { class: 'why', role: 'alert' }, api.why ?? '');
  const busy = (on: boolean): void => {
    for (const b of el.querySelectorAll<HTMLButtonElement>('.memo2 .key')) if (!b.classList.contains('out')) b.disabled = on;
  };
  const join = (): void => {
    const c = cleanCode(code.value);
    code.value = c;
    if (!CODE.test(c)) {
      text(why, 'A code has five letters or digits.');
      code.focus();
      return;
    }
    text(why, 'Knocking on the door.');
    busy(true);
    api.join(c, name.value);
  };
  const create = (): void => {
    text(why, 'Finding a free meeting room.');
    busy(true);
    api.create(name.value);
  };
  code.addEventListener('keydown', (e) => e.key === 'Enter' && join());
  name.addEventListener('keydown', (e) => e.key === 'Enter' && (code.value ? join() : create()));
  const joining = !!api.code;
  const el = h(
    'div',
    { class: 'shade', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Work as a team' },
    h(
      'div',
      { class: 'memo2 teamdoor' },
      h('h2', {}, joining ? 'You are expected' : 'Work as a team'),
      h('p', {}, `One floor, one Focus, up to ${MAX_PLAYERS} people keeping it alive.`),
      h('label', { for: 'team-name' }, 'Your name'),
      name,
      joining ? null : key('Start a team', create, { tone: 'red', cls: 'wide3' }),
      h('label', { for: 'team-code' }, joining ? 'The code you got' : 'Or join one with a code'),
      h('div', { class: 'joinrow' }, code, key('Join', join, { tone: joining ? 'red' : 'petrol' })),
      why,
      key('Back', api.back, { cls: 'out' }),
    ),
  );
  const free = trap(el, api.back);
  requestAnimationFrame(() => (api.name && api.code ? code : name).focus());
  return { el, dispose: free };
}

export interface LobbyApi {
  invite: string;
  /** Host only: whether Boss Rush and Endless are open. */
  modes: boolean;
  set(s: Partial<TeamSettings>): void;
  go(): void;
  leave(): void;
  click(): void;
}

export interface Lobby extends Screen {
  show(info: TeamInfo, you: number): void;
  say(why: string): void;
}

const MODE = { career: 'One whole day', endless: 'Endless', bossrush: 'Boss Rush' } as const;

/** The meeting room: who is here, what you are going to do, and the code on the door. */
export function lobbyScreen(api: LobbyApi): Lobby {
  const caps = h('div', { class: 'codekeys', role: 'img' });
  const list = h('ol', { class: 'crewlist' });
  const count = h('h3', {});
  const plan = h('div', { class: 'plan' });
  const why = h('p', { class: 'why', role: 'status' });
  const go = key('Clock in together', () => api.go(), { tone: 'red', cls: 'go2' });
  const copy = key('Copy the invite', () => {
    api.click();
    const label = copy.querySelector('.cap')!;
    const done = (ok: boolean): void => {
      text(label, ok ? 'Copied' : api.invite);
      setTimeout(() => text(label, 'Copy the invite'), 2500);
    };
    const share = matchMedia('(pointer: coarse)').matches && 'share' in navigator;
    if (share) void navigator.share({ url: api.invite, title: 'Ctrl Alt Defend 2' }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(api.invite).then(() => done(true), () => done(false));
    else done(false);
  });
  const el = h(
    'main',
    { class: 'panel-screen' },
    h(
      'div',
      { class: 'meeting' },
      h('header', {}, h('div', {}, h('h2', {}, 'Your team'), h('p', {}, 'Send the link, or read the code out loud.')), h('div', { class: 'door2' }, caps, copy)),
      h('div', { class: 'halves' }, h('section', {}, count, list), h('section', {}, h('h3', {}, 'The plan'), plan)),
      why,
      h('footer', {}, key('Leave', api.leave), go),
    ),
  );
  let shownCode = '';
  return {
    el,
    say: (w) => text(why, w),
    show(info, you) {
      const host = you === info.host;
      const { settings: s } = info;
      // The server agreed with something, so an older complaint is out of date.
      text(why, '');
      if (shownCode !== info.code) {
        shownCode = info.code;
        caps.setAttribute('aria-label', `Code ${[...info.code].join(' ')}`);
        fill(caps, [...info.code].map((c) => h('span', { class: 'key' }, h('span', { class: 'cap num' }, c))));
      }
      text(count, `Here now: ${info.players.filter((p) => p.here).length} of ${MAX_PLAYERS}`);
      fill(
        list,
        info.players.map((p, i) =>
          h('li', { class: p.here ? '' : 'away' }, h('i', { style: `background:${css(i)}` }), h('b', {}, p.name), h('span', {}, [i === you ? 'you' : '', i === info.host ? 'host' : '', p.here ? '' : 'connection lost'].filter(Boolean).join(', '))),
        ),
      );
      const l = LEVELS[s.level];
      const step = (by: number): void => {
        api.click();
        api.set({ level: s.level + by });
      };
      const pick = (label: string, help: string, on: boolean, set: (v: boolean) => void): HTMLElement => {
        const i = h('input', { type: 'checkbox', checked: on, disabled: !host, onchange: () => set(i.checked) });
        return h('label', { class: 'opt' }, h('span', {}, label, h('small', {}, help)), i);
      };
      const mode = h('select', { disabled: !host, 'aria-label': 'Kind of day', onchange: () => api.set({ mode: mode.value as TeamSettings['mode'] }) }, (Object.keys(MODE) as (keyof typeof MODE)[]).map((m) => h('option', { value: m, selected: m === s.mode }, MODE[m])));
      const arrow = (icon: 'back' | 'next', label: string, by: number, ok: boolean): HTMLElement => h('button', { type: 'button', class: 'arrow', 'aria-label': label, disabled: !ok, html: ICON[icon], onclick: () => step(by) });
      const had = (document.activeElement as HTMLElement | null)?.getAttribute('aria-label');
      fill(
        plan,
        h('div', { class: 'floorpick' }, host ? arrow('back', 'One floor down', -1, s.level > 1) : null, h('div', {}, h('b', {}, h('span', { class: 'num' }, s.level), l.name), h('p', {}, l.rule)), host ? arrow('next', 'One floor up', 1, s.level < info.reach && !!LEVELS[s.level + 1]) : null),
        host ? pace(s.easy, (easy) => { api.click(); api.set({ easy }); }) : h('p', { class: 'paced' }, h('span', { html: ICON[s.easy ? 'person' : 'crowd'], style: 'display:contents' }), s.easy ? 'An easy day' : 'A normal day'),
        (host && api.modes) || s.mode !== 'career' ? h('label', { class: 'opt' }, h('span', {}, 'Kind of day'), mode) : null,
        pick('One wallet for everyone', s.shared ? 'All Coffee goes into the same pot.' : 'Income is split. Everybody spends their own.', s.shared, (v) => api.set({ shared: v })),
        pick('Hands off each other’s towers', s.own ? 'Only the builder upgrades and sells.' : 'Anyone may upgrade and sell anything.', s.own, (v) => api.set({ own: v })),
      );
      if (had) (plan.querySelector(`[aria-label="${had}"]:not(:disabled)`) as HTMLElement | null)?.focus();
      go.disabled = !host;
      text(go.querySelector('.cap')!, host ? 'Clock in together' : `Waiting for ${info.players[info.host]?.name ?? 'the host'}`);
    },
  };
}

/** One thing to read and one key to press. */
export function noticeScreen(title: string, line: string, label: string, go: () => void): Screen {
  const el = h('div', { class: 'shade', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': title }, h('div', { class: 'memo2' }, h('h2', {}, title), h('p', {}, line), h('div', { class: 'list' }, key(label, go, { tone: 'red' }))));
  const free = trap(el, go);
  requestAnimationFrame(() => el.querySelector('button')?.focus());
  return { el, dispose: free };
}
