// Somebody who cannot read: does with a real mouse or finger what the pointing hand shows, and nothing
// else. npx tsx tools/follow.ts [floor] [size] [speed] [easy]
import { execSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const [floor = '1', size = '1440x810', speed = '8', easy = ''] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const touch = w < 900 || h < 520;
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? execSync('command -v google-chrome-stable || command -v google-chrome || command -v chromium').toString().trim(), args: ['--no-sandbox', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
interface Look {
  over: string | null;
  wave: number;
  focus: number;
  card: boolean;
  now: { to: { x: number; y: number }; from?: { x: number; y: number } } | null;
  towers: string;
  /** What it is about. Empty: waiting for Coffee. */
  what: string;
}
try {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, hasTouch: touch, isMobile: touch });
  p.on('pageerror', (e) => console.log('[pageerror]', String(e).slice(0, 400)));
  await p.goto(`${process.env.BASE ?? 'http://127.0.0.1:5180'}/?floor=${floor}`, { waitUntil: 'load' });
  await p.waitForFunction('window.flow?.round && !flow.busy', { timeout: 30000, polling: 100 });
  await p.evaluate(`app.store.p.settings.speed=${speed};app.store.p.settings.quality='low';app.gov.choose();flow.round.g.s.easy=${easy === 'easy'}`);
  let acts = 0;
  let stuck = 0;
  let last = '';
  const t0 = Date.now();
  for (;;) {
    const q = (await p.evaluate(`(()=>{const r=flow.round;if(!r)return {over:'left'};const g=r.g;r.guide.asked=Math.max(r.guide.asked,3);return {over:g.s.phase==='won'||g.s.phase==='lost'||g.over?String(g.s.phase):null,wave:g.s.wave,focus:Math.ceil(g.s.focus),card:!!document.querySelector('.meet .ok'),now:r.guide.pointer.now,towers:g.s.towers.map((t)=>t.k+t.lv).join(' '),what:JSON.stringify(r.guide.step??'')}})()`)) as Look;
    if (q.over || Date.now() - t0 > Number(process.env.MAX ?? 70) * 1000) {
      if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT as `${string}.png` });
      console.log(`floor ${floor} ${size} ${easy}: ${q.over ?? 'out of time'}, wave ${q.wave}, focus ${q.focus}, ${acts} taps in ${Math.round((Date.now() - t0) / 1000)} s\n  ${q.towers}`);
      break;
    }
    if (q.card) await (await p.$('.meet .ok'))?.[touch ? 'tap' : 'click']().catch(() => undefined);
    else if (q.now && (q.what !== '""' || q.now.from)) {
      const { to, from } = q.now;
      const key = JSON.stringify([q.towers, Math.round(to.x), Math.round(to.y)]);
      stuck = key === last ? stuck + 1 : 0;
      last = key;
      if (stuck === 12 && q.what !== '""') console.log('  the hand keeps pointing at the same thing:', key.slice(0, 200), q.what);
      acts++;
      if (from && touch) {
        await p.touchscreen.touchStart(from.x, from.y);
        // Dragged with a finger the tower hangs above it, a bit less at the very bottom of the screen.
        const y = to.y + 54 <= h - 80 ? to.y + 54 : (to.y + 0.675 * h) / 1.675;
        for (let i = 1; i <= 5; i++) await p.touchscreen.touchMove(from.x + ((to.x - from.x) * i) / 5, from.y + ((y - from.y) * i) / 5);
        await wait(40);
        await p.touchscreen.touchEnd();
      } else if (from) {
        await p.mouse.move(from.x, from.y);
        await p.mouse.down();
        await p.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 3 });
        await p.mouse.move(to.x, to.y, { steps: 3 });
        await wait(40);
        await p.mouse.up();
      } else if (touch) await p.touchscreen.tap(to.x, to.y);
      else await p.mouse.click(to.x, to.y);
    }
    await wait(120);
  }
} finally {
  await b.close();
}
