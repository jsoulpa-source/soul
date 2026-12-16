/* =====================================================================
   v8.1 · 🎶 화음 — 📖 자세히 알아보기 (이론은 팝업에만, 화면은 연습만)
   ===================================================================== */
(function () {
  'use strict';

  var BODY =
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
    '</div>' +

    '<div class="rt-info-card"><b>어디서부터 하면 돼요?</b>' +
    '<p>1️⃣ 기준음(도)을 듣고 <b>같은 음</b>으로 소리 내기 → 2️⃣ 그 위 <b>3도·5도</b> 버티기 → ' +
    '3️⃣ <b>코드</b>로 쌓기 → 4️⃣ 반주 위 <b>실전</b> → 5️⃣ <b>멜리즈마</b>. 화면에 보이는 것만 따라가면 돼요.</p></div>';

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('[data-hxinfo]')) return;
    if (!window.YHModal) return;
    window.YHModal.open({ title: '📖 화음 자세히 알아보기', body: BODY, ok: '✅ OK' });
  });
})();
