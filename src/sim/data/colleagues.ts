// Colleagues are people, each with one habit you can see from what they wear or carry
// (docs/ONTWERP.md). What helps follows from the habit. Speeds are tiles a second. Dealing with
// someone pays Coffee per HP: 0.12 as a rule, 0.09 for people who come in crowds, 0.15 for anyone who
// needs the right tool. Bosses pay a flat amount.
import type { DamageClass } from './towers';

export interface BossDef {
  /** Who gets called in, how often and how many, and how many at once at 66% and 33%. */
  calls?: { who: string; every: number; n: number; burst: number; from?: 1 | 2 | 3 };
  /** How much faster the last phase goes. */
  hurry: number;
  /** No Coffee comes in while this one is on the floor. */
  blocksCoffee?: boolean;
  /** The shield is full again at every phase. */
  reshield?: boolean;
  /** Takes everything off the floor this close, and airs a microwave for this many seconds. */
  sweep?: { r: number; mop: number };
  /** Towers this close reload slower. */
  nag?: { r: number; mult: number };
  /** Every so often all towers this close stop. */
  cry?: { every: number; time: number; r: number };
  /** Towers this close reach less far, and clouds stay behind. */
  smoke?: { r: number; reach: number; every: number; cloudR: number; cloudTime: number };
  /** Everyone else takes this share of the damage and walks faster; afterwards they fall apart. */
  cover?: { taken: number; taken3: number; haste: number; hpLeft: number; stun: number };
  /** Every so often the kind of tower you spent most on stops. */
  audit?: { every: number; every3: number; time: number };
  /** Everybody walks a bit faster for every second this one is here. */
  rush?: { perSec: number; max: number };
  /** Every so often two of your towers trade places. */
  swap?: { every: number; every3: number };
  /** Every so often everybody this close is taken this many tiles further. Whoever stands still stays behind. */
  bell?: { every: number; every3: number; r: number; tiles: number };
  /** Every so often a parcel lands on the tower you spent most on. It works again when somebody opens it, or after a while. */
  post?: { every: number; every3: number; time: number };
  /** Every so often the strongest person this close walks on twice. */
  copy?: { every: number; every3: number; r: number };
  /** Earlier bosses come back at phase 2 and 3, with this share of their HP. */
  reviewers?: { two: string; three: string; hp: number };
}

export interface ColleagueDef {
  id: string;
  name: string;
  quote: string;
  /** What this person does. Short words: a child who is learning English reads this. */
  what: string;
  /** What helps, in the same words. */
  help: string;
  /** Towers that answer them, shown on the card. */
  counters: readonly string[];
  hp: number;
  speed: number;
  /** Focus you lose if this person reaches your desk. */
  focus: number;
  /** Coffee per HP, or a flat amount. */
  pay?: number;
  payFlat?: number;
  shield?: number;
  /** The shield is a box in both hands: light things bounce off, and there is no hand free for a mail, a call or a cup. */
  box?: boolean;
  /** Behind a plant: whatever aims does not see them. */
  hidden?: boolean;
  /** The share of the damage that gets through, per kind of tower. */
  takes?: Partial<Record<DamageClass, number>>;
  /** On wheels: wind and pushes work twice as hard. */
  wheels?: boolean;
  /** Turns every DIGITAL tower this close off and on again, for as long as it takes. */
  reboots?: number;
  /** Share of a stun that lands. */
  stunShare?: number;
  /** Towers this close aim here first. */
  taunt?: number;
  /** Gives everyone this close some HP back every few seconds. */
  heal?: { r: number; every: number; hp: number };
  /** Everyone this close walks this much faster. */
  haste?: { r: number; mult: number };
  /** Walks this much faster from the first hit on. */
  wakes?: number;
  split?: { into: string; n: number };
  boss?: BossDef;
}

export const PAY = 0.12;
export const PAY_CROWD = 0.09;
export const PAY_SPECIAL = 0.15;

