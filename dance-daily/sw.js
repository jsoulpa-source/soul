/* 하루 1~5분 무대 기본기·쇼츠 댄스 따라 하기 — service worker */
const CACHE = 'dance-daily-v29-bside';
const CORE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './videos/twostep-sunja.mp4', './videos/twostep-pose.json', './videos/neon-pose.json', './videos/neon-sunja-v2.mp4', './videos/neon-sunja-v2-pose.json', './videos/slickback-sunja.mp4', './videos/slickback-pose.json', './videos/b-palm-sunja.mp4', './videos/b-palm-pose.json', './videos/b-heart-sunja.mp4', './videos/b-heart-pose.json', './videos/b-elbow-sunja.mp4', './videos/b-elbow-pose.json', './videos/b-high-sunja.mp4', './videos/b-high-pose.json', './videos/b-bounce-sunja.mp4', './videos/b-bounce-pose.json', './videos/b-rock-sunja.mp4', './videos/b-rock-pose.json', './videos/b-heel-sunja.mp4', './videos/b-heel-pose.json', './videos/neon-sunja.mp4', './videos/neon-sunja-pose.json', './videos/b-side-sunja.mp4', './videos/b-side-pose.json'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  // 동영상 구간 요청(Range)은 받아오는 대로 흘려보내고, 오프라인이면 캐시된 전체 파일로 대체
  if (req.headers.has('range')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(url.pathname).then((c) => c || new Response('', { status: 503, statusText: 'offline' })))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('offline', { status: 503, statusText: 'offline' });
      });
    })
  );
});
