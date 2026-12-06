#!/usr/bin/env python3
"""v8.17 패처 — vocal-player/index.html 에 테마 토글 · 앨범 자켓 개선 · 연구실 뒤로가기/자동 열기 패치를 넣는다.
여러 번 실행해도 같은 결과가 되도록 표식(v8.17)으로 검사한다."""
import json, re, sys

SRC = sys.argv[1] if len(sys.argv) > 1 else 'soul-v817/vocal-player/index.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else SRC

s = open(SRC, encoding='utf-8').read()
if 'v817-vip' in s:
    print('already patched – nothing to do')
    sys.exit(0)

vip_css = open('work/vip817.css', encoding='utf-8').read()
lab_css = open('work/lab_vip.css', encoding='utf-8').read()
lab_js = open('work/lab817.js', encoding='utf-8').read()

def rep(old, new, count=1, label=''):
    global s
    n = s.count(old)
    if n < count:
        raise SystemExit(f'[FAIL] {label}: pattern not found ({n}) -> {old[:80]!r}')
    s = s.replace(old, new, count)
    print(f'  ✓ {label}')

# ---------------------------------------------------------------- 1. head: 테마 부트 + VIP CSS
THEME_BOOT = '''<script>/* v817-vip · 첫 화면부터 테마가 맞게 */try{if(localStorage.getItem('yh-theme')==='vip')document.documentElement.setAttribute('data-theme','vip');}catch(e){}</script>
<style id="vipTheme">
''' + vip_css + '''
</style>
'''
rep('</head>', THEME_BOOT + '</head>', 1, 'head 테마 스크립트/CSS')

# ---------------------------------------------------------------- 2. meta build
rep('<meta name="build" content="vocal-player-v7.5-2026-12-01-focus-shop">',
    '<meta name="build" content="v8.17-2026-12-05-vip-theme-cover">', 1, 'build meta')

# ---------------------------------------------------------------- 3. 홈 우측 상단 테마 토글
rep('''  <div class="hm-in">

   <div class="hm-id" id="hmHero">''',
    '''  <div class="hm-in">

   <button class="theme-tog" id="themeTog" type="button" aria-pressed="false" aria-label="VIP 다크 테마로 바꾸기">
     <span class="tt-ico" aria-hidden="true">🌙</span><span class="tt-tx">VIP</span>
   </button>

   <div class="hm-id" id="hmHero">''', 1, '홈 테마 토글 버튼')

# ---------------------------------------------------------------- 4. 자켓: 아트워크/글자 접기
rep('''      <div class="pd-sec">
        <b>🖼 배경 아트워크</b>''',
    '''      <div class="pd-sec pd-acc" id="pdAccArt" data-open="1">
        <button class="pd-acc-h" id="pdAccArtH" type="button" aria-expanded="true" aria-controls="pdAccArtB">
          <b>🖼 배경 아트워크</b><i class="pd-acc-c" aria-hidden="true">⌃</i>
        </button>
        <div class="pd-acc-b" id="pdAccArtB">''', 1, '자켓 · 아트워크 접기 머리')

rep('''        <div class="pd-note">💡 원하시는 그림이 있다면 AI로 이미지를 먼저 그려 파일로 저장한 뒤, 위 <b>📷 내 사진 올리기</b>로 불러와서 제목·가수를 앉혀 보세요!</div>
      </div>
      <div class="pd-sec">
        <b>✍️ 제목 &amp; 가수</b>''',
    '''        <div class="pd-note">💡 원하시는 그림이 있다면 AI로 이미지를 먼저 그려 파일로 저장한 뒤, 위 <b>📷 내 사진 올리기</b>로 불러와서 제목·가수를 앉혀 보세요!</div>
        </div>
      </div>
      <div class="pd-sec pd-acc" id="pdAccText" data-open="1">
        <button class="pd-acc-h" id="pdAccTextH" type="button" aria-expanded="true" aria-controls="pdAccTextB">
          <b>✍️ 제목 &amp; 가수</b><i class="pd-acc-c" aria-hidden="true">⌃</i>
        </button>
        <div class="pd-acc-b" id="pdAccTextB">''', 1, '자켓 · 글자 접기 머리')

