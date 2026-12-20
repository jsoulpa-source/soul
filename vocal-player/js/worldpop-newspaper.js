/* ==========================================================================
   연호 스튜디오 v8.37 — 월드팝 신문 지면 팝업 (동작 스니펫) · 실제 해외 음악 뉴스
   · 기본은 한국어 요약. 버튼 하나로 영어 요약 + 원문 제목으로 바뀐다.
   · 원문 전문은 옮기지 않는다 — 매체명·날짜·원문 링크만 단다(저작권).
   · 갤럭시 뒤로가기는 YHNav 가드가 이 팝업(.yhnp-backdrop)을 알아보고 닫는다.
   사용:
     <link rel="stylesheet" href="snippets/newspaper-ui.css">
     <script src="snippets/newspaper-popup.js"></script>
     YHNewspaper.setData(json)      // worldpop-newspaper.json (없으면 fetch)
     YHNewspaper.open('wp-2026-12-07-01')
   읽은 기사는 localStorage('yhWorldPopRead') 에만 남긴다(서버 전송 없음).
   ========================================================================== */
(function () {
  'use strict';

  var DATA = null;
  var STATE = { id: null, lang: 'ko' };
  var READ_KEY = 'yhWorldPopRead';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function readSet() {
    try { return JSON.parse(localStorage.getItem(READ_KEY) || '[]'); } catch (e) { return []; }
  }
  function markRead(id) {
    try {
      var a = readSet();
      if (a.indexOf(id) < 0) { a.push(id); localStorage.setItem(READ_KEY, JSON.stringify(a)); }
    } catch (e) { /* 저장 실패는 무시 */ }
  }
  function article(id) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.articles.length; i++) {
      if (DATA.articles[i].id === id) return DATA.articles[i];
    }
    return DATA.articles[0];
  }
  function t(a, field, lang) {
    var key = field + '_' + lang;
    return a[key] != null ? a[key] : (a[field + '_en'] || '');
  }

  /* ---- 지면 렌더 ------------------------------------------------------- */
  function renderPaper(backdrop, a) {
    var lang = STATE.lang;
    var paper = $('.yhnp-paper', backdrop);
    paper.setAttribute('data-art', a.id);      /* v8.43 — 넘김 띠가 지금 기사를 안다 */
    paper.innerHTML = '';

    /* 상단 바 */
    var bar = el('div', 'yhnp-bar');
    bar.appendChild(el('span', 'yhnp-date-small', DATA.paper.date_line_en));
    var actions = el('div', 'yhnp-actions');
    var toggle = el('button', 'yhnp-btn', lang === 'ko' ? (DATA.language.toggle_label_en || 'READ IN ENGLISH')
                                                       : (DATA.language.toggle_label_ko || '한국어로 보기'));
    toggle.type = 'button';
    toggle.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    toggle.setAttribute('aria-label', lang === 'ko' ? '영어 요약으로 보기' : '한국어 요약으로 보기');
    toggle.addEventListener('click', function () {
      STATE.lang = STATE.lang === 'ko' ? 'en' : 'ko';
      renderPaper(backdrop, a);            /* 스크롤 위치는 유지 */
    });
    var close = el('button', 'yhnp-btn', '닫기');
    close.type = 'button';
    close.addEventListener('click', closeAll);
    actions.appendChild(toggle);
    actions.appendChild(close);
    bar.appendChild(actions);
    paper.appendChild(bar);

    /* 제호 */
    var mast = el('header', 'yhnp-masthead');
    mast.appendChild(el('h1', 'yhnp-name', lang === 'en' ? DATA.paper.name_en : DATA.paper.name_ko));
    mast.appendChild(el('p', 'yhnp-tagline', lang === 'en' ? DATA.paper.tagline_en : DATA.paper.tagline_ko));
    var metaRow = el('div', 'yhnp-meta-row');
    metaRow.appendChild(el('span', null, DATA.paper.volume));
    metaRow.appendChild(el('span', null, lang === 'en' ? DATA.paper.date_line_en : DATA.paper.date_line_ko));
    metaRow.appendChild(el('span', null, lang === 'en' ? DATA.paper.price_en : DATA.paper.price_ko));
    mast.appendChild(metaRow);
    paper.appendChild(mast);

    /* 기사 */
    var art = el('article', 'yhnp-article');
    art.appendChild(el('span', 'yhnp-kicker', t(a, 'category', lang)));
    var h2 = el('h2', 'yhnp-headline' + (lang === 'ko' ? ' yhnp-headline--ko' : ''), t(a, 'title', lang));
    art.appendChild(h2);
    art.appendChild(el('p', 'yhnp-deck', t(a, 'deck', lang)));

    var by = el('div', 'yhnp-byline');
    by.appendChild(el('span', null, t(a, 'dateline', lang)));
    by.appendChild(el('span', null, t(a, 'byline', lang)));
    by.appendChild(el('span', null, (lang === 'en' ? 'READING TIME ' : '읽는 시간 ') + Math.round(a.reading_sec / 60 * 10) / 10 + (lang === 'en' ? ' MIN' : '분')));
    art.appendChild(by);

    /* 출처 · 원문 링크 — 요약만 싣고 전문은 매체로 보낸다 */
    if (a.source || a.source_url) {
      var srcBox = el('div', 'yhnp-source');
      srcBox.appendChild(el('span', 'yhnp-source-k', lang === 'en' ? 'SOURCE' : '출처'));
      var sv = el('span', 'yhnp-source-v', (a.source || '') + (a.published ? ' · ' + a.published : ''));
      srcBox.appendChild(sv);
      if (a.source_url) {
        var link = el('a', 'yhnp-link', lang === 'en' ? 'Read the original ↗' : '원문 기사 보기 ↗');
        link.href = a.source_url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.setAttribute('aria-label', (a.source || '') + (lang === 'en' ? ' original article, opens in a new tab' : ' 원문 기사, 새 창에서 열림'));
        srcBox.appendChild(link);
      }
      art.appendChild(srcBox);
    }

    var body = el('div', 'yhnp-body yhnp-sr-host' + (lang === 'ko' ? ' yhnp-body--ko' : ''));
    var paras = a['body_' + lang] || a.body_en;
    for (var i = 0; i < paras.length; i++) body.appendChild(el('p', null, paras[i]));
    art.appendChild(body);

    if (a.pull_quote_en) {
      art.appendChild(el('blockquote', 'yhnp-quote', lang === 'en' ? a.pull_quote_en : (a.pull_quote_ko || a.pull_quote_en)));
    }
    art.appendChild(el('div', 'yhnp-divider', '❖ ❖ ❖'));

    if (a.listen && a.listen.length) {
      var box = el('section', 'yhnp-listen');
      box.appendChild(el('h4', null, lang === 'en' ? 'LISTEN WHILE YOU PRACTISE' : '연습하며 들어볼 곡'));
      var ul = el('ul');
      for (var j = 0; j < a.listen.length; j++) ul.appendChild(el('li', null, a.listen[j]));
      box.appendChild(ul);
      art.appendChild(box);
    }
    paper.appendChild(art);

    var foot = el('footer', 'yhnp-foot');
    foot.appendChild(el('span', null, lang === 'en' ? 'WORLD POP DESK' : '월드팝 데스크'));
    foot.appendChild(el('span', null, lang === 'en' ? 'CONTINUED TOMORROW' : '내일 지면에 계속'));
    foot.appendChild(el('span', null, DATA.paper.volume));
    paper.appendChild(foot);

    var credit = lang === 'en' ? DATA.paper.credit_en : DATA.paper.credit_ko;
    if (credit) paper.appendChild(el('p', 'yhnp-credit', credit));

    /* v8.50 — 기사 읽기 완료 버튼 (누르면 YH STUDIO 점수 획득 연출) */
    var wasRead = readSet().indexOf(a.id) >= 0;
    var already = !!paper.querySelector('.yhnp-donebox');
    if (!already) {
      var doneBox = el('div', 'yhnp-donebox');
      var doneBtn = el('button', 'yhnp-done' + (wasRead ? ' on' : ''),
        lang === 'en' ? 'ARTICLE READ — CLAIM POINTS' : (wasRead ? '기사 읽기 완료' : '기사 읽기 완료 · +3점'));
      doneBtn.type = 'button';
      doneBtn.addEventListener('click', function () {
        var gain = wasRead ? 0 : 3;
        markRead(a.id);
        try { document.dispatchEvent(new CustomEvent('yh:worldpop-read', { detail: { id: a.id } })); } catch (e) { /* noop */ }
        wasRead = true;
        doneBtn.classList.add('on');
        doneBtn.textContent = lang === 'en' ? 'ARTICLE READ' : '기사 읽기 완료';
        try {
          if (window.YHAward && window.YHAward.play) {
            window.YHAward.play({
              points: gain,
              sub: '오늘의 음악 기사 · ' + (t(a, 'title', lang) || '').slice(0, 40),
              tag: '기사 읽기 완료',
              cta: '신문 닫기',
              onDone: function () { closeAll(); }
            });
          } else { closeAll(); }
        } catch (e) { closeAll(); }
      });
      doneBox.appendChild(doneBtn);
      doneBox.appendChild(el('span', 'yhnp-done-note', lang === 'en'
        ? 'Only the first read counts (3 points per article).'
        : '읽은 기사는 처음 한 번만 포인트로 쌓여요 (편당 3점).'));
      paper.appendChild(doneBox);
    }

  }

  /* ---- 열기/닫기 ------------------------------------------------------- */
  var current = null;

  function open(id) {
    var a = article(id);
    if (!a) return;
    closeAll(true);
    STATE.id = a.id;
    current = el('div', 'yhnp-backdrop');
    current.setAttribute('role', 'dialog');
    current.setAttribute('aria-modal', 'true');
    current.setAttribute('aria-label', (STATE.lang === 'en' ? 'World Pop Gazette — today\'s music article' : '월드팝 째즈정 — 오늘의 음악 기사'));
    var paper = el('div', 'yhnp-paper');
    current.appendChild(paper);
    current.addEventListener('click', function (ev) { if (ev.target === current) closeAll(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(current);
    document.body.style.overflow = 'hidden';
    renderPaper(current, a);
    var btn = $('.yhnp-btn', paper);
    if (btn) btn.focus();
  }

  function onKey(ev) { if (ev.key === 'Escape') closeAll(); }

  function closeAll(silent) {
    document.removeEventListener('keydown', onKey);
    if (current && current.parentNode) current.parentNode.removeChild(current);
    current = null;
    document.body.style.overflow = '';
    if (!silent) STATE.id = null;
  }

  /* ---- 카드 목록 ------------------------------------------------------- */
  function renderList(host) {
    if (!DATA) return;
    host.innerHTML = '';
    var wrap = el('div', 'yhnp-list');
    var read = readSet();
    for (var i = 0; i < DATA.articles.length; i++) {
      (function (a) {
        var card = el('button', 'yhnp-card');
        card.type = 'button';
        card.setAttribute('data-read', read.indexOf(a.id) >= 0 ? '1' : '0');
        card.appendChild(el('span', 'k', a.category_ko || a.category_en));
        card.appendChild(el('span', 't', a.title_ko || a.title_en));
        card.appendChild(el('span', 'd', a.deck_ko || a.deck_en));
        /* v9.28 — 목록에는 기사 제목 + 출처만 (요약·날짜 숨김) */
        card.appendChild(el('span', 's', a.source || ''));
        if (a.published) card.appendChild(el('span', 's v928-np-date', ' · ' + a.published));
        card.addEventListener('click', function () { open(a.id); });
        wrap.appendChild(card);
      })(DATA.articles[i]);
    }
    host.appendChild(wrap);
  }

  function setData(json) {
    DATA = json;
    STATE.lang = (json.language && json.language.default) || 'en';
  }

  function boot() {
    if (!DATA) {
      fetch('data/worldpop-newspaper.json').then(function (r) { return r.json(); }).then(function (j) {
        setData(j);
        document.dispatchEvent(new CustomEvent('yh:worldpop-ready'));
      }).catch(function () { /* 오프라인: 인라인 데이터 사용 */ });
    }
  }

  window.YHNewspaper = {
    setData: setData,
    open: open,
    close: closeAll,
    renderList: renderList,
    isOpen: function () { return !!current; },
    get lang() { return STATE.lang; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
