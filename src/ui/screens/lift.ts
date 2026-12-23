import { cls, fill, h } from '../dom';
import { key, pace, stars, type Screen } from './kit';
import { LEVELS, LEVEL_COUNT } from '../../sim/data/levels';
import { COLLEAGUES } from '../../sim/data/colleagues';
import { TOWERS, TOWER_ORDER } from '../../sim/data/towers';
import { parseWave } from '../../sim/waves';
import type { Profile } from '../../app/profile';
import type { Mode } from '../../sim/state';
import { RUSH_ORDER } from '../../sim/modes';

export interface LiftApi {
  profile: Profile;
  /** Highest floor the lift goes to. */
  reach: number;
  at: number;
  face(k: string): string;
  towerPic(k: string): string | undefined;
  go(level: number, mode: Mode): void;
  back(): void;
  click(): void;
  easy(on: boolean): void;
}

/** The panel in the lift: one button a floor, and the sign of the floor you point at. */
export function liftScreen(api: LiftApi): Screen {
  let at = api.at;
  let mode: Mode = 'career';
  const { promoted, records } = api.profile;
  const MODES: { mode: Mode; name: string; from: number }[] = [{ mode: 'career', name: 'Normal day', from: 0 }, { mode: 'endless', name: 'Endless', from: 5 }, { mode: 'bossrush', name: 'Boss Rush', from: 10 }];
  const sign = h('section', { class: 'sign', 'aria-live': 'polite' });
  const buttons = Array.from({ length: LEVEL_COUNT }, (_, i) => {
    const id = i + 1;
    const l = LEVELS[id];
    const open = id <= api.reach && l !== undefined;
    const n = api.profile.stars[id] ?? 0;
    return h(
      'button',
      { class: `flo ${n ? 'done' : ''} ${open ? '' : 'shut'}`, type: 'button', 'aria-label': l ? `Floor ${id}, ${l.name}${open ? '' : ', locked'}` : `Floor ${id}, not built yet`, onclick: () => pick(id), ondblclick: () => open && api.go(id, 'career') },
      h('b', { class: 'num' }, id),
      h('span', { class: 'dots' }, [1, 2, 3].map((k) => h('i', { class: k <= n ? 'on' : '' }))),
    );
  });

  const pick = (id: number): void => {
    api.click();
    at = id;
    // The extra shifts are for floors you know.
    if (!api.profile.stars[id]) mode = 'career';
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
    const known = (api.profile.stars[at] ?? 0) > 0;
    const shifts = promoted >= 5 && known ? h('div', { class: 'shifts', role: 'radiogroup', 'aria-label': 'Kind of day' }, MODES.filter((m) => promoted >= m.from).map((m) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(m.mode === mode), class: m.mode === mode ? 'on' : '', onclick: () => {
      api.click();
      mode = m.mode;
      draw();
      (sign.querySelector('.shifts .on') as HTMLElement | null)?.focus();
    } }, m.name))) : null;
    const go = open ? key('Clock in', () => api.go(at, mode), { tone: 'red', cls: 'go2', icon: 'play' }) : h('span', { class: 'locked' }, `Finish floor ${at - 1} first`);
    if (mode !== 'career') {
      const got = records[`${mode}:${at}`] ?? 0;
      fill(
        sign,
        h('header', {}, h('span', { class: 'nr num' }, at), h('div', {}, h('h2', {}, l.name), h('p', {}, mode === 'endless' ? 'Nobody told them it is five o’clock.' : 'They all want to see you today.')), stars(api.profile.stars[at] ?? 0)),
        shifts,
        h('p', { class: 'rule' }, mode === 'endless' ? 'There is no last wave, and every tower is on your keyboard. Every tenth wave brings a boss. See how far you get.' : `All ${RUSH_ORDER.length} bosses, one after the other, each a bit heavier than the last. You start with a full pot of Coffee and every tower.`),
        mode === 'bossrush' ? h('div', { class: 'bossline' }, RUSH_ORDER.map((w, i) => h('figure', { class: i < got ? 'did' : '' }, h('img', { src: api.face(w), alt: COLLEAGUES[w].name })))) : null,
        h('footer', {}, h('span', { class: 'best' }, got ? (mode === 'endless' ? `Your record: ${got} waves` : `Your record: ${got} of ${RUSH_ORDER.length} bosses`) : 'No record yet'), go),
      );
      return;
    }
    fill(
      sign,
      h('header', {}, h('span', { class: 'nr num' }, at), h('div', {}, h('h2', {}, l.name), h('p', {}, l.tag)), stars(api.profile.stars[at] ?? 0)),
      shifts,
      h('p', { class: 'rule' }, l.rule),
      h(
        'div',
        { class: 'cols' },
        h('div', {}, h('h3', {}, 'On this floor'), h('div', { class: 'pics' }, who.filter((w) => w !== boss).map((w) => pic(api.face(w), COLLEAGUES[w].name.replace('The ', ''))), boss ? pic(api.face(boss), COLLEAGUES[boss].name) : null)),
        fresh.length ? h('div', {}, h('h3', {}, 'New on your keyboard'), h('div', { class: 'pics' }, fresh.map((k) => pic(api.towerPic(k), TOWERS[k].name)))) : null,
      ),
      h('footer', {}, h('span', { class: 'best' }, best !== undefined ? best >= 100 ? 'Best day: nobody got through' : `Best day: ${best}% Focus left` : `${l.waves.length} waves`), open ? pace(api.profile.settings.easy, api.easy) : null, go),
    );
  };

  const el = h('main', { class: 'panel-screen' }, h('div', { class: 'panel' }, h('div', { class: 'plate2' }, h('span', { class: 'screw' }), h('span', { class: 'screw' }), h('div', { class: 'floors', role: 'group', 'aria-label': 'Floors' }, buttons), key('Lobby', api.back, { tone: 'dark', icon: 'back', cls: 'home' })), sign));
  draw();
  return { el };
}