# ---------------------------------------------------------------- 5. 자켓: 제목/가수 색·크기 따로
rep('''          <input type="color" id="pdColor" value="#ffffff" aria-label="글자 색">
        </div>
        <div class="pd-slider"><div class="lab">제목 크기<em id="pdTitleSizeVal">72</em></div><input id="pdTitleSize" type="range" min="30" max="130" value="72"></div>
        <div class="pd-slider"><div class="lab">회전<em id="pdRotVal">0°</em></div><input id="pdRot" type="range" min="-25" max="25" value="0"></div>''',
    '''          <input type="color" id="pdColor" value="#ffffff" aria-label="글자 색" hidden tabindex="-1" aria-hidden="true">
        </div>
        <div class="pd-colorrow">
          <label class="pd-colbtn" for="pdTitleColor"><span>제목 색</span><input type="color" id="pdTitleColor" value="#ffffff" aria-label="제목 색"></label>
          <label class="pd-colbtn" for="pdArtistColor"><span>가수 색</span><input type="color" id="pdArtistColor" value="#ffffff" aria-label="가수 색"></label>
        </div>
        <div class="pd-slider"><div class="lab">제목 크기<em id="pdTitleSizeVal">72</em></div><input id="pdTitleSize" type="range" min="30" max="130" value="72"></div>
        <div class="pd-slider"><div class="lab">가수 크기<em id="pdArtistSizeVal">30</em></div><input id="pdArtistSize" type="range" min="16" max="110" value="30"></div>
        <div class="pd-slider"><div class="lab">회전<em id="pdRotVal">0°</em></div><input id="pdRot" type="range" min="-25" max="25" value="0"></div>''', 1, '자켓 · 색/크기 개별 컨트롤')

rep('''        <div class="pd-row">
          <button class="pd-btn on" id="pdShadow" type="button">그림자 ON</button>
          <button class="pd-btn" id="pdLayout" type="button">위치 정리</button>
        </div>
      </div>''',
    '''        <div class="pd-row">
          <button class="pd-btn on" id="pdShadow" type="button">그림자 ON</button>
          <button class="pd-btn" id="pdLayout" type="button">위치 정리</button>
        </div>
        </div>
      </div>''', 1, '자켓 · 글자 영역 닫기')

# ---------------------------------------------------------------- 6. drawText — 제목/가수 각각
rep('''  function drawText(g, S) {
    const font = ($('#pdFont') || {}).value || '"Nanum Pen Script"';
    const color = ($('#pdColor') || {}).value || '#ffffff';
    const size = val('pdTitleSize') || 72;''',
    '''  function drawText(g, S) {
    const font = ($('#pdFont') || {}).value || '"Nanum Pen Script"';
    /* v8.17 — 제목·가수 색과 크기를 따로 */
    const tColor = ($('#pdTitleColor') || {}).value || ($('#pdColor') || {}).value || '#ffffff';
    const aColor = ($('#pdArtistColor') || {}).value || tColor;
    const color = tColor;
    const size = val('pdTitleSize') || 72;
    const aSize = val('pdArtistSize') || Math.max(20, Math.round(size * 0.42));''', 1, 'drawText · 색/크기 변수')

rep('''    const put = (txt, pos, px, weight) => {''',
    '''    const put = (txt, pos, px, weight, ink) => {''', 1, 'drawText · put 시그니처')

rep('''      g.fillStyle = color; g.fillText(txt, 0, 0);''',
    '''      g.fillStyle = ink || color; g.fillText(txt, 0, 0);''', 1, 'drawText · put 색')

rep('''    put(title, PD.titlePos, size, 700);
    put(artist, PD.artistPos, Math.max(20, size * 0.42), 600);''',
    '''    put(title, PD.titlePos, size, 700, tColor);
    put(artist, PD.artistPos, aSize, 600, aColor);''', 1, 'drawText · 그리기 호출')

# ---------------------------------------------------------------- 7. 자켓 이벤트
rep('''    ['pdTitle', 'pdArtist', 'pdFont', 'pdColor'].forEach(id => {
      const el = $('#' + id);
      if (el) el.addEventListener('input', () => drawCover());
    });
    ['pdTitleSize', 'pdRot'].forEach(id => {''',
    '''    ['pdTitle', 'pdArtist', 'pdFont', 'pdColor', 'pdTitleColor', 'pdArtistColor'].forEach(id => {
      const el = $('#' + id);
      if (el) { el.addEventListener('input', () => { try { mirrorCoverColor(); } catch (e) {} drawCover(); }); }
    });
    ['pdTitleSize', 'pdArtistSize', 'pdRot'].forEach(id => {''', 1, '자켓 · 이벤트 목록')

# ---------------------------------------------------------------- 8. 안내 문구(히든바) — 아트워크 접기 안내
rep('''        <div class="pd-hintbar">제목·가수를 커버 위에서 끌어 옮겨 보세요</div>''',
    '''        <div class="pd-hintbar">제목·가수를 커버 위에서 끌어 옮겨 보세요</div>
        <div class="pd-pin">📌 미리보기는 화면 위에 붙어 있어요</div>''', 1, '자켓 · 미리보기 안내')

