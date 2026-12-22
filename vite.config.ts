import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';

const version = readFileSync('VERSION', 'utf8').trim();
const commit = (() => {
  if (process.env.GIT_COMMIT) return process.env.GIT_COMMIT;
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'unknown';
  }
})();

/** Changes when a model changes, so browsers can keep models for a year. */
const models = readdirSync('public/models')
  .sort()
  .reduce((h, f) => h.update(readFileSync(`public/models/${f}`)), createHash('sha256'))
  .digest('hex')
  .slice(0, 8);

/** /version.json tells which build is live. */
const versionFile: Plugin = {
  name: 'version-file',
  closeBundle() {
    mkdirSync('dist', { recursive: true });
    writeFileSync('dist/version.json', `${JSON.stringify({ version, commit, built: new Date().toISOString() })}\n`);
  },
};

export default defineConfig({
  base: './',
  define: { __VERSION__: JSON.stringify(version), __COMMIT__: JSON.stringify(commit), __MODELS__: JSON.stringify(models) },
  plugins: [versionFile],
  server: { proxy: { '/mp': { target: 'http://127.0.0.1:8098', ws: true } } },
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
  test: { include: ['tests/**/*.test.ts'] },
} as Parameters<typeof defineConfig>[0]);
