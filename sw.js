// 牌桌计分器离线缓存。改了网页文件后，把下面的版本号加一，手机下次联网打开时会自动更新。
const CACHE = 'paizhuo-v2.2.0';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'art.webp', 'favicon.webp', 'icon-180.png', 'icon-192.png', 'icon-512.png',
  'guide.html', 'share.png', 'g-home.jpg', 'g-big2.jpg', 'g-ddz.jpg', 'g-merge.jpg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// 先用手机里存好的文件（断网也能开），同时在后台悄悄取新版，下次打开生效。
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async cache => {
      const cached = await cache.match(request, { ignoreSearch: true });
      const fresh = fetch(request).then(response => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      });
      if (cached) { fresh.catch(() => {}); return cached; }
      return fresh.catch(() => cache.match('index.html'));
    })
  );
});
