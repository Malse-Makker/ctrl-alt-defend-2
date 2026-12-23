// The signs on the wall of this office. One small picture per habit of a colleague and per talent of
// a tower, used on every card, on the keyboard and over people's heads. Whoever cannot read the
// words can read these. Drawn on a 24 grid; `cut` takes a piece out again.

interface Glyph {
  fill?: string;
  /** Drawn in the colour of the plate, on top of `fill`. */
  cut?: string;
  line?: string;
  /** Lines in the colour of the plate. */
  slit?: string;
  w?: number;
}

const head = (x: number, y: number, r: number): string => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const HEART = 'M12 20.500C5.500 15.800 3 12.700 3 9.200 3 6.300 5.200 4.300 7.700 4.300c1.800 0 3.400 1 4.300 2.700.9-1.700 2.500-2.700 4.300-2.700 2.500 0 4.700 2 4.700 4.900 0 3.500-2.500 6.600-9 11.300z';
const PLUG = 'M6 8.500h12v3.700a6 6 0 0 1-4.700 5.900V21h-2.600v-2.900A6 6 0 0 1 6 12.200zM7.800 3h2.400v5H7.800zM13.800 3h2.400v5h-2.400z';
const CUP = 'M4 7h12.500v2h1.300a3.200 3.200 0 0 1 0 6.400h-1.600A5 5 0 0 1 11.500 19H9a5 5 0 0 1-5-5zM16.500 11v2.500h1.100a1.250 1.250 0 0 0 0-2.500z';
const NO = 'M4 4l16 16';

