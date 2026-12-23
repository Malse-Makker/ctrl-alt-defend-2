/**
 * Furniture taller than a person: a tower that aims cannot see past it. Everything lower (desks,
 * sofas, planters, counters) blocks building only, so what you see is what counts.
 * tests/board.test.ts compares this list with the models.
 */
export const TALL: ReadonlySet<string> = new Set([
  'pillar', 'mail_slots', 'cabinets_tall', 'fridge', 'vending', 'bookcase', 'wardrobe',
  'wall_low', 'partition', 'paternoster', 'sorter', 'lift_core', 'van', 'truck', 'lift_shaft', 'stairwell', 'stage_curtain', 'rack', 'rack_hot',
  'tribune_back', 'kitchen_tall', 'server_wall', 'cooling_unit', 'brick_pier', 'stack_boxes',
]);

/** Glass: you can see through it, but nobody can build in it. */
export const GLASS: ReadonlySet<string> = new Set(['glass_wall', 'glass_room', 'mirror_glass']);
