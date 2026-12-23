// What you come back for: stickers on your laptop, the job of the day, and a pass for everybody who plays here.
import './extras.css';
import { h } from '../dom';
import { ICON, type IconName } from '../icons';
import { sign, type SignName, type Tone } from '../signs';
import { key, stars, trap, type Screen } from './kit';
import { STICKERS, type Sticker } from '../../app/stickers';
import type { Badge, Profile } from '../../app/profile';
import { JOB_PAY, type Job } from '../../app/today';
import { LEVELS } from '../../sim/data/levels';
import { COLLEAGUES, COLLEAGUE_ORDER } from '../../sim/data/colleagues';
import { TWISTS, type TwistId } from '../../sim/twists';

// ------------------------------------------------------------------ stickers

export type StickerPic = (s: Sticker) => string;

export function stickerArt(s: Sticker, pic: StickerPic, cls = '', turn = 0): HTMLElement {
  const p = s.pic;
  return h(
    'div',
    { class: `stk ${s.tone} ${cls}`, style: `--r:${turn}deg`, 'aria-hidden': 'true' },
    'floor' in p ? h('div', { class: 'fl' }, h('span', { html: ICON.up, style: 'display:contents' }), p.floor) : h('img', { src: pic(s), alt: '' }),
    'floor' in p || !p.no ? null : h('span', { class: 'nope', html: sign('no', 'bad', 34) }),
  );
}

/** The lid of your laptop. What you do not have yet is a dotted circle with how far you are. */
export function stickerScreen(api: { profile: Profile; pic: StickerPic; back(): void }): Screen {
  const { profile: p } = api;
  const got = STICKERS.filter((s) => p.stickers.includes(s.id));
  const el = h(
    'main',
    { class: 'panel-screen' },
    h(
      'div',
      { class: 'lid' },
      h('header', {}, h('div', {}, h('h2', {}, 'Your stickers'), h('p', {}, h('b', { class: 'num' }, `${got.length} / ${STICKERS.length}`))), key('Back', api.back, { icon: 'back' })),
      h(
        'ul',
        {},
        STICKERS.map((s, i) => {
          const have = p.stickers.includes(s.id);
          const n = Math.min(s.need, s.have(p));
          return h(
            'li',
            {},
            stickerArt(s, api.pic, have ? (p.stickers.indexOf(s.id) >= p.looked ? 'new' : '') : 'off', ((i * 37) % 17) - 8),
            h('b', {}, s.name),
            h('span', { class: 'how' }, s.line),
            have ? h('span', { class: 'sr' }, 'You have this one.') : h('div', { class: 'goal' }, h('i', { style: `--p:${Math.round((n / s.need) * 100)}%` }), `${n} / ${s.need}`),
          );
        }),
      ),
    ),
  );
  return { el };
}

/** On the time card: what you have just earned. */
export const freshStickers = (list: readonly Sticker[], pic: StickerPic): HTMLElement | null =>
  list.length > 2
    ? h('section', { class: 'fresh many', role: 'status' }, h('div', {}, list.map((s, i) => stickerArt(s, pic, 'new', i % 2 ? 5 : -6))), h('b', {}, `${list.length} new stickers!`))
    : list.length
    ? h('section', { class: 'fresh', role: 'status', 'aria-label': 'New stickers' }, list.map((s, i) => h('div', {}, stickerArt(s, pic, 'new', i % 2 ? 5 : -6), h('div', {}, h('b', {}, s.name), h('span', {}, 'A new sticker!')))))
    : null;

// ------------------------------------------------------------------ the job of the day

