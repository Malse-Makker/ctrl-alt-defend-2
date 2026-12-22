// Two browsers, one team, from the invite to the result: tsx tools/team.ts outdir [1440x810] [390x844]
// Needs the game (npm run dev) and the team server (npm run mp), or BASE pointing at both.
import { execSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import puppeteer, { type Browser, type Page } from 'puppeteer-core';

const [out = '.', ...sizes] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const base = process.env.BASE ?? 'http://127.0.0.1:5180';
const chrome = execSync('command -v google-chrome-stable || command -v google-chrome || command -v chromium', { shell: '/bin/sh' }).toString().trim();
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
let bad = 0;
const check = (what: string, ok: boolean, more = ''): void => {
  if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${more ? `  (${more})` : ''}`);
};

const open = async (who: string, size: string, path: string): Promise<{ b: Browser; p: Page }> => {
  const [w, h] = size.split('x').map(Number);
  const touch = w < 900 || h < 520;
  // A browser each: the second tab of one browser gets no frames.
  const b = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--ignore-gpu-blocklist', `--use-angle=${process.env.ANGLE ?? 'gl-egl'}`, '--mute-audio'] });
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: touch, isMobile: touch });
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(`[${who}]`, m.text().slice(0, 500)));
  p.on('pageerror', (e) => {
    bad++;
    console.log(`[${who}]`, String((e as Error).stack ?? e).slice(0, 700));
  });
  await p.goto(base + path, { waitUntil: 'load' });
  await p.waitForFunction('window.flow && window.__n > 3', { timeout: 30000, polling: 100 });
  return { b, p };
};
const press = (p: Page, words: string): Promise<unknown> => p.evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(words)})&&!b.disabled)?.click()`);
const until = (p: Page, js: string, ms = 20000): Promise<unknown> => p.waitForFunction(js, { timeout: ms, polling: 100 });
const type = async (p: Page, sel: string, words: string): Promise<void> => {
  await p.evaluate(`document.querySelector('${sel}').value=''`);
  await p.type(sel, words);
};
const place = (p: Page, k: string): Promise<unknown> => p.evaluate(`(()=>{const r=flow.round,g=r.g;let best=null,far=1e9;for(let y=0;y<g.board.h;y++)for(let x=0;x<g.board.w;x++)if(g.canPlace('${k}',x,y,r.me).ok){const d=g.board.walkDistance(x+.5,y+.5);if(d<far){far=d;best=[x,y]}}return best&&r.send({c:'place',k:'${k}',tx:best[0],ty:best[1]})})()`);

const a = await open('Ana', sizes[0] ?? '1440x810', '/');
let b: { b: Browser; p: Page } | null = null;
try {
  await press(a.p, 'Work as a team');
  await until(a.p, "document.querySelector('.teamdoor')");
  await wait(900);
  await a.p.screenshot({ path: `${out}/door.png` });
  await type(a.p, '#team-name', 'Ana');
  await press(a.p, 'Start a team');
  await until(a.p, "document.querySelector('.meeting')");
  const code = (await a.p.evaluate('flow.team.info.code')) as string;
  check('a code', /^[A-Z2-9]{5}$/.test(code), code);
  check('the code is in the address', a.p.url().endsWith(`?join=${code}`));
  b = await open('Bo', sizes[1] ?? '390x844', `/?join=${code}`);
  await until(b.p, "document.querySelector('.teamdoor')");
  await wait(900);
  await b.p.screenshot({ path: `${out}/invited.png` });
  await type(b.p, '#team-name', 'Bo de Vries');
  await press(b.p, 'Join');
  await until(b.p, "document.querySelector('.meeting')");
  await until(a.p, 'flow.team.info.players.length===2');
  await wait(500);
  await a.p.screenshot({ path: `${out}/lobby-host.png` });
  await b.p.screenshot({ path: `${out}/lobby-guest.png` });
  check('only the host can start', (await b.p.evaluate("document.querySelector('.meeting .go2').disabled")) === true);
  await press(a.p, 'Clock in together');
  await Promise.all([until(a.p, 'flow.round&&!flow.busy'), until(b.p, 'flow.round&&!flow.busy')]);
  await place(a.p, 'autoreply');
  // The same spot would be refused, so the guest waits until the first one stands.
  await until(b.p, 'flow.round.g.s.towers.length===1');
  await place(b.p, 'autoreply');
  await until(a.p, 'flow.round.g.s.towers.length===2');
  await until(b.p, 'flow.round.g.s.towers.length===2');
  check('two owners', JSON.stringify(await a.p.evaluate('flow.round.g.s.towers.map(t=>t.owner).sort()')) === '[0,1]');
  check('hands off', ((await b.p.evaluate("flow.round.send({c:'sell',id:flow.round.g.s.towers.find(t=>t.owner===0).id}).why")) as string) === 'That is not your tower.');
  await a.p.evaluate("flow.round.send({c:'next'})");
  await until(b.p, "flow.round.g.s.phase==='running'");
  await b.p.evaluate('flow.round.driver.crew.tellCall(0)');
  await b.p.evaluate('flow.round.driver.crew.tellMark(8.5,6.5)');
  await until(a.p, "document.querySelector('.said p')");
  await wait(700);
  await a.p.screenshot({ path: `${out}/day-host.png` });
  await b.p.screenshot({ path: `${out}/day-guest.png` });
  await a.p.evaluate("document.querySelector('.crew').click()");
  await b.p.evaluate("document.querySelector('.crew').click()");
  await wait(300);
  await a.p.screenshot({ path: `${out}/crew-host.png` });
  await b.p.screenshot({ path: `${out}/crew-guest.png` });
  const had = (await b.p.evaluate('flow.round.g.coffee(1)')) as number;
  await a.p.evaluate("flow.round.send({c:'gift',to:1,n:5})");
  await wait(600);
  check('a gift arrives', ((await b.p.evaluate('flow.round.g.coffee(1)')) as number) >= had + 4.9);
  await press(a.p, 'Speed');
  await a.p.evaluate('flow.round.driver.crew.speed(3)');
  await wait(6000);
  const behind = async (p: Page): Promise<number> => (await p.evaluate('flow.round.driver.ahead')) as number;
  check('the picture keeps up at triple speed', (await behind(a.p)) < 60 && (await behind(b.p)) < 60, `${await behind(a.p)} and ${await behind(b.p)} ticks in hand`);
  check('both copies are right', (await a.p.evaluate('flow.round.driver.repairs')) === 0 && (await b.p.evaluate('flow.round.driver.repairs')) === 0);
  await a.p.evaluate('flow.round.driver.crew.pause(true)');
  await wait(500);
  const t = await b.p.evaluate('flow.round.g.s.tick');
  await wait(700);
  check('the host pauses for everyone', (await b.p.evaluate('flow.round.g.s.tick')) === t && (await b.p.evaluate('flow.round.paused')) === true);
  await a.p.evaluate('flow.round.driver.crew.pause(false)');
  await b.p.reload({ waitUntil: 'load' });
  await until(b.p, 'window.flow?.round&&!flow.busy', 30000);
  check('a refresh gives your chair back', (await b.p.evaluate('flow.round.me')) === 1);
  await wait(2500);
  check('and the same day', Math.abs(((await b.p.evaluate('flow.round.g.s.tick')) as number) - ((await a.p.evaluate('flow.round.g.s.tick')) as number)) < 45 && (await b.p.evaluate('flow.round.driver.repairs')) === 0);
  // Nobody builds any more, so this ends by itself.
  await until(a.p, "document.querySelector('.card')", 100000);
  await until(b.p, "document.querySelector('.card')", 10000);
  await wait(2500);
  await a.p.screenshot({ path: `${out}/end-host.png` });
  await b.p.screenshot({ path: `${out}/end-guest.png` });
  await press(b.p, 'Back to the team');
  await until(b.p, "document.querySelector('.meeting')");
  await press(a.p, 'Back to the team');
  await until(a.p, "document.querySelector('.meeting')&&!flow.busy");
  await press(a.p, 'Clock in together');
  await until(b.p, 'flow.round&&!flow.busy');
  check('a second day', (await b.p.evaluate('flow.round.g.s.tick')) === 0);
  await wait(1500);
  await a.p.evaluate('flow.menu()');
  await press(a.p, 'Leave the team');
  await until(b.p, 'flow.team.info.players[0].gone');
  check('the other one becomes host', (await b.p.evaluate('flow.team.host')) === true);
  check('the address is clean after leaving', !a.p.url().includes('join'));
} finally {
  await a.b.close();
  await b?.b.close();
}
console.log(bad ? `${bad} problem(s)` : 'all good');
process.exit(bad ? 1 : 0);
