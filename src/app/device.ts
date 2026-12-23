// The game as an app: on the home screen, over the whole screen, without a connection, and with a screen
// that does not fall asleep while a wave walks in.

interface AskInstall extends Event {
  prompt(): Promise<void>;
}

let ask: AskInstall | null = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  ask = e as AskInstall;
});
addEventListener('appinstalled', () => (ask = null));

export const installed = (): boolean => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true;

/** `ask`: the browser can do it now. `apple`: only by hand, with the share key. */
export const canInstall = (): 'ask' | 'apple' | null => {
  if (installed()) return null;
  if (ask) return 'ask';
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'apple' : null;
};

export async function install(): Promise<void> {
  const e = ask;
  ask = null;
  await e?.prompt();
}

/** Keeps what you have played, so it also starts in a train. */
export function offline(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register(`sw.js?v=${encodeURIComponent(__VERSION__)}&m=${__MODELS__}`).catch(() => undefined);
}

/**
 * Floors somebody can go to, fetched one by one while the title screen is up, so they are here when the
 * connection is not. Not for people who asked their browser to save data.
 */
export async function fetchAhead(floors: number[]): Promise<void> {
  if (!navigator.serviceWorker?.controller || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  for (const n of floors) {
    for (const ext of ['bin', 'webp']) {
      const url = `models/l${String(n).padStart(2, '0')}.${ext}?v=${__MODELS__}`;
      try {
        if (!(await caches.match(url))) await (await fetch(url, { priority: 'low' })).arrayBuffer();
      } catch {
        return;
      }
    }
  }
}

export const canFill = (): boolean => document.fullscreenEnabled === true && !installed();
export const filled = (): boolean => document.fullscreenElement !== null;
export async function fill(): Promise<void> {
  try {
    if (filled()) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch {
    // The browser said no. Then it stays as it is.
  }
}

let lock: WakeLockSentinel | null = null;
let wanted = false;

async function hold(): Promise<void> {
  if (!wanted || lock || document.hidden || !('wakeLock' in navigator)) return;
  try {
    lock = await navigator.wakeLock.request('screen');
    lock.addEventListener('release', () => (lock = null));
    if (!wanted) void lock.release();
  } catch {
    // Battery nearly empty, or not allowed.
  }
}
document.addEventListener('visibilitychange', () => void hold());

/** While a day is running nobody touches the screen for a minute now and then. */
export function stayAwake(on: boolean): void {
  wanted = on;
  if (on) void hold();
  else void lock?.release();
}
