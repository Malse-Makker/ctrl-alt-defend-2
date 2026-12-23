import { h, text } from '../dom';
import { key, trap, type Screen } from './kit';
import type { Settings } from '../../app/profile';
import { canFill, canInstall, fill, filled, install } from '../../app/device';
import { voice } from '../voice';

/** The memo you hang on your chair when you walk away. */
export function menuScreen(o: { floor: string; resume(): void; again(): void; options(): void; leave(): void; team: boolean; stop?(): void }): Screen {
  const el = h(
    'div',
    { class: 'shade', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Back in five' },
    h(
      'div',
      { class: 'memo2' },
      h('h2', {}, 'Back in five'),
      h('p', {}, o.team ? 'Your team keeps working while you read this.' : `${o.floor} waits for you.`),
      h('div', { class: 'list' }, key('Back to work', o.resume, { tone: 'red', icon: 'play' }), o.team ? null : key('Start this day over', o.again, { icon: 'retry' }), key('Settings', o.options, { icon: 'gear' }), o.stop ? key('Stop this day for everyone', o.stop, { icon: 'close' }) : null, key(o.team ? 'Leave the team' : 'Go home', o.leave, { icon: 'door' })),
      h('dl', { class: 'keys' }, ([['Space', 'next wave'], ['1 to R', 'pick a tower'], ['Shift', 'keep building'], ['A S D', 'upgrade'], ['T, X, Z', 'target, sell, take back'], ['P, F', 'pause, speed'], ['Delete', 'Ctrl Alt Del']] as const).map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))),
    ),
  );
  const free = trap(el, o.resume);
  requestAnimationFrame(() => el.querySelector('button')?.focus());
  return { el, dispose: free };
}

export interface OptionsApi {
  set: Settings;
  changed(what: 'sound' | 'quality' | 'calm' | 'hints' | 'voice'): void;
  back(): void;
  wipe(): void;
  fps(): number;
}

export function optionsScreen(api: OptionsApi): Screen {
  const { set } = api;
  const slider = (label: string, k: 'sfx' | 'music'): HTMLElement => {
    const i = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(set[k] * 100), oninput: () => {
      set[k] = Number(i.value) / 100;
      api.changed('sound');
    } });
    return h('label', { class: 'opt' }, h('span', {}, label), i);
  };
  const check = (label: string, get: () => boolean, on: (v: boolean) => void): HTMLElement => {
    const i = h('input', { type: 'checkbox', checked: get(), onchange: () => on(i.checked) });
    return h('label', { class: 'opt' }, h('span', {}, label), i);
  };
  const q = h('select', { onchange: () => {
    set.quality = q.value as Settings['quality'];
    api.changed('quality');
  } }, ([['auto', 'Decide for me'], ['high', 'Everything on'], ['medium', 'In between'], ['low', 'Old laptop']] as const).map(([v, t]) => h('option', { value: v, selected: set.quality === v }, t)));
  const fps = h('span', { class: 'fps num' });
  const tick = window.setInterval(() => text(fps, `${Math.round(api.fps())} frames a second`), 500);
  let sure = false;
  const wipe = key('Forget everything', () => {
    if (!sure) {
      sure = true;
      text(wipe.querySelector('.cap')!, 'Stars and all. Sure?');
      return;
    }
    api.wipe();
  });
  const can = canInstall();
  const device = can || canFill() ? h(
    'div',
    { class: 'list row2 device' },
    canFill() ? key(filled() ? 'Small screen' : 'Whole screen', () => {
      void fill();
      api.back();
    }, { icon: 'full' }) : null,
    can === 'ask' ? key('Install', () => void install(), { icon: 'phone' }) : can === 'apple' ? h('p', {}, 'To put the game on your home screen: tap Share, then Add to Home Screen.') : null,
  ) : null;
  const el = h(
    'div',
    { class: 'shade', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Settings' },
    h(
      'div',
      { class: 'memo2' },
      h('h2', {}, 'Settings'),
      check('Sound', () => set.sound, (v) => {
        set.sound = v;
        api.changed('sound');
      }),
      slider('Effects', 'sfx'),
      slider('Music', 'music'),
      h('label', { class: 'opt' }, h('span', {}, 'Picture'), q),
      check('No shaking or flashing', () => set.calm, (v) => {
        set.calm = v;
        api.changed('calm');
      }),
      check('The hand helps me', () => set.hints, (v) => {
        set.hints = v;
        api.changed('hints');
      }),
      // Only where there is a voice to do it.
      voice.ok() ? check('Read to me', () => set.voice, (v) => {
        set.voice = v;
        api.changed('voice');
      }) : null,
      device,
      h('div', { class: 'list row2' }, key('Done', api.back, { tone: 'red', icon: 'check' }), wipe),
      fps,
    ),
  );
  const free = trap(el, api.back);
  return { el, dispose: () => { clearInterval(tick); free(); } };
}
