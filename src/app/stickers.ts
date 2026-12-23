// Stickers for on your laptop: things to try, told with a picture and a number.
import { COLLEAGUES, COLLEAGUE_ORDER } from '../sim/data/colleagues';
import { LEVEL_COUNT } from '../sim/data/levels';
import { TOP } from '../sim/data/towers';
import type { Game } from '../sim/game';
import type { Profile } from './profile';

export interface Sticker {
  id: string;
  name: string;
  line: string;
  /** What is on it: a model, or the number of a floor. */
  pic: { kind: string; tall?: number; mid?: number; no?: boolean } | { floor: number };
  tone: 'petrol' | 'mustard' | 'tomato' | 'pink' | 'sky' | 'pine';
  need: number;
  have(p: Profile): number;
}

/** Recognition for every sticker. */
export const STICKER_PAY = 3;

const BOSSES = COLLEAGUE_ORDER.filter((k) => COLLEAGUES[k].boss).length;
const tally = (k: string) => (p: Profile): number => p.tally[k] ?? 0;
const done = (start: string) => (p: Profile): number => p.done.filter((x) => x.startsWith(start)).length;
const floor = (n: number) => (p: Profile): number => ((p.stars[n] ?? 0) > 0 ? 1 : 0);
const face = { tall: 0.8, mid: 0.96 };

export const STICKERS: readonly Sticker[] = [
  { id: 'first', name: 'First day', line: 'Finish floor 1.', pic: { kind: 'towers/coffee/1' }, tone: 'mustard', need: 1, have: floor(1) },
  { id: 'people100', name: '100 people', line: 'Send 100 people away.', pic: { kind: 'people/intern/100', ...face }, tone: 'petrol', need: 100, have: tally('people') },
  { id: 'cup', name: 'Cup collector', line: 'Pick up 25 cups.', pic: { kind: 'items/cup_left', tall: 0.42, mid: 0.1 }, tone: 'sky', need: 25, have: tally('cups') },
  { id: 'star3', name: 'Three stars', line: 'Get 3 stars on a floor.', pic: { kind: 'items/star', tall: 0.5, mid: 0 }, tone: 'tomato', need: 1, have: (p) => (Object.values(p.stars).some((n) => n >= 3) ? 1 : 0) },
  { id: 'best', name: 'Best model', line: 'Build a model 5 tower.', pic: { kind: 'towers/stapler/a5', tall: 1.4, mid: 0.42 }, tone: 'pine', need: 1, have: done('best:') },
  { id: 'boss', name: 'First boss', line: 'Send a boss home.', pic: { kind: 'people/linemanager/100', tall: 0.95, mid: 0.98 }, tone: 'pink', need: 1, have: done('boss:') },
  { id: 'cat', name: 'Cat friend', line: 'The cat helps you 10 times.', pic: { kind: 'items/cat', tall: 0.62, mid: 0.24 }, tone: 'petrol', need: 10, have: tally('cat') },
  { id: 'pet', name: 'Good cat', line: 'Stroke the cat 20 times.', pic: { kind: 'items/cat_nap', tall: 0.5, mid: 0.08 }, tone: 'pink', need: 20, have: tally('pets') },
  { id: 'up5', name: 'Floor 5', line: 'Finish floor 5.', pic: { floor: 5 }, tone: 'mustard', need: 1, have: floor(5) },
  { id: 'whole', name: 'Nobody got through', line: 'Finish a floor with all your Focus.', pic: { kind: 'movers/yourdesk', tall: 1.75, mid: 0.52 }, tone: 'pine', need: 1, have: done('feat:whole') },
  { id: 'cad', name: 'Restart', line: 'Press Ctrl Alt Del 10 times.', pic: { kind: 'items/perk_reboot', tall: 0.74, mid: 0.27 }, tone: 'tomato', need: 10, have: tally('cad') },
  { id: 'job', name: 'Today’s job', line: 'Finish the job of the day.', pic: { kind: 'towers/calendar/1' }, tone: 'sky', need: 1, have: tally('jobs') },
  { id: 'people1000', name: '1000 people', line: 'Send 1000 people away.', pic: { kind: 'people/longcoat/100', tall: 0.95, mid: 1.15 }, tone: 'mustard', need: 1000, have: tally('people') },
  { id: 'team', name: 'Together', line: 'Finish a day with your team.', pic: { kind: 'people/courier/100', ...face }, tone: 'petrol', need: 1, have: tally('team') },
  { id: 'few', name: 'Tidy floor', line: 'Finish a floor with 8 towers or fewer.', pic: { kind: 'towers/stamp/1' }, tone: 'tomato', need: 1, have: done('feat:few') },
  { id: 'nomachine', name: 'No Coffee Machine', line: 'Finish a floor without a Coffee Machine.', pic: { kind: 'towers/coffee/1', no: true }, tone: 'sky', need: 1, have: done('feat:nomachine') },
  { id: 'up10', name: 'Floor 10', line: 'Finish floor 10.', pic: { floor: 10 }, tone: 'pine', need: 1, have: floor(10) },
  { id: 'met', name: 'I know everybody', line: `Meet all ${COLLEAGUE_ORDER.length} colleagues.`, pic: { kind: 'people/newhire/100', ...face }, tone: 'pink', need: COLLEAGUE_ORDER.length, have: (p) => p.met.filter((k) => COLLEAGUES[k]).length },
  { id: 'best10', name: 'Ten best models', line: 'Build 10 different model 5 towers.', pic: { kind: 'towers/computer/b5', tall: 1.5, mid: 0.5 }, tone: 'mustard', need: 10, have: done('best:') },
  { id: 'job7', name: 'A whole week', line: 'Finish the job of the day 7 times.', pic: { kind: 'towers/calendar/a5', tall: 1.5, mid: 0.5 }, tone: 'petrol', need: 7, have: tally('jobs') },
  { id: 'endless', name: 'A long day', line: 'Get through 30 waves in Endless.', pic: { kind: 'towers/lamp/1', tall: 1.35, mid: 0.5 }, tone: 'tomato', need: 30, have: (p) => Math.max(0, ...Object.entries(p.records).filter(([k]) => k.startsWith('endless:')).map(([, n]) => n)) },
  { id: 'bosses', name: 'Every boss', line: `Send all ${BOSSES} bosses home.`, pic: { kind: 'people/finalreview/100', tall: 0.98, mid: 0.98 }, tone: 'pine', need: BOSSES, have: done('boss:') },
  { id: 'up15', name: 'The Top Floor', line: 'Finish floor 15.', pic: { floor: 15 }, tone: 'sky', need: 1, have: floor(15) },
  { id: 'stars', name: 'All the stars', line: 'Get 3 stars on every floor.', pic: { kind: 'items/perk_refs', tall: 0.74, mid: 0.27 }, tone: 'mustard', need: LEVEL_COUNT * 3, have: (p) => Object.values(p.stars).reduce((a, b) => a + b, 0) },
];

