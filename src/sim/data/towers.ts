// Everybody in the building wants a minute of your time. Every tower is something from an office that
// says "not now" for you (docs/ONTWERP.md). Distances are tiles, intervals are seconds.
//
// Upgrades come out of the office catalogue. You order a better model of the same thing: 1, then 2,
// and at 3 you pick one of two lines and stay with it up to 5. Every model is another thing to look at.
// The two top models are one of a kind: one of each per player.
//
// BALANCE RULE: damage per Coffee stays about level up to model 4 and rises at 5, while copies of the
// same tower get dearer. Range barely grows, so you still need a second tower for a second stretch.

/** DIGITAL: a message or a sound, through a wire. Everything else is PHYSICAL. */
export type DamageClass = 'digital' | 'physical';
/**
 * shoot: sends something at people. pulse: a ring of sound around it. slam: comes down on whoever is
 * next to it. trap: puts something on the walkway. mortar: lobs at a tile the player picks. shred: grinds
 * whoever is close. fan: wind along a lane. beam: a light that heats up on one person. recall: sends
 * people back to the door. copy: does what the tower it faces does. lure: people stop there by
 * themselves. chair: rolls down a straight lane and back.
 */
export type TowerRole = 'economy' | 'shoot' | 'pulse' | 'slam' | 'trap' | 'mortar' | 'shred' | 'fan' | 'beam' | 'recall' | 'copy' | 'lure' | 'chair';
export type TargetMode = 'first' | 'last' | 'closest' | 'farthest' | 'strongest' | 'weakest';
/** Which page of the catalogue: none yet, left or right. */
export type Line = 0 | 1 | 2;

/** The first model you have to choose a line for, and the last one there is. */
export const FORK = 3;
export const TOP = 5;

export const TARGET_MODES: readonly TargetMode[] = ['first', 'last', 'closest', 'farthest', 'strongest', 'weakest'];

export const TARGET_LABELS: Record<TargetMode, string> = {
  first: 'First',
  last: 'Last',
  closest: 'Closest',
  farthest: 'Farthest',
  strongest: 'Most HP',
  weakest: 'Least HP',
};

export const TARGET_HELP: Record<TargetMode, string> = {
  first: 'Whoever is closest to your desk.',
  last: 'Whoever just walked in.',
  closest: 'Whoever is nearest to this tower.',
  farthest: 'Whoever is furthest away, but still in range.',
  strongest: 'Whoever has the most HP left.',
  weakest: 'Whoever has the least HP left.',
};

/** A bucket does not aim: the mode picks which part of the walkway in range gets wet. */
export const TRAP_TARGET_MODES: readonly TargetMode[] = ['first', 'last', 'closest', 'farthest', 'strongest'];

export const TRAP_TARGET_LABELS: Partial<Record<TargetMode, string>> = {
  first: 'Near desk',
  last: 'Near door',
  closest: 'Close by',
  farthest: 'Far out',
  strongest: 'Anywhere',
};

export const TRAP_TARGET_HELP: Partial<Record<TargetMode, string>> = {
  first: 'Mops the stretch of its range closest to your desk.',
  last: 'Mops the stretch of its range closest to the door.',
  closest: 'Mops right next to itself.',
  farthest: 'Mops as far away as it reaches.',
  strongest: 'Mops anywhere in range.',
};

/** What a good neighbour does for the towers on the eight tiles around it. Of each kind the best one counts. */
export interface Near {
  /** They work this much faster (0.9 = a tenth less waiting). */
  speed?: number;
  range?: number;
  damage?: number;
  /** They see who is hiding. */
  sees?: boolean;
  /** Nobody can switch them off or cry them quiet. */
  calm?: boolean;
  /** Ordering a better model costs this share less. */
  discount?: number;
}

/** Everything a tower can do, as plain numbers. A model lists only what is different from the one before. */
export interface Stats {
  range: number;
  interval: number;
  damage: number;
  /** How many people at a time. */
  targets: number;
  /** Hits everyone in range at once. */
  everyone: boolean;
  /** Damage a second, for things that never stop. */
  dot: number;
  /** Damage times this against bosses. */
  boss: number;
  /** Reaches the whole floor. */
  global: boolean;
  /** Needs no view of anybody: it calls them. */
  calls: boolean;
  sees: boolean;
  /** Whoever it hits stays visible to every tower. */
  exposes: boolean;
  /** Everybody in range is visible to every tower. */
  reveals: boolean;
  /** Smashes a box, or does not care about one. */
  breaks: boolean;
  past: boolean;
  /** Damage times this against the box itself. */
  boxes: number;
  /** The circle around the place where it lands. */
  aoe: number;
  /** People it is passed on to, how far that jumps, and people right behind who get it too. */
  hops: number;
  hopRange: number;
  /** What is left of a hit when somebody is sent away goes on to whoever is next, until it is used up. */
  through: boolean;
  pierce: number;
  /** Seconds they stand still, and the damage they take from everything while they do. */
  hold: number;
  held: number;
  slow: { mult: number; time: number } | null;
  /** Tiles back. Bosses a fifth. */
  push: number;
  /** They take this much more from every tower for a while (0.25 = a quarter more). */
  mark: { more: number; time: number } | null;
  /** Whoever has less than this share of their HP left is sent away at once. No bosses. */
  finish: number;
  near: Near | null;
  // The Coffee Machine
  coffee: number;
  brew: number;
  perWave: number;
  /** People who walk past buy something: what that pays, and how long they stand there. */
  sells: { pay: number; stop: number } | null;
  // The Rubber Stamp: places at a time. The Paper Bin: things at a time, and how far apart.
  spots: number;
  scatter: number;
  /** What stays on the floor where it lands. */
  litter: { time: number; mult: number; dps: number } | null;
  // The Wet Floor Sign: people per puddle, seconds it stays wet, puddles at a time
  steps: number;
  wet: number;
  puddles: number;
  // The Paper Shredder: what flies around when somebody is done, and the pace of people in range
  burst: { damage: number; r: number } | null;
  drag: number;
  // The Desk Fan
  headwind: number;
  gust: { every: number; tiles: number } | null;
  around: boolean;
  // The Desk Lamp: heat gained a second (1 = the base damage again), and the most it gets
  ramp: number;
  heat: number;
  // The Calendar: how far back a boss goes, what the walk does to people, and a meeting for everyone in range
  back: number;
  nap: { mult: number; time: number } | null;
  /** Share of their HP they forget on the way. */
  forget: number;
  meet: number;
  // The Copier
  share: number;
  /** For a copy: how much faster and further than the original. */
  hurry: number;
  reach: number;
  // The Water Cooler: how much is in the bottle, and seconds to put a new one on
  water: number;
  fill: number;
  // The Office Chair
  bumps: number;
  roll: number;
  both: boolean;
  wide: number;
}

