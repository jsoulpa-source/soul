/* CHORD PALETTE — 서비스워커
 * HTML·스크립트는 network-first(업데이트 즉시 반영, 오프라인 폴백), 아이콘·매니페스트는 cache-first
 * 같은 오리진의 다른 앱 캐시는 건드리지 않도록 code-palette- 접두사만 정리
 */
var CACHE = 'code-palette-v3';
var PRECACHE = [
  './',
  './index.html',
  './styles.css',
  './data-theory.js',
  './data-guitar.js',
  './data-rhythm.js',
  './data-songs.js',
  './data-lessons.js',
  './audio-engine.js',
  './midi-export.js',
  './storage.js',
  './ui.js',
  './guitar-view.js',
  './screen-daily.js',
  './screen-chord.js',
  './screen-rhythm.js',
  './screen-combine.js',
  './screen-roadmap.js',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  /* v3: 아날로그 공책 테마 에셋 + 손글씨 서브셋 폰트 (오프라인 캐시 포함) */
  './assets/bg_wood_table.jpg',
  './assets/bg_notebook_top.jpg',
  './assets/bg_notebook_tile.jpg',
  './assets/prop_clover_memo.webp',
  './assets/prop_postit_yellow.webp',
  './assets/prop_correction_tape.webp',
  './assets/fonts/cp-brush.woff2',
  './assets/fonts/cp-pen.woff2',
  './assets/fonts/cp-gaegu-reg.woff2',
  './assets/fonts/cp-gaegu-bold.woff2'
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
          if (key.indexOf('code-palette-') === 0 && key !== CACHE) return caches.delete(key);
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
    '<body style="margin:0;background:#0E1525;color:#F2ECE0;font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center">' +
    '<div><div style="font-size:26px;color:#D4B06A;letter-spacing:.3em;font-family:Georgia,serif">CHORD PALETTE</div><p>오프라인 상태예요.<br>한 번 연결한 뒤 다시 열어 주세요.</p></div></body></html>',
    { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
  );
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;

  /* HTML: network-first, 실패 시 캐시 폴백 */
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

  /* 스크립트·스타일: network-first (업데이트 즉시 반영) + 캐시 갱신 */
  var isCode = /\.(?:js|css|json)$/.test(url.pathname) || url.pathname.slice(-1) === '/';
  if (isCode) {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            var copy2 = res.clone();
            caches.open(CACHE).then(function (cache) { cache.put(req, copy2); });
          }
          return res;
        })
        .catch(function () { return caches.match(req, { ignoreSearch: true }); })
    );
    return;
  }

  /* 이미지·아이콘: cache-first + 백그라운드 갱신 */
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy3 = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy3); });
        }
        return res;
      }).catch(function () { return hit || Response.error(); });
      return hit || net;
    })
  );
});
