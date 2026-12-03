/* =====================================================================
   v8.1 · 리듬 — ② 기둥 2단계 전환 · 📖 자세히 알아보기 팝업
   ===================================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SUB = 1;

  function subGo(n, instant) {
    var a = $('#rtP2A'), b = $('#rtP2B');
    if (!a || !b) return;
    n = (n === 2) ? 2 : 1;
    $$('#rtP2Steps .rt-substep').forEach(function (x) {
      var on = +x.getAttribute('data-sub') === n;
      x.classList.toggle('on', on);
      x.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (SUB === n && a.hidden === (n === 1)) { SUB = n; return; }
    var from = n === 1 ? b : a;
    var to = n === 1 ? a : b;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    SUB = n;
    function apply() {
      to.hidden = false;
      from.hidden = true;
      to.classList.add('pg-in');
      setTimeout(function () { to.classList.remove('pg-in'); }, 340);
    }
    if (instant || reduce || from.hidden) { apply(); return; }
    from.classList.add('pg-out');
    setTimeout(function () { from.classList.remove('pg-out'); apply(); }, 170);
  }

  /* ---------------- 📖 자세히 알아보기 ---------------- */
  var INFO = {
    1: {
      t: '📖 드럼 소리와 자세',
      body:
        '<div class="rt-info-card"><b>드럼은 세 가지 소리로 시작해요</b>' +
        '<p><b>킥(쿵!)</b>은 오른발, <b>스네어(짝!)</b>는 왼손, <b>하이햇(치!)</b>은 오른손이에요. ' +
        '소리를 먼저 구분하고, 그다음 손발을 움직이면 훨씬 쉬워요.</p>' +
        '<div class="rt-info-row"><span class="rt-info-pill"><i style="background:#f43f5e"></i>🔴 킥 = 쿵! · 오른발</span>' +
        '<span class="rt-info-pill"><i style="background:#8b5cf6"></i>🟣 스네어 = 짝! · 왼손</span>' +
        '<span class="rt-info-pill"><i style="background:#f59e0b"></i>🟡 하이햇 = 치! · 오른손</span></div></div>' +
        '<div class="rt-info-card"><b>두 손이 같이 떨어지면 — 동시 타격</b>' +
        '<p><b>충</b>은 킥+하이햇, <b>착</b>은 스네어+하이햇, <b>퍽</b>은 킥+스네어, <b>쾅</b>은 셋 다예요. ' +
        '한 칸에 소리가 두 개 겹쳐 나는 것뿐이라, 입으로 <b>충 · 착 · 퍽 · 쾅</b> 하고 읽으면 금방 익어요.</p></div>' +
        '<div class="rt-info-card"><b>자세 하나만</b>' +
        '<p>팔로 치지 말고 <b>손목을 채찍처럼</b> 톡 떨어뜨려요. 어깨에 힘을 빼고, 발은 킥 페달 위에 가볍게.</p></div>'
    },
    2: {
      t: '📖 기둥이 뭐예요?',
      body:
        '<div class="rt-info-card"><b>드럼은 건물과 같아요</b>' +
        '<p>곡 전체를 떠받치는 <b>두 줄의 기둥</b>이 먼저 있고, 그 위에 킥이나 장식이 얹혀요. ' +
        '기둥은 딱 두 가지 — <b>하이햇(치!)</b>이 시계추처럼 계속 쪼개지고, <b>스네어(짝!)</b>가 2박·4박에서 받쳐 줘요.</p>' +
        '<div class="rt-info-row"><span class="rt-info-pill"><i style="background:#f59e0b"></i>🟡 하이햇 = 계속 치!</span>' +
        '<span class="rt-info-pill"><i style="background:#8b5cf6"></i>🟣 스네어 = 2·4박 짝!</span>' +
        '<span class="rt-info-pill"><i style="background:#f43f5e"></i>🔴 킥 = 나중에 얹기</span></div></div>' +
        '<div class="rt-info-card"><b>왜 두 단계로 나눠서 해요?</b>' +
        '<p>먼저 <b>한 번에 하나씩</b>(쿵·치·짝·치) 워밍업하고, 그다음 하이햇과 스네어를 <b>겹쳐</b> 봐요. ' +
        '겹치는 자리는 입으로 <b>착!</b> — 이 한 글자가 기둥의 전부예요.</p></div>'
    },
    3: {
      t: '📖 킥 위치와 장르',
      body:
        '<div class="rt-info-card"><b>기둥은 그대로, 킥만 옮겨요</b>' +
        '<p>하이햇은 계속 쪼개지고 스네어는 2·4박에 그대로 있어요. 그 위에서 <b>킥을 어디에 놓느냐</b>로 장르가 갈라져요.</p></div>' +
        '<div class="rt-info-card"><b>🎵 팝 · 발라드</b><p>킥이 <b>1·3박</b>에 쿵—쿵. 가장 기본이자 팝·발라드의 심장이에요.</p></div>' +
        '<div class="rt-info-card"><b>🎧 힙합</b><p>킥이 <b>살짝 늦게 툭!</b> 1박 · 2박 뒤 · 3박 뒤 · 4박 앞 — 엇박의 맛이에요.</p></div>' +
        '<div class="rt-info-card"><b>💃 하우스</b><p>킥이 <b>네 번 모두</b> 쿵-쿵-쿵-쿵! 클럽의 심장이에요.</p></div>'
    }
  };
  function openInfo(k) {
    var it = INFO[k];
    if (!it || !window.YHModal) return;
    window.YHModal.open({
      title: it.t,
      body: it.body,
      ok: '✅ OK'
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var sub = t.closest('[data-sub]');
    if (sub) { subGo(+sub.getAttribute('data-sub')); return; }
    if (t.closest('#rtP2ToB')) { subGo(2); return; }
    if (t.closest('#rtP2ToA')) { subGo(1); return; }
    var info = t.closest('[data-rtinfo]');
    if (info) { openInfo(info.getAttribute('data-rtinfo')); return; }
  });

  document.addEventListener('yh:rhythm-page', function (e) {
    if (!e || !e.detail) return;
    if (e.detail.page === 2) subGo(1, true);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { subGo(1, true); });
  else subGo(1, true);
})();
