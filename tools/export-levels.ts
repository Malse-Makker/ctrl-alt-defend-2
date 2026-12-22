// Writes the floors as JSON for the Blender scripts: npx tsx tools/export-levels.ts
import { writeFileSync } from 'node:fs';
import { LEVELS } from '../src/sim/data/levels';

writeFileSync(new URL('../art/blender/levels.json', import.meta.url), JSON.stringify(LEVELS));
console.log(`exported ${Object.keys(LEVELS).length} floor(s)`);
