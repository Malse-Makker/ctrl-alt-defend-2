// Towers are things from an office, and each of them does what that thing does in a real office,
// only far too well (docs/ONTWERP.md). Distances are tiles, intervals are seconds.
//
// Upgrades: three paths of four tiers. A path is a part of the thing, an upgrade is something you can
// see on it. One path may go to tier 4, a second to tier 2, the third stays shut (4-2-0, 2-0-4 ...).
// Tier 3 makes the tower do something new, tier 4 overdoes it.
//
// BALANCE RULE: damage per Coffee rises the further you upgrade, so investing in one tower beats
// buying a second copy. Range barely grows, so a second tower is still needed to cover a second
// stretch of the floor.

/** DIGITAL has a line or a chip in it. Everything else is PHYSICAL. */
export type DamageClass = 'digital' | 'physical';
/**
 * damage: shoots. pulse: everyone in range stops to listen. zone: works on everyone standing in it.
 * trap: drops piles on the walkway that hit whoever walks over them. drawer: slams open along a short
 * lane. cake: puts something on the walkway nobody walks past. chair: rolls down a straight lane and
 * back. mortar: lobs at a tile the player picks, over everything in between. queue: people take a
 * number and wait. cord: a line across the floor that catches people. fan: wind along a lane. beam: a
 * light that heats up on one person. copy: does what the tower it faces does.
 */
export type TowerRole = 'economy' | 'damage' | 'pulse' | 'zone' | 'trap' | 'drawer' | 'cake' | 'chair' | 'mortar' | 'queue' | 'cord' | 'fan' | 'beam' | 'copy';
export type TargetMode = 'first' | 'last' | 'closest' | 'farthest' | 'strongest' | 'weakest';
export type Tiers = [number, number, number];

export const MAX_TIER = 4;
/** The second path may go this far once another path is past it. */
export const SECOND_PATH_MAX = 2;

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

/** Thumbtacks do not aim: the mode picks which part of the walkway in range gets the piles. */
export const TRAP_TARGET_MODES: readonly TargetMode[] = ['first', 'last', 'closest', 'farthest', 'strongest'];

export const TRAP_TARGET_LABELS: Partial<Record<TargetMode, string>> = {
  first: 'Near desk',
  last: 'Near door',
  closest: 'Close by',
  farthest: 'Far out',
  strongest: 'Anywhere',
};

export const TRAP_TARGET_HELP: Partial<Record<TargetMode, string>> = {
  first: 'Piles land on the stretch of its range closest to your desk.',
  last: 'Piles land on the stretch of its range closest to the door.',
  closest: 'Piles land right next to it.',
  farthest: 'Piles land as far away as it reaches.',
  strongest: 'Piles land anywhere in range.',
};

/** What an upgrade changes. Adds are applied before multipliers; later tiers stack on earlier ones. */
export interface Effect {
  damageAdd?: number;
  damageMult?: number;
  intervalMult?: number;
  rangeMult?: number;
  /** Extra tiles: for lanes, wind and strips. */
  rangeAdd?: number;
  targetsAdd?: number;
  /** Extra colleagues hit who stand right behind the target. */
  splash?: number;
  /** The mail is passed on to this many more people. */
  bounce?: number;
  /** And jumps this much further. */
  bounceRangeMult?: number;
  /** Everyone within this distance of the target is hit too (highest counts), and a wider circle. */
  aoe?: number;
  aoeMult?: number;
  /** Hits everyone in range at once, and nobody needs to pass it on. */
  everyone?: boolean;
  seesHidden?: boolean;
  /** Whoever it hits stays visible to every tower from then on. */
  exposes?: boolean;
  /** Smashes boxes: for things that are heavy enough. */
  breaksBoxes?: boolean;
  /** Damage multiplier against bosses (the highest one owned counts). */
  bossMult?: number;
  /** Pushes colleagues back this many tiles (bosses a fifth; highest counts). */
  knockback?: number;
  /** Each hit stops the target for this long (bosses resist). */
  stunOnHit?: number;
  /** Each hit slows the target for a moment. */
  slowOnHit?: { mult: number; time: number };
  /** Whoever it holds up takes this much more damage from everything (2 = double). */
  stunnedTakes?: number;
  /** Coffee for every colleague this tower deals with. */
  killCoffee?: number;
  // The Coffee Machine
  coffeeAdd?: number;
  coffeeMult?: number;
  /** Coffee at the start of every wave, for the owner. */
  waveIncome?: number;
  /** Brewing goes into a tin with interest instead of straight to you. claimBonus: emptying it pays this share on top. */
  bank?: { interest: number; cap: number; perWave: number; claimAll?: boolean; claimBonus?: number };
  /** Everyone who walks past takes one cup: they stop to drink it, and then it kicks in. */
  serve?: { stop: number; slow: number; time: number };
  // The Loudspeaker
  /** Everyone in range stops for this many seconds (highest counts). */
  stun?: number;
  /** Listeners take this much extra damage from every hit. */
  vulnerableAdd?: number;
  /** A tune that sticks: damage a second for this long, and it jumps to whoever they walk next to. */
  worm?: { dps: number; time: number };
  /** The IT Guy cannot switch this tower off, or any tower in its range. */
  battery?: boolean;
  // The Microwave
  dotAdd?: number;
  dotMult?: number;
  /** The smell stays in their clothes this long, and rubs off on whoever they walk next to. */
  clothes?: number;
  /** Something goes off inside every few seconds: a hit for everyone in range. */
  pop?: { every: number; damage: number; stun?: number };
  // Thumbtacks
  /** More tacks in every pile: each tack hits one colleague. */
  pierceAdd?: number;
  pileLifeMult?: number;
  /** Extra piles per drop. */
  pilesAdd?: number;
  // The Filing Cabinet
  /** Drawers on this many sides. */
  sides?: 2 | 4;
  // The cake
  slicesAdd?: number;
  slicesMult?: number;
  cakeTimeAdd?: number;
  /** Damage a second for whoever is eating (highest counts). */
  candles?: number;
  /** When it is finished it goes off: damage for everyone close by (highest counts). */
  bang?: number;
  // The catapult
  /** Two shots, one after the other. The cake: two cakes. */
  double?: boolean;
  /** The impact leaves a scalding puddle: damage per second for this many seconds (highest counts). */
  crater?: { time: number; dps: number };
  // The office chair
  bumpsAdd?: number;
  bumpsMult?: number;
  speedMult?: number;
  /** It also hits colleagues on the way back. */
  rollBack?: boolean;
  /** Half the width of its lane (highest counts). */
  wide?: number;
  // Take a Number
  seatsAdd?: number;
  /** After this many seconds somebody has to take a new number. */
  again?: number;
  // The Tape Dispenser
  rearmMult?: number;
  /** When one sticks, everyone this close to the strip is hit too. */
  party?: number;
  /** A strip also runs to the owner's other dispensers this close. */
  network?: number;
  // The Desk Fan
  /** Walking into the wind goes at this speed (lowest counts). */
  headwind?: number;
  gust?: { every: number; tiles: number };
  allRound?: boolean;
  // The Desk Lamp
  rampMult?: number;
  heatMax?: number;
  /** The share of the heat it keeps when it moves on to somebody else (highest counts). */
  heatKept?: number;
  // The Copier
  shareAdd?: number;
  // For the towers in its range (the best one around counts)
  /** They deal this much more damage (1.15 = +15%). */
  auraDamage?: number;
  /** Their upgrades cost this share less (0.15 = 15% off). */
  discount?: number;
  /** The DIGITAL ones fire this much faster (0.8 = 20% shorter reload). */
  buffDigital?: number;
}

