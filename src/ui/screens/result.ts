import { cls, h, text } from '../dom';
import { ICON } from '../icons';
import { badge, helpers, meetCard, type MeetApi } from '../meet';
import type { SignName } from '../signs';
import { key, pace, stars, type Screen } from './kit';
import { TOWERS, modelKey, modelName } from '../../sim/data/towers';
import { COLLEAGUES } from '../../sim/data/colleagues';
import { score } from '../../app/report';
import type { Game } from '../../sim/game';
import type { Sound } from '../../audio/sound';

export interface ResultApi {
  g: Game;
  seconds: number;
  recognition: number;
  record: boolean;
  /** What you have just earned for your laptop. */
  stickers: HTMLElement | null;
  sound: Sound;
  cards: MeetApi;
  /** An easy day or a normal one. Null in a team. */
  easy: { on: boolean; set(on: boolean): void } | null;
  next: { label: string; go(): void } | null;
  again(): void;
  lift(): void;
  /** In a team the only way on is back to the others. */
  team?: { back(): void; leave(): void };
  /** Returns whether it arrived. */
  feedback(fun: number, words: string, name: string): Promise<boolean>;
  name: string;
}

const clock = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Your time card for the day, stamped. */
export function resultScreen(api: ResultApi): Screen {
  const { g } = api;
  const s = g.s;
  const won = s.phase === 'won';
  const people = Object.values(s.totals.kills).reduce((a, b) => a + b, 0);
  const best = [...s.towers].sort((a, b) => b.dmg - a.dmg)[0];
  const worst = Object.entries(s.totals.lost).filter(([, n]) => n >= 0.5).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const row = (sign: SignName, a: string, b: string | number): HTMLElement => h('div', { class: 'r' }, h('span', { class: 'lab' }, badge(sign, 'power', 24), a), h('b', { class: 'num' }, b));
  /** Tap somebody to see again what works. */
  const look = (k: string): void => {
    api.sound.play('paper');
    const shade = h('div', { class: 'meetings top' });
    const off = (): void => {
      api.sound.play('click');
      shade.remove();
    };
    shade.append(meetCard(api.cards, k, off));
    shade.addEventListener('click', (e) => e.target === shade && off());
    el.append(shade);
    shade.querySelector<HTMLElement>('.ok')?.focus({ preventScroll: true });
  };
  const st = stars(g.stars);
  const timers: number[] = [];
  const later = (ms: number, f: () => void): number => timers.push(window.setTimeout(f, ms));

  const stamp = h('div', { class: `stamp ${won ? 'ok' : 'no'} wait` }, h('span', { html: won ? ICON.happy : ICON.sad }), won ? 'Clocked out' : s.reason === 'gaveup' ? 'Left early' : 'Burned out');
  const head = won ? (s.focus >= s.focusMax ? 'Nobody got to your desk.' : 'You got your work done.') : s.reason === 'gaveup' ? 'Tomorrow is another day.' : 'You were interrupted once too often.';

  // How was it?
  let fun = -1;
  const thanks = h('p', { class: 'thanks hide' });
  const words = h('textarea', { rows: 2, maxlength: 1500, placeholder: 'What was good, what was annoying?', 'aria-label': 'What was good, what was annoying?' });
  const who = h('input', { type: 'text', maxlength: 40, placeholder: 'Your name, if you like', value: api.name, 'aria-label': 'Your name, if you like' });
  const more = h('div', { class: 'words hide' }, words, h('div', { class: 'send' }, who, key('Send', () => void send(), { tone: 'petrol', icon: 'check' })));
  const nums = Array.from({ length: 11 }, (_, i) =>
    h('button', { type: 'button', class: 'num', 'aria-label': `${i} out of 10`, 'aria-pressed': 'false', onclick: () => {
      fun = i;
      api.sound.play('click', { rate: 0.8 + i * 0.05 });
      nums.forEach((b, k) => {
        cls(b, 'on', k === i);
        b.setAttribute('aria-pressed', String(k === i));
      });
      cls(more, 'hide', false);
      more.scrollIntoView({ block: 'nearest' });
    } }, i),
  );
  const ask = h('section', { class: 'ask' }, h('h3', {}, 'How much fun was this?'), h('div', { class: 'scale' }, h('span', { html: ICON.sad }), h('div', { class: 'nums', role: 'group', 'aria-label': 'From 0 to 10' }, nums), h('span', { html: ICON.happy })), more, thanks);
  const send = async (): Promise<void> => {
    if (fun < 0) return;
    cls(more, 'hide', true);
    nums.forEach((b) => (b.disabled = true));
    const ok = await api.feedback(fun, words.value.trim(), who.value.trim());
    text(thanks, ok ? 'Sent. Thank you.' : 'It did not arrive. The server may be having a day of its own.');
    cls(thanks, 'hide', false);
  };

  const el = h(
    'main',
    { class: 'paper-screen' },
    h(
      'div',
      { class: 'card' },
      h('span', { class: 'clip', 'aria-hidden': 'true' }),
      h('header', {}, h('div', {}, h('h2', {}, s.twist ? `Today’s job, ${g.level.name}` : s.mode === 'bossrush' ? `Boss Rush, ${g.level.name}` : s.mode === 'endless' ? `Endless, ${g.level.name}` : g.level.name), h('p', {}, head)), s.mode === 'career' && won ? st : stamp),
      h(
        'div',
        { class: 'sums' },
        row('eye', 'Focus left', `${Math.max(0, Math.ceil(s.focus))} / ${s.focusMax}`),
        row('many', 'Waves', Number.isFinite(g.waves.total) ? `${s.wave} / ${g.waves.total}` : s.wave),
        row('yes', 'Sent away', people),
        row('speed', 'Time', clock(api.seconds)),
        row('coffee', 'Coffee spent', Math.round(s.totals.spent)),
        row('spark', 'Score', score(g)),
      ),
      h(
        'div',
        { class: 'who2' },
        best && best.dmg > 0 ? h('div', {}, h('img', { src: api.cards.towerPic(best.k, modelKey(best.lv, best.line)) ?? '', alt: '' }), h('p', {}, h('b', {}, modelName(TOWERS[best.k], best.lv, best.line)), ` sent ${best.kills} people away. Your best tower.`)) : null,
      ),
      api.stickers,
      worst.length ? h('section', { class: 'through' }, h('h3', {}, 'They got to your desk'), worst.map(([k, n]) => h('button', { type: 'button', class: 'got', 'aria-label': `${COLLEAGUES[k].name} cost you ${Math.round(n)} Focus. What helps?`, onclick: () => look(k) }, h('img', { src: api.cards.face(k), alt: '' }), h('span', { class: 'cost num' }, `-${Math.round(n)}`), helpers(api.cards, k, innerWidth < 480 ? 3 : 5) ?? h('span', {}, COLLEAGUES[k].help)))) : null,
      s.mode === 'career' ? (won ? h('div', { class: 'recog' }, h('p', {}, api.recognition > 0 ? [h('b', { class: 'num' }, `+${api.recognition}`), ' Recognition from upstairs.'] : 'Upstairs has seen this before.', api.record ? s.twist ? ' Your best of today.' : ' Your best day on this floor.' : ''), stamp) : null) : h('div', { class: 'recog' }, h('p', {}, api.recognition > 0 ? [h('b', { class: 'num' }, `+${api.recognition}`), ' Recognition from upstairs.'] : '', api.record ? ' Further than ever on this floor.' : ' You have been further than this.')),
      ask,
      !won && api.easy ? h('div', { class: 'soft' }, pace(api.easy.on, api.easy.set), h('span', {}, 'On an easy day everybody gives up sooner.')) : null,
      api.team ? h('footer', {}, key('Back to the team', api.team.back, { tone: 'red', cls: 'wide2', icon: 'people' }), key('Leave the team', api.team.leave, { icon: 'door' })) : h('footer', {}, api.next && won ? key(api.next.label, api.next.go, { tone: 'red', cls: 'wide2', icon: 'up' }) : key(won ? 'Play again' : 'Try again', api.again, { tone: 'red', cls: 'wide2', icon: 'retry' }), api.next && won ? key('Again', api.again, { icon: 'retry' }) : null, key('Lift', api.lift, { icon: 'lift' })),
    ),
  );
  // The stamp comes down, then the stars, one after the other.
  later(520, () => {
    cls(stamp, 'wait', false);
    api.sound.play('stamp');
  });
  st.querySelectorAll('i').forEach((i, k) => {
    if (!i.classList.contains('on')) return;
    i.classList.add('wait');
    later(900 + k * 260, () => {
      i.classList.remove('wait');
      i.classList.add('pop');
      api.sound.play('star', { rate: 1 + k * 0.12, vary: 0 });
    });
  });
  return { el, dispose: () => timers.forEach(clearTimeout) };
}
