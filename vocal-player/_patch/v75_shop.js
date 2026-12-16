<script>
/* =====================================================================
   v7.5 · 🛍️ 무대 · 조명 · 아이템 샵  +  🎵 음표 코인 (yhCoinsV75)
   · 코인은 이 기기 안(localStorage)에서만 계산해요 — 서버로 보내지 않아요.
   · 코인 = 시작 코인 120 + 지금까지 연습 기록으로 번 코인 − 쓴 코인
     (기록에서 매번 다시 계산하므로, 이미 쌓인 기록에도 소급해서 들어가요)
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };

  var START = 120;                       /* 첫 코인 — 샵을 바로 구경하고 하나 사 볼 수 있게 */
  var KEY = 'yhCoinsV75';

  var STAGES = [
    { id: 'room', em: '🏠', name: '방구석 연습실', price: 0, d: '이불 위에서도 무대는 무대', cls: 'st-room' },
    { id: 'club', em: '🌃', name: '홍대 인디 클럽', price: 60, d: '보라 조명 · 좁고 뜨거운 무대', cls: 'st-club' },
    { id: 'festival', em: '🎪', name: '야외 페스티벌', price: 140, d: '밤하늘 아래 큰 무대', cls: 'st-festival' },
    { id: 'dome', em: '🏟️', name: '돔 스타디움', price: 260, d: '수만 명 앞 — 마지막 무대', cls: 'st-dome' }
  ];
  var LIGHTS = [
    { id: 'basic', em: '💡', name: '기본 조명', price: 0, d: '따뜻한 연습실 불빛', cls: 'l-basic' },
    { id: 'pin', em: '🔦', name: '네온 핀조명', price: 40, d: '보라·핑크 두 줄기', cls: 'l-pin' },
    { id: 'laser', em: '🌀', name: '무빙 레이저', price: 90, d: '좌우로 흔들리는 빔', cls: 'l-laser' },
    { id: 'gold', em: '🌟', name: '골든 스포트라이트', price: 160, d: '머리 위 한 줄기 금빛', cls: 'l-gold' }
  ];
  var ITEMS = [
    { id: 'glasses', em: '🕶️', name: '선글라스', price: 30, d: '무대에서도 눈은 감고', pos: 'it-glasses' },
    { id: 'headset', em: '🎧', name: '스튜디오 헤드셋', price: 50, d: '모니터링은 귀로', pos: 'it-headset' },
    { id: 'chain', em: '📿', name: '골드 체인', price: 70, d: '반짝 — 목걸이 한 줄', pos: 'it-chain' },
    { id: 'guitar', em: '🎸', name: '일렉기타', price: 110, d: '옆에 세워 둔 내 기타', pos: 'it-guitar' },
    { id: 'crown', em: '👑', name: '킹 크라운', price: 200, d: '마스터의 마지막 조각', pos: 'it-crown' }
  ];

  var DB = { spent: 0, own: {}, eq: { stage: 'room', light: 'basic', items: [] } };
  (function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (o && typeof o === 'object') {
        DB.spent = Math.max(0, +o.spent || 0);
        DB.own = (o.own && typeof o.own === 'object') ? o.own : {};
        if (o.eq) {
          DB.eq.stage = o.eq.stage || 'room';
          DB.eq.light = o.eq.light || 'basic';
          DB.eq.items = Array.isArray(o.eq.items) ? o.eq.items.slice(0, 3) : [];
        }
      }
    } catch (e) { /* noop */ }
    DB.own.stage = Array.isArray(DB.own.stage) ? DB.own.stage : ['room'];
    DB.own.light = Array.isArray(DB.own.light) ? DB.own.light : ['basic'];
    DB.own.item = Array.isArray(DB.own.item) ? DB.own.item : [];
    if (DB.own.stage.indexOf('room') < 0) DB.own.stage.push('room');
    if (DB.own.light.indexOf('basic') < 0) DB.own.light.push('basic');
  })();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* noop */ } }

  function readJSON(k) {
    try { var v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; }
  }
  function num(n, a, b) { n = Math.round(Number(n) || 0); return n < a ? a : (n > b ? b : n); }
  function find(list, id) {
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) return list[i]; }
    return null;
  }

  /* ---------------- 코인 — 연습 기록에서 계산 (소급 포함) ---------------- */
  function earned() {
    var n = 0;
    var rap = readJSON('yhRapV73') || {};
    var d = rap.done || {}, done = 0, full = 0;
    Object.keys(d).forEach(function (k) {
      var x = d[k] || {}, c = (x.tap ? 1 : 0) + (x.lyric ? 1 : 0) + (x.ear ? 1 : 0);
      done += c;
      if (c === 3) full++;
    });
    n += done * 8 + full * 25;                       /* 훈련 한 칸 8 · 한 단계 완주 보너스 25 */
    if (rap.place) n += 20;                          /* 입장 테스트 통과 */
    var otl = readJSON('yhOtlV74') || {};
    n += num(otl.runs, 0, 500) * 15;                 /* OTL 원테이크 1회 15 */
    if (+otl.best >= 80) n += 30;
    var daily = readJSON('yhDailyV6') || {};
    ['rhythm', 'harmony', 'world'].forEach(function (t) {
      var m = daily[t] || {};
      n += Object.keys(m).filter(function (k) { return !!m[k]; }).length * 5;   /* 데일리 한 강 5 */
    });
    return n;
  }
  function total() { return Math.max(0, START + earned() - DB.spent); }

  /* ---------------- 그리기 ---------------- */
  var TAB = 'stage';
  function listOf(kind) { return kind === 'stage' ? STAGES : kind === 'light' ? LIGHTS : ITEMS; }
  function owns(kind, id) { return (DB.own[kind] || []).indexOf(id) >= 0; }

  function swatch(kind, it) {
    if (kind === 'stage') {
      return '<div class="shop-sw ' + it.cls + '"><span class="sw-stage"><i></i></span></div>';
    }
    if (kind === 'light') {
      return '<div class="shop-sw st-club"><span class="sw-light ' + it.cls + '"></span></div>';
    }
    return '<div class="shop-sw st-room"><span class="sw-item">' + it.em + '</span></div>';
  }

  function html() {
    var bal = total();
    var list = listOf(TAB);
    var cards = list.map(function (it) {
      var own = owns(TAB, it.id);
      var eqd = (TAB === 'item') ? DB.eq.items.indexOf(it.id) >= 0 : DB.eq[TAB] === it.id;
      var btn;
      if (eqd) {
        btn = '<button class="shop-b eq" type="button" data-shop="uneq" data-k="' + TAB + '" data-id="' + it.id + '">✓ 사용 중</button>';
      } else if (own) {
        btn = '<button class="shop-b own" type="button" data-shop="eq" data-k="' + TAB + '" data-id="' + it.id + '">장착하기</button>';
      } else if (bal >= it.price) {
        btn = '<button class="shop-b" type="button" data-shop="buy" data-k="' + TAB + '" data-id="' + it.id + '">🎵 ' + it.price + ' 사기</button>';
      } else {
        btn = '<button class="shop-b no" type="button" data-shop="buy" data-k="' + TAB + '" data-id="' + it.id + '">🎵 ' + it.price + ' · 코인 더</button>';
      }
      return '<div class="shop-c' + (eqd ? ' on' : '') + '">' + swatch(TAB, it) +
        '<span class="shop-n">' + it.em + ' ' + it.name + '</span>' +
        '<span class="shop-d">' + it.d + '</span>' + btn + '</div>';
    }).join('');
    var tabs = [['stage', '🏟️ 무대'], ['light', '💡 조명'], ['item', '🕶️ 아이템']].map(function (t) {
      return '<button class="shop-tab' + (TAB === t[0] ? ' on' : '') + '" type="button" data-shop="tab" data-k="' + t[0] + '">' + t[1] + '</button>';
    }).join('');
    return '<div class="pf-sec"><b>🛍️ 무대 · 조명 · 아이템 샵</b><span class="shop-coin">🎵 ' + bal + '</span></div>' +
      '<div class="pf-card"><div class="shop-tabs">' + tabs + '</div>' +
      '<div class="shop-grid">' + cards + '</div>' +
      '<p class="shop-hint">🎵 코인은 랩 아카데미 훈련 · OTL 원테이크 · 데일리 레슨으로 쌓여요.<br>' +
      '이미 한 기록도 소급해서 들어갔어요. 무대·조명은 한 번에 하나, 아이템은 3개까지.</p></div>';
  }

  /* 프로필 히어로 무대에 무대·조명·아이템을 입힌다 */
  function decorate() {
    var st = $('#pfStage');
    if (!st) return;
    var sdef = find(STAGES, DB.eq.stage) || STAGES[0];
    st.className = 'pf-stage ' + sdef.cls;
    var ldef = find(LIGHTS, DB.eq.light) || LIGHTS[0];
    var lbox = $('#pfLights');
    if (lbox) lbox.className = 'pf-lights ' + ldef.cls;
    var box = $('#pfItems');
    if (box) {
      box.innerHTML = DB.eq.items.map(function (id) {
        var it = find(ITEMS, id);
        return it ? '<i class="' + it.pos + '" title="' + it.name + '">' + it.em + '</i>' : '';
      }).join('');
    }
    var c = $('#pfCoin');
    if (c) c.textContent = '🎵 ' + total();
  }

  function repaint() {
    if (window.YHProfile && YHProfile.paint && $('#profRoot') && !$('#profRoot').hidden) { YHProfile.paint(); return; }
    decorate();
  }
  function toast(msg) {
    if (window.YHProfile && YHProfile.toast) { YHProfile.toast(msg); return; }
    try { console.log(msg); } catch (e) { /* noop */ }
  }

  /* ---------------- 사기 · 장착 ---------------- */
  function buy(kind, id) {
    var it = find(listOf(kind), id);
    if (!it || owns(kind, id)) return;
    var bal = total();
    if (bal < it.price) { toast('🎵 코인이 ' + (it.price - bal) + '개 모자라요 — 연습하면 쌓여요!'); return; }
    DB.spent += it.price;
    DB.own[kind] = DB.own[kind] || [];
    DB.own[kind].push(id);
    if (kind === 'item') {
      DB.eq.items = DB.eq.items.concat([id]).slice(0, 3);
    } else {
      DB.eq[kind] = id;
    }
    save();
    toast('🛍️ ' + it.name + ' 샀어요! (-' + it.price + ' 🎵)');
    repaint();
  }
  function equip(kind, id) {
    if (!owns(kind, id)) return;
    if (kind === 'item') {
      if (DB.eq.items.indexOf(id) >= 0) return;
      DB.eq.items = DB.eq.items.concat([id]).slice(0, 3);
    } else {
      DB.eq[kind] = id;
    }
    save();
    repaint();
  }
  function unequip(kind, id) {
    if (kind === 'item') {
      DB.eq.items = DB.eq.items.filter(function (x) { return x !== id; });
    } else if (kind === 'stage' && id !== 'room') {
      DB.eq.stage = 'room';
    } else if (kind === 'light' && id !== 'basic') {
      DB.eq.light = 'basic';
    }
    save();
    repaint();
  }

  function onClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('[data-shop]');
    if (!el) return;
    var act = el.getAttribute('data-shop');
    var kind = el.getAttribute('data-k');
    var id = el.getAttribute('data-id');
    if (act === 'tab') { TAB = kind || 'stage'; repaint(); return; }
    if (act === 'buy') { buy(kind, id); return; }
    if (act === 'eq') { equip(kind, id); return; }
    if (act === 'uneq') { unequip(kind, id); return; }
  }

  var LAST = null;
  window.YHShop = {
    html: html,
    decorate: decorate,
    total: total,
    earned: earned,
    /* 방금 번 코인 — 결과 화면에서 "+N 🎵" 로 알려 주려고 */
    sync: function () {
      var b = total();
      if (LAST == null) { LAST = b; return 0; }
      var d = Math.max(0, b - LAST);
      LAST = b;
      return d;
    },
    state: function () { return { bal: total(), spent: DB.spent, own: DB.own, eq: DB.eq, tab: TAB }; },
    stages: STAGES, lights: LIGHTS, items: ITEMS
  };

  LAST = total();
  document.addEventListener('click', onClick);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', decorate);
  else setTimeout(decorate, 0);
})();
</script>
