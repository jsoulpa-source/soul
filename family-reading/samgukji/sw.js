/* 삼국지 만화 — 오프라인에서도 읽히도록 컷 그림을 미리 담아 둡니다.
   새 회차를 올릴 때는 아래 CACHE 이름의 날짜/번호를 꼭 바꿔 주세요. */
var CACHE = 'samgukji-2026-11-29-5';

var CORE = [
  './', './index.html', './episodes-data.js', './manifest.json', './cover.webp',
  './icon-180.png', './icon-192.png', './icon-512.png'
];

var EP1 = [];
for (var i = 1; i <= 12; i++) {
  EP1.push('./ep01/panel' + (i < 10 ? '0' + i : i) + '.webp');
}
var ASSETS = CORE.concat(EP1);

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(ASSETS.map(function (u) { return c.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      /* 이 앱(samgukji-)이 만든 캐시만 정리합니다. 같은 주소의 다른 앱 캐시는 건드리지 않아요. */
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('samgukji-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  var isNav = req.mode === 'navigate';
  var isData = /\.(js|json)(\?|$)/.test(url.pathname);

  if (isNav || isData) {
    /* 화면·회차 데이터는 새것 우선, 인터넷이 없으면 저장해 둔 것 */
    e.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || caches.match('./index.html');
        });
      })
    );
    return;
  }

  /* 그림은 저장된 것 우선 (빠르게, 데이터 아끼기) */
  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy).catch(function () {}); });
        }
        return res;
      }).catch(function () { return Response.error(); });
    })
  );
});
