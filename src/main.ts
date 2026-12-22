import './ui/base.css';
import { Stage } from './render/stage';
import { Room } from './render/room';
import { Puppets } from './render/puppets';
import { Fx, C } from './render/fx';
import { Portraits } from './render/portrait';
import { Hud, type HudView } from './ui/hud';
import { TOWERS, TOWER_ORDER } from './sim/data/towers';
import { L1 } from './sim/data/levels/l01';
import { makeTrack, trackAt } from './sim/path';

const stage = new Stage(document.querySelector<HTMLCanvasElement>('#stage')!);
const q = new URLSearchParams(location.search);
const num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d);

const HOT = '1234567890QWER';

interface Shot {
  kind: string;
  x: number;
  y: number;
  z: number;
  to: Walker;
  t: number;
}
interface Walker {
  kind: string;
  d: number;
  v: number;
  hp: number;
  flash: number;
}

/** The style frame: the first floor with a day running through it. The real game replaces this. */
async function run(): Promise<void> {
  const [pup] = await Promise.all([Puppets.load(stage), document.fonts.load('800 20px "National Park Variable"').catch(() => 0), document.fonts.load('700 20px "Barlow Condensed"').catch(() => 0)]);
  const shots = new Portraits(stage, pup);
  const view: HudView = { focus: 100, focusMax: 100, coffee: 146, hour: 9, wave: 3, waves: 12, phase: 'ready', speed: 1, paused: false, cad: 0.4, picked: null, prices: {} };
  const hud = new Hud(document.querySelector('#ui')!, {
    pick: (id) => (view.picked = view.picked === id ? null : id),
    start: () => (view.phase = 'wave'),
    cad: () => {
      view.cad = 0;
      stage.addShake(0.8);
    },
    speed: () => (view.speed = (view.speed % 3) + 1),
    pause: () => (view.paused = !view.paused),
    menu: () => undefined,
    sound: () => true,
  });
  hud.setShop(
    TOWER_ORDER.map((id, i) => {
      const t = TOWERS[id];
      view.prices[id] = t.base.cost;
      return { id, name: t.name, short: t.short, price: t.base.cost, hotkey: HOT[i], special: t.special, lockedUntil: pup.has(`towers/${id}`) ? undefined : t.unlockLevel, image: pup.has(`towers/${id}`) ? shots.take({ kind: `towers/${id}/000`, size: 160, tall: 1.12, mid: 0.42 }) : undefined };
    }),
  );
  const face = (k: string): string => shots.take({ kind: `people/${k}`, size: 96, tall: 0.72, mid: 0.98, pitch: 0.18 });
  hud.setNext([
    { image: face('intern'), n: 9, name: 'The Intern' },
    { image: face('newhire'), n: 4, name: 'The New Hire' },
    { image: face('chaser'), n: 6, name: 'The Chaser' },
  ]);
  const fit = (): void => {
    const i = hud.insets();
    stage.insets = i;
    stage.resize(innerWidth, innerHeight);
  };
  fit();
  const room = await Room.load(stage, L1);
  const fx = new Fx(stage);
  stage.scene.add(room.group, pup.group, fx.mesh);
  stage.casters.add(room.shadows, pup.shadows);
  addEventListener('resize', () => {
    fit();
    room.setView(stage.view);
  });
  if (q.has('sheet')) {
    const def = TOWERS.autoreply;
    hud.showSheet({ def, tiers: [2, 1, 0], image: shots.take({ kind: 'towers/autoreply/210', size: 192, tall: 1.2, mid: 0.45 }), facts: [['Damage', '3.4'], ['Reload', '0.32 s'], ['Range', '3.4']], costs: [50, 14, null], coffee: 40, sell: 31, target: { label: 'First', prev() {}, next() {} }, buy() {}, sellIt() {}, close: () => hud.showSheet(null) });
  }
  let hour = num('hour', 9.5);
  const track = makeTrack(L1.paths[0]);
  let t = 0;
  let last = performance.now();
  stage.zoom = num('zoom', 1);
  stage.pan.set(num('px', 0), num('py', 0));
  const towers = [
    { k: 'coffee', x: 9.5, z: 4.5, t: q.get('ct') ?? '000', aim: 0, cd: 1, kick: 0 },
    { k: 'autoreply', x: 12.5, z: 6.5, t: q.get('at') ?? '000', aim: 0, cd: 0, kick: 0 },
    { k: 'autoreply', x: 4.5, z: 7.5, t: '310', aim: 0, cd: 0, kick: 0 },
    { k: 'autoreply', x: 10.5, z: 2.5, t: '042', aim: 0, cd: 0, kick: 0 },
    { k: 'coffee', x: 16.5, z: 7.5, t: '240', aim: 0, cd: 2.4, kick: 0 },
    { k: 'autoreply', x: 18.5, z: 6.5, t: '204', aim: 0, cd: 0, kick: 0 },
  ];
  const people: Walker[] = [];
  const mail: Shot[] = [];
  let next = 0;
  let n = 0;
  const step = (dt: number): void => {
    t += dt;
    if (!q.has('hour')) hour = 8.75 + ((t * 0.12) % 9.5);
    next -= dt;
    if (next <= 0) {
      const kind = ['intern', 'intern', 'newhire', 'chaser', 'chaser', 'intern'][n++ % 6];
      people.push({ kind, d: 0, v: kind === 'chaser' ? 2.4 : kind === 'intern' ? 1.35 : 1, hp: kind === 'newhire' ? 14 : 7, flash: 0 });
      next = kind === 'chaser' ? 0.5 : 1.1;
    }
    for (const p of people) {
      p.d += p.v * dt;
      p.flash = Math.max(0, p.flash - dt * 6);
    }
    for (const w of towers) {
      w.cd -= dt;
      w.kick = Math.max(0, w.kick - dt * 5);
      if (w.k === 'coffee') {
        if (w.cd <= 0) {
          w.cd = 5;
          w.kick = 1;
          view.coffee += 2;
          fx.number('+2', w.x, 1.15, w.z, C.mustard, 0.3, 'cup');
          fx.burst('puff', 4, w.x, 0.85, w.z, { speed: 0.12, up: 0.5, size: 0.16, to: 0.4, life: 1.1, c: [C.white], a: 0.5, drag: 0.6, spin: 1 });
        }
        continue;
      }
      let best: Walker | null = null;
      for (const p of people) {
        const s = trackAt(track, p.d);
        if (Math.hypot(s.x - w.x, s.y - w.z) < 3.4 && (!best || p.d > best.d)) best = p;
      }
      if (best) {
        const s = trackAt(track, best.d);
        const a = Math.atan2(s.x - w.x, s.y - w.z);
        let da = a - w.aim;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        w.aim += da * Math.min(1, dt * 12);
        if (w.cd <= 0) {
          w.cd = w.t === '042' ? 0.22 : 0.5;
          w.kick = 1;
          mail.push({ kind: w.t[0] >= '3' ? 'items/mail_red' : 'items/mail', x: w.x + Math.sin(w.aim) * 0.4, y: 0.75, z: w.z + Math.cos(w.aim) * 0.4, to: best, t: 0 });
          fx.bit('glow', w.x + Math.sin(w.aim) * 0.42, 0.75, w.z + Math.cos(w.aim) * 0.42, { life: 0.12, s0: 0.5, s1: 0.8, c: C.cream, add: 1, a: 0.7 });
        }
      }
    }
    for (let i = mail.length - 1; i >= 0; i--) {
      const m = mail[i];
      m.t += dt;
      const s = trackAt(track, m.to.d);
      const dx = s.x - m.x;
      const dy = 0.75 - m.y;
      const dz = s.y - m.z;
      const l = Math.hypot(dx, dy, dz);
      const v = 9 * dt;
      if (l <= v) {
        mail.splice(i, 1);
        m.to.hp -= 1.4;
        m.to.flash = 1;
        fx.burst('paper', 3, s.x, 0.8, s.y, { speed: 1.3, up: 1.6, g: 4, size: 0.12, to: 0.1, life: 0.7, c: [C.white, C.cream], floor: true });
        fx.bit('spark', s.x, 0.8, s.y, { life: 0.14, s0: 0.25, s1: 0.6, c: C.mustard, add: 1, rot: Math.random() * 6 });
        if (m.to.hp <= 0 && people.includes(m.to)) {
          people.splice(people.indexOf(m.to), 1);
          view.coffee += 1;
          fx.number('+1', s.x, 1.35, s.y, C.mustard, 0.26, 'cup');
          fx.burst('puff', 7, s.x, 0.5, s.y, { speed: 1.1, up: 0.7, size: 0.3, to: 0.65, life: 0.5, c: [C.white, C.cream], a: 0.9, drag: 3, spin: 2 });
          fx.burst('paper', 8, s.x, 0.8, s.y, { speed: 2, up: 3, g: 6, size: 0.17, to: 0.14, life: 1.2, c: [C.white, C.cream, C.pink], floor: true, spin: 9 });
          fx.bit('ring', s.x, 0.03, s.y, { life: 0.35, s0: 0.3, s1: 1.7, c: C.white, flat: true, a: 0.7 });
        }
      } else {
        m.x += (dx / l) * v;
        m.y += (dy / l) * v;
        m.z += (dz / l) * v;
      }
    }
    for (let i = people.length - 1; i >= 0; i--)
      if (people[i].d >= track.len - 0.3) {
        people.splice(i, 1);
        view.focus = view.focus <= 4 ? 100 : view.focus - 2;
        stage.addShake(0.25);
        stage.setPulse(0.5);
      }
  };
  for (let i = 0; i < num('skip', 12) * 30; i++) step(1 / 30);
  fx.clear();
  let pulse = 0;
  const frame = (now: number): void => {
    const dt = view.paused ? 0 : Math.min(0.05, (now - last) / 1000);
    last = now;
    pulse = Math.max(0, pulse - dt * 2);
    stage.setPulse(pulse);
    for (let k = 0; k < view.speed; k++) step(dt);
    stage.setHour(hour);
    view.hour = hour;
    view.cad = Math.min(1, view.cad + dt / 12);
    pup.begin();
    for (const p of people) {
      const s = trackAt(track, p.d);
      pup.add(`people/${p.kind}`, { x: s.x, y: 0, z: s.y, turn: Math.atan2(s.dx, s.dy), phase: p.d * 5.4, stride: 1, flash: p.flash * 0.5, squash: p.flash * -0.08, lean: p.kind === 'chaser' ? 0.16 : 0.04 });
      fx.now('blob', s.x, 0.012, s.y, 0.85, C.ink, 0.42, { flat: true });
    }
    for (const w of towers) {
      pup.add(`towers/${w.k}/${w.t}`, { x: w.x, y: 0, z: w.z, turn: 0, aim: w.aim, kick: w.kick, squash: w.kick * -0.05, spin: t * 1.5, scale: 1.08 });
      fx.now('blob', w.x, 0.012, w.z, 1.35, C.ink, 0.45, { flat: true });
    }
    for (const m of mail) pup.add(m.kind, { x: m.x, y: m.y, z: m.z, turn: Math.atan2(trackAt(track, m.to.d).x - m.x, trackAt(track, m.to.d).y - m.z), spin: Math.sin(m.t * 20) * 0.5 });
    for (const m of L1.movers ?? []) pup.add(`movers/${m.m}`, { x: m.x, y: 0, z: m.y, turn: ((m.t ?? 0) * -Math.PI) / 2, spin: t * 0.8, open: 0.5 + 0.5 * Math.sin(t) });
    pup.add('movers/yourdesk', { x: L1.desk[0] + 0.5, y: 0, z: L1.desk[1] + 0.5, turn: 0 });
    pup.end();
    fx.end(dt);
    hud.update(view, dt);
    stage.render(dt);
    const w = window as unknown as { __n?: number };
    w.__n = (w.__n ?? 0) + 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

void run();