const add = (list: string[], key: string): void => {
  if (!list.includes(key)) list.push(key);
};

/** Write down what happened on a day that is over. */
export function remember(p: Profile, g: Game, team: boolean): void {
  const { s } = g;
  const t = s.totals;
  const won = s.phase === 'won';
  const count = (k: string, n: number): void => {
    if (n > 0) p.tally[k] = (p.tally[k] ?? 0) + n;
  };
  count('people', Object.values(t.kills).reduce((a, b) => a + b, 0));
  count('cat', t.cat);
  count('cups', t.cups);
  count('cad', t.cad);
  if (team && won) count('team', 1);
  for (const w of s.towers) if (w.lv >= TOP) add(p.done, `best:${w.k}${w.line}`);
  for (const k of Object.keys(t.kills)) if (COLLEAGUES[k]?.boss) add(p.done, `boss:${k}`);
  if (won && s.mode === 'career') {
    const built = Object.values(t.built).reduce((a, b) => a + b, 0);
    if (s.focus >= s.focusMax) add(p.done, 'feat:whole');
    if (built <= 8) add(p.done, 'feat:few');
    if (!t.built.coffee) add(p.done, 'feat:nomachine');
  }
}

/** The stickers you have just earned. Everyone upstairs is a little impressed. */
export function award(p: Profile): Sticker[] {
  const won = STICKERS.filter((s) => !p.stickers.includes(s.id) && s.have(p) >= s.need);
  for (const s of won) {
    p.stickers.push(s.id);
    p.recognition += STICKER_PAY;
  }
  return won;
}
