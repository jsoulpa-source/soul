/* 정나영 — 서비스워커 (v2026-12-17)
   캐시를 두지 않고 그대로 네트워크로 보낸다(앱을 고치면 새로고침만으로 바로 반영).
   홈 화면에 추가/앱 설치가 되도록 등록만 담당한다. */
var SW_VERSION = 'jeongnayeong-2026-12-17';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k); }));
    });
  }));
});
self.addEventListener('fetch', function () { /* 기본 네트워크 요청 그대로 */ });
