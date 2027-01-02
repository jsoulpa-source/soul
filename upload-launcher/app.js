/* 연호 업로드 런처 — app.js
   data.json 의 최신 편수 정보를 읽어 화면·버튼·복사 멘트·9:16 썸네일을 한 번에 갱신하고,
   data.json 의 blog(블로그 초안)로 첫 화면의 「📝 오늘 블로그 초안」 섹션을,
   data.json 의 stats(채널 성과)로 [📊 채널 성과] 탭을 그린다. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var els = {
    todayDate: $('todayDate'),
    epBadge: $('epBadge'),
    epTitle: $('epTitle'),
    updatedInfo: $('updatedInfo'),
    loadError: $('loadError'),
    retryBtn: $('retryBtn'),
    copyNaver: $('copyNaver'),
    copyDaangn: $('copyDaangn'),
    copyNaverText: $('copyNaverText'),
    copyDaangnText: $('copyDaangnText'),
    pvNaver: $('pvNaver'),
    pvDaangn: $('pvDaangn'),

    /* 📌 고정 댓글 (확정) — 유튜브·인스타 원터치 복사 */
    pinSection: $('pinSection'),
    pinTabYt: $('pinTabYt'),
    pinTabIg: $('pinTabIg'),
    pinPanel: $('pinPanel'),
    pinLabel: $('pinLabel'),
    pinText: $('pinText'),
    pinCopy: $('pinCopy'),
    pinCopyText: $('pinCopyText'),
    dlStory: $('dlStory'),
    dlStoryText: $('dlStoryText'),
    dlFull: $('dlFull'),
    dlFullText: $('dlFullText'),
    goKarrot: $('goKarrot'),
    karrotWeb: $('karrotWeb'),
    goNaver: $('goNaver'),
    goNaverStudio: $('goNaverStudio'),
    karrotHint: $('karrotHint'),
    toast: $('toast'),

    /* 9:16 썸네일 (data.json videos.thumbnail) */
    thumbBlock: $('thumbBlock'),
    thumbBadge: $('thumbBadge'),
    thumbLabel: $('thumbLabel'),
    thumbPreview: $('thumbPreview'),
    thumbImg: $('thumbImg'),
    dlThumb: $('dlThumb'),
    thumbDrive: $('thumbDrive'),

    /* 탭 */
    tabToday: $('tabToday'),
    tabStats: $('tabStats'),
    tabAi: $('tabAi'),
    viewToday: $('viewToday'),
    viewStats: $('viewStats'),
    viewAi: $('viewAi'),

    /* 🤖 AI 추천 탭 (v8 깔끔 개편) */
    aiDate: $('aiDate'),
    aiCounts: $('aiCounts'),
    aiError: $('aiError'),
    aiRetryBtn: $('aiRetryBtn'),
    aiTodayList: $('aiTodayList'),
    aiRange: $('aiRange'),
    aiChart: $('aiChart'),
    aiLegend: $('aiLegend'),
    aiPrioSummary: $('aiPrioSummary'),
    aiPrio: $('aiPrio'),
    aiStorySummary: $('aiStorySummary'),
    aiTimeline: $('aiTimeline'),
    aiStoryMore: $('aiStoryMore'),
    aiStoryMoreSummary: $('aiStoryMoreSummary'),
    aiTimelineMore: $('aiTimelineMore'),
    aiComp: $('aiComp'),
    aiInfo: $('aiInfo'),

    /* 첫 화면 · 오늘 블로그 초안 섹션 */
    blogSection: $('blogSection'),

    /* 채널 성과 탭 */
    statsDate: $('statsDate'),
    statsTime: $('statsTime'),
    statsSub: $('statsSub'),
    statsError: $('statsError'),
    statsErrorText: $('statsErrorText'),
    statsRetryBtn: $('statsRetryBtn'),
    summarySub: $('summarySub'),
    sumTodayRange: $('sumTodayRange'),
    sumToday: $('sumToday'),
    sumRange: $('sumRange'),
    sumWeek: $('sumWeek'),
    weekBars: $('weekBars'),
    weekHint: $('weekHint'),
    channelList: $('channelList'),
    statsNote: $('statsNote'),

    /* 블로그 (첫 화면 · 오늘 블로그 초안 섹션) */
    blogStatus: $('blogStatus'),
    blogSub: $('blogSub'),
    blogError: $('blogError'),
    blogRetryBtn: $('blogRetryBtn'),
    blogDraftCard: $('blogDraftCard'),
    blogDraftMeta: $('blogDraftMeta'),
    blogCat: $('blogCat'),
    blogTitle: $('blogTitle'),
    blogBody: $('blogBody'),
    copyBlogTitle: $('copyBlogTitle'),
    copyBlogTitleText: $('copyBlogTitleText'),
    copyBlogBody: $('copyBlogBody'),
    copyBlogBodyText: $('copyBlogBodyText'),
    copyBlogAll: $('copyBlogAll'),
    copyBlogAllText: $('copyBlogAllText'),
    blogDriveLink: $('blogDriveLink'),
    blogEmptyCard: $('blogEmptyCard'),
    blogEmptyMsg: $('blogEmptyMsg'),
    blogPlan: $('blogPlan'),
    blogGoRow: $('blogGoRow'),
    goBlogWrite: $('goBlogWrite'),
    goBlogWriteLabel: $('goBlogWriteLabel'),
    goBlogWriteWeb: $('goBlogWriteWeb'),
    goBlog: $('goBlog')
  };

  var state = { data: null, loading: false, tab: 'today', blogHashScrolled: false, tracking: null, trackingLoading: false };
  var toastTimer = null;

  var STATS_ORDER = ['youtube', 'instagram', 'tiktok', 'daangn', 'naver_clip'];
  var AUTO_KEYS = ['youtube', 'instagram', 'tiktok', 'daangn'];

  /* 블로그 초안 기본 일정 (data.json blog.schedule 이 없을 때) — days: 0=일 … 6=토 */
  var BLOG_DEFAULT_SCHEDULE = [
    { category: '보컬 QnA', days: [1, 3, 5], time: '07:05' },
    { category: '실제 후기 모음', days: [6], time: '09:07' }
  ];
  var BLOG_DEFAULT_SUB = '월·수·금 07:05 보컬 QnA · 토 09:07 실제 후기 모음';
  var WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];
  var TAB_ORDER = ['today', 'stats', 'ai'];

  /* ── 날짜 (한국 시간 고정) ─────────────────── */
  function formatToday() {
    var d = new Date();
    try {
      var parts = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
      }).formatToParts(d);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      // ko-KR: "2026년 12월 28일 (월)" 형태로 조합
      return map.year + '년 ' + map.month + ' ' + map.day + '일 (' + map.weekday + ')';
    } catch (e) {
      return '';
    }
  }

  function formatUpdated(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      var parts = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(d);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      function pad2(v) { return (v || '').replace(/[^0-9]/g, '').padStart(2, '0'); }
      return map.month.replace(/[^0-9]/g, '') + '.' + map.day.replace(/[^0-9]/g, '') +
        ' ' + pad2(map.hour) + ':' + pad2(map.minute);
    } catch (e2) {
      return '';
    }
  }

  /* "2026-12-28 14:30" 형태 (한국 시간) */
  function formatStamp(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    try {
      var parts = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(d);
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      function digits(v) { return (v || '').replace(/[^0-9]/g, ''); }
      return digits(map.year) + '-' + digits(map.month).padStart(2, '0') + '-' + digits(map.day).padStart(2, '0') +
        ' ' + digits(map.hour).padStart(2, '0') + ':' + digits(map.minute).padStart(2, '0');
    } catch (e2) {
      return '';
    }
  }

  els.todayDate.textContent = formatToday();

  /* ── 토스트 ────────────────────────────────── */
  function showToast(msg, isError) {
    els.toast.textContent = msg;
    els.toast.classList.toggle('is-error', !!isError);
    els.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 2200);
  }

  /* ── 클립보드 복사 (실패 시 execCommand 폴백) ─ */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.fontSize = '16px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function vibrate(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* 무시 */ }
  }

  function bindCopyButton(btn, textEl, key, label) {
    var timer = null;
    var original = textEl.textContent;
    btn.addEventListener('click', function () {
      if (!state.data) return;
      var cap = (state.data.captions || {})[key] || {};
      var text = cap.text || '';
      if (!text) {
        showToast(label + ' 멘트가 아직 없어요.', true);
        return;
      }
      copyText(text).then(function (ok) {
        if (!ok) {
          showToast('복사에 실패했어요. 미리보기를 길게 눌러 복사해 주세요.', true);
          return;
        }
        btn.classList.add('is-copied');
        textEl.textContent = '복사 완료!';
        showToast('📋 ' + label + ' 복사 완료!');
        vibrate(25);
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('is-copied');
          textEl.textContent = original;
        }, 1900);
      });
    });
  }

  bindCopyButton(els.copyNaver, els.copyNaverText, 'naver_clip', '네이버 클립용 멘트');
  bindCopyButton(els.copyDaangn, els.copyDaangnText, 'daangn_story', '당근 스토리용 멘트');

  /* ── 📌 고정 댓글 (확정 · 정현호 님 최종 확정 문구) ──
     유튜브·인스타에 붙여 넣는 고정 댓글 2종을 한 번에 복사한다.
     문구는 data.json 과 무관하게 여기 고정돼 있다. */
  var PIN_TEXTS = {
    youtube: [
      '🎤 무료 보이스 과학 분석 이벤트',
      '',
      '영상이 도움 되셨다면 구독 · 좋아요 · 댓글 남겨 주세요!',
      '평소 궁금했던 내 목소리, 하루에 1명씩 추첨해 연호 스튜디오가 과학적으로 분석해 드립니다.',
      '',
      '■ 참여 방법',
      '1. 유튜브 구독 · 좋아요 · 댓글 남기기',
      '2. 인스타그램(@yeonhostudio) 팔로우 후 DM으로 보내기',
      '   → https://www.instagram.com/yeonhostudio/',
      '3. 반주(MR) 없는 생목 10~15초 음성(또는 영상) + 평소 고민 한 줄 + [익명 영상 활용 동의] 메시지 전송',
      '',
      '※ 저작권·분석 오차 방지를 위해 반주 없는 생목 파일만 접수합니다.',
      '※ 이름·얼굴 없이 익명으로만 사용되며, 원치 않으시면 영상으로 제작하지 않습니다.',
      '',
      '연호 스튜디오 (서울 마포구 연남동) · 보컬 지도·연구 경력 20년 이상',
      '등록특허 제10-2519216호 · 특허 출원 제10-2026-0263892호',
      'www.yeonhostudio.com'
    ].join('\n'),
    instagram: [
      '🎤 무료 보이스 과학 분석 이벤트',
      '',
      '영상이 도움 되셨다면 저장 · 좋아요 · 댓글 남겨 주세요!',
      '평소 궁금했던 내 목소리, 하루에 1명씩 추첨해 연호 스튜디오가 과학적으로 분석해 드립니다.',
      '',
      '■ 참여 방법',
      '1. 팔로우 후 @yeonhostudio DM으로 보내기',
      '2. 반주(MR) 없는 생목 10~15초 음성(또는 영상) + 평소 고민 한 줄 + [익명 영상 활용 동의] 메시지 전송',
      '',
      '※ 저작권·분석 오차 방지를 위해 반주 없는 생목 파일만 접수합니다.',
      '※ 이름·얼굴 없이 익명으로만 사용되며, 원치 않으시면 영상으로 제작하지 않습니다.',
      '',
      '연호 스튜디오 (서울 마포구 연남동) · 보컬 지도·연구 경력 20년 이상',
      '등록특허 제10-2519216호 · 특허 출원 제10-2026-0263892호',
      'www.yeonhostudio.com'
    ].join('\n')
  };
  var PIN_META = {
    youtube: { tab: 'pinTabYt', label: '유튜브', button: '유튜브 고정 댓글 복사' },
    instagram: { tab: 'pinTabIg', label: '인스타', button: '인스타 고정 댓글 복사' }
  };
  var PIN_KEYS = ['youtube', 'instagram'];
  var pinState = { key: 'youtube' };
  var pinCopyTimer = null;

  function renderPin() {
    var key = pinState.key;
    var meta = PIN_META[key];
    PIN_KEYS.forEach(function (k) {
      var on = k === key;
      var btn = els[PIN_META[k].tab];
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
    els.pinPanel.setAttribute('aria-labelledby', meta.tab);
    els.pinLabel.textContent = meta.label + ' 고정 댓글';
    els.pinText.textContent = PIN_TEXTS[key];
    if (pinCopyTimer) return; /* 복사 완료 표시 중에는 버튼 문구를 그대로 둔다 */
    els.pinCopyText.textContent = meta.button;
  }

  function setPin(key) {
    if (!PIN_TEXTS[key]) return;
    pinState.key = key;
    if (pinCopyTimer) { clearTimeout(pinCopyTimer); pinCopyTimer = null; }
    els.pinCopy.classList.remove('is-copied');
    renderPin();
  }

  els.pinTabYt.addEventListener('click', function () { setPin('youtube'); });
  els.pinTabIg.addEventListener('click', function () { setPin('instagram'); });
  PIN_KEYS.forEach(function (k) {
    els[PIN_META[k].tab].addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = k === 'youtube' ? 'instagram' : 'youtube';
      setPin(next);
      els[PIN_META[next].tab].focus();
    });
  });

  els.pinCopy.addEventListener('click', function () {
    var key = pinState.key;
    var meta = PIN_META[key];
    copyText(PIN_TEXTS[key] || '').then(function (ok) {
      if (!ok) {
        showToast('복사에 실패했어요. 댓글 내용을 길게 눌러 복사해 주세요.', true);
        return;
      }
      els.pinCopy.classList.add('is-copied');
      els.pinCopyText.textContent = '복사 완료!';
      showToast('📋 ' + meta.label + ' 고정 댓글 복사 완료!');
      vibrate(25);
      if (pinCopyTimer) clearTimeout(pinCopyTimer);
      pinCopyTimer = setTimeout(function () {
        pinCopyTimer = null;
        els.pinCopy.classList.remove('is-copied');
        els.pinCopyText.textContent = PIN_META[pinState.key].button;
      }, 1900);
    });
  });

  renderPin();

  /* ── 탭 전환 (오늘 업로드 · 채널 성과) ──
     #blog 해시로 들어오면 첫 화면의 「📝 오늘 블로그 초안」 섹션으로 스크롤한다. */
  var TAB_PANELS = { today: 'viewToday', stats: 'viewStats', ai: 'viewAi' };
  var TAB_BUTTONS = { today: 'tabToday', stats: 'tabStats', ai: 'tabAi' };

  function tabFromHash() {
    var h = window.location.hash;
    if (h === '#stats') return 'stats';
    if (h === '#ai') return 'ai';
    return 'today';
  }

  function scrollToBlogSection(smooth) {
    if (window.location.hash !== '#blog') return false;
    var sec = els.blogSection || $('blogSection');
    if (!sec || !sec.scrollIntoView) return false;
    try { sec.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }); }
    catch (e) { sec.scrollIntoView(); }
    return true;
  }

  function setTab(name, silent) {
    if (TAB_ORDER.indexOf(name) === -1) name = 'today';
    state.tab = name;
    TAB_ORDER.forEach(function (key) {
      els[TAB_PANELS[key]].hidden = key !== name;
      var btn = els[TAB_BUTTONS[key]];
      var on = key === name;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
      btn.tabIndex = on ? 0 : -1;
    });
    if (!silent) {
      try {
        if (name === 'stats') window.history.replaceState(null, '', '#stats');
        else if (name === 'ai') window.history.replaceState(null, '', '#ai');
        else window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (e) { /* file:// 등에서 무시 */ }
      window.scrollTo(0, 0);
    }
  }

  els.tabToday.addEventListener('click', function () { setTab('today'); });
  els.tabStats.addEventListener('click', function () { setTab('stats'); });
  els.tabAi.addEventListener('click', function () { setTab('ai'); });

  TAB_ORDER.forEach(function (key) {
    var tab = els[TAB_BUTTONS[key]];
    tab.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var idx = TAB_ORDER.indexOf(state.tab);
      var next = TAB_ORDER[(idx + (e.key === 'ArrowRight' ? 1 : TAB_ORDER.length - 1)) % TAB_ORDER.length];
      setTab(next);
      els[TAB_BUTTONS[next]].focus();
    });
  });

  setTab(tabFromHash(), true);
  if (window.location.hash === '#blog') {
    setTimeout(function () { scrollToBlogSection(false); }, 0);
  }
  window.addEventListener('hashchange', function () {
    setTab(tabFromHash(), true);
    scrollToBlogSection(true);
  });

  /* ── 데이터 적용 ───────────────────────────── */
  function setLink(el, href) {
    if (href) {
      el.href = href;
      el.removeAttribute('aria-disabled');
    } else {
      el.href = '#';
      el.setAttribute('aria-disabled', 'true');
    }
  }

  function applyData(data) {
    var ep = data.episode || {};
    var videos = data.videos || {};
    var captions = data.captions || {};
    var links = data.links || {};

    var badgeText = ep.badge || ([ep.label, ep.short_title].filter(Boolean).join(' '));
    els.epBadge.textContent = badgeText || '오늘의 업로드';
    els.epBadge.classList.remove('is-loading');
    els.epTitle.textContent = ep.title || '';
    els.todayDate.textContent = formatToday();

    var updated = formatUpdated(data.updated_at);
    els.updatedInfo.textContent = updated
      ? '매일 새벽 4:20 자동 업데이트 · 갱신 ' + updated
      : '매일 새벽 4:20 자동 업데이트';

    // 멘트 미리보기
    els.pvNaver.textContent = (captions.naver_clip && captions.naver_clip.text) || '';
    els.pvDaangn.textContent = (captions.daangn_story && captions.daangn_story.text) || '';

    // 복사 버튼 활성화
    els.copyNaver.disabled = !els.pvNaver.textContent;
    els.copyDaangn.disabled = !els.pvDaangn.textContent;

    // 영상 버튼
    var story = videos.story || {};
    var full = videos.full || {};
    var storyBadge = story.badge || story.duration || '';
    els.dlStoryText.textContent = story.button_label || ((storyBadge ? storyBadge + ' ' : '') + '스토리용 영상 받기 (드라이브)');
    setLink(els.dlStory, story.drive_url);
    els.dlFullText.textContent = full.button_label || '풀버전 영상 받기 (드라이브)';
    setLink(els.dlFull, full.drive_url);

    // 🖼️ 9:16 썸네일 카드
    renderThumbnail(data, ep);

    // 바로 가기 링크 (1번 카드 각 줄 오른쪽 아이콘 버튼 + 「앱이 안 열리면」 보조 링크)
    // 네이버 줄 = 네이버 클립 프로필(앱 열기), 당근 줄 = 당근 딥링크. 보조 링크는 크리에이터 스튜디오 웹 · 당근 비즈프로필 웹
    setLink(els.goKarrot, links.karrot_deeplink);
    setLink(els.karrotWeb, links.karrot_web_fallback || 'https://bizprofile.daangn.com/biz_accounts/40162');
    setLink(els.goNaver, links.naver_clip_profile || 'https://naver.me/GYDQrsfB');
    setLink(els.goNaverStudio, links.naver_clip_studio || 'https://clipcreators.naver.com/web');

    // 채널 성과 탭
    renderStats(data);

    // 첫 화면 · 오늘 블로그 초안 섹션
    renderBlog(data);

    if (ep.label || ep.short_title) {
      document.title = (ep.label ? ep.label + ' ' : '') + (ep.short_title || '') + ' · 연호 업로드 런처';
    }

    state.data = data;
    els.loadError.hidden = true;

    // #blog 해시로 들어왔으면 초안이 그려진 뒤 블로그 섹션으로 이동
    if (!state.blogHashScrolled && window.location.hash === '#blog' && scrollToBlogSection(false)) {
      state.blogHashScrolled = true;
    }
  }

  /* ── 채널 성과: 유틸 ───────────────────────── */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function num(v) {
    return (typeof v === 'number' && isFinite(v)) ? v : null;
  }

  function fmtNum(v) {
    var n = num(v);
    return n === null ? '확인 대기' : n.toLocaleString('ko-KR');
  }

  function dateKeyToUTC(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  }

  function addDays(dateStr, days) {
    var t = dateKeyToUTC(dateStr);
    if (t === null) return '';
    var d = new Date(t + days * 86400000);
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return d.getUTCFullYear() + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate());
  }

  function diffDays(a, b) {
    var ta = dateKeyToUTC(a), tb = dateKeyToUTC(b);
    if (ta === null || tb === null) return null;
    return Math.round((tb - ta) / 86400000);
  }

  function shortDate(dateStr) {
    var m = /^\d{4}-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return '';
    return (+m[1]) + '.' + (+m[2]);
  }

  function getHistory(stats) {
    var h = (stats && Array.isArray(stats.history)) ? stats.history.slice() : [];
    h = h.filter(function (it) { return it && it.date && it.channels; });
    h.sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0; });
    return h;
  }

  /* ── 🖼️ 9:16 썸네일 카드 (videos.thumbnail) ──
     thumbnail 이 null/없으면 카드를 숨기고, image_url 이 없으면 드라이브 file_id 썸네일로 대체한다. */
  function thumbFileName(th, ep) {
    if (th && th.file_name) return String(th.file_name);
    var label = (ep && ep.label) ? String(ep.label) : '';
    var title = (ep && ep.short_title) ? String(ep.short_title).replace(/\s+/g, '') : '';
    var base = [label, title].filter(Boolean).join('_') || 'thumbnail';
    return base + '_썸네일.png';
  }

  function renderThumbnail(data, ep) {
    if (!els.thumbBlock) return;
    var th = (data && data.videos && data.videos.thumbnail) || null;
    if (!th || typeof th !== 'object') {
      els.thumbBlock.hidden = true;
      els.thumbImg.removeAttribute('src');
      return;
    }
    var fileId = th.file_id ? String(th.file_id) : '';
    var imgUrl = th.image_url ? String(th.image_url) : '';
    if (!imgUrl && fileId) {
      imgUrl = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(fileId) + '&sz=w1080';
    }
    var driveUrl = th.drive_url ? String(th.drive_url) : (fileId ? 'https://drive.google.com/file/d/' + fileId + '/view?usp=drivesdk' : '');
    if (!imgUrl && !driveUrl) {
      els.thumbBlock.hidden = true;
      els.thumbImg.removeAttribute('src');
      return;
    }

    els.thumbBadge.textContent = th.badge || '9:16';
    els.thumbLabel.textContent = th.label || '9:16 썸네일';

    els.thumbPreview.classList.remove('is-error');
    if (imgUrl) {
      els.thumbImg.onerror = function () { els.thumbPreview.classList.add('is-error'); };
      els.thumbImg.onload = function () { els.thumbPreview.classList.remove('is-error'); };
      if (els.thumbImg.getAttribute('src') !== imgUrl) els.thumbImg.src = imgUrl;
      els.thumbImg.alt = (th.label || '9:16 썸네일') + ' 미리보기';
      els.thumbPreview.href = driveUrl || imgUrl;
      els.thumbPreview.removeAttribute('aria-disabled');
      els.dlThumb.href = imgUrl;
      els.dlThumb.setAttribute('download', thumbFileName(th, ep));
      els.dlThumb.removeAttribute('aria-disabled');
      els.dlThumb.hidden = false;
    } else {
      els.thumbPreview.href = driveUrl;
      els.dlThumb.hidden = true;
    }

    if (driveUrl) {
      els.thumbDrive.href = driveUrl;
      els.thumbDrive.hidden = false;
    } else {
      els.thumbDrive.hidden = true;
    }

    els.thumbBlock.hidden = false;
  }

  /* ── 채널 성과: 증감 뱃지 ──────────────────── */
  function deltaBadge(key, ch, history) {
    if (!history.length) return '';
    var last = history[history.length - 1];
    var prev = history.length > 1 ? history[history.length - 2] : null;
    var lastCh = (last.channels && last.channels[key]) || {};
    var cur = num(lastCh.followers);
    if (cur === null) cur = num(ch.followers);
    if (cur === null) return '';
    if (!prev) return '<span class="delta delta-first">첫 기록</span>';
    var prevCh = (prev.channels && prev.channels[key]) || {};
    var prevVal = num(prevCh.followers);
    if (prevVal === null) return '<span class="delta delta-first">첫 기록</span>';
    var d = cur - prevVal;
    var dd = diffDays(prev.date, last.date);
    var label = (dd === 1) ? '전일 대비' : '직전 대비';
    if (d > 0) return '<span class="delta delta-up">▲ +' + d.toLocaleString('ko-KR') + ' <em>' + label + '</em></span>';
    if (d < 0) return '<span class="delta delta-down">▼ ' + d.toLocaleString('ko-KR') + ' <em>' + label + '</em></span>';
    return '<span class="delta delta-flat">변동 없음 <em>' + label + '</em></span>';
  }

  /* ── 채널 성과: 카드 ───────────────────────── */
  function metricCell(k, v, unit, emptyText) {
    var n = num(v);
    var text = (typeof v === 'string' && v !== '') ? v : null;
    var has = n !== null || text !== null;
    return '<div class="ch-m"><span class="ch-m-k">' + esc(k) + '</span>' +
      '<span class="ch-m-v' + (has ? '' : ' is-empty') + '">' +
      (n !== null ? n.toLocaleString('ko-KR') + esc(unit || '')
        : (text !== null ? esc(text) : esc(emptyText || '—'))) +
      '</span></div>';
  }

  function buildChannelCard(key, ch, history) {
    var followers = num(ch.followers);
    var html = '<article class="card ch-card" data-channel="' + esc(key) + '">';

    // 헤더: 아이콘 · 이름 · 바로가기
    html += '<div class="ch-top">';
    html += '<div class="ch-id">';
    html += '<span class="ch-ico ' + esc(ch.icon_class || '') + '" aria-hidden="true">' + esc(ch.icon || '•') + '</span>';
    html += '<div class="ch-id-text"><h3 class="ch-name">' + esc(ch.name || key) + '</h3>';
    if (ch.handle) html += '<span class="ch-handle">' + esc(ch.handle) + '</span>';
    html += '</div></div>';
    if (ch.kind === 'manual') html += '<span class="ch-badge-manual">수동 확인</span>';
    if (ch.url) {
      html += '<a class="ch-go" href="' + esc(ch.url) + '" target="_blank" rel="noopener">' + esc(ch.url_label || '바로가기 ↗') + '</a>';
    }
    html += '</div>';

    // 큰 숫자 + 증감 뱃지
    html += '<div class="ch-main"><div class="ch-big">';
    if (followers !== null) {
      html += '<span class="ch-big-num">' + followers.toLocaleString('ko-KR') + '</span>';
      html += '<span class="ch-big-label">' + esc(ch.metric_label || '팔로워') + '</span>';
    } else {
      html += '<span class="ch-big-num is-empty">' + esc(ch.metric_empty_text || '확인 대기') + '</span>';
      html += '<span class="ch-big-label">' + esc(ch.metric_label || '팔로워') + '</span>';
    }
    html += '</div>' + deltaBadge(key, ch, history) + '</div>';

    // 지표 4칸
    html += '<div class="ch-metrics">';
    if (Array.isArray(ch.metrics) && ch.metrics.length) {
      // 수동 확인 채널 등에서 지표 칸을 직접 지정: metrics: [{label, value, unit?, empty_text?}]
      ch.metrics.forEach(function (m) {
        if (!m) return;
        html += metricCell(m.label || '', m.value, m.unit || '', m.empty_text || '확인 대기');
      });
    } else {
      html += metricCell('총 조회수', ch.views_total, '', '확인 대기');
      html += metricCell(ch.recent_label || '최근 게시물 조회수', ch.views_recent, '', '확인 대기');
      html += metricCell('좋아요', ch.likes, '', '확인 대기');
      html += metricCell('최근 올린 편수', ch.posts_recent, '편', '확인 대기');
    }
    html += '</div>';

    // 최근 게시물 목록
    if (Array.isArray(ch.posts) && ch.posts.length) {
      html += '<ul class="ch-posts" aria-label="최근 게시물">';
      ch.posts.forEach(function (p) {
        var meta = [];
        if (num(p.views) !== null) meta.push('조회 ' + p.views.toLocaleString('ko-KR'));
        if (num(p.likes) !== null) meta.push('좋아요 ' + p.likes.toLocaleString('ko-KR'));
        if (p.meta) meta.push(p.meta);
        var inner = (p.label ? '<span class="ch-post-ep">' + esc(p.label) + '</span>' : '') +
          '<span class="ch-post-t">' + esc(p.title || '') + '</span>' +
          '<span class="ch-post-v">' + esc(meta.join(' · ')) + '</span>';
        html += '<li>' + (p.url
          ? '<a class="ch-post" href="' + esc(p.url) + '" target="_blank" rel="noopener">' + inner + '</a>'
          : '<div class="ch-post">' + inner + '</div>') + '</li>';
      });
      html += '</ul>';
    }

    // 눈에 띄는 바로가기 버튼 (네이버 클립 · 당근 등)
    if (Array.isArray(ch.links) && ch.links.length) {
      html += '<div class="ch-cta-row' + (ch.links.length === 1 ? ' cols-1' : '') + '">';
      ch.links.forEach(function (l) {
        var extra = '';
        if (l.style === 'naver') extra = ' ch-cta-nv';
        else if (l.style === 'daangn') extra = ' ch-cta-dg';
        else if (l.style === 'alt') extra = ' is-alt';
        html += '<a class="ch-cta' + extra + '" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
      });
      html += '</div>';
    }

    if (ch.note) html += '<p class="ch-note">' + esc(ch.note) + '</p>';
    if (ch.manual_updated_at) {
      html += '<p class="ch-manual-at">마지막 수동 입력 ' + esc(formatStamp(ch.manual_updated_at)) + '</p>';
    }

    html += '</article>';
    return html;
  }

  /* ── 채널 성과: 요약 ───────────────────────── */
  function sumField(entry, field) {
    if (!entry || !entry.channels) return null;
    var total = 0, any = false;
    AUTO_KEYS.forEach(function (k) {
      var c = entry.channels[k];
      var v = c ? num(c[field]) : null;
      if (v !== null) { total += v; any = true; }
    });
    return any ? total : null;
  }

  function sumCell(label, v, unit) {
    var n = num(v);
    return '<div class="sum-cell"><span class="k">' + esc(label) + '</span>' +
      '<span class="v' + (n === null ? ' is-empty' : '') + '">' +
      (n === null ? '확인 대기' : n.toLocaleString('ko-KR') + esc(unit || '')) + '</span></div>';
  }

  function renderSummary(history) {
    var last = history.length ? history[history.length - 1] : null;
    els.summarySub.textContent = '자동 수집 채널 합산 · 구독·팔로워·단골';

    // 오늘
    els.sumTodayRange.textContent = last ? shortDate(last.date) : '';
    els.sumToday.innerHTML =
      sumCell('조회수 (최근 게시물)', sumField(last, 'views_recent'), '') +
      sumCell('좋아요', sumField(last, 'likes'), '') +
      sumCell('최근 올린 편수', sumField(last, 'posts_recent'), '편') +
      sumCell('구독·팔로워·단골', sumField(last, 'followers'), '');

    // 최근 7일
    if (!last) {
      els.sumRange.textContent = '';
      els.sumWeek.innerHTML = sumCell('7일 조회수', null, '') + sumCell('7일 좋아요', null, '');
      els.weekBars.innerHTML = '';
      els.weekHint.textContent = '아직 기록이 없어요. 내일 04:20 첫 수집 예정.';
      return;
    }

    var startDate = addDays(last.date, -6);
    var windowEntries = history.filter(function (e) { return String(e.date) >= startDate && String(e.date) <= last.date; });
    els.sumRange.textContent = shortDate(startDate) + ' ~ ' + shortDate(last.date);

    var wViews = null, wLikes = null;
    windowEntries.forEach(function (e) {
      var v = sumField(e, 'views_recent');
      var l = sumField(e, 'likes');
      if (v !== null) wViews = (wViews || 0) + v;
      if (l !== null) wLikes = (wLikes || 0) + l;
    });
    els.sumWeek.innerHTML = sumCell('7일 조회수', wViews, '') + sumCell('7일 좋아요', wLikes, '');

    // 일별 막대 (최근 7일)
    var byDate = {};
    history.forEach(function (e) { byDate[e.date] = e; });
    var days = [];
    for (var i = -6; i <= 0; i++) days.push(addDays(last.date, i));
    var vals = days.map(function (d) { return byDate[d] ? sumField(byDate[d], 'views_recent') : null; });
    var max = 0;
    vals.forEach(function (v) { if (v !== null && v > max) max = v; });

    var bars = '';
    days.forEach(function (d, idx) {
      var v = vals[idx];
      var has = v !== null;
      var pct = has ? (max > 0 ? Math.round((v / max) * 100) : 0) : 0;
      if (has && pct < 6) pct = 6;
      var isToday = d === last.date;
      bars += '<div class="wbar' + (has ? '' : ' is-empty') + (isToday ? ' is-today' : '') + '" title="' + esc(d) + '">' +
        '<span class="wbar-val">' + (has ? v.toLocaleString('ko-KR') : '·') + '</span>' +
        '<span class="wbar-track"><span class="wbar-fill" style="height:' + (has ? pct : 4) + '%"></span></span>' +
        '<span class="wbar-day">' + esc(shortDate(d)) + '</span></div>';
    });
    els.weekBars.innerHTML = bars;

    var recorded = days.filter(function (d) { return byDate[d]; }).length;
    els.weekHint.textContent = recorded <= 1
      ? '기록이 1일치라 막대는 오늘 1개예요. 수치가 매일 쌓이면 7일 추이와 증감이 보여요.'
      : recorded + '일 기록 · ' + (recorded < 7 ? '7일이 차면 주간 추이가 완성돼요.' : '최근 7일 추이');
  }

  /* ── 채널 성과: 전체 그리기 ────────────────── */
  function renderStats(data) {
    var stats = (data && data.stats) || null;
    var channels = (stats && stats.channels) || {};
    var history = getHistory(stats);

    els.statsDate.textContent = formatToday();

    var stamp = stats ? formatStamp(stats.collected_at) : '';
    els.statsTime.textContent = stamp ? (stamp + ' 기준') : '아직 수집 기록이 없어요';
    els.statsSub.textContent = (stats && stats.summary_label) || '자동 수집 4개 채널 + 수동 확인 1개';

    renderSummary(history);

    var keys = STATS_ORDER.filter(function (k) { return !!channels[k]; });
    Object.keys(channels).forEach(function (k) { if (keys.indexOf(k) === -1) keys.push(k); });

    if (!keys.length) {
      els.channelList.innerHTML = '<article class="card ch-empty"><p>채널 성과 데이터가 아직 없어요.</p>' +
        '<p class="ch-empty-sub">내일 04:20 첫 수집 예정이에요.</p></article>';
    } else {
      els.channelList.innerHTML = keys.map(function (k) {
        return buildChannelCard(k, channels[k], history);
      }).join('');
    }

    els.statsNote.textContent = (stats && stats.note) || '수치는 data.json의 stats에 기록돼요. 매일 수집되면 전일 대비 증감과 최근 7일 추이가 함께 보여요.';
    els.statsError.hidden = true;
  }

  /* ── 블로그 탭 (v3) ────────────────────────── */
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* 지금 시각 (한국 시간 고정) */
  function kstNow() {
    try {
      var parts = new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) { map[p.type] = p.value; });
      function digits(v) { return String(v || '').replace(/[^0-9]/g, ''); }
      return {
        y: +digits(map.year), m: +digits(map.month), d: +digits(map.day),
        hh: +digits(map.hour), mm: +digits(map.minute)
      };
    } catch (e) {
      var n = new Date();
      return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate(), hh: n.getHours(), mm: n.getMinutes() };
    }
  }

  function weekdayOf(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return '';
    return WEEKDAYS_KO[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()];
  }

  function prettyDate(dateStr) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr || ''));
    if (!m) return '';
    return (+m[1]) + '. ' + (+m[2]) + '. ' + (+m[3]) + '. (' + weekdayOf(dateStr) + ')';
  }

  /* schedule([{category, days:[1,3,5], time:'07:05'}])에서 다음 초안 시각을 계산 (한국 시간) */
  function nextBlogDraft(schedule) {
    var list = (Array.isArray(schedule) && schedule.length) ? schedule : BLOG_DEFAULT_SCHEDULE;
    var now = kstNow();
    var base = Date.UTC(now.y, now.m - 1, now.d);
    var nowMin = now.hh * 60 + now.mm;
    for (var i = 0; i < 15; i++) {
      var dt = new Date(base + i * 86400000);
      var dow = dt.getUTCDay();
      var best = null;
      for (var j = 0; j < list.length; j++) {
        var s = list[j] || {};
        if (!Array.isArray(s.days) || s.days.indexOf(dow) === -1) continue;
        var hm = /^(\d{1,2}):(\d{2})$/.exec(String(s.time || ''));
        if (!hm) continue;
        var mins = (+hm[1]) * 60 + (+hm[2]);
        if (i === 0 && mins <= nowMin) continue;
        if (!best || mins < best.mins) {
          best = {
            mins: mins,
            inDays: i,
            date: dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate()),
            dow: dow,
            time: pad2(+hm[1]) + ':' + hm[2],
            category: s.category || ''
          };
        }
      }
      if (best) return best;
    }
    return null;
  }

  function nextFullLabel(n) {
    if (!n) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(n.date);
    var core = (+m[2]) + '월 ' + (+m[3]) + '일 (' + WEEKDAYS_KO[n.dow] + ') ' + n.time +
      (n.category ? ' · ' + n.category : '');
    if (n.inDays === 0) return '오늘 ' + core;
    if (n.inDays === 1) return '내일 ' + core;
    return core;
  }

  function scheduleDaysLabel(days) {
    return (days || []).map(function (d) { return WEEKDAYS_KO[d]; }).join(' · ');
  }

  function blogDraftFrom(data) {
    var blog = (data && data.blog) || {};
    var d = blog.draft;
    if (!d || !d.title || !d.body) return null;
    return d;
  }

  function getBlogDraft() { return blogDraftFrom(state.data); }

  /* 네이버 블로그 앱 글쓰기 실행 주소 (v10)
     - Android: intent:// 로 블로그 앱(package com.nhn.android.blog · scheme naverblog · write)을 직접 실행한다.
       S.browser_fallback_url 에 기존 웹 글쓰기 주소를 넣어 두어, 앱이 없거나 이 intent를 받을 액티비티가 없으면
       Chrome이 그 웹 글쓰기 페이지로 폴백한다.
     - iOS·PC 등 intent:// 를 쓰지 않는 환경: 기존 웹 글쓰기 주소를 그대로 쓴다. */
  var BLOG_WRITE_WEB_FALLBACK = 'https://blog.naver.com/PostWriteForm.naver?blogId=shoutleader';

  function isAndroidUA() {
    return /Android/i.test(navigator.userAgent || '');
  }

  function blogWriteAppHref(webUrl) {
    var web = webUrl || BLOG_WRITE_WEB_FALLBACK;
    if (!isAndroidUA()) return web;
    return 'intent://write?version=1#Intent;scheme=naverblog;' +
      'action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;' +
      'package=com.nhn.android.blog;' +
      'S.browser_fallback_url=' + encodeURIComponent(web) + ';end';
  }

  function bindBlogCopyButton(btn, textEl, getText, toastLabel, emptyMsg) {
    var timer = null;
    var original = textEl.textContent;
    btn.addEventListener('click', function () {
      var text = getText();
      if (!text) {
        showToast(emptyMsg, true);
        return;
      }
      copyText(text).then(function (ok) {
        if (!ok) {
          showToast('복사에 실패했어요. 미리보기를 길게 눌러 복사해 주세요.', true);
          return;
        }
        btn.classList.add('is-copied');
        textEl.textContent = '복사 완료!';
        showToast('📋 ' + toastLabel + ' 복사 완료!');
        vibrate(25);
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('is-copied');
          textEl.textContent = original;
        }, 1900);
      });
    });
  }

  function renderBlog(data) {
    var blog = (data && data.blog) || {};
    var schedule = (Array.isArray(blog.schedule) && blog.schedule.length) ? blog.schedule : BLOG_DEFAULT_SCHEDULE;
    var next = nextBlogDraft(schedule);
    var d = blogDraftFrom(data);

    var writeWeb = blog.write_url || BLOG_WRITE_WEB_FALLBACK;
    if (els.goBlogWriteWeb) els.goBlogWriteWeb.href = writeWeb;
    if (els.goBlogWrite) {
      els.goBlogWrite.href = blogWriteAppHref(writeWeb);
      if (isAndroidUA()) els.goBlogWrite.removeAttribute('target');
    }
    if (blog.url) els.goBlog.href = blog.url;

    // 일정표 (data.json blog.schedule 기준으로 다시 그린다)
    if (els.blogPlan && Array.isArray(blog.schedule) && blog.schedule.length) {
      els.blogPlan.innerHTML = blog.schedule.map(function (s) {
        var isReview = String(s.category || '').indexOf('후기') !== -1;
        return '<li><span class="blog-plan-cat' + (isReview ? ' is-review' : '') + '">' + esc(s.category || '') + '</span>' +
          '<span class="blog-plan-when">' + esc(scheduleDaysLabel(s.days)) + ' ' + esc(s.time || '') + '</span></li>';
      }).join('');
    }

    if (d) {
      var cat = d.category || '';
      els.blogStatus.textContent = cat ? cat + ' 초안' : '최신 초안';
      els.blogDraftMeta.textContent = prettyDate(d.date);
      els.blogCat.textContent = cat || '블로그 초안';
      els.blogCat.classList.toggle('is-review', cat.indexOf('후기') !== -1);
      els.blogTitle.textContent = d.title || '';
      els.blogBody.textContent = d.body || '';
      els.blogDraftCard.hidden = false;
      els.blogEmptyCard.hidden = true;
      if (d.drive_url) {
        els.blogDriveLink.href = d.drive_url;
        els.blogDriveLink.hidden = false;
      } else {
        els.blogDriveLink.hidden = true;
      }
      els.copyBlogTitle.disabled = !d.title;
      els.copyBlogBody.disabled = !d.body;
      els.copyBlogAll.disabled = !(d.title && d.body);
      els.copyBlogAll.hidden = false;
      if (els.blogGoRow) els.blogGoRow.classList.remove('is-solo');
      if (els.goBlogWriteLabel) els.goBlogWriteLabel.textContent = '블로그 앱';
      els.blogSub.textContent = next ? '다음 초안 · ' + nextFullLabel(next) : BLOG_DEFAULT_SUB;
    } else {
      els.blogStatus.textContent = '초안 기다리는 중';
      els.blogDraftCard.hidden = true;
      els.blogEmptyCard.hidden = false;
      /* 초안이 없으면 복사 버튼 없이 「블로그 앱으로 글쓰기」 버튼 하나만 */
      els.copyBlogAll.hidden = true;
      if (els.blogGoRow) els.blogGoRow.classList.add('is-solo');
      if (els.goBlogWriteLabel) els.goBlogWriteLabel.textContent = '블로그 앱으로 글쓰기';
      if (next) {
        els.blogEmptyMsg.innerHTML = '첫 초안은 <strong>' + esc(nextFullLabel(next)) + '</strong>에 도착해요.';
        els.blogSub.textContent = '다음 초안 · ' + nextFullLabel(next);
      } else {
        els.blogEmptyMsg.textContent = '초안이 도착하면 여기에 바로 보여 드려요.';
        els.blogSub.textContent = BLOG_DEFAULT_SUB;
      }
    }
    els.blogError.hidden = true;
  }

  bindBlogCopyButton(els.copyBlogTitle, els.copyBlogTitleText, function () {
    var d = getBlogDraft();
    return (d && d.title) || '';
  }, '블로그 제목', '아직 복사할 제목이 없어요.');
  bindBlogCopyButton(els.copyBlogBody, els.copyBlogBodyText, function () {
    var d = getBlogDraft();
    return (d && d.body) || '';
  }, '블로그 본문', '아직 복사할 본문이 없어요.');
  bindBlogCopyButton(els.copyBlogAll, els.copyBlogAllText, function () {
    var d = getBlogDraft();
    if (!d) return '';
    return d.title + '\n\n' + d.body;
  }, '블로그 제목+본문', '아직 복사할 초안이 없어요.');


  /* ── 🤖 AI 추천 탭 (v8 · 깔끔 개편 · ai-tracking.json) ───────────
     첫 화면에는 날짜·상태 숫자·5줄 목록·추이만. 자세한 내용은 행/접기 안에. */
  var AI_LABEL = { exposed: '노출', partial: '일부 노출', hidden: '미표시', unknown: '미확인' };
  var AI_CELLMARK = { exposed: '●', partial: '◐', hidden: '·', unknown: '?' };

  function aiStatusClass(k) {
    return k === 'exposed' ? 'is-exposed' : k === 'partial' ? 'is-partial' : k === 'hidden' ? 'is-hidden' : 'is-unknown';
  }

  function aiStatusKey(k) {
    return (k === 'exposed' || k === 'partial' || k === 'hidden') ? k : 'unknown';
  }

  /* 헤더 날짜 — 1/1 금 */
  function aiDateLabel(t) {
    var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(t.date || ''));
    if (m) {
      var dt = new Date(+m[1], +m[2] - 1, +m[3]);
      var wd = ['일', '월', '화', '수', '목', '금', '토'][dt.getDay()];
      return (+m[2]) + '/' + (+m[3]) + ' ' + wd;
    }
    return (t.today && t.today.label) || formatToday();
  }

  function aiShortDate(ymd) {
    return String(ymd || '').slice(5, 7).replace(/^0/, '') + '/' + String(ymd || '').slice(8, 10).replace(/^0/, '');
  }

  /* 헤더 한 줄 요약 — 노출 0 · 미표시 3 · 미확인 2 */
  function renderAiCounts(items) {
    var c = { exposed: 0, partial: 0, hidden: 0, unknown: 0 };
    items.forEach(function (it) { c[aiStatusKey(it.status)]++; });
    var rows = [['exposed', '노출', c.exposed]];
    if (c.partial) rows.push(['partial', '일부', c.partial]);
    if (c.hidden) rows.push(['hidden', '미표시', c.hidden]);
    if (c.unknown) rows.push(['unknown', '미확인', c.unknown]);
    els.aiCounts.innerHTML = rows.map(function (r) {
      return '<span class="ai-cnt ' + aiStatusClass(r[0]) + '">' + r[1] + ' <b>' + r[2] + '</b></span>';
    }).join('<span class="ai-cnt-sep" aria-hidden="true">·</span>');
  }

  /* 목록 한 줄 메모 — 데이터 구조에서 짧게 뽑는다 */
  function aiMemo(it) {
    var k = aiStatusKey(it.status);
    var comp = (it.competitors || []).length;
    var badge = String(it.badge || '');
    if (it.reference_only) return '로그인 제외 · 비로그인 재측정';
    if (k === 'unknown') {
      if (/로그인/.test(badge)) return '로그인 필요';
      if (/불가/.test(badge)) return '직접 질의 불가';
      return '';
    }
    if (k === 'exposed' || k === 'partial') {
      return comp > 0 ? ('연호 노출 · 경쟁 ' + comp + '곳') : '연호 스튜디오 노출';
    }
    if (comp > 0) return '다른 학원 ' + comp + '곳 노출';
    return badge.replace(/^(미표시|미확인|일부 노출|노출)\s*·?\s*/, '').trim();
  }

  function renderAiToday(t) {
    var items = (t && t.today && t.today.items) || [];
    renderAiCounts(items);
    if (!items.length) {
      els.aiTodayList.innerHTML = '<p class="ai-empty">오늘 확인된 기록이 없어요.</p>';
      return;
    }
    els.aiTodayList.innerHTML = items.map(function (it) {
      var k = aiStatusKey(it.status);
      var memo = aiMemo(it);
      var comp = (it.competitors || []).map(function (c) { return '<span class="ai-chip is-comp">' + esc(c) + '</span>'; }).join('');
      var detail = it.detail || '';
      var how = it.how || '';
      var signal = it.signal || '';
      return '<details class="ai-row ' + aiStatusClass(k) + '" data-ai="' + esc(it.key || '') + '">' +
        '<summary class="ai-row-sum">' +
          '<span class="ai-row-emoji" aria-hidden="true">' + esc(it.emoji || '🤖') + '</span>' +
          '<span class="ai-row-main">' +
            '<span class="ai-row-name">' + esc(it.name || '') + '</span>' +
            (memo ? '<span class="ai-row-memo">' + esc(memo) + '</span>' : '') +
          '</span>' +
          '<span class="ai-badge ' + aiStatusClass(k) + '">' + esc(AI_LABEL[k] || k) + '</span>' +
          '<span class="ai-row-chev" aria-hidden="true">▾</span>' +
        '</summary>' +
        '<div class="ai-row-body">' +
          (detail ? '<p class="ai-detail">' + esc(detail) + '</p>' : '') +
          (comp ? '<div class="ai-meta"><span class="ai-chip">언급 경쟁사</span>' + comp + '</div>' : '') +
          ((how || signal) ? '<p class="ai-how">' + esc(how) + (how && signal ? ' · ' : '') + esc(signal) + '</p>' : '') +
        '</div>' +
      '</details>';
    }).join('');
  }

  function renderAiChart(t) {
    var dates = (t.history && t.history.dates) || [];
    var series = (t.history && t.history.series) || [];
    if (!dates.length || !series.length) {
      els.aiRange.textContent = '';
      els.aiChart.innerHTML = '<p class="ai-empty">추이 데이터가 없어요.</p>';
      els.aiLegend.innerHTML = '';
      return;
    }
    var todayKey = t.date || dates[dates.length - 1];
    els.aiRange.textContent = aiShortDate(dates[0]) + ' ~ ' + aiShortDate(dates[dates.length - 1]);
    var head = '<div class="ai-colhead ai-rowhead">날짜</div>' + dates.map(function (d) {
      var day = d.slice(8, 10).replace(/^0/, '');
      return '<div class="ai-colhead' + (d === todayKey ? ' is-today' : '') + '">' + esc(day) + '</div>';
    }).join('');
    var rows = series.map(function (sr) {
      var pts = sr.points || {};
      var cells = dates.map(function (d) {
        var k = pts[d] || 'unknown';
        var label = sr.name + ' · ' + (+d.slice(5, 7)) + '월 ' + (+d.slice(8, 10)) + '일 · ' + (AI_LABEL[k] || k);
        return '<span class="ai-cell ' + aiStatusClass(k) + (d === todayKey ? ' is-today' : '') + '" title="' + esc(label) + '" aria-label="' + esc(label) + '">' + AI_CELLMARK[k] + '</span>';
      }).join('');
      var shortName = String(sr.name || '').replace(/\s*개요$/, '');
      return '<div class="ai-rown" title="' + esc(sr.name || '') + '"><span class="ai-row-emoji" aria-hidden="true">' + esc(sr.emoji || '') + '</span>' + esc(shortName) + '</div>' + cells;
    }).join('');
    els.aiChart.innerHTML = '<div class="ai-grid" style="--ai-days:' + dates.length + '">' + head + rows + '</div>';
    els.aiLegend.innerHTML =
      '<span class="ai-lg"><i class="ai-lg-m is-exposed">●</i>노출</span>' +
      '<span class="ai-lg-sep" aria-hidden="true">·</span>' +
      '<span class="ai-lg"><i class="ai-lg-m is-partial">◐</i>일부</span>' +
      '<span class="ai-lg-sep" aria-hidden="true">·</span>' +
      '<span class="ai-lg"><i class="ai-lg-m is-hidden">·</i>미표시</span>' +
      '<span class="ai-lg-sep" aria-hidden="true">·</span>' +
      '<span class="ai-lg"><i class="ai-lg-m is-unknown">?</i>미확인</span>';
  }

  function aiTimelineItem(ev) {
    var isInfer = ev.type === 'infer';
    var kindLabel = ev.kind === 'exposed' ? '노출' : ev.kind === 'lost' ? '이탈' : ev.kind === 'returned' ? '재등장' : '분석';
    return '<li class="ai-tl ' + (isInfer ? 'is-infer' : 'is-fact') + '">' +
      '<div class="ai-tl-top"><span class="ai-tl-date">' + esc(ev.date || '') + '</span>' +
      '<span class="ai-tl-kind k-' + esc(ev.kind || 'analysis') + '">' + esc(kindLabel) + '</span>' +
      '<span class="ai-tl-type ' + (isInfer ? 'is-infer' : 'is-fact') + '">' + (isInfer ? '추정' : '사실') + '</span></div>' +
      '<h3 class="ai-tl-title">' + esc(ev.title || '') + '</h3>' +
      '<p class="ai-tl-body">' + esc(ev.body || '') + '</p></li>';
  }

  function renderAiTimeline(t) {
    var tl = t.timeline || [];
    var recentN = Math.min(5, tl.length);
    var recent = tl.slice(tl.length - recentN);
    var older = tl.slice(0, tl.length - recentN);
    els.aiTimeline.innerHTML = recent.map(aiTimelineItem).join('') || '<li class="ai-empty">기록이 없어요.</li>';
    els.aiStorySummary.textContent = '주요 변동 이력 (최근 ' + recentN + '건)';
    if (older.length) {
      els.aiStoryMore.hidden = false;
      els.aiStoryMoreSummary.textContent = '이전 기록 더 보기 (' + older.length + '건)';
      els.aiTimelineMore.innerHTML = older.map(aiTimelineItem).join('');
    } else {
      els.aiStoryMore.hidden = true;
      els.aiStoryMore.open = false;
      els.aiTimelineMore.innerHTML = '';
    }
  }

  function renderAiPrio(t) {
    var pr = t.priorities || [];
    els.aiPrioSummary.textContent = '우선 할 일 (' + pr.length + ')';
    els.aiPrio.innerHTML = pr.map(function (p) {
      return '<li><span class="ai-prio-n" aria-hidden="true">' + esc(String(p.n || '')) + '</span>' +
        '<div><div class="ai-prio-t">' + esc(p.title || '') + '</div><div class="ai-prio-b">' + esc(p.body || '') + '</div></div></li>';
    }).join('') || '<li class="ai-empty">정리된 우선 할 일이 없어요.</li>';
  }

  function renderAiInfo(t) {
    var c = t.competitors || {};
    var today = (c.today || []).map(function (x) { return '<span class="ai-chip is-comp">' + esc(x) + '</span>'; }).join('');
    var watch = (c.watch || []).map(function (w) { return '<li><b>' + esc(w.name || '') + '</b> — ' + esc(w.note || '') + '</li>'; }).join('');
    els.aiComp.innerHTML =
      (today ? '<p class="ai-comp-h">경쟁사 체크 (오늘 등장)</p><div class="ai-comp-list">' + today + '</div>' : '') +
      (watch ? '<p class="ai-comp-h">주요 경쟁사 변동</p><ul class="ai-watch">' + watch + '</ul>' : '');

    var rows = [];
    var stamp = formatStamp(t.updated_at);
    if (stamp) rows.push(['측정 시각', stamp]);
    if (t.today && t.today.query) rows.push(['질문', t.today.query]);
    if (t.today && t.today.summary) rows.push(['오늘 요약', t.today.summary]);
    if (t.history && t.history.note) rows.push(['기록 원칙', t.history.note]);
    if (t.note) rows.push(['안내', t.note]);
    els.aiInfo.innerHTML = rows.map(function (r) {
      return '<div class="ai-kv-row"><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');
  }

  function renderAi(t) {
    if (!t || !t.today) return;
    els.aiDate.textContent = aiDateLabel(t);
    renderAiToday(t);
    renderAiChart(t);
    renderAiTimeline(t);
    renderAiPrio(t);
    renderAiInfo(t);
    els.aiError.hidden = true;
    state.tracking = t;
  }

  function loadTracking() {
    if (state.trackingLoading) return;
    state.trackingLoading = true;
    els.aiError.hidden = true;
    fetch('ai-tracking.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .then(function (t) { if (!t || !t.today || !Array.isArray(t.series)) throw new Error('형식 오류'); renderAi(t); })
      .catch(function (err) {
        console.error('[연호 업로드 런처] ai-tracking.json 로드 실패:', err);
        if (!state.tracking) els.aiError.hidden = false;
      })
      .then(function () { state.trackingLoading = false; });
  }

  /* ── 데이터 불러오기 ───────────────────────── */
  function loadData() {
    if (state.loading) return;
    state.loading = true;
    els.loadError.hidden = true;
    els.statsError.hidden = true;
    els.blogError.hidden = true;

    fetch('data.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.episode || !data.captions) throw new Error('데이터 형식 오류');
        applyData(data);
      })
      .catch(function (err) {
        console.error('[연호 업로드 런처] data.json 로드 실패:', err);
        if (!state.data) {
          els.epBadge.textContent = '불러오기 실패';
          els.epBadge.classList.add('is-loading');
          els.loadError.hidden = false;
          els.statsErrorText.textContent = '성과 데이터를 불러오지 못했어요.';
          els.statsError.hidden = false;
          els.blogError.hidden = false;
        }
      })
      .then(function () { state.loading = false; });
  }

  els.retryBtn.addEventListener('click', loadData);
  if (els.statsRetryBtn) els.statsRetryBtn.addEventListener('click', loadData);
  if (els.blogRetryBtn) els.blogRetryBtn.addEventListener('click', loadData);
  if (els.aiRetryBtn) els.aiRetryBtn.addEventListener('click', loadTracking);
  loadData();
  loadTracking();

  /* ── 당근 딥링크가 안 열릴 때 안내 ─────────── */
  els.goKarrot.addEventListener('click', function (e) {
    if (!state.data) { e.preventDefault(); return; }
    els.karrotHint.hidden = true;
    var left = false;
    function onVis() { if (document.visibilityState === 'hidden') left = true; }
    document.addEventListener('visibilitychange', onVis);
    setTimeout(function () {
      document.removeEventListener('visibilitychange', onVis);
      if (!left && document.visibilityState === 'visible') {
        els.karrotHint.hidden = false;
      }
    }, 1600);
  });

  /* ── 서비스워커 등록 ───────────────────────── */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
        .catch(function (err) {
          console.warn('[연호 업로드 런처] 서비스워커 등록 실패:', err);
        });
    });
  }
})();
