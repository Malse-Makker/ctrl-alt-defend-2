// Draws the app icons from the red key: public/icon-192.png, icon-512.png and icon-mask.png.
// tsx tools/icons.ts
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const key = readFileSync('public/favicon.svg', 'utf8');
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? execSync('command -v google-chrome-stable || command -v google-chrome || command -v chromium', { shell: '/bin/sh' }).toString().trim(), headless: true, args: ['--no-sandbox'] });
try {
  const p = await b.newPage();
  // A maskable icon loses its corners on some phones: the key stays inside the middle 80%.
  for (const [out, size, part] of [['icon-192', 192, 0.84], ['icon-512', 512, 0.84], ['icon-mask', 512, 0.6]] as const) {
    await p.setViewport({ width: size, height: size });
    await p.setContent(`<style>*{margin:0}body{display:grid;place-items:center;height:100vh;background:#17383a}svg{width:${part * 100}%;height:${part * 100}%}</style>${key}`);
    await p.screenshot({ path: `public/${out}.png` });
  }
} finally {
  await b.close();
}
