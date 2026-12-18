/* ==========================================================================
   v8.64 · 화면 정리
     ① 👤 내 프로필 — 정지 그림 + 위아래 흔들림 대신 실제 모션 영상(webm/mp4)
     ② 🎤 캐릭터 바꾸기 — 지금 고른 카드(1~2장)만 모션 영상이 살아 움직인다
     ③ ✅ 캐릭터 확정 효과음 — 맑은 기타 스트럼 + 스파클 (Web Audio 합성 · 0KB)
     ④ 🎓 자유 연습실 「기타 심화 연습」에서는 상단 '오늘 / 데일리 레슨' 표시를 감춘다
     ⑤ 🎤 마이크는 [녹음]을 누를 때만 — 화면을 벗어나면 바로 끈다
   v8.68 · 캐릭터 바꾸기 카드 이름을 한 줄에 다 보이게 (긴 이름은 글자를 줄여 맞춤)
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH864UI) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------- 모션 영상 목록 */
  /* v9.02 — roa2 · quokkaf · snowquokka 는 새 누끼 그림으로 교체되어 루프 영상을 쓰지 않는다
     (목록에서 빼면 그림 + CSS 모션으로 남는다) */
  var HAS_BOTH = ['ace', 'boygroup', 'crt', 'dokkaebi', 'ebi', 'eden', 'girlgroup', 'guitar', 'gumiho',
    'marcus', 'mask', 'miko', 'nagi', 'nova', 'quokka', 'ren', 'roa', 'seoyeon', 'sera',
    /* v9.25 — 🦭 하프물범(알파 WebM + MP4 둘 다 있음)이 빠져 정지 그림으로 남던 문제 */
    'seal'];
  var HAS_WEBM_ONLY = ['fred', 'julian', 'leo', 'noah', 'soul'];
  function idOf(img) {
    var src = (img && (img.getAttribute('src') || img.getAttribute('data-src') || '')) || '';
    var m = /img\/singers\/([a-z0-9]+?)(-smile)?(@2x)?\.webp/.exec(src);
    return m ? m[1] : '';
  }
  function motionOf(id) {
    if (HAS_BOTH.indexOf(id) >= 0) return { mp4: 'img/motion/' + id + '-loop.mp4', webm: 'img/motion/' + id + '-loop.webm' };
    if (HAS_WEBM_ONLY.indexOf(id) >= 0) return { mp4: '', webm: 'img/motion/' + id + '-loop.webm' };
    return null;
  }
  function mkVid(m) {
    var v = document.createElement('video');
    v.className = 'v864-mv';
    v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.setAttribute('aria-hidden', 'true');
    v.preload = 'auto';
    if (m.mp4) {
      /* 알파(투명) WebM 을 먼저 — 무대 배경이 그대로 비친다. 못 트는 기기만 MP4(불투명)로 */
      var s0 = document.createElement('source'); s0.src = m.webm; s0.type = 'video/webm';
      var s1 = document.createElement('source'); s1.src = m.mp4; s1.type = 'video/mp4';
      v.appendChild(s0); v.appendChild(s1);
    } else {
      var s2 = document.createElement('source'); s2.src = m.webm; s2.type = 'video/webm';
      v.appendChild(s2);
    }
    return v;
  }
  /* 그림 → 영상 (한 번만). 실패하면 그림 그대로 */
  function upgrade(img, cls) {
    if (!img || img.__v864mv === '1' || img.__v864mv === 'no') return;
    var host = img.parentNode;
    if (!host) return;
    var id = idOf(img);
    if (!id) return;
    var m = motionOf(id);
    if (!m) { img.__v864mv = 'no'; return; }
    img.__v864mv = '1';
    var v = mkVid(m);
    if (cls) v.className += ' ' + cls;
    img.style.animation = 'none';
    img.style.display = 'none';
    host.appendChild(v);
    /* v8.66 — 같은 무대에 다른 모듈(v8.33 홈/프로필 루프 영상)이 붙인 영상이 남아 있으면 걷어낸다.
       두 영상이 같이 돌면 캐릭터가 두 마리로 어긋나 보인다(정현호 님 제보). */
    $$('video.pf-loopvid, video.loopvid', host).forEach(function (o) {
      if (o === v) return;
      try { o.pause(); o.removeAttribute('src'); o.load(); o.remove(); } catch (e) { /* noop */ }
    });
    v.addEventListener('playing', function () { img.style.display = 'none'; }, { once: true });
    v.addEventListener('error', function () {
      try { v.remove(); } catch (e) { /* noop */ }
      img.style.display = '';
      img.__v864mv = 'no';
    });
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* 자동재생이 막히면 그림 그대로 */ });
  }
  function downgrade(img) {
    if (!img) return;
    var host = img.parentNode;
    if (!host) return;
    var v = host.querySelector('video.v864-mv');
    if (v) { try { v.pause(); v.remove(); } catch (e) { /* noop */ } }
    if (img.__v864mv === '1') { img.__v864mv = ''; }
    img.style.display = '';
  }

  /* ① 프로필 — 내 캐릭터(큰 무대)는 늘 영상
     v8.73 — 듀엣(#pfAv.duet-on)일 때는 이 모듈이 손대지 않는다.
       전에는 듀엣 슬롯의 그림까지 v864 영상으로 바꿔 놓고, 그 영상은 opacity 0 인 채로
       남아 두 사람이 통째로 사라졌다(민정님 제보). 한 명짜리 바탕 영상도 함께 걷어낸다. */
  function sweepProfile() {
    var root = $('#profRoot');
    if (!root || root.hidden) return;
    $$('#profRoot .pf-lead, #profRoot .pf-av', root).forEach(function (lead) {
      var duet = lead.classList.contains('duet-on');
      var kids = Array.prototype.slice.call(lead.children);
      if (duet) {
        kids.forEach(function (el) {
          if (el.tagName === 'VIDEO' && el.classList.contains('v864-mv')) {
            try { el.pause(); el.remove(); } catch (e) { /* noop */ }
          }
          if (el.tagName === 'IMG' && el.__v864mv === '1') downgrade(el);
        });
        /* 듀엣 슬롯은 v8.38 엔진이 직접 움직인다 — 그림도 그대로 둔다 */
        $$('.duet-slot img', lead).forEach(function (img) {
          if (img.__v864mv === '1') downgrade(img);
          img.style.display = '';
        });
        return;
      }
      kids.forEach(function (el) {
        if (el.tagName === 'IMG') upgrade(el);
      });
    });
    /* 슬롯 밖(예: 프로필 전환 칩)은 예전처럼 */
    $$('#profRoot .pf-lead img, #profRoot .pf-av img', root).forEach(function (img) {
      if (img.closest('.duet-slot')) return;
      if (img.closest('.pf-lead.duet-on')) return;
      upgrade(img);
    });
  }

  /* ② 캐릭터 바꾸기 — 지금 고른 카드만 영상 (나머지는 정지 그림) */
  /* v8.68 — 카드 아래 이름은 한 줄. 카드 폭보다 길면 글자를 조금씩 줄여 다 보이게
     (쿼카 리아 Quokka Lia 처럼 긴 이름도 390px 폰에서 잘리지 않는다) */
  function fitNames() {
    var body = $('#yhModalBody');
    if (!body) return;
    $$('.chr-cell b', body).forEach(function (b) {
      if (!b || !b.textContent) return;
      if (b.__v868n === b.textContent && b.__v868w === b.clientWidth) return;
      b.style.fontSize = '';
      var sz = parseFloat(getComputedStyle(b).fontSize) || 12.5;
      for (var i = 0; i < 10 && b.scrollWidth > b.clientWidth + 0.5 && sz > 9; i++) {
        sz -= 0.5;
        b.style.fontSize = sz + 'px';
      }
      b.__v868n = b.textContent;
      b.__v868w = b.clientWidth;
    });
  }
  function sweepCharGrid() {
    var body = $('#yhModalBody');
    if (!body) return;
    if ($('.chr-grid', body)) fitNames();
    $$('.chr-cell', body).forEach(function (cell) {
      var img = cell.querySelector('.ci img');
      if (!img) return;
      if (cell.classList.contains('on')) upgrade(img, 'v864-cellvid');
      else downgrade(img);
    });
    /* 캐릭터 상세 미리보기 팝업 — 한 장뿐이라 늘 영상 */
    var pic = $('.cpick-pic img');
    if (pic) upgrade(pic, 'v864-pickvid');
  }

  /* ③ 캐릭터 확정 — 맑은 기타 스트럼 + 스파클 (0.5초) */
  var AC = null;
  function actx() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!AC || AC.state === 'closed') AC = new Ctx();
    if (AC.state === 'suspended') { try { AC.resume(); } catch (e) { /* noop */ } }
    return AC;
  }
  function strum() {
    try { if (window.YH_SFX && !YH_SFX.on()) return; } catch (e) { /* noop */ }
    var c = actx(); if (!c) return;
    var t0 = c.currentTime + 0.02;
    /* 기타 코드 아르페지오 — C(도·미·솔·도) 를 살짝 흩어 뜯고, 위에 반짝임 */
    var notes = [523.25, 659.25, 783.99, 1046.5];
    var master = c.createGain();
    master.gain.value = 0.22;
    var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    master.connect(lp); lp.connect(c.destination);
    notes.forEach(function (f, i) {
      var t = t0 + i * 0.045;
      var o1 = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();
      o1.type = 'triangle'; o1.frequency.value = f;
      o2.type = 'sine'; o2.frequency.value = f * 2.002;
      var g2 = c.createGain(); g2.gain.value = 0.22;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.55, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
      try { o1.start(t); o1.stop(t + 0.46); } catch (e) { /* noop */ }
      try { o2.start(t); o2.stop(t + 0.46); } catch (e) { /* noop */ }
    });
    /* 스파클 — 아주 짧은 고음 3개 */
    [2093, 2637, 3136].forEach(function (f, i) {
      var t = t0 + 0.24 + i * 0.055;
      var o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.10, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g); g.connect(c.destination);
      try { o.start(t); o.stop(t + 0.26); } catch (e) { /* noop */ }
    });
  }

  /* ④ 기타 심화 연습 — 상단 데일리 표시 감춤 */
  function markCourse() {
    var c = $('#modeCourse');
    if (c && !c.__v864) {
      c.__v864 = '1';
      c.addEventListener('click', function () {
        document.body.setAttribute('data-yhcourse', '1');
      }, true);
    }
    if (!document.__v864course) {
      document.__v864course = 1;
      document.addEventListener('click', function (e) {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('#dlHomeBtn') || t.closest('#dlV9TabToday')) document.body.removeAttribute('data-yhcourse');
      }, true);
    }
  }

  /* ⑤ 마이크 — 녹음 중이 아닌데 켜져 있으면 화면을 벗어날 때 끈다 */
  function watchMic() {
    setInterval(function () {
      var rec = false;
      try {
        var st = window.VP && VP.harmony && VP.harmony.vibrato ? VP.harmony.vibrato.state() : null;
        rec = !!(st && st.busy);
      } catch (e) { rec = false; }
      if (rec) return;
      var popOpen = !!document.querySelector('.v864-pop.on, .v864-pop2.on');
      var focusOpen = !!document.querySelector('#hxFocus:not([hidden])');
      var vibOpen = $('#hxP6') && !$('#hxP6').hidden;
      var recPanel = !!document.querySelector('#pdRecBtn.on');
      if (!popOpen && !focusOpen && !vibOpen && !recPanel) {
        try { if (window.VP && VP.harmony && VP.harmony.mic && VP.harmony.mic.isOn()) VP.harmony.mic.off(); } catch (e) { /* noop */ }
      }
    }, 4000);
  }

  function wireSfx() {
    /* 선택창 하단 OK */
    var ok = document.getElementById('yhModalOk');
    if (ok && !ok.__v864) {
      ok.__v864 = 1;
      ok.addEventListener('click', function () {
        if ($('#yhModalBody .chr-grid')) setTimeout(strum, 30);
      }, true);
    }
    /* 캐릭터 상세 팝업의 「이 캐릭터로」 */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('.cpick-ok')) { setTimeout(strum, 30); }
    }, true);
  }

  function boot() {
    markCourse();
    wireSfx();
    sweepProfile();
    setInterval(function () { sweepProfile(); sweepCharGrid(); }, 900);
    watchMic();
  }
  window.YH864UI = { profile: sweepProfile, grid: sweepCharGrid, course: markCourse, sfx: strum };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
