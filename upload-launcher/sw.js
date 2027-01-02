/* 연호 업로드 런처 — 서비스워커 (최소 구성)
   - 셸(index/css/js/icons/manifest)은 캐시 우선, 없으면 네트워크
   - data.json·ai-tracking.json 은 항상 네트워크 우선(매일 새벽 4:20·블로그 초안 동기화·AI 추천 일일 갱신 반영) + 실패 시 캐시 폴백 */

var VERSION = 'yh-upload-launcher-v11';   /* v11 — 1번 카드 맨 아래에 「📝 오늘 블로그」 통합(제목 1줄 + 제목+본문 복사 | ✏️ 블로그 앱 + 접힌 미리보기) · 하단 큰 3번 블로그 카드 제거 */
var SHELL_CACHE = VERSION + '-shell';
var DATA_CACHE = VERSION + '-data';

var SHELL_FILES = [
  './',
  './index.html',
  './styles.css?v=20270102-v11',
  './app.js?v=20270102-v11',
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
var AI_PATH = new URL('ai-tracking.json', self.registration.scope).pathname;
var AI_KEY = new URL(AI_PATH, self.location.origin).href;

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

  /* data.json · ai-tracking.json — 네트워크 우선 */
  if (url.pathname === DATA_PATH || url.pathname === AI_PATH) {
    var isAi = url.pathname === AI_PATH;
    var srcKey = isAi ? AI_KEY : DATA_KEY;
    var srcName = isAi ? 'ai-tracking.json' : 'data.json';
    event.respondWith((async function () {
      var cache = await caches.open(DATA_CACHE);
      try {
        var fresh = await fetch(new Request(srcKey + '?sw=' + Date.now(), { cache: 'no-store' }));
        if (fresh && fresh.ok) {
          await cache.put(srcKey, fresh.clone());
          return fresh;
        }
        throw new Error(srcName + ' HTTP ' + (fresh ? fresh.status : 'error'));
      } catch (err) {
        var cached = await cache.match(srcKey);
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
