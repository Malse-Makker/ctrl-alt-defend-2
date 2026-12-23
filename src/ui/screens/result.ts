import { cls, h, text } from '../dom';
import { key, stars, type Screen } from './kit';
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
  sound: Sound;
  face(k: string): string;
  towerPic(k: string, model?: string): string | undefined;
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
  const worst = Object.entries(s.totals.lost).sort((a, b) => b[1] - a[1])[0];
  const row = (a: string, b: string | number): HTMLElement => h('div', { class: 'r' }, h('span', {}, a), h('b', { class: 'num' }, b));
  const st = stars(g.stars);
  const timers: number[] = [];
  const later = (ms: number, f: () => void): number => timers.push(window.setTimeout(f, ms));

  const stamp = h('div', { class: `stamp ${won ? 'ok' : 'no'} wait` }, won ? 'Clocked out' : s.reason === 'gaveup' ? 'Left early' : 'Burned out');
  const head = won ? (s.focus >= s.focusMax ? 'Nobody got to your desk.' : 'You got your work done.') : s.reason === 'gaveup' ? 'Tomorrow is another day.' : 'You were interrupted once too often.';

  // How was it?
  let fun = -1;
  const thanks = h('p', { class: 'thanks hide' });
  const words = h('textarea', { rows: 2, maxlength: 1500, placeholder: 'What was good, what was annoying?', 'aria-label': 'What was good, what was annoying?' });
  const who = h('input', { type: 'text', maxlength: 40, placeholder: 'Your name, if you like', value: api.name, 'aria-label': 'Your name, if you like' });
  const more = h('div', { class: 'words hide' }, words, h('div', { class: 'send' }, who, key('Send', () => void send(), { tone: 'petrol' })));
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
  const ask = h('section', { class: 'ask' }, h('h3', {}, 'How much fun was this?'), h('div', { class: 'nums', role: 'group', 'aria-label': 'From 0 to 10' }, nums), more, thanks);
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
      h('header', {}, h('div', {}, h('h2', {}, s.mode === 'bossrush' ? `Boss Rush, ${g.level.name}` : s.mode === 'endless' ? `Endless, ${g.level.name}` : g.level.name), h('p', {}, head)), s.mode === 'career' && won ? st : stamp),
      h(
        'div',
        { class: 'sums' },
        row('Focus left', `${Math.max(0, Math.ceil(s.focus))} of ${s.focusMax}`),
        row('Waves', Number.isFinite(g.waves.total) ? `${s.wave} of ${g.waves.total}` : s.wave),
        row('Colleagues helped', people),
        row('Time', clock(api.seconds)),
        row('Coffee spent', Math.round(s.totals.spent)),
        row('Score', score(g)),
      ),
      h(
        'div',
        { class: 'who2' },
        best && best.dmg > 0 ? h('div', {}, h('img', { src: api.towerPic(best.k, modelKey(best.lv, best.line)) ?? '', alt: '' }), h('p', {}, h('b', {}, modelName(TOWERS[best.k], best.lv, best.line)), ` dealt with ${best.kills}, more than any other tower.`)) : null,
        worst ? h('div', {}, h('img', { src: api.face(worst[0]), alt: '' }), h('p', {}, h('b', {}, COLLEAGUES[worst[0]].name), `cost you the most: ${Math.round(worst[1])} Focus.`)) : null,
      ),
      s.mode === 'career' ? (won ? h('div', { class: 'recog' }, h('p', {}, api.recognition > 0 ? [h('b', { class: 'num' }, `+${api.recognition}`), ' Recognition from upstairs.'] : 'Upstairs has seen this before.', api.record ? ' Your best day on this floor.' : ''), stamp) : null) : h('div', { class: 'recog' }, h('p', {}, api.recognition > 0 ? [h('b', { class: 'num' }, `+${api.recognition}`), ' Recognition from upstairs.'] : '', api.record ? ' Further than ever on this floor.' : ' You have been further than this.')),
      ask,
      api.team ? h('footer', {}, key('Back to the team', api.team.back, { tone: 'red', cls: 'wide2' }), key('Leave the team', api.team.leave)) : h('footer', {}, api.next && won ? key(api.next.label, api.next.go, { tone: 'red', cls: 'wide2' }) : key(won ? 'Play again' : 'Try again', api.again, { tone: 'red', cls: 'wide2' }), api.next && won ? key('Again', api.again) : null, key('Lift', api.lift)),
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
