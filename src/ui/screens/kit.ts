// Pieces every screen uses.
import './screens.css';
import { h, type Child } from '../dom';
import { ICON, type IconName } from '../icons';

export interface Screen {
  el: HTMLElement;
  dispose?(): void;
}

/** A keycap with words on it. */
export function key(label: Child, onclick: () => void, o: { tone?: 'red' | 'dark' | 'petrol'; icon?: IconName; cls?: string; disabled?: boolean; aria?: string } = {}): HTMLButtonElement {
  return h('button', { class: `key ${o.tone ?? ''} ${o.cls ?? ''}`, type: 'button', onclick, disabled: o.disabled ?? false, 'aria-label': o.aria }, h('span', { class: 'cap' }, o.icon ? h('span', { html: ICON[o.icon], style: 'display:contents' }) : null, label));
}

export function stars(n: number, of = 3): HTMLElement {
  return h('span', { class: 'stars', role: 'img', 'aria-label': `${n} of ${of} stars` }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? 'on' : '', html: ICON.star })));
}

/** Keep the keyboard inside a paper that lies on top, and give it back afterwards. */
export function trap(el: HTMLElement, close?: () => void): () => void {
  const before = document.activeElement as HTMLElement | null;
  const on = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && close) {
      e.stopPropagation();
      e.preventDefault();
      close();
    }
    if (e.key !== 'Tab') return;
    const all = [...el.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, select, a[href]')].filter((x) => x.offsetParent !== null);
    if (!all.length) return;
    const at = all.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (at <= 0 ? all.length - 1 : at - 1) : at === all.length - 1 ? 0 : at + 1;
    if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) {
      e.preventDefault();
      all[next].focus();
    }
  };
  addEventListener('keydown', on, true);
  return () => {
    removeEventListener('keydown', on, true);
    before?.focus?.({ preventScroll: true });
  };
}

/** An easy day or a normal one: one person at your desk, or a crowd. */
export function pace(easy: boolean, set: (easy: boolean) => void): HTMLElement {
  const el = h('div', { class: 'shifts pace', role: 'radiogroup', 'aria-label': 'How hard' });
  const draw = (): void => {
    el.replaceChildren(...([[true, 'Easy', 'person'], [false, 'Normal', 'crowd']] as const).map(([v, name, icon]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(v === easy), class: v === easy ? 'on' : '', onclick: () => {
      if (v === easy) return;
      easy = v;
      set(v);
      draw();
      el.querySelector<HTMLElement>('.on')?.focus({ preventScroll: true });
    } }, h('span', { html: ICON[icon], style: 'display:contents' }), name)));
  };
  draw();
  return el;
}
