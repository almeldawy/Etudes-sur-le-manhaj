/* Service worker — Études sur le manhaj (généré automatiquement par build.py) */
const VERSION = '2539487b402f';
const CACHE = 'manhaj-' + VERSION;
const FILES = [
 "./",
 "./app.js",
 "./assets/icons/apple-touch-icon.png",
 "./assets/icons/favicon-32.png",
 "./assets/icons/icon-192.png",
 "./assets/icons/icon-512.png",
 "./assets/icons/icon-maskable-192.png",
 "./assets/icons/icon-maskable-512.png",
 "./ch01.html",
 "./ch02.html",
 "./ch03.html",
 "./ch04.html",
 "./ch05.html",
 "./ch06.html",
 "./ch07.html",
 "./ch08.html",
 "./ch09.html",
 "./ch10.html",
 "./ch11.html",
 "./ch12.html",
 "./ch13.html",
 "./ch14.html",
 "./ch15.html",
 "./ch16.html",
 "./ch17.html",
 "./ch18.html",
 "./ch19.html",
 "./chapters.json",
 "./fonts/amiri-arabic-400-normal.woff2",
 "./fonts/amiri-arabic-700-normal.woff2",
 "./fonts/amiri-latin-400-normal.woff2",
 "./fonts/amiri-latin-700-normal.woff2",
 "./fonts/amiri-latin-ext-400-normal.woff2",
 "./fonts/amiri-latin-ext-700-normal.woff2",
 "./fonts/fonts.css",
 "./fonts/source-serif-4-latin-400-italic.woff2",
 "./fonts/source-serif-4-latin-400-normal.woff2",
 "./fonts/source-serif-4-latin-600-normal.woff2",
 "./fonts/source-serif-4-latin-ext-400-italic.woff2",
 "./fonts/source-serif-4-latin-ext-400-normal.woff2",
 "./fonts/source-serif-4-latin-ext-600-normal.woff2",
 "./index.html",
 "./manifest.webmanifest",
 "./style.css"
];

function notify(msg) {
  return self.clients.matchAll({ includeUncontrolled: true, type: 'window' })
    .then(cs => cs.forEach(c => c.postMessage(msg)));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    let done = 0, ok = 0;
    // fichier par fichier : un échec ne bloque pas les autres
    await Promise.all(FILES.map(async url => {
      try {
        const hit = await cache.match(url);
        if (!hit) {
          const res = await fetch(new Request(url, { cache: 'reload' }));
          if (res.ok) await cache.put(url, res);
          else throw new Error(res.status);
        }
        ok++;
      } catch (e) { /* ignoré : sera ajouté plus tard en ligne */ }
      done++;
      notify({ type: 'sw-progress', done, total: FILES.length, ok });
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('manhaj-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'sw-status') {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      let ok = 0;
      for (const url of FILES) if (await cache.match(url)) ok++;
      event.source && event.source.postMessage({ type: 'sw-status', ok, total: FILES.length, version: VERSION });
    })());
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // cache d'abord, en ignorant les paramètres d'URL
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (e) {
      // hors ligne : toute page inconnue renvoie vers l'accueil
      if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
        const home = await cache.match('./index.html');
        if (home) return home;
      }
      return new Response('', { status: 504, statusText: 'Hors ligne' });
    }
  })());
});
