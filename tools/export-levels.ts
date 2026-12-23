// Writes the floors as JSON for the Blender scripts: npx tsx tools/export-levels.ts
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../src/sim/data/levels';
import { TITLE } from '../src/sim/data/levels/title';

writeFileSync(new URL('../art/blender/levels.json', import.meta.url), JSON.stringify({ 0: TITLE, ...LEVELS }));
console.log(`exported ${Object.keys(LEVELS).length} floor(s)`);
