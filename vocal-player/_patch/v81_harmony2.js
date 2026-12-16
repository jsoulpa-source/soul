/* =====================================================================
   v8.1 · 🎶 화음 — 📖 더 깊이 알기 (이론은 팝업에만, 화면은 연습만)
   · 지금 단계에 맞는 설명이 열린다 · 뽀용~ 스프링 팝업 (소리 없음)
   ===================================================================== */
(function () {
  'use strict';

  var COMMON =
    '<div class="rt-info-card"><b>화음은 — 기준음 위에 다른 음을 얹는 것</b>' +
    '<p>같은 멜로디라도 <b>어떤 간격으로 얹느냐</b>에 따라 기분이 완전히 달라져요. ' +
    '아래 카드를 누르면 지금 기준음 위에 그 간격이 바로 울려요.</p></div>' +
    '<div class="hx-concepts" role="group" aria-label="화음 개념 — 누르면 소리">' +
    '<button class="cp" type="button" data-cp="4" data-nopop><b>장3도</b><span>밝고 달콤</span><em>+4반음</em></button>' +
    '<button class="cp" type="button" data-cp="3" data-nopop><b>단3도</b><span>쓸쓸·슬픔</span><em>+3반음</em></button>' +
    '<button class="cp" type="button" data-cp="7" data-nopop><b>완전5도</b><span>단단한 기둥</span><em>+7반음</em></button>' +
    '<button class="cp" type="button" data-cp="11" data-nopop><b>7th</b><span>세련·몽글</span><em>+10/11</em></button>' +
    '<button class="cp" type="button" data-cp="14" data-nopop><b>9th</b><span>풍성·세련</span><em>+14반음</em></button>' +
    '</div>' +
    '<div class="hx-cpnote" id="hxCpNote">카드를 누르면 <b>기준음 → 그 간격</b> 순서로 울려요.</div>' +
    '<div class="hx-defcard">' +
    '<div class="dc-h">🎵 화음 한눈에 — 무엇을 왜 쓸까?</div>' +
    '<div class="dc-row"><b>장3도 <i>+4</i></b><span>밝고 달콤한 <em>‘행복’</em> — 팝·발라드 코러스의 기본</span></div>' +
    '<div class="dc-row"><b>단3도 <i>+3</i></b><span>쓸쓸하고 여린 <em>‘슬픔’</em> — 발라드·R&amp;B 감성</span></div>' +
    '<div class="dc-row"><b>완전5도 <i>+7</i></b><span>흐트러지지 않는 <em>단단한 기둥</em> — 록·코러스 마무리</span></div>' +
    '<div class="dc-row"><b>7th <i>+10/11</i></b><span>세련되고 <em>몽글몽글</em> — 재즈·R&amp;B·시티팝</span></div>' +
    '<div class="dc-row"><b>9th <i>+14</i></b><span>공간이 넓어지는 <em>풍성함</em> — 최신 팝·발라드 텐션</span></div>' +
    '<div class="dc-foot">도(반음)는 <b>건반 한 칸</b>이에요. 3도=3~4칸, 5도=7칸, 9th=14칸 위.</div>' +
    '</div>';

  var STEP = {
    1: {
      name: '기준음 잡기',
      body: '<div class="rt-info-card"><b>1단계 — 기준음(유니즌)</b>' +
        '<p>기준음 하나를 정해 두고 <b>같은 음</b>을 내는 연습이에요. 모든 화음은 여기서 출발해요. ' +
        '초록불이 켜지면 딱 맞은 것 — ±센트가 좁을수록 귀가 정확해진 거예요.</p>' +
        '<p>키를 내리면 더 편하게, 올리면 더 조여요. 목이 편한 키에서 시작해 보세요.</p></div>'
    },
    2: {
      name: '3도 · 5도 화음',
      body: '<div class="rt-info-card"><b>2단계 — 원음에 안 휩쓸리기</b>' +
        '<p>기준음이 계속 울리면 목이 자연스럽게 <b>원음으로 끌려가요</b>. 그걸 버티는 게 이 단계의 전부예요. ' +
        '‘원음만 들으며 버티기’를 켜고 <b>3도 위</b>에 올라타 보세요.</p>' +
        '<p>상행(도→미)으로 익힌 뒤 <b>하행(미→도)</b>으로 내려오면 실제 곡에서 쓰는 형태가 돼요.</p></div>'
    },
    3: {
      name: '코드 쌓기',
      body: '<div class="rt-info-card"><b>3단계 — 3화음에서 7th · 9th로</b>' +
        '<p>구성음이 하나씩 쌓이면 코드가 돼요. Major(1·3·5)를 먼저 완성하고, 익숙해지면 Maj7 · m7 · add9로 늘려 가요.</p>' +
        '<p><b>차례로 쌓기</b>로 각 음의 자리를 귀에 넣고, <b>동시에 울리기</b>로 화음의 색을 들어 보세요.</p></div>'
    },
    4: {
      name: '실전 화음',
      body: '<div class="rt-info-card"><b>4단계 — 4마디 반주 위에서</b>' +
        '<p>① 장르·BPM을 고르고 → ② 4마디 코드 진행을 확인하고 → ③ 반주를 켜요. ' +
        '반주가 돌면 <b>3도·5도·7th 아무거나</b> 얹어도 화음이 돼요.</p>' +
        '<p>마이크가 켜져 있으면 내 화음이 반주 위에 겹쳐 들려요. 녹음해서 다시 들어 보면 어디서 흔들렸는지 바로 보여요.</p></div>'
    },
    5: {
      name: '멜리즈마',
      body: '<div class="rt-info-card"><b>5단계 — 애드리브 · 런</b>' +
        '<p>한 음을 길게 끄는 대신 <b>여러 음을 미끄러지듯</b> 꾸미는 게 멜리즈마예요. ' +
        '런은 코드의 구성음을 지나가야 어색하지 않아요.</p>' +
        '<p>0.5x로 음정만 먼저 익히고, 익숙해지면 R&amp;B 강약·장단 모드로 넘어가요. 3.0x는 완성 후의 놀이예요.</p></div>'
    }
  };

  function activeStep() {
    var on = document.querySelector('#hxTabs .hx-tab.on[data-step]');
    var n = on ? +on.getAttribute('data-step') : 1;
    return (n >= 1 && n <= 5) ? n : 1;
  }

  function labelFor(n) {
    var st = STEP[n] || STEP[1];
    return '📖 더 깊이 알기 — ' + st.name;
  }

  function syncLabel() {
    var btn = document.querySelector('[data-hxinfo]');
    if (!btn) return;
    var n = activeStep();
    var txt = labelFor(n);
    if (btn.getAttribute('data-label') === txt) return;
    btn.setAttribute('data-label', txt);
    btn.innerHTML = txt + '<i>›</i>';
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var btn = t.closest('[data-hxinfo]');
    if (!btn) return;
    if (!window.YHModal) return;
    var n = activeStep();
    var st = STEP[n] || STEP[1];
    window.YHModal.open({
      title: '📖 더 깊이 알기 — ' + st.name,
      body: st.body + COMMON,
      ok: '✅ OK',
      cls: 'bounce'
    });
  });

  /* 탭이 바뀌면 버튼 이름도 그 단계로 */
  var tabs = document.querySelector('#hxTabs');
  if (tabs && window.MutationObserver) {
    new MutationObserver(syncLabel).observe(tabs, { subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncLabel);
  else syncLabel();
})();
