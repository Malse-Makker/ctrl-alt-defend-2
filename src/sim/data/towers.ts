// Towers are things from an office. Distances are tiles, intervals are seconds.
//
// Upgrades: three paths of four tiers. One path may go to tier 4, a second to tier 2, the third
// stays shut (4-2-0, 2-0-4, 0-4-2 ...). Tier 3 changes what the tower does, tier 4 is the showpiece.
//
// BALANCE RULE: damage per Coffee rises the further you upgrade, so investing in one tower beats
// buying a second copy. Range barely grows, so a second tower is still needed to cover a second
// stretch of the floor. tests/economy.test.ts checks this.

export type DamageClass = 'digital' | 'physical';
/**
 * damage: shoots. pulse: hits everyone in range every few seconds (no damage). zone: works on
 * everyone standing in it. trap: drops piles on the walkway that hit whoever walks over them.
 * smash: slams the walkway and leaves a barrier. chair: rolls down a straight lane and back.
 * mortar: lobs at a tile the player picks, anywhere on the floor, over everything in between.
 * type: a line of keys that speeds up, then a bell that hits everyone around it. queue: people take
 * a number and wait. cord: a line across the floor that trips people. fan: wind along a lane. beam:
 * a light that heats up on one person. copy: does what the tower it faces does. tube: sends people back.
 */
export type TowerRole = 'economy' | 'damage' | 'pulse' | 'zone' | 'trap' | 'smash' | 'chair' | 'mortar' | 'type' | 'queue' | 'cord' | 'fan' | 'beam' | 'copy' | 'tube';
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
  targetsAdd?: number;
  /** Extra colleagues hit who stand right next to the target. */
  splash?: number;
  /** The shot jumps on to this many more colleagues after hitting. */
  bounce?: number;
  seesHidden?: boolean;
  /** Damage multiplier against bosses (the highest one owned counts). */
  bossMult?: number;
  /** Colleagues in range walk at this speed factor (the lowest one around counts). */
  slowAura?: number;
  /** Pulse towers: each pulse pushes colleagues back this many tiles (bosses a fifth; highest counts). */
  knockback?: number;
  // Economy
  coffeeAdd?: number;
  coffeeMult?: number;
  /** Brewing goes into a pot with interest instead of straight to you. Click Claim to cash it. */
  /** claimBonus: claiming pays this share on top (Corporate Card). */
  bank?: { interest: number; cap: number; perWave: number; claimAll?: boolean; claimBonus?: number };
  /** Damage towers: each hit stops the target for this long (bosses resist). */
  stunOnHit?: number;
  // Pulse towers (Headphones)
  /** Slow factor while slowed (lowest counts). */
  slow?: number;
  slowTimeAdd?: number;
  /** A real stun of this many seconds (highest counts). */
  stun?: number;
  /** Colleagues hit take this much extra damage from every hit while slowed. */
  vulnerableAdd?: number;
  /** Stunned colleagues take this much more damage (2 = double). */
  stunnedTakes?: number;
  /** Towers in range fire this much faster (0.8 = 20% shorter reload; lowest counts). */
  buffRate?: number;
  /** The Chatterbox cannot silence this tower. */
  silenceProof?: boolean;
  /** Each hit slows the target a little for a moment. */
  slowOnHit?: { mult: number; time: number };
  // Zone towers (The Shredder)
  dotAdd?: number;
  dotMult?: number;
  /** Damage keeps going this many seconds after leaving the zone. */
  bleed?: number;
  /** Everyone in the zone takes the full damage instead of a share. */
  unshared?: boolean;
  /** The Shredder's bin: full after this many colleagues (lowest counts), and how the burst grows. */
  binSize?: number;
  burstMult?: number;
  burstReach?: number;
  /** Coffee for every colleague this tower deals with. */
  killCoffee?: number;
  /** Coffee at the start of every wave, for the owner. */
  waveIncome?: number;
  // Trap towers (Thumbtacks)
  /** More tacks in every pile: each tack hits one colleague. */
  pierceAdd?: number;
  /** Piles stay on the floor this much longer (2 = twice as long). */
  pileLifeMult?: number;
  /** Extra piles per drop. */
  pilesAdd?: number;
  /** Breaks boxes (the Old Guard's archive, the Board Member's laptop): towers without it bounce off. */
  breaksBoxes?: boolean;
  /** Whoever it hits stays visible to every tower from then on. */
  exposes?: boolean;
  /** Every reply lands on everyone within this distance of the target (highest counts), and a wider circle. */
  aoe?: number;
  aoeMult?: number;
  /** Each jump hits this much harder than the one before (highest counts). */
  bounceMult?: number;
  /** Jumps reach further. */
  bounceRangeMult?: number;
  // Keyboard Smash
  /** Bigger slam. */
  radiusMult?: number;
  barrierHpAdd?: number;
  barrierHpMult?: number;
  barrierTimeAdd?: number;
  /** Colleagues pushing against the barrier take this much damage per second. */
  barrierThorns?: number;
  /** Every smash comes twice. */
  doubleSmash?: boolean;
  // What it does for the towers in its range (the best one around counts)
  /** Towers in range deal this much more damage (1.15 = +15%). */
  auraDamage?: number;
  /** Upgrades for towers in range cost this share less (0.15 = 15% off). */
  discount?: number;
  // Pomodoro Timer
  /** Every launch sends a second tomato after the first. */
  doubleShot?: boolean;
  /** The impact leaves a burning patch: damage per second for this many seconds (highest counts). */
  crater?: { time: number; dps: number };
  // The office chair
  chairHpAdd?: number;
  chairHpMult?: number;
  /** Extra tiles of lane. */
  rangeAdd?: number;
  speedMult?: number;
  /** It also hits colleagues on the way back. */
  rollBack?: boolean;
  // Headphones
  /** A song that sticks: damage a second for this long, and it jumps to whoever they walk next to. */
  worm?: { dps: number; time: number; box?: boolean };
  // Typewriter
  /** Keys in a line (lowest counts). */
  line?: number;
  bellAdd?: number;
  bellMult?: number;
  /** The carriage reaches this much further. */
  bellReach?: number;
  /** The pause after a line. */
  restMult?: number;
  // Take a Number
  seatsAdd?: number;
  /** After this many seconds somebody has to take a new number. */
  again?: number;
  // Landline
  rearmMult?: number;
  /** When one trips, everyone this close to the cord is hit too. */
  party?: number;
  /** The cord also runs to the owner's other Landlines this close. */
  network?: number;
  // Desk Fan
  /** Walking into the wind goes at this speed (lowest counts). */
  headwind?: number;
  gust?: { every: number; tiles: number };
  allRound?: boolean;
  // Overhead Projector
  rampMult?: number;
  heatMax?: number;
  /** The share of the heat it keeps when it moves on to somebody else (highest counts). */
  heatKept?: number;
  // Copier
  shareAdd?: number;
  // Internal Mail
  backAdd?: number;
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
  /** Keyboard Smash: slam radius, and the barrier it leaves (HP and seconds). */
  smashRadius?: number;
  barrierHp?: number;
  barrierTime?: number;
  /** Office chair: how much it can plough through per run, and how fast it rolls (tiles/s). */
  chairHp?: number;
  rollSpeed?: number;
  /** How many colleagues one shot hits (Three Windows serves three). */
  targets?: number;
  /** Everyone in range walks at this share of their speed (Legal Hold). */
  slowAura?: number;
  /** Heavy enough to break boxes without an upgrade (Office Artillery, Keyboard Smash, the Pomodoro Timer). */
  breaksBoxes?: boolean;
  /** Reply All: everyone within this distance of the target is hit too, as many as there are. */
  aoe?: number;
  /** Jumps after the first hit, each one hitting this much harder than the last. */
  bounce?: number;
  bounceMult?: number;
  /** Trap: tacks per pile, and how long a pile stays on the floor. */
  pierce?: number;
  pileLife?: number;
  /** Pomodoro Timer: how far from the tile it lands the impact reaches is `aoe`. */
  interval?: number;
  damage?: number;
  coffeeAmount?: number;
  coffeeInterval?: number;
  /** Reaches the whole floor (Office Artillery). */
  global?: boolean;
  /** Pulse: slow factor and how long it lasts (a zone: how long the slow lingers after leaving). */
  slow?: number;
  slowTime?: number;
  /** Pulse: everyone in range stops this long (bosses resist). */
  stun?: number;
  /** Zone: damage per second, shared over everyone inside. */
  dot?: number;
  /** Typewriter: keys in a line, what the carriage does at the end, how far it reaches, the pause after. */
  line?: number;
  bell?: number;
  bellReach?: number;
  rest?: number;
  /** Take a Number: how many can wait. */
  seats?: number;
  /** Landline: a trip stops people this long, and the cord leaves them alone for this long after. */
  stunOnHit?: number;
  rearm?: number;
  /** Desk Fan: the speed of somebody walking into the wind. */
  headwind?: number;
  /** Overhead Projector: heat gained per second (1 = base damage again), and the most it gets. */
  ramp?: number;
  heatMax?: number;
  /** Copier: how strong the copy is. */
  share?: number;
  /** Internal Mail: tiles back. */
  back?: number;
  /** The Shredder: colleagues in a full bin, and the damage when it bursts. */
  binSize?: number;
  burst?: number;
}

