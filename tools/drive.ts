// Plays the game by script in headless Chrome and takes pictures on the way.
// tsx tools/drive.ts 1440x810 outdir "/?floor=1" "wait 1500; shot a; key 2; move 700 300; click 700 300; eval app.gov.fps; tap 200 300; tile 4 7; shot b"
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import puppeteer, { type KeyInput } from 'puppeteer-core';

const [size = '1440x810', out = '.', path = '/', script = 'wait 1000; shot a'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const [w, h] = size.split('x').map(Number);
const base = process.env.BASE ?? 'http://127.0.0.1:5180';
const touch = w < 900 || h < 520;
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? execSync('command -v google-chrome-stable || command -v google-chrome || command -v chromium', { shell: '/bin/sh' }).toString().trim(), headless: true, args: ['--no-sandbox', '--ignore-gpu-blocklist', `--use-angle=${process.env.ANGLE ?? 'gl-egl'}`, '--mute-audio', '--autoplay-policy=no-user-gesture-required', ...(process.env.FREE ? ['--disable-frame-rate-limit', '--disable-gpu-vsync'] : [])] });
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
try {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: Number(process.env.DPR ?? 1), hasTouch: touch, isMobile: touch });
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(`[${m.type()}]`, m.text().slice(0, 900)));
  p.on('pageerror', (e) => console.log('[pageerror]', String((e as Error).stack ?? e).slice(0, 900)));
  await p.goto(base + path, { waitUntil: 'load' });
  await p.waitForFunction(path.includes('floor') ? 'window.flow?.round && !flow.busy' : 'window.flow && window.__n > 3', { timeout: 30000, polling: 100 });
  // Headless Chrome draws at 30 fps with vsync on, and the governor would answer that with fewer pixels.
  if (!process.env.AUTO) await p.evaluate("app.store.p.settings.quality=innerWidth<900?'medium':'high';app.gov.choose()");
  // Where a tile is on screen.
  const tile = async (x: number, y: number): Promise<[number, number]> => (await p.evaluate(`(()=>{const q=app.stage.project(${x + 0.5},0,${y + 0.5});return [q.x,q.y]})()`)) as [number, number];
  for (const line of script.split(';').map((s) => s.trim()).filter(Boolean)) {
    const [cmd, ...a] = line.split(/\s+/);
    if (cmd === 'wait') await wait(Number(a[0]));
    else if (cmd === 'shot') await p.screenshot({ path: `${out}/${a[0]}.png` as `${string}.png` });
    else if (cmd === 'key') await p.keyboard.press(a[0] as KeyInput);
    else if (cmd === 'move') await p.mouse.move(Number(a[0]), Number(a[1]));
    else if (cmd === 'click') await p.mouse.click(Number(a[0]), Number(a[1]));
    else if (cmd === 'tap') await p.touchscreen.tap(Number(a[0]), Number(a[1]));
    else if (cmd === 'hover') await p.mouse.move(...(await tile(Number(a[0]), Number(a[1]))));
    else if (cmd === 'tile') await p.mouse.click(...(await tile(Number(a[0]), Number(a[1]))));
    else if (cmd === 'touch') await p.touchscreen.tap(...(await tile(Number(a[0]), Number(a[1]))));
    else if (cmd === 'press') {
      const el = await p.$(a.join(' '));
      if (!el) console.log('not found:', a.join(' '));
      else if (touch) await el.tap();
      else await el.click();
    } else if (cmd === 'text') await p.evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(a.join(' '))}))?.click()`);
    else if (cmd === 'run') console.log(await p.evaluate(readFileSync(a[0], 'utf8')));
    else if (cmd === 'eval') console.log(JSON.stringify(await p.evaluate(a.join(' '))));
  }
} finally {
  await b.close();
}
