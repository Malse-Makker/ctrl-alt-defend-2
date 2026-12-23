// One job a day, the same for everybody who knows the floor: a twist, and the same people in the same
// order. No server needed, the date says enough.
import { LEVELS } from '../sim/data/levels';
import type { Options } from '../sim/game';
import { hashText, rollFrom } from '../sim/math';
import { twistsFor, type TwistId } from '../sim/twists';

/** Recognition for the first time you finish the job of the day. */
export const JOB_PAY = 4;

export interface Job {
  /** The date as a number: 20261223. It is the seed as well. */
  day: number;
  floor: number;
  twist: TwistId;
}

export const dayOf = (d: Date): number => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

/** When you have finished this floor there is enough on the keyboard to make a day of it. */
export const JOB_FROM = 3;

/**
 * `known`: the highest floor somebody has finished. Every day the building is shuffled the same way for
 * everybody, and your job is on the first floor you know. The first floor of all is too small for a twist.
 */
export function jobOf(day: number, known: number): Job {
  let first = 2;
  let low = Infinity;
  for (let f = 2; f <= known && LEVELS[f]; f++) {
    const { value } = rollFrom(hashText(`${day}/${f}`));
    if (value < low) [first, low] = [f, value];
  }
  const list = twistsFor(LEVELS[first]);
  return { day, floor: first, twist: list[Math.floor(rollFrom(hashText(`${first}/${day}/twist`)).value * list.length)] };
}

/** No perks: everybody starts the same. */
export const jobOptions = (j: Job): Options => ({ seed: j.day, twist: j.twist });
