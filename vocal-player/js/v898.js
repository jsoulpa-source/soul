/* ==========================================================================
   연호 스튜디오 v9.11 — 🎤 캐릭터 키 통일판 (모든 무대 + 듀엣 엔딩 공통 기준)
   --------------------------------------------------------------------------
   v9.11 (2026-12-15 · 정현호 님 제보 «Two voices, one chord. 듀엣 엔딩에서
   세라와 루미의 머리 높이·키가 크게 다르다»)
     · 28명 전원의 실루엣을 루프 영상 «실제 재생 16프레임»으로 다시 재서 표를 통일
       (나나세·시안·쿼카 리아·눈쿼카는 옛 값이 남아 5~13% 어긋나 있었다)
     · 이 표를 듀엣 엔딩(v892)에도 그대로 넘겨, 홈·데일리·프로필·엔딩 어디서든
       같은 몸 높이(D)와 같은 발끝 기준을 쓰게 했다
     · (듀엣 엔딩의 폭 한도는 v892 쪽 — 넓은 체형이 무대를 다 차지하지 않게)
   --------------------------------------------------------------------------
   민정 님 지적: 「나나세·아리·쿼카 리아·눈쿼카·소울 키가 화면마다 다르고,
   아리 팔·머리가 위/옆으로 잘린다」 · 「뒤에 둘을 세우면 한쪽은 거인, 한쪽은 아기」

   원인: 루프 영상·정지 그림마다 캔버스 안 실루엣의 높이·위아래 여백이 달라
   같은 슬롯 높이에 앉혀도 보이는 키가 제각각이었다. (나나세 영상은 위 여백이 7%)

   해결: 26명 전원의 '실제 렌더 실루엣'을 프레임 전수로 재서(2026-12-13)
   · 실루엣이 차지하는 비율 s · 위 여백 T · 아래 여백 B · 좌우 여백 cl/cr 을 표로 두고
   · 무대에서 보이는 몸 높이를 모드별 기준(무대 전체 0.74H · 가까이 1.24H …)에
     정확히 맞춘 뒤,
   · 실루엣의 발끝을 바닥선에, 가슴 중심을 슬롯 한가운데에 앉힌다.
   → 어떤 두 사람을 세워도 키와 눈높이가 같고, 머리·팔이 무대 밖으로 나가지 않는다.
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH898) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* [ 실루엣 높이 비율, 위 여백, 아래 여백, 왼 여백, 오른 여백, (선택) 머리끝~발끝 비율 ] — 모두 요소 상자 기준
     i = 정지 그림, v = 루프 영상 (2026-12-13 렌더 픽셀 실측)
     v9.07 — 1080 미만 8명(루미·이비·로아·서연·세라·나나세·쿼카·에이스)을 864×1080 으로 다시 만들어
       새 영상에서 다시 실측했다(경계 정리로 좌우 여백이 좌우 대칭에 가까워졌다 — 나나세·쿼카).
     v9.09 — 마지막 8명(이든·노아·줄리안·레오·프레드·마커스·렌·소울) 720×900 → 864×1080.
       크로마 원본이 없어 기존 루프를 고화질 리샘플 → 실루엣 실측값을 새 영상 기준으로 갈았다
       (좌우 여백이 1px 인셋으로 아주 조금 넓어졌다). 28명 전원 1080 완료.
     v9.08 — 600×750 7명(미코·마스크·기타 아저씨·구미호·노바·도깨비·CRT)을 864×1080 으로.
       미코·기타·도깨비는 720×1280 크로마 원본에서 다시 키잉, 나머지는 기존 루프 리샘플.
       실루엣 실측값을 새 영상 기준으로 갈았다(도깨비는 뿔·머리카락이 살아나 s 0.775 → 0.790).
     v9.02 — roa2 · quokkaf · snowquokka 는 새 누끼 그림으로 다시 실측했다.
       · 아리(roa2)는 «팔을 든» 새 포즈라 실루엣 높이에 손끝이 들어간다.
         그대로 0.74H 로 맞추면 몸(머리끝~발끝)만 13% 작아져 듀엣에서 아기처럼 보인다.
         → 6번째 값(머리끝~발끝 / 실루엣)으로 «몸 높이»를 기준에 맞춘다. 든 팔은 무대 위로 조금 나간다.  */
  /* v9.11 — 28명 전원 «루프 영상 실제 재생 프레임»으로 다시 쟀다.
     전에는 정지 그림 값이 영상 행에 그대로 들어간 캐릭터(시안·쿼카 리아·눈쿼카)와
     옛 영상 기준으로 남은 값(나나세 0.956 → 실제 0.896)이 있어, 같은 무대에 세워도
     키가 5~13% 달라졌다. 이제 16프레임씩 재생하며 «가장 흔한 자세(중앙값)»의
     실루엣으로 통일했다 — 한순간 손을 드는 동작은 키 계산에서 뺀다.
     6번째 값은 «머리끝~발끝 / 실루엣» — 아리(roa2)처럼 팔을 머리 위로 든 캐릭터만. */
  var M = {
    ace:      { i: [0.988,0.008,0.004,0.255,0.255,1.000,0.000,0.000], v: [0.984,0.012,0.004,0.290,0.235,1.000,0.015,0.000] },
    boygroup: { i: [0.771,0.223,0.006,0.037,0.037], v: [1.000,0.000,0.000,0.000,0.000] },
    crt:      { i: [0.988,0.008,0.004,0.210,0.210,1.000,0.000,0.000], v: [0.968,0.020,0.012,0.250,0.235,1.000,0.040,0.020] },
    dokkaebi: { i: [0.800,0.196,0.004,0.035,0.035,1.000,0.000,0.000], v: [0.764,0.232,0.004,0.050,0.070,1.000,0.020,0.035] },
    ebi:      { i: [0.860,0.124,0.016,0.345,0.345,1.000,0.000,0.000], v: [0.848,0.132,0.020,0.263,0.230,1.000,0.073,0.025] },
    eden:     { i: [0.992,0.008,0.000,0.305,0.305,1.000,0.000,0.000], v: [0.960,0.024,0.016,0.325,0.305,1.000,0.020,0.010] },
    fred:     { i: [0.988,0.008,0.004,0.330,0.330,1.000,0.000,0.000], v: [0.976,0.016,0.008,0.335,0.330,1.000,0.000,0.000] },
    girlgroup: { i: [0.880,0.114,0.006,0.037,0.037], v: [1.000,0.000,0.000,0.000,0.000] },
    guitar:   { i: [0.984,0.012,0.004,0.105,0.105,1.000,0.000,0.000], v: [0.936,0.060,0.004,0.120,0.125,1.000,0.000,0.005] },
    gumiho:   { i: [0.984,0.012,0.004,0.110,0.110,1.000,0.000,0.000], v: [0.976,0.016,0.008,0.115,0.120,1.000,0.000,0.000] },
    julian:   { i: [0.988,0.008,0.004,0.285,0.280,1.000,0.000,0.000], v: [0.980,0.012,0.008,0.290,0.295,1.000,0.000,0.025] },
    leo:      { i: [0.992,0.008,0.000,0.210,0.210,1.000,0.000,0.000], v: [0.980,0.012,0.008,0.355,0.295,1.000,0.000,0.005] },
    marcus:   { i: [0.988,0.008,0.004,0.315,0.315,1.000,0.000,0.000], v: [0.980,0.016,0.004,0.320,0.315,1.000,0.000,0.000] },
    mask:     { i: [0.988,0.008,0.004,0.280,0.280,1.000,0.000,0.000], v: [0.988,0.008,0.004,0.312,0.230,1.000,0.073,0.005] },
    miko:     { i: [0.992,0.008,0.000,0.010,0.010,1.000,0.000,0.000], v: [0.936,0.064,0.000,0.110,0.105,1.000,0.000,0.000] },
    nagi:     { i: [0.988,0.008,0.004,0.260,0.260,1.000,0.000,0.000], v: [0.896,0.072,0.032,0.370,0.210,1.000,0.155,0.020] },
    noah:     { i: [0.992,0.008,0.000,0.285,0.285,1.000,0.000,0.000], v: [0.980,0.012,0.008,0.280,0.300,1.000,0.000,0.010] },
    nova:     { i: [0.988,0.008,0.004,0.225,0.225,1.000,0.000,0.000], v: [0.976,0.016,0.008,0.220,0.242,1.000,0.005,0.028] },
    quokka:   { i: [0.860,0.124,0.016,0.165,0.165,1.000,0.000,0.000], v: [0.848,0.136,0.016,0.165,0.188,1.000,0.010,0.027] },
    quokkaf:  { i: [0.860,0.124,0.016,0.150,0.150,1.000,0.000,0.000], v: [0.808,0.164,0.028,0.133,0.220,1.000,0.023,0.100] },
    ren:      { i: [0.984,0.012,0.004,0.310,0.310,1.000,0.000,0.000], v: [0.980,0.020,0.000,0.320,0.315,1.000,0.010,0.005] },
    roa:      { i: [0.988,0.008,0.004,0.230,0.235,1.000,0.000,0.000], v: [0.940,0.044,0.016,0.260,0.370,1.000,0.015,0.125] },
    roa2:     { i: [0.992,0.000,0.008,0.240,0.240,0.852,0.000,0.000], v: [0.780,0.204,0.016,0.285,0.290,1.000,0.030,0.100] },
    seal:     { i: [0.824,0.160,0.016,0.100,0.100,1.000,0.000,0.000], v: [0.728,0.256,0.016,0.110,0.130,1.000,0.025,0.010] },
    seoyeon:  { i: [0.984,0.012,0.004,0.260,0.260,1.000,0.000,0.000], v: [0.944,0.040,0.016,0.270,0.275,1.000,0.000,0.025] },
    sera:     { i: [0.988,0.008,0.004,0.210,0.210,1.000,0.000,0.000], v: [0.932,0.048,0.020,0.225,0.220,1.000,0.000,0.000] },
    snowquokka: { i: [0.860,0.124,0.016,0.185,0.185,1.000,0.000,0.000], v: [0.800,0.176,0.024,0.190,0.168,1.000,0.045,0.033] },
    cyan:     { i: [0.992,0.008,0.000,0.250,0.250,1.000,0.000,0.000], v: [0.864,0.120,0.016,0.297,0.315,1.000,0.032,0.050] },
    soul:     { i: [0.988,0.008,0.004,0.340,0.345,1.000,0.000,0.000], v: [0.980,0.012,0.008,0.360,0.280,1.000,0.010,0.000] },
  };
  var FALLBACK = { i: [0.985, 0.010, 0.005, 0.240, 0.240], v: [0.975, 0.015, 0.010, 0.240, 0.240] };
  /* 파일 이름만 다른 같은 그림 (루미 = 이비 파일, md5 동일) */
  var ALIAS = { lumi: 'ebi' };
  function rowOf(id) {
    var k = ALIAS[id] || id;
    return M[k] || (id === 'lumi' ? M.ebi : null);
  }

  /* 모드별 '보이는 몸 높이' / 무대 높이 · 발끝을 무대 아래로 내리는 정도(+면 화면 밖) */
  function ratio(cam, duet) {
    if (cam === 'drone') return duet ? .50 : .56;
    if (cam === 'close2') return duet ? 1.44 : 1.54;
    if (cam === 'close') return duet ? 1.16 : 1.26;
    return duet ? .68 : .74;
  }
  /* 데일리 레슨 무대는 카메라가 아니라 «− ＋» 확대(--dlz)를 쓴다. 그 배율은 살린다. */
  function dailyZoom() {
    try {
      var r = document.getElementById('dailyRoot');
      if (!r) return 1;
      var v = parseFloat(getComputedStyle(r).getPropertyValue('--dlz'));
      return isFinite(v) && v > .2 && v < 3 ? v : 1;
    } catch (e) { return 1; }
  }
  /* v9.07 — 무대마다 «발끝이 서는 자리»를 그 무대 사진의 바닥 조명에 맞춘다.
     STAGE_LIST 의 fit.feet(무대 높이에 대한 %·거꾸로 «화면 위에서 잰 y%»)을 준 무대만 적용하고,
     주지 않은 무대는 v8.98 그대로(무대 아래 테두리에서 0.8% 위) 둔다.
     민정 님 제보: 홈 「무대 전체」에서 발끝이 무대 맨 아래 스티커에 닿아, 바닥 조명 한가운데가 아니라
     앞자락에 선 것처럼 보였다. */
  function stageVar(st, name) {
    if (!st || !st.style) return NaN;
    var v = parseFloat(st.style.getPropertyValue(name));
    return isFinite(v) ? v : NaN;
  }
  function feetDrop(cam, st) {
    if (cam === 'full') {
      var fy = stageVar(st, '--feet-y');
      if (isFinite(fy) && fy > 40 && fy < 100) return -(1 - fy / 100);
    }
    if (cam === 'drone') return .02;
    if (cam === 'close2') return .45;
    if (cam === 'close') return .32;
    return -.008;
  }
  /* 키도 무대별로 조금 줄일 수 있게 (발끝을 올리면 머리가 무대 위 끝에 닿는 무대가 있다) */
  function bodyK(cam, st) {
    if (cam !== 'full') return 1;
    var k = stageVar(st, '--body-k');
    return (isFinite(k) && k > .5 && k < 1.5) ? k : 1;
  }

  function mediaInfo(el) {
    var s = el.currentSrc || el.getAttribute('src') || '';
    /* v9.24 — 표정 컷(-smile·-wink·-face) 그림도 같은 캐릭터로 인식해 크기·자리 계산을 유지한다
       (전에는 -smile 이 들어오는 순간 표가 null 이 되어 확대가 풀려 그림만 작아졌다) */
    var m = /(?:singers|motion|buddies)\/([a-z0-9]+)(?:-(?:loop|smile|wink|face))?(?:@2x)?\.(?:webp|webm|mp4)/.exec(s);
    if (!m) return null;
    return { id: m[1], k: el.tagName === 'VIDEO' ? 'v' : 'i' };
  }

  function camScale(el) {
    var node = el, i;
    for (i = 0; i < 6 && node; i++) {
      if (node.classList && node.classList.contains('pf-cam')) {
        try {
          var mm = /matrix\(([-\d.]+),/.exec(getComputedStyle(node).transform || '');
          if (mm) { var s = parseFloat(mm[1]); if (s > 0.1) return s; }
        } catch (e) { /* noop */ }
        return 1;
      }
      node = node.parentElement;
    }
    return 1;
  }

  function curScale(el) {
    var v = parseFloat(getComputedStyle(el).scale);
    return isFinite(v) && v > 0 ? v : 1;
  }
  function curTranslate(el) {
    var t = getComputedStyle(el).translate || 'none';
    if (t === 'none') return [0, 0];
    var p = t.split(/\s+/);
    var x = parseFloat(p[0]) || 0;
    var y = parseFloat(p[1]) || 0;
    return [x, y];
  }

  /* 실루엣 상자 — 요소 상자 + 표의 여백으로 계산 */
  function silBox(r, f) {
    var s = f[0], T = f[1], B = f[2], cl = f[3], cr = f[4];
    return {
      h: r.height * s,
      top: r.y + r.height * T,
      bottom: r.y + r.height * (1 - B),
      w: r.width * (1 - cl - cr),
      cx: r.x + r.width * (cl + (1 - cl - cr) / 2)
    };
  }

  var SHADE = (typeof WeakMap === 'function') ? new WeakMap() : { get: function () { return null; }, set: function () {} };
  function place(el, D, bottomY, cx, stage, opt) {
    if (!el || (el.tagName !== 'IMG' && el.tagName !== 'VIDEO')) return;
    var info = mediaInfo(el);
    if (!info) return;
    var f = (rowOf(info.id) || FALLBACK)[info.k] || FALLBACK[info.k];
    var camS = camScale(el) || 1;

    el.style.setProperty('transform-origin', '50% 100%', 'important');
    var r = el.getBoundingClientRect();
    if (r.height < 6) return;

    /* ① 몸 높이 맞추기 (6번째 값이 있으면 «머리끝~발끝»을 기준으로) */
    var body = r.height * f[0] * (f[5] || 1);
    if (body < 3) return;
    var k0 = curScale(el);
    var k = k0 * (D / body);
    if (!isFinite(k) || k <= 0 || k > 14) return;
    k = Math.round(k * 1000) / 1000;
    if (Math.abs(k - k0) > 0.0015) {
      el.style.setProperty('scale', String(k), 'important');
      r = el.getBoundingClientRect();
    }

    /* v9.33 — 데일리 좁은 무대: 모든 캐릭터 공통으로 실루엣 상자가 무대 프레임 안에 통째로
       들어가게 한 번 더 맞춘다. 가로로 넓은 캐릭터(하프물범 등)는 폭에, 키가 크거나 팔을
       든 캐릭터는 높이에 맞춰 비율을 조금 줄인다 (위·양옆 여백 확보). */
    if (opt && opt.fitBox) {
      var bx0 = silBox(r, f);
      var maxW = stage.width - 8;
      var maxH = bottomY - (stage.y + 8);
      var f2 = 1;
      if (bx0.w > maxW && bx0.w > 0) f2 = Math.min(f2, maxW / bx0.w);
      if (bx0.h > maxH && bx0.h > 0) f2 = Math.min(f2, maxH / bx0.h);
      if (f2 < 0.999) {
        var kf = Math.round(k * f2 * 1000) / 1000;
        if (kf > 0 && Math.abs(kf - k) > 0.0015) {
          k = kf;
          el.style.setProperty('scale', String(k), 'important');
          r = el.getBoundingClientRect();
        }
      }
    }

    /* ② 가로 — 슬롯 한가운데, 단 무대 밖으로 나가지 않게 */
    var box = silBox(r, f);
    var half = box.w / 2;
    var left = stage.x + 3, right = stage.x + stage.width - 3;
    if (cx - half < left) cx = left + half;
    if (cx + half > right) cx = right - half;
    if (cx - half > right) cx = (left + right) / 2;

    /* ③ 세로 — 발끝을 바닥선에, 가로 — 실루엣 중심을 슬롯 중심에 */
    var dx = (cx - box.cx) / camS;
    var dy = (bottomY - box.bottom) / camS;
    if (Math.abs(dx) >= .3 || Math.abs(dy) >= .3) {
      var t = curTranslate(el);
      var nx = t[0] + dx, ny = t[1] + dy;
      if (Math.abs(nx) > 4000 || Math.abs(ny) > 4000) { nx = dx; ny = dy; }
      el.style.setProperty('translate', (Math.round(nx * 10) / 10) + 'px ' + (Math.round(ny * 10) / 10) + 'px', 'important');
    }
    /* v9.10 — 정현호 님: 「캐릭터가 바닥 그림자 위로 떠 보인다」
       발밑 그림자(::after)는 감싸는 칸에 붙어 있어서, 그림을 옮긴 만큼
       그림자만 칸 바닥에 남아 «공중부양»처럼 보였다.
       → 실루엣 중심(x)·발끝(y)을 그대로 재서 무대 위에 그림자 요소를 놓는다. */
    try {
      /* 그림자는 캐릭터 레이어(.pf-cast)에 따로 둔다 — 인물(z-index 5) 바로 아래(4)라
         사진·바닥보다 위에서 그려지고, 인물 뒤에 깔린다. */
      var stageEl = (el.closest && (el.closest('.pf-cast') || el.closest('.pf-stage'))) || el.parentElement;
      var cs = window.getComputedStyle ? getComputedStyle(el) : null;
      var visi = !cs || (cs.display !== 'none' && +cs.opacity > 0.15 && cs.visibility !== 'hidden');
      if (!visi) { var old0 = SHADE.get(el); if (old0 && old0.parentNode) old0.parentNode.removeChild(old0); SHADE.set(el, null); return; }
      if (stageEl) {
        /* translate 를 적용한 «뒤»의 상자로 다시 잰다 (예전 상자로 재면 그림자가 위로 뜬다) */
        var box2 = silBox(el.getBoundingClientRect(), f);
        var pr = stageEl.getBoundingClientRect();
        var sh = SHADE.get(el);
        if (!sh || !sh.isConnected || sh.parentElement !== stageEl) {
          sh = document.createElement('i');
          sh.className = 'pf-shade';
          sh.setAttribute('aria-hidden', 'true');
          stageEl.appendChild(sh);
          SHADE.set(el, sh);
        }
        sh.style.width = Math.max(22, Math.round(box2.w * 0.98)) + 'px';
        sh.style.height = Math.max(6, Math.round(box2.w * 0.17)) + 'px';
        sh.style.left = (Math.round((box2.cx - pr.left) * 10) / 10) + 'px';
        sh.style.top = (Math.round((box2.bottom - pr.top) * 10) / 10) + 'px';
        /* 한 번 더 보정 — 담는 칸이 어디에 앉아 있든 실제 화면에서 실루엣 중심·발끝에 오게 */
        var shr = sh.getBoundingClientRect();
        var ex = box2.cx - (shr.left + shr.width / 2);
        var ey = box2.bottom - shr.bottom;
        if (Math.abs(ex) > 1.5 || Math.abs(ey) > 1.5) {
          var l0 = parseFloat(sh.style.left) || 0, t0 = parseFloat(sh.style.top) || 0;
          sh.style.left = (Math.round((l0 + ex) * 10) / 10) + 'px';
          sh.style.top = (Math.round((t0 + ey) * 10) / 10) + 'px';
        }
      }
    } catch (e) { /* noop */ }
  }

  var HOSTS = ['hmLead', 'pfAv', 'dlV9Char'];

  function applyHost(host) {
    if (!host || !host.isConnected) return;
    /* v9.33 — 데일리 좁은 화면 무대(.v9n-main)는 «무대 상자 자신»을 기준으로 잡는다.
       (예전엔 부모 .v9n-mid 를 재서, 옆 탭 열까지 포함한 더 큰 상자 높이에 캐릭터를 맞춰
        머리·발·꼬리가 무대 프레임 밖(버튼·옆 탭 쪽)으로 밀려났다) */
    var narrowDaily = host.classList.contains('v9n-main');
    /* v9.34 — 넓은 데일리 무대(#dlV9Stage > #dlV9Char)도 좁은 무대와 같은 비율 기준을 쓴다 */
    var wideDaily = !narrowDaily && (host.id === 'dlV9Char' || (host.parentElement && host.parentElement.id === 'dlV9Stage'));
    var st = narrowDaily ? host : (host.closest('.pf-stage') || host.parentElement);
    if (!st) return;
    /* v9.10 — 이 무대의 발밑 그림자는 매번 다시 그린다 (칸이 바뀌면 옛 그림자가 남지 않게) */
    Array.prototype.forEach.call(st.querySelectorAll('.pf-shade'), function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
    /* v9.19 — 정현호 님 ⑧: 홈 무대는 캐릭터 그림자를 전부 없앤다 (맞지 않는 조명 그림자) */
    try {
      if (st.id === 'hmStage' || (st.closest && st.closest('.home'))) return;
    } catch (e) { /* noop */ }
    var S = st.getBoundingClientRect();
    if (S.height < 60) return;
    var cam = st.getAttribute('data-cam') || 'full';
    var duet = host.classList.contains('duet-on');
    var band = !!(st.classList && st.classList.contains('pf-band'));
    var D, bottomY;
    if (band) {
      D = ratio(cam, duet) * S.height * bodyK(cam, st);
      bottomY = S.y + S.height * (1 + feetDrop(cam, st));
    } else {
      /* 데일리 레슨 무대 — 앱의 − ＋ 확대(--dlz)를 그대로 곱한다 */
      /* v9.34 — 데일리 레슨 무대(좁은 .v9n-main · 넓은 #dlV9Stage) 캐릭터 기준 높이를 0.86 → 0.70(듀엣 0.68)으로 낮춘다.
         무대 트러스·조명과 캐릭터 크기를 비교했을 때 캐릭터가 무대를 거의 꽉 채우던 것을 줄여,
         상단 조명 아래와 바닥·양옆에 여백이 자연스럽게 살아나게 한다 (가로로 넓은 하프물범도 과하게 차지 않는다) */
      D = (duet ? .68 : .70) * S.height * dailyZoom();
      bottomY = S.y + S.height - 2;   /* 발끝이 무대 아래 테두리에 닿지 않게 2px */
    }

    if (duet) {
      $$('.duet-slot', host).forEach(function (slot) {
        var sl = slot.getBoundingClientRect();
        if (sl.width < 8) return;
        var cx = sl.x + sl.width / 2;
        $$('img, video', slot).forEach(function (el) { place(el, D, bottomY, cx, S); });
      });
    } else {
      var cx = S.x + S.width / 2;
      Array.prototype.slice.call(host.children).forEach(function (el) {
        if (el.tagName === 'IMG' || el.tagName === 'VIDEO') place(el, D, bottomY, cx, S, { fitBox: narrowDaily || wideDaily });
      });
    }
  }

  function apply() {
    if (document.hidden) return;
    var hosts = HOSTS.map(function (id) { return document.getElementById(id); })
      .concat($$('#dlv9Narrow .v9n-main'));
    hosts.forEach(function (h) { if (h) applyHost(h); });
    /* 듀엣 엔딩·캐릭터 고르기 미리보기는 모양이 달라 손대지 않는다 */
  }

  /* 카메라가 바뀌는 동안에는 계산을 잠시 멈춘다 (전환 중에 다시 맞추면 확대가 상쇄된다) */
  var camAt = new WeakMap();
  function watchCamera() {
    $$('.pf-stage').forEach(function (st) {
      if (st.__yh898cam !== undefined) return;
      st.__yh898cam = st.getAttribute('data-cam');
      if (window.MutationObserver) {
        new MutationObserver(function () {
          if (st.getAttribute('data-cam') === st.__yh898cam) return;
          st.__yh898cam = st.getAttribute('data-cam');
          camAt.set(st, Date.now());
        }).observe(st, { attributes: true, attributeFilter: ['data-cam'] });
      }
    });
  }
  function transitioning() {
    var now = Date.now(), busy = false;
    $$('.pf-stage').forEach(function (st) { if (now - (camAt.get(st) || 0) < 640) busy = true; });
    return busy;
  }

  /* 첫 진입: 카메라 전환·재배치가 한 번에 끝나게 (가운데 겹침 → 스르륵 밀림 방지) */
  var firstUntil = 0;
  function noFirstAnim() {
    var sts = $$('.pf-stage');
    firstUntil = Date.now() + 900;
    sts.forEach(function (st) { st.classList.add('pf-noanim'); });
    setTimeout(function () {
      sts.forEach(function (st) { st.classList.remove('pf-noanim'); });
    }, 900);
  }
  function firstBusy() { return Date.now() < firstUntil - 640; }

  /* 리듬 연습 상단 — 배지가 제목에서 떨어져 나와 홈 버튼 위에 뜨던 문제 (민정 님 159·161)
     제목(.rt-ttl b) 안의 배지는 그대로 두고, 헤더에 홀로 붙은 .sf-em 만 치운다.
     (버튼 안의 .yh-em 은 「플레이어」 같은 글자라 절대 건드리지 않는다) */
  function cleanBadges() {
    $$('#rhythmRoot .rt-top > .sf-em').forEach(function (b) { b.remove(); });
  }

  var rt = 0;
  function later() {
    if (rt) return;
    rt = requestAnimationFrame(function () {
      rt = 0;
      try { cleanBadges(); if (!transitioning()) apply(); } catch (e) { /* noop */ }
    });
  }

  function boot() {
    noFirstAnim();
    watchCamera();
    cleanBadges();
    apply();
    setTimeout(apply, 90);
    setTimeout(function () { cleanBadges(); apply(); }, 420);
    setInterval(function () {
      if (transitioning() || firstBusy()) return;
      apply();
    }, 420);
    setInterval(cleanBadges, 900);
    window.addEventListener('resize', later);
    window.addEventListener('orientationchange', function () { setTimeout(later, 350); });
    window.addEventListener('yh:char', function () { setTimeout(later, 120); });
    document.addEventListener('click', function () { setTimeout(later, 140); }, true);
    if (window.MutationObserver) {
      try { new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* noop */ }
    }
  }

  window.YH898 = {
    apply: apply, m: M, ratio: ratio, alias: ALIAS,
    /* v9.11 — 듀엣 엔딩(v892)도 «같은 표»를 쓴다 (홈·데일리와 키가 어긋나지 않게) */
    row: rowOf,
    media: mediaInfo,
    fallback: FALLBACK
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
