/* CHORD PALETTE — storage.js
 * localStorage 상태(진도·연속일수·복습 큐·패턴·습작·로그) + IndexedDB(목소리 녹음 Blob)
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});
  var KEY = 'code-palette-v1';
  var DB_NAME = 'code-palette-db';
  var STORE = 'recordings';

  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function today() { return dateStr(new Date()); }
  function addDays(ds, n) {
    var p = ds.split('-');
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    d.setDate(d.getDate() + n);
    return dateStr(d);
  }
  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
  }

  function defaults() {
    return {
      v: 1,
      completedDays: [],
      lessons: {},
      streak: { count: 0, best: 0, lastDone: null, totalDays: 0 },
      review: [],
      settings: {
        keyRoot: 0, keyMode: 'major', recOnly: true, style: 'block', tempo: 84,
        hideColors: false, metronome: false, bass: false, guitar: false,
        /* v3: 아날로그 공책(notebook) 기본 · 다크 골드(dark) 전환 / 포스트잇 한 줄 설명 / EP·기타 음색 */
        theme: 'notebook', postit: true, timbre: 'ep'
      },
      patterns: [],
      rhythmPatterns: [],
      sketches: [],
      log: []
    };
  }

  var cache = null;

  function load() {
    if (cache) return cache;
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    var d = defaults();
    if (s && typeof s === 'object') {
      Object.keys(d).forEach(function (k) { if (s[k] === undefined || s[k] === null) s[k] = d[k]; });
      Object.keys(d.settings).forEach(function (k) { if (s.settings[k] === undefined) s.settings[k] = d.settings[k]; });
      if (!s.streak) s.streak = d.streak;
      cache = s;
    } else {
      cache = d;
    }
    return cache;
  }

  function save() {
    if (!cache) return;
    if (cache.log && cache.log.length > 240) cache.log = cache.log.slice(-240);
    try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) {}
  }

  function log(type, title, sub) {
    var s = load();
    s.log.push({ ts: Date.now(), type: type, title: title, sub: sub || '' });
    save();
  }

  /* ---------- 연속 일수 ---------- */
  function touchStreak() {
    var s = load();
    var t = today();
    var st = s.streak;
    if (st.lastDone === t) return;
    if (st.lastDone === addDays(t, -1)) st.count = (st.count || 0) + 1;
    else st.count = 1;
    st.totalDays = (st.totalDays || 0) + 1;
    st.best = Math.max(st.best || 0, st.count);
    st.lastDone = t;
    save();
  }

  /* 오늘 기준 불꽃이 살아 있는가 (오늘 또는 어제 완료) */
  function streakAlive() {
    var st = load().streak;
    var t = today();
    return st.lastDone === t || st.lastDone === addDays(t, -1);
  }
  /* 표시용 연속 일수: 하루라도 못 했으면 0 */
  function streakShown() {
    return streakAlive() ? (load().streak.count || 0) : 0;
  }

  /* ---------- 복습 큐 (망각 곡선) ---------- */
  function addWrongToReview(day, qi) {
    var s = load();
    var t = today();
    var found = null;
    for (var i = 0; i < s.review.length; i++) {
      if (s.review[i].day === day && s.review[i].qi === qi) { found = s.review[i]; break; }
    }
    if (found) { found.due = addDays(t, 1); found.streak = 0; }
    else s.review.push({ day: day, qi: qi, due: addDays(t, 1), streak: 0, added: t });
    save();
  }
  function dueReview() {
    var s = load();
    var t = today();
    return s.review.filter(function (r) { return r.due <= t; });
  }
  function reviewAnswer(item, correct) {
    var s = load();
    var t = today();
    var idx = -1;
    for (var i = 0; i < s.review.length; i++) {
      if (s.review[i].day === item.day && s.review[i].qi === item.qi) { idx = i; break; }
    }
    if (idx < 0) return;
    var r = s.review[idx];
    if (correct) {
      r.streak = (r.streak || 0) + 1;
      if (r.streak >= 2) s.review.splice(idx, 1);          /* 두 번 연속 맞히면 졸업 */
      else r.due = addDays(t, 2);
    } else {
      r.streak = 0;
      r.due = addDays(t, 1);
    }
    save();
  }

  /* ---------- 진도 ---------- */
  function currentDay() {
    var s = load();
    for (var d = 1; d <= 30; d++) if (s.completedDays.indexOf(d) < 0) return d;
    return 30;
  }
  function isCompleted(day) { return load().completedDays.indexOf(day) >= 0; }
  function isUnlocked(day) { return day === 1 || isCompleted(day) || day <= currentDay(); }
  function completedCount() { return load().completedDays.length; }

  function completeLesson(day, correct, total) {
    var s = load();
    var first = s.completedDays.indexOf(day) < 0;
    if (first) s.completedDays.push(day);
    s.completedDays.sort(function (a, b) { return a - b; });
    s.lessons[String(day)] = { completedAt: Date.now(), correct: correct, total: total, times: ((s.lessons[String(day)] || {}).times || 0) + 1 };
    touchStreak();
    if (first) log('lesson', day + '일차 완료', '퀴즈 ' + correct + '/' + total);
    save();
    return first;
  }

  /* ---------- 목소리 녹음 (IndexedDB) ---------- */
  var dbP = null;
  function openDB() {
    if (dbP) return dbP;
    dbP = new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no-indexeddb')); return; }
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbP;
  }
  function putRecording(id, blob) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(blob, id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function getRecording(id) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, 'readonly');
        var rq = tx.objectStore(STORE).get(id);
        rq.onsuccess = function () { resolve(rq.result || null); };
        rq.onerror = function () { reject(rq.error); };
      });
    });
  }
  function deleteRecording(id) {
    return openDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { resolve(false); };
      });
    }).catch(function () {});
  }

  CP.Store = {
    load: load, save: save, log: log,
    today: today, dateStr: dateStr, addDays: addDays, uid: uid,
    touchStreak: touchStreak, streakAlive: streakAlive, streakShown: streakShown,
    addWrongToReview: addWrongToReview, dueReview: dueReview, reviewAnswer: reviewAnswer,
    currentDay: currentDay, isCompleted: isCompleted, isUnlocked: isUnlocked, completedCount: completedCount,
    completeLesson: completeLesson,
    putRecording: putRecording, getRecording: getRecording, deleteRecording: deleteRecording
  };
})();
