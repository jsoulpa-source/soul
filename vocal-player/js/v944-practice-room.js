/* =========================================================================
   연호 스튜디오 v9.44 — 🛋️ 내 연습실 꾸미기 (독립 모듈)
   -------------------------------------------------------------------------
   · 다크·골드 연습실(1080×1920 베이스) 위에 고정 자리 10곳 × 3단계
     (기본 0P · 스튜디오 · 시그니처) 아이템을 갈아 끼우는 샵.
   · 저장: localStorage 'ys_practice_room_v1'
       { v:1, points:500, owned:[...], equipped:{mic:'mic_1', ...}, sound:true,
         selectedSlot:'mic', firstVisitAt, earned:{'YYYY-MM-DD':{rule:n}}, log:[...] }
   · 첫 입장 축하 보너스 500P (기본 지급 T1 10곳 0P)
   · 포인트 적립
       - 일일 연습 완료  +15P (하루 1회)   ← 'yh:daily-home' 이벤트 + yhDailyV9
       - 7일 연속 출석    +50P (7일마다)   ← yhDailyV9 연속일
       - 리듬 트레이닝 완주 +20P (하루 3회) ← VP.rap.recordGroove 래핑(v943 코드 무수정)
       - 그 밖의 지점은 window.addRoomPoints(points, ruleId) 한 줄로 연결
   · 기존 캐릭터 키우기(스튜디오 꾸미기)는 삭제하지 않고 «진입점만» 숨긴다:
       localStorage 'ys_character_growth_hidden' !== '0' → 숨김(기본)
       '0' 으로 바꾸면 원래 캐릭터 키우기 화면·버튼·성장 위젯이 그대로 돌아온다.
   · v943-groove-bounce 리듬 훈련소 코드는 건드리지 않는다.
   · v9.44b (2026-12-29) 정현호 님 요청 3건
       ① 앱을 열면 «첫 화면»이 바로 이 연습실 꾸미기 (?go=player · ?go=rap 직행 링크는 그 화면 그대로)
       ② 정현호 님 테스트용 전 아이템 열림 — 주소에 ?unlock=all (별칭 ?test=all · ?owner=1)
          한 번 열면 이 기기 localStorage 'ys_practice_room_owner' = '1' 로 유지되고 일반 학생 화면과 분리된다.
          테스트 중에는 10슬롯 30개를 전부 무료로 장착할 수 있고, 실제 포인트·보유 목록(state)은 건드리지 않는다.
          끄기: 헤더 🧪 버튼 두 번 탭 (또는 ?unlock=off)
       ③ 소파 3종 크기 확대 + 오른쪽 벽 밀착 (shop_items.json 좌표)
   · v9.44c (2026-12-29) 소파 3종 오른쪽 벽 밀착 보정 — sofa_1~3 x 0.5333→0.5778 (+48px · 624px), y·w·h 유지 (오른쪽 팔걸이·러그가 오른쪽 벽 라인에 바짝)
   · v9.44d (2026-12-29) 소파 슬롯(sofa_1~3) 완전 제외 — 10슬롯 30개 · 기존 저장의 sofa 보유/장착 값은 무시·정리 · shop_items.json ?v=944d
   · v9.44e (2026-12-29) 「내 연습실 꾸미기」 완성 전까지 일반 학생 화면에서 숨김 —
        PRACTICE_ROOM_HIDDEN = true 하나로 제어. 일반 접속은 진입 버튼·첫 화면 자동 오픈·프로필 대체 진입 없음(기존 홈).
        URL ?unlock=all 로 들어온 경우와 같은 세션에서만 열림(테스트 모드 · 30개 전부 열림 유지).
        localStorage 에 남은 예전 ys_practice_room_owner=1 만으로는 열리지 않는다. false 로 바꾸면 v9.44d 처럼 바로 다시 켜짐.
        코드·이미지·shop_items.json(10슬롯 30개)·localStorage 포인트/보유/장착 값은 전부 그대로 보존.
   ========================================================================= */
