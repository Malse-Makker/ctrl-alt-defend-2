import type { LevelDef } from '../level-types';
import { L1 } from './l01';
import { L2 } from './l02';
import { L3 } from './l03';
import { L4 } from './l04';
import { L5 } from './l05';
import { L6 } from './l06';
import { L7 } from './l07';
import { L8 } from './l08';
import { L9 } from './l09';

/** Floors up to this one are finished. Later ones only show up while developing. */
export const READY = 2;
const dev = (import.meta as { env?: { DEV?: boolean } }).env?.DEV ?? true;

export const LEVELS: Record<number, LevelDef> = Object.fromEntries([L1, L2, L3, L4, L5, L6, L7, L8, L9].filter((l) => dev || l.id <= READY).map((l) => [l.id, l]));
export const LEVEL_COUNT = 15;