const TWIST_SIGN: Record<TwistId, [SignName, Exclude<Tone, 'plain'>] | null> = {
  late: ['fast', 'warn'], openday: ['many', 'warn'], heavy: ['shield', 'warn'], paperless: ['plug', 'power'], powercut: ['hammer', 'power'], bonus: ['coffee', 'power'], cat: null, sale: ['up', 'power'],
};
export const twistSign = (t: TwistId): [SignName, 'warn' | 'power'] | undefined => (TWIST_SIGN[t] as [SignName, 'warn' | 'power'] | null) ?? undefined;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function todayScreen(api: { job: Job; had: Profile['today']; cat: string; go(): void; back(): void }): Screen {
  const { job } = api;
  const t = TWISTS[job.twist];
  const l = LEVELS[job.floor];
  const had = api.had?.day === job.day ? api.had : null;
  const s = twistSign(job.twist);
  const el = h(
    'main',
    { class: 'panel-screen' },
    h(
      'div',
      { class: 'daysheet' },
      h('div', { class: 'rings', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(() => h('i'))),
      h(
        'div',
        { class: 'in' },
        h('div', { class: 'date' }, h('b', {}, job.day % 100), h('div', {}, h('h2', {}, 'Today’s job'), h('p', {}, `${MONTHS[Math.floor(job.day / 100) % 100 - 1]}. A new one every day.`))),
        h(
          'div',
          { class: 'what' },
          h('div', {}, h('div', { class: 'pic' }, h('span', { class: 'num' }, job.floor)), h('div', {}, h('b', {}, l.name), h('span', { class: 't' }, `Floor ${job.floor}.`))),
          h('div', {}, h('div', { class: 'pic', html: s ? sign(s[0], s[1], 60) : '' }, s ? null : h('img', { src: api.cat, alt: '' })), h('div', {}, h('b', {}, t.name), h('span', { class: 't' }, t.line))),
        ),
        had ? h('div', { class: 'had' }, had.won ? stars(had.stars) : h('span', { html: ICON.sad, style: 'display:contents' }), h('span', {}, `Your best today: ${had.score} points`)) : h('div', { class: 'had' }, h('span', { html: ICON.gift, style: 'display:contents' }), h('span', {}, `Finish it for ${JOB_PAY} Recognition.`)),
        h('footer', {}, key(had?.won ? 'Again' : 'Clock in', api.go, { tone: 'red', cls: 'wide2', icon: had?.won ? 'retry' : 'play' }), key('Back', api.back, { icon: 'back' })),
      ),
    ),
  );
  requestAnimationFrame(() => el.querySelector<HTMLElement>('.wide2')?.focus({ preventScroll: true }));
  return { el };
}

// ------------------------------------------------------------------ passes

/** Faces for on a pass: everybody who is not a boss, and a few who are. */
const FACES = COLLEAGUE_ORDER.filter((k) => !COLLEAGUES[k].boss && k !== 'ficus').concat(['cleaner', 'attendant', 'postmaster']);

export interface PassApi {
  list: Badge[];
  most: number;
  face(k: string): string;
  /** Somebody else sits down. */
  sit(slot: number): void;
  make(name: string, face: string): void;
  /** Another name or picture on your own pass. */
  change(name: string, face: string): void;
  click(): void;
  close(): void;
}

export const faceOf = (face: string): string => (COLLEAGUES[face] ? face : 'intern');

export function passScreen(api: PassApi): Screen {
  const box = h('div', { class: 'memo2 wide' });
  const el = h('div', { class: 'shade', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Who is playing?' }, box);

  const choose = (): void => {
    box.replaceChildren(
      h('h2', {}, 'Who is playing?'),
      h(
        'div',
        { class: 'passes' },
        api.list.map((b) =>
          h('button', { type: 'button', class: `pass ${b.you ? 'you' : ''}`, 'aria-label': `${b.name || 'No name yet'}, ${b.stars} stars${b.you ? ', that is you' : ''}`, onclick: () => { api.click(); if (b.you) maker(b); else api.sit(b.slot); } }, h('img', { src: api.face(faceOf(b.face)), alt: '' }), h('b', {}, b.name || 'You'), h('span', { class: 'got2' }, h('span', { html: ICON.star, style: 'display:contents' }), b.stars), b.you ? h('span', { class: 'pen', html: ICON.pen }) : null),
        ),
        api.list.length < api.most ? h('button', { type: 'button', class: 'pass plus', 'aria-label': 'A new pass', onclick: () => { api.click(); maker(null); } }, h('span', { html: ICON.plus, style: 'display:contents' }), h('b', {}, 'New')) : null,
      ),
      h('div', { class: 'list' }, key('Close', api.close, { tone: 'red', icon: 'check' })),
    );
    box.querySelector<HTMLElement>('.you')?.focus({ preventScroll: true });
  };

  const maker = (old: Badge | null): void => {
    let face = old ? faceOf(old.face) : FACES.find((k) => !api.list.some((b) => faceOf(b.face) === k)) ?? FACES[0];
    const name = h('input', { type: 'text', maxlength: 16, value: old?.name ?? '', placeholder: 'Your name', 'aria-label': 'Your name', autocomplete: 'off' });
    const pics = FACES.map((k) =>
      h('button', { type: 'button', class: k === face ? 'on' : '', 'aria-label': COLLEAGUES[k].name, 'aria-pressed': String(k === face), onclick: () => {
        api.click();
        face = k;
        pics.forEach((b, i) => {
          b.classList.toggle('on', FACES[i] === k);
          b.setAttribute('aria-pressed', String(FACES[i] === k));
        });
      } }, h('img', { src: api.face(k), alt: '' })),
    );
    const ok = (): void => {
      const n = name.value.trim();
      if (old) api.change(n, face);
      else api.make(n, face);
    };
    name.addEventListener('keydown', (e) => e.key === 'Enter' && ok());
    box.replaceChildren(h('h2', {}, old ? 'Your pass' : 'A new pass'), h('div', { class: 'faces2', role: 'group', 'aria-label': 'Choose a picture' }, pics), name, h('div', { class: 'list row2' }, key('OK', ok, { tone: 'red', icon: 'check' }), key('Back', () => { api.click(); choose(); }, { icon: 'back' })));
  };

  choose();
  const free = trap(el, api.close);
  return { el, dispose: free };
}

/** Top right on the title screen: whose stars these are, and the whole screen for the game. */
export function corner(api: { name: string; face: string; pass(): void; fill: (() => void) | null }): HTMLElement {
  const square = (icon: IconName, label: string, go: () => void): HTMLElement => h('button', { class: 'key square dark', type: 'button', 'aria-label': label, title: label, onclick: go }, h('span', { class: 'cap', html: ICON[icon] }));
  return h('div', { class: 'corner' }, api.fill ? square('full', 'Whole screen', api.fill) : null, h('button', { class: 'me', type: 'button', 'aria-label': `Who is playing? Now: ${api.name || 'no name yet'}`, onclick: api.pass }, h('img', { src: api.face, alt: '' }), h('span', {}, api.name || 'You')));
}
