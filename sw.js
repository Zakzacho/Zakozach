// Darnafull service worker: app-shell cache + offline fallback.
// Bump CACHE on every publish together with the ?v= asset version.
const CACHE = 'darnafull-20261222-10';
const SHELL = [
  './', './index.html', './offline.html', './manifest.webmanifest',
  './assets/css/main.css?v=20261222-10',
  './assets/js/app.js?v=20261222-10',
  './assets/logo.svg?v=20261222-10', './assets/favicon.svg?v=20261222-10',
  './assets/icon-192.svg', './assets/icon-512.svg',
  ...['app','broadcast','broadcast-data','broadcast-schedule','comments','config','data','enhancements','i18n','icons','logic','modal','player','translations','utils']
    .map((n) => `./assets/js/${n}.js?v=20261222-10`),
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Never cache the comments backend, YouTube or broadcast media.
  if (url.origin !== location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
      .catch(async () => (await caches.match('./index.html')) || caches.match('./offline.html')));
    return;
  }
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
    return res;
  })));
});