export interface ModelDef {
  name: string;
  /** What it does, in one plain line. */
  desc: string;
  cost: number;
  set: Partial<Stats>;
}

export interface LineDef {
  name: string;
  quote: string;
  models: readonly [ModelDef, ModelDef, ModelDef];
}

export interface TowerDef {
  id: string;
  name: string;
  flavour: string;
  /** What it does, and why that keeps anybody away from you. */
  verb: string;
  /** The briefing and the shop strip: what it does in a few words. */
  short: string;
  /** What it does for the towers next to it, if anything. */
  neighbour?: string;
  role: TowerRole;
  damageClass?: DamageClass;
  unlockLevel: number;
  cost: number;
  base: Partial<Stats> & { range: number };
  better: ModelDef;
  lines: readonly [LineDef, LineDef];
  /** A special: everyone gets one of these at most. */
  special?: boolean;
  /** Not a special, but this many each is enough. */
  limit?: number;
}

export const TOWERS: Record<string, TowerDef> = {
  coffee: {
    id: 'coffee',
    name: 'Coffee Machine',
    flavour: "It's something.",
    verb: 'Makes Coffee every 5 seconds once the day has started. It stops nobody, but everything next to it works a tenth faster. Three each.',
    short: 'Makes Coffee. Coffee buys towers.',
    neighbour: 'Towers next to it work faster.',
    role: 'economy',
    unlockLevel: 1,
    limit: 3,
    cost: 20,
    base: { range: 1.5, coffee: 1, brew: 5, near: { speed: 0.9 } },
    better: { name: 'Bigger Pot', desc: '2 Coffee per brew.', cost: 18, set: { coffee: 2 } },
    lines: [
      {
        name: 'Espresso bar',
        quote: "Aaah, that's better.",
        models: [
          { name: 'Espresso Machine', desc: '4 Coffee per brew, and 4 at the start of every wave.', cost: 50, set: { coffee: 4, perWave: 4 } },
          { name: 'Barista Bar', desc: '7 per brew and 7 every wave. Towers next to it work 15% faster.', cost: 100, set: { coffee: 7, perWave: 7, near: { speed: 0.85 } } },
          { name: 'The Roastery', desc: '14 per brew and 14 every wave. Towers next to it work a quarter faster.', cost: 205, set: { coffee: 14, perWave: 14, near: { speed: 0.75 } } },
        ],
      },
      {
        name: 'Vending',
        quote: 'Exact change only.',
        models: [
          { name: 'Vending Machine', desc: 'Everybody buys one thing a day. That pays a quarter Coffee, and they stop for half a second.', cost: 45, set: { range: 2.2, sells: { pay: 0.25, stop: 0.5 } } },
          { name: 'Snack Machine', desc: 'Every customer pays 0.45 and needs a whole second to choose.', cost: 90, set: { range: 2.4, sells: { pay: 0.45, stop: 1 } } },
          { name: 'The Canteen Wall', desc: 'Every customer pays 0.7, and has to walk past everything first: 2 seconds.', cost: 190, set: { range: 2.8, sells: { pay: 0.7, stop: 2 } } },
        ],
      },
    ],
  },
  stapler: {
    id: 'stapler',
    name: 'Stapler',
    flavour: 'Who took my stapler?',
    verb: 'Fires staples at one person at a time. Cheap, quick and steady. Staples bounce off boxes.',
    short: 'Shoots one person at a time. Fast and cheap.',
    role: 'shoot',
    damageClass: 'physical',
    unlockLevel: 1,
    cost: 14,
    base: { range: 3.2, interval: 0.45, damage: 1.4 },
    better: { name: 'Long-Arm Stapler', desc: '2.6 damage a staple, and it reaches a little further.', cost: 18, set: { damage: 2.6, range: 3.6 } },
    lines: [
      {
        name: 'Electric',
        quote: 'It stops when you let go. Probably.',
        models: [
          { name: 'Electric Stapler', desc: 'Plugged in: five staples a second, 2.8 damage each.', cost: 50, set: { interval: 0.2, damage: 2.8 } },
          { name: 'Double Header', desc: 'Two heads: it staples two people at once.', cost: 85, set: { targets: 2, damage: 4.6 } },
          { name: 'The Bindery', desc: 'Four heads on one table, six staples a second each.', cost: 205, set: { targets: 4, damage: 10, interval: 0.16, range: 3.8 } },
        ],
      },
      {
        name: 'Heavy duty',
        quote: 'Up to 200 pages. Or one shoe.',
        models: [
          { name: 'Heavy-Duty Stapler', desc: '9 damage, and it goes straight through a box.', cost: 50, set: { interval: 0.7, damage: 9, breaks: true } },
          { name: 'Block Stapler', desc: '20 damage. The staple goes on into the two people behind.', cost: 90, set: { damage: 20, pierce: 2 } },
          { name: 'The Annual Report', desc: '78 damage, half more against bosses, and four people behind get it too.', cost: 205, set: { interval: 0.75, damage: 78, pierce: 4, boss: 1.5, range: 4 } },
        ],
      },
    ],
  },
  computer: {
    id: 'computer',
    name: 'Computer',
    flavour: 'I am currently out of the office.',
    verb: 'Mails people an out-of-office reply. Whoever gets it forwards it to the next person. You need free hands to read a mail, so a box stops it.',
    short: 'Sends a mail. It jumps to the next person.',
    role: 'shoot',
    damageClass: 'digital',
    unlockLevel: 2,
    cost: 20,
    base: { range: 3.3, interval: 1.1, damage: 3, hops: 1, hopRange: 2 },
    better: { name: 'Colour Screen', desc: '4.5 damage, and the mail is forwarded twice.', cost: 22, set: { damage: 4.5, hops: 2, range: 3.5 } },
    lines: [
      {
        name: 'Reply all',
        quote: 'Please take me off this list.',
        models: [
          { name: 'Mailing List', desc: 'The mail is forwarded five times.', cost: 55, set: { damage: 5.5, hops: 5, hopRange: 2.3 } },
          { name: 'Tape Drive', desc: '12 damage, forwarded seven times.', cost: 90, set: { damage: 12, hops: 7, hopRange: 2.6 } },
          { name: 'The Mainframe', desc: 'Replies to all: 38 damage for everyone in range, every time.', cost: 205, set: { everyone: true, damage: 38, interval: 0.9, range: 4.2 } },
        ],
      },
      {
        name: 'Long mails',
        quote: 'See below.',
        models: [
          { name: 'Read Receipt', desc: '8 damage, and they stand still for half a second to confirm it.', cost: 55, set: { damage: 8, hold: 0.5 } },
          { name: 'Dot Printer', desc: 'It prints the attachment as well: 18 damage, and 0.8 seconds of reading.', cost: 95, set: { damage: 18, hold: 0.8 } },
          { name: 'Terms and Conditions', desc: 'Three people at once read for 1.6 seconds, and take double damage while they do.', cost: 205, set: { damage: 30, targets: 3, hold: 1.6, held: 2, range: 3.8 } },
        ],
      },
    ],
  },
  headphones: {
    id: 'headphones',
    name: 'Headphones',
    flavour: 'I can see your lips moving.',
    verb: 'Everybody knows what headphones mean. Every beat hits everyone close by, box or no box, seen or unseen. Nobody can switch it off, or anything next to it.',
    short: 'Hits everyone close by. Even with a box.',
    neighbour: 'Towers next to it cannot be switched off.',
    role: 'pulse',
    damageClass: 'digital',
    unlockLevel: 2,
    cost: 24,
    base: { range: 2.1, interval: 1.3, damage: 2.4, past: true, near: { calm: true } },
    better: { name: 'Padded Headphones', desc: '4 damage a beat, in a wider circle.', cost: 24, set: { damage: 4, range: 2.4 } },
    lines: [
      {
        name: 'Louder',
        quote: 'What?',
        models: [
          { name: 'Hi-Fi Amplifier', desc: '7.5 damage a beat, and a faster song.', cost: 60, set: { damage: 7.5, interval: 1.1 } },
          { name: 'Record Player', desc: '18 damage a beat for everyone close by.', cost: 100, set: { damage: 18, range: 2.6 } },
          { name: 'The Wall of Sound', desc: '56 damage a beat, and the bass pushes people back.', cost: 220, set: { damage: 56, interval: 0.9, range: 3, push: 0.15 } },
        ],
      },
      {
        name: 'Quieter',
        quote: 'Ssst.',
        models: [
          { name: 'Noise Cancelling', desc: '5 damage, and whoever hears it walks a third slower.', cost: 55, set: { damage: 5, slow: { mult: 0.66, time: 1.6 } } },
          { name: 'Listening Booth', desc: 'People close by walk at half speed and take 25% more damage from everything.', cost: 95, set: { damage: 7.5, range: 2.7, slow: { mult: 0.5, time: 1.6 }, mark: { more: 0.25, time: 1.6 } } },
          { name: 'The Pod', desc: 'Every 2 seconds everyone in a wide circle falls silent and stands still for 0.7 of them. They take half more damage.', cost: 205, set: { damage: 22, interval: 2, range: 3.3, hold: 0.7, slow: { mult: 0.45, time: 2.2 }, mark: { more: 0.5, time: 2.2 } } },
        ],
      },
    ],
  },
  stamp: {
    id: 'stamp',
    name: 'Rubber Stamp',
    flavour: 'Denied.',
    verb: 'Slams down on whoever walks right next to it, and stamps their request DENIED. Slow, heavy, and it goes through any box. It does not need to see anybody.',
    short: 'One very big hit, close by.',
    role: 'slam',
    damageClass: 'physical',
    unlockLevel: 3,
    cost: 24,
    base: { range: 1.8, interval: 1.9, damage: 9, aoe: 0.75, breaks: true },
    better: { name: 'Fresh Ink', desc: '15 damage, and a bigger stamp.', cost: 24, set: { damage: 15, aoe: 0.85 } },
    lines: [
      {
        name: 'Denied',
        quote: 'Have you read the policy?',
        models: [
          { name: 'Brass Stamp', desc: '32 damage, and they go back half a tile to rethink it.', cost: 60, set: { damage: 32, push: 0.5 } },
          { name: 'Final Notice', desc: '74 damage, half more against bosses, and a whole tile back.', cost: 100, set: { damage: 74, push: 1, boss: 1.5 } },
          { name: 'The Big No', desc: '225 damage, double against bosses. Whoever has less than a quarter left goes home at once.', cost: 220, set: { damage: 225, aoe: 1.2, boss: 2, push: 1.4, finish: 0.25, range: 2 } },
        ],
      },
      {
        name: 'In triplicate',
        quote: 'And the pink copy is for you.',
        models: [
          { name: 'Self-Inking Stamp', desc: 'Twice as fast, 17 damage.', cost: 55, set: { interval: 0.95, damage: 17 } },
          { name: 'Date Stamp', desc: 'Two stamps: it comes down in two places at once.', cost: 100, set: { spots: 2, damage: 24, interval: 0.85 } },
          { name: 'The Registry', desc: 'Four stamps, 38 damage each, twice a second.', cost: 215, set: { spots: 4, damage: 38, interval: 0.55, range: 2.2 } },
        ],
      },
    ],
  },
  notes: {
    id: 'notes',
    name: 'Sticky Notes',
    flavour: 'BACK IN 5 MIN.',
    verb: 'Sticks a note on people. Whoever wears one takes a quarter more damage from every tower and walks a bit slower, reading it. It picks someone without a note first.',
    short: 'Sticks a note on people. Then every tower hurts them more.',
    role: 'shoot',
    damageClass: 'physical',
    unlockLevel: 3,
    cost: 18,
    base: { range: 3, interval: 0.8, damage: 1.2, mark: { more: 0.25, time: 4 }, slow: { mult: 0.85, time: 2 } },
    better: { name: 'Neon Pad', desc: 'Two people at a time. They take a third more damage.', cost: 20, set: { targets: 2, damage: 1.8, mark: { more: 0.33, time: 5 } } },
    lines: [
      {
        name: 'To do',
        quote: 'URGENT. No, the other urgent.',
        models: [
          { name: 'Urgent', desc: 'Red notes: half more damage from every tower.', cost: 50, set: { damage: 3, mark: { more: 0.5, time: 5 } } },
          { name: 'Kick Me', desc: 'Three people at a time, 75% more damage, and every tower sees them from then on.', cost: 85, set: { targets: 3, damage: 5, exposes: true, mark: { more: 0.75, time: 6 } } },
          { name: 'The Planning Wall', desc: 'Everyone in range gets a note, and takes double damage from every tower.', cost: 190, set: { everyone: true, damage: 9, interval: 1.2, range: 3.7, mark: { more: 1, time: 6 } } },
        ],
      },
      {
        name: 'Super sticky',
        quote: 'You have something on your shoe.',
        models: [
          { name: 'Super Sticky', desc: 'On the soles of their shoes: 40% slower for 3 seconds.', cost: 45, set: { damage: 3, slow: { mult: 0.6, time: 3 } } },
          { name: 'Both Shoes', desc: 'Three people at a time, and they walk at less than half speed.', cost: 80, set: { targets: 3, damage: 6, slow: { mult: 0.45, time: 4 } } },
          { name: 'Head to Toe', desc: 'Five people at a time are covered in notes: they stand still for nearly a second, then shuffle on.', cost: 185, set: { targets: 5, damage: 11, interval: 1.2, hold: 0.9, slow: { mult: 0.35, time: 5 }, range: 3.4 } },
        ],
      },
    ],
  },
  wetfloor: {
    id: 'wetfloor',
    name: 'Wet Floor Sign',
    flavour: 'Caution.',
    verb: 'Mops a stretch of walkway. Whoever steps in the puddle goes down, with or without a box, and needs a moment to get up. A puddle is good for five people.',
    short: 'Water on the walkway. People slip.',
    role: 'trap',
    damageClass: 'physical',
    unlockLevel: 4,
    cost: 22,
    base: { range: 2, interval: 2, damage: 1.6, hold: 0.25, steps: 5, wet: 22, past: true },
    better: { name: 'Mop and Bucket', desc: '2.5 damage, and a puddle is good for eight people.', cost: 22, set: { damage: 2.5, steps: 8 } },
    lines: [
      {
        name: 'Slippery',
        quote: 'It was fine a minute ago.',
        models: [
          { name: 'Green Soap', desc: '5 damage, and they slide back more than half a tile.', cost: 55, set: { damage: 5, push: 0.6 } },
          { name: 'Floor Polisher', desc: 'Two puddles at a time, 8 damage, a whole tile back.', cost: 95, set: { damage: 8, push: 1, puddles: 2, range: 2.3 } },
          { name: 'Freshly Waxed', desc: 'Three at a time, good for 16 people, 16 damage and a tile and a half back.', cost: 205, set: { damage: 16, push: 1.6, puddles: 3, steps: 16, interval: 1.5, range: 2.6 } },
        ],
      },
      {
        name: 'Loose wires',
        quote: 'Who put a plug there?',
        models: [
          { name: 'Extension Cord', desc: 'There is a plug in the puddle: 7 damage.', cost: 55, set: { damage: 7, hold: 0.4 } },
          { name: 'Socket Tower', desc: '15 damage, and everyone standing close gets the same shock.', cost: 100, set: { damage: 15, aoe: 0.9 } },
          { name: 'Short Circuit', desc: 'Two puddles at a time. 32 damage in a wider circle, and they stand there for 0.8 seconds.', cost: 215, set: { damage: 32, aoe: 1.3, hold: 0.8, puddles: 2, range: 2.4 } },
        ],
      },
    ],
  },
  bin: {
    id: 'bin',
    name: 'Paper Bin',
    flavour: 'Read it. Filed it.',
    verb: 'Lobs crumpled paper over walls and people to a place you choose, anywhere on the floor. Everyone close to where it lands gets hit. Paper bounces off boxes.',
    short: 'Throws paper. You choose where it lands.',
    role: 'mortar',
    damageClass: 'physical',
    unlockLevel: 4,
    cost: 26,
    base: { range: 99, global: true, interval: 2.5, damage: 20, aoe: 1.2 },
    better: { name: 'Full Bin', desc: '32 damage in a wider circle.', cost: 24, set: { damage: 32, aoe: 1.3 } },
    lines: [
      {
        name: 'Bigger things',
        quote: 'That was not paper.',
        models: [
          { name: 'Phone Books', desc: 'Throws phone books: 68 damage, and they go through any box.', cost: 60, set: { damage: 68, breaks: true } },
          { name: 'Typewriters', desc: 'Throws typewriters: 155 damage, and whoever is hit sits down for half a second.', cost: 100, set: { damage: 155, aoe: 1.4, hold: 0.5 } },
          { name: 'The Office Safe', desc: 'Throws the safe: 620 damage, half more against bosses, and a second to get up.', cost: 230, set: { damage: 620, aoe: 1.7, interval: 3, hold: 1, boss: 1.5 } },
        ],
      },
      {
        name: 'More paper',
        quote: 'The paperless office is coming any day now.',
        models: [
          { name: 'Three at Once', desc: 'Three balls that land around the place you picked, 24 damage each.', cost: 55, set: { spots: 3, scatter: 0.8, damage: 24 } },
          { name: 'Overflow', desc: 'Four balls, and the paper stays lying there for 4 seconds: people wade through it at half speed.', cost: 100, set: { spots: 4, scatter: 0.9, damage: 26, litter: { time: 4, mult: 0.5, dps: 4 } } },
          { name: 'Paper Avalanche', desc: 'Eight balls every 2 seconds, and paper up to their knees.', cost: 220, set: { spots: 8, scatter: 1.4, damage: 30, interval: 2, litter: { time: 5, mult: 0.4, dps: 12 } } },
        ],
      },
    ],
  },
  shredder: {
    id: 'shredder',
    name: 'Paper Shredder',
    flavour: 'Was that the original?',
    verb: 'Pulls the papers out of the hands of whoever is close and eats them, without a break. A box goes three times as fast.',
    short: 'Eats boxes. Works close by.',
    role: 'shred',
    damageClass: 'physical',
    unlockLevel: 5,
    cost: 26,
    base: { range: 1.7, dot: 11, breaks: true, boxes: 3 },
    better: { name: 'Sharper Teeth', desc: '19 damage a second.', cost: 24, set: { dot: 19 } },
    lines: [
      {
        name: 'Confetti',
        quote: 'Happy fiscal year!',
        models: [
          { name: 'Cross-Cut', desc: '32 a second, and whoever is done goes up in confetti: 22 damage for everyone close.', cost: 60, set: { dot: 32, burst: { damage: 22, r: 1.2 } } },
          { name: 'Party Shredder', desc: '62 a second, and the confetti does 60 damage.', cost: 100, set: { dot: 62, burst: { damage: 60, r: 1.4 } } },
          { name: 'Ticker Tape', desc: 'Three people at a time, 130 a second each, and confetti for 200 damage in a wide circle.', cost: 220, set: { dot: 130, targets: 3, burst: { damage: 200, r: 1.9 }, range: 2.1 } },
        ],
      },
      {
        name: 'Industrial',
        quote: 'Mind your tie.',
        models: [
          { name: 'Wide Slot', desc: 'Two people at a time, 23 a second each.', cost: 55, set: { targets: 2, dot: 23 } },
          { name: 'Archive Shredder', desc: 'Three at a time, 40 a second. It pulls: everyone close by walks a quarter slower.', cost: 100, set: { targets: 3, dot: 40, drag: 0.75 } },
          { name: 'The Disposal Unit', desc: 'Six at a time, 66 a second, and nobody close by gets past at more than half speed.', cost: 220, set: { targets: 6, dot: 66, drag: 0.5, range: 2.2 } },
        ],
      },
    ],
  },
  chair: {
    id: 'chair',
    name: 'Office Chair',
    flavour: 'Wheeeee.',
    verb: 'Rolls down a straight lane and bumps into everyone in it, eight people a run. You decide which way it goes. One each.',
    short: 'Rolls through everyone in a line.',
    role: 'chair',
    damageClass: 'physical',
    unlockLevel: 5,
    special: true,
    cost: 45,
    base: { range: 5, interval: 1.6, damage: 30, bumps: 8, roll: 6, breaks: true, wide: 0.5 },
    better: { name: 'New Wheels', desc: '50 damage, 12 people a run.', cost: 35, set: { damage: 50, bumps: 12 } },
    lines: [
      {
        name: 'Executive',
        quote: 'Genuine leather. Allegedly.',
        models: [
          { name: 'Executive Chair', desc: '85 damage, and it knocks people back half a tile.', cost: 70, set: { damage: 85, push: 0.5 } },
          { name: 'Leather Recliner', desc: '220 damage, half more against bosses.', cost: 125, set: { damage: 220, boss: 1.5, wide: 0.65 } },
          { name: 'The Chairman', desc: '620 damage, double against bosses, in a lane twice as wide. Everybody it hits goes back more than a tile.', cost: 250, set: { damage: 620, boss: 2, wide: 1, push: 1.2, bumps: 20 } },
        ],
      },
      {
        name: 'Chair race',
        quote: 'Accounting is ahead by a lamp.',
        models: [
          { name: 'Swivel Chair', desc: 'Hits people on the way back too, 50 damage.', cost: 70, set: { both: true, damage: 50, interval: 1, bumps: 20 } },
          { name: 'Racing Stripes', desc: 'Nearly twice as fast, 56 damage.', cost: 115, set: { roll: 10, damage: 56, interval: 0.5, bumps: 40 } },
          { name: 'The Grand Prix', desc: 'Never stops: up and down, 84 damage for everyone, both ways.', cost: 235, set: { roll: 13, damage: 84, interval: 0.05, bumps: 99, wide: 0.7, range: 6 } },
        ],
      },
    ],
  },
  phone: {
    id: 'phone',
    name: 'Telephone',
    flavour: 'It is for you.',
    verb: 'Calls somebody, wherever they are. They stop to pick up, and then you have them on the line. With a box in your arms you cannot answer.',
    short: 'Calls one person, anywhere.',
    role: 'shoot',
    damageClass: 'digital',
    unlockLevel: 6,
    cost: 28,
    base: { range: 99, global: true, calls: true, interval: 3, damage: 12, hold: 0.4 },
    better: { name: 'Speed Dial', desc: 'A call every 2.2 seconds, 13 damage.', cost: 26, set: { interval: 2.2, damage: 13 } },
    lines: [
      {
        name: 'Please hold',
        quote: 'Your call is important to us.',
        models: [
          { name: 'On Hold', desc: 'They stand there for 1.4 seconds, waiting.', cost: 55, set: { hold: 1.4, damage: 21 } },
          { name: 'Hold Music', desc: 'Two calls at once, 2 seconds each. They take half more damage while they listen.', cost: 100, set: { targets: 2, hold: 2, held: 1.5, damage: 28 } },
          { name: 'The Switchboard', desc: 'Six calls at once, 40 damage. Everybody on hold takes double damage.', cost: 220, set: { targets: 6, hold: 2.2, held: 2, damage: 40 } },
        ],
      },
      {
        name: 'Direct line',
        quote: 'He is in a meeting. Shall I put you through?',
        models: [
          { name: 'Direct Line', desc: '34 damage, double against bosses. What is left over goes to the next person.', cost: 60, set: { damage: 34, boss: 2, through: true } },
          { name: 'Long Distance', desc: '85 damage, double against bosses. What is left over goes to the next person.', cost: 105, set: { damage: 85 } },
          { name: 'The Red Phone', desc: '300 damage, and two and a half times that against bosses. One call can clear a whole corridor.', cost: 235, set: { damage: 300, boss: 2.5, interval: 2.4 } },
        ],
      },
    ],
  },
  fan: {
    id: 'fan',
    name: 'Desk Fan',
    flavour: 'Is it warm in here?',
    verb: 'Blows down a lane you choose. Whoever walks into the wind goes at less than half speed. It clears smoke too.',
    short: 'Blows. People walk much slower.',
    role: 'fan',
    damageClass: 'physical',
    unlockLevel: 7,
    cost: 26,
    base: { range: 4, headwind: 0.45, dot: 0.8 },
    better: { name: 'Three Speeds', desc: 'Blows a tile further, and harder.', cost: 24, set: { range: 5, headwind: 0.36, dot: 1.8 } },
    lines: [
      {
        name: 'Storm',
        quote: 'Hold on to your badge.',
        models: [
          { name: 'Floor Fan', desc: 'A gust every 5 seconds blows everyone more than a tile back.', cost: 55, set: { gust: { every: 5, tiles: 1.2 }, dot: 3 } },
          { name: 'Wind Machine', desc: 'A gust every 4 seconds, two tiles back. Into the wind they walk at a quarter of their speed.', cost: 100, set: { gust: { every: 4, tiles: 2 }, headwind: 0.25, range: 6, dot: 5 } },
          { name: 'The Hurricane', desc: 'Blows in all four directions, with a gust every 3.5 seconds.', cost: 215, set: { around: true, gust: { every: 3.5, tiles: 2.4 }, headwind: 0.18, dot: 11 } },
        ],
      },
      {
        name: 'Paper storm',
        quote: 'That was in order.',
        models: [
          { name: 'Loose Papers', desc: 'Somebody left a pile in front of it: 7 damage a second in the wind.', cost: 55, set: { dot: 7 } },
          { name: 'Quarterly Figures', desc: '18 damage a second, a tile further.', cost: 100, set: { dot: 18, range: 6 } },
          { name: 'The Archive, Airborne', desc: '55 damage a second for everyone in the lane, and they take 30% more from other towers.', cost: 220, set: { dot: 55, headwind: 0.3, mark: { more: 0.3, time: 0.5 } } },
        ],
      },
    ],
  },
  lamp: {
    id: 'lamp',
    name: 'Desk Lamp',
    flavour: 'Can you come back when it is dark?',
    verb: 'Shines in somebody\'s face, and it gets hotter the longer they stand in it. A box does not help. Everything next to it sees who is hiding, and reaches further.',
    short: 'Gets hotter and hotter. Finds people who hide.',
    neighbour: 'Towers next to it see who is hiding.',
    role: 'beam',
    damageClass: 'physical',
    unlockLevel: 8,
    cost: 32,
    base: { range: 3.6, dot: 4, ramp: 0.7, heat: 5, past: true, sees: true, near: { sees: true, range: 1.1 } },
    better: { name: '100 Watt', desc: '6.5 damage a second to begin with, and it reaches a bit further.', cost: 30, set: { dot: 6.5, range: 3.9 } },
    lines: [
      {
        name: 'Third degree',
        quote: 'Where were you on Friday at 4:55?',
        models: [
          { name: 'Interrogation Lamp', desc: '11 a second, and whoever is in the light walks 40% slower.', cost: 60, set: { dot: 11, slow: { mult: 0.6, time: 0.3 } } },
          { name: 'Studio Lamp', desc: '20 a second, up to six times as hot, half more against bosses.', cost: 105, set: { dot: 20, heat: 6, boss: 1.5 } },
          { name: 'The Spotlight', desc: '46 a second, up to eight times as hot, double against bosses. Everyone in range is seen by every tower.', cost: 230, set: { dot: 46, heat: 8, ramp: 1.1, boss: 2, reveals: true, range: 4.4 } },
        ],
      },
      {
        name: 'More light',
        quote: 'Who needs a window?',
        models: [
          { name: 'Twin Lamp', desc: 'Shines on two people at once, 7 a second each.', cost: 55, set: { targets: 2, dot: 7 } },
          { name: 'Four Arms', desc: 'Four people at once, 9 a second each.', cost: 100, set: { targets: 4, dot: 9 } },
          { name: 'The Ceiling', desc: 'A whole office ceiling of lights: eight people at once, 13 a second each. Towers next to it reach a fifth further.', cost: 230, set: { targets: 8, dot: 13, range: 4.6, near: { sees: true, range: 1.2 } } },
        ],
      },
    ],
  },
  cooler: {
    id: 'cooler',
    name: 'Water Cooler',
    flavour: 'So, did you hear about Marketing?',
    verb: 'Nobody walks past a water cooler. People stop for a chat until the bottle is empty, and then somebody has to put a new one on. Big shots drink faster. One each.',
    short: 'People stop here for a drink.',
    role: 'lure',
    unlockLevel: 9,
    special: true,
    cost: 48,
    base: { range: 2, water: 80, fill: 9 },
    better: { name: 'Full Bottle', desc: 'Half again as much water.', cost: 38, set: { water: 125 } },
    lines: [
      {
        name: 'Gossip',
        quote: 'You did not hear this from me.',
        models: [
          { name: 'Office Gossip', desc: 'Whoever stands there talking takes half more damage.', cost: 70, set: { held: 1.5, water: 150 } },
          { name: 'Did You Hear', desc: 'Double damage, and the talk itself takes 6 a second.', cost: 120, set: { held: 2, dot: 6, water: 190 } },
          { name: 'The Scandal', desc: 'Everybody has to hear this: a wider circle, two and a half times the damage, and 22 a second.', cost: 235, set: { held: 2.5, dot: 22, water: 260, range: 2.5 } },
        ],
      },
      {
        name: 'Free drinks',
        quote: 'It is somebody\'s birthday. Probably.',
        models: [
          { name: 'Two Taps', desc: 'A lot more water, and a new bottle after 7 seconds.', cost: 70, set: { water: 220, fill: 7 } },
          { name: 'Lemonade', desc: 'Afterwards they walk 40% slower for 5 seconds. It sloshes.', cost: 115, set: { water: 330, slow: { mult: 0.6, time: 5 } } },
          { name: 'The Punch Bowl', desc: 'Holds enough for the whole building, and after it people walk at a third of their speed.', cost: 235, set: { water: 650, fill: 6, range: 2.5, slow: { mult: 0.34, time: 6 } } },
        ],
      },
    ],
  },
  calendar: {
    id: 'calendar',
    name: 'Calendar',
    flavour: 'Can we do this next week?',
    verb: 'Every 6 seconds it gives somebody close by another date. They turn round and walk back to the door. Nobody falls for it more than twice, and a boss only goes back four tiles.',
    short: 'Sends people back to the door.',
    role: 'recall',
    unlockLevel: 10,
    cost: 30,
    base: { range: 2.6, interval: 6, back: 4 },
    better: { name: 'Fully Booked', desc: 'Another date every 4.5 seconds, and it reaches further.', cost: 28, set: { interval: 4.5, range: 2.9 } },
    lines: [
      {
        name: 'Another time',
        quote: 'Let me check. No.',
        models: [
          { name: 'Next Week', desc: 'Two people at a time, and they come back 25% slower.', cost: 60, set: { targets: 2, back: 5, nap: { mult: 0.75, time: 14 } } },
          { name: 'Next Quarter', desc: 'Three people at a time, every 4 seconds, and a lot further back.', cost: 105, set: { targets: 3, interval: 4, back: 7 } },
          { name: 'Next Year', desc: 'Five people every 3.5 seconds, and on the way they forget half of what they wanted.', cost: 220, set: { targets: 5, interval: 3.5, forget: 0.5, back: 9, range: 3.3 } },
        ],
      },
      {
        name: 'Meetings',
        quote: 'This could have been an e-mail.',
        models: [
          { name: 'Stand-Up', desc: 'Every time, everyone else in range has a meeting: they stand still for 2 seconds.', cost: 60, set: { meet: 2 } },
          { name: 'Weekly Meeting', desc: '2.5 seconds, and people in a meeting take 50% more damage.', cost: 100, set: { meet: 2.5, mark: { more: 0.5, time: 3 } } },
          { name: 'The All-Hands', desc: 'A wide circle, 3 seconds, 80% more damage.', cost: 220, set: { meet: 3, mark: { more: 0.8, time: 3.5 }, range: 3.8 } },
        ],
      },
    ],
  },
  copier: {
    id: 'copier',
    name: 'Copier',
    flavour: 'PC LOAD LETTER.',
    verb: 'Copies the tower it faces and does exactly what that one does, at 60% strength. Order a better original and the copy gets better too. It does not copy coffee, specials or another copier.',
    short: 'Does the same as the tower next to it.',
    role: 'copy',
    unlockLevel: 11,
    cost: 34,
    base: { range: 1.5, share: 0.6 },
    better: { name: 'Fresh Toner', desc: 'Copies at 75% strength.', cost: 28, set: { share: 0.75 } },
    lines: [
      {
        name: 'Enlarge',
        quote: 'It says cyan. It is black and white.',
        models: [
          { name: 'Colour Copies', desc: 'As good as the original.', cost: 70, set: { share: 1 } },
          { name: 'Enlarger', desc: 'Copies at 140% strength.', cost: 115, set: { share: 1.4 } },
          { name: 'Better Than the Original', desc: 'Copies at twice the strength.', cost: 235, set: { share: 2 } },
        ],
      },
      {
        name: 'Print shop',
        quote: 'Tray 2 is empty. It is always tray 2.',
        models: [
          { name: 'User Manuals', desc: 'Towers next to it hit 20% harder, and better models cost 10% less there.', cost: 70, set: { near: { damage: 1.2, discount: 0.1 } } },
          { name: 'Print Shop', desc: 'Towers next to it hit 35% harder. Copies at 90%.', cost: 115, set: { share: 0.9, near: { damage: 1.35, discount: 0.15 } } },
          { name: 'The Engineer Stays', desc: 'Towers next to it hit 70% harder and work 15% faster. Copies at 120%.', cost: 230, set: { share: 1.2, near: { damage: 1.7, speed: 0.85, discount: 0.2 } } },
        ],
      },
    ],
  },
};

