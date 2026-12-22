// Opens the game in headless Chrome and saves a screenshot. For looking, and for frame times.
// tsx tools/shot.ts out.png "/?hour=10" 1440x810 [gl-egl|vulkan|swiftshader] [wait ms]
import { execSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const [out = 'shot.png', path = '/', size = '1440x810', angle = 'gl-egl', wait = '1500'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const base = process.env.BASE ?? 'http://127.0.0.1:5180';
const dpr = Number(process.env.DPR ?? 1);
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? execSync('command -v google-chrome-stable || command -v google-chrome || command -v chromium', { shell: '/bin/sh' }).toString().trim(), headless: true, args: ['--no-sandbox', '--ignore-gpu-blocklist', `--use-angle=${angle}`, '--mute-audio', '--disable-frame-rate-limit', '--disable-gpu-vsync'] });
try {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: dpr, hasTouch: w < 900, isMobile: w < 900 });
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(`[${m.type()}]`, m.text().slice(0, 1500)));
  p.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 800)));
  await p.goto(base + path, { waitUntil: 'load' });
  await p.waitForFunction('window.__n > 3', { timeout: 30000, polling: 100 });
  await new Promise((r) => setTimeout(r, Number(wait)));
  const fps = await p.evaluate('new Promise(r=>{const a=window.__n,t=performance.now();setTimeout(()=>r(((window.__n-a)*1000/(performance.now()-t)).toFixed(1)),1500)})');
  await p.screenshot({ path: out as `${string}.png` });
  console.log(`${out} ${size}@${dpr} ${angle}: ${fps} fps`);
} finally {
  await b.close();
}
