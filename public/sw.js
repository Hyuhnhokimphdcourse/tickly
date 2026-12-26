/*
 * Tickly service worker — makes the installed web app open offline.
 * The precache list and version are filled in at build time by scripts/pwa-postexport.mjs;
 * this source file only runs as-is in development, where it caches nothing.
 */
const VERSION = '__VERSION__';
const BASE = '__BASE__';
const PRECACHE = /* __PRECACHE__ */ [];
const CACHE = 'tickly-' + VERSION;
const NAV_TIMEOUT_MS = 3500;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // one by one, so a single missing file cannot abort the install
    await Promise.all(PRECACHE.map(url => cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // keep the previous version too: a page still running the old bundle may lazily load one of its
    // route chunks, which the new deploy no longer has on the server
    const mine = (await caches.keys()).filter(k => k.startsWith('tickly-')).sort().reverse();
    const keep = new Set([CACHE, mine.find(k => k !== CACHE)]);
    for (const key of mine) if (!keep.has(key)) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'version' && event.source) event.source.postMessage({ type: 'version', version: VERSION });
});

function shell() {
  return caches.open(CACHE).then(c => c.match(BASE + 'index.html')).then(r => r || caches.match(BASE));
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // only this app's own files; Google / Anthropic API calls go straight to the network
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;

  if (req.mode === 'navigate') {
    // network first (a new deploy shows up on the next launch), cached shell when offline or slow
    event.respondWith((async () => {
      const timeout = new Promise(resolve => setTimeout(() => resolve(null), NAV_TIMEOUT_MS));
      try {
        const res = await Promise.race([fetch(req), timeout]);
        if (res && res.ok) return res;
        const cached = await shell();
        return cached || res || fetch(req);
      } catch {
        const cached = await shell();
        return cached || Response.error();
      }
    })());
    return;
  }

  // photo-search models (~30 MB): own cache that survives app updates
  if (url.pathname.startsWith(BASE + 'ocr/')) {
    event.respondWith((async () => {
      const cache = await caches.open('ocr-tickly-1');
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone()).catch(() => undefined);
      return res;
    })());
    return;
  }

  // hashed bundles, fonts, icons: cache first, then network (and keep a copy)
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => undefined);
    return res;
  })());
});