const GLYPH = {
  // ---- what people do
  box: { fill: 'M12 2.800 21 6.800v10.400l-9 4-9-4V6.800z', slit: 'M3.500 7.200 12 11l8.500-3.800M12 11v9.500M7.400 4.900l8.700 3.900v3.400' },
  hidden: { fill: 'M12 2c2.400 0 4 1.200 4.700 2.800C19.400 5 21 7 21 9.300c0 3-2.500 5.200-5.700 5.200H8.700C5.500 14.500 3 12.300 3 9.300 3 7 4.600 5 7.300 4.800 8 3.200 9.600 2 12 2zM7.500 16.300h9L15.300 22H8.700z', cut: `${head(8.8, 9.2, 1.7)}${head(15.2, 9.2, 1.7)}` },
  helmet: { fill: 'M3.700 15a8.300 8.300 0 0 1 16.600 0zM2 16.200h20v3H2z', slit: 'M9.300 7.600V12M14.700 7.600V12' },
  noplug: { fill: PLUG, slit: 'M5.500 2.500l16 16', line: NO },
  fast: { fill: 'M8 3h5.500v6.800l6 2.200c1 .4 1.500 1.200 1.500 2.200V16H8zM' + `${head(10.5, 19, 2.3).slice(1)}M${head(18, 19, 2.3).slice(1)}`, line: 'M2 5.500h3.500M1.800 10h3.700M2 14.500h3.500', w: 1.9 },
  heal: { fill: HEART, cut: 'M10.500 7.300h3v3h3v3h-3v3h-3v-3h-3v-3h3z' },
  haste: { fill: 'M4 2.500h2.600V22H4zM8 3.500h13l-3.500 4.700L21 13H8z', cut: 'M10 5.700l2.700 2.500L10 10.800zM13.500 5.700l2.700 2.500-2.700 2.600z' },
  off: { line: 'M12 3v8.500M7.200 6.200a8 8 0 1 0 9.600 0', w: 3 },
  loud: { fill: 'M3 9h4.500L16 4v16l-8.500-5H3zM5.500 15.500h3l1.200 5H6.800z', line: 'M18.800 9c1.300 1.800 1.300 4.200 0 6', w: 2.200 },
  two: { fill: `${head(8, 6.200, 3.300)}${head(16, 6.200, 3.300)}M12 10.800c5.500 0 8 3.200 8.500 10.200h-17c.5-7 3-10.200 8.500-10.200z`, slit: 'M12 11v10.500' },
  sleep: { line: 'M3.500 11h6l-6 8h6.500M13 3h7l-7 9.500h7.500', w: 2.700 },
  many: { fill: `${head(12, 6.500, 3.500)}${head(4.800, 9, 2.500)}${head(19.200, 9, 2.500)}M12 11.200c4 0 5.800 2.800 6 8.800H6c.2-6 2-8.800 6-8.800zM1 19c0-4 1.200-6.300 4.500-6.300C4.600 14.500 4.300 16.500 4.300 19zM23 19c0-4-1.200-6.300-4.500-6.300.9 1.800 1.200 3.800 1.200 6.300z` },
  nocup: { fill: CUP, slit: 'M5.500 2.500l16 16', line: NO },
  slide: { fill: 'M2.500 3h19v2.500h-1.200v10h-7l3.700 6h-2.800l-1.400-2.300-.8-1.500-2.200 3.800H7l3.700-6h-7v-10H2.500z', cut: 'M6.500 12.500v-3h2v3zM10 12.500v-5h2v5zM13.500 12.500V8.300h2v4.200z' },
  sweep: { fill: 'M18.500 1.800l2.300 1.400-6.300 9.600 2 1.300-1.300 2-8-5.200 1.300-2 2.700 1.800zM6.500 12.300l8.300 5.400-2.800 4.300H2.800z', slit: 'M8 21.500l2.300-4M5.500 20.500l2.800-4.300' },
  slow: { fill: `M2 20c0-1.700 1.300-3 3-3h.8a7 7 0 1 1 11.700-.7l1.200-.2V9.500l-1.900-3 1.700-1 1.500 2.500L21.500 5.500l1.700 1-2 3.300V16c0 2.300-1.700 4-4 4z`, slit: 'M11.500 10.500a2.300 2.300 0 1 1-2.300 2.300 4.300 4.300 0 0 1 4.300-4.300' },
  cry: { fill: 'M12 2c1 4.500 6.500 7.500 6.500 13a6.500 6.500 0 0 1-13 0C5.500 9.500 11 6.500 12 2z', slit: 'M8.700 15a3.400 3.400 0 0 0 3.300 3.300' },
  smoke: { fill: 'M7 20a5 5 0 0 1-1-9.900A6 6 0 0 1 17.500 8.500 5.800 5.800 0 0 1 17 20z', slit: 'M8 15.500h8M10 12.300h7' },
  swap: { fill: 'M2 7.300 8 2.500v3.200h12v3.300H8v3.100zM22 16.700l-6 4.800v-3.200H4V15h12v-3.100z' },
  shield: { fill: 'M12 2l8.500 3v6c0 5.500-3.500 9-8.500 11-5-2-8.500-5.500-8.500-11V5z', slit: 'M8 11.800l3 3 5.200-5.600' },
  audit: { line: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM14.500 14.500 21 21', w: 3 },
  rush: { line: 'M20.500 12.500a8.500 8.500 0 1 1-17 0 8.500 8.500 0 0 1 17 0zM12 7.500v5l3.500 2.500M9.500 1.800h5', w: 2.500 },
  bell: { fill: 'M12 1.800a1.700 1.700 0 0 1 1.700 1.900c3 .8 4.800 3.300 4.800 6.800v4l2.300 3v1.500H3.200v-1.500l2.300-3v-4c0-3.500 1.800-6 4.800-6.800A1.700 1.700 0 0 1 12 1.800zM9.300 20.300h5.400a2.700 2.700 0 0 1-5.400 0z' },
  parcel: { fill: 'M10.300 1h3.400v3.800h3L12 9.700 7.300 4.800h3zM2.500 11.200h19V22.500h-19z', slit: 'M12 11.200v5', w: 3.400 },
  double: { fill: `${head(7, 6.500, 3.500)}M7 11.300c4 0 5.800 2.900 6 9.200H1c.2-6.300 2-9.200 6-9.200z`, line: 'M15.500 9.500c0-3.700 6-3.700 6 0 0 3-6 5-6 9H22', w: 2.600 },
  boss: { fill: 'M3 7l4.500 4L12 4l4.500 7L21 7l-1.700 10H4.700zM4.700 18.500h14.600V21H4.700z' },
  // ---- what towers do
  plug: { fill: PLUG },
  hammer: { fill: 'M13.200 2.800 21.200 10.800 18 14l-2.600-2.600L6.200 20.600a2 2 0 0 1-2.800-2.800l9.200-9.200L10 6z' },
  hit: { fill: 'M12 1.500l2.300 5.600 5.100-3.300-1.600 5.900 5.700 1.300-5.200 2.900 3.400 5-5.900-1.200-.9 5.800L12 18.700l-2.900 4.800-.9-5.800-5.900 1.200 3.400-5L.5 11l5.700-1.300-1.600-5.900 5.100 3.300z' },
  speed: { line: 'M20 13.500a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 9v4.500M9.500 2h5M18.500 5.800l1.500 1.500', w: 2.600 },
  range: { fill: 'M1.500 12 8 5.300v4.300h8V5.300L22.500 12 16 18.700v-4.300H8v4.300z' },
  hold: { fill: 'M7.800 2h8.400L22 7.800v8.400L16.200 22H7.800L2 16.200V7.800z', cut: 'M7.800 7h3v10h-3zM13.200 7h3v10h-3z' },
  push: { fill: 'M1.500 12 9 5.500v4h7.500v5H9v4zM18.500 4h3v16h-3z' },
  crack: { fill: 'M12 2.800 21 6.800v10.400l-9 4-9-4V6.800z', slit: 'M13 2l-3.500 6.500 4.500 3-4 5 2.500 5.500', w: 2.600 },
  eye: { fill: 'M12 4.500c5.500 0 9 4.200 10.500 7.500-1.500 3.300-5 7.500-10.500 7.500S3 15.300 1.500 12C3 8.700 6.500 4.500 12 4.500z', cut: head(12, 12, 4.600), },
  coffee: { fill: CUP, line: 'M8 2v2.500M12 2v2.500', w: 2 },
  target: { line: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16.500 12a4.500 4.500 0 1 1-9 0 4.500 4.500 0 0 1 9 0z', fill: head(12, 12, 1.800), w: 2.300 },
  everywhere: { fill: `M12 1l3.500 4.500h-2.200v5.200h5.200V8.500L23 12l-4.500 3.500v-2.200h-5.200v5.200h2.200L12 23l-3.500-4.500h2.200v-5.200H5.500v2.200L1 12l4.500-3.500v2.200h5.200V5.500H8.500z` },
  through: { fill: 'M1.500 10.500h14v-4L23 12l-7.500 5.500v-4h-14z', slit: 'M6.500 3v18M11.500 3v18' , w: 1.800 },
  help: { fill: 'M8 8h8v8H8zM10.500 1.500h3v4h-3zM10.500 18.500h3v4h-3zM1.500 10.500h4v3h-4zM18.500 10.500h4v3h-4z', cut: 'M11 9.700h2V11h1.300v2H13v1.300h-2V13H9.700v-2H11z' },
  heat: { fill: 'M12.500 1.500c.5 4 5.500 6 5.500 12a6 6 0 0 1-12.500.500c0-2.500 1.200-4 2.200-5.300.3 1.300 1 2.200 2 2.600C9.200 7.500 10 4 12.500 1.500z', cut: 'M12 20.200a2.800 2.800 0 0 1-2.800-2.900c0-1.800 1.500-2.700 2.500-4.300 1.500 1.500 3.200 2.500 3.200 4.400A2.800 2.800 0 0 1 12 20.200z' },
  wind: { line: 'M2 9h11.500a3 3 0 1 0-2.900-3.800M2 13.500h16a3 3 0 1 1-2.900 3.800M2 18h7.500', w: 2.500 },
  water: { fill: 'M12 2c1 4.500 6.500 7.500 6.500 13a6.500 6.500 0 0 1-13 0C5.500 9.500 11 6.500 12 2z' },
  copy: { fill: 'M8 2h13v14h-3.500V5.500H8zM3 7h13v15H3z', cut: 'M5.500 11h8v1.800h-8zM5.500 15h8v1.800h-8z' },
  spark: { fill: 'M13.500 1.500 4.500 13.500h6L9 22.500l10-13h-6.300z' },
  // ---- judgement
  mark: { fill: `${head(8.500, 8, 4)}M8.500 13.300c4.800 0 7.100 2.700 7.500 8.200H1c.4-5.500 2.700-8.200 7.500-8.200zM13.500 1.500h9v9h-9z`, cut: 'M17.200 3h1.600v2.200H21v1.600h-2.200V9h-1.600V6.800H15V5.200h2.200z' },
  tap: { fill: 'M8.700 3.300a2 2 0 0 1 4 0V10.200l5.900 1.400c1.400.3 2.300 1.600 2.100 3l-.8 4.900a3 3 0 0 1-3 2.500h-6.100a3 3 0 0 1-2.400-1.200L3.600 14.900a1.700 1.700 0 0 1 2.500-2.300l2.600 2.200z' },
  up: { fill: 'M12 2.500 21.500 12.200H16V21.500H8V12.200H2.500z' },
  nobuild: { fill: 'M3 10h18v11H3zM7 5h10v4H7z', slit: 'M5.500 2.500l16 16', line: NO },
  noup: { fill: 'M12 2.500 21.500 12.200H16V21.500H8V12.200H2.500z', slit: 'M5.500 2.500l16 16', line: NO },
  yes: { line: 'M4.500 12.500l5 5.500L19.500 6', w: 4 },
  no: { line: 'M5.500 5.500l13 13M18.500 5.500l-13 13', w: 4 },
} satisfies Record<string, Glyph>;

export type SignName = keyof typeof GLYPH;
export const SIGNS = Object.keys(GLYPH) as SignName[];

/** warn: what somebody does. power: what a tower does. good, bad: does it work. */
export type Tone = 'warn' | 'power' | 'good' | 'bad' | 'plain';
export const TONES: Record<Tone, { plate: string; ink: string }> = {
  warn: { plate: '#f0b429', ink: '#1d2421' },
  power: { plate: '#14696a', ink: '#fbf8f0' },
  good: { plate: '#2f8a4c', ink: '#fbf8f0' },
  bad: { plate: '#c9331d', ink: '#fbf8f0' },
  plain: { plate: 'transparent', ink: 'currentColor' },
};

/** A hammer has the colour of the base of every PHYSICAL tower, a plug that of the DIGITAL ones. */
const plateOf = (name: SignName, tone: Tone): string => (name === 'hammer' && tone === 'power' ? '#c9331d' : TONES[tone].plate);

/** The picture without a plate, in the colour of the text around it. `back` is what lies behind it. */
export function glyph(name: SignName, ink = 'currentColor', back = 'var(--paper)'): string {
  const g: Glyph = GLYPH[name];
  const w = g.w ?? 2.200;
  const line = (d: string, c: string, k: number): string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `${g.fill ? `<path d="${g.fill}" fill="${ink}" fill-rule="evenodd"/>` : ''}${g.cut ? `<path d="${g.cut}" fill="${back}"/>` : ''}${g.slit ? line(g.slit, back, g.w && !g.line ? g.w : g.line ? 4 : 1.700) : ''}${g.line ? line(g.line, ink, w) : ''}`;
}

/** Yellow plates stand on a point, blue ones on a side, answers are round: colour is never the only difference. */
export function sign(name: SignName, tone: Tone = 'power', size = 24): string {
  const { ink } = TONES[tone];
  const plate = plateOf(name, tone);
  const body = glyph(name, ink, tone === 'plain' ? 'var(--paper)' : plate);
  if (tone === 'plain') return `<svg class="sg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${body}</svg>`;
  const round = tone === 'good' || tone === 'bad';
  return `<svg class="sg" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true" focusable="false">${round ? `<circle cx="16" cy="16" r="16" fill="${plate}"/>` : tone === 'warn' ? `<rect x="4.500" y="4.500" width="23" height="23" rx="4" transform="rotate(45 16 16)" fill="${plate}"/>` : `<rect width="32" height="32" rx="6" fill="${plate}"/>`}<g transform="${tone === 'warn' ? 'translate(7 7) scale(.75)' : round ? 'translate(6.400 6.400) scale(.8)' : 'translate(5 5) scale(.917)'}">${body}</g></svg>`;
}

/** The same sign on a canvas, 128 pixels around the middle: for the sheet of pictures the floor uses. */
export function paint(c: CanvasRenderingContext2D, name: SignName, tone: Exclude<Tone, 'plain'>): void {
  const { ink } = TONES[tone];
  const plate = plateOf(name, tone);
  const g: Glyph = GLYPH[name];
  c.save();
  c.fillStyle = '#1d2421';
  const shape = (r: number): void => {
    c.beginPath();
    if (tone === 'warn') {
      c.save();
      c.rotate(Math.PI / 4);
      const s = r * 0.74;
      c.roundRect(-s, -s, s * 2, s * 2, r * 0.24);
      c.restore();
    } else if (tone === 'power') c.roundRect(-r * 0.92, -r * 0.92, r * 1.84, r * 1.84, r * 0.35);
    else c.arc(0, 0, r, 0, Math.PI * 2);
    c.fill();
  };
  shape(63);
  c.fillStyle = plate;
  shape(56);
  const k = tone === 'warn' ? 2.700 : 3.300;
  c.scale(k, k);
  c.translate(-12, -12);
  c.lineCap = c.lineJoin = 'round';
  if (g.fill) {
    c.fillStyle = ink;
    c.fill(new Path2D(g.fill), 'evenodd');
  }
  if (g.cut) {
    c.fillStyle = plate;
    c.fill(new Path2D(g.cut));
  }
  const line = (d: string, col: string, w: number): void => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke(new Path2D(d));
  };
  if (g.slit) line(g.slit, plate, g.w && !g.line ? g.w : g.line ? 4 : 1.700);
  if (g.line) line(g.line, ink, g.w ?? 2.200);
  c.restore();
}

/** The same in words, for whoever points at one or has it read out. */
export const SAY: Record<SignName, string> = {
  box: 'Carries a box', hidden: 'Hides', helmet: 'PHYSICAL towers hardly hurt', noplug: 'DIGITAL towers hardly hurt', fast: 'Fast', heal: 'Makes others stronger', haste: 'Makes others faster', off: 'Turns DIGITAL towers off', loud: 'Every tower aims here',
  two: 'Two in one', sleep: 'Wakes up when you hit', many: 'Many people', nocup: 'Stops your Coffee', slide: 'Hides behind a slide', sweep: 'Cleans the floor', slow: 'Slow', cry: 'Makes towers stop', smoke: 'Smoke', swap: 'Swaps towers', shield: 'Protects others',
  audit: 'Stops your biggest tower', rush: 'Everyone gets faster', bell: 'Makes people jump ahead', parcel: 'Puts a parcel on your tower', double: 'Copies people', boss: 'Boss', plug: 'DIGITAL', hammer: 'PHYSICAL', hit: 'Damage', speed: 'Speed', range: 'Range', hold: 'Makes them stand still', push: 'Pushes them back', crack: 'Boxes do not stop it', eye: 'Finds who is hiding',
  coffee: 'Makes Coffee', target: 'Who it aims at', everywhere: 'Reaches everywhere', through: 'Goes through people', help: 'Helps the towers next to it', heat: 'Gets hotter', wind: 'Wind', water: 'Water', copy: 'Copies a tower', mark: 'Every tower hurts them more', up: 'A better model', tap: 'Tap it', nobuild: 'You cannot build', noup: 'You cannot upgrade', spark: 'Sparks', yes: 'Works', no: 'Does not work',
};
