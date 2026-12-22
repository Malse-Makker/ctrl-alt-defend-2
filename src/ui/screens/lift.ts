import { cls, fill, h } from '../dom';
import { key, stars, type Screen } from './kit';
import { LEVELS, LEVEL_COUNT } from '../../sim/data/levels';
import { COLLEAGUES } from '../../sim/data/colleagues';
import { TOWERS, TOWER_ORDER } from '../../sim/data/towers';
import { parseWave } from '../../sim/waves';
import type { Profile } from '../../app/profile';

export interface LiftApi {
  profile: Profile;
  /** Highest floor the lift goes to. */
  reach: number;
  at: number;
  face(k: string): string;
  towerPic(k: string): string | undefined;
  go(level: number): void;
  back(): void;
  click(): void;
}

/** The panel in the lift: one button a floor, and the sign of the floor you point at. */
export function liftScreen(api: LiftApi): Screen {
  let at = api.at;
  const sign = h('section', { class: 'sign', 'aria-live': 'polite' });
  const buttons = Array.from({ length: LEVEL_COUNT }, (_, i) => {
    const id = i + 1;
    const l = LEVELS[id];
    const open = id <= api.reach && l !== undefined;
    const n = api.profile.stars[id] ?? 0;
    return h(
      'button',
      { class: `flo ${n ? 'done' : ''} ${open ? '' : 'shut'}`, type: 'button', 'aria-label': l ? `Floor ${id}, ${l.name}${open ? '' : ', locked'}` : `Floor ${id}, not built yet`, onclick: () => pick(id), ondblclick: () => open && api.go(id) },
      h('b', { class: 'num' }, id),
      h('span', { class: 'dots' }, [1, 2, 3].map((k) => h('i', { class: k <= n ? 'on' : '' }))),
    );
  });

  const pick = (id: number): void => {
    api.click();
    at = id;
    draw();
  };
  const draw = (): void => {
    buttons.forEach((b, i) => {
      cls(b, 'at', i + 1 === at);
      b.setAttribute('aria-pressed', String(i + 1 === at));
    });
    const l = LEVELS[at];
    if (!l) {
      fill(sign, h('h2', {}, `Floor ${at}`), h('p', { class: 'rule' }, 'Still being painted. It opens in one of the next updates.'));
      return;
    }
    const open = at <= api.reach;
    const groups = l.waves.flatMap((w) => parseWave(w));
    const who = [...new Set(groups.map((g) => g.who))];
    const boss = who.find((w) => COLLEAGUES[w].boss);
    const fresh = TOWER_ORDER.filter((k) => TOWERS[k].unlockLevel === at);
    const pic = (src: string | undefined, name: string): HTMLElement => h('figure', {}, src ? h('img', { src, alt: '' }) : h('span', { class: 'ph' }), h('figcaption', {}, name));
    const best = api.profile.best[at];
    fill(
      sign,
      h('header', {}, h('span', { class: 'nr num' }, at), h('div', {}, h('h2', {}, l.name), h('p', {}, l.tag)), stars(api.profile.stars[at] ?? 0)),
      h('p', { class: 'rule' }, l.rule),
      h(
        'div',
        { class: 'cols' },
        h('div', {}, h('h3', {}, 'On this floor'), h('div', { class: 'pics' }, who.filter((w) => w !== boss).map((w) => pic(api.face(w), COLLEAGUES[w].name.replace('The ', ''))), boss ? pic(api.face(boss), COLLEAGUES[boss].name) : null)),
        fresh.length ? h('div', {}, h('h3', {}, 'New on your keyboard'), h('div', { class: 'pics' }, fresh.map((k) => pic(api.towerPic(k), TOWERS[k].name)))) : null,
      ),
      h('footer', {}, h('span', { class: 'best' }, best !== undefined ? `Best day: ${best} Focus left` : `${l.waves.length} waves`), open ? key('Clock in', () => api.go(at), { tone: 'red', cls: 'go2' }) : h('span', { class: 'locked' }, `Finish floor ${at - 1} first`)),
    );
  };

  const el = h('main', { class: 'panel-screen' }, h('div', { class: 'panel' }, h('div', { class: 'plate2' }, h('span', { class: 'screw' }), h('span', { class: 'screw' }), h('div', { class: 'floors', role: 'group', 'aria-label': 'Floors' }, buttons), key('Lobby', api.back, { tone: 'dark', icon: 'back', cls: 'home' })), sign));
  draw();
  return { el };
}
