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
  /** Earlier bosses come back at phase 2 and 3, with this share of their HP. */
  reviewers?: { two: string; three: string; hp: number };
}

export interface ColleagueDef {
  id: string;
  name: string;
  quote: string;
  /** What this person does, one line. */
  what: string;
  /** What helps, one line. */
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
    what: 'One is nothing. There is never one.',
    help: 'Anything cheap.',
    counters: ['stapler', 'computer'],
    hp: 4,
    speed: 2.625,
    focus: 1,
  },
  {
    id: 'newhire',
    name: 'The New Hire',
    quote: 'Sorry, where do I find...?',
    what: 'Lasts as long as three Interns and stops for nothing.',
    help: 'Order a better model instead of a second tower.',
    counters: ['stapler', 'stamp', 'headphones'],
    hp: 12,
    speed: 2,
    focus: 2,
  },
  {
    id: 'courier',
    name: 'The Courier',
    quote: 'Can somebody sign for this?',
    what: 'On roller skates: fast, light, and always with colleagues.',
    help: 'Towers that hit several at once. On wheels, wind and pushes work twice as hard.',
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
    what: 'Two Interns in one coat. Deal with the coat, and they both walk on.',
    help: 'Hit early, and keep something further down for the two of them.',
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
    what: 'Shuffles along half asleep. The first hit is a wake-up call, and then it is a run for the desk.',
    help: 'One big hit instead of a lot of small ones.',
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
    what: 'Helmet, vest and steel toecaps: PHYSICAL towers do a third of their damage.',
    help: 'DIGITAL towers. There is no helmet against e-mail.',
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
    what: 'Walks behind a plant. Towers that aim see the plant.',
    help: 'Things that do not need to aim: a beat, a stamp, a puddle. Towers next to a Desk Lamp see who is behind it.',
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
    what: 'Hands out cookies: everyone close by gets HP back every few seconds.',
    help: 'Deal with the baker first. Set a tower with a long reach to Most HP.',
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
    what: 'Walks behind a big box. Staples and paper bounce off, and there is no hand free for a mail or a phone.',
    help: 'A shredder eats it, a stamp goes straight through. Music, light and a wet floor do not care about it.',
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
    what: 'Has no e-mail and no mobile: DIGITAL towers do a quarter of their damage.',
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
    what: 'So loud that every tower nearby aims there first, and leaves the rest alone.',
    help: 'Towers that hit everyone, whoever is shouting.',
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
    what: 'Turns every DIGITAL tower nearby off, and back on when he has left.',
    help: 'PHYSICAL towers. DIGITAL ones stay on next to a pair of Headphones.',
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
    what: 'Holds up a flag, and everyone nearby walks half again as fast.',
    help: 'Deal with the guide first, or slow the whole group down.',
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
    what: 'Keeps inviting people with a megaphone. Interns run in and walk ahead.',
    help: 'Set a tower or two to Most HP so they ignore the Interns.',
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
    what: 'Everything with a plug is out of order: no Coffee comes in while he is here. Couriers bring him parts.',
    help: 'Spend before he arrives, and then everything on him.',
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
    what: 'Holds up a new slide at every phase, and hides behind it. People who are late come in through the side door.',
    help: 'Keep something by the side door for the latecomers.',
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
    what: 'Takes everything off the floor: puddles and paper. Takes the bottle off a Water Cooler too. Everyone near the wet floor hurries on.',
    help: 'Towers that leave nothing lying around.',
    counters: ['stapler', 'computer', 'stamp'],
    hp: 760,
    speed: 0.95,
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
    what: 'Looks over your shoulder: every tower nearby works a third slower. After a while the New Hires have to come and watch too.',
    help: 'Towers with a long reach, and nothing you need right next to the walkway.',
    counters: ['phone', 'computer', 'bin'],
    hp: 880,
    speed: 0.9,
    focus: 30,
    payFlat: 40,
    stunShare: 0.35,
    boss: { calls: { who: 'newhire', every: 7, n: 2, burst: 4, from: 2 }, hurry: 1.5, nag: { r: 3, mult: 1.5 } },
  },
  {
    id: 'baby',
    name: 'The Baby',
    quote: 'Waaaah.',
    what: 'Towers nearby look at nobody else, and a crying fit stops them all.',
    help: 'Keep most of your towers out of earshot, or next to a pair of Headphones.',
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
    what: 'Towers in the smoke reach less far, and the smoke hangs around.',
    help: 'A Desk Fan blows it away. A telephone does not mind.',
    counters: ['fan', 'phone', 'bin'],
    hp: 1000,
    speed: 0.85,
    focus: 30,
    payFlat: 40,
    stunShare: 0.4,
    boss: { calls: { who: 'speakerphone', every: 14, n: 1, burst: 2 }, hurry: 1.35, smoke: { r: 3.2, reach: 0.6, every: 6, cloudR: 2.2, cloudTime: 10 } },
  },
  {
    id: 'facilities',
    name: 'The Facilities Manager',
    quote: 'You are at another desk today.',
    what: 'Every few seconds two of your towers trade places.',
    help: 'A few strong towers instead of one that only works in one spot.',
    counters: ['stapler', 'computer', 'phone'],
    hp: 900,
    speed: 0.95,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'newhire', every: 8, n: 2, burst: 4 }, hurry: 1.3, swap: { every: 9, every3: 5 } },
  },
  {
    id: 'consultant',
    name: 'The Consultant',
    quote: 'Let us look at the bigger picture.',
    what: 'Tells everyone they are doing great: they take less damage and walk faster. When the consultant is gone, they do not know what they were doing here.',
    help: 'Everything on the consultant. The rest falls apart after that.',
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
    what: 'Investigates the kind of tower you spent the most on: it does nothing for a while.',
    help: 'Spread your Coffee over different towers.',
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
    what: 'The clock is running: the longer this takes, the faster everyone walks.',
    help: 'Everything on the Project Manager, from the first step.',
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
    what: 'Your annual review. Earlier bosses come back to give feedback.',
    help: 'Keep something in reserve, and something by the side door.',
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
