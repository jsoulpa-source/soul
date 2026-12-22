/* ==========================================================================
   v8.62 · 🎵 메인 무대 배경음 — 작곡 체험에서 만든 내 곡 (기본값 OFF)
   --------------------------------------------------------------------------
   정현호 님 요청: "작곡 체험에서 만든 곡을 메인 무대 배경음으로 틀 수 있게"
   · v8.61 에서 무대의 🔇/🔊 보컬 토글을 빼면서 "v8.62 에서 자작곡 배경음 토글로
     이어받는다"고 정해 둔 자리다.
   · 홈 무대 왼쪽 아래 작은 토글. 누르면 저장한 완성곡(yhSong862)을 렌더해 반복 재생.
   · 기본 OFF — 켠 상태만 기억한다(yhBgm862=1).
   ========================================================================== */
(function () {
  'use strict';
  if (window.YH862HOME) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ON = false;
  var AUD = null;
  var URL_ = null;
  var RENDERING = false;

  var ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M9.2 17.4V6.4l7.6-1.7v10.6"/><circle cx="6.9" cy="16.6" r="2.2"/><circle cx="14.5" cy="14.6" r="2.2"/></svg>';

  function saved() {
    try { return JSON.parse(localStorage.getItem('yhSong862') || 'null'); } catch (e) { return null; }
  }
  function toast(msg) {
    if (window.YH862Toast) { try { window.YH862Toast(msg); return; } catch (e) { /* noop */ } }
    if (window.toast) { try { window.toast(msg); return; } catch (e) { /* noop */ } }
  }

  function build() {
    /* v9.31 — 정현호 님: 「내 곡 배경음」 기능 자체를 없앰 (버튼·동작 제거, 코드는 보존) */
    return;
    var stage = $('#hmStage');
    if (!stage || $('#v862BgmBtn')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'v862-bgm';
    b.id = 'v862BgmBtn';
    b.setAttribute('aria-pressed', 'false');
    b.style.left = '7px';
    b.style.right = 'auto';
    b.style.top = 'auto';
    b.style.bottom = '7px';
    b.innerHTML = ICO + '<span>내 곡</span>';
    var s = saved();
    /* v8.82 — 빈 상태에서도 누를 수 있게 (누르면 「내 곡」 안내를 띄운다) */
    if (!s) { b.classList.add('empty'); b.title = '아직 저장한 곡이 없어요 — 누르면 안내를 볼 수 있어요'; }
    stage.appendChild(b);
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      toggle();
    });
  }

  async function play() {
    return false;   /* v9.31 — 「내 곡 배경음」 기능 제거 */
    var s = saved();
    if (!s || !s.song) { toast('🎼 작곡 체험 4단계에서 완성곡을 저장해 주세요'); return false; }
    var api = window.YH862C;
    if (!api || !api.renderState) { toast('작곡 화면을 한 번 열면 쓸 수 있어요'); return false; }
    if (RENDERING) return false;
    RENDERING = true;
    try {
      var buf = await api.renderState(s.song, { guide: true });
      if (URL_) { try { URL.revokeObjectURL(URL_); } catch (e) { /* noop */ } }
      URL_ = URL.createObjectURL(wavBlob(buf));
      AUD = new Audio(URL_);
      AUD.loop = true;
      AUD.volume = 0.34;
      var p = AUD.play();
      if (p && p.catch) p.catch(function () { toast('한 번 더 눌러 주세요'); });
      ON = true;
      paint();
      return true;
    } catch (e) {
      toast('배경음을 만들지 못했어요');
      return false;
    } finally { RENDERING = false; }
  }
  function stop() {
    ON = false;
    if (AUD) { try { AUD.pause(); } catch (e) { /* noop */ } AUD = null; }
    paint();
  }
  function toggle() {
    if (ON) { stop(); try { localStorage.setItem('yhBgm862', '0'); } catch (e) { /* noop */ } return; }
    play().then(function (ok) { if (ok) { try { localStorage.setItem('yhBgm862', '1'); } catch (e) { /* noop */ } } });
  }
  function paint() {
    var b = $('#v862BgmBtn');
    if (!b) return;
    b.classList.toggle('on', ON);
    b.setAttribute('aria-pressed', ON ? 'true' : 'false');
    var t = b.querySelector('span');
    if (t) t.textContent = ON ? '내 곡 ON' : '내 곡';
  }
  function wavBlob(buf) {
    var chs = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate;
    var bytes = 44 + n * chs * 2, ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    function str(off, s) { for (var i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); }
    str(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); str(8, 'WAVEfmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, chs, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * chs * 2, true);
    dv.setUint16(32, chs * 2, true); dv.setUint16(34, 16, true);
    str(36, 'data'); dv.setUint32(40, n * chs * 2, true);
    var data = [];
    for (var c = 0; c < chs; c++) data.push(buf.getChannelData(c));
    var off = 44;
    for (var i = 0; i < n; i++) {
      for (var c2 = 0; c2 < chs; c2++) {
        var v = Math.max(-1, Math.min(1, data[c2][i]));
        dv.setInt16(off, v < 0 ? v * 0x8000 : v * 0x7FFF, true);
        off += 2;
      }
    }
    return new Blob([ab], { type: 'audio/wav' });
  }

  function boot() {
    build();
    setInterval(build, 1500);
    /* 저장된 곡이 생기면 토글을 살린다 */
    setInterval(function () {
      var b = $('#v862BgmBtn');
      if (!b) return;
      var has = !!saved();
      b.classList.toggle('empty', !has);
      if (!has && ON) stop();
    }, 2500);
  }
  window.YH862HOME = {
    refresh: function () { var b = $('#v862BgmBtn'); if (b) b.classList.toggle('empty', !saved()); },
    on: function () { return ON; },
    start: play, stop: stop, toggle: toggle
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
