import './machine.css';
import { calm, cls, fill, h, text } from '../dom';
import { key, type Screen } from './kit';
import { PERKS, owned, perkBlock, type Perk } from '../../app/perks';
import type { Profile } from '../../app/profile';
import type { Sound } from '../../audio/sound';

export interface MachineApi {
  profile: Profile;
  pic(id: string): string;
  sound: Sound;
  buy(k: Perk): void;
  back(): void;
}

/** The front half of a steel spiral, so things stand inside it. */
const COIL = `<svg viewBox="0 0 120 40" aria-hidden="true">${[0, 1, 2, 3, 4]
  .map((i) => `<path d="M${14 + i * 19} 6c-9 4-9 27 3 28s14-22 5-27" fill="none" stroke="#141a18" stroke-width="6" opacity=".55"/><path d="M${14 + i * 19} 6c-9 4-9 27 3 28s14-22 5-27" fill="none" stroke="#c3cac7" stroke-width="3.4"/>`)
  .join('')}</svg>`;

/** The vending machine by the lift. It does not take money. */
export function machineScreen(api: MachineApi): Screen {
  const { profile: p } = api;
  let at = PERKS.find((k) => perkBlock(p, k) === null) ?? PERKS[0];
  let busy = false;
  const lcd = h('b', { class: 'num' });
  const label = h('div', { class: 'about', 'aria-live': 'polite' });
  const slots = PERKS.map((k) =>
    h(
      'button',
      { type: 'button', class: 'slot', 'data-id': k.id, onclick: () => pick(k) },
      h('img', { src: api.pic(k.id), alt: '' }),
      h('span', { class: 'coil', html: COIL }),
      h('span', { class: 'tag' }, h('span', {}, k.slot), h('b', { class: 'num' })),
    ),
  );
  const glass = h('div', { class: 'glass2', role: 'group', 'aria-label': 'What is in the machine' }, slots);
  const tray = h('div', { class: 'tray', 'aria-hidden': 'true' });

  const pick = (k: Perk): void => {
    api.sound.play('click');
    at = k;
    draw();
  };
  const buy = async (): Promise<void> => {
    if (busy || perkBlock(p, at)) return;
    busy = true;
    const k = at;
    const slot = slots[PERKS.indexOf(k)];
    api.buy(k);
    api.sound.play('key');
    text(lcd, p.recognition);
    if (!calm()) {
      // It lets go, falls, and lands in the tray.
      const img = slot.querySelector('img')!;
      const a = img.getBoundingClientRect();
      const b = tray.getBoundingClientRect();
      const fall = h('img', { src: img.src, alt: '', class: 'falling', style: `left:${a.left}px;top:${a.top}px;width:${a.width}px` });
      el.append(fall);
      const [dx, dy] = [b.left + b.width / 2 - a.left - a.width / 2, b.bottom - a.bottom + 6];
      cls(slot, 'gap', true);
      await fall.animate(
        [
          { transform: 'none', easing: 'ease-in-out' },
          { transform: 'translateY(6px) scale(1.12) rotate(4deg)', offset: 0.28, easing: 'cubic-bezier(.5,0,.9,.6)' },
          { transform: `translate(${dx * 0.7}px, ${dy}px) rotate(24deg)`, offset: 0.72, easing: 'ease-out' },
          { transform: `translate(${dx * 0.9}px, ${dy - 22}px) rotate(12deg)`, offset: 0.86, easing: 'ease-in' },
          { transform: `translate(${dx}px, ${dy}px) rotate(8deg)` },
        ],
        { duration: 900, fill: 'forwards' },
      ).finished;
      api.sound.play('place');
      fall.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 700, fill: 'forwards' }).finished.then(() => fall.remove(), () => {});
      cls(slot, 'gap', false);
    } else api.sound.play('place');
    busy = false;
    draw();
  };
  const draw = (): void => {
    text(lcd, p.recognition);
    PERKS.forEach((k, i) => {
      const s = slots[i];
      const n = owned(p, k.id);
      const early = !!k.after && p.promoted < k.after;
      cls(s, 'on', k === at);
      cls(s, 'later', early);
      cls(s, 'out', n >= k.prices.length);
      s.setAttribute('aria-pressed', String(k === at));
      const price = early ? `floor ${k.after}` : n >= k.prices.length ? (k.once ? 'full' : 'yours') : String(k.prices[n]);
      text(s.querySelector('.tag b')!, price);
      s.setAttribute('aria-label', `${k.slot}, ${k.name}, ${price}`);
    });
    const n = owned(p, at.id);
    const why = perkBlock(p, at);
    const price = at.prices[Math.min(n, at.prices.length - 1)];
    const had = el.contains(document.activeElement) && (document.activeElement as HTMLElement).classList.contains('buyit');
    fill(
      label,
      h('h2', {}, at.name),
      h('p', {}, at.what),
      h('div', { class: 'have' }, h('span', { class: 'pips2', role: 'img', 'aria-label': `${n} of ${at.prices.length}` }, at.prices.map((_, i) => h('i', { class: i < n ? 'on' : '' }))), n ? h('span', {}, at.now(n)) : null),
      key(why && n >= at.prices.length ? why : ['Buy for ', h('span', { class: 'num' }, price)], () => void buy(), { tone: 'red', cls: 'buyit', disabled: !!why }),
      h('p', { class: 'why2' }, why && n < at.prices.length ? why : ''),
    );
    if (had) (label.querySelector('.buyit:not(:disabled)') as HTMLElement | null)?.focus();
  };

  const el = h(
    'main',
    { class: 'panel-screen' },
    h(
      'div',
      { class: 'vend' },
      glass,
      h('div', { class: 'vside' }, h('div', { class: 'lcd' }, h('span', {}, 'Recognition'), lcd), label, h('p', { class: 'small' }, 'Finish floors to earn Recognition. Perks work when you play alone.'), key('Lobby', api.back, { tone: 'dark', icon: 'back', cls: 'home' })),
      tray,
    ),
  );
  draw();
  return { el };
}
