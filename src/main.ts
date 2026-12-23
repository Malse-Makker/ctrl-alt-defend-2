import './ui/base.css';
import { App } from './app/app';
import { offline } from './app/device';
import { Flow } from './app/flow';
import { LEVELS } from './sim/data/levels';

/** Something on this computer cannot draw the game: say so in words instead of showing nothing. */
function sorry(e: unknown): void {
  console.error(e);
  const p = document.createElement('p');
  p.style.cssText = 'position:fixed;inset:0;margin:auto;width:min(420px,90vw);height:fit-content;padding:22px 26px;background:#f6f0e1;border-radius:4px;font-size:17px;z-index:30';
  // Only blame the browser when it really has no WebGL 2; a file that did not arrive is something else.
  const draws = !!document.createElement('canvas').getContext('webgl2');
  p.textContent = draws ? 'The office did not open: something did not load. Check your connection and refresh the page.' : 'This browser cannot draw the office. It needs WebGL 2: try a recent Chrome, Firefox, Edge or Safari, and check that hardware acceleration is on.';
  document.body.append(p);
}

try {
  const app = await App.open();
  app.run();
  const flow = new Flow(app);
  const q = new URLSearchParams(location.search);
  await flow.start();
  offline();
  // For looking at a floor straight away while building the game.
  if (import.meta.env.DEV) {
    const { BOTS } = await import('./sim/bots');
    /** Let a bot play on: seconds of play in one go, for pictures of a busy floor. */
    const skip = (seconds: number, bot = 'solid'): void => {
      const r = (flow as unknown as { round: { g: import('./sim/game').Game; view: { bodies: Map<number, unknown> }; nextUp(): void } }).round;
      const b = BOTS[bot]();
      b.act(r.g, true);
      if (r.g.s.phase === 'plan') r.g.start();
      for (let i = 0; i < seconds * 30 && r.g.s.phase === 'running'; i++) {
        r.g.step();
        if (r.g.events.length > 400) r.g.events.splice(0, 300);
        if (i % 30 === 0) b.act(r.g, false);
      }
      // How the day ended still has to be seen.
      r.g.events.splice(0, r.g.events.length, ...r.g.events.filter((e) => e.t === 'end'));
      r.view.bodies.clear();
      r.nextUp();
    };
    Object.assign(window, { app, flow, skip });
    const n = Number(q.get('floor'));
    if (LEVELS[n]) await flow.play(n);
  }
} catch (e) {
  sorry(e);
}