export interface UpgradeDef {
  name: string;
  /** What it does, in one plain line. */
  desc: string;
  cost: number;
  effect: Effect;
}

export interface PathDef {
  name: string;
  quote: string;
  tiers: readonly [UpgradeDef, UpgradeDef, UpgradeDef, UpgradeDef];
}

export interface TowerBase {
  cost: number;
  range: number;
  damage?: number;
  interval?: number;
  /** Reaches the whole floor. */
  global?: boolean;
  /** Needs no view of anybody: it calls them. */
  calls?: boolean;
  /** A box is no help against it: a smell, a light in your face, something under your shoe. */
  pastBox?: boolean;
  /** Smashes it. */
  breaksBoxes?: boolean;
  /** People the first one passes it on to. */
  bounce?: number;
  /** The circle around the place where it lands. */
  aoe?: number;
  stunOnHit?: number;
  knockback?: number;
  coffeeAmount?: number;
  coffeeInterval?: number;
  /** Loudspeaker: everyone in range stops this long. */
  stun?: number;
  /** Damage per second for everyone inside, in the wind or in the light. */
  dot?: number;
  /** Trap: tacks per pile, and how long a pile stays on the floor. */
  pierce?: number;
  pileLife?: number;
  /** Take a Number: how many can wait. */
  seats?: number;
  /** Tape: the strip leaves people alone for this long after. */
  rearm?: number;
  /** Desk Fan: the speed of somebody walking into the wind. */
  headwind?: number;
  /** Desk Lamp: heat gained per second (1 = base damage again), and the most it gets. */
  ramp?: number;
  heatMax?: number;
  /** Copier: how strong the copy is. */
  share?: number;
  /** Cake: slices, and how long it stays. */
  slices?: number;
  cakeTime?: number;
  /** Office chair: how many people it bumps into per run, and how fast it rolls (tiles/s). */
  bumps?: number;
  rollSpeed?: number;
}

export interface TowerDef {
  id: string;
  name: string;
  flavour: string;
  /** What it does, and why that stops anybody. */
  verb: string;
  /** The briefing and the shop strip: what it does in a few words. */
  short: string;
  role: TowerRole;
  damageClass?: DamageClass;
  unlockLevel: number;
  base: TowerBase;
  paths: readonly [PathDef, PathDef, PathDef];
  /** A special: everyone gets one of these at most. */
  special?: boolean;
}

