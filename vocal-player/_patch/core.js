/* =====================================================================
   v7.2 · ⭐ 즐겨찾기 저장소 (localStorage · yhFavV72)
   리듬 · 화음 · 멜리즈마 연습 아이템을 {id, kind, title, sub, spec} 로 담는다.
   ===================================================================== */
(function () {
  'use strict';
  var KEY = 'yhFavV72';
  var items = [];
  var subs = [];

  function read() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!raw || !raw.length) return [];
      return raw.filter(function (it) { return it && it.id && it.kind; });
    } catch (e) { return []; }
  }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* noop */ } }
  function indexOf(id) {
    for (var i = 0; i < items.length; i++) { if (items[i].id === id) return i; }
    return -1;
  }
  function has(id) { return indexOf(id) >= 0; }

  function paint() {
    var nodes = document.querySelectorAll('[data-fav]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var on = has(el.getAttribute('data-fav'));
      el.textContent = on ? '⭐' : '☆';
      el.classList.toggle('on', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
      el.setAttribute('aria-label', on ? '즐겨찾기에서 빼기' : '즐겨찾기에 담기');
    }
    var cnts = document.querySelectorAll('[data-fav-count]');
    for (var j = 0; j < cnts.length; j++) { cnts[j].textContent = String(items.length); }
  }

  function fire() {
    var list = items.slice();
    paint();
    for (var i = 0; i < subs.length; i++) { try { subs[i](list); } catch (e) { /* noop */ } }
  }

  function add(it) {
    if (!it || !it.id) return false;
    if (indexOf(it.id) >= 0) { paint(); return false; }
    items.push({
      id: String(it.id),
      kind: it.kind || 'rhythm',
      title: it.title || '',
      sub: it.sub || '',
      spec: it.spec || {},
      at: Date.now()
    });
    write(); fire(); return true;
  }
  function remove(id) {
    var i = indexOf(id);
    if (i < 0) return false;
    items.splice(i, 1);
    write(); fire(); return true;
  }
  function toggle(it) {
    if (!it || !it.id) return false;
    if (indexOf(it.id) >= 0) { remove(it.id); return false; }
    add(it); return true;
  }

  items = read();

  window.YHFav = {
    key: KEY,
    list: function () { return items.slice(); },
    count: function () { return items.length; },
    has: has,
    get: function (id) { var i = indexOf(id); return i < 0 ? null : items[i]; },
    add: add,
    remove: remove,
    toggle: toggle,
    refresh: paint,
    onChange: function (fn) { if (typeof fn === 'function') subs.push(fn); },
    clearAll: function () { items = []; write(); fire(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
  else paint();
})();