# ---------------------------------------------------------------- 9. 연구실: srcdoc 에 패치 주입 + 자동 열기 + 뒤로가기
LAB_PATCH = '<style id="labVip817">' + lab_css + '</style>\n<script id="labPatch817">' + lab_js + '</script>'
LAB_PATCH_JS = json.dumps(LAB_PATCH, ensure_ascii=False).replace('</', '<\\/')
rep('''  function openLab(html){
    closeModal();
    const w = $('#labw'); if (!w) return;''',
    '''  function openLab(html){
    closeModal();
    const w = $('#labw'); if (!w) return;
    if (window.__LAB817PATCH) html = html + window.__LAB817PATCH;''', 1, 'openLab · 패치 주입')

rep('''    f.srcdoc = html;
    w.classList.add('on');
    document.body.style.overflow = 'hidden';
  }''',
    '''    f.srcdoc = html;
    w.classList.add('on');
    document.body.style.overflow = 'hidden';
    /* v8.17 — 뒤로가기 한 번이면 연구실이 닫힌다 */
    try { if (!labPushed) { history.pushState({ yhLab: 1 }, ''); labPushed = true; } } catch (e) { /* noop */ }
  }''', 1, 'openLab · 히스토리')

rep('''  function closeLab(){
    const w = $('#labw'); if (w) w.classList.remove('on');''',
    '''  function closeLab(){
    const w = $('#labw'); if (w) w.classList.remove('on');
    if (labPushed) { labPushed = false; try { history.back(); } catch (e) { /* noop */ } }''', 1, 'closeLab · 히스토리 플래그')

# unlock(): 저장된 키 저장 + 다음부터 자동
rep('''      const key = await derive(pw);
      const html = await decryptWith(key);
      openLab(html);
      say('');''',
    '''      const key = await derive(pw);
      const html = await decryptWith(key);
      try { localStorage.setItem('yh-lab-key', b64e(await crypto.subtle.exportKey('raw', key))); } catch (e) { /* 기억 못 해도 열린다 */ }
      openLab(html);
      say('');''', 1, 'unlock · 키 기억')

rep('''  function openModal(){
    const m = $('#labm'); if (!m) return;
    const h = $('#labHint'); if (h) h.classList.remove('on');
    m.classList.add('on'); say('');''',
    '''  async function autoUnlock(){
    let stored = null;
    try { stored = localStorage.getItem('yh-lab-key'); } catch (e) { /* noop */ }
    if (!stored) return false;
    try {
      const key = await crypto.subtle.importKey('raw', b64d(stored), 'AES-GCM', true, ['decrypt']);
      const html = await decryptWith(key);
      openLab(html);
      return true;
    } catch (e) {
      try { localStorage.removeItem('yh-lab-key'); } catch (_) { /* noop */ }
      return false;
    }
  }
  async function openLabSmart(){
    if (await autoUnlock()) return;      /* v8.17 — 한 번 넣은 코드는 이 기기에서 기억 */
    openModal();
  }
  function openModal(){
    const m = $('#labm'); if (!m) return;
    const h = $('#labHint'); if (h) h.classList.remove('on');
    m.classList.add('on'); say('');''', 1, 'openModal · 자동 열기 함수')

rep('''    if (taps >= 5){ taps = 0; openModal(); }''',
    '''    if (taps >= 5){ taps = 0; openLabSmart(); }''', 1, '5번 두드림 → 자동 열기')

rep('''      if (window.__LABAPP && __LABAPP.openModal) { __LABAPP.openModal(); return; }''',
    '''      if (window.__LABAPP && __LABAPP.openMed) { __LABAPP.openMed(); return; }''', 1, '타일 → 자동 열기')

rep('''    if ((new URLSearchParams(location.search).get('lab') || '') === '1') setTimeout(openModal, 320);''',
    '''    if ((new URLSearchParams(location.search).get('lab') || '') === '1') setTimeout(openLabSmart, 320);''', 1, '?lab=1 → 자동 열기')

# __LABAPP 공개 API 에 openMed 추가
rep('''    openModal, closeModal, unlock, closeLab,''',
    '''    openModal, closeModal, unlock, closeLab,
    openMed: () => openLabSmart(),''', 1, '__LABAPP · openMed')

