/* ==========================================================================
   연호 스튜디오 v8.74 · 📋 연호 게시판
     ① 🔒 Q&A 비밀글           — 질문 · 비밀글(4자리) · 선생님 답변
     ② 🤝 학생끼리 피드백       — 카테고리 · 응원(좋아요) · 댓글 · 녹음 첨부
     ③ 🎬 쇼츠                 — 캐릭터 모션 + 오디오(직접 녹음 / 캐릭터 보이스)

   · 저장은 지금 이 기기(localStorage) + 기본 예시 글.
   · 모든 읽기/쓰기는 YHBoardStore 를 지나간다. 정현호 님 Firebase 설정이
     들어오면  YHBoardStore.remote = { pull, push, remove }  만 꽂으면
     목록을 서버에서 당겨오고 쓰기마다 서버로 올라간다(코드 안 주석 참고).
   ========================================================================== */
(function () {
  'use strict';
  if (window.__YH_BOARD_V874) return;
  window.__YH_BOARD_V874 = 1;

  /* ---------------- 기본값 ---------------- */
  var KEY = 'yh-board-v1';        /* 글 저장소 */
  var MINE = 'yh-board-mine';     /* 이 기기에서 쓴 글 id (비밀글 자동 열람) */
  var SEEN = 'yh-board-seen';     /* 이번 실행에서 비밀번호로 연 글 id */
  var DEV = 'yh-board-dev';       /* 이 기기 이름표 (응원 중복 방지) */
  var TEACHER = '4321';           /* 선생님 코드 — 스튜디오 공용 코드와 같다 */
  var MAXREC = 30;                /* 녹음 최대 길이(초) */
  var MAXDATA = 1400000;          /* 오디오 dataURL 상한 (약 1MB) */

  var CHARS = [
    ['eden', '이든', '리듬 보컬'], ['noah', '노아', '감성 팝'],
    ['roa', '로아', 'K-POP'], ['leo', '카이', '댄스'],
    ['sera', '세라', '파워 디바'], ['fred', '프레드', '록'],
    ['julian', '줄리안', '로큰롤'], ['soul', '소울', '맑은 보컬'],
    ['seoyeon', '연희', '한복 퓨전'], ['ren', '렌', '일렉트로'],
    ['nagi', '나나세', '프릴 아이돌'], ['marcus', '마커스', 'R&B'],
    ['ace', '에이스', '힙합'], ['quokka', '쿼카', '행복 전도사'],
    ['miko', '미코', '2D 아이돌'], ['mask', '호랭이', '마스크 보컬'],
    ['guitar', '그랜트', '포크'], ['nova', '노바', '화성 디바'],
    ['crt', '씨알티', '브라운관'], ['gumiho', '구미호', '록커'],
    ['dokkaebi', '홍총망총', '2인조'], ['quokkaf', '쿼카 리아', '커플 듀엣'],
    ['snowquokka', '눈쿼카', '겨울 노래'], ['ebi', '루미', '치어리더'],
    ['roa2', '아리', '메인 댄서'],
    ['seal', '하프물범', '바다 친구']
  ];
  var CATS = [
    { id: 'rec', em: '🎤', nm: '연습 기록' },
    { id: 'help', em: '😭', nm: '고민 상담' },
    { id: 'cheer', em: '🙌', nm: '응원' },
    { id: 'tip', em: '💡', nm: '팁' }
  ];
  /* 10초 보컬 클립이 있는 캐릭터 · 그룹 (audio/vocal) */
  var VOCAL10 = { nagi: 1, quokkaf: 1, snowquokka: 1, dokkaebi: 1, girlgroup: 1, boygroup: 1 };

  var TABS = {
    qa: { em: '🔒', nm: 'Q&A', full: 'Q&A · 비밀글',
      hint: '질문을 남기면 선생님이 답해 드려요. <b>🔒 비밀글로</b> 쓰면 나만 볼 수 있어요.' },
    fb: { em: '🤝', nm: '학생 피드백', full: '학생끼리 피드백',
      hint: '연습 기록과 고민을 올리고, 서로에게 <b>응원 한마디</b> 남겨 주세요.' },
    sh: { em: '🎬', nm: '쇼츠', full: '쇼츠 게시판',
      hint: '캐릭터를 고르고 <b>목소리만</b> 올리면 캐릭터가 같이 움직여요. 동영상 없이 가볍게!' }
  };

  /* ---------------- 작은 도구들 ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDur(s) {
    s = Math.max(0, Math.round(s || 0));
    return Math.floor(s / 60) + ':' + pad2(s % 60);
  }
  function fmtFull(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function fmtDate(ts) {
    var d = new Date(ts), n = new Date();
    if (d.toDateString() === n.toDateString()) return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    if (d.getFullYear() === n.getFullYear()) return (d.getMonth() + 1) + '.' + d.getDate();
    return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }
  function uid(pre) { return (pre || 'p') + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function noop() { }
  function toast(m) {
    try { if (window.YHNav && window.YHNav.toast) { window.YHNav.toast(m, 2400); return; } } catch (e) { /* noop */ }
    try {
      var t = $('#yhToast');
      if (!t) { t = document.createElement('div'); t.id = 'yhToast'; t.className = 'yh-toast'; document.body.appendChild(t); }
      t.textContent = m; t.classList.add('on');
      clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2400);
    } catch (e) { /* noop */ }
  }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function ssGet(k, def) { try { var v = sessionStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* noop */ } }

  var devId = (function () {
    var d = lsGet(DEV, null);
    if (!d) { d = uid('d'); lsSet(DEV, d); }
    return d;
  })();

  function charOf(id) {
    for (var i = 0; i < CHARS.length; i++) if (CHARS[i][0] === id) return { id: CHARS[i][0], nm: CHARS[i][1], tag: CHARS[i][2] };
    return { id: 'eden', nm: '이든', tag: '' };
  }
  /* v8.75 — 바뀐 그림·목소리만 새 주소로 (아리 누끼 6장 · 그랜트/프레드 끝소리 복구) */
  var IMG_V = { mask: '871', roa2: '902', snowquokka: '902', quokkaf: '902' };
  var VOICE_Q = { soul: '872', guitar: '875', fred: '875', nagi: '882' };   /* v8.82 — 나나세 새 보이스 */
  var DEMO_DUR = { guitar: 3.4, fred: 2.1 };
  function charImg(id) {
    var c = charOf(id);
    return 'img/singers/' + c.id + '-smile.webp' + (IMG_V[c.id] ? '?v=' + IMG_V[c.id] : '?v=870');
  }
  function charImgFallback(id) { return 'img/singers/' + charOf(id).id + '.webp'; }
  function demoVoice(id) {
    if (VOCAL10[id]) return { kind: 'demo', src: 'audio/vocal/' + id + '.mp3', dur: 10, nm: '캐릭터 보이스 · 10초' };
    var d = DEMO_DUR[id] || 1.5;
    return { kind: 'demo', src: 'audio/voice/' + id + '.mp3?v=' + (VOICE_Q[id] || '870'), dur: d,
      nm: '인트로 보이스 · 약 ' + d + '초' };
  }

  /* ==========================================================================
     데이터 — YHBoardStore (localStorage ↔ Firebase 어댑터 자리)
     ========================================================================== */
  var DB = null;

  function seed() {
    var now = Date.now(), M = 60000, H = 3600000, D = 86400000;
    return {
      v: 1,
      posts: [
        /* ---- Q&A ---- */
        { id: 'seed-qa-1', board: 'qa', ts: now - 2 * H, author: '나나세', secret: true, pin: '1234',
          title: '고음에서 목이 자꾸 조여요',
          body: '후렴에서 높은 음으로 올라가면 목이 조이고 쉰 소리가 나요.\n집에서 혼자 해 볼 수 있는 방법이 있을까요?',
          likes: [], comments: [
            { id: 'seed-c1', ts: now - 1 * H, author: '연호 선생님', by: 1,
              body: '숨을 먼저 보내고 소리를 얹는 순서로 바꿔 보세요. 다음 수업 때 상악동 쪽으로 살짝 돌려서 다시 잡아 드릴게요 🙂' }
          ] },
        { id: 'seed-qa-2', board: 'qa', ts: now - 26 * H, author: '새로 온 학생', secret: false,
          title: '레슨 첫날, 준비하면 좋은 게 있을까요?',
          body: '다음 주부터 다니기 시작해요. 집에서 미리 해 두면 좋은 연습이 있으면 알려 주세요!',
          likes: [], comments: [
            { id: 'seed-c2', ts: now - 25 * H, author: '연호 선생님', by: 1,
              body: '환영해요! 첫 주에는 물을 자주 마시고, 매일 5분만 “아 – 오 – 우” 발성으로 몸을 풀어 오세요. 나머지는 수업에서 같이 맞춰요.' },
            { id: 'seed-c3', ts: now - 24 * H, author: '미코', by: 0, body: '저도 처음에 그거부터 했어요 ㅎㅎ 같이 힘내요!' }
          ] },
        { id: 'seed-qa-3', board: 'qa', ts: now - 3 * D, author: '쿼카', secret: false,
          title: '녹음 파일은 어떤 형식으로 올리면 되나요?',
          body: '핸드폰으로 녹음한 m4a 파일도 괜찮은지 궁금해요.',
          likes: [], comments: [] },

        /* ---- 학생끼리 피드백 ---- */
        { id: 'seed-fb-1', board: 'fb', cat: 'rec', ts: now - 5 * H, author: '나나세',
          title: '오늘 “밤편지” 한 소절 녹음했어요',
          body: '끝 음이 자꾸 흔들리는데, 들어 보시고 한마디씩 부탁드려요 🙏',
          likes: ['seed-a', 'seed-b', 'seed-c'], comments: [
            { id: 'seed-c4', ts: now - 4 * H, author: '쿼카', by: 0, body: '목소리 너무 좋아요! 마지막만 조금 더 길게 숨 붙이면 완벽할 것 같아요 👏' },
            { id: 'seed-c5', ts: now - 3 * H, author: '이든', by: 0, body: '저도 이 곡 연습 중이에요. 같이 해요!' }
          ] },
        { id: 'seed-fb-2', board: 'fb', cat: 'help', ts: now - 30 * H, author: '미코',
          title: '3주째인데 소리가 안 늘어요',
          body: '연습은 매일 하는데 녹음해 보면 처음이랑 똑같은 것 같아서 속상해요.\n다들 이런 시기 어떻게 넘기셨어요?',
          likes: ['seed-b', 'seed-d'], comments: [
            { id: 'seed-c6', ts: now - 28 * H, author: '그랜트', by: 0, body: '3주는 아직 아무것도 아니에요. 저는 3개월째에 갑자기 뚫렸어요. 녹음 날짜를 남겨 두면 늘어난 게 보여요 💪' }
          ] },
        { id: 'seed-fb-3', board: 'fb', cat: 'tip', ts: now - 2 * D, author: '그랜트',
          title: '저만의 목 풀기 루틴 공유해요',
          body: '1) 따뜻한 물 한 모금\n2) 상악동 “어” 4초 × 4회 (비강 공명 dB 유지)\n3) 전두동 “아” 3초 × 3회 · 나비굴 “오” 3초 × 3회\n이 세 동굴만 열어도 수업 때 훨씬 편해요.',
          likes: ['seed-a', 'seed-b', 'seed-c', 'seed-d', 'seed-e'], comments: [] },

        /* ---- 쇼츠 ---- */
        { id: 'seed-sh-1', board: 'sh', ts: now - 8 * H, author: '나나세', char: 'nagi',
          title: '나나세 — 밤편지 한 소절',
          body: '아직 삐끗하는데 한 번만 봐 주세요 🙏',
          audio: { kind: 'demo', src: 'audio/vocal/nagi.mp3', dur: 10 },
          likes: ['seed-a', 'seed-b', 'seed-c'], comments: [
            { id: 'seed-c7', ts: now - 7 * H, author: '쿼카', by: 0, body: '나나세 움직이는 거랑 목소리랑 너무 잘 어울려요 😍' }
          ] },
        { id: 'seed-sh-2', board: 'sh', ts: now - 27 * H, author: '쿼카 리아', char: 'quokkaf',
          title: '쿼카 리아 — 아침 워밍업',
          body: '오늘 수업 전에 목 풀면서 한 번 불러 봤어요.',
          audio: { kind: 'demo', src: 'audio/vocal/quokkaf.mp3', dur: 10 },
          likes: ['seed-a'], comments: [] },
        { id: 'seed-sh-3', board: 'sh', ts: now - 2 * D, author: '눈쿼카', char: 'snowquokka',
          title: '눈쿼카 — 겨울 노래 한 소절',
          body: '겨울 특집으로 한 소절 💙',
          audio: { kind: 'demo', src: 'audio/vocal/snowquokka.mp3', dur: 10 },
          likes: ['seed-b', 'seed-c'], comments: [] }
      ]
    };
  }

  function load() {
    if (DB) return DB;
    var d = lsGet(KEY, null);
    if (!d || !d.posts || !d.posts.length) { DB = seed(); save(true); }
    else DB = d;
    if (!DB.posts) DB.posts = [];
    return DB;
  }
  function save(silent) {
    if (!lsSet(KEY, DB) && !silent) toast('📦 저장 공간이 부족해요 — 오래된 글을 지워 주세요');
  }

  var Store = {
    mode: 'local',
    /* Firebase 어댑터 자리 — 아래 세 함수를 가진 객체를 꽂으면 서버 동기화로 전환된다.
         YHBoardStore.remote = {
           pull:   function () { return Promise.resolve([ ...posts ]) },
           push:   function (post) { return Promise.resolve() },
           remove: function (id) { return Promise.resolve() }
         }                                                        */
    remote: null,
    all: function (b) {
      var d = load();
      return d.posts.filter(function (p) { return !b || p.board === b; })
        .sort(function (a, b2) { return b2.ts - a.ts; });
    },
    get: function (id) {
      var d = load();
      for (var i = 0; i < d.posts.length; i++) if (d.posts[i].id === id) return d.posts[i];
      return null;
    },
    add: function (p) {
      var d = load();
      d.posts.unshift(p);
      save();
      remotePush(p);
      return p;
    },
    touch: function (id, fn) {
      var p = Store.get(id);
      if (!p) return null;
      fn(p);
      save();
      remotePush(p);
      return p;
    },
    remove: function (id) {
      var d = load();
      d.posts = d.posts.filter(function (p) { return p.id !== id; });
      save();
      var r = Store.remote;
      if (r && r.remove) { try { r.remove(id).catch(noop); } catch (e) { /* noop */ } }
    }
  };
  function remotePush(p) {
    var r = Store.remote;
    if (!r || !r.push) return;
    try { r.push(p).catch(noop); } catch (e) { /* noop */ }
  }
  function remotePull() {
    var r = Store.remote;
    if (!r || !r.pull) return;
    try {
      r.pull().then(function (list) {
        if (!list || !list.length) return;
        var d = load(), map = {};
        d.posts.forEach(function (p) { map[p.id] = p; });
        list.forEach(function (p) { if (p && p.id) map[p.id] = p; });
        d.posts = Object.keys(map).map(function (k) { return map[k]; });
        save(true); render();
      }).catch(noop);
    } catch (e) { /* noop */ }
  }
  window.YHBoardStore = Store;

  /* 이름 기억 — 한 번 적으면 다음 글·댓글에 그대로 */
  var NMKEY = 'yh-board-nm';
  function memName() { try { return localStorage.getItem(NMKEY) || ''; } catch (e) { return ''; } }
  function saveMemName(n) { try { if (n && n !== '학생') localStorage.setItem(NMKEY, n); } catch (e) { /* noop */ } }

  /* 이 기기에서 쓴 글 · 이번에 비밀번호로 연 글 */
  function mineIds() { return lsGet(MINE, []); }
  function isMine(id) { return mineIds().indexOf(id) >= 0; }
  function markMine(id) {
    var m = mineIds();
    if (m.indexOf(id) < 0) { m.push(id); lsSet(MINE, m.slice(-200)); }
  }
  function seenIds() { return ssGet(SEEN, []); }
  function markSeen(id) { var s = seenIds(); if (s.indexOf(id) < 0) { s.push(id); ssSet(SEEN, s); } }
  function canOpen(p) {
    if (!p.secret) return true;
    return isMine(p.id) || seenIds().indexOf(p.id) >= 0;
  }
  function likedByMe(p) { return (p.likes || []).indexOf(devId) >= 0; }
  function toggleLike(p) {
    var likes = p.likes || (p.likes = []);
    var i = likes.indexOf(devId);
    if (i >= 0) likes.splice(i, 1); else likes.push(devId);
    save(); remotePush(p);
    return i < 0;
  }

  /* ==========================================================================
     화면 — 게시판 루트
     ========================================================================== */
  var UI = { tab: 'qa', sheet: null, postId: null, teacher: false, w: null };

  function root() { return $('#boardRoot'); }

  function open(tab) {
    var r = root(); if (!r) return;
    var hero = $('#hmHero'), main = $('#homeMain'), st = $('#studioView');
    if (hero) hero.hidden = true;
    if (main) main.hidden = true;
    if (st) st.hidden = true;
    var hs = $('#homeScreen');
    if (hs) { hs.hidden = false; hs.classList.add('board-open'); try { hs.scrollTop = 0; } catch (e) { /* noop */ } }
    r.hidden = false;
    if (tab && TABS[tab]) setTab(tab); else render();
    remotePull();
    try { if (window.YH_SFX && YH_SFX.play) YH_SFX.play('open'); } catch (e) { /* noop */ }
  }

  function close() {
    var r = root(); if (!r) return;
    closeSheet(true);
    closePlay(true);
    r.hidden = true;
    var hero = $('#hmHero'), main = $('#homeMain');
    if (hero) hero.hidden = false;
    if (main) main.hidden = false;
    var hs = $('#homeScreen');
    if (hs) { hs.classList.remove('board-open'); try { hs.scrollTop = 0; } catch (e) { /* noop */ } }
  }

  /* YHNav 가 부르는 뒤로가기 두 단 */
  function backToList() { closePlay(true); closeSheet(true); var r = root(); if (r && r.hidden) open(); else render(); }
  function backToPost() { closePlay(false); var r = root(); if (r && r.hidden) open(); }

  function setTab(b) {
    if (!TABS[b]) b = 'qa';
    if (UI.sheet) closeSheet(true);      /* 시트가 떠 있으면 탭 이동과 함께 접는다 */
    UI.tab = b;
    $$('.bd-tab').forEach(function (t) {
      var on = t.getAttribute('data-b') === b;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    render();
  }

  function render() {
    var list = $('#bdList'); if (!list) return;
    var b = UI.tab, posts = Store.all(b), t = TABS[b];
    var head = '<p class="bd-hint">' + t.hint + '</p>';
    var body = '';
    if (!posts.length) {
      body = '<div class="bd-empty"><span class="em">' + t.em + '</span><b>아직 글이 없어요</b>' +
        '<span>' + (b === 'qa' ? '첫 질문을 남겨 보세요. 선생님이 답변을 달아 드려요.'
          : b === 'fb' ? '오늘 연습한 것 한 줄만 올려도 좋아요.'
            : '캐릭터를 고르고 목소리를 올려 보세요.') + '</span></div>';
    } else {
      for (var i = 0; i < posts.length; i++) body += itemHtml(posts[i]);
    }
    list.innerHTML = head + body;
  }

  function itemHtml(p) {
    var open = canOpen(p);
    var cm = (p.comments || []).length;
    if (p.board === 'qa') {
      var ans = (p.comments || []).some(function (c) { return c.by; });
      return '<button class="bd-item qa" type="button" data-id="' + esc(p.id) + '">' +
        '<div class="bi-row">' +
        (p.secret ? '<span class="bi-lock" aria-label="비밀글">' + (open ? '🔓' : '🔒') + '</span>' : '') +
        '<b class="bi-t">' + esc(open ? p.title : '비밀글입니다') + '</b>' +
        (ans ? '<span class="bi-ans">답변 완료</span>' : '') +
        '</div>' +
        '<div class="bi-meta"><span>' + esc(open ? p.author : '비밀') + '</span><i>·</i><span>' + fmtDate(p.ts) + '</span>' +
        '<i>·</i><span>💬 ' + cm + '</span>' +
        (p.secret ? '<span class="lock">' + (open ? '비밀글' : '잠김') + '</span>' : '') +
        '</div></button>';
    }
    if (p.board === 'fb') {
      var cat = null;
      for (var i = 0; i < CATS.length; i++) if (CATS[i].id === p.cat) cat = CATS[i];
      if (!cat) cat = { em: '💬', nm: '이야기' };
      return '<button class="bd-item fb" type="button" data-id="' + esc(p.id) + '">' +
        '<span class="bi-tag">' + cat.em + ' ' + esc(cat.nm) + '</span>' +
        '<div class="bi-row"><b class="bi-t">' + esc(p.title) + '</b></div>' +
        (p.body ? '<p class="bi-x">' + esc(p.body) + '</p>' : '') +
        '<div class="bi-foot">' +
        (p.audio ? '<span class="bi-wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' : '') +
        '<span>👏 응원 <b>' + (p.likes || []).length + '</b></span>' +
        '<span>💬 ' + cm + '</span>' +
        '<span class="by">' + esc(p.author) + ' · ' + fmtDate(p.ts) + '</span>' +
        '</div></button>';
    }
    /* 쇼츠 */
    var c = charOf(p.char || 'eden');
    var dur = (p.audio && p.audio.dur) ? fmtDur(p.audio.dur) : '0:10';
    return '<button class="bd-item sh" type="button" data-id="' + esc(p.id) + '">' +
      '<span class="bi-thumb"><img src="' + esc(charImg(c.id)) + '" alt="" loading="lazy" ' +
      'onerror="this.onerror=null;this.src=\'' + esc(charImgFallback(c.id)) + '\'">' +
      '<span class="pl" aria-hidden="true"><i>▶</i></span><span class="du">' + dur + '</span></span>' +
      '<span class="bi-tx"><b class="bi-t">' + esc(p.title) + '</b>' +
      (p.body ? '<p class="bi-x">' + esc(p.body) + '</p>' : '') +
      '<span class="bi-foot"><span>' + esc(c.nm) + '</span><span>👏 <b>' + (p.likes || []).length + '</b></span>' +
      '<span>💬 ' + cm + '</span><span class="by">' + (p.author === c.nm ? '' : esc(p.author) + ' · ') + fmtDate(p.ts) + '</span></span></span>' +
      '</button>';
  }

  /* ==========================================================================
     시트 (글쓰기 · 글 보기)
     ========================================================================== */
  function ensureSheets() {
    if (!$('#bdSheet')) {
      var s = document.createElement('div');
      s.className = 'bd-sheet'; s.id = 'bdSheet'; s.hidden = true;
      s.innerHTML = '<div class="bd-sh" role="dialog" aria-modal="true">' +
        '<div class="bd-sh-hd"><b id="bdShT">글</b><button class="bd-x" id="bdShX" type="button" aria-label="닫기">✕</button></div>' +
        '<div class="bd-sh-body" id="bdShBody"></div>' +
        '<div class="bd-sh-ft" id="bdShFt"></div></div>';
      (root() || document.body).appendChild(s);
      s.addEventListener('click', function (e) { if (e.target === s) closeSheet(); });
      $('#bdShX', s).addEventListener('click', function () { closeSheet(); });
    }
    if (!$('#bdPlay')) {
      var v = document.createElement('div');
      v.className = 'bd-play'; v.id = 'bdPlay'; v.hidden = true;
      v.innerHTML = '<div class="pl-stage" id="bdPlStage"></div>' +
        '<div class="pl-top"><button class="pl-x" id="bdPlX" type="button" aria-label="닫기">✕</button>' +
        '<span class="pl-nm" id="bdPlNm"></span><span class="pl-badge">🎬 쇼츠</span>' +
        '<button class="pl-tg" id="bdPlTg" type="button" aria-label="일시정지">⏸</button></div>' +
        '<div class="pl-cap" id="bdPlCap"></div>' +
        '<div class="pl-bar"><i id="bdPlBar"></i></div>';
      (root() || document.body).appendChild(v);
      $('#bdPlX', v).addEventListener('click', function () { closePlay(); });
      $('#bdPlTg', v).addEventListener('click', function () { togglePlay(); });
      v.addEventListener('click', function (e) { if (e.target === v || e.target.id === 'bdPlStage') togglePlay(); });
    }
  }

  function openSheet(title, bodyHtml, footHtml) {
    ensureSheets();
    var s = $('#bdSheet');
    $('#bdShT').textContent = title;
    $('#bdShBody').innerHTML = bodyHtml || '';
    $('#bdShFt').innerHTML = footHtml || '';
    $('#bdShBody').scrollTop = 0;
    s.hidden = false;
    UI.sheet = true;
    return s;
  }
  function closeSheet(force) {
    var s = $('#bdSheet');
    if (!s || s.hidden) return;
    if (REC.on) recStop();
    if (AUD.audio) { try { AUD.audio.pause(); } catch (e) { /* noop */ } }
    s.hidden = true; UI.sheet = false; UI.postId = null; UI.teacher = false; UI.edit = null;
    if (force !== true) render();
  }

  /* ---------------- 글 보기 ---------------- */
  function openPost(id) {
    var p = Store.get(id); if (!p) return;
    UI.postId = id;
    if (p.secret && !canOpen(p)) { showUnlock(p); return; }
    showPost(p);
  }

  function showUnlock(p) {
    var html = '<div class="bd-dt-lock"><span class="em">🔒</span><b>비밀글입니다</b>' +
      '<p>글을 쓸 때 정한 <b>4자리 비밀번호</b>를 넣어 주세요.<br>선생님은 스튜디오 코드로도 열 수 있어요.</p>' +
      '<input class="bd-in pin" id="bdPin" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" aria-label="비밀번호 4자리">' +
      '<button class="bd-btn prm" id="bdPinGo" type="button">열기</button>' +
      '<div class="bd-err" id="bdPinErr" hidden>비밀번호가 맞지 않아요</div></div>';
    var s = openSheet('🔒 비밀번호 확인', html, '<div class="ft-row"><button class="bd-btn" id="bdPinCancel" type="button">닫기</button></div>');
    var inp = $('#bdPin', s);
    setTimeout(function () { try { inp.focus(); } catch (e) { /* noop */ } }, 120);
    function go() {
      var v = (inp.value || '').replace(/\D/g, '');
      if (!v) return;
      if (v === p.pin || v === TEACHER) {
        markSeen(p.id);
        UI.teacher = (v === TEACHER);
        showPost(p);
      } else {
        $('#bdPinErr', s).hidden = false;
        inp.value = '';
        try { inp.focus(); } catch (e) { /* noop */ }
      }
    }
    $('#bdPinGo', s).addEventListener('click', go);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    $('#bdPinCancel', s).addEventListener('click', function () { closeSheet(); });
  }

  function showPost(p) {
    UI.postId = p.id;
    var cm = p.comments || [];
    var isTeacher = UI.teacher;
    var canAns = (p.board === 'qa' || p.board === 'fb');
    var h = '';
    var tag = '';
    if (p.board === 'qa') tag = '<span class="bd-tag">' + (p.secret ? '🔒 비밀글' : '💬 Q&A') + '</span>';
    else if (p.board === 'fb') {
      var cat = { em: '💬', nm: '이야기' };
      for (var i = 0; i < CATS.length; i++) if (CATS[i].id === p.cat) cat = CATS[i];
      tag = '<span class="bd-tag">' + cat.em + ' ' + esc(cat.nm) + '</span>';
    } else tag = '<span class="bd-tag">🎬 쇼츠 · ' + esc(charOf(p.char).nm) + '</span>';

    h += '<div class="bd-dt-hd">' + tag + '</div>';
    h += '<h2 class="bd-dt-t">' + esc(p.title) + '</h2>';
    h += '<div class="bd-dt-meta"><span class="by">' + esc(p.author) + '</span><i>·</i><span>' +
      fmtFull(p.ts) +
      '</span><i>·</i><span>💬 ' + cm.length + '</span></div>';
    if (p.body) h += '<div class="bd-dt-body">' + esc(p.body) + '</div>';
    if (p.audio) {
      h += '<div class="bd-dt-aud"><button class="ap" id="bdDtPlay" type="button" aria-label="재생">▶</button>' +
        '<span class="at">' + (p.audio.kind === 'mic' ? '🎤 직접 녹음' : '🎵 ' + esc(p.charName || charOf(p.char).nm) + ' 보이스') +
        '<em>' + (p.audio.kind === 'mic' ? '올린 녹음' : '캐릭터 보이스') + ' · ' + fmtDur(p.audio.dur) + '</em></span>' +
        '<span class="bar"><i id="bdDtBar"></i></span></div>';
    }

    h += '<div class="bd-sec">💬 댓글 <b>' + cm.length + '</b></div>';
    if (!cm.length) h += '<p class="bd-note-in">아직 댓글이 없어요. 첫 한마디를 남겨 보세요.</p>';
    h += '<div class="bd-cm">';
    for (var j = 0; j < cm.length; j++) {
      var c = cm[j];
      h += '<div class="bd-cm-row' + (c.by ? ' teacher' : '') + '">' +
        '<div class="cm-h"><span class="av" aria-hidden="true">' + (c.by ? '📣' : esc((c.author || '?').slice(0, 1))) + '</span>' +
        '<span>' + esc(c.by ? '연호 선생님' : c.author) + '</span><time>' + fmtDate(c.ts) + '</time></div>' +
        '<p>' + esc(c.body) + '</p></div>';
    }
    h += '</div>';

    var foot = '<div class="ft-row"><input class="bd-in bd-nm" id="bdCmName" type="text" maxlength="12" ' +
      'placeholder="이름" aria-label="내 이름" value="' + esc(memName()) + '">' +
      '<button class="bd-chip" id="bdCmTeach" type="button" aria-pressed="' + (isTeacher ? 'true' : 'false') + '" style="flex:none' +
      '">🔓 선생님으로 답변</button></div>' +
      '<div class="ft-row"><div class="bd-inline">' +
      '<input class="bd-in" id="bdCmBody" type="text" maxlength="300" placeholder="따뜻한 한마디를 남겨 주세요" aria-label="댓글">' +
      '<button class="bd-btn prm" id="bdCmGo" type="button" style="flex:none;min-width:58px">등록</button></div></div>';
    var isQa = p.board === 'qa';
    var s = openSheet(isQa ? '질문 보기' : (p.board === 'sh' ? '쇼츠 보기' : '이야기 보기'), h, foot);

    var tg = $('#bdCmTeach', s);
    if (tg) {
      if (isTeacher) tg.classList.add('on');
      tg.addEventListener('click', function () {
        UI.teacher = !UI.teacher;
        tg.classList.toggle('on', UI.teacher);
        tg.setAttribute('aria-pressed', UI.teacher ? 'true' : 'false');
        var nm = $('#bdCmName', s);
        if (nm) { nm.disabled = UI.teacher; if (UI.teacher) nm.value = '연호 선생님'; else nm.value = memName(); }
      });
      if (isTeacher) { var nm0 = $('#bdCmName', s); if (nm0) { nm0.value = '연호 선생님'; nm0.disabled = true; } }
    }

    var goCm = function () {
      var inp = $('#bdCmBody', s);
      var body = (inp.value || '').trim();
      if (!body) { try { inp.focus(); } catch (e) { /* noop */ } return; }
      var nmEl = $('#bdCmName', s);
      var nm = UI.teacher ? '연호 선생님' : ((nmEl && nmEl.value || '').trim() || memName() || '학생');
      if (!UI.teacher) saveMemName(nm);
      var who = nm;
      Store.touch(p.id, function (q) {
        q.comments = q.comments || [];
        q.comments.push({ id: uid('c'), ts: Date.now(), author: who, by: UI.teacher ? 1 : 0, body: body });
      });
      inp.value = '';
      showPost(Store.get(p.id));
      toast(UI.teacher ? '📣 선생님 답변을 남겼어요' : '💬 한마디를 남겼어요');
    };
    var goBtn = $('#bdCmGo', s);
    if (goBtn) goBtn.addEventListener('click', goCm);
    var cmInp = $('#bdCmBody', s);
    if (cmInp) cmInp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); goCm(); } });

    if (isMine(p.id)) {
      var drow = document.createElement('div');
      drow.className = 'ft-row'; drow.style.marginTop = '8px';
      var ed = document.createElement('button');
      ed.type = 'button'; ed.className = 'bd-btn edit'; ed.id = 'bdEdit'; ed.textContent = '✏️ 수정';
      ed.addEventListener('click', function () { openEdit(Store.get(p.id)); });
      var del = document.createElement('button');
      del.type = 'button'; del.className = 'bd-btn del'; del.id = 'bdDel'; del.textContent = '🗑 내 글 삭제';
      drow.appendChild(ed); drow.appendChild(del);
      $('#bdShBody', s).appendChild(drow);
      del.addEventListener('click', function () {
        if (!window.confirm('이 글을 지울까요? 되돌릴 수 없어요.')) return;
        Store.remove(p.id);
        var m = mineIds().filter(function (x) { return x !== p.id; });
        lsSet(MINE, m);
        closeSheet(true); render(); toast('🗑 글을 지웠어요');
      });
    }

    var pl = $('#bdDtPlay', s);
    if (pl && p.audio) pl.addEventListener('click', function () {
      if (AUD.audio && !AUD.audio.paused) { AUD.stop(); return; }
      AUD.play(p.audio, function (on) {
        pl.textContent = on ? '⏸' : '▶';
        var bar = $('#bdDtBar', s);
        if (bar) bar.style.width = (on ? '100%' : '0');
      });
    });
  }

  /* ---------------- 글쓰기 ---------------- */
  function openWrite() {
    var b = UI.tab;
    UI.edit = null;
    UI.w = { board: b, cat: 'rec', char: 'nagi', secret: false, audio: null };
    if (b === 'qa') writeQa();
    else if (b === 'fb') writeFb();
    else writeSh();
  }

  /* 내 글 고치기 — 같은 시트를 값만 채워 다시 연다 */
  function openEdit(p) {
    if (!p) return;
    UI.edit = p;
    UI.w = { board: p.board, cat: p.cat || 'rec', char: p.char || 'nagi',
      secret: !!p.secret, audio: p.audio || null };
    if (p.board === 'qa') writeQa(p);
    else if (p.board === 'fb') writeFb(p);
    else writeSh(p);
  }

  function nameField(v) {
    return '<div class="bd-f"><label for="bdAuthor">이름</label>' +
      '<input class="bd-in" id="bdAuthor" type="text" maxlength="12" value="' + esc(v || memName()) +
      '" placeholder="예: 나나세 (비우면 ‘학생’)"></div>';
  }
  function titleField(ph, v) {
    return '<div class="bd-f"><label for="bdTitle">제목</label>' +
      '<input class="bd-in" id="bdTitle" type="text" maxlength="60" value="' + esc(v || '') +
      '" placeholder="' + esc(ph) + '"></div>';
  }

  var EDIT_NOTE = '<p class="bd-note-in">✏️ 고친 내용은 이 기기의 글에 그대로 반영돼요.</p>';

  function writeQa(E) {
    var html = nameField(E ? E.author : '') + titleField('궁금한 것을 한 줄로 적어 주세요', E ? E.title : '') +
      '<div class="bd-f"><label for="bdBody">내용</label>' +
      '<textarea class="bd-ta" id="bdBody" maxlength="1200" placeholder="어떤 상황인지 적어 주시면 더 정확히 답할 수 있어요.">' +
      esc(E ? E.body : '') + '</textarea></div>' +
      '<button class="bd-sw" id="bdSecret" type="button" aria-pressed="' + (E && E.secret ? 'true' : 'false') + '">' +
      '<span class="sw-t">🔒 비밀글<em>나와 선생님만 볼 수 있어요</em></span><span class="sw-b" aria-hidden="true"></span></button>' +
      '<div class="bd-f" id="bdPinWrap"' + (E && E.secret ? '' : ' hidden') + '><label for="bdPinNew">비밀번호 (숫자 4자리)</label>' +
      '<input class="bd-in pin" id="bdPinNew" type="tel" inputmode="numeric" maxlength="4" autocomplete="off" ' +
      'placeholder="••••" value="' + esc(E && E.pin ? E.pin : '') + '"></div>' +
      (E ? EDIT_NOTE : '') +
      '<div class="bd-err" id="bdErr" hidden></div>';
    var s = openSheet(E ? '🔒 질문 수정' : '🔒 Q&A 질문 쓰기', html,
      '<div class="ft-row"><button class="bd-btn" id="bdCancel" type="button">취소</button>' +
      '<button class="bd-btn prm" id="bdSave" type="button">' + (E ? '수정 저장' : '질문 올리기') + '</button></div>');

    $('#bdSecret', s).addEventListener('click', function () {
      UI.w.secret = !UI.w.secret;
      this.setAttribute('aria-pressed', UI.w.secret ? 'true' : 'false');
      $('#bdPinWrap', s).hidden = !UI.w.secret;
      if (UI.w.secret) setTimeout(function () { try { $('#bdPinNew', s).focus(); } catch (e) { /* noop */ } }, 60);
    });
    $('#bdCancel', s).addEventListener('click', function () { closeSheet(); });
    $('#bdSave', s).addEventListener('click', function () { saveQa(s); });
  }

  function saveQa(s) {
    var err = $('#bdErr', s);
    var title = ($('#bdTitle', s).value || '').trim();
    var body = ($('#bdBody', s).value || '').trim();
    var author = ($('#bdAuthor', s).value || '').trim() || '학생';
    saveMemName(author);
    var pin = ($('#bdPinNew', s) ? $('#bdPinNew', s).value || '' : '').replace(/\D/g, '');
    function bad(m) { err.textContent = m; err.hidden = false; }
    if (!title) return bad('제목을 적어 주세요');
    if (!body) return bad('내용을 적어 주세요');
    if (UI.w.secret && pin.length !== 4) return bad('비밀번호 숫자 4자리를 정해 주세요');
    var E = UI.edit;
    if (E) {
      var id = E.id;
      Store.touch(id, function (q) {
        q.author = author; q.title = title; q.body = body;
        q.secret = !!UI.w.secret; q.pin = UI.w.secret ? pin : '';
      });
      closeSheet(true); setTab('qa'); markSeen(id);
      toast('✏️ 질문을 고쳤어요'); showPost(Store.get(id));
      return;
    }
    var p = {
      id: uid('p'), board: 'qa', ts: Date.now(), author: author, title: title, body: body,
      secret: !!UI.w.secret, pin: UI.w.secret ? pin : '', likes: [], comments: []
    };
    Store.add(p); markMine(p.id);
    closeSheet(true); setTab('qa');
    toast(UI.w.secret ? '🔒 비밀글로 올렸어요' : '💬 질문을 올렸어요');
    showPost(Store.get(p.id));
  }

  function writeFb(E) {
    var sel = (E && E.cat) || UI.w.cat || 'rec';
    var chips = '<div class="bd-chips" id="bdCats">' + CATS.map(function (c) {
      return '<button class="bd-chip' + (c.id === sel ? ' on' : '') + '" type="button" data-c="' + c.id + '">' +
        c.em + ' ' + esc(c.nm) + '</button>';
    }).join('') + '</div>';
    var aud = '';
    if (E && E.audio) {
      aud = audBlockHtml(E.audio, E.audio.kind === 'mic' ? '🎤 올린 녹음' : '🎵 캐릭터 보이스');
    } else aud = recBlockHtml();
    var html = '<div class="bd-f"><label>어떤 이야기인가요?</label>' + chips + '</div>' +
      nameField(E ? E.author : '') + titleField('예: 오늘 “밤편지” 한 소절 녹음했어요', E ? E.title : '') +
      '<div class="bd-f"><label for="bdBody">내용</label>' +
      '<textarea class="bd-ta" id="bdBody" maxlength="1200" placeholder="연습 기록·고민·팁 무엇이든 좋아요.">' +
      esc(E ? E.body : '') + '</textarea></div>' +
      '<div class="bd-f"><label>🎙 녹음 (선택)</label><div id="bdSrcBox">' + aud + '</div></div>' +
      (E ? EDIT_NOTE : '') +
      '<div class="bd-err" id="bdErr" hidden></div>';
    var s = openSheet(E ? '🤝 피드백 글 수정' : '🤝 피드백 글쓰기', html,
      '<div class="ft-row"><button class="bd-btn" id="bdCancel" type="button">취소</button>' +
      '<button class="bd-btn prm" id="bdSave" type="button">' + (E ? '수정 저장' : '올리기') + '</button></div>');
    wireCats(s);
    if (E && E.audio) wireAud(s); else wireRec(s);
    $('#bdCancel', s).addEventListener('click', function () { closeSheet(); });
    $('#bdSave', s).addEventListener('click', function () {
      var err = $('#bdErr', s);
      var title = ($('#bdTitle', s).value || '').trim();
      var body = ($('#bdBody', s).value || '').trim();
      var author = ($('#bdAuthor', s).value || '').trim() || '학생'; saveMemName(author);
      if (!title) { err.textContent = '제목을 적어 주세요'; err.hidden = false; return; }
      var ed = UI.edit;
      if (ed) {
        var id = ed.id;
        Store.touch(id, function (q) {
          q.cat = UI.w.cat; q.author = author; q.title = title; q.body = body;
          q.audio = UI.w.audio || null;
        });
        closeSheet(true); setTab('fb'); toast('✏️ 글을 고쳤어요');
        return;
      }
      var p = {
        id: uid('p'), board: 'fb', cat: UI.w.cat, ts: Date.now(), author: author, title: title, body: body,
        likes: [], comments: [], audio: UI.w.audio || null
      };
      Store.add(p); markMine(p.id);
      closeSheet(true); setTab('fb'); toast('🤝 글을 올렸어요');
    });
  }

  function writeSh(E) {
    var grid = '<div class="bd-chr" id="bdChr">' + CHARS.map(function (c) {
      return '<button class="c' + (c[0] === UI.w.char ? ' on' : '') + '" type="button" data-c="' + c[0] + '">' +
        '<img src="' + esc(charImg(c[0])) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(charImgFallback(c[0])) + '\'">' +
        '<span>' + esc(c[1]) + '</span></button>';
    }).join('') + '</div>';
    var cur = UI.w.audio;
    var mode = cur ? cur.kind : 'mic';
    var box = '';
    var note = '최대 30초 · 동영상 없이 목소리만 올라가요.';
    if (cur) {
      box = audBlockHtml(cur, cur.kind === 'mic' ? '🎤 내 녹음' : charOf(UI.w.char).nm + ' · ' + demoVoice(UI.w.char).nm);
      note = '지금 올린 목소리예요. 다른 목소리로 바꾸려면 위에서 다시 골라 주세요.';
    } else box = recBlockHtml();
    var html = '<div class="bd-f"><label>캐릭터</label>' + grid + '</div>' +
      '<div class="bd-f"><label>🎧 목소리</label>' +
      '<div class="bd-chips" id="bdSrc">' +
      '<button class="bd-chip' + (mode === 'mic' ? ' on' : '') + '" type="button" data-s="mic">🎤 직접 녹음</button>' +
      '<button class="bd-chip' + (mode === 'demo' ? ' on' : '') + '" type="button" data-s="demo">🎵 캐릭터 보이스</button></div>' +
      '<div id="bdSrcBox">' + box + '</div>' +
      '<p class="bd-note-in" id="bdSrcNote">' + note + '</p></div>' +
      nameField(E ? E.author : '') + titleField('예: 나나세 — 밤편지 한 소절', E ? E.title : '') +
      '<div class="bd-f"><label for="bdBody">한 줄 소개</label>' +
      '<input class="bd-in" id="bdBody" type="text" maxlength="120" value="' + esc(E ? E.body : '') +
      '" placeholder="듣는 사람에게 한마디"></div>' +
      (E ? EDIT_NOTE : '') +
      '<div class="bd-err" id="bdErr" hidden></div>';
    var s = openSheet(E ? '🎬 쇼츠 수정' : '🎬 쇼츠 올리기', html,
      '<div class="ft-row"><button class="bd-btn" id="bdCancel" type="button">취소</button>' +
      '<button class="bd-btn prm" id="bdSave" type="button">' + (E ? '수정 저장' : '쇼츠 올리기') + '</button></div>');

    $('#bdChr', s).addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.c') : null; if (!b) return;
      UI.w.char = b.getAttribute('data-c');
      $$('#bdChr .c', s).forEach(function (x) { x.classList.toggle('on', x === b); });
      if (!UI.w.audio || UI.w.audio.kind === 'demo') setSrc('demo');
    });
    function setSrc(m) {
      $$('#bdSrc .bd-chip', s).forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-s') === m); });
      if (m === 'mic') {
        $('#bdSrcBox', s).innerHTML = recBlockHtml();
        wireRec(s);
        $('#bdSrcNote', s).textContent = '최대 30초 · 동영상 없이 목소리만 올라가요.';
        UI.w.audio = null;
      } else {
        var d = demoVoice(UI.w.char);
        UI.w.audio = { kind: 'demo', src: d.src, dur: d.dur };
        $('#bdSrcBox', s).innerHTML = audBlockHtml(UI.w.audio, charOf(UI.w.char).nm + ' · ' + d.nm);
        wireAud(s);
        $('#bdSrcNote', s).textContent = '고른 캐릭터의 목소리가 그대로 올라가요.';
      }
    }
    $('#bdSrc', s).addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.bd-chip') : null; if (!b) return;
      setSrc(b.getAttribute('data-s'));
    });
    if (cur) wireAud(s); else wireRec(s);
    $('#bdCancel', s).addEventListener('click', function () { closeSheet(); });
    $('#bdSave', s).addEventListener('click', function () {
      var err = $('#bdErr', s);
      var title = ($('#bdTitle', s).value || '').trim();
      var body = ($('#bdBody', s).value || '').trim();
      var author = ($('#bdAuthor', s).value || '').trim() || '학생'; saveMemName(author);
      if (!title) { err.textContent = '제목을 적어 주세요'; err.hidden = false; return; }
      if (!UI.w.audio) { err.textContent = '먼저 목소리를 녹음하거나 캐릭터 보이스를 골라 주세요'; err.hidden = false; return; }
      var ed = UI.edit;
      if (ed) {
        var id = ed.id;
        Store.touch(id, function (q) {
          q.char = UI.w.char; q.charName = charOf(UI.w.char).nm;
          q.author = author; q.title = title; q.body = body; q.audio = UI.w.audio;
        });
        closeSheet(true); setTab('sh'); toast('✏️ 쇼츠를 고쳤어요');
        return;
      }
      var p = {
        id: uid('p'), board: 'sh', ts: Date.now(), author: author, title: title, body: body,
        char: UI.w.char, charName: charOf(UI.w.char).nm, audio: UI.w.audio, likes: [], comments: []
      };
      Store.add(p); markMine(p.id);
      closeSheet(true); setTab('sh'); toast('🎬 쇼츠를 올렸어요');
    });
  }

  function wireCats(s) {
    var box = $('#bdCats', s); if (!box) return;
    box.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.bd-chip') : null; if (!b) return;
      UI.w.cat = b.getAttribute('data-c');
      $$('.bd-chip', box).forEach(function (x) { x.classList.toggle('on', x === b); });
    });
  }

  /* ---------------- 오디오 조각 ---------------- */
  function recBlockHtml() {
    return '<div class="bd-rec" id="bdRec">' +
      '<button class="rb" id="bdRecBtn" type="button" aria-label="녹음 시작">🎤</button>' +
      '<span class="rtx"><b id="bdRecT">눌러서 녹음</b><span id="bdRecS">최대 30초 · 마이크 필요</span></span>' +
      '<span class="lv" id="bdRecLv" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
      '<span class="rl" id="bdRecR">0:00</span></div>';
  }
  function audBlockHtml(a, label) {
    return '<div class="bd-aud" id="bdAud"><button class="ap" id="bdAudPlay" type="button" aria-label="미리 듣기">▶</button>' +
      '<span class="at">' + esc(label || '올린 목소리') + '<em>' + fmtDur(a.dur) + ' · 미리 듣기</em></span>' +
      '<button class="ax" id="bdAudX" type="button" aria-label="지우기">✕</button></div>';
  }
  function wireAud(s) {
    var pl = $('#bdAudPlay', s);
    if (pl) pl.addEventListener('click', function () {
      if (AUD.audio && !AUD.audio.paused) { AUD.stop(); pl.textContent = '▶'; return; }
      AUD.play(UI.w.audio, function (on) { pl.textContent = on ? '⏸' : '▶'; });
    });
    var x = $('#bdAudX', s);
    if (x) x.addEventListener('click', function () {
      UI.w.audio = null;
      $('#bdSrcBox', s).innerHTML = recBlockHtml();
      wireRec(s);
    });
  }

  /* ---------------- 녹음기 ---------------- */
  var REC = { on: false, mr: null, stream: null, chunks: [], t0: 0, timer: null, raf: null, ac: null, an: null };
  function wireRec(s) {
    var btn = $('#bdRecBtn', s); if (!btn) return;
    btn.addEventListener('click', function () { recToggle(s); });
  }
  function recToggle(s) {
    if (REC.on) { recStop(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('이 브라우저에서는 녹음을 쓸 수 없어요'); return;
    }
    if (!window.MediaRecorder) { toast('이 브라우저에서는 녹음을 쓸 수 없어요'); return; }
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
      .then(function (st) {
        REC.stream = st; REC.chunks = []; REC.on = true; REC.t0 = Date.now();
        var mt = 'audio/webm;codecs=opus';
        var opt = (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(mt)) ? { mimeType: mt } : undefined;
        try { REC.mr = new MediaRecorder(st, opt); } catch (e) { REC.mr = new MediaRecorder(st); }
        REC.mr.ondataavailable = function (e) { if (e.data && e.data.size) REC.chunks.push(e.data); };
        REC.mr.onstop = function () { recFinish(); };
        REC.mr.start();
        paintRec(true);
        /* 레벨 미터 */
        try {
          var AC = window.AudioContext || window.webkitAudioContext;
          REC.ac = new AC();
          var src = REC.ac.createMediaStreamSource(st);
          REC.an = REC.ac.createAnalyser(); REC.an.fftSize = 256;
          src.connect(REC.an);
          var buf = new Uint8Array(REC.an.frequencyBinCount);
          var bars = $$('#bdRecLv i');
          var loop = function () {
            if (!REC.on) return;
            REC.an.getByteFrequencyData(buf);
            var sum = 0; for (var i = 0; i < buf.length; i++) sum += buf[i];
            var lv = Math.min(1, (sum / buf.length) / 90);
            bars.forEach(function (b, i) { b.style.height = (4 + lv * 18 * (0.5 + (i % 3) * 0.25)) + 'px'; });
            REC.raf = requestAnimationFrame(loop);
          };
          loop();
        } catch (e) { /* noop */ }
        REC.timer = setInterval(function () {
          var sec = (Date.now() - REC.t0) / 1000;
          var r = $('#bdRecR'); if (r) r.textContent = fmtDur(sec);
          if (sec >= MAXREC) recStop();
        }, 200);
      })
      .catch(function () { toast('🎤 마이크를 쓸 수 없어요 — 권한을 허용해 주세요'); });
  }
  function paintRec(on) {
    var btn = $('#bdRecBtn'), t = $('#bdRecT'), sub = $('#bdRecS');
    if (!btn) return;
    btn.classList.toggle('on', !!on);
    btn.textContent = on ? '■' : '🎤';
    btn.setAttribute('aria-label', on ? '녹음 멈추기' : '녹음 시작');
    if (t) t.textContent = on ? '녹음 중…' : (UI.w && UI.w.audio ? '다시 녹음' : '눌러서 녹음');
    if (sub) sub.textContent = on ? '멈추면 바로 올릴 수 있어요' : '최대 30초 · 마이크 필요';
  }
  function recStop() {
    if (!REC.on) return;
    REC.on = false;
    clearInterval(REC.timer); REC.timer = null;
    if (REC.raf) { cancelAnimationFrame(REC.raf); REC.raf = null; }
    try { if (REC.mr && REC.mr.state !== 'inactive') REC.mr.stop(); } catch (e) { /* noop */ }
    try { if (REC.ac) REC.ac.close(); } catch (e) { /* noop */ }
    REC.ac = null; REC.an = null;
    $$('#bdRecLv i').forEach(function (b) { b.style.height = '4px'; });
    paintRec(false);
  }
  function recFinish() {
    var sec = Math.max(0.4, (Date.now() - REC.t0) / 1000);
    try { REC.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) { /* noop */ }
    REC.stream = null;
    var blob = new Blob(REC.chunks || [], { type: (REC.chunks[0] && REC.chunks[0].type) || 'audio/webm' });
    REC.chunks = [];
    if (!blob.size) { toast('녹음이 비어 있어요 — 다시 해 주세요'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var url = String(fr.result || '');
      if (url.length > MAXDATA) { toast('녹음이 너무 길어요 — 20초 안으로 해 주세요'); return; }
      var a = { kind: 'mic', src: url, dur: Math.round(sec * 10) / 10 };
      UI.w.audio = a;
      var box = $('#bdSrcBox');
      if (box && UI.w.board === 'sh') {
        box.innerHTML = audBlockHtml(a, '🎤 내 녹음');
        wireAud($('#bdSheet'));
      } else {
        var note = $('#bdRecS'); if (note) note.textContent = '녹음 완료 · ' + fmtDur(a.dur) + ' (다시 눌러 새로 녹음)';
        var t = $('#bdRecT'); if (t) t.textContent = '녹음 완료!';
        var rb = $('#bdRecBtn'); if (rb) { rb.classList.add('on'); rb.textContent = '↻'; }
        var rec = $('#bdRec');
        if (rec && !$('#bdRecAud')) {
          var d = document.createElement('div');
          d.id = 'bdRecAud';
          d.innerHTML = audBlockHtml(a, '🎤 내 녹음');
          rec.parentNode.insertBefore(d, rec.nextSibling);
          wireAud($('#bdSheet'));
        }
      }
      toast('🎤 녹음했어요 · ' + fmtDur(a.dur));
    };
    fr.readAsDataURL(blob);
  }

  /* ---------------- 미리 듣기 · 쇼츠 재생기 ---------------- */
  var AUD = {
    audio: null,
    play: function (a, cb) {
      AUD.stop();
      try {
        var au = new Audio(a.src);
        au.preload = 'auto';
        AUD.audio = au;
        au.addEventListener('ended', function () { if (cb) cb(false); AUD.audio = null; });
        au.addEventListener('error', function () { toast('소리를 재생할 수 없어요'); if (cb) cb(false); });
        var p = au.play();
        if (p && p.catch) p.catch(function () { toast('소리를 재생할 수 없어요'); if (cb) cb(false); });
        if (cb) cb(true);
      } catch (e) { if (cb) cb(false); }
    },
    stop: function () {
      if (AUD.audio) { try { AUD.audio.pause(); AUD.audio.currentTime = 0; } catch (e) { /* noop */ } AUD.audio = null; }
    }
  };
  var AU_D = 0;

  var PLAY = { post: null, video: null, raf: 0, playing: false };

  function playShorts(p) {
    ensureSheets();
    if (UI.sheet) closeSheet(true);
    var v = $('#bdPlay');
    var c = charOf(p.char || 'eden');
    $('#bdPlNm').textContent = c.nm + ' · ' + p.title;
    var stage = $('#bdPlStage');
    stage.innerHTML = '<img id="bdPlImg" src="' + esc(charImg(c.id)) + '" alt="' + esc(c.nm) + ' ' +
      'onerror="this.onerror=null;this.src=\'' + esc(charImgFallback(c.id)) + '\'">';
    var vid = document.createElement('video');
    vid.muted = true; vid.loop = true; vid.autoplay = true; vid.playsInline = true;
    vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); vid.preload = 'auto';
    vid.style.opacity = '0'; vid.style.position = 'absolute'; vid.style.inset = '0'; vid.style.margin = 'auto';
    var mv = 'img/motion/' + c.id + '-loop.webm';
    vid.innerHTML = '<source src="' + mv + '" type="video/webm">' +
      '<source src="img/motion/' + c.id + '-loop.mp4" type="video/mp4">';
    stage.appendChild(vid);
    vid.addEventListener('playing', function () {
      vid.style.opacity = '1';
      /* 알파 WebM 이라 뒤의 정지 그림이 비쳐 보인다 — 영상이 뜨면 그림은 숨긴다 */
      var po = $('#bdPlImg'); if (po) po.style.opacity = '0';
    });
    try { vid.load(); var pp = vid.play(); if (pp && pp.catch) pp.catch(noop); } catch (e) { /* noop */ }
    PLAY.video = vid;

    $('#bdPlCap').innerHTML =
      '<h3>' + esc(p.title) + '</h3>' +
      (p.body ? '<p>' + esc(p.body) + '</p>' : '') +
      '<div class="pl-meta"><span>' + esc(p.author) + '</span><i>·</i><span>' + fmtDate(p.ts) + '</span>' +
      '<button class="pl-like' + (likedByMe(p) ? ' on' : '') + '" id="bdPlLike" type="button">' +
      (likedByMe(p) ? '❤️' : '🤍') + ' <b>' + (p.likes || []).length + '</b></button></div>' +
      '<div class="pl-meta" style="margin-top:6px"><button class="pl-like" id="bdPlCm" type="button">💬 댓글 ' +
      (p.comments || []).length + '</button></div>';
    $('#bdPlLike').addEventListener('click', function () {
      var on = toggleLike(p);
      this.classList.toggle('on', on);
      this.innerHTML = (on ? '❤️' : '🤍') + ' <b>' + (p.likes || []).length + '</b>';
      toast(on ? '❤️ 응원했어요' : '응원을 취소했어요');
    });
    $('#bdPlCm').addEventListener('click', function () {
      closePlay(true);
      setTimeout(function () { openPost(p.id); }, 60);
    });

    v.hidden = false;
    PLAY.post = p; PLAY.playing = true;
    paintTg();
    $('#bdPlBar').style.width = '0%';
    try {
      var au = new Audio(p.audio.src);
      au.preload = 'auto';
      AU_D = p.audio.dur || 10;
      PLAY.audio = au;
      au.addEventListener('loadedmetadata', function () {
        if (au.duration && isFinite(au.duration) && au.duration > 0) AU_D = au.duration;
      });
      au.addEventListener('ended', function () { PLAY.playing = false; paintTg(); $('#bdPlBar').style.width = '100%'; });
      var pr = au.play(); if (pr && pr.catch) pr.catch(function () { toast('소리를 재생할 수 없어요'); });
      tickPlay();
    } catch (e) { /* noop */ }
  }
  function tickPlay() {
    cancelAnimationFrame(PLAY.raf);
    var step = function () {
      if (!PLAY.post || $('#bdPlay').hidden) return;
      var au = PLAY.audio;
      if (au) {
        var d = AU_D || au.duration || 10;
        var pct = Math.min(100, (au.currentTime / (isFinite(d) && d > 0 ? d : 10)) * 100);
        $('#bdPlBar').style.width = pct.toFixed(1) + '%';
      }
      PLAY.raf = requestAnimationFrame(step);
    };
    PLAY.raf = requestAnimationFrame(step);
  }
  function paintTg() {
    var t = $('#bdPlTg');
    if (!t) return;
    t.classList.toggle('is-paused', !PLAY.playing);
    t.setAttribute('aria-label', PLAY.playing ? '일시정지' : '재생');
  }
  function togglePlay() {
    var au = PLAY.audio;
    if (!au) return;
    if (au.paused) {
      var p = au.play(); if (p && p.catch) p.catch(noop);
      PLAY.playing = true; paintTg();
      try { PLAY.video && PLAY.video.play(); } catch (e) { /* noop */ }
    } else {
      au.pause(); PLAY.playing = false; paintTg();
      try { PLAY.video && PLAY.video.pause(); } catch (e) { /* noop */ }
    }
  }
  function closePlay(silent) {
    var v = $('#bdPlay'); if (!v || v.hidden) return;
    cancelAnimationFrame(PLAY.raf);
    try { if (PLAY.audio) { PLAY.audio.pause(); PLAY.audio = null; } } catch (e) { /* noop */ }
    try { if (PLAY.video) { PLAY.video.pause(); PLAY.video.removeAttribute('src'); PLAY.video.load(); PLAY.video = null; } } catch (e) { /* noop */ }
    v.hidden = true; PLAY.post = null;
    if (!silent) render();
  }

  /* ---------------- 이벤트 연결 ---------------- */
  function wire() {
    var r = root(); if (!r) return;
    var back = $('#bdBack');
    if (back) back.addEventListener('click', function () { close(); });
    var nb = $('#bdNewBtn');
    if (nb) nb.addEventListener('click', function () { openWrite(); });
    var tabs = $('.bd-tabs');
    if (tabs) tabs.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.bd-tab') : null; if (!b) return;
      setTab(b.getAttribute('data-b'));
    });
    var list = $('#bdList');
    if (list) list.addEventListener('click', function (e) {
      var it = e.target.closest ? e.target.closest('.bd-item') : null; if (!it) return;
      var id = it.getAttribute('data-id');
      var p = Store.get(id);
      if (!p) return;
      /* v8.75 — 쇼츠는 위아래로 넘기는 피드로 연다 (없으면 예전 한 편 재생기) */
      if (p.board === 'sh' && canOpen(p)) {
        if (window.YHFeed && YHFeed.open) { YHFeed.open(p.id); return; }
        playShorts(p); return;
      }
      openPost(id);
    });
    var bd = $('#hmBoardBtn');
    if (bd) bd.addEventListener('click', function () { open(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#bdPlay').hidden) { closePlay(); return; }
      if (!$('#bdSheet').hidden) { closeSheet(); return; }
    }, true);
  }

  function boot() {
    load();
    ensureSheets();
    wire();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.YHBoard = {
    open: open, close: close, backToList: backToList, backToPost: backToPost,
    setTab: setTab, openPost: openPost, play: playShorts, store: Store, edit: openEdit,
    tab: function () { return UI.tab; }
  };
})();
