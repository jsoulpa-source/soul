/* ============================================================
   삼국지 만화 — 회차 합치기 (sg-merge.js)
   ------------------------------------------------------------
   · 로컬 episodes-data.js (window.SAMGUKJI) 를 기본으로 두고,
     가족 Firebase 의 samgukji_episodes 노드에 새 회차가 올라오면
     GET 으로 읽어 화수(ep) 순서로 합칩니다.
   · 읽기 전용입니다. 이 파일에는 Firebase 에 쓰는 코드가 없습니다.
   · 회차에 실려 오는 quiz(객관식 문제)도 함께 정리해서 넘겨 줍니다.
   · 인터넷이 없거나 노드가 비어 있어도 로컬 1화는 늘 그대로 보입니다.

   쓰는 쪽:  window.SG_MERGE.episodes() / .cast() / .refresh() / .ready
   데이터가 새로 합쳐지면 document 에 'samgukji:data' 이벤트가 옵니다.
   ============================================================ */
(function (w) {
  'use strict';

  /* 가족 독서 앱이 쓰는 Firebase Realtime Database — 읽기만 합니다. */
  var DB_BASE = 'https://family-a9f01-default-rtdb.asia-southeast1.firebasedatabase.app';
  var DB_PATH = '/family_reading_soul-eden-family/samgukji_episodes.json';
  var REL_BASE = 'samgukji/';   /* 로컬 상대경로 그림은 이 폴더 기준 */

  function str(v) { return v == null ? '' : String(v); }

  function imgSrc(s) {
    var v = str(s).trim();
    if (!v) return '';
    if (/^(https?:|data:|\/)/i.test(v)) return v;
    if (v.indexOf(REL_BASE) === 0) return v;          /* 이미 samgukji/ 로 시작하면 그대로 */
    return REL_BASE + v.replace(/^\.?\//, '');
  }

  function bubbleList(list) {
    if (!Array.isArray(list)) return [];
    var out = [];
    list.forEach(function (b) {
      if (b == null) return;
      if (typeof b === 'string') { if (b.trim()) out.push({ who: '', text: b }); return; }
      var text = str(b.text || b.say || b.line || b.ko || b.caption).trim();
      if (!text) return;
      out.push({
        who: str(b.who || b.name || b.speaker).trim(),
        text: text,
        side: b.side === 'right' ? 'right' : ''
      });
    });
    return out;
  }

  function panelOf(p) {
    if (p == null) return null;
    if (typeof p === 'string') return { img: imgSrc(p), caption: '', bubbles: [], note: '' };
    var img = imgSrc(p.img || p.src || p.url || p.image || p.file || p.panel);
    if (!img) return null;
    return {
      img: img,
      caption: str(p.caption || p.narration || p.desc || p.text || '').trim(),
      bubbles: bubbleList(p.bubbles || p.says || p.lines),
      note: str(p.note || p.tip || '').trim()
    };
  }

  /* 회차에 함께 실려 오는 객관식 퀴즈 — 문제·보기 4개·정답·해설.
     Firebase 는 배열을 {0:{...},1:{...}} 로 줄 때도 있어서 두 모양 다 받습니다. */
  function asList(v) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') {
      return Object.keys(v).sort(function (a, b) { return (Number(a) || 0) - (Number(b) || 0); })
        .map(function (k) { return v[k]; });
    }
    return [];
  }
  function answerIndex(v, options) {
    if (typeof v === 'number' && isFinite(v)) return Math.round(v) | 0;
    var t = str(v).trim();
    if (!t) return -1;
    if (/^[0-9]+$/.test(t)) return parseInt(t, 10) | 0;
    if (/^[A-Da-d]$/.test(t)) return t.toUpperCase().charCodeAt(0) - 65;
    for (var i = 0; i < options.length; i++) if (options[i] === t) return i;
    return -1;
  }
  function quizOf(list) {
    var out = [];
    asList(list).forEach(function (q) {
      if (!q || typeof q !== 'object') return;
      var question = str(q.question || q.q || q.title || q.text).trim();
      var options = asList(q.options || q.choices || q.answers || q.items)
        .map(function (o) { return str(o && typeof o === 'object' ? (o.text || o.label || o.value) : o).trim(); })
        .filter(function (o) { return !!o; });
      if (!question || options.length < 2) return;
      var ai = answerIndex(q.answerIndex != null ? q.answerIndex : (q.answer != null ? q.answer : q.correct), options);
      if (ai < 0 || ai >= options.length) return;
      out.push({
        question: question,
        options: options,
        answerIndex: ai,
        explanation: str(q.explanation || q.explain || q.desc || q.why || q.note).trim()
      });
    });
    return out;
  }

  function episodeOf(v, key) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    var raw = v.panels || v.cuts || v.images || v.frames || v.pages;
    if (!Array.isArray(raw) || !raw.length) return null;
    var panels = [];
    raw.forEach(function (p) { var q = panelOf(p); if (q) panels.push(q); });
    if (!panels.length) return null;
    var no = Number(v.ep || v.no || v.episode || v.num || v.number || str(key).replace(/[^0-9]/g, ''));
    if (!no) no = 0;
    return {
      no: no,
      volume: Number(v.volume || v.vol || 0) || 0,
      arc: str(v.arc || v.volumeLabel || v.book || '').trim(),
      title: str(v.title || (no ? '제' + no + '화' : '삼국지')).trim(),
      subtitle: str(v.subtitle || v.sub || v.teaser || '').trim(),
      date: str(v.date || v.updated || '').trim(),
      minutes: Number(v.minutes || v.min || 0) || 0,
      cover: imgSrc(v.cover || v.coverImg || (v.hero && v.hero.img) || ''),
      panels: panels,
      people: Array.isArray(v.people) ? v.people : [],
      next: (v.next && typeof v.next === 'object') ? v.next : null,
      quiz: quizOf(v.quiz || v.quizzes || v.questions)
    };
  }

  /* Firebase 응답 모양이 배열 · {ep02:{...}} · {2:{...}} · 한 겹 더 들어간 형태 어느 쪽이어도 받습니다. */
  function collect(raw) {
    var out = [];
    function push(v, key) {
      var e = episodeOf(v, key);
      if (e) { out.push(e); return; }
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        Object.keys(v).forEach(function (k) {
          var e2 = episodeOf(v[k], k);
          if (e2) out.push(e2);
        });
      }
    }
    if (Array.isArray(raw)) raw.forEach(function (v, i) { push(v, String(i + 1)); });
    else if (raw && typeof raw === 'object') Object.keys(raw).forEach(function (k) { push(raw[k], k); });
    return out;
  }

  function localData() {
    var d = w.SAMGUKJI;
    if (!d || !Array.isArray(d.episodes)) return { cast: {}, episodes: [] };
    var eps = [];
    d.episodes.forEach(function (e, i) {
      var q = episodeOf(e, String(e && (e.no || i + 1)));
      if (q) { if (!q.no) q.no = i + 1; eps.push(q); }
    });
    return { cast: d.cast || {}, episodes: eps };
  }

  /* 화수 순으로 합칩니다. 같은 화가 양쪽에 있으면 새로 받은 쪽을 씁니다. */
  function mergeEpisodes(base, extra) {
    var map = {}, order = [];
    (base || []).forEach(function (e, i) {
      var no = e.no || (i + 1);
      e.no = no;
      if (!map[no]) order.push(no);
      map[no] = e;
    });
    var maxNo = order.length ? Math.max.apply(null, order) : 0;
    (extra || []).forEach(function (e) {
      var no = e.no || 0;
      if (!no) { maxNo += 1; no = maxNo; e.no = no; }
      if (!map[no]) order.push(no);
      map[no] = e;
    });
    order.sort(function (a, b) { return a - b; });
    return order.map(function (n) { return map[n]; });
  }

  var state = {
    episodes: [],
    cast: {},
    source: 'local',      /* local · firebase */
    fetchedAt: 0,
    error: '',
    ready: false
  };

  function apply(remoteRaw, source, err) {
    var loc = localData();
    state.cast = loc.cast || {};
    state.episodes = mergeEpisodes(loc.episodes, collect(remoteRaw));
    state.source = source;
    state.error = err || '';
    state.ready = true;
    try {
      document.dispatchEvent(new CustomEvent('samgukji:data', { detail: state }));
    } catch (e) { /* 옛 브라우저 */ }
    return state;
  }

  function refresh() {
    if (typeof w.fetch !== 'function') return Promise.resolve(apply(null, 'local', 'no-fetch'));
    return w.fetch(DB_BASE + DB_PATH, { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (raw) {
        state.fetchedAt = Date.now();
        return apply(raw, raw ? 'firebase' : 'local');
      })
      .catch(function (err) {
        state.fetchedAt = Date.now();
        return apply(null, 'local', str(err && err.message || err || 'offline'));
      });
  }

  /* 처음엔 로컬 1화로 바로 그릴 수 있게 두고, 곧이어 Firebase 를 읽습니다. */
  apply(null, 'local');
  var ready = refresh();

  w.SG_MERGE = {
    state: state,
    ready: ready,
    refresh: refresh,
    episodes: function () { return state.episodes; },
    cast: function () { return state.cast; },
    normalize: collect,
    quiz: quizOf,
    merge: mergeEpisodes
  };
})(window);