# b64e 헬퍼 (키 내보내기)
rep("""  const b64d = s => { const bin = atob(s), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };""",
    """  const b64d = s => { const bin = atob(s), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
  const b64e = buf => { const b = new Uint8Array(buf); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };""", 1, 'b64e 헬퍼')

# ---------------------------------------------------------------- 10. 스크립트: 테마 토글 · 자켓 보조 · 연구실 히스토리
NEW_JS = r'''
<!-- ===================== v8.17 · 테마 토글 · 자켓 보조 ===================== -->
<script>
/* =====================================================================
   v8.17 · ☀️ 라이트 ↔ 🌙 VIP 테마 (localStorage 'yh-theme')
   · 토글은 홈 우측 상단 · 연구실 iframe 에도 같은 값이 전달된다
   ===================================================================== */
(function () {
  var KEY = 'yh-theme';
  function cur() { try { return localStorage.getItem(KEY) === 'vip' ? 'vip' : 'light'; } catch (e) { return 'light'; } }
  function paint() {
    var v = cur();
    document.documentElement.setAttribute('data-theme', v);
    var b = document.getElementById('themeTog');
    if (b) {
      b.setAttribute('aria-pressed', v === 'vip' ? 'true' : 'false');
      b.setAttribute('aria-label', v === 'vip' ? '밝은 톤으로 바꾸기' : 'VIP 다크 테마로 바꾸기');
      var i = b.querySelector('.tt-ico'), t = b.querySelector('.tt-tx');
      if (i) i.textContent = v === 'vip' ? '☀️' : '🌙';
      if (t) t.textContent = v === 'vip' ? '라이트' : 'VIP';
    }
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', v === 'vip' ? '#0d0a1e' : '#f7f5fc');
    /* 연구실 iframe 에 바로 알려 준다 */
    try {
      var f = document.getElementById('labFrame');
      if (f && f.contentWindow) f.contentWindow.postMessage({ type: 'yh-theme', theme: v }, '*');
    } catch (e) { /* noop */ }
  }
  function set(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* noop */ }
    paint();
  }
  window.__YH_THEME = { get: cur, set: set, paint: paint };
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('#themeTog') : null;
    if (!b) return;
    set(cur() === 'vip' ? 'light' : 'vip');
  }, true);
  window.addEventListener('storage', function (e) { if (!e || e.key === KEY) paint(); });
  paint();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
})();
</script>

<script>
/* =====================================================================
   v8.17 · 🎨 자켓 — 아트워크/글자 접기 · 색 스와치 미러 · 미리보기 고정
   ===================================================================== */
(function () {
  function $(s) { return document.querySelector(s); }
  function openAcc(el, on) {
    if (!el) return;
    el.setAttribute('data-open', on ? '1' : '0');
    var head = el.querySelector('.pd-acc-h');
    var body = el.querySelector('.pd-acc-b');
    if (head) head.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (body) body.hidden = !on;
    var c = el.querySelector('.pd-acc-c');
    if (c) c.textContent = on ? '⌃' : '⌄';
  }
  function wire() {
    ['#pdAccArt', '#pdAccText'].forEach(function (sel) {
      var el = $(sel);
      if (!el || el.getAttribute('data-v817') === '1') return;
      el.setAttribute('data-v817', '1');
      var head = el.querySelector('.pd-acc-h');
      if (head) head.addEventListener('click', function () {
        openAcc(el, el.getAttribute('data-open') !== '1');
      });
      openAcc(el, el.getAttribute('data-open') !== '0');
    });
  }
  /* 옛 코드(#pdColor)와 새 스와치를 같은 값으로 유지 */
  window.mirrorCoverColor = function () {
    var t = $('#pdTitleColor');
    var old = $('#pdColor');
    if (t && old) old.value = t.value;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire);
  else wire();
  document.addEventListener('click', function (e) {
    if (e.target && e.target.closest && e.target.closest('#pdPickCover, #pdCoverStudio')) setTimeout(wire, 60);
  }, true);
})();
</script>
'''
rep('</body>', NEW_JS + '\n</body>', 1, 'v8.17 스크립트 블록')

