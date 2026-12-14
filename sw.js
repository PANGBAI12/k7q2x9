/* 自律打卡 service worker — 离线可用，且优先拿新代码 */
const V = 'zilv-v22';
const ASSETS = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './app.css?v=21',
  './app.js?v=21',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(V).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => {})
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 代码类资源：网络优先（保证拿到新版），断网时回落到缓存
function networkFirst(req) {
  return fetch(req, { cache: 'no-store' })
    .then((res) => {
      const copy = res.clone();
      caches.open(V).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    })
    .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;

  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req));
    return;
  }

  if (/\.(js|css|webmanifest)(\?|$)/.test(req.url)) {
    e.respondWith(networkFirst(req));
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(V).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }))
  );
});