export const TOWERS: Record<string, TowerDef> = {
  coffee: {
    id: 'coffee',
    name: 'Coffee Machine',
    flavour: "It's something.",
    verb: 'Makes Coffee every 5 seconds once the day has started. Stops nobody.',
    short: 'Brews Coffee every few seconds. Stops nobody.',
    role: 'economy',
    unlockLevel: 1,
    base: { cost: 20, range: 2.5, coffeeAmount: 1, coffeeInterval: 5 },
    paths: [
      {
        name: 'BEANS',
        quote: "Aaah, that's better.",
        tiers: [
          { name: 'Bigger Pot', desc: '+1 Coffee per brew.', cost: 15, effect: { coffeeAdd: 1 } },
          { name: 'Second Spout', desc: 'Brews 25% faster.', cost: 20, effect: { intervalMult: 0.8 } },
          { name: 'Espresso Machine', desc: 'Twice the Coffee per brew, and 5 at the start of every wave.', cost: 60, effect: { coffeeMult: 2, waveIncome: 5 } },
          { name: 'Roastery', desc: 'Twice the Coffee again.', cost: 170, effect: { coffeeMult: 2 } },
        ],
      },
      {
        name: 'COFFEE FUND',
        quote: 'Everybody pays in. Nobody admits how much.',
        tiers: [
          { name: 'Coffee Tin', desc: 'Coffee goes into a tin instead: +3 and 10% interest every wave, up to 60. You empty it yourself.', cost: 25, effect: { bank: { interest: 0.1, cap: 60, perWave: 3 } } },
          { name: 'Cash Box', desc: 'The tin holds 140 and gets +5 and 15% interest every wave.', cost: 30, effect: { bank: { interest: 0.15, cap: 140, perWave: 5 } } },
          { name: 'Safe', desc: 'It holds 300 and gets +8 and 20% interest. Emptying it pays a quarter extra.', cost: 45, effect: { bank: { interest: 0.2, cap: 300, perWave: 8, claimBonus: 0.25 } } },
          { name: 'Vault', desc: 'It holds 700 and gets +12 and 25% interest. Emptying one empties all of yours, a quarter extra.', cost: 120, effect: { bank: { interest: 0.25, cap: 700, perWave: 12, claimAll: true, claimBonus: 0.25 } } },
        ],
      },
      {
        name: 'DECAF',
        quote: 'Do not tell them.',
        tiers: [
          { name: 'Paper Cups', desc: 'Everyone who walks past takes a cup, once, and stops half a second to drink it.', cost: 14, effect: { serve: { stop: 0.5, slow: 0.85, time: 2 } } },
          { name: 'Decaf', desc: 'They walk 30% slower for 4 seconds after it.', cost: 24, effect: { serve: { stop: 0.7, slow: 0.7, time: 4 }, rangeMult: 1.1 } },
          { name: 'Warm Milk', desc: 'They stop a whole second, and walk at half speed for 6 seconds after it.', cost: 60, effect: { serve: { stop: 1, slow: 0.5, time: 6 } } },
          { name: 'Camomile', desc: 'They doze off for 2.5 seconds, take double damage while they do, and shuffle on for 9 seconds.', cost: 160, effect: { serve: { stop: 2.5, slow: 0.4, time: 9 }, stunnedTakes: 2, rangeMult: 1.2 } },
        ],
      },
    ],
  },
  stapler: {
    id: 'stapler',
    name: 'Stapler',
    flavour: 'Who took my stapler?',
    verb: 'Shoots staples at one person at a time. Cheap, quick and steady. Staples bounce off boxes.',
    short: 'Staples one person at a time. Cheap and quick.',
    role: 'damage',
    damageClass: 'physical',
    unlockLevel: 1,
    base: { cost: 14, range: 3.2, interval: 0.45, damage: 1.4 },
    paths: [
      {
        name: 'STAPLES',
        quote: 'Ow. That actually stung.',
        tiers: [
          { name: 'Longer Staples', desc: '+1 damage per staple.', cost: 12, effect: { damageAdd: 1 } },
          { name: 'Steel Staples', desc: '+1 damage, and the staple goes through into whoever walks right behind.', cost: 18, effect: { damageAdd: 1, splash: 1 } },
          { name: 'Heavy Duty Stapler', desc: '+4 damage, and it goes straight through boxes.', cost: 55, effect: { damageAdd: 4, breaksBoxes: true } },
          { name: 'Nail Gun', desc: '+13 damage, through two people behind the first.', cost: 150, effect: { damageAdd: 13, splash: 1 } },
        ],
      },
      {
        name: 'SPRING',
        quote: 'Clack clack clack clack.',
        tiers: [
          { name: 'New Spring', desc: 'Staples half again as fast.', cost: 7, effect: { intervalMult: 0.65 } },
          { name: 'Double Spring', desc: 'Staples half again as fast, again.', cost: 12, effect: { intervalMult: 0.65 } },
          { name: 'Electric Stapler', desc: '+1 damage, and it staples two people at a time.', cost: 60, effect: { damageAdd: 1, targetsAdd: 1 } },
          { name: 'Binding Machine', desc: '+1 damage. Five people at a time, and a third faster.', cost: 150, effect: { damageAdd: 1, targetsAdd: 3, intervalMult: 0.75 } },
        ],
      },
      {
        name: 'ARM',
        quote: 'Hold still. This is for the file.',
        tiers: [
          { name: 'Long Arm', desc: 'Reaches 20% further.', cost: 8, effect: { rangeMult: 1.2 } },
          { name: 'Reading Glasses', desc: 'Reaches 10% further, and sees who is hiding behind a plant.', cost: 15, effect: { rangeMult: 1.1, seesHidden: true } },
          { name: 'Trouser Staples', desc: '+2 damage. It staples trouser legs together: they walk 40% slower. Double damage to bosses.', cost: 45, effect: { damageAdd: 2, slowOnHit: { mult: 0.6, time: 1.2 }, bossMult: 2 } },
          { name: 'Carpet Stapler', desc: '+8 damage. It staples their shoes to the carpet for a moment. Four times the damage to bosses.', cost: 120, effect: { damageAdd: 8, stunOnHit: 0.25, bossMult: 4 } },
        ],
      },
    ],
  },
  computer: {
    id: 'computer',
    name: 'Computer',
    flavour: 'You have mail.',
    verb: 'Mails somebody, and that person passes it on to the next. Nobody reads mail with a box in their hands.',
    short: 'Mails one person, who passes it on to the next.',
    role: 'damage',
    damageClass: 'digital',
    unlockLevel: 2,
    base: { cost: 20, range: 3.3, interval: 1.1, damage: 3, bounce: 1 },
    paths: [
      {
        name: 'ATTACHMENTS',
        quote: 'Please find attached.',
        tiers: [
          { name: 'Attachment', desc: '+2 damage per mail.', cost: 13, effect: { damageAdd: 2 } },
          { name: 'Spreadsheet', desc: '+4 damage per mail.', cost: 24, effect: { damageAdd: 4 } },
          { name: 'Forty Slides', desc: '+12 damage, and everyone who gets it stops for a moment to open it.', cost: 70, effect: { damageAdd: 12, stunOnHit: 0.4 } },
          { name: 'Reply Needed Today', desc: '+45 damage, and bosses take double.', cost: 185, effect: { damageAdd: 45, bossMult: 2 } },
        ],
      },
      {
        name: 'MAILING LIST',
        quote: 'Please take me off this thread.',
        tiers: [
          { name: 'Cc', desc: 'Every mail is passed on to one more person.', cost: 12, effect: { bounce: 1 } },
          { name: 'Fwd: Fwd: Fwd:', desc: 'Passed on to three more, and it travels further.', cost: 24, effect: { bounce: 3, bounceRangeMult: 1.3 } },
          { name: 'Reply All', desc: '+3 damage, and every mail reaches everyone standing around the first.', cost: 68, effect: { damageAdd: 3, aoe: 1.2 } },
          { name: 'All Staff', desc: '+7 damage, and everyone in range gets every mail.', cost: 180, effect: { damageAdd: 7, everyone: true } },
        ],
      },
      {
        name: 'NETWORK',
        quote: 'Have you checked your spam folder?',
        tiers: [
          { name: 'Fast Modem', desc: 'Mails 30% faster.', cost: 12, effect: { intervalMult: 0.77 } },
          { name: 'Address Book', desc: 'Knows who is behind the plant, and whoever it mails stays visible to every tower.', cost: 20, effect: { seesHidden: true, exposes: true, rangeMult: 1.1 } },
          { name: 'Server', desc: '+5 damage, 40% faster, and it reaches 20% further.', cost: 65, effect: { damageAdd: 5, intervalMult: 0.7, rangeMult: 1.2 } },
          { name: 'Mainframe', desc: '+14 damage, and every DIGITAL tower in range works half again as fast.', cost: 170, effect: { damageAdd: 14, buffDigital: 0.66 } },
        ],
      },
    ],
  },
  speaker: {
    id: 'speaker',
    name: 'Loudspeaker',
    flavour: 'Bing bong.',
    verb: 'Every few seconds it makes an announcement, and everyone in range stops to listen. It does no damage itself.',
    short: 'An announcement. Everyone in range stops to listen.',
    role: 'pulse',
    damageClass: 'digital',
    unlockLevel: 2,
    base: { cost: 20, range: 3, interval: 3.5, stun: 0.6 },
    paths: [
      {
        name: 'MESSAGE',
        quote: 'Would the owner of the red car please move it.',
        tiers: [
          { name: 'Longer Message', desc: 'Everyone stops for 0.9 seconds.', cost: 22, effect: { stun: 0.9 } },
          { name: 'Read Out Twice', desc: 'Everyone stops for 1.2 seconds.', cost: 35, effect: { stun: 1.2 } },
          { name: 'Nobody Understood That', desc: 'They stop for 1.8 seconds, and listeners take half again the damage.', cost: 80, effect: { stun: 1.8, intervalMult: 0.85, stunnedTakes: 1.5 } },
          { name: 'A Word From the Director', desc: 'They stop for 2.5 seconds, and listeners take double damage.', cost: 200, effect: { stun: 2.5, stunnedTakes: 2 } },
        ],
      },
      {
        name: 'VOLUME',
        quote: 'Is this thing on?',
        tiers: [
          { name: 'Bigger Horn', desc: 'Reaches 20% further.', cost: 15, effect: { rangeMult: 1.2 } },
          { name: 'Second Horn', desc: 'An announcement 33% more often.', cost: 25, effect: { intervalMult: 0.75 } },
          { name: 'Subwoofer', desc: 'The bass pushes everyone back half a tile.', cost: 70, effect: { knockback: 0.5 } },
          { name: 'Festival Stack', desc: 'Half again the range, far more often, and a full tile back.', cost: 180, effect: { rangeMult: 1.5, intervalMult: 0.6, knockback: 1 } },
        ],
      },
      {
        name: 'JINGLE',
        quote: 'It has been in my head since Tuesday.',
        tiers: [
          { name: 'Radio', desc: 'People who listen take +1 damage from every hit for a few seconds.', cost: 12, effect: { vulnerableAdd: 1 } },
          { name: 'Batteries', desc: 'The IT Guy cannot switch it off, or any tower in its range.', cost: 20, effect: { battery: true } },
          { name: 'Catchy Jingle', desc: 'It gets stuck in their heads: 2.5 damage a second for 5 seconds. They hum it to whoever they walk next to.', cost: 60, effect: { worm: { dps: 2.5, time: 5 } } },
          { name: 'Number One Hit', desc: 'It sticks for 8 seconds and does 8 damage a second.', cost: 160, effect: { worm: { dps: 8, time: 8 } } },
        ],
      },
    ],
  },
  cabinet: {
    id: 'cabinet',
    name: 'Filing Cabinet',
    flavour: 'Filed under: ouch.',
    verb: 'Put it right next to the walkway. Its drawer slams open and hits everyone in front of it, hard. Heavy enough to smash a box.',
    short: 'A drawer slams open and hits everyone in front of it.',
    role: 'drawer',
    damageClass: 'physical',
    unlockLevel: 3,
    base: { cost: 22, range: 1.9, interval: 1.9, damage: 8, knockback: 0.3, breaksBoxes: true },
    paths: [
      {
        name: 'CONTENTS',
        quote: 'What is in here, bricks?',
        tiers: [
          { name: 'Full Drawer', desc: '+5 damage per slam.', cost: 14, effect: { damageAdd: 5 } },
          { name: 'Hanging Files', desc: '+9 damage per slam.', cost: 26, effect: { damageAdd: 9 } },
          { name: 'Encyclopedia', desc: '+22 damage, and whoever is hit sits down for half a second.', cost: 78, effect: { damageAdd: 22, stunOnHit: 0.5 } },
          { name: 'Gold Reserve', desc: '+95 damage, and bosses take three times as much.', cost: 210, effect: { damageAdd: 95, bossMult: 3 } },
        ],
      },
      {
        name: 'RAILS',
        quote: 'Somebody oil that drawer.',
        tiers: [
          { name: 'Oiled Rails', desc: 'Slams 30% more often.', cost: 12, effect: { intervalMult: 0.77 } },
          { name: 'Long Drawer', desc: 'Reaches a tile further.', cost: 24, effect: { rangeAdd: 1 } },
          { name: 'Drawers on Both Sides', desc: '+8 damage, and a second drawer that slams open at the back.', cost: 66, effect: { sides: 2, damageAdd: 8 } },
          { name: 'Four-Sided Cabinet', desc: '+24 damage. Drawers in all four directions, and they slam half again as often.', cost: 180, effect: { sides: 4, intervalMult: 0.65, damageAdd: 24 } },
        ],
      },
      {
        name: 'SPRING',
        quote: 'Stand clear.',
        tiers: [
          { name: 'Strong Spring', desc: 'Knocks everyone back a tile.', cost: 12, effect: { knockback: 1 } },
          { name: 'Sharp Corner', desc: 'Everyone it hits limps for 2 seconds.', cost: 24, effect: { slowOnHit: { mult: 0.6, time: 2 } } },
          { name: 'Tie Catcher', desc: 'The drawer shuts on their ties: they are stuck for a second and take half again the damage.', cost: 72, effect: { stunOnHit: 1, stunnedTakes: 1.5 } },
          { name: 'Loaded Spring', desc: '+45 damage, and it knocks everyone back four tiles.', cost: 180, effect: { damageAdd: 45, knockback: 4 } },
        ],
      },
    ],
  },
  number: {
    id: 'number',
    name: 'Take a Number',
    flavour: 'Now serving 47.',
    verb: 'Whoever walks in takes a number and waits. When it comes up they get a form to fill in, and most people give up. Three can wait at a time, everybody waits once. Bosses do not take numbers, and neither does somebody with their hands full.',
    short: 'People take a number and wait until it comes up.',
    role: 'queue',
    damageClass: 'digital',
    unlockLevel: 3,
    base: { cost: 24, range: 1.9, interval: 1.1, damage: 5, seats: 3 },
    paths: [
      {
        name: 'FORMS',
        quote: 'You need the other form.',
        tiers: [
          { name: 'In Block Capitals', desc: '+4 damage per form.', cost: 14, effect: { damageAdd: 4 } },
          { name: 'In Triplicate', desc: '+7 damage per form.', cost: 26, effect: { damageAdd: 7 } },
          { name: 'Wrong Counter', desc: '+18 damage, and they are sent back two tiles.', cost: 75, effect: { damageAdd: 18, knockback: 2 } },
          { name: 'Form 27-B', desc: '+90 damage, and they are sent back five tiles.', cost: 200, effect: { damageAdd: 90, knockback: 5 } },
        ],
      },
      {
        name: 'WAITING ROOM',
        quote: 'Please have a seat.',
        tiers: [
          { name: 'Extra Chair', desc: 'Four can wait.', cost: 12, effect: { seatsAdd: 1 } },
          { name: 'Old Magazines', desc: 'Six can wait, and it reaches a bit further.', cost: 26, effect: { seatsAdd: 2, rangeMult: 1.15 } },
          { name: 'Piped Music', desc: 'Eight can wait, and whoever waits takes half again the damage from everything.', cost: 70, effect: { seatsAdd: 2, stunnedTakes: 1.5 } },
          { name: 'Lunch Break', desc: 'Fourteen can wait, they take double damage, and after a while they need a new number.', cost: 190, effect: { seatsAdd: 6, stunnedTakes: 2, again: 9 } },
        ],
      },
      {
        name: 'WINDOWS',
        quote: 'Ten questions or fewer.',
        tiers: [
          { name: 'Second Window', desc: 'Serves 25% faster.', cost: 12, effect: { intervalMult: 0.8 } },
          { name: 'Identity Check', desc: 'People behind a plant take a number too, and everyone it serves stays visible.', cost: 22, effect: { seesHidden: true, exposes: true } },
          { name: 'Three Windows', desc: '+5 damage. Serves three at a time, and everyone it deals with pays 1 Coffee extra.', cost: 70, effect: { damageAdd: 5, targetsAdd: 2, killCoffee: 1 } },
          { name: 'Closing Time', desc: 'Serves everyone who is waiting at once, for +30 damage.', cost: 180, effect: { targetsAdd: 20, damageAdd: 30 } },
        ],
      },
    ],
  },
  microwave: {
    id: 'microwave',
    name: 'Microwave',
    flavour: 'Two minutes. Full power.',
    verb: 'Somebody is heating up fish. Everyone in the smell keeps losing HP. Nobody stays behind a plant in that, and a box does not help.',
    short: 'Heats up fish. Everyone in the smell loses HP.',
    role: 'zone',
    damageClass: 'physical',
    unlockLevel: 4,
    base: { cost: 30, range: 2.2, dot: 1.3, pastBox: true },
    paths: [
      {
        name: 'FISH',
        quote: 'It was only two minutes.',
        tiers: [
          { name: 'Mackerel', desc: '+0.8 damage a second.', cost: 22, effect: { dotAdd: 0.8 } },
          { name: 'Kipper', desc: '+1.4 damage a second.', cost: 36, effect: { dotAdd: 1.4 } },
          { name: 'Tin From Sweden', desc: '+4 damage a second. Hold your breath.', cost: 95, effect: { dotAdd: 4 } },
          { name: 'Left In Since Friday', desc: 'Three times the damage.', cost: 240, effect: { dotMult: 3 } },
        ],
      },
      {
        name: 'SMELL',
        quote: 'Can somebody open a window?',
        tiers: [
          { name: 'Open Door', desc: 'The smell reaches 15% further.', cost: 16, effect: { rangeMult: 1.15 } },
          { name: 'Kitchen Fan', desc: 'It reaches 15% further again.', cost: 28, effect: { rangeMult: 1.15 } },
          { name: 'In Your Clothes', desc: 'It stays with them for 4 seconds, and rubs off on whoever they walk next to.', cost: 85, effect: { clothes: 4, dotAdd: 0.8 } },
          { name: 'The Whole Floor', desc: 'It reaches half again as far, stays for 8 seconds, and does +3 damage a second.', cost: 220, effect: { rangeMult: 1.45, clothes: 8, dotAdd: 3 } },
        ],
      },
      {
        name: 'NOT IN THE MICROWAVE',
        quote: 'What is that noise?',
        tiers: [
          { name: 'Soup Without a Lid', desc: 'It splatters every 5 seconds: 5 damage to everyone in range.', cost: 18, effect: { pop: { every: 5, damage: 5 } } },
          { name: 'Whole Egg', desc: 'It bursts every 4 seconds: 10 damage.', cost: 32, effect: { pop: { every: 4, damage: 10 } } },
          { name: 'Fork', desc: 'Sparks every 4 seconds: 28 damage, and everyone jumps.', cost: 95, effect: { pop: { every: 4, damage: 28, stun: 0.5 } } },
          { name: 'Tin Foil', desc: 'Lightning every 3 seconds: 70 damage, and everyone stops for a second.', cost: 240, effect: { pop: { every: 3, damage: 70, stun: 1 } } },
        ],
      },
    ],
  },
  tacks: {
    id: 'tacks',
    name: 'Thumbtacks',
    flavour: 'Somebody dropped the box.',
    verb: 'Drops piles of tacks on the walkway. Every tack goes into one shoe, and a pile stays until it is used up or gets old. It does not matter who is hiding, or behind what.',
    short: 'Piles of tacks on the walkway. Also for whoever hides.',
    role: 'trap',
    damageClass: 'physical',
    unlockLevel: 4,
    base: { cost: 22, range: 2, interval: 1.7, damage: 2, pierce: 5, pileLife: 22, pastBox: true },
    paths: [
      {
        name: 'POINT',
        quote: 'Mind your step.',
        tiers: [
          { name: 'Brass Tacks', desc: '+1 damage per tack.', cost: 10, effect: { damageAdd: 1 } },
          { name: 'Longer Pins', desc: '+1.5 damage per tack.', cost: 26, effect: { damageAdd: 1.5 } },
          { name: 'Upholstery Nails', desc: '+6 damage per tack.', cost: 72, effect: { damageAdd: 6 } },
          { name: 'Paper Spikes', desc: '+26 damage per tack, and piles last twice as long.', cost: 220, effect: { damageAdd: 26, pileLifeMult: 2 } },
        ],
      },
      {
        name: 'BOX',
        quote: 'Who ordered ten thousand?',
        tiers: [
          { name: 'Full Box', desc: '+2 tacks in every pile.', cost: 10, effect: { pierceAdd: 2 } },
          { name: 'Second Box', desc: 'Drops 33% faster.', cost: 24, effect: { intervalMult: 0.75 } },
          { name: 'Bulk Order', desc: 'Every drop is two piles, 25% faster.', cost: 65, effect: { pilesAdd: 1, intervalMult: 0.8 } },
          { name: 'Dropped the Crate', desc: 'Every drop is three piles, twice as fast, with +3 tacks each.', cost: 200, effect: { pilesAdd: 1, intervalMult: 0.5, pierceAdd: 3 } },
        ],
      },
      {
        name: 'SHOES',
        quote: 'Nobody filled in the risk assessment.',
        tiers: [
          { name: 'Good Throw', desc: 'Drops piles 25% further away.', cost: 10, effect: { rangeMult: 1.25 } },
          { name: 'Chewing Gum', desc: 'Whoever steps in it walks slower for a second.', cost: 22, effect: { slowOnHit: { mult: 0.6, time: 1 } } },
          { name: 'Upturned Plug', desc: '+3 damage. Every step stops them for a moment, and bosses take double.', cost: 60, effect: { damageAdd: 3, stunOnHit: 0.3, bossMult: 2 } },
          { name: 'Toy Bricks', desc: '+10 damage, bosses take four times as much, and everyone hops on one leg for longer.', cost: 180, effect: { damageAdd: 10, bossMult: 4, stunOnHit: 0.5 } },
        ],
      },
    ],
  },
  chair: {
    id: 'chair',
    name: 'Office Chair',
    flavour: 'Wheee.',
    verb: 'Special, one each. Rolls in a straight line you choose, into everyone on the way. After eight bumps, or at the end of its lane, it rolls back and goes again.',
    short: 'Rolls down a straight lane you pick, into everyone.',
    role: 'chair',
    damageClass: 'physical',
    unlockLevel: 5,
    special: true,
    base: { cost: 45, range: 5, interval: 1.8, damage: 9, bumps: 8, rollSpeed: 6, breaksBoxes: true },
    paths: [
      {
        name: 'SEAT',
        quote: 'Coming through.',
        tiers: [
          { name: 'Gas Lift', desc: '+4 damage per bump.', cost: 20, effect: { damageAdd: 4 } },
          { name: 'Armrests', desc: '+7 damage per bump.', cost: 35, effect: { damageAdd: 7 } },
          { name: 'Executive Chair', desc: '+14 damage, and it knocks everyone back a tile.', cost: 80, effect: { damageAdd: 14, knockback: 1 } },
          { name: 'Massage Chair', desc: '+60 damage, three times as much to bosses.', cost: 220, effect: { damageAdd: 60, bossMult: 3 } },
        ],
      },
      {
        name: 'CASTORS',
        quote: 'Who waxed the floor?',
        tiers: [
          { name: 'Smooth Castors', desc: '+2 tiles of lane.', cost: 15, effect: { rangeAdd: 2 } },
          { name: 'Rubber Wheels', desc: '+2 tiles of lane, and it rolls faster.', cost: 30, effect: { rangeAdd: 2, speedMult: 1.3 } },
          { name: 'Bumper', desc: 'It bounces off the end and bumps into everyone on the way back too.', cost: 85, effect: { rollBack: true } },
          { name: 'Fire Extinguisher', desc: 'Strapped to the back: +4 tiles, half again as fast, and half the rest between runs.', cost: 200, effect: { rangeAdd: 4, speedMult: 1.5, intervalMult: 0.5 } },
        ],
      },
      {
        name: 'FRAME',
        quote: 'Built to last a reorganisation.',
        tiers: [
          { name: 'Cushion', desc: 'Four more bumps per run.', cost: 15, effect: { bumpsAdd: 4 } },
          { name: 'Steel Frame', desc: 'Six more bumps per run, +3 damage.', cost: 30, effect: { bumpsAdd: 6, damageAdd: 3 } },
          { name: 'Two-Seater', desc: 'Eight more bumps, +6 damage, and it is twice as wide.', cost: 80, effect: { bumpsAdd: 8, damageAdd: 6, wide: 0.95 } },
          { name: 'Sofa Bed', desc: 'Twice as many bumps, +20 damage, and everyone it hits sits down for a second.', cost: 210, effect: { bumpsMult: 2, damageAdd: 20, stunOnHit: 1 } },
        ],
      },
    ],
  },
  cake: {
    id: 'cake',
    name: 'Birthday Cake',
    flavour: 'Is there a corner piece?',
    verb: 'Special, one each. Rolls out a cake onto the walkway. Nobody walks past cake: everyone stops for a slice until it is gone.',
    short: 'Puts a cake on the walkway. Nobody walks past until it is gone.',
    role: 'cake',
    damageClass: 'physical',
    unlockLevel: 5,
    special: true,
    base: { cost: 55, range: 2.4, interval: 9, slices: 34, cakeTime: 5, pastBox: true },
    paths: [
      {
        name: 'CANDLES',
        quote: 'Make a wish. Not that one.',
        tiers: [
          { name: 'Candles', desc: 'Whoever takes a slice burns their fingers: 4 damage a second.', cost: 28, effect: { candles: 4 } },
          { name: 'Sparklers', desc: '9 damage a second.', cost: 42, effect: { candles: 9 } },
          { name: 'Fireworks', desc: 'When the cake is finished it goes off: 60 damage to everyone close by.', cost: 95, effect: { bang: 60 } },
          { name: 'One for Every Year', desc: '22 damage a second for whoever is eating, and 220 when it goes off.', cost: 240, effect: { candles: 22, bang: 220 } },
        ],
      },
      {
        name: 'LAYERS',
        quote: 'I will just have a small piece.',
        tiers: [
          { name: 'Second Layer', desc: '16 more slices.', cost: 18, effect: { slicesAdd: 16 } },
          { name: 'Third Layer', desc: '24 more slices, and it stays 2 seconds longer.', cost: 34, effect: { slicesAdd: 24, cakeTimeAdd: 2 } },
          { name: 'Wedding Cake', desc: 'Twice the slices, and it stays 3 seconds longer.', cost: 88, effect: { slicesMult: 2, cakeTimeAdd: 3 } },
          { name: 'Buffet', desc: 'Three times the slices, and it stays 6 seconds longer.', cost: 215, effect: { slicesMult: 3, cakeTimeAdd: 6 } },
        ],
      },
      {
        name: 'RECIPE',
        quote: 'It is only half the sugar.',
        tiers: [
          { name: 'Second Oven', desc: 'A new cake 25% sooner.', cost: 15, effect: { intervalMult: 0.8 } },
          { name: 'Whipped Cream', desc: 'After a slice they walk 30% slower for 3 seconds.', cost: 32, effect: { slowOnHit: { mult: 0.7, time: 3 } } },
          { name: 'Sugar Crash', desc: 'They walk at half speed for 5 seconds, and take half again the damage while they eat.', cost: 90, effect: { slowOnHit: { mult: 0.5, time: 5 }, stunnedTakes: 1.5 } },
          { name: 'One for Every Department', desc: 'Two cakes at a time, half again as often, and double damage while they eat.', cost: 230, effect: { double: true, intervalMult: 0.66, stunnedTakes: 2 } },
        ],
      },
    ],
  },
  phone: {
    id: 'phone',
    name: 'Telephone',
    flavour: 'It is for you.',
    verb: 'Calls somebody, wherever they are on the floor. They stop to pick up, and it is never good news. It needs no view, only a number, and a free hand to pick up. Slow to dial.',
    short: 'Calls anybody, anywhere on the floor. Bad news.',
    role: 'damage',
    damageClass: 'digital',
    unlockLevel: 6,
    base: { cost: 28, range: 99, interval: 3, damage: 14, stunOnHit: 0.4, global: true, calls: true },
    paths: [
      {
        name: 'LINE',
        quote: 'Are you sitting down?',
        tiers: [
          { name: 'Trunk Call', desc: '+16 damage per call.', cost: 26, effect: { damageAdd: 16 } },
          { name: 'Collect Call', desc: '+22 damage per call. They pay.', cost: 40, effect: { damageAdd: 22 } },
          { name: 'Red Phone', desc: '+60 damage, and bosses take double.', cost: 90, effect: { damageAdd: 60, bossMult: 2 } },
          { name: 'Hotline', desc: '+260 damage, and bosses take three times as much.', cost: 235, effect: { damageAdd: 260, bossMult: 3 } },
        ],
      },
      {
        name: 'DIAL',
        quote: 'Press nine for an outside line.',
        tiers: [
          { name: 'Push Buttons', desc: 'Dials 40% faster.', cost: 16, effect: { intervalMult: 0.7 } },
          { name: 'Speed Dial', desc: 'Dials 40% faster again.', cost: 28, effect: { intervalMult: 0.7 } },
          { name: 'Second Receiver', desc: 'Calls three people at once.', cost: 80, effect: { targetsAdd: 2 } },
          { name: 'Switchboard', desc: 'Calls six people at once, a third faster.', cost: 215, effect: { targetsAdd: 3, intervalMult: 0.72 } },
        ],
      },
      {
        name: 'ON HOLD',
        quote: 'Your call is important to us.',
        tiers: [
          { name: 'Please Hold', desc: 'Whoever picks up is on the phone for a full second.', cost: 16, effect: { stunOnHit: 1 } },
          { name: 'Phone Book', desc: 'It also calls people who hide behind a plant, and they stay visible.', cost: 24, effect: { seesHidden: true, exposes: true } },
          { name: 'Hold Music', desc: 'On the phone for 2 seconds, and they take half again the damage from everything.', cost: 70, effect: { stunOnHit: 2, stunnedTakes: 1.5, damageAdd: 8 } },
          { name: 'Conference Call', desc: 'Everyone standing around has to join, and they all take double damage.', cost: 190, effect: { aoe: 1.7, stunnedTakes: 2, damageAdd: 16 } },
        ],
      },
    ],
  },
  fan: {
    id: 'fan',
    name: 'Desk Fan',
    flavour: 'Speed three, all day.',
    verb: 'Blows in the direction you turn it. Walking into the wind is hard work, and people on wheels go backwards. It blows smoke away too.',
    short: 'Turn it against the crowd: walking into the wind is slow.',
    role: 'fan',
    damageClass: 'physical',
    unlockLevel: 7,
    base: { cost: 26, range: 4, headwind: 0.45, dot: 0.8 },
    paths: [
      {
        name: 'MOTOR',
        quote: 'Hold on to your papers.',
        tiers: [
          { name: 'Speed Two', desc: 'Into the wind they walk at 35%.', cost: 14, effect: { headwind: 0.35 } },
          { name: 'Speed Three', desc: 'At 27%, and it blows a tile further.', cost: 28, effect: { headwind: 0.27, rangeAdd: 1 } },
          { name: 'Turbo Button', desc: 'Every 4 seconds a gust blows them back a tile and a half.', cost: 75, effect: { gust: { every: 4, tiles: 1.5 } } },
          { name: 'Aircraft Engine', desc: 'A gust every 2.5 seconds, three tiles back.', cost: 200, effect: { gust: { every: 2.5, tiles: 3 }, headwind: 0.2 } },
        ],
      },
      {
        name: 'LOOSE PAPER',
        quote: 'That was the only copy.',
        tiers: [
          { name: 'Paper Tray', desc: 'Loose sheets in the wind: +0.7 damage a second.', cost: 14, effect: { dotAdd: 0.7 } },
          { name: 'Sharp Edges', desc: 'Paper cuts: +1 damage a second.', cost: 28, effect: { dotAdd: 1 } },
          { name: 'Ring Binders', desc: '+2.6 damage a second, and they are heavy enough for boxes.', cost: 80, effect: { dotAdd: 2.6, breaksBoxes: true } },
          { name: 'Annual Report', desc: 'Three times the damage. It is a thick report.', cost: 210, effect: { dotMult: 3 } },
        ],
      },
      {
        name: 'GRILLE',
        quote: 'Who touched the thermostat?',
        tiers: [
          { name: 'Longer Blades', desc: 'Blows a tile and a half further.', cost: 12, effect: { rangeAdd: 1.5 } },
          { name: 'Leaf Blower', desc: 'It blows the leaves off: nobody stays hidden behind a plant.', cost: 20, effect: { seesHidden: true } },
          { name: 'Bucket of Ice', desc: 'Everyone in the wind is cold and takes +2 damage from every hit.', cost: 70, effect: { vulnerableAdd: 2 } },
          { name: 'Ceiling Fan', desc: 'Blows in all four directions at once, and the cold does +2 more.', cost: 190, effect: { allRound: true, vulnerableAdd: 2 } },
        ],
      },
    ],
  },
  catapult: {
    id: 'catapult',
    name: 'Ruler Catapult',
    flavour: 'Duck.',
    verb: 'A ruler over the edge of a desk, with a mug on the end. It lands on a tile you pick, anywhere on the floor, over walls and furniture. Heavy enough for boxes.',
    short: 'Flicks a mug over the walls, onto a tile you pick.',
    role: 'mortar',
    damageClass: 'physical',
    unlockLevel: 8,
    base: { cost: 26, range: 99, interval: 3, damage: 9, aoe: 1, global: true, breaksBoxes: true },
    paths: [
      {
        name: 'AMMUNITION',
        quote: 'That was my good mug.',
        tiers: [
          { name: 'Full Mug', desc: '+4 damage.', cost: 22, effect: { damageAdd: 4 } },
          { name: 'Paperweight', desc: '+7 damage, and it hits 20% wider.', cost: 34, effect: { damageAdd: 7, aoeMult: 1.2 } },
          { name: 'Thermos Flask', desc: 'It breaks: a scalding puddle for 3 seconds, 11 damage a second.', cost: 100, effect: { crater: { time: 3, dps: 11 } } },
          { name: 'Coffee Urn', desc: 'Two and a half times the damage, and the puddle stays 5 seconds, 30 damage a second.', cost: 270, effect: { damageMult: 2.5, crater: { time: 5, dps: 30 } } },
        ],
      },
      {
        name: 'RULER',
        quote: 'Twang.',
        tiers: [
          { name: 'Bendy Ruler', desc: 'Fires 25% more often.', cost: 20, effect: { intervalMult: 0.8 } },
          { name: 'Steel Ruler', desc: 'Fires 25% more often again.', cost: 32, effect: { intervalMult: 0.8 } },
          { name: 'Two Rulers', desc: '+5 damage, and two shots, one after the other.', cost: 95, effect: { double: true, damageAdd: 5 } },
          { name: 'Drawing Table', desc: 'Fires two thirds more often, for +22 damage.', cost: 240, effect: { intervalMult: 0.6, damageAdd: 22 } },
        ],
      },
      {
        name: 'BOUNCE',
        quote: 'It is good for your back.',
        tiers: [
          { name: 'Rubber Bands', desc: 'Hits 25% wider.', cost: 18, effect: { aoeMult: 1.25 } },
          { name: 'Stress Ball', desc: 'Everyone it hits stops for a moment.', cost: 30, effect: { stunOnHit: 0.4 } },
          { name: 'Football', desc: '+8 damage, and everyone it hits is pushed back a tile.', cost: 85, effect: { knockback: 1, damageAdd: 8 } },
          { name: 'Exercise Ball', desc: '+24 damage. They sit down for over a second, roll back further, and it hits wider.', cost: 220, effect: { stunOnHit: 1.2, knockback: 1.6, aoeMult: 1.3, damageAdd: 24 } },
        ],
      },
    ],
  },
  lamp: {
    id: 'lamp',
    name: 'Desk Lamp',
    flavour: 'Where were you on Friday?',
    verb: 'Shines in one face and stays there. The longer the light is on somebody, the hotter it gets, up to five times as much. The next one starts cold. In the dark it is its own light.',
    short: 'Shines on one person, hotter and hotter.',
    role: 'beam',
    damageClass: 'physical',
    unlockLevel: 9,
    base: { cost: 32, range: 3.6, dot: 3, ramp: 0.7, heatMax: 5, pastBox: true },
    paths: [
      {
        name: 'BULB',
        quote: 'Do not look straight into it.',
        tiers: [
          { name: '100 Watts', desc: '+1.5 damage a second, before the heat.', cost: 16, effect: { dotAdd: 1.5 } },
          { name: 'Halogen', desc: 'Heats up half again as fast.', cost: 30, effect: { rampMult: 1.5 } },
          { name: 'No Shade', desc: '+8 damage a second.', cost: 85, effect: { dotAdd: 8 } },
          { name: 'Stadium Light', desc: 'Twice the damage, and it gets up to nine times as hot.', cost: 220, effect: { dotMult: 2, heatMax: 9 } },
        ],
      },
      {
        name: 'ARMS',
        quote: 'Many hands, light work.',
        tiers: [
          { name: 'Extension Arm', desc: 'Reaches 20% further.', cost: 12, effect: { rangeMult: 1.2 } },
          { name: 'Second Lamp', desc: 'Shines on two people.', cost: 34, effect: { targetsAdd: 1 } },
          { name: 'Chandelier', desc: 'Shines on four people.', cost: 85, effect: { targetsAdd: 2, dotAdd: 0.6 } },
          { name: 'Mirror Ball', desc: 'Shines on ten people, and reaches further again.', cost: 210, effect: { targetsAdd: 6, rangeMult: 1.15, dotAdd: 1 } },
        ],
      },
      {
        name: 'INTERROGATION',
        quote: 'And who can confirm that?',
        tiers: [
          { name: 'Loose Hinge', desc: 'Keeps a third of its heat when it moves on.', cost: 14, effect: { heatKept: 0.34 } },
          { name: 'Searchlight', desc: 'Sees who is behind a plant, and they stay visible. Keeps two thirds of its heat.', cost: 28, effect: { heatKept: 0.67, seesHidden: true, exposes: true } },
          { name: 'Good Cop', desc: '+2 damage a second. Whoever is in the light walks at half speed, and bosses take double.', cost: 80, effect: { dotAdd: 2, slowOnHit: { mult: 0.5, time: 0.3 }, bossMult: 2 } },
          { name: 'Bad Cop', desc: '+6 damage a second. Never cools down, and bosses take four times as much.', cost: 210, effect: { heatKept: 1, bossMult: 4, dotAdd: 6 } },
        ],
      },
    ],
  },
  tape: {
    id: 'tape',
    name: 'Tape Dispenser',
    flavour: 'Where does this end?',
    verb: 'Sticks a strip of tape across the walkway, to a place you choose. Whoever steps on it is stuck for a moment, and pulling loose hurts. The more often the walkway crosses the strip, the better.',
    short: 'A sticky strip across the walkway. Pulling loose hurts.',
    role: 'cord',
    damageClass: 'physical',
    unlockLevel: 10,
    base: { cost: 24, range: 4.5, damage: 4, stunOnHit: 0.4, rearm: 1.4, pastBox: true },
    paths: [
      {
        name: 'TAPE',
        quote: 'This is going to sting.',
        tiers: [
          { name: 'Parcel Tape', desc: '+3 damage for pulling loose.', cost: 14, effect: { damageAdd: 3 } },
          { name: 'Carpet Tape', desc: '+5 damage.', cost: 26, effect: { damageAdd: 5 } },
          { name: 'Duct Tape', desc: '+13 damage, and bosses take double.', cost: 75, effect: { damageAdd: 13, bossMult: 2 } },
          { name: 'Wax Strip', desc: '+48 damage, and bosses take three times as much.', cost: 200, effect: { damageAdd: 48, bossMult: 3 } },
        ],
      },
      {
        name: 'ROLL',
        quote: 'I had the end a second ago.',
        tiers: [
          { name: 'Full Roll', desc: 'The strip can be a tile and a half longer.', cost: 12, effect: { rangeAdd: 1.5 } },
          { name: 'Fresh Strip', desc: 'It catches the same person again twice as soon.', cost: 24, effect: { rearmMult: 0.5 } },
          { name: 'Double-Sided', desc: 'People stick to each other: everyone close to whoever is caught gets the same hit.', cost: 70, effect: { party: 1.3 } },
          { name: 'Red Tape', desc: '+6 damage, and a strip runs to every other Tape Dispenser of yours within 8 tiles.', cost: 170, effect: { network: 8, damageAdd: 6 } },
        ],
      },
      {
        name: 'GLUE',
        quote: 'Do not touch your face.',
        tiers: [
          { name: 'Fresh Glue', desc: 'They are stuck for 0.7 seconds.', cost: 14, effect: { stunOnHit: 0.7 } },
          { name: 'Fingerprints', desc: 'Whoever was stuck stays visible to every tower.', cost: 18, effect: { exposes: true } },
          { name: 'Fly Paper', desc: 'Stuck for 1.2 seconds, and half of it stays on their shoes: slower for 3 seconds.', cost: 65, effect: { stunOnHit: 1.2, slowOnHit: { mult: 0.55, time: 3 } } },
          { name: 'Superglue', desc: 'Stuck for 2.2 seconds, and until they are loose they take double damage.', cost: 180, effect: { stunOnHit: 2.2, stunnedTakes: 2 } },
        ],
      },
    ],
  },
  copier: {
    id: 'copier',
    name: 'Copier',
    flavour: 'PC LOAD LETTER.',
    verb: 'Copies the tower it faces and does exactly what that one does, at 60% strength. Upgrade the original and the copy gets better too. It does not copy coffee, specials or another copier.',
    short: 'Copies the tower next to it, at 60% strength.',
    role: 'copy',
    unlockLevel: 11,
    base: { cost: 34, range: 1.5, share: 0.6 },
    paths: [
      {
        name: 'TONER',
        quote: 'It says cyan. It is black and white.',
        tiers: [
          { name: 'Fresh Toner', desc: 'Copies at 75% strength.', cost: 20, effect: { shareAdd: 0.15 } },
          { name: 'Best Quality', desc: 'Copies at 95% strength.', cost: 40, effect: { shareAdd: 0.2 } },
          { name: 'Enlarge', desc: 'Copies at 130% strength.', cost: 100, effect: { shareAdd: 0.35 } },
          { name: 'Better Than the Original', desc: 'Copies at 220% strength.', cost: 260, effect: { shareAdd: 0.9 } },
        ],
      },
      {
        name: 'PAPER',
        quote: 'Tray 2 is empty. It is always tray 2.',
        tiers: [
          { name: 'Full Tray', desc: 'The copy works 15% faster than the original.', cost: 18, effect: { intervalMult: 0.87 } },
          { name: 'A3 Paper', desc: 'The copy reaches 15% further than the original.', cost: 30, effect: { rangeMult: 1.15 } },
          { name: 'Fast Draft', desc: 'The copy works half again as fast.', cost: 90, effect: { intervalMult: 0.7 } },
          { name: 'Duplex Unit', desc: 'The copy works twice as fast again.', cost: 240, effect: { intervalMult: 0.5 } },
        ],
      },
      {
        name: 'MANUALS',
        quote: 'Page 40 is missing.',
        tiers: [
          { name: 'Spare Parts List', desc: 'Upgrades for towers around it cost 10% less.', cost: 20, effect: { discount: 0.1 } },
          { name: 'Enlarged Eye Chart', desc: 'The copy sees who is hiding behind a plant.', cost: 30, effect: { seesHidden: true } },
          { name: 'User Manual', desc: 'Towers around it hit 20% harder, and their upgrades cost 20% less.', cost: 85, effect: { auraDamage: 1.2, discount: 0.2 } },
          { name: 'The Engineer Stays', desc: 'Towers around it hit 45% harder, the original included.', cost: 210, effect: { auraDamage: 1.45 } },
        ],
      },
    ],
  },
};

/** Why a path cannot go up (or null if it can). Pure, so the UI and the server agree. */
export function pathBlock(tiers: Tiers, path: number): string | null {
  if (tiers[path] >= MAX_TIER) return 'This path is complete.';
  const next = [...tiers] as Tiers;
  next[path]++;
  if (next.filter((t) => t > 0).length > 2) return 'Two paths are already in use on this tower.';
  if (next.filter((t) => t > SECOND_PATH_MAX).length > 1) return `Only one path can go past tier ${SECOND_PATH_MAX}.`;
  return null;
}

/** All upgrades bought so far, in path order, each tier once. */
export function boughtEffects(def: TowerDef, tiers: Tiers): Effect[] {
  const out: Effect[] = [];
  def.paths.forEach((p, i) => {
    for (let t = 0; t < tiers[i]; t++) out.push(p.tiers[t].effect);
  });
  return out;
}


/** Unlock order, which is also the order of the keys. */
export const TOWER_ORDER: readonly string[] = [
  'coffee', 'stapler', 'computer', 'speaker', 'cabinet', 'number', 'microwave', 'tacks',
  'phone', 'fan', 'catapult', 'lamp', 'tape', 'copier', 'chair', 'cake',
];
