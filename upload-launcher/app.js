/* 연호 업로드 런처 — app.js
   data.json 의 최신 편수 정보를 읽어 화면·버튼·복사 멘트를 한 번에 갱신한다. */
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
    dlStory: $('dlStory'),
    dlStoryText: $('dlStoryText'),
    dlFull: $('dlFull'),
    dlFullText: $('dlFullText'),
    goKarrot: $('goKarrot'),
    karrotWeb: $('karrotWeb'),
    goNaver: $('goNaver'),
    goNaverProfile: $('goNaverProfile'),
    karrotHint: $('karrotHint'),
    toast: $('toast')
  };

  var state = { data: null, loading: false };
  var toastTimer = null;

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

    // 바로 올리기 링크
    setLink(els.goKarrot, links.karrot_deeplink);
    setLink(els.karrotWeb, links.karrot_web_fallback || 'https://bizprofile.daangn.com/biz_accounts/40162');
    setLink(els.goNaver, links.naver_clip_studio || 'https://clipcreators.naver.com/web');
    setLink(els.goNaverProfile, links.naver_clip_profile || 'https://naver.me/GYDQrsfB');

    if (ep.label || ep.short_title) {
      document.title = (ep.label ? ep.label + ' ' : '') + (ep.short_title || '') + ' · 연호 업로드 런처';
    }

    state.data = data;
    els.loadError.hidden = true;
  }

  /* ── 데이터 불러오기 ───────────────────────── */
  function loadData() {
    if (state.loading) return;
    state.loading = true;
    els.loadError.hidden = true;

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
        }
      })
      .then(function () { state.loading = false; });
  }

  els.retryBtn.addEventListener('click', loadData);
  loadData();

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
