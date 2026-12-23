// Drawn for this game on a 24 grid: square ends, 2 px, like the legends on an old keyboard.
const svg = (body: string, extra = ''): string => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;

export const ICON = {
  pause: svg('<path d="M8 5v14M16 5v14" stroke-width="4" stroke-linecap="butt"/>'),
  play: svg('<path d="M7 4.5 19 12 7 19.5z" fill="currentColor" stroke-linejoin="round"/>'),
  one: svg('<path d="M9 5.5 17 12 9 18.5z" fill="currentColor" stroke-linejoin="round"/>'),
  two: svg('<path d="M4 6.5 11 12l-7 5.5zM13 6.5 20 12l-7 5.5z" fill="currentColor" stroke-linejoin="round"/>'),
  three: svg('<path d="M2.5 8 8 12l-5.5 4zM9.5 8 15 12l-5.5 4zM16.5 8 22 12l-5.5 4z" fill="currentColor" stroke-linejoin="round" stroke-width="1.6"/>'),
  sound: svg('<path d="M4 9.500h3.500L12 5.500v13L7.5 14.500H4zM15.5 9c1.2 1.7 1.2 4.3 0 6M18.5 6.500c2.7 3.2 2.7 7.8 0 11"/>'),
  mute: svg('<path d="M4 9.500h3.500L12 5.500v13L7.5 14.500H4zM16 9.500l5 5M21 9.500l-5 5"/>'),
  menu: svg('<path d="M5 7h14M5 12h14M5 17h14"/>'),
  close: svg('<path d="M6.5 6.500l11 11M17.5 6.500l-11 11"/>'),
  back: svg('<path d="M14.5 5.5 8 12l6.5 6.5"/>'),
  next: svg('<path d="M9.5 5.5 16 12l-6.5 6.5"/>'),
  lock: svg('<path d="M6 11h12v8.500H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>'),
  cup: svg('<path d="M4.5 7.500h11.500l-.8 9.200a2 2 0 0 1-2 1.800H7.300a2 2 0 0 1-2-1.800zM16 9.500h1.800a2.4 2.4 0 0 1 0 5.200H15.6" stroke-linejoin="round"/>'),
  star: svg('<path d="M12 3.500l2.6 5.5 6 .7-4.4 4.1 1.2 5.900L12 16.800l-5.4 2.9 1.2-5.900L3.4 9.700l6-.700z" fill="currentColor" stroke-linejoin="round" stroke-width="1.4"/>'),
  aim: svg('<circle cx="12" cy="12" r="6.5"/><path d="M12 2.500v4M12 17.500v4M2.5 12h4M17.5 12h4"/>'),
  people: svg('<circle cx="8.5" cy="8" r="3"/><path d="M3 19c0-3.6 2.4-5.5 5.5-5.500S14 15.4 14 19"/><path d="M15.5 5.200a3 3 0 0 1 0 5.600M17 13.800c2.5.500 4 2.3 4 5.2"/>'),
  gear: svg('<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.2 2.200M16.2 16.200l2.2 2.200M18.4 5.600l-2.2 2.200M7.8 16.200l-2.2 2.2"/>'),
  book: svg('<path d="M5 4.500h11.500a2 2 0 0 1 2 2v13H7a2 2 0 0 1-2-2zM5 17.500a2 2 0 0 1 2-2h11.500M9 8.500h6"/>'),
  retry: svg('<path d="M5 12a7 7 0 1 0 2.3-5.200M5 4.500V8h3.5"/>'),
  check: svg('<path d="M5 12.5 10 17.5 19.5 7"/>'),
  up: svg('<path d="M12 3.500 20.500 12.500H15.500V20.500H8.500V12.500H3.500z" fill="currentColor" stroke-linejoin="round"/>'),
  hand: svg('<path d="M9 12.500V5a1.700 1.700 0 0 1 3.400 0v5.500l5.200 1c1.500.3 2.400 1.500 2.200 3l-.6 4c-.2 1.500-1.400 2.500-2.900 2.500h-4.100c-1 0-1.900-.4-2.500-1.200L5 14.800c-.6-.8-.4-1.800.3-2.300.7-.5 1.600-.4 2.200.2z" fill="currentColor" stroke-linejoin="round"/>'),
  turn: svg('<path d="M18.5 8.500A7.5 7.5 0 1 0 19.5 13M19 4v4.800h-4.8"/>'),
} as const;
export type IconName = keyof typeof ICON;
