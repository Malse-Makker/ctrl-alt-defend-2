import { readFileSync } from 'node:fs';
import { startServer } from './server';

declare const __VERSION__: string | undefined;

const version = typeof __VERSION__ === 'string' ? __VERSION__ : readFileSync('VERSION', 'utf8').trim();
const port = Number(process.env.MP_PORT ?? 8001);
const { close } = startServer({ port, version, origins: (process.env.MP_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean) });
console.log(`teams ${version} on ${port}`);
for (const sig of ['SIGTERM', 'SIGINT'] as const) process.on(sig, () => void close().then(() => process.exit(0)));