const list: ColleagueDef[] = [
  {
    id: 'intern',
    name: 'The Intern',
    quote: 'Is this the right floor?',
    what: 'They come in big groups.',
    help: 'Hit a lot of people at once.',
    counters: ['stapler', 'computer'],
    hp: 4,
    speed: 2.625,
    focus: 1,
  },
  {
    id: 'newhire',
    name: 'The New Hire',
    quote: 'Sorry, where do I find...?',
    what: 'Strong. One small tower is not enough.',
    help: 'Make your tower better.',
    counters: ['stapler', 'stamp', 'headphones'],
    hp: 12,
    speed: 2,
    focus: 2,
  },
  {
    id: 'courier',
    name: 'The Courier',
    quote: 'Can somebody sign for this?',
    what: 'Very fast, on roller skates.',
    help: 'Blow them back, or hit them all at once.',
    counters: ['fan', 'wetfloor', 'headphones', 'notes'],
    hp: 3,
    speed: 4.75,
    focus: 1,
    pay: PAY_CROWD,
    wheels: true,
  },
  {
    id: 'longcoat',
    name: 'The Long Coat',
    quote: 'I am one normal adult employee.',
    what: 'Two Interns in one coat.',
    help: 'Put a second tower further down the walkway.',
    counters: ['computer', 'shredder', 'wetfloor'],
    hp: 16,
    speed: 1.9,
    focus: 3,
    split: { into: 'intern', n: 2 },
  },
  {
    id: 'sleepyhead',
    name: 'The Sleepyhead',
    quote: 'Five more minutes.',
    what: 'Slow and sleepy. After the first hit they run!',
    help: 'One big hit.',
    counters: ['stamp', 'bin', 'phone'],
    hp: 24,
    speed: 0.95,
    focus: 4,
    wakes: 3.6,
  },
  {
    id: 'safety',
    name: 'The Safety Officer',
    quote: 'Where is your helmet?',
    what: 'Wears a helmet. PHYSICAL towers hardly hurt.',
    help: 'DIGITAL towers.',
    counters: ['computer', 'headphones', 'phone'],
    hp: 34,
    speed: 1.6,
    focus: 5,
    pay: PAY_SPECIAL,
    takes: { physical: 0.35 },
  },
  {
    id: 'ficus',
    name: 'The Ficus',
    quote: 'There is nobody here.',
    what: 'Hides behind a plant. Most towers cannot see that.',
    help: 'A Desk Lamp next to your tower. Or a tower that does not have to look.',
    counters: ['lamp', 'headphones', 'stamp', 'wetfloor'],
    hp: 13,
    speed: 2.3,
    focus: 4,
    pay: 0.2,
    hidden: true,
  },
  {
    id: 'baker',
    name: 'The Home Baker',
    quote: 'They are gluten free!',
    what: 'Hands out cookies. Everyone close by gets stronger again.',
    help: 'Stop the baker first: set your tower to Most HP.',
    counters: ['phone', 'bin', 'stapler'],
    hp: 30,
    speed: 1.9,
    focus: 4,
    pay: PAY_SPECIAL,
    heal: { r: 2, every: 2, hp: 5 },
  },
  {
    id: 'archivist',
    name: 'The Archivist',
    quote: 'This all has to go to the basement.',
    what: 'Carries a big box. Staples and mails bounce off.',
    help: 'Break the box with a shredder or a stamp.',
    counters: ['shredder', 'stamp', 'chair', 'headphones'],
    hp: 40,
    shield: 30,
    box: true,
    speed: 1.3,
    focus: 7,
    pay: PAY_SPECIAL,
  },
  {
    id: 'oldhand',
    name: 'The Old Hand',
    quote: 'I will read it when it is printed.',
    what: 'Has no computer and no phone. DIGITAL towers hardly hurt.',
    help: 'PHYSICAL towers.',
    counters: ['stapler', 'shredder', 'stamp', 'lamp'],
    hp: 44,
    speed: 1.4,
    focus: 6,
    pay: PAY_SPECIAL,
    takes: { digital: 0.25 },
  },
  {
    id: 'speakerphone',
    name: 'The Speakerphone',
    quote: 'You are breaking up. Can you hear ME now?',
    what: 'So loud that every tower aims here first.',
    help: 'Hit everyone at once.',
    counters: ['headphones', 'wetfloor', 'stamp', 'computer'],
    hp: 46,
    speed: 2,
    focus: 5,
    taunt: 2.8,
  },
  {
    id: 'itguy',
    name: 'The IT Guy',
    quote: 'Have you tried turning it off and on again?',
    what: 'Turns DIGITAL towers off.',
    help: 'PHYSICAL towers, or Headphones.',
    counters: ['stapler', 'stamp', 'headphones'],
    hp: 26,
    speed: 1.8,
    focus: 5,
    pay: PAY_SPECIAL,
    reboots: 2.6,
  },
  {
    id: 'guide',
    name: 'The Tour Guide',
    quote: 'Please keep up, everyone.',
    what: 'Makes everyone close by walk faster.',
    help: 'Slow the whole group down.',
    counters: ['phone', 'fan', 'notes'],
    hp: 28,
    speed: 2.1,
    focus: 4,
    pay: PAY_SPECIAL,
    haste: { r: 2.2, mult: 1.5 },
  },
  {
    id: 'headofcomms',
    name: 'The Head of Comms',
    quote: 'This could have been an email.',
    what: 'Keeps calling Interns in.',
    help: 'Set your best tower to Most HP.',
    counters: ['stapler', 'computer', 'cooler'],
    hp: 600,
    speed: 1,
    focus: 20,
    payFlat: 22,
    stunShare: 0.4,
    boss: { calls: { who: 'intern', every: 4, n: 2, burst: 6 }, hurry: 1.8 },
  },
  {
    id: 'repairguy',
    name: 'The Repair Guy',
    quote: 'Who touched the machine?',
    what: 'Stops all your Coffee.',
    help: 'Spend it before he comes. Then hit him with everything.',
    counters: ['stapler', 'stamp', 'notes'],
    hp: 620,
    speed: 1.15,
    focus: 25,
    payFlat: 30,
    stunShare: 0.3,
    boss: { calls: { who: 'courier', every: 6, n: 3, burst: 5 }, hurry: 1.6, blocksCoffee: true },
  },
  {
    id: 'presenter',
    name: 'The Presenter',
    quote: 'Can everyone see my screen?',
    what: 'Hides behind a slide, and gets a new one again and again.',
    help: 'Strong towers, and one at the side door.',
    counters: ['stapler', 'shredder', 'lamp'],
    hp: 560,
    shield: 180,
    speed: 1.05,
    focus: 25,
    payFlat: 30,
    stunShare: 0.4,
    boss: { calls: { who: 'intern', every: 6, n: 4, burst: 7 }, hurry: 1.5, reshield: true },
  },
  {
    id: 'cleaner',
    name: 'The Cleaner',
    quote: "Mind the floor, it's wet.",
    what: 'Wipes your puddles and paper off the floor, and takes the water.',
    help: 'Towers that leave nothing on the floor.',
    counters: ['stapler', 'computer', 'stamp'],
    hp: 760,
    speed: 0.85,
    focus: 25,
    payFlat: 30,
    stunShare: 0.4,
    haste: { r: 1.8, mult: 1.4 },
    boss: { calls: { who: 'courier', every: 8, n: 3, burst: 6 }, hurry: 1.4, sweep: { r: 1.4, mop: 6 } },
  },
  {
    id: 'linemanager',
    name: 'Your Line Manager',
    quote: 'Do you have a minute? It will not take long.',
    what: 'Makes every tower close by slower.',
    help: 'Towers that work from far away.',
    counters: ['phone', 'computer', 'bin'],
    hp: 880,
    speed: 0.9,
    focus: 30,
    payFlat: 40,
    stunShare: 0.35,
    boss: { calls: { who: 'newhire', every: 7, n: 2, burst: 4, from: 2 }, hurry: 1.5, nag: { r: 3, mult: 1.4 } },
  },
  {
    id: 'baby',
    name: 'The Baby',
    quote: 'Waaaah.',
    what: 'Cries, and your towers stop.',
    help: 'Put Headphones next to your towers.',
    counters: ['bin', 'phone', 'lamp'],
    hp: 950,
    speed: 0.6,
    focus: 30,
    payFlat: 40,
    taunt: 3,
    stunShare: 0.4,
    boss: { hurry: 1.4, cry: { every: 11, time: 2.5, r: 2.8 } },
  },
  {
    id: 'smoker',
    name: 'The Smoking Colleague',
    quote: 'Just popping out for a minute.',
    what: 'In the smoke your towers cannot reach far.',
    help: 'A Desk Fan blows the smoke away.',
    counters: ['fan', 'phone', 'bin'],
    hp: 1000,
    speed: 0.78,
    focus: 30,
    payFlat: 40,
    stunShare: 0.4,
    boss: { calls: { who: 'speakerphone', every: 14, n: 1, burst: 2 }, hurry: 1.35, smoke: { r: 3.2, reach: 0.72, every: 6, cloudR: 2.2, cloudTime: 8 } },
  },
  {
    id: 'facilities',
    name: 'The Facilities Manager',
    quote: 'You are at another desk today.',
    what: 'Makes two of your towers trade places.',
    help: 'Have more than one strong tower.',
    counters: ['stapler', 'computer', 'phone'],
    hp: 900,
    speed: 0.95,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'newhire', every: 8, n: 2, burst: 4 }, hurry: 1.3, swap: { every: 9, every3: 5 } },
  },
  {
    id: 'attendant',
    name: 'The Lift Attendant',
    quote: 'Going up!',
    what: 'Rings a bell. Everyone close by jumps ahead.',
    help: 'Put strong towers near your desk. Or make people stand still.',
    counters: ['headphones', 'calendar', 'fan'],
    hp: 840,
    speed: 0.95,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'newhire', every: 7, n: 2, burst: 4 }, hurry: 1.3, bell: { every: 6, every3: 4, r: 3, tiles: 4 } },
  },
  {
    id: 'postmaster',
    name: 'The Postmaster',
    quote: 'Too big for the letter box.',
    what: 'Drops a parcel on your best tower. The tower stops.',
    help: 'Tap the parcel to open it!',
    counters: ['stapler', 'shredder', 'phone'],
    hp: 900,
    speed: 0.9,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'courier', every: 7, n: 4, burst: 8 }, hurry: 1.3, post: { every: 7, every3: 4.5, time: 9 } },
  },
  {
    id: 'sysadmin',
    name: 'The Sysadmin',
    quote: 'I always keep a copy.',
    what: 'Copies the strongest person close by. Now there are two!',
    help: 'Hit the strong people first: set your tower to Most HP.',
    counters: ['stamp', 'headphones', 'lamp'],
    hp: 900,
    speed: 0.95,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'itguy', every: 12, n: 1, burst: 1 }, hurry: 1.3, copy: { every: 5, every3: 3, r: 4 } },
  },
  {
    id: 'consultant',
    name: 'The Consultant',
    quote: 'Let us look at the bigger picture.',
    what: 'Protects everyone else and makes them faster.',
    help: 'Hit the consultant first: set your tower to Most HP.',
    counters: ['stamp', 'lamp', 'phone'],
    hp: 820,
    speed: 1,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'longcoat', every: 7, n: 2, burst: 4 }, hurry: 1.3, cover: { taken: 0.7, taken3: 0.5, haste: 1.15, hpLeft: 0.5, stun: 1.5 } },
  },
  {
    id: 'hrmanager',
    name: 'The HR Manager',
    quote: 'A friendly conversation. I will be taking notes.',
    what: 'Stops the tower you spent the most on.',
    help: 'Buy different kinds of towers.',
    counters: ['shredder', 'computer', 'lamp'],
    hp: 860,
    speed: 0.95,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'newhire', every: 8, n: 2, burst: 4 }, hurry: 1.3, audit: { every: 9, every3: 6, time: 5 } },
  },
  {
    id: 'projectmanager',
    name: 'The Project Manager',
    quote: 'Where are we on this?',
    what: 'The longer it takes, the faster everyone walks.',
    help: 'Be quick: hit hard from the first step.',
    counters: ['phone', 'calendar', 'cooler'],
    hp: 900,
    speed: 0.9,
    focus: 25,
    payFlat: 40,
    stunShare: 0.4,
    boss: { calls: { who: 'courier', every: 6, n: 3, burst: 5 }, hurry: 1.2, rush: { perSec: 0.025, max: 1.8 } },
  },
  {
    id: 'finalreview',
    name: 'Your Line Manager, 360',
    quote: 'Do you feel stressed? Let us talk about it.',
    what: 'Your last review. Two old bosses come along.',
    help: 'Everything you have, and one tower at the side door.',
    counters: ['lamp', 'stamp', 'phone'],
    hp: 600,
    shield: 150,
    speed: 1,
    focus: 50,
    payFlat: 60,
    stunShare: 0.35,
    boss: { calls: { who: 'newhire', every: 7, n: 2, burst: 3, from: 2 }, hurry: 1.4, nag: { r: 3, mult: 1.4 }, reviewers: { two: 'headofcomms', three: 'presenter', hp: 0.2 } },
  },
];

export const COLLEAGUES: Record<string, ColleagueDef> = Object.fromEntries(list.map((d) => [d.id, d]));
export const COLLEAGUE_ORDER = list.map((d) => d.id);

export function killPay(def: ColleagueDef): number {
  return def.payFlat ?? def.hp * (def.pay ?? PAY);
}

/** HP including the shield and everyone who comes out of them. The unit for balance numbers. */
export function weight(id: string): number {
  const d = COLLEAGUES[id];
  if (!d) throw new Error(`Unknown colleague: ${id}`);
  return d.hp + (d.shield ?? 0) + (d.split ? d.split.n * weight(d.split.into) : 0);
}
