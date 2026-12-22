// Colleagues are people, each with one habit that gets between you and your work. Speeds are tiles
// a second. Dealing with someone pays Coffee per HP: 0.12 as a rule, 0.09 for people who come in
// crowds, 0.15 for anyone who needs the right tool. Bosses pay a flat amount.

export interface BossDef {
  /** Who he calls in, how often and how many, and how many at once at 66% and 33%. */
  calls?: { who: string; every: number; n: number; burst: number; from?: 1 | 2 | 3 };
  /** How much faster he walks in his last phase. */
  hurry: number;
  /** No Coffee comes in while he is on the floor. */
  blocksCoffee?: boolean;
  /** His shield is full again at every phase. */
  reshield?: boolean;
  /** People this close walk faster to get out of the way. */
  haste?: { r: number; mult: number };
  /** Sweeps up tack piles this close and mops Shredder zones he walks into. */
  sweep?: { r: number; mop: number };
  /** From this phase on, towers this close reload slower. */
  nag?: { r: number; mult: number; from: 1 | 2 | 3 };
  /** Every so often all towers this close stop. */
  cry?: { every: number; time: number; r: number };
  /** Towers this close reach less far, and he leaves clouds behind. */
  smoke?: { r: number; reach: number; every: number; cloudR: number; cloudTime: number };
  /** Everyone else takes this share of the damage and walks faster; when he goes, they fall apart. */
  cover?: { taken: number; taken3: number; haste: number; hpLeft: number; stun: number };
  /** Every so often the kind of tower you spent most on stops. */
  audit?: { every: number; every3: number; time: number };
  /** Everybody walks a bit faster for every second he is here. */
  rush?: { perSec: number; max: number };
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
  /** Towers that answer him, shown on the card. */
  counters: readonly string[];
  hp: number;
  speed: number;
  /** Focus you lose if this person reaches your desk. */
  focus: number;
  /** Coffee per HP, or a flat amount. */
  pay?: number;
  payFlat?: number;
  shield?: number;
  /** The shield is a thing he carries: only towers that break boxes get through. */
  box?: boolean;
  hidden?: boolean;
  /** Towers this close stop working while he talks. */
  silence?: number;
  /** Ignores slowing, and only stuns from this tower work. */
  onlyFears?: string;
  /** Share of a stun that lands. */
  stunShare?: number;
  /** Towers this close aim at him first. */
  taunt?: number;
  /** Share of the damage from towers that hit one person at a time. */
  alone?: number;
  /** Gives everyone this close some HP back every few seconds. */
  heal?: { r: number; every: number; hp: number };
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
    counters: ['autoreply', 'typewriter'],
    hp: 4,
    speed: 2.625,
    focus: 1,
  },
  {
    id: 'newhire',
    name: 'The New Hire',
    quote: 'Sorry, where do I find...?',
    what: 'Lasts three Interns long and stops for nothing.',
    help: 'Upgrade a tower instead of buying another one.',
    counters: ['autoreply', 'artillery'],
    hp: 12,
    speed: 2.0,
    focus: 2,
  },
  {
    id: 'chaser',
    name: 'The Chaser',
    quote: 'Just bumping this up your inbox.',
    what: 'Fast, light, and always with friends.',
    help: 'Towers that hit several at once, or one that fires fast.',
    counters: ['headphones', 'typewriter', 'number', 'fan', 'landline'],
    hp: 3,
    speed: 4.75,
    focus: 1,
    pay: PAY_CROWD,
  },
  {
    id: 'requester',
    name: 'The Requester',
    quote: 'Can we just tweak one thing?',
    what: 'Answer the request and two Chasers come out of it.',
    help: 'Hit early, and keep something further down for the Chasers.',
    counters: ['autoreply', 'shredder', 'landline'],
    hp: 16,
    speed: 2.0,
    focus: 3,
    split: { into: 'chaser', n: 2 },
  },
  {
    id: 'chatterbox',
    name: 'The Chatterbox',
    quote: 'Did you see what happened at the party?',
    what: 'Every tower within earshot stops working. Slowing him down does nothing.',
    help: 'Hit him from further away. Headphones make him pause, and Noise Cancelling covers the towers around them.',
    counters: ['artillery', 'headphones'],
    hp: 22,
    speed: 1.875,
    focus: 5,
    pay: PAY_SPECIAL,
    silence: 2.375,
    onlyFears: 'headphones',
  },
  {
    id: 'oldguard',
    name: 'The Old Guard',
    quote: 'We tried that in 1998.',
    what: 'Carries the archive in a box. Most things bounce off it.',
    help: 'Office Artillery breaks the box. After that, anything works.',
    counters: ['artillery', 'keyboardsmash', 'projector'],
    hp: 46,
    shield: 30,
    box: true,
    speed: 1.25,
    focus: 8,
    pay: PAY_SPECIAL,
  },
  {
    id: 'boardmember',
    name: 'The Board Member',
    quote: 'Can everyone hear me? I am on the train.',
    what: 'Walks in behind his laptop, still on the call. Most things bounce off the screen.',
    help: 'Office Artillery shuts the laptop.',
    counters: ['artillery', 'keyboardsmash', 'projector'],
    hp: 40,
    shield: 6,
    box: true,
    speed: 1.5,
    focus: 8,
    pay: PAY_SPECIAL,
  },
  {
    id: 'impersonator',
    name: 'The Impersonator',
    quote: 'It is me, the CEO. I need gift cards.',
    what: 'Hidden. Towers that aim do not see him.',
    help: 'A Shredder shows him to every tower. Tacks hit him anyway.',
    counters: ['shredder', 'thumbtacks', 'landline'],
    hp: 10,
    speed: 2.5,
    focus: 3,
    pay: PAY_SPECIAL,
    hidden: true,
  },
  {
    id: 'coldcaller',
    name: 'The Cold Caller',
    quote: 'Is this a good time? Great.',
    what: 'Number withheld: hidden, and heavier than he sounds.',
    help: 'A Shredder shows him. Tracking Pixel keeps him in sight for good.',
    counters: ['shredder', 'thumbtacks', 'landline'],
    hp: 16,
    speed: 2.3,
    focus: 4,
    pay: 0.225,
    hidden: true,
  },
  {
    id: 'phonecaller',
    name: 'The Speakerphone Caller',
    quote: 'You are breaking up. Can you hear me now?',
    what: 'Towers near him aim at him first, and one-at-a-time towers do him half.',
    help: 'Towers that hit a crowd.',
    counters: ['number', 'landline', 'thumbtacks'],
    hp: 34,
    speed: 2.15,
    focus: 5,
    pay: PAY_SPECIAL,
    taunt: 2.8,
    alone: 0.5,
  },
  {
    id: 'birthday',
    name: 'The Birthday',
    quote: 'There is cake in the kitchen!',
    what: 'Hands out cake: everyone around her gets HP back every few seconds.',
    help: 'Deal with her first. Set a tower with a long reach to Most HP.',
    counters: ['artillery', 'pomodoro', 'typewriter'],
    hp: 30,
    speed: 1.9,
    focus: 4,
    pay: PAY_SPECIAL,
    heal: { r: 2, every: 2, hp: 5 },
  },
  {
    id: 'headofcomms',
    name: 'The Head of Comms',
    quote: 'This could have been an email.',
    what: 'Interns keep joining the meeting and walk in front of him.',
    help: 'Set a tower or two to Most HP so they ignore the Interns.',
    counters: ['autoreply', 'artillery'],
    hp: 600,
    speed: 1.0,
    focus: 20,
    payFlat: 22,
    stunShare: 0.4,
    boss: { calls: { who: 'intern', every: 4, n: 2, burst: 6 }, hurry: 1.8 },
  },
  {
    id: 'repairguy',
    name: 'The Repair Guy',
    quote: 'Who touched the machine?',
    what: 'No Coffee comes in while he is here, and his toolbox is a box.',
    help: 'Spend before he arrives. Office Artillery breaks the toolbox.',
    counters: ['artillery', 'keyboardsmash'],
    hp: 520,
    shield: 100,
    box: true,
    speed: 1.2,
    focus: 25,
    payFlat: 30,
    stunShare: 0.3,
    boss: { calls: { who: 'chaser', every: 6, n: 3, burst: 5 }, hurry: 1.6, blocksCoffee: true },
  },
  {
    id: 'presenter',
    name: 'The Presenter',
    quote: 'Can everyone see my screen?',
    what: 'His loading screen fills up again at every phase, and slides come in through the side door.',
    help: 'Keep a fast tower by the side door for the Chasers.',
    counters: ['typewriter', 'artillery', 'projector'],
    hp: 560,
    shield: 180,
    speed: 1.05,
    focus: 25,
    payFlat: 30,
    stunShare: 0.4,
    boss: { calls: { who: 'chaser', every: 7, n: 4, burst: 6 }, hurry: 1.5, reshield: true },
  },
  {
    id: 'cleaner',
    name: 'The Cleaner',
    quote: "Mind the floor, it's wet.",
    what: 'Sweeps up your tacks, mops your Shredders and hurries everyone along.',
    help: 'Hit him from a distance.',
    counters: ['artillery', 'typewriter', 'autoreply'],
    hp: 760,
    speed: 0.95,
    focus: 25,
    payFlat: 30,
    stunShare: 0.4,
    boss: { calls: { who: 'chaser', every: 8, n: 3, burst: 6 }, hurry: 1.4, haste: { r: 1.8, mult: 1.4 }, sweep: { r: 1.4, mop: 6 } },
  },
  {
    id: 'linemanager',
    name: 'Your Line Manager',
    quote: 'Do you have a minute? It will not take long.',
    what: 'A stack of agenda points first, then peer reviewers, then questions that slow every tower near him.',
    help: 'Hit hard early, and keep towers out of his way at the end.',
    counters: ['artillery', 'keyboardsmash', 'autoreply'],
    hp: 720,
    shield: 180,
    speed: 0.9,
    focus: 30,
    payFlat: 40,
    stunShare: 0.35,
    boss: { calls: { who: 'requester', every: 8, n: 2, burst: 3, from: 2 }, hurry: 1.5, nag: { r: 3.2, mult: 1.4, from: 3 } },
  },
  {
    id: 'baby',
    name: 'The Baby',
    quote: 'Waaaah.',
    what: 'Towers close by look at nobody else, and a crying fit stops them all.',
    help: 'Keep most of your towers out of reach. Tomatoes go over the walls.',
    counters: ['artillery', 'headphones', 'projector'],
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
    what: 'Towers in his smoke reach less far, and the smoke hangs around.',
    help: 'Spread out. Office Artillery does not mind.',
    counters: ['fan', 'artillery', 'landline'],
    hp: 1000,
    speed: 0.85,
    focus: 30,
    payFlat: 40,
    stunShare: 0.4,
    boss: { calls: { who: 'chatterbox', every: 14, n: 1, burst: 2 }, hurry: 1.35, smoke: { r: 3.2, reach: 0.6, every: 6, cloudR: 2.2, cloudTime: 10 } },
  },
  {
    id: 'consultant',
    name: 'The Consultant',
    quote: 'Let us look at the bigger picture.',
    what: 'Covers for everyone else: they take less damage and walk faster.',
    help: 'Everything on him. Once he is gone the whole wave falls apart.',
    counters: ['artillery', 'projector'],
    hp: 820,
    speed: 1.0,
    focus: 25,
    payFlat: 35,
    stunShare: 0.4,
    boss: { calls: { who: 'requester', every: 7, n: 2, burst: 4 }, hurry: 1.3, cover: { taken: 0.7, taken3: 0.5, haste: 1.15, hpLeft: 0.5, stun: 1.5 } },
  },
  {
    id: 'hrmanager',
    name: 'The HR Manager',
    quote: 'A friendly conversation. I will be taking notes.',
    what: 'Audits the kind of tower you spent the most on: it does nothing for a while.',
    help: 'Spread your Coffee over different towers.',
    counters: ['artillery', 'autoreply', 'projector'],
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
    what: 'The longer he stays, the faster everyone walks. Himself included.',
    help: 'Everything on him the moment he walks in.',
    counters: ['artillery', 'headphones', 'keyboardsmash'],
    hp: 900,
    speed: 0.9,
    focus: 25,
    payFlat: 40,
    stunShare: 0.4,
    boss: { calls: { who: 'chaser', every: 6, n: 3, burst: 5 }, hurry: 1.2, rush: { perSec: 0.025, max: 1.8 } },
  },
  {
    id: 'finalreview',
    name: 'Your Line Manager, 360',
    quote: 'Do you feel stressed? Let us talk about it.',
    what: 'Your annual review. Earlier bosses come back to give feedback.',
    help: 'Keep something in reserve, and something by the side door.',
    counters: ['projector', 'artillery', 'tube'],
    hp: 600,
    shield: 150,
    speed: 1.0,
    focus: 50,
    payFlat: 60,
    stunShare: 0.35,
    boss: {
      calls: { who: 'requester', every: 7, n: 2, burst: 3, from: 2 },
      hurry: 1.4,
      nag: { r: 3.2, mult: 1.4, from: 3 },
      reviewers: { two: 'headofcomms', three: 'presenter', hp: 0.2 },
    },
  },
];

export const COLLEAGUES: Record<string, ColleagueDef> = Object.fromEntries(list.map((d) => [d.id, d]));
export const COLLEAGUE_ORDER = list.map((d) => d.id);

export function killPay(def: ColleagueDef): number {
  return def.payFlat ?? def.hp * (def.pay ?? PAY);
}

/** HP including the shield and everyone who comes out of him. The unit for balance numbers. */
export function weight(id: string): number {
  const d = COLLEAGUES[id];
  if (!d) throw new Error(`Unknown colleague: ${id}`);
  return d.hp + (d.shield ?? 0) + (d.split ? d.split.n * weight(d.split.into) : 0);
}