export interface TowerDef {
  id: string;
  name: string;
  flavour: string;
  /** What it does, in one line. Every tower has its own verb. */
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
    verb: 'Makes Coffee every 5 seconds once the day has started. Does no damage at all.',
    short: 'Brews Coffee every few seconds. Stops nobody.',
    role: 'economy',
    unlockLevel: 1,
    base: { cost: 20, range: 2.5, coffeeAmount: 1, coffeeInterval: 5 },
    paths: [
      {
        name: 'BREWING',
        quote: "Aaah, that's better.",
        tiers: [
          { name: 'Bigger Pot', desc: '+1 Coffee per brew.', cost: 15, effect: { coffeeAdd: 1 } },
          { name: 'Espresso Machine', desc: 'Brews 25% faster.', cost: 20, effect: { intervalMult: 0.8 } },
          { name: 'Barista Station', desc: 'Twice the Coffee per brew, and a fresh pot of 5 at the start of every wave.', cost: 60, effect: { coffeeMult: 2, waveIncome: 5 } },
          { name: 'Coffee Subscription', desc: 'Twice the Coffee again.', cost: 170, effect: { coffeeMult: 2 } },
        ],
      },
      {
        name: 'EXPENSE CLAIM',
        quote: 'Submit by the end of the quarter. Finance does not do exceptions.',
        tiers: [
          {
            name: 'Petty Cash',
            desc: 'Brews go into a pot instead. +3 and 10% interest every wave, up to 60. Claim it yourself.',
            cost: 25,
            effect: { bank: { interest: 0.1, cap: 60, perWave: 3 } },
          },
          { name: 'Expense Report', desc: 'Pot: +5 and 15% interest per wave, up to 140.', cost: 30, effect: { bank: { interest: 0.15, cap: 140, perWave: 5 } } },
          { name: 'Corporate Card', desc: 'Pot: +8 and 20% interest per wave, up to 300. Claiming pays a quarter extra.', cost: 45, effect: { bank: { interest: 0.2, cap: 300, perWave: 8, claimBonus: 0.25 } } },
          {
            name: 'Offshore Account',
            desc: 'Pot: +12 and 25% interest per wave, up to 700. Claiming it empties every pot of yours at once, a quarter extra.',
            cost: 120,
            effect: { bank: { interest: 0.25, cap: 700, perWave: 12, claimAll: true, claimBonus: 0.25 } },
          },
        ],
      },
      {
        name: 'COFFEE ROUND',
        quote: 'Anyone else want one while I am up?',
        tiers: [
          { name: 'Office Round', desc: 'Towers around it fire 10% faster.', cost: 18, effect: { buffRate: 0.9 } },
          { name: 'Second Cup', desc: 'They fire 20% faster, and it reaches 20% further.', cost: 28, effect: { buffRate: 0.8, rangeMult: 1.2 } },
          { name: 'Double Shot', desc: 'They also hit 20% harder, and the machine brews +1.', cost: 65, effect: { auraDamage: 1.2, coffeeAdd: 1 } },
          { name: 'Bottomless Cup', desc: 'They fire two thirds faster, hit 40% harder, and it reaches further again.', cost: 170, effect: { buffRate: 0.6, auraDamage: 1.4, rangeMult: 1.2 } },
        ],
      },
    ],
  },
  autoreply: {
    id: 'autoreply',
    name: 'Auto-Reply',
    flavour: "I'll get back to you.",
    verb: 'Fires a reply at one colleague at a time. Cheap and steady: the benchmark for everything else.',
    short: 'One reply at a time, at whoever is in range. Cheap and steady.',
    role: 'damage',
    damageClass: 'digital',
    unlockLevel: 1,
    base: { cost: 14, range: 3.375, interval: 0.45, damage: 1.4 },
    paths: [
      {
        name: 'FORWARD',
        quote: 'Passing this on.',
        tiers: [
          { name: 'Canned Response', desc: '+1 damage per reply.', cost: 12, effect: { damageAdd: 1 } },
          { name: 'Forward', desc: '+1 damage, and every reply is passed on to one more colleague nearby.', cost: 18, effect: { damageAdd: 1, bounce: 1 } },
          { name: 'Fwd: Fwd: Fwd:', desc: '+1 damage. Passed on 4 times, 20% harder every time, and it breaks boxes.', cost: 55, effect: { damageAdd: 1, bounce: 3, bounceMult: 1.2, breaksBoxes: true } },
          { name: 'Chain Letter', desc: '+3 damage. Passed on 9 times, 30% harder every time, and it jumps further.', cost: 135, effect: { damageAdd: 3, bounce: 5, bounceMult: 1.3, bounceRangeMult: 1.4 } },
        ],
      },
      {
        name: 'REPLY ALL',
        quote: 'Please take me off this thread.',
        tiers: [
          { name: 'Keyboard Shortcuts', desc: 'Replies 40% faster.', cost: 8, effect: { intervalMult: 0.7 } },
          { name: 'Inbox Rules', desc: 'Replies 40% faster again.', cost: 14, effect: { intervalMult: 0.7 } },
          { name: 'Reply All', desc: '+1 damage, and every reply lands on everyone around the target.', cost: 60, effect: { damageAdd: 1, aoe: 1.1 } },
          { name: 'All Staff', desc: '+2 damage, the circle is half again as wide, and it sends faster.', cost: 150, effect: { damageAdd: 2, aoeMult: 1.5, intervalMult: 0.75 } },
        ],
      },
      {
        name: 'READ RECEIPTS',
        quote: "I'm going to have to loop in a few more people.",
        tiers: [
          { name: 'Read Receipt', desc: '+20% range.', cost: 8, effect: { rangeMult: 1.2 } },
          { name: 'Tracking Pixel', desc: '+10% range, it sees hidden colleagues, and whoever it hits stays visible to every tower.', cost: 15, effect: { rangeMult: 1.1, seesHidden: true, exposes: true } },
          { name: 'CC Your Manager', desc: '+1 damage, and triple damage against bosses.', cost: 40, effect: { damageAdd: 1, bossMult: 3 } },
          { name: 'Legal Hold', desc: '+1 damage, everyone in range walks 30% slower, and four times the damage against bosses.', cost: 100, effect: { damageAdd: 1, slowAura: 0.7, bossMult: 4 } },
        ],
      },
    ],
  },
  headphones: {
    id: 'headphones',
    name: 'Headphones',
    flavour: "Can't quite hear you.",
    verb: 'Every few seconds everyone in range just stops for a moment. No damage, no slowing: a pause. Noise Cancelling stops them for longer, and keeps the Chatterbox from talking it or the towers around it quiet.',
    short: 'Everyone in range stops for a moment. No damage.',
    role: 'pulse',
    unlockLevel: 2,
    base: { cost: 20, range: 3.0, interval: 3.5, stun: 0.6 },
    paths: [
      {
        name: 'NOISE CANCELLING',
        quote: 'Blissful silence.',
        tiers: [
          { name: 'Over-Ear', desc: 'Everyone stops for 0.9 seconds.', cost: 22, effect: { stun: 0.9 } },
          {
            name: 'Noise Cancelling',
            desc: 'Everyone stops for 1.2 seconds, and the Chatterbox cannot talk these, or any tower in their range, quiet.',
            cost: 35,
            effect: { stun: 1.2, silenceProof: true },
          },
          { name: 'Studio Monitors', desc: 'Stops everyone for 1.8 seconds, a bit more often, and stopped colleagues take half again the damage.', cost: 80, effect: { stun: 1.8, intervalMult: 0.85, stunnedTakes: 1.5 } },
          { name: 'Soundproof Booth', desc: 'Stops everyone for 2.5 seconds, and stopped colleagues take double damage.', cost: 200, effect: { stun: 2.5, stunnedTakes: 2 } },
        ],
      },
      {
        name: 'VOLUME',
        quote: 'Can you hear me now?',
        tiers: [
          { name: 'Volume Up', desc: '+20% range.', cost: 15, effect: { rangeMult: 1.2 } },
          { name: 'Bass Boost', desc: 'Pulses 33% more often.', cost: 25, effect: { intervalMult: 0.75 } },
          { name: 'Drop the Bass', desc: 'Every pulse also pushes colleagues back half a tile (bosses barely move).', cost: 70, effect: { knockback: 0.5 } },
          { name: 'Open-Plan Speakers', desc: 'Half again the range, a pulse every 1.6 seconds, and a full tile of push-back.', cost: 180, effect: { rangeMult: 1.5, intervalMult: 0.6, knockback: 1.0 } },
        ],
      },
      {
        name: 'EARWORM',
        quote: 'It has been in my head since Tuesday.',
        tiers: [
          { name: 'Lo-fi Beats', desc: 'Colleagues it stops take +1 damage from every hit for a few seconds.', cost: 12, effect: { vulnerableAdd: 1 } },
          { name: 'Brown Noise', desc: 'Every pulse shows hidden colleagues in range until the next one.', cost: 20, effect: { seesHidden: true } },
          { name: 'Earworm', desc: 'Whoever it stops gets the song stuck: 2.5 damage a second for 5 seconds. They pass it on to anyone they walk next to.', cost: 60, effect: { worm: { dps: 2.5, time: 5 } } },
          { name: 'One-Hit Wonder', desc: 'The song sticks for 8 seconds, does 8 damage a second, and goes straight through boxes.', cost: 160, effect: { worm: { dps: 8, time: 8, box: true } } },
        ],
      },
    ],
  },
  artillery: {
    id: 'artillery',
    name: 'Office Artillery',
    flavour: 'Ow. That actually stung.',
    verb: 'Reaches the whole floor, but only what it can see. Put it where it sees the most walkway. Slow to reload, one heavy hit. Breaks shields.',
    short: 'One heavy hit, anywhere it can see. Breaks the archive box.',
    role: 'damage',
    damageClass: 'physical',
    unlockLevel: 2,
    base: { cost: 25, range: 99, interval: 3.2, damage: 15, global: true, breaksBoxes: true },
    paths: [
      {
        name: 'HEAVY DUTY',
        quote: 'Who took my stapler?',
        tiers: [
          { name: 'Stapler', desc: '+20 damage.', cost: 28, effect: { damageAdd: 20 } },
          { name: 'Heavy Duty Stapler', desc: '+20 damage.', cost: 40, effect: { damageAdd: 20 } },
          { name: 'Industrial Tacker', desc: '+45 damage, and it pins the target to the carpet for a second.', cost: 85, effect: { damageAdd: 45, stunOnHit: 1 } },
          { name: 'Nail Gun', desc: '+150 damage, and it goes through two more colleagues standing behind the target.', cost: 230, effect: { damageAdd: 150, splash: 2 } },
        ],
      },
      {
        name: 'RAPID FIRE',
        quote: 'Out of staples. Again.',
        tiers: [
          { name: 'Spring Loaded', desc: 'Reloads 40% faster.', cost: 15, effect: { intervalMult: 0.7 } },
          { name: 'Double Staple', desc: 'Reloads 40% faster again.', cost: 25, effect: { intervalMult: 0.7 } },
          { name: 'Staple Spray', desc: 'Hits 3 colleagues per shot.', cost: 75, effect: { targetsAdd: 2 } },
          { name: 'Auto Stapler', desc: 'Reloads more than twice as fast.', cost: 210, effect: { intervalMult: 0.4 } },
        ],
      },
      {
        name: 'PRECISION',
        quote: 'Measure twice, staple once.',
        tiers: [
          { name: 'Reading Glasses', desc: 'Can see hidden colleagues.', cost: 15, effect: { seesHidden: true } },
          { name: 'Weak Spot', desc: '+10 damage.', cost: 25, effect: { damageAdd: 10 } },
          { name: 'Expense the Staples', desc: 'Every colleague it deals with pays 2 extra Coffee.', cost: 60, effect: { killCoffee: 2 } },
          { name: 'Supply Drop', desc: '+20 Coffee at the start of every wave, and 1 more per colleague it deals with (3 in total).', cost: 170, effect: { waveIncome: 20, killCoffee: 1 } },
        ],
      },
    ],
  },
  shredder: {
    id: 'shredder',
    name: 'The Shredder',
    flavour: 'Round filing.',
    verb: 'A zone that grinds down everyone in it and reveals hidden colleagues. Its damage is shared over everyone inside, so it shines against a few big ones. Everyone it deals with ends up in the bin, and after ten the bin bursts and hits everyone around. The Old Guard\'s box stops it, until something breaks the box.',
    short: 'Grinds down everyone around it. A full bin bursts.',
    role: 'zone',
    damageClass: 'physical',
    unlockLevel: 4,
    base: { cost: 30, range: 2.375, dot: 3, slowTime: 0.25, binSize: 10, burst: 12 },
    paths: [
      {
        name: 'CROSS-CUT',
        quote: 'Cross-cut, obviously.',
        tiers: [
          { name: 'Paper Shredder', desc: '+3 damage per second.', cost: 30, effect: { dotAdd: 3 } },
          { name: 'Micro-Cut', desc: '+4 damage per second.', cost: 40, effect: { dotAdd: 4 } },
          { name: 'Sticky Paper', desc: 'Damage keeps going for 3 seconds after leaving the zone.', cost: 90, effect: { bleed: 3 } },
          { name: 'Industrial Shredder', desc: 'Two and a half times the damage, and everyone inside takes all of it.', cost: 230, effect: { dotMult: 2.5, unshared: true } },
        ],
      },
      {
        name: 'PAPER JAM',
        quote: 'PC LOAD LETTER.',
        tiers: [
          { name: 'Jam', desc: 'Everyone in the zone slows to 60%.', cost: 20, effect: { slow: 0.6 } },
          { name: 'Bigger Bin', desc: '+25% zone size, and slows to 50%.', cost: 30, effect: { rangeMult: 1.25, slow: 0.5 } },
          { name: 'Paper Trail', desc: 'Whoever walks out of the zone stays slowed for another 3 seconds.', cost: 80, effect: { slowTimeAdd: 2.75 } },
          { name: 'Out of Order', desc: 'Slows to a crawl, and the zone grows again.', cost: 180, effect: { slow: 0.25, rangeMult: 1.3 } },
        ],
      },
      {
        name: 'THE BIN',
        quote: 'Who was supposed to empty this?',
        tiers: [
          { name: 'Recycling', desc: 'Every colleague dealt with by the zone pays 1 extra Coffee.', cost: 20, effect: { killCoffee: 1 } },
          { name: 'Small Bin', desc: 'The bin is full after 6 colleagues instead of 10.', cost: 25, effect: { binSize: 6 } },
          { name: 'Compactor', desc: '+3 damage per second, it crushes boxes, and a full bin bursts three times as hard.', cost: 70, effect: { dotAdd: 3, breaksBoxes: true, burstMult: 3 } },
          { name: 'Confetti', desc: 'Full after 4 colleagues. It bursts twice as hard again and twice as wide.', cost: 180, effect: { binSize: 4, burstMult: 2, burstReach: 2 } },
        ],
      },
    ],
  },
  thumbtacks: {
    id: 'thumbtacks',
    name: 'Thumbtacks',
    flavour: 'Somebody dropped the box.',
    verb: 'Drops piles of tacks on the walkway. Every tack hits one colleague, the pile stays until it runs out or gets old. Tacks do not care whether they can see you.',
    short: 'Piles of tacks on the walkway. Needs no view, hits the hidden.',
    role: 'trap',
    damageClass: 'physical',
    unlockLevel: 4,
    base: { cost: 22, range: 2.0, interval: 1.7, damage: 2, pierce: 5, pileLife: 22 },
    paths: [
      {
        name: 'SHARPER',
        quote: 'Mind your step.',
        tiers: [
          { name: 'Brass Tacks', desc: '+1 damage per tack.', cost: 10, effect: { damageAdd: 1 } },
          { name: 'Push Pins', desc: '+3 tacks in every pile.', cost: 25, effect: { pierceAdd: 3 } },
          { name: 'Drawing Pins', desc: '+3 damage per tack, and tacks break boxes.', cost: 70, effect: { damageAdd: 3, breaksBoxes: true } },
          { name: 'Tack Carpet', desc: '+2 damage, +10 tacks in every pile, and piles last twice as long.', cost: 220, effect: { damageAdd: 2, pierceAdd: 10, pileLifeMult: 2 } },
        ],
      },
      {
        name: 'SUPPLY',
        quote: 'Who ordered ten thousand?',
        tiers: [
          { name: 'Desk Drawer', desc: 'Drops 33% faster.', cost: 10, effect: { intervalMult: 0.75 } },
          { name: 'Spilled Box', desc: 'Drops 33% faster again.', cost: 24, effect: { intervalMult: 0.75 } },
          { name: 'Bulk Order', desc: 'Every drop is two piles, and +2 tacks in every pile.', cost: 65, effect: { pilesAdd: 1, pierceAdd: 2 } },
          { name: 'Supply Closet', desc: 'Drops twice as fast, and +2 tacks in every pile.', cost: 200, effect: { intervalMult: 0.5, pierceAdd: 2 } },
        ],
      },
      {
        name: 'HEALTH AND SAFETY',
        quote: 'Nobody filled in the risk assessment.',
        tiers: [
          { name: 'Longer Reach', desc: '+25% range: it drops piles further away.', cost: 10, effect: { rangeMult: 1.25 } },
          { name: 'Glue Dots', desc: 'Every tack also slows its colleague for a moment.', cost: 22, effect: { slowOnHit: { mult: 0.6, time: 0.8 } } },
          { name: 'Upturned Plug', desc: 'Every tack stops its colleague for a moment, and bosses take double.', cost: 60, effect: { stunOnHit: 0.3, bossMult: 2 } },
          { name: 'Risk Assessment', desc: '+3 damage, bosses take four times as much, and every tack stops its colleague longer.', cost: 180, effect: { damageAdd: 3, bossMult: 4, stunOnHit: 0.5 } },
        ],
      },
    ],
  },
  keyboardsmash: {
    id: 'keyboardsmash',
    name: 'Keyboard Smash',
    flavour: 'ASDFGHJKL.',
    verb: 'Special, one each. Every few seconds it slams the walkway in front of the first colleague, hitting everyone around, and leaves the keyboard lying across the walkway. Nobody gets past until they have kicked it out of the way. Heavy enough to break boxes.',
    short: 'Slams the walkway and leaves a barrier they have to kick away.',
    role: 'smash',
    damageClass: 'physical',
    unlockLevel: 5,
    special: true,
    base: { cost: 60, range: 2.2, interval: 8, damage: 8, smashRadius: 1.2, barrierHp: 30, barrierTime: 5, breaksBoxes: true },
    paths: [
      {
        name: 'SLAM',
        quote: 'Have you tried turning it off and on again?',
        tiers: [
          { name: 'Mechanical Keys', desc: '+6 slam damage.', cost: 30, effect: { damageAdd: 6 } },
          { name: 'Rage Quit', desc: 'The slam reaches 40% further.', cost: 40, effect: { radiusMult: 1.4 } },
          { name: 'Ctrl+Z', desc: 'Everyone slammed stops for 1.5 seconds.', cost: 90, effect: { stunOnHit: 1.5 } },
          { name: 'Keyboard Warrior', desc: '+25 slam damage, and bosses take three times as much.', cost: 250, effect: { damageAdd: 25, bossMult: 3 } },
        ],
      },
      {
        name: 'CAPS LOCK',
        quote: 'WHY IS EVERYONE SHOUTING',
        tiers: [
          { name: 'Wrist Rest', desc: 'The barrier takes 20 more kicks.', cost: 20, effect: { barrierHpAdd: 20 } },
          { name: 'Ergonomic', desc: 'The barrier stays 4 seconds longer.', cost: 35, effect: { barrierTimeAdd: 4 } },
          { name: 'Sharp Keycaps', desc: 'Kicking the barrier hurts, even through a box: 4 damage a second, and it takes twice the kicks.', cost: 90, effect: { barrierThorns: 4, barrierHpMult: 2 } },
          { name: 'Server Rack', desc: 'Three times the kicks, and it stays 8 seconds longer.', cost: 220, effect: { barrierHpMult: 3, barrierTimeAdd: 8 } },
        ],
      },
      {
        name: 'SHORTCUTS',
        quote: 'Ctrl+Alt+Defend.',
        tiers: [
          { name: 'Hotkeys', desc: 'Smashes 33% more often.', cost: 15, effect: { intervalMult: 0.75 } },
          { name: 'Macro', desc: 'Smashes 33% more often again, and reaches 20% further.', cost: 35, effect: { intervalMult: 0.75, rangeMult: 1.2 } },
          { name: 'Autorepeat', desc: 'Every smash comes twice.', cost: 95, effect: { doubleSmash: true } },
          { name: 'Any Key', desc: 'Smashes twice as often.', cost: 240, effect: { intervalMult: 0.5 } },
        ],
      },
    ],
  },
  chair: {
    id: 'chair',
    name: 'Office Chair',
    flavour: 'Wheee.',
    verb: 'Special, one each. Rolls in a straight line you choose, knocking into every colleague on the way. Every knock costs it as much as it deals; empty, or at the end of its lane, it rolls back and goes again.',
    short: 'Rolls down a straight lane you pick, through everyone on it.',
    role: 'chair',
    damageClass: 'physical',
    unlockLevel: 5,
    special: true,
    base: { cost: 45, range: 5, interval: 2.5, damage: 5, chairHp: 20, rollSpeed: 6 },
    paths: [
      {
        name: 'RAMMING',
        quote: 'Coming through.',
        tiers: [
          { name: 'Gas Lift', desc: '+3 damage per knock.', cost: 20, effect: { damageAdd: 3 } },
          { name: 'Armrests', desc: '+4 damage per knock.', cost: 35, effect: { damageAdd: 4 } },
          { name: 'Executive Chair', desc: 'Knocks colleagues a tile back.', cost: 80, effect: { knockback: 1 } },
          { name: 'Racing Chair', desc: '+10 damage, three times as much to bosses, and it rolls faster.', cost: 220, effect: { damageAdd: 10, bossMult: 3, speedMult: 1.5 } },
        ],
      },
      {
        name: 'ROLLING',
        quote: 'Who waxed the floor?',
        tiers: [
          { name: 'Smooth Castors', desc: '+2 tiles of lane.', cost: 15, effect: { rangeAdd: 2 } },
          { name: 'Polished Floor', desc: '+2 tiles of lane, and it rolls faster.', cost: 30, effect: { rangeAdd: 2, speedMult: 1.3 } },
          { name: 'Swivel', desc: 'It knocks into colleagues on the way back too.', cost: 85, effect: { rollBack: true } },
          { name: 'Office Olympics', desc: '+4 tiles of lane, and it rests half as long between runs.', cost: 200, effect: { rangeAdd: 4, intervalMult: 0.5 } },
        ],
      },
      {
        name: 'STURDY',
        quote: 'Built to last a reorganisation.',
        tiers: [
          { name: 'Cushion', desc: '+15 HP per run.', cost: 15, effect: { chairHpAdd: 15 } },
          { name: 'Steel Frame', desc: '+20 HP per run.', cost: 30, effect: { chairHpAdd: 20 } },
          { name: 'Ergonomic', desc: '+20 HP, and it breaks boxes.', cost: 80, effect: { chairHpAdd: 20, breaksBoxes: true } },
          { name: 'Throne', desc: 'Three times the HP, and everyone it knocks stops for half a second.', cost: 210, effect: { chairHpMult: 3, stunOnHit: 0.5 } },
        ],
      },
    ],
  },

  pomodoro: {
    id: 'pomodoro',
    name: 'Pomodoro Timer',
    flavour: 'Twenty-five minutes. Then a break. Then twenty-five minutes.',
    verb: 'Lobs a tomato at a tile you pick, anywhere on the floor, over walls and furniture. Everyone around that tile gets it, and the bang breaks boxes.',
    short: 'Lobs a tomato over walls onto a tile you pick.',
    role: 'mortar',
    damageClass: 'physical',
    unlockLevel: 8,
    base: { cost: 26, range: 99, interval: 3.0, damage: 7, aoe: 1.0, global: true, breaksBoxes: true },
    paths: [
      {
        name: 'FOCUS SPRINT',
        quote: 'Just one more pomodoro.',
        tiers: [
          { name: 'Shorter Sprints', desc: 'Lobs 25% more often.', cost: 20, effect: { intervalMult: 0.8 } },
          { name: 'Timer App', desc: 'Lobs 25% more often again.', cost: 32, effect: { intervalMult: 0.8 } },
          { name: 'Back to Back', desc: 'Every launch sends two tomatoes, one after the other.', cost: 95, effect: { doubleShot: true } },
          { name: 'Flow', desc: 'Lobs two thirds more often, and +5 damage.', cost: 240, effect: { intervalMult: 0.6, damageAdd: 5 } },
        ],
      },
      {
        name: 'DEEP WORK',
        quote: 'Do not disturb. I mean it.',
        tiers: [
          { name: 'Louder Ticking', desc: '+3 damage.', cost: 22, effect: { damageAdd: 3 } },
          { name: 'Do Not Disturb', desc: '+3 damage and a 25% bigger bang.', cost: 34, effect: { damageAdd: 3, aoeMult: 1.25 } },
          { name: 'Burnt Out', desc: 'Leaves a burning patch for 3 seconds that hurts whoever walks through.', cost: 100, effect: { crater: { time: 3, dps: 5 } } },
          { name: 'Deep Work', desc: 'Two and a half times the damage, and the patch burns 5 seconds.', cost: 270, effect: { damageMult: 2.5, crater: { time: 5, dps: 9 } } },
        ],
      },
      {
        name: 'BREAK TIME',
        quote: 'Five minutes. Stretch your legs.',
        tiers: [
          { name: 'Bigger Bell', desc: 'Hits 25% wider around the tile.', cost: 18, effect: { aoeMult: 1.25 } },
          { name: 'Ring Ring', desc: 'Everyone it hits stops for a moment.', cost: 30, effect: { stunOnHit: 0.4 } },
          { name: 'Snooze', desc: 'Everyone it hits is pushed back a tile (bosses barely move).', cost: 85, effect: { knockback: 1 } },
          { name: 'Alarm Clock', desc: 'Stops everyone it hits for over a second, pushes them back further, and hits wider.', cost: 220, effect: { stunOnHit: 1.2, knockback: 1.6, aoeMult: 1.3 } },
        ],
      },
    ],
  },
  typewriter: {
    id: 'typewriter',
    name: 'Typewriter',
    flavour: 'Ding.',
    verb: 'Types at one colleague, faster with every key. At the end of the line it goes ding, and the carriage hits everyone standing around it. Then it starts the next line.',
    short: 'Types faster and faster. At the ding, the carriage hits everyone close by.',
    role: 'type',
    damageClass: 'physical',
    unlockLevel: 3,
    base: { cost: 18, range: 2.9, interval: 0.42, damage: 1.2, line: 12, bell: 7, bellReach: 1.9, rest: 0.9 },
    paths: [
      {
        name: 'HEAVY KEYS',
        quote: 'You can hear it in the car park.',
        tiers: [
          { name: 'Fresh Ribbon', desc: '+1 damage per key.', cost: 12, effect: { damageAdd: 1 } },
          { name: 'Steel Type', desc: '+1.5 damage per key.', cost: 22, effect: { damageAdd: 1.5 } },
          { name: 'Shift Lock', desc: '+4 damage per key, and capitals go straight through boxes.', cost: 65, effect: { damageAdd: 4, breaksBoxes: true } },
          { name: 'Strongly Worded', desc: '+12 damage per key, twice as much to bosses.', cost: 170, effect: { damageAdd: 12, bossMult: 2 } },
        ],
      },
      {
        name: 'DEADLINE',
        quote: 'It was due yesterday.',
        tiers: [
          { name: 'Machine Oil', desc: 'Types 25% faster.', cost: 12, effect: { intervalMult: 0.8 } },
          { name: 'Narrow Margins', desc: 'A line is 8 keys instead of 12, so it dings more often.', cost: 22, effect: { line: 8 } },
          { name: 'Carbon Copy', desc: 'Every key also hits two more colleagues in range.', cost: 60, effect: { targetsAdd: 2 } },
          { name: 'Typing Pool', desc: 'Hits five at once, types half again as fast, and never stops between lines.', cost: 160, effect: { targetsAdd: 2, intervalMult: 0.66, restMult: 0 } },
        ],
      },
      {
        name: 'CARRIAGE',
        quote: 'Mind your coffee.',
        tiers: [
          { name: 'Brass Bell', desc: 'The carriage does +6 damage.', cost: 12, effect: { bellAdd: 6 } },
          { name: 'Wide Carriage', desc: '+8 damage, and it reaches 25% further.', cost: 24, effect: { bellAdd: 8, bellReach: 1.25 } },
          { name: 'Carriage Return', desc: '+12 damage, and it knocks everyone back a tile.', cost: 65, effect: { bellAdd: 12, knockback: 1 } },
          { name: 'Hard Return', desc: 'The carriage hits three times as hard and stops everyone it hits for a second.', cost: 180, effect: { bellMult: 3, stunOnHit: 1 } },
        ],
      },
    ],
  },
  number: {
    id: 'number',
    name: 'Take a Number',
    flavour: 'Now serving 47.',
    verb: 'Whoever walks in takes a number and waits for it. Three can wait at a time, everyone else walks on. It serves them one by one, and being served hurts. Everybody waits once. Bosses do not take numbers.',
    short: 'People take a number and stand still until it comes up. Three can wait.',
    role: 'queue',
    damageClass: 'digital',
    unlockLevel: 3,
    base: { cost: 24, range: 1.9, interval: 1.1, damage: 5, seats: 3 },
    paths: [
      {
        name: 'COUNTER 4',
        quote: 'You need the other form.',
        tiers: [
          { name: 'Rubber Stamp', desc: '+4 damage when served.', cost: 14, effect: { damageAdd: 4 } },
          { name: 'Missing Signature', desc: '+7 damage when served.', cost: 26, effect: { damageAdd: 7 } },
          { name: 'Wrong Counter', desc: '+10 damage, it breaks boxes, and whoever has been served is sent back two tiles.', cost: 75, effect: { damageAdd: 10, breaksBoxes: true, knockback: 2 } },
          { name: 'Form 27-B', desc: '+45 damage, and they are sent back five tiles.', cost: 200, effect: { damageAdd: 45, knockback: 5 } },
        ],
      },
      {
        name: 'WAITING ROOM',
        quote: 'Please have a seat.',
        tiers: [
          { name: 'Extra Chair', desc: 'Four can wait.', cost: 12, effect: { seatsAdd: 1 } },
          { name: 'Old Magazines', desc: 'Six can wait, and it reaches a bit further.', cost: 26, effect: { seatsAdd: 2, rangeMult: 1.15 } },
          { name: 'Hold Music', desc: 'Eight can wait, and whoever waits takes half again the damage from everything.', cost: 70, effect: { seatsAdd: 2, stunnedTakes: 1.5 } },
          { name: 'Lunch Break', desc: 'Fourteen can wait, they take double damage, and after a while they have to take a new number.', cost: 190, effect: { seatsAdd: 6, stunnedTakes: 2, again: 9 } },
        ],
      },
      {
        name: 'EXPRESS DESK',
        quote: 'Ten questions or fewer.',
        tiers: [
          { name: 'Second Window', desc: 'Serves 25% faster.', cost: 12, effect: { intervalMult: 0.8 } },
          { name: 'Identity Check', desc: 'Hidden colleagues take a number too, and everyone it serves stays visible.', cost: 22, effect: { seesHidden: true, exposes: true } },
          { name: 'Three Windows', desc: 'Serves three at a time, and every colleague it deals with pays 1 extra Coffee.', cost: 70, effect: { targetsAdd: 2, killCoffee: 1 } },
          { name: 'Doors Closing', desc: 'Serves everyone who is waiting at once, for +18 damage.', cost: 180, effect: { targetsAdd: 20, damageAdd: 18 } },
        ],
      },
    ],
  },
  landline: {
    id: 'landline',
    name: 'Landline',
    flavour: 'Mind the cord.',
    verb: 'A phone with a long cord. You choose where the other end goes. Whoever crosses the cord trips over it: a hit, and a moment on the floor. The more often the walkway crosses the cord, the better.',
    short: 'Lay its cord across the walkway. Everyone who crosses it trips.',
    role: 'cord',
    damageClass: 'digital',
    unlockLevel: 6,
    base: { cost: 24, range: 4.5, damage: 4, stunOnHit: 0.35, rearm: 1.4 },
    paths: [
      {
        name: 'HOTLINE',
        quote: 'It is ringing again.',
        tiers: [
          { name: 'Louder Ring', desc: '+3 damage per trip.', cost: 14, effect: { damageAdd: 3 } },
          { name: 'Direct Dial', desc: '+5 damage per trip.', cost: 26, effect: { damageAdd: 5 } },
          { name: 'Red Phone', desc: '+12 damage, it breaks boxes, and bosses take double.', cost: 75, effect: { damageAdd: 12, breaksBoxes: true, bossMult: 2 } },
          { name: 'Emergency Call', desc: '+45 damage per trip, and bosses take three times as much.', cost: 200, effect: { damageAdd: 45, bossMult: 3 } },
        ],
      },
      {
        name: 'SWITCHBOARD',
        quote: 'Connecting you now.',
        tiers: [
          { name: 'Longer Cord', desc: 'The cord is a tile and a half longer.', cost: 12, effect: { rangeAdd: 1.5 } },
          { name: 'Curly Cord', desc: 'Somebody can trip over it again twice as soon.', cost: 24, effect: { rearmMult: 0.5 } },
          { name: 'Party Line', desc: 'When one trips, everyone else close to the cord gets the same hit.', cost: 70, effect: { party: 1.3 } },
          { name: 'Switchboard', desc: 'Its cord also runs to every other Landline of yours within 8 tiles, and those trip people too.', cost: 170, effect: { network: 8, damageAdd: 6 } },
        ],
      },
      {
        name: 'PLEASE HOLD',
        quote: 'Your call is important to us.',
        tiers: [
          { name: 'Please Hold', desc: 'Whoever trips stays down for 0.6 seconds.', cost: 14, effect: { stunOnHit: 0.6 } },
          { name: 'Caller ID', desc: 'Whoever trips stays visible to every tower.', cost: 18, effect: { exposes: true } },
          { name: 'Dial Tone', desc: 'Down for a full second, and they limp for three seconds after.', cost: 65, effect: { stunOnHit: 1, slowOnHit: { mult: 0.55, time: 3 } } },
          { name: 'Conference Call', desc: 'Down for two seconds, and until they are up they take double damage from everything.', cost: 180, effect: { stunOnHit: 2, stunnedTakes: 2 } },
        ],
      },
    ],
  },
  fan: {
    id: 'fan',
    name: 'Desk Fan',
    flavour: 'Speed three, all day.',
    verb: 'Blows in the direction you turn it. People walking into the wind hardly get anywhere, people with the wind behind them go a little faster, and loose paper cuts everyone in between. It also clears smoke.',
    short: 'Turn it against the crowd: walking into the wind is slow.',
    role: 'fan',
    damageClass: 'physical',
    unlockLevel: 7,
    base: { cost: 26, range: 4, headwind: 0.45, dot: 1 },
    paths: [
      {
        name: 'SPEED THREE',
        quote: 'Hold on to your papers.',
        tiers: [
          { name: 'Speed Two', desc: 'People walking into the wind go at 35%.', cost: 14, effect: { headwind: 0.35 } },
          { name: 'Speed Three', desc: 'They go at 27%, and it blows a tile further.', cost: 28, effect: { headwind: 0.27, rangeAdd: 1 } },
          { name: 'Gust', desc: 'Every 4 seconds a gust blows them back a tile and a half.', cost: 75, effect: { gust: { every: 4, tiles: 1.5 } } },
          { name: 'Wind Tunnel', desc: 'A gust every 2.5 seconds, three tiles back.', cost: 200, effect: { gust: { every: 2.5, tiles: 3 }, headwind: 0.2 } },
        ],
      },
      {
        name: 'LOOSE PAPER',
        quote: 'That was the only copy.',
        tiers: [
          { name: 'Streamers', desc: '+1.5 damage a second for everyone in the wind.', cost: 14, effect: { dotAdd: 1.5 } },
          { name: 'Sharp Edges', desc: '+2.5 damage a second.', cost: 28, effect: { dotAdd: 2.5 } },
          { name: 'Paper Storm', desc: '+5 damage a second, and it blows the lids off boxes.', cost: 80, effect: { dotAdd: 5, breaksBoxes: true } },
          { name: 'Annual Report', desc: 'Three times the damage. It is a thick report.', cost: 210, effect: { dotMult: 3 } },
        ],
      },
      {
        name: 'AIR CONDITIONING',
        quote: 'Who touched the thermostat?',
        tiers: [
          { name: 'Long Lead', desc: 'Blows a tile and a half further.', cost: 12, effect: { rangeAdd: 1.5 } },
          { name: 'Open Window', desc: 'Nobody stays hidden in the wind.', cost: 20, effect: { seesHidden: true } },
          { name: 'Air Conditioning', desc: 'Everyone in the wind is cold and takes +2 damage from every hit.', cost: 70, effect: { vulnerableAdd: 2 } },
          { name: 'Swivel Head', desc: 'Blows in all four directions at once, and the cold does +2 more.', cost: 190, effect: { allRound: true, vulnerableAdd: 2 } },
        ],
      },
    ],
  },
  projector: {
    id: 'projector',
    name: 'Overhead Projector',
    flavour: 'Can everyone see this?',
    verb: 'Shines on one colleague and stays on them. The longer the light is on somebody, the more it burns, up to five times as much. A new face starts from zero. It brings its own light, so the dark does not bother it.',
    short: 'A beam that burns hotter the longer it stays on somebody.',
    role: 'beam',
    damageClass: 'digital',
    unlockLevel: 9,
    base: { cost: 32, range: 3.6, dot: 2.4, ramp: 0.7, heatMax: 5 },
    paths: [
      {
        name: 'BULB',
        quote: 'Do not look straight into it.',
        tiers: [
          { name: 'New Bulb', desc: '+1 damage a second, before the heat.', cost: 16, effect: { dotAdd: 1 } },
          { name: 'Halogen', desc: 'Heats up half again as fast.', cost: 30, effect: { rampMult: 1.5 } },
          { name: 'Fan Broken', desc: '+4 damage a second, and it melts through boxes.', cost: 85, effect: { dotAdd: 4, breaksBoxes: true } },
          { name: 'Fire Hazard', desc: 'Twice the damage, and it gets up to nine times as hot.', cost: 220, effect: { dotMult: 2, heatMax: 9 } },
        ],
      },
      {
        name: 'TRANSPARENCIES',
        quote: 'I only have 84 slides.',
        tiers: [
          { name: 'Focus Ring', desc: 'Reaches 20% further.', cost: 12, effect: { rangeMult: 1.2 } },
          { name: 'Pointer', desc: 'Sees hidden colleagues, and whoever it shines on stays visible.', cost: 22, effect: { seesHidden: true, exposes: true } },
          { name: 'Split Screen', desc: 'Shines on three colleagues at once.', cost: 85, effect: { targetsAdd: 2 } },
          { name: 'Slide Show', desc: 'Shines on six, and reaches further again.', cost: 210, effect: { targetsAdd: 3, rangeMult: 1.15 } },
        ],
      },
      {
        name: 'NEXT SLIDE',
        quote: 'As you can see here.',
        tiers: [
          { name: 'Next, Please', desc: 'Keeps a third of its heat when it moves on.', cost: 14, effect: { heatKept: 0.34 } },
          { name: 'Remote Clicker', desc: 'Keeps two thirds of its heat.', cost: 28, effect: { heatKept: 0.67 } },
          { name: 'Spotlight', desc: 'Whoever stands in the light walks at half speed. Bosses take double.', cost: 80, effect: { slowOnHit: { mult: 0.5, time: 0.3 }, bossMult: 2 } },
          { name: 'Any Questions?', desc: 'Never cools down, and bosses take four times as much.', cost: 210, effect: { heatKept: 1, bossMult: 4 } },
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
    unlockLevel: 10,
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
        name: 'PAPER TRAY',
        quote: 'Tray 2 is empty. It is always tray 2.',
        tiers: [
          { name: 'Full Tray', desc: 'The copy works 15% faster than the original.', cost: 18, effect: { intervalMult: 0.87 } },
          { name: 'A3 Paper', desc: 'The copy reaches 15% further than the original.', cost: 30, effect: { rangeMult: 1.15 } },
          { name: 'Fast Draft', desc: 'The copy works half again as fast.', cost: 90, effect: { intervalMult: 0.7 } },
          { name: 'Double-Sided', desc: 'The copy works twice as fast again.', cost: 240, effect: { intervalMult: 0.5 } },
        ],
      },
      {
        name: 'SERVICE CONTRACT',
        quote: 'The engineer comes on Thursday. Some Thursday.',
        tiers: [
          { name: 'Bulk Paper', desc: 'Upgrades for towers around it cost 10% less.', cost: 20, effect: { discount: 0.1 } },
          { name: 'Reading Glass', desc: 'The copy sees hidden colleagues.', cost: 30, effect: { seesHidden: true } },
          { name: 'Service Contract', desc: 'Upgrades around it cost 20% less, and the copy breaks boxes.', cost: 80, effect: { discount: 0.2, breaksBoxes: true } },
          { name: 'House Style', desc: 'Towers around it hit 35% harder, the original included.', cost: 200, effect: { auraDamage: 1.35 } },
        ],
      },
    ],
  },
  tube: {
    id: 'tube',
    name: 'Internal Mail',
    flavour: 'Return to sender.',
    verb: 'A pneumatic tube. Every few seconds it sucks in whoever is furthest along and blows them out ten tiles back. They hit the floor when they land. Bosses are too heavy: they only slide back a little.',
    short: 'Sucks people up and drops them ten tiles back.',
    role: 'tube',
    damageClass: 'physical',
    unlockLevel: 11,
    special: true,
    base: { cost: 75, range: 2.2, interval: 5, damage: 8, back: 10, breaksBoxes: true },
    paths: [
      {
        name: 'VACUUM',
        quote: 'Keep your tie away from it.',
        tiers: [
          { name: 'Stronger Pump', desc: 'Takes two people at a time.', cost: 30, effect: { targetsAdd: 1 } },
          { name: 'Wide Mouth', desc: 'Reaches 25% further.', cost: 40, effect: { rangeMult: 1.25 } },
          { name: 'Group Booking', desc: 'Takes five people at a time.', cost: 110, effect: { targetsAdd: 3 } },
          { name: 'Everybody Out', desc: 'Takes twelve people at a time.', cost: 260, effect: { targetsAdd: 7 } },
        ],
      },
      {
        name: 'CAPSULE',
        quote: 'Fragile. This side up. Neither, then.',
        tiers: [
          { name: 'Hard Landing', desc: '+12 damage on landing.', cost: 25, effect: { damageAdd: 12 } },
          { name: 'Steel Capsule', desc: '+25 damage on landing.', cost: 45, effect: { damageAdd: 25 } },
          { name: 'Sharp Bends', desc: '+60 damage, and they lie still for a second.', cost: 120, effect: { damageAdd: 60, stunOnHit: 1 } },
          { name: 'Wrong Building', desc: '+250 damage on landing.', cost: 280, effect: { damageAdd: 250 } },
        ],
      },
      {
        name: 'EXPRESS',
        quote: 'Second-class post is faster than this meeting.',
        tiers: [
          { name: 'Express', desc: 'Fires 25% more often.', cost: 25, effect: { intervalMult: 0.8 } },
          { name: 'Long Tube', desc: 'Drops them five tiles further back.', cost: 45, effect: { backAdd: 5 } },
          { name: 'Double Track', desc: 'Fires half again as often.', cost: 120, effect: { intervalMult: 0.66 } },
          { name: 'Return to Sender', desc: 'Drops them all the way back at the door.', cost: 260, effect: { backAdd: 99 } },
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
  'coffee', 'autoreply', 'headphones', 'artillery', 'typewriter', 'number', 'shredder', 'thumbtacks',
  'landline', 'fan', 'pomodoro', 'projector', 'copier', 'keyboardsmash', 'chair', 'tube',
];
