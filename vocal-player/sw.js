/* 연호 스튜디오 — 서비스워커
   캐시를 오래 쌓아 두지 않고, 버전이 올라가면 예전 캐시를 지운다.
   → 아이콘·매니페스트를 바꿔도 다음 실행에 바로 새 것으로 뜬다. */
const CACHE = 'yh-studio-v7.0.2-2026-11-30-ariana-whistle';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    } catch (err) { /* noop */ }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', function () { /* 기본 네트워크 요청 그대로 */ });