# ---------------------------------------------------------------- 11. 새 UI CSS
UI_CSS = '''<style id="v817ui">
/* ===== v8.17 · 테마 토글 · 자켓 접기 · 둥근 색상 사각형 ===== */
.hm-in{position:relative}
.theme-tog{position:absolute; top:-6px; right:0; z-index:6; display:inline-flex; align-items:center; gap:5px;
  padding:6px 11px; border-radius:999px; font-size:10.5px; font-weight:900; letter-spacing:.01em;
  color:#5b21b6; background:rgba(255,255,255,.82); border:1px solid #e3d6fa;
  box-shadow:0 8px 18px -14px rgba(60,30,120,.9), inset 0 1px 0 #fff; backdrop-filter:blur(6px)}
.theme-tog .tt-ico{font-size:12px}
.theme-tog:active{transform:scale(.96)}
html[data-theme="vip"] .theme-tog{color:#f2d488; background:rgba(28,21,56,.88); border-color:rgba(242,212,136,.42);
  box-shadow:0 10px 22px -16px #000, inset 0 1px 0 rgba(255,255,255,.08)}

/* 자켓 미리보기 — 스크롤해도 위에 붙어 있게 */
#pdCoverStudio .pd-canvas-wrap{position:sticky; top:0; z-index:4; padding-top:2px;
  background:linear-gradient(180deg, var(--bg, #fbf9ff) 78%, rgba(251,249,255,0) 100%)}
html[data-theme="vip"] #pdCoverStudio .pd-canvas-wrap{background:linear-gradient(180deg, #12102a 78%, rgba(18,16,42,0) 100%)}
#pdCoverStudio .pd-canvas-wrap canvas{display:block; width:100%; height:auto; border-radius:16px;
  box-shadow:0 16px 32px -22px rgba(40,20,90,.9)}
.pd-pin{font-size:9.5px; font-weight:800; color:var(--dim, #9a92b5); text-align:center; margin-top:4px}

/* 아트워크 / 글자 접기 */
.pd-acc{padding-top:8px}
.pd-acc-h{display:flex; align-items:center; gap:8px; width:100%; text-align:left; padding:9px 11px;
  border-radius:14px; border:1px solid #e6d9f9; background:linear-gradient(150deg,#fbf7ff,#f4ecff)}
.pd-acc-h b{font-size:12.5px; font-weight:900; color:#5b21b6}
.pd-acc-h .pd-acc-c{margin-left:auto; font-style:normal; font-size:12px; font-weight:900; color:#8b7aa8}
.pd-acc[data-open="0"] .pd-acc-h{border-color:#e6d9f9}
.pd-acc-b{padding-top:9px; display:flex; flex-direction:column; gap:9px}
.pd-acc-b[hidden]{display:none !important}
html[data-theme="vip"] .pd-acc-h{background:linear-gradient(150deg,#1d1640,#191338); border-color:#33285e}
html[data-theme="vip"] .pd-acc-h b{color:#f2d488}
html[data-theme="vip"] .pd-acc-h .pd-acc-c{color:#b9aede}

/* 색상 고르는 사각형 — 둥근 사각형 */
.pd-colorrow{display:flex; gap:8px}
.pd-colbtn{flex:1; display:flex; align-items:center; gap:8px; padding:7px 9px; border-radius:14px;
  border:1px solid #e6d9f9; background:#fbf8ff; font-size:11px; font-weight:900; color:#5b21b6}
.pd-colbtn span{flex:1}
input[type="color"]{-webkit-appearance:none; appearance:none; width:34px; height:34px; padding:0; border:0;
  background:transparent; border-radius:11px; overflow:hidden; cursor:pointer}
input[type="color"]::-webkit-color-swatch-wrapper{padding:0}
input[type="color"]::-webkit-color-swatch{border:1.5px solid #d9c9f5; border-radius:11px}
input[type="color"]::-moz-color-swatch{border:1.5px solid #d9c9f5; border-radius:11px}
html[data-theme="vip"] .pd-colbtn{background:#1b1440; border-color:#33285e; color:#e6dbff}
html[data-theme="vip"] input[type="color"]::-webkit-color-swatch{border-color:#5a4a8f}
</style>
'''
rep('</head>', UI_CSS + '</head>', 1, 'v8.17 UI CSS')

# ---------------------------------------------------------------- 12. labFrame 패치 문자열 (자동 열기용)
rep('''  const P = window.__YH_LAB_V63 || window.__YH_LAB_V61;''',
    '''  const P = window.__YH_LAB_V63 || window.__YH_LAB_V61;
  var labPushed = false;
  window.__LAB817PATCH = ''' + LAB_PATCH_JS + ''';
  /* v8.17 — 안드로이드 뒤로가기: 연구실이 열려 있으면 닫기 */
  window.addEventListener('popstate', function () {
    var w = $('#labw');
    if (w && w.classList.contains('on')) { labPushed = false; closeLab(); }
  });''', 1, '연구실 패치 문자열 · popstate')

open(OUT, 'w', encoding='utf-8').write(s)
print('wrote', OUT, len(s))
