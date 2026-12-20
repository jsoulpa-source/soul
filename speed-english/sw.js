/* 라이트업 잉글리시 — 서비스워커 (lightup-hermes-2026-12-20.2)
   캐시를 두지 않고 네트워크로 그대로 보낸다(고치면 새로고침만으로 바로 반영).
   홈 화면 추가/앱 설치가 되도록 등록만 담당한다. */
var SW_VERSION = 'lightup-hermes-2026-12-20.2';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(self.clients.claim().then(function () {
    return caches.keys().then(function (ks) {
      return Promise.all(ks.map(function (k) { return caches.delete(k); }));
    });
  }));
});
self.addEventListener('fetch', function () { /* 기본 네트워크 요청 그대로 */ });
