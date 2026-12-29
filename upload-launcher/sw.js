/* 연호 업로드 런처 — 서비스워커 (최소 구성)
   - 셸(index/css/js/icons/manifest)은 캐시 우선, 없으면 네트워크
   - data.json 은 항상 네트워크 우선(매일 새벽 4:20·블로그 초안 동기화 갱신 반영) + 실패 시 캐시 폴백 */

var VERSION = 'yh-upload-launcher-v6';   /* v6 — 9:16 썸네일 카드 + 블로그 섹션 첫 화면 통합 + 네이버 클립 버튼 링크(프로필=초록 버튼 · 스튜디오=보조 링크) */
var SHELL_CACHE = VERSION + '-shell';
var DATA_CACHE = VERSION + '-data';

var SHELL_FILES = [
  './',
  './index.html',
  './styles.css?v=20261230-thumb',
  './app.js?v=20261230-thumb',
  './assets/thumb_ep07.png',
  './manifest.webmanifest?v=20261229-orig',
  './icons/icon-192.png?v=20261229-orig',
  './icons/icon-512.png?v=20261229-orig',
  './icons/icon-maskable-512.png?v=20261229-orig',
  './icons/apple-touch-icon.png?v=20261229-orig',
  './icons/favicon-32.png?v=20261229-orig',
  './icons/favicon.ico?v=20261229-orig'
];

var SCOPE_PATH = new URL('./', self.registration.scope).pathname;
var DATA_PATH = new URL('data.json', self.registration.scope).pathname;
var DATA_KEY = new URL(DATA_PATH, self.location.origin).href;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(function (cache) { return cache.addAll(SHELL_FILES); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf(VERSION) !== 0) return caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;

  /* data.json — 네트워크 우선 */
  if (url.pathname === DATA_PATH) {
    event.respondWith((async function () {
      var cache = await caches.open(DATA_CACHE);
      try {
        var fresh = await fetch(new Request(DATA_KEY + '?sw=' + Date.now(), { cache: 'no-store' }));
        if (fresh && fresh.ok) {
          await cache.put(DATA_KEY, fresh.clone());
          return fresh;
        }
        throw new Error('data.json HTTP ' + (fresh ? fresh.status : 'error'));
      } catch (err) {
        var cached = await cache.match(DATA_KEY);
        if (cached) return cached;
        return new Response(JSON.stringify({ error: 'offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
    })());
    return;
  }

  /* 페이지 이동 — 네트워크 우선, 오프라인이면 셸 캐시 */
  if (req.mode === 'navigate') {
    event.respondWith((async function () {
      var cache = await caches.open(SHELL_CACHE);
      try {
        var fresh = await fetch(req);
        if (fresh && fresh.ok) {
          cache.put('./index.html', fresh.clone());
        }
        return fresh;
      } catch (err) {
        var cached = await cache.match('./index.html') || await cache.match('./');
        return cached || Response.error();
      }
    })());
    return;
  }

  /* 그 밖의 셸 자원 — 캐시 우선 */
  event.respondWith((async function () {
    var cache = await caches.open(SHELL_CACHE);
    var cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    try {
      var fresh = await fetch(req);
      if (fresh && fresh.ok) cache.put(req, fresh.clone());
      return fresh;
    } catch (err) {
      return Response.error();
    }
  })());
});