/** The models of a tower up to and including this one, in the order you order them. */
export function models(def: TowerDef, lv: number, line: Line): ModelDef[] {
  const out: ModelDef[] = [];
  if (lv >= 2) out.push(def.better);
  if (lv >= FORK && line) out.push(...def.lines[line - 1].models.slice(0, lv - 2));
  return out;
}

/** What you get when you order the next one. At the fork `line` says which. Null when there is nothing left. */
export function nextModel(def: TowerDef, lv: number, line: Line): ModelDef | null {
  if (lv >= TOP) return null;
  if (lv === 1) return def.better;
  return line ? def.lines[line - 1].models[lv - 2] : null;
}

/** What it is called now. */
export function modelName(def: TowerDef, lv: number, line: Line): string {
  return models(def, lv, line).at(-1)?.name ?? def.name;
}

/** `1`, `2`, `a3` … `b5`: how a model is called in the files, the saves and the reports. */
export const modelKey = (lv: number, line: Line): string => (lv < FORK ? String(lv) : `${line === 2 ? 'b' : 'a'}${lv}`);

/** Unlock order, which is also the order of the keys. */
export const TOWER_ORDER: readonly string[] = [
  'coffee', 'stapler', 'computer', 'headphones', 'stamp', 'notes', 'wetfloor', 'bin',
  'shredder', 'phone', 'fan', 'lamp', 'calendar', 'copier', 'chair', 'cooler',
];