(function () {
  'use strict';

  /* ── v9.44e — 「내 연습실 꾸미기」 일반 학생 화면 숨김 플래그 (단일 스위치) ──
     true  : 일반 접속에서는 연습실 진입 버튼 · 첫 화면 자동 오픈 · 프로필 대체 진입을 모두 숨기고
             기존 연호 스튜디오 홈(+ 캐릭터 키우기 진입점)으로 바로 뜬다.
             연습실은 URL 에 ?unlock=all 로 들어온 경우(그리고 그 같은 세션)에만 열린다.
     false : v9.44d 처럼 첫 화면이 바로 연습실로 열리고 홈 버튼도 다시 보인다. */
  const PRACTICE_ROOM_HIDDEN = true;

  /* ── 캐릭터 키우기 숨김 플래그 (기본 숨김, '0' 이면 복원) ───────────── */
  const CHARACTER_GROWTH_HIDDEN = localStorage.getItem('ys_character_growth_hidden') !== '0';
  try { window.CHARACTER_GROWTH_HIDDEN = CHARACTER_GROWTH_HIDDEN; } catch (e) { /* noop */ }

  var STORE_KEY = 'ys_practice_room_v1';
  var OWNER_KEY = 'ys_practice_room_owner';   /* 정현호 님 테스트 모드(전 아이템 열림) — 이 기기 localStorage 에만 */
  var SESSION_UNLOCK_KEY = 'ys_practice_room_unlock_session';   /* v9.44e — ?unlock=all 로 들어온 «같은 세션» 표시 (sessionStorage) */
  var ROOM_DIR = 'practice-room/';
  var ASSET_V = 'v=944a';
  var DATA_V = 'v=944e';                       /* shop_items.json 전용 (v9.44e 숨김 플래그 · 데이터 내용은 v9.44d 그대로) */
  var WELCOME_POINTS = 500;
  var SLOT_IDS = ['mic', 'keyboard', 'guitar', 'lp_wall', 'floor', 'carpet', 'plant', 'speaker', 'turntable', 'lamp'];   /* v9.44d — sofa 슬롯 제외(10곳) */
  var AXES = ['pitch', 'chord', 'rhythm', 'voice', 'world'];
  /* ruleId → 하루에 받을 수 있는 횟수 (없으면 제한 없음) */
  var RULE_LIMITS = { firstVisit: 1, dailyPractice: 1, rhythmOrVocal: 3, streak7: 1 };

  var PACK = null;
  var itemById = {};
  var slotById = {};
  var T1 = [];
  var state = null;
  var stateWasFresh = false;
  var loadPromise = null;
  var dom = null;
  var renderedOnce = false;
  var ownerMode = false;
  var ownerOffArmedAt = 0;
  var accessAllowed = true;                    /* v9.44e — 이번 로드에서 연습실 접근 허용 여부 */
  var hiddenSuppressed = false;                /* v9.44e — PRACTICE_ROOM_HIDDEN && !accessAllowed (일반 숨김 상태) */

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function uniq(arr) { var seen = {}; return arr.filter(function (x) { if (!x || seen[x]) return false; seen[x] = 1; return true; }); }
  function totalItems() { return (PACK && PACK.items && PACK.items.length) || 30; }

  /* =====================================================================
     정현호 님 테스트 모드 — 전 아이템 열림 (?unlock=all)
       · '?unlock=all' · '?test=all' · '?owner=1' 로 켜고, 켜면 주소창의 쿼리를 지운 뒤
         이 기기 localStorage 'ys_practice_room_owner' = '1' 로 기억한다 (앱 다시 열어도 유지).
       · 일반 학생은 아무 주소로 들어와도 이 플래그가 없으므로 기존 포인트 흐름 그대로.
       · '?unlock=off' 또는 헤더 🧪 버튼 두 번 탭 → 해제.
     ===================================================================== */
  function readOwnerMode() {
    try { return localStorage.getItem(OWNER_KEY) === '1'; } catch (e) { return false; }
  }
  function readOwnerQuery() {
    try {
      var q = new URLSearchParams(location.search);
      var u = String(q.get('unlock') || '').toLowerCase();
      var t = String(q.get('test') || '').toLowerCase();
      var o = String(q.get('owner') || '').toLowerCase();
      if (u === 'all' || t === 'all' || o === '1' || o === 'true' || o === 'all') return { on: true };
      if (u === 'off' || u === 'none' || t === 'off' || o === '0' || o === 'false') return { on: false };
    } catch (e) { /* noop */ }
    return null;
  }
  function applyOwnerQuery() {
    var r = readOwnerQuery();
    if (!r) return;
    try {
      if (r.on) {
        localStorage.setItem(OWNER_KEY, '1');
        sessionStorage.setItem(SESSION_UNLOCK_KEY, '1');   /* v9.44e — 같은 세션에서만 열림 유지 */
      } else {
        localStorage.removeItem(OWNER_KEY);
        sessionStorage.removeItem(SESSION_UNLOCK_KEY);
      }
    } catch (e) { /* noop */ }
    /* 주소창의 테스트 쿼리는 지워 (?go= 같은 다른 값은 유지) — v9.44e: 다시 열어도 '같은 세션' 표시로만 이어진다 */
    try {
      if (window.history && history.replaceState) {
        var q = new URLSearchParams(location.search);
        ['unlock', 'test', 'owner'].forEach(function (k) { q.delete(k); });
        var qs = q.toString();
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      }
    } catch (e2) { /* noop */ }
  }
  /* v9.44e — ?unlock=all 로 방금 들어온 같은 세션인지 (sessionStorage · 탭/브라우저를 닫으면 사라짐) */
  function readSessionUnlock() {
    try { return sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1'; } catch (e) { return false; }
  }
  function clearSessionUnlock() {
    try { sessionStorage.removeItem(SESSION_UNLOCK_KEY); } catch (e) { /* noop */ }
  }
  function computeAccessAllowed() {
    if (!PRACTICE_ROOM_HIDDEN) return true;   /* 플래그 false — 예전처럼 항상 열림 */
    return readSessionUnlock();                /* 플래그 true — ?unlock=all 로 들어온 같은 세션만 */
  }
  function roomBlocked() { return PRACTICE_ROOM_HIDDEN && !accessAllowed; }
  function isOwned(id) { return ownerMode || state.owned.indexOf(id) >= 0; }
  /* 테스트로 끼워 본 아이템 중 실제로 보유하지 않은 것은 그 자리 기본(T1)으로 되돌린다 */
  function sanitizeEquipped() {
    ensureState();
    var changed = false;
    SLOT_IDS.forEach(function (sid) {
      var id = state.equipped[sid];
      if (id && state.owned.indexOf(id) < 0) {
        if (id !== sid + '_1') { state.equipped[sid] = sid + '_1'; changed = true; }
      }
    });
    if (changed) saveState();
    return changed;
  }
  function setOwnerMode(on) {
    on = !!on;
    ownerMode = on;
    ownerOffArmedAt = 0;
    try { if (on) localStorage.setItem(OWNER_KEY, '1'); else localStorage.removeItem(OWNER_KEY); } catch (e) { /* noop */ }
    if (PRACTICE_ROOM_HIDDEN) {
      /* v9.44e — 숨김 플래그가 켜져 있을 때는 «같은 세션 표시»도 함께 켜고 끈다 */
      if (on) { try { sessionStorage.setItem(SESSION_UNLOCK_KEY, '1'); } catch (e) { /* noop */ } } else { clearSessionUnlock(); }
      accessAllowed = on;
    }
    ensureState();
    if (!on) sanitizeEquipped();
    if (dom) { renderHeader(); renderRoom(); renderChips(); renderCards(); }
    if (!on && PRACTICE_ROOM_HIDDEN) {
      /* 테스트 모드를 끄면 일반 숨김 화면으로 복귀 (연습실 닫기 · 홈 버튼 제거 · 캐릭터 키우기 진입점 복원) */
      try { close(); } catch (e1) { /* noop */ }
      try { document.documentElement.classList.remove('ys-char-hidden'); } catch (e2) { /* noop */ }
      var hb = document.getElementById('hmRoomBtn');
      if (hb && hb.parentNode) hb.parentNode.removeChild(hb);
      try {
        if (window.YHProfile && window.YHProfile.__yhRoomRedirect && window.YHProfile.__origOpen) {
          window.YHProfile.open = window.YHProfile.__origOpen;
          window.YHProfile.__yhRoomRedirect = false;
        }
      } catch (e3) { /* noop */ }
      showToast('테스트 모드를 껐어요 · 일반 화면으로 돌아갔어요', true);
    }
  }
  function onOwnerTap() {
    if (!ownerMode) return;
    var now = Date.now();
    if (now - ownerOffArmedAt > 2400) {
      ownerOffArmedAt = now;
      showToast('🧪 테스트 모드 (전 ' + totalItems() + '개 열림) · 한 번 더 누르면 해제', true);
      return;
    }
    setOwnerMode(false);
    showToast('테스트 모드를 껐어요 · 일반 포인트 모드로 돌아갔어요', true);
  }
  /* 앱 첫 화면 = 「내 연습실 꾸미기」 — ?go=player · ?go=rap 같은 직행 링크만 예외 */
  function autoOpenFirstScreen() {
    if (roomBlocked()) return;                 /* v9.44e — 일반 접속에서는 첫 화면 자동 오픈 없음 */
    try {
      var go = '';
      try { go = String(new URLSearchParams(location.search).get('go') || '').toLowerCase(); } catch (e0) { go = ''; }
      if (go) return;
      if (isOpen()) return;
      if (document.hidden) return;
      open();
    } catch (e) { /* noop */ }
  }

  /* =====================================================================
     Web Audio — 잔잔하고 고급스러운 슬롯 탭 사운드 (합성 · 외부 라이브러리 0)
     ===================================================================== */
  const AudioFX = (function () {
    var ctx = null, master = null, noiseBuf = null, muted = false;
    const NOTE = { C3: 130.81, E3: 164.81, G3: 196.0, A3: 220.0, B3: 246.94, D4: 293.66, E4: 329.63, G4: 392.0, Gs4: 415.3, A4: 440.0, B4: 493.88, Cs5: 554.37, Ds5: 622.25, E5: 659.25, G5: 783.99, C6: 1046.5, G6: 1568.0, Gs3: 207.65, Ds4: 311.13 };

    function ensure() {
      if (muted) return null;
      try {
        if (!ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return null;
          ctx = new AC();
          master = ctx.createGain();
          master.gain.value = 0.9;
          var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.4;
          var dly = ctx.createDelay(1.0); dly.delayTime.value = 0.11;
          var fb = ctx.createGain(); fb.gain.value = 0.22;
          var wet = ctx.createGain(); wet.gain.value = 0.16;
          master.connect(lp); lp.connect(ctx.destination);
          lp.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(ctx.destination);
          noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
          var d = noiseBuf.getChannelData(0);
          for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e2) { /* noop */ } }
        return ctx;
      } catch (e) { return null; }
    }
    function now() { return ctx.currentTime; }
    function envGain(t0, peak, attack, decay) {
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
      return g;
    }
    function noiseSrc(t0, dur) {
      var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      s.start(t0, Math.random() * 1.2, dur + 0.05); return s;
    }
    function pluck(freq, t0, gain, dur, bright) {
      var o1 = ctx.createOscillator(); o1.type = 'triangle'; o1.frequency.value = freq;
      var o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = freq * 1.003;
      var o2g = ctx.createGain(); o2g.gain.value = 0.22;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(bright || 2100, t0);
      lp.frequency.exponentialRampToValueAtTime(520, t0 + dur * 0.9);
      var g = envGain(t0, gain, 0.008, dur);
      o1.connect(lp); o2.connect(o2g); o2g.connect(lp); lp.connect(g); g.connect(master);
      o1.start(t0); o2.start(t0);
      o1.stop(t0 + dur + 0.1); o2.stop(t0 + dur + 0.1);
    }
    function epiano(freq, t0, gain, dur) {
      var car = ctx.createOscillator(); car.type = 'sine'; car.frequency.value = freq;
      var mod = ctx.createOscillator(); mod.type = 'sine'; mod.frequency.value = freq * 2;
      var mg = ctx.createGain();
      mg.gain.setValueAtTime(freq * 1.6, t0);
      mg.gain.exponentialRampToValueAtTime(freq * 0.12, t0 + dur * 0.5);
      mod.connect(mg); mg.connect(car.frequency);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.5;
      var g = envGain(t0, gain, 0.02, dur);
      var trem = ctx.createOscillator(); trem.frequency.value = 4.6;
      var tg = ctx.createGain(); tg.gain.value = gain * 0.10; trem.connect(tg); tg.connect(g.gain);
      car.connect(lp); lp.connect(g); g.connect(master);
      car.start(t0); mod.start(t0); trem.start(t0);
      car.stop(t0 + dur + 0.3); mod.stop(t0 + dur + 0.3); trem.stop(t0 + dur + 0.3);
    }
    function softSine(freq, t0, gain, dur, type, glideTo) {
      var o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur * 0.8);
      var g = envGain(t0, gain, 0.012, dur);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.1);
      return o;
    }

    var SFX = {
      tick: function (slot) {
        var t = now();
        var ns = noiseSrc(t, 0.05);
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500 + Math.random() * 500; bp.Q.value = 1.6;
        var g = envGain(t, 0.085, 0.003, 0.045);
        ns.connect(bp); bp.connect(g); g.connect(master);
        var f = { carpet: 200, plant: 240, lamp: 380, lp_wall: 420, floor: 170 }[slot] || 300;
        softSine(f, t, 0.05, 0.09, 'sine');
      },
      guitar: function () {
        var t = now();
        var seq = [NOTE.E3, NOTE.B3, NOTE.Ds4, NOTE.Gs4, NOTE.B4, NOTE.E5];
        seq.forEach(function (f, i) { pluck(f, t + i * 0.085, 0.115 - i * 0.008, 1.5 + i * 0.05, 2300); });
      },
      keyboard: function () {
        var t = now();
        [NOTE.C3, NOTE.E3, NOTE.A3, NOTE.E4, NOTE.G4].forEach(function (f, i) { epiano(f, t + i * 0.006, 0.085, 1.7); });
      },
      turntable: function () {
        var t = now();
        softSine(64, t, 0.10, 0.16, 'sine', 42);
        var ns = noiseSrc(t, 0.5);
        var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
        var bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 4200; bp.Q.value = 0.9; bp.gain.value = 5;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.030, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
        ns.connect(hp); hp.connect(bp); bp.connect(g); g.connect(master);
        var t2 = t + 0.10;
        [NOTE.C3, NOTE.E3, NOTE.G3, NOTE.B3].forEach(function (f, i) {
          var o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f * (1 + (i % 2 ? 0.002 : -0.002));
          var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 820; lp.Q.value = 0.4;
          var gg = envGain(t2, 0.075, 0.06, 1.5);
          var wow = ctx.createOscillator(); wow.frequency.value = 0.8; var wg = ctx.createGain(); wg.gain.value = f * 0.004;
          wow.connect(wg); wg.connect(o.frequency);
          o.connect(lp); lp.connect(gg); gg.connect(master);
          o.start(t2); wow.start(t2); o.stop(t2 + 1.7); wow.stop(t2 + 1.7);
        });
      },
      mic: function () {
        var t = now();
        softSine(NOTE.C6, t, 0.040, 1.1, 'sine');
        softSine(NOTE.G6 * 0.5, t + 0.03, 0.030, 1.0, 'sine');
        softSine(NOTE.G6, t + 0.09, 0.014, 0.8, 'sine');
        var ns = noiseSrc(t, 0.35);
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.8;
        var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.016, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        ns.connect(bp); bp.connect(g); g.connect(master);
      },
      speaker: function () {
        var t = now();
        var ns = noiseSrc(t, 0.03);
        var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 1.1;
        var gc = envGain(t, 0.10, 0.002, 0.03);
        ns.connect(bp); bp.connect(gc); gc.connect(master);
        softSine(78, t + 0.015, 0.11, 0.30, 'sine', 46);
        softSine(156, t + 0.015, 0.035, 0.18, 'sine', 110);
      }
    };

    function play(slot) {
      if (muted) return false;
      if (!ensure()) return false;
      try {
        if (slot === 'guitar') SFX.guitar();
        else if (slot === 'keyboard') SFX.keyboard();
        else if (slot === 'turntable') SFX.turntable();
        else if (slot === 'mic') SFX.mic();
        else if (slot === 'speaker') SFX.speaker();
        else SFX.tick(slot);
        return true;
      } catch (e) { window.__roomSfxErr = String((e && e.stack) || e); return false; }
    }
    function setMuted(m) { muted = !!m; }
    function isMuted() { return muted; }
    function state_() { return ctx ? ctx.state : 'none'; }
    function isReady() { return !!ctx && ctx.state === 'running'; }
    return { play: play, setMuted: setMuted, isMuted: isMuted, state: state_, ensure: ensure, isReady: isReady };
  })();

  /* =====================================================================
     상태 저장
     ===================================================================== */
  function freshState() {
    var eq = {};
    SLOT_IDS.forEach(function (s) { eq[s] = s + '_1'; });
    return {
      v: 1,
      points: WELCOME_POINTS,
      owned: SLOT_IDS.map(function (s) { return s + '_1'; }),
      equipped: eq,
      sound: true,
      selectedSlot: 'mic',
      firstVisitAt: Date.now(),
      earned: {},
      log: [{ t: Date.now(), rule: 'firstVisit', pts: WELCOME_POINTS }]
    };
  }

  function loadState() {
    var st = freshState();
    stateWasFresh = true;
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return st;
      var s = JSON.parse(raw);
      if (!s || typeof s !== 'object') return st;
      stateWasFresh = false;
      if (typeof s.points === 'number' && isFinite(s.points)) st.points = Math.max(0, Math.round(s.points));
      if (Array.isArray(s.owned)) {
        /* v9.44d — 지금 있는 슬롯(SLOT_IDS)의 아이템만 남긴다. 예전 저장의 sofa_1~3 등 빠진 슬롯 값은 조용히 버린다 */
        st.owned = uniq(T1.concat(SLOT_IDS.map(function (x) { return x + '_1'; }), s.owned)).filter(function (id) {
          var m = /^(.+)_([123])$/.exec(String(id));
          return !!m && SLOT_IDS.indexOf(m[1]) >= 0;
        });
      }
      if (s.equipped && typeof s.equipped === 'object') {
        st.equipped = {};                      /* 저장값이 기준 — 빠진 자리는 ‘해제(빈 자리)’ */
        for (var i = 0; i < SLOT_IDS.length; i++) {
          var sid = SLOT_IDS[i], id = s.equipped[sid];
          if (!id) continue;
          if (typeof id === 'string' && id.indexOf(sid + '_') === 0) st.equipped[sid] = id;
        }
      }
      if (typeof s.sound === 'boolean') st.sound = s.sound;
      if (s.selectedSlot && SLOT_IDS.indexOf(s.selectedSlot) >= 0) st.selectedSlot = s.selectedSlot;
      if (typeof s.firstVisitAt === 'number') st.firstVisitAt = s.firstVisitAt;
      if (s.earned && typeof s.earned === 'object') st.earned = s.earned;
      if (Array.isArray(s.log)) st.log = s.log.slice(-60);
    } catch (e) { /* 깨진 값이면 처음부터 */ }
    return st;
  }

  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* noop */ }
  }

  function ensureState() { if (!state) state = loadState(); return state; }

  function pruneEarned() {
    if (!state || !state.earned) return;
    var ks = Object.keys(state.earned).sort();
    while (ks.length > 60) { delete state.earned[ks.shift()]; }
  }

  /* =====================================================================
     포인트 적립 API — window.addRoomPoints(points, ruleId)
       · ruleId: 'dailyPractice'(하루 1회) · 'rhythmOrVocal'(하루 3회) ·
                 'streak7'(하루 1회) · 'firstVisit'(1회) · 그 밖의 이름은 제한 없음
       · 반환: { ok:true, added, total, ruleId } | { ok:false, reason:'limit'|'invalid-points', ... }
     ===================================================================== */
  function addRoomPoints(points, ruleId) {
    var n = Math.round(+points || 0);
    if (!(n > 0)) return { ok: false, reason: 'invalid-points' };
    ruleId = String(ruleId || 'manual');
    ensureState();
    var today = dayKey(new Date());
    if (!state.earned || typeof state.earned !== 'object') state.earned = {};
    if (!state.earned[today] || typeof state.earned[today] !== 'object') state.earned[today] = {};
    var day = state.earned[today];
    var lim = RULE_LIMITS[ruleId];
    if (lim != null && (+day[ruleId] || 0) >= lim) {
      return { ok: false, reason: 'limit', ruleId: ruleId, used: +day[ruleId] || 0, limit: lim, total: state.points };
    }
    day[ruleId] = Math.round(+day[ruleId] || 0) + 1;
    state.points = Math.max(0, Math.round(+state.points || 0)) + n;
    if (!Array.isArray(state.log)) state.log = [];
    state.log.push({ t: Date.now(), rule: ruleId, pts: n });
    while (state.log.length > 60) state.log.shift();
    pruneEarned();
    saveState();
    if (dom && !dom.root.hidden) renderHeader();
    return { ok: true, added: n, total: state.points, ruleId: ruleId };
  }

  function outsideToast(msg) {
    try {
      if (window.YHProfile && typeof window.YHProfile.toast === 'function') { window.YHProfile.toast(msg); return; }
      if (window.YHNav && typeof window.YHNav.toast === 'function') { window.YHNav.toast(msg); return; }
    } catch (e) { /* noop */ }
  }

  function notifyPoints(res, label) {
    if (!res || !res.ok) return;
    var msg = '+' + res.added + 'P · ' + label;
    if (dom && !dom.root.hidden) {
      showToast(msg);
      if (dom.ptsPill) { dom.ptsPill.classList.remove('bump'); void dom.ptsPill.offsetWidth; dom.ptsPill.classList.add('bump'); }
    } else {
      outsideToast('🛋️ 연습실 포인트 ' + msg);
    }
  }

  /* =====================================================================
     일일 연습 · 연속 출석 보너스 — 기존 저장(yhDailyV9)과 전역 이벤트만 본다
       · 'yh:daily-home' : 데일리 홈을 다시 그릴 때마다 (index.html paintHome)
     ===================================================================== */
  function readDaily() {
    try { return JSON.parse(localStorage.getItem('yhDailyV9') || 'null'); } catch (e) { return null; }
  }
  function dailyDoneOn(o, k) {
    if (!o || !k) return false;
    var L = o.log && o.log[k], i;
    if (L) { for (i = 0; i < AXES.length; i++) { if (+L[AXES[i]] > 0) return true; } }
    var r = o.days && o.days[k];
    if (r) {
      if (r.done) return true;
      for (i = 0; i < AXES.length; i++) {
        if ((r.axis && +r.axis[AXES[i]] > 0) || (r.full && +r.full[AXES[i]] > 0)) return true;
      }
    }
    return false;
  }
  function dailyStreak(o) {
    var d = new Date();
    if (!dailyDoneOn(o, dayKey(d))) d.setDate(d.getDate() - 1);
    var n = 0, guard = 0;
    while (dailyDoneOn(o, dayKey(d)) && guard++ < 400) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function evaluateDaily() {
    var o = readDaily();
    if (!o) return;
    var today = dayKey(new Date());
    if (dailyDoneOn(o, today)) {
      var r1 = addRoomPoints(15, 'dailyPractice');
      if (r1 && r1.ok) notifyPoints(r1, '일일 연습 완료');
    }
    var st = dailyStreak(o);
    if (st >= 7 && st % 7 === 0) {
      var r2 = addRoomPoints(50, 'streak7');
      if (r2 && r2.ok) notifyPoints(r2, st + '일 연속 출석 보너스');
    }
  }

  /* =====================================================================
     기존 전역 콜백 래핑 (원본 코드는 그대로 둔다)
       · VP.rap.recordGroove : v943 그루부 바운스가 PASS / ALL PERFECT 일 때 호출
     ===================================================================== */
  function wrapGrooveHook() {
    try {
      var rap = window.VP && window.VP.rap;
      if (!rap || typeof rap.recordGroove !== 'function' || rap.__yhRoomHook) return false;
      var orig = rap.recordGroove;
      rap.recordGroove = function (id, r) {
        var out = orig.apply(this, arguments);
        try {
          if (r && r.status && r.status !== 'retry') {
            var res = addRoomPoints(20, 'rhythmOrVocal');
            if (res && res.ok) notifyPoints(res, '리듬 트레이닝 완주');
          }
        } catch (e) { /* noop */ }
        return out;
      };
      rap.__yhRoomHook = true;
      return true;
    } catch (e) { return false; }
  }

  /* =====================================================================
     캐릭터 키우기(스튜디오 꾸미기) 숨김 — 진입점만 가린다 (데이터·코드 비삭제)
       · 홈 무대 「스튜디오 꾸미기」 버튼: CSS html.ys-char-hidden #hmProfBtn
       · 플레이어 상단 「꾸미기」 버튼  : CSS html.ys-char-hidden #profBtn
       · 캐릭터 두 번 탭 / 프로필로 가던 내부 이동: YHProfile.open → 연습실 열기
     ===================================================================== */
  function wrapProfileOpen() {
    if (!CHARACTER_GROWTH_HIDDEN) return false;
    try {
      if (!window.YHProfile || typeof window.YHProfile.open !== 'function' || window.YHProfile.__yhRoomRedirect) return false;
      window.YHProfile.__origOpen = window.YHProfile.open;
      window.YHProfile.open = function () { open(); };
      window.YHProfile.__yhRoomRedirect = true;
      return true;
    } catch (e) { return false; }
  }

  /* =====================================================================
     홈 무대 — 「🛋️ 내 연습실 꾸미기」 버튼 (캐릭터 키우기 버튼 자리)
     ===================================================================== */
  function injectEntryButton() {
    if (roomBlocked()) return false;           /* v9.44e — 일반 접속에서는 진입 버튼 자체를 만들지 않는다 */
    if (document.getElementById('hmRoomBtn')) return true;
    var prof = document.getElementById('hmProfBtn');
    if (!prof || !prof.parentNode) return false;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'hmRoomBtn';
    b.className = 'hm-prof';
    b.setAttribute('aria-label', '내 연습실 꾸미기 열기');
    b.title = '내 연습실 꾸미기 — 10곳 교체 꾸미기';
    b.textContent = '🛋️ 내 연습실 꾸미기';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
    prof.parentNode.insertBefore(b, prof.nextSibling);
    return true;
  }

  /* =====================================================================
     화면 DOM
     ===================================================================== */
  function buildDom() {
    if (dom) return dom;
    var root = document.createElement('section');
    root.id = 'roomRoot';
    root.hidden = true;
    root.setAttribute('aria-label', '내 연습실 꾸미기');
    root.innerHTML =
      '<div class="pr-app">' +
        '<header class="pr-head">' +
          '<button class="pr-home" id="prHomeBtn" type="button" aria-label="홈으로 돌아가기">🏠 홈</button>' +
          '<div class="pr-brand">' +
            '<div class="pr-mark" aria-hidden="true">🛋️</div>' +
            '<div><h1>내 연습실 꾸미기</h1><small>YEONHO STUDIO</small></div>' +
          '</div>' +
          '<div class="pr-hgroup">' +
            '<button id="prOwnerBtn" class="pr-icon pr-owner" type="button" hidden title="테스트 모드 — 전 아이템 열림 · 두 번 누르면 해제" aria-label="테스트 모드 — 전 아이템 열림 · 두 번 누르면 해제" aria-pressed="false">🧪</button>' +
            '<button id="prMuteBtn" class="pr-icon" type="button" title="사운드 끄기" aria-label="사운드 끄기" aria-pressed="false">🔊</button>' +
            '<button id="prPtsPill" class="pr-pts" type="button" aria-label="연습 포인트 잔액과 적립 안내" title="연습 포인트 적립 안내"><b id="prPtsVal">500</b><span>P</span></button>' +
          '</div>' +
        '</header>' +
        '<div class="pr-stagewrap">' +
          '<div class="pr-stage" id="prStage" aria-label="내 연습실">' +
            '<img class="pr-base" id="prBaseImg" alt="연습실" decoding="async">' +
            '<div id="prLayers"></div>' +
            '<div class="pr-frame"></div>' +
            '<div class="pr-vig"></div>' +
            '<div class="pr-loading" id="prLoading"><span class="pr-spin" aria-hidden="true"></span><span id="prLoadingTx">연습실 불러오는 중…</span></div>' +
          '</div>' +
        '</div>' +
        '<div id="prSlots" class="pr-slots" role="tablist" aria-label="꾸밀 자리 10곳"></div>' +
        '<section class="pr-shop" aria-label="교체 아이템 샵">' +
          '<div class="pr-shophead"><h2 id="prShopTitle">🎤 마이크 · 교체 아이템</h2><p id="prShopHint">탭 한 번 장착 · 장착 중 다시 탭하면 해제</p></div>' +
          '<div id="prCards" class="pr-cards"></div>' +
        '</section>' +
        '<div id="prToast" class="pr-toast" role="status" aria-live="polite"></div>' +
      '</div>';
    document.body.appendChild(root);

    dom = {
      root: root,
      homeBtn: root.querySelector('#prHomeBtn'),
      ownerBtn: root.querySelector('#prOwnerBtn'),
      muteBtn: root.querySelector('#prMuteBtn'),
      ptsPill: root.querySelector('#prPtsPill'),
      ptsVal: root.querySelector('#prPtsVal'),
      stage: root.querySelector('#prStage'),
      base: root.querySelector('#prBaseImg'),
      layers: root.querySelector('#prLayers'),
      loading: root.querySelector('#prLoading'),
      loadingTx: root.querySelector('#prLoadingTx'),
      slots: root.querySelector('#prSlots'),
      shopTitle: root.querySelector('#prShopTitle'),
      shopHint: root.querySelector('#prShopHint'),
      cards: root.querySelector('#prCards'),
      toast: root.querySelector('#prToast')
    };

    dom.homeBtn.addEventListener('click', function () { close(); });
    dom.ownerBtn.addEventListener('click', onOwnerTap);
    dom.muteBtn.addEventListener('click', onMuteTap);
    dom.ptsPill.addEventListener('click', function () {
      showToast('연습 포인트 적립 — 데일리 레슨 완료 +15P · 리듬 완주 +20P(하루 3회) · 7일 연속 출석 +50P', true);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dom && !dom.root.hidden) close();
    });
    return dom;
  }

  function assetUrl(path) {
    return ROOM_DIR + String(path || '').replace(/^\/+/, '') + '?' + ASSET_V;
  }

  function showLoading(on, msg, retry) {
    if (!dom) return;
    dom.loading.hidden = !on;
    if (on) {
      dom.loadingTx.textContent = msg || '연습실 불러오는 중…';
      var old = dom.loading.querySelector('button');
      if (old) old.parentNode.removeChild(old);
      if (retry) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = '다시 시도';
        b.addEventListener('click', function () { loadPack().then(afterPack).catch(function () { showLoading(true, '연습실을 불러오지 못했어요 · 연결을 확인해 주세요', true); }); });
        dom.loading.appendChild(b);
      }
    }
  }

  /* =====================================================================
     데이터 불러오기
     ===================================================================== */
  function applyPack() {
    itemById = {}; slotById = {};
    (PACK.slots || []).forEach(function (s) { slotById[s.id] = s; });
    (PACK.items || []).forEach(function (it) { itemById[it.id] = it; });
    T1 = (PACK.items || []).filter(function (it) { return it.tier === 1; }).map(function (it) { return it.id; });
    ensureState();
    state.owned = uniq(T1.concat(SLOT_IDS.map(function (x) { return x + '_1'; }), state.owned || [])).filter(function (id) { return !!itemById[id]; });
    var eq = {};
    SLOT_IDS.forEach(function (sid) {
      var id = state.equipped ? state.equipped[sid] : null;
      if (!id) return;
      if (itemById[id] && itemById[id].slot === sid) eq[sid] = id;
    });
    state.equipped = eq;
    if (!ownerMode) sanitizeEquipped();
    if (!slotById[state.selectedSlot]) state.selectedSlot = (PACK.slots && PACK.slots[0] && PACK.slots[0].id) || 'mic';
    saveState();
  }

  function loadPack() {
    if (loadPromise) return loadPromise;
    loadPromise = fetch(ROOM_DIR + 'shop_items.json?' + DATA_V, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('shop_items HTTP ' + r.status); return r.json(); })
      .then(function (j) { PACK = j; applyPack(); return PACK; });
    loadPromise.catch(function () { loadPromise = null; });
    return loadPromise;
  }

  function afterPack() {
    showLoading(false);
    if (!dom) return;
    dom.base.src = assetUrl((PACK && PACK.canvas && PACK.canvas.base) || 'room_base.webp');
    renderAll();
    prefetchLater();
  }

  var prefetched = false;
  function prefetchLater() {
    if (prefetched || !PACK) return;
    prefetched = true;
    setTimeout(function () {
      try {
        (PACK.items || []).forEach(function (it) {
          if (!it.asset || it.slot === 'floor') return;       /* 바닥재 원본(1080×1920)은 장착할 때만 */
          var im = new Image(); im.decoding = 'async'; im.src = assetUrl(it.asset);
        });
      } catch (e) { /* noop */ }
    }, 1800);
  }

  /* =====================================================================
     렌더링
     ===================================================================== */
  function renderHeader() {
    if (!dom) return;
    ensureState();
    dom.ptsVal.textContent = state.points;
    if (dom.ownerBtn) {
      dom.ownerBtn.hidden = !ownerMode;
      dom.ownerBtn.classList.toggle('on', ownerMode);
      dom.ownerBtn.setAttribute('aria-pressed', ownerMode ? 'true' : 'false');
    }
    if (state.sound) {
      dom.muteBtn.textContent = '🔊'; dom.muteBtn.classList.remove('off');
      dom.muteBtn.setAttribute('aria-pressed', 'false'); dom.muteBtn.setAttribute('aria-label', '사운드 끄기'); dom.muteBtn.title = '사운드 끄기';
    } else {
      dom.muteBtn.textContent = '🔇'; dom.muteBtn.classList.add('off');
      dom.muteBtn.setAttribute('aria-pressed', 'true'); dom.muteBtn.setAttribute('aria-label', '사운드 켜기'); dom.muteBtn.title = '사운드 켜기';
    }
  }

  function renderRoom() {
    if (!dom || !PACK) return;
    var list = [];
    (PACK.slots || []).forEach(function (sl) {
      var id = state.equipped[sl.id];
      if (!id) return;
      var it = itemById[id];
      if (it) list.push(it);
    });
    list.sort(function (a, b) { return (a.layerOrder - b.layerOrder) || String(a.slot).localeCompare(String(b.slot)); });
    dom.layers.innerHTML = '';
    list.forEach(function (it) {
      var cls = (it.slot === 'floor' || it.slot === 'carpet') ? 'flat' : (it.slot === 'lp_wall' ? 'wall' : 'sprite');
      if (it.glow) {
        var gl = it.glow;
        var wrap = document.createElement('div');
        wrap.className = 'pr-layer';
        wrap.style.left = (it.x * 100).toFixed(3) + '%';
        wrap.style.top = (it.y * 100).toFixed(3) + '%';
        wrap.style.width = (it.w * 100).toFixed(3) + '%';
        wrap.style.height = (it.h * 100).toFixed(3) + '%';
        wrap.style.zIndex = it.layerOrder * 10;
        var g = document.createElement('div');
        g.className = 'pr-glow';
        g.style.left = (gl.cx - gl.rx) * 100 + '%';
        g.style.top = (gl.cy - gl.ry) * 100 + '%';
        g.style.width = gl.rx * 2 * 100 + '%';
        g.style.height = gl.ry * 2 * 100 + '%';
        g.style.background = 'radial-gradient(ellipse at center, rgba(' + gl.color + ',' + gl.alpha + ') 0%, rgba(' + gl.color + ',0) 70%)';
        g.dataset.glowOf = it.id;
        wrap.appendChild(g);
        dom.layers.appendChild(wrap);
      }
      var div = document.createElement('div');
      div.className = 'pr-layer ' + cls;
      div.dataset.item = it.id;
      div.dataset.slot = it.slot;
      div.style.left = (it.x * 100).toFixed(3) + '%';
      div.style.top = (it.y * 100).toFixed(3) + '%';
      div.style.width = (it.w * 100).toFixed(3) + '%';
      div.style.height = (it.h * 100).toFixed(3) + '%';
      div.style.zIndex = it.layerOrder * 10 + 1;
      var img = document.createElement('img');
      img.src = assetUrl(it.asset);
      img.alt = it.name || '';
      img.decoding = 'async';
      img.draggable = false;
      div.appendChild(img);
      dom.layers.appendChild(div);
    });
  }

  function renderChips() {
    if (!dom || !PACK) return;
    dom.slots.innerHTML = '';
    (PACK.slots || []).forEach(function (sl) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pr-chip' + (state.selectedSlot === sl.id ? ' active' : '');
      b.dataset.slot = sl.id;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', state.selectedSlot === sl.id ? 'true' : 'false');
      var eq = state.equipped[sl.id];
      if (eq && eq !== sl.defaultItem) b.classList.add('has-up');
      b.innerHTML = '<span class="ic" aria-hidden="true">' + sl.icon + '</span><span>' + sl.label + '</span><span class="dot" aria-hidden="true"></span>';
      b.addEventListener('click', function () {
        state.selectedSlot = sl.id;
        AudioFX.play(sl.id);
        saveState();
        renderChips(); renderCards();
        try { var act = dom.slots.querySelector('.pr-chip.active'); if (act) act.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (e2) { /* noop */ }
      });
      dom.slots.appendChild(b);
    });
    var act0 = dom.slots.querySelector('.pr-chip.active');
    if (act0) { try { act0.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e3) { /* noop */ } }
  }

  function renderCards() {
    if (!dom || !PACK) return;
    var sl = slotById[state.selectedSlot];
    if (!sl) return;
    var items = (PACK.items || []).filter(function (i) { return i.slot === sl.id; }).sort(function (a, b) { return a.tier - b.tier; });
    dom.shopTitle.textContent = sl.icon + ' ' + sl.label + ' · 교체 아이템';
    if (dom.shopHint) dom.shopHint.textContent = ownerMode ? '🧪 테스트 모드 · ' + totalItems() + '개 전부 열림' : '탭 한 번 장착 · 장착 중 다시 탭하면 해제';
    dom.cards.innerHTML = '';
    items.forEach(function (it) {
      var owned = isOwned(it.id);
      var equipped = state.equipped[sl.id] === it.id;
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'pr-card' + (owned ? ' owned' : ' locked') + (equipped ? ' equipped' : '');
      card.dataset.item = it.id;
      card.dataset.slot = it.slot;
      card.setAttribute('aria-label', it.name + ', ' + it.tierLabel + ', ' + (equipped ? '장착 중' : (owned ? '보유' : it.costPoints + '포인트')));
      var stateLabel, stateCls = 'state';
      if (equipped) { stateLabel = '장착 중'; stateCls += ' on'; }
      else if (owned) { stateLabel = '장착'; stateCls += ' try'; }
      else { stateLabel = '구매'; }
      var priceHtml = ownerMode ? '<span class="price free">테스트 무료</span>' : (it.costPoints === 0 ? '<span class="price free">기본 지급</span>' : '<span class="price">' + it.costPoints + 'P</span>');
      var isSwatch = (it.slot === 'floor');
      card.innerHTML =
        '<span class="badge">✓ 장착 중</span>' +
        '<span class="row1"><span>' + it.tierLabel + '</span><span class="tno">T' + it.tier + '</span></span>' +
        '<span class="thumb' + (isSwatch ? ' swatch' : '') + '"><img src="' + assetUrl(isSwatch ? it.thumb : it.asset) + '" alt="" loading="lazy" decoding="async" draggable="false"></span>' +
        '<span class="name">' + it.name + '</span>' +
        '<span class="desc">' + it.desc + '</span>' +
        '<span class="foot">' + priceHtml + '<span class="' + stateCls + '">' + stateLabel + '</span></span>';
      card.addEventListener('click', function () { onCardTap(it, card); });
      dom.cards.appendChild(card);
    });
  }

  function renderAll() {
    if (!dom) return;
    ensureState();
    renderHeader(); renderRoom(); renderChips(); renderCards();
    renderedOnce = true;
  }

  function showToast(msg, wrap) {
    if (!dom || !dom.toast) return;
    dom.toast.textContent = msg;
    dom.toast.classList.toggle('wrap', !!wrap);
    dom.toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { if (dom && dom.toast) dom.toast.classList.remove('show'); }, wrap ? 3400 : 1900);
  }

  /* =====================================================================
     조작 — 카드 탭: 미보유면 구매 후 즉시 장착, 보유면 장착, 장착 중이면 해제
     ===================================================================== */
  function onCardTap(it, cardEl) {
    if (!it) return;
    var sl = it.slot;
    var cur = state.equipped[sl];
    if (cur === it.id) {
      delete state.equipped[sl];
      AudioFX.play(sl);
      showToast('‘' + it.name + '’ 해제했어요');
    } else if (isOwned(it.id)) {
      state.equipped[sl] = it.id;
      AudioFX.play(sl);
      showToast(it.name + ' 장착 완료');
    } else if (state.points >= it.costPoints) {
      state.points -= it.costPoints;
      state.owned.push(it.id);
      state.equipped[sl] = it.id;
      AudioFX.play(sl);
      showToast('구매 완료 · ' + it.name + ' (-' + it.costPoints + 'P)');
      if (dom && dom.ptsPill) { dom.ptsPill.classList.remove('bump'); void dom.ptsPill.offsetWidth; dom.ptsPill.classList.add('bump'); }
    } else {
      AudioFX.play(sl);
      showToast('포인트가 부족해요 · ' + (it.costPoints - state.points) + 'P 더 필요');
      return;
    }
    saveState();
    renderHeader(); renderRoom(); renderChips(); renderCards();
    if (cardEl) {
      var again = dom.cards.querySelector('.pr-card[data-item="' + it.id + '"]');
      if (again) again.classList.add('pop');
    }
  }

  function onMuteTap() {
    ensureState();
    state.sound = !state.sound;
    AudioFX.setMuted(!state.sound);
    saveState();
    renderHeader();
    if (state.sound) AudioFX.play('lamp');
  }

  /* =====================================================================
     열기 · 닫기
     ===================================================================== */
  function open() {
    if (roomBlocked()) return false;           /* v9.44e — 일반 접속(세션 잠금)에서는 어떤 경로로도 열지 않는다 */
    buildDom();
    if (!dom) return;
    ensureState();
    AudioFX.setMuted(!state.sound);
    /* 다른 화면이 떠 있으면 정리 (프로필 복원 모드에서 겹칠 때) */
    try { if (window.YHModal && YHModal.isOpen && YHModal.isOpen()) YHModal.close(); } catch (e) { /* noop */ }
    dom.root.hidden = false;
    try { window.scrollTo(0, 0); } catch (e2) { /* noop */ }
    if (!PACK) {
      showLoading(true, '연습실 불러오는 중…');
      loadPack().then(afterPack).catch(function () {
        showLoading(true, '연습실을 불러오지 못했어요 · 연결을 확인해 주세요', true);
      });
    } else {
      renderAll();
    }
    evaluateDaily();
    if (stateWasFresh) {
      stateWasFresh = false;
      showToast('🎉 연습실 첫 입장 축하 보너스 +500P');
    }
  }

  function close() {
    if (dom) { dom.root.hidden = true; if (dom.toast) dom.toast.classList.remove('show'); }
  }
  function isOpen() { return !!(dom && !dom.root.hidden); }

  /* =====================================================================
     시작
     ===================================================================== */
  function boot() {
    applyOwnerQuery();
    accessAllowed = computeAccessAllowed();
    hiddenSuppressed = PRACTICE_ROOM_HIDDEN && !accessAllowed;
    /* v9.44e — 플래그 true: localStorage ys_practice_room_owner=1 이 남아 있어도 «같은 세션 ?unlock=all» 이 아니면 열지 않는다.
       플래그 false: 예전(v9.44d)처럼 localStorage 값으로 테스트 모드를 유지한다. */
    ownerMode = PRACTICE_ROOM_HIDDEN ? accessAllowed : readOwnerMode();
    if (hiddenSuppressed) {
      /* 일반 학생 화면 — 연습실 모듈은 아무것도 하지 않는다 (코드·이미지·localStorage 값 전부 보존, 첫 화면 = 기존 홈) */
      try { document.documentElement.classList.remove('ys-char-hidden'); } catch (e0) { /* noop */ }
      var staleBtn = document.getElementById('hmRoomBtn');
      if (staleBtn && staleBtn.parentNode) staleBtn.parentNode.removeChild(staleBtn);
      return;
    }
    try { document.documentElement.classList.toggle('ys-char-hidden', !!CHARACTER_GROWTH_HIDDEN); } catch (e) { /* noop */ }
    ensureState();
    if (!ownerMode) sanitizeEquipped();
    injectEntryButton();
    wrapProfileOpen();
    wrapGrooveHook();
    try {
      window.addEventListener('yh:daily-home', function () { evaluateDaily(); });
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { evaluateDaily(); wrapGrooveHook(); } });
      window.addEventListener('focus', function () { evaluateDaily(); });
    } catch (e2) { /* noop */ }
    /* lite 상태를 바로 써 두어 첫 입장 보너스가 저장되게 · v9.44d: 예전 sofa 보유/장착 잔재도 이때 정리 저장 */
    saveState();
    evaluateDaily();
    /* v9.44b — 앱을 열면 첫 화면이 바로 「내 연습실 꾸미기」 (YHNav 가드가 자리 잡은 뒤에) · v9.44e: 숨김 중에는 autoOpenFirstScreen 가드로 막힌다 */
    setTimeout(autoOpenFirstScreen, 40);
  }

  function addRoomPointsPublic(points, ruleId) { return addRoomPoints(points, ruleId); }

  window.addRoomPoints = addRoomPointsPublic;
  try { window.PRACTICE_ROOM_HIDDEN = PRACTICE_ROOM_HIDDEN; } catch (e) { /* noop */ }
  window.YHPracticeRoom = {
    open: open,
    close: close,
    isOpen: isOpen,
    addPoints: addRoomPointsPublic,
    evaluateDaily: evaluateDaily,
    getState: function () { ensureState(); return JSON.parse(JSON.stringify(state)); },
    getPack: function () { return PACK; },
    audio: AudioFX,
    CHARACTER_GROWTH_HIDDEN: CHARACTER_GROWTH_HIDDEN,
    rules: RULE_LIMITS,
    OWNER_KEY: OWNER_KEY,
    SESSION_UNLOCK_KEY: SESSION_UNLOCK_KEY,
    HIDDEN: PRACTICE_ROOM_HIDDEN,
    isAllowed: function () { return accessAllowed; },
    isHiddenNow: function () { return hiddenSuppressed; },
    isOwnerMode: function () { return ownerMode; },
    setOwnerMode: setOwnerMode
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
