/* Harmony Touchbox — 서비스워커
   - HTML 문서(navigation)는 network-first: 최신 버전 자동 반영 + 오프라인 폴백
   - 정적 에셋(manifest·아이콘)은 cache-first + stale-while-revalidate
   - 같은 오리진의 다른 앱 캐시를 건드리지 않도록 harmony-touchbox- 접두사만 정리 */
var CACHE = 'harmony-touchbox-v3';
var PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];
var SCOPE_PATH = new URL('./', self.registration.scope).pathname;

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(PRECACHE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.map(function (key) {
          if (key.indexOf('harmony-touchbox-') === 0 && key !== CACHE) return caches.delete(key);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function isHtmlRequest(req) {
  if (req.mode === 'navigate') return true;
  var accept = req.headers.get('accept') || '';
  if (accept.indexOf('text/html') >= 0) return true;
  var url = new URL(req.url);
  return url.pathname.slice(-1) === '/' || url.pathname.slice(-5) === '.html';
}

function offlineHtml() {
  return new Response(
    '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<body style="margin:0;background:#080b11;color:#e9e2d4;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center">' +
    '<div><div style="font-size:34px;color:#d8b77c">&#9835;</div><p>오프라인 상태예요.<br>한 번 연결한 뒤 다시 열어 주세요.</p></div></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;

  /* HTML: network-first, 실패 시 캐시(index.html) 폴백 */
  if (isHtmlRequest(req)) {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match(req, { ignoreSearch: true })
            .then(function (hit) { return hit || caches.match('./index.html'); })
            .then(function (hit) { return hit || caches.match('./'); })
            .then(function (hit) { return hit || offlineHtml(); });
        })
    );
    return;
  }

  /* 정적 에셋: cache-first + stale-while-revalidate */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        })
        .catch(function () { return cached; });
      return cached || network;
    })
  );
});
