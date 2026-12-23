// Keeps the parts of the game you have used. Files with a hash in their name never change, so those come
// from the drawer. The page itself comes from the server when there is one.
const CACHE = 'cad2';
const MODELS = new URL(location.href).searchParams.get('m');

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'manifest.json', 'favicon.svg'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const c = await caches.open(CACHE);
      const keys = await c.keys();
      // Models of an older version are of no use to anybody.
      for (const k of keys) {
        const u = new URL(k.url);
        if (u.pathname.includes('/models/') && u.searchParams.get('v') !== MODELS) await c.delete(k);
      }
      // Code of older versions: the last sixty files are more than two versions.
      const code = keys.filter((k) => new URL(k.url).pathname.includes('/assets/'));
      for (const k of code.slice(0, Math.max(0, code.length - 60))) await c.delete(k);
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const { pathname: p } = u;
  if (p.includes('/api/') || p.endsWith('/mp') || p.endsWith('/version.json')) return;
  if (p.includes('/assets/') || p.includes('/models/')) {
    e.respondWith(
      caches.open(CACHE).then(async (c) => {
        const hit = await c.match(e.request);
        if (hit) return hit;
        const r = await fetch(e.request);
        if (r.status === 200) e.waitUntil(c.put(e.request, r.clone()).catch(() => undefined));
        return r;
      }),
    );
    return;
  }
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          if (r.ok) {
            const copy = r.clone();
            e.waitUntil(caches.open(CACHE).then((c) => c.put('./', copy)));
          }
          return r;
        })
        .catch(() => caches.match('./').then((r) => r ?? Response.error())),
    );
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request).then((r) => r ?? Response.error())));
});
