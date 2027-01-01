/* CHORD PALETTE — data-songs.js (v3)
 * 데일리 레슨 '하루 1곡 명곡 코드 진행 리마인드' — 저작권 안전!
 *   · 수록 정보: 곡명 / 아티스트 / 원키 / BPM / 섹션 태그 / C키 변환 기준 코드 진행 / 역할 색 해설 뿐.
 *   · 가사·멜로디 악보는 절대 넣지 않는다.
 *   · prog는 'C키 변환 기준' — 장조 곡은 으뜸음을 C로, 단조 곡은 C장조의 나란한조(A단조) 자리로
 *     옮겨 적어 CP.Theory.analyze(chord, {root:0, mode:'major'}) 의 역할 색으로 읽는다.
 *     (예: 원키 F♯m인 곡의 F♯m–D–E–C♯m → C키 자리 Am–F–G–Em)
 *   · 원키·BPM은 대중적으로 알려진 녹음 기준 값(출처마다 1~2 차이 가능).
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});

  var LIST = [
    /* ---------- 1단계 · 코드 이름과 구성음 ---------- */
    { day: 1, title: 'Creep', artist: 'Radiohead', orig: 'G', bpm: 92, section: '[코러스]', prog: 'C E F Fm',
      note: 'I–III–IV–iv. 밝은 F가 Fm로 바뀌는 순간 3음이 반음 내려가 몽글한 반전이 와요.' },
    { day: 2, title: 'Sunday Morning', artist: 'Maroon 5', orig: 'C', bpm: 88, section: '[벌스]', prog: 'Dm7 G7 Cmaj7 C',
      note: 'ii7–V7–Imaj7. 재즈처럼 반짝이는 7화음 3개가 차례로 집으로 안내해요.' },
    { day: 3, title: 'Just the Two of Us', artist: 'Grover Washington Jr. & Bill Withers', orig: 'Fm', bpm: 97, section: '[벌스]', prog: 'Fmaj7 E7 Am7 Gm7 C7',
      note: 'vi7(Am7)이 임시 집! Am7–Gm7–C7로 다시 Fmaj7로 돌아오는 부드러운 m7 루프예요.' },
    { day: 4, title: 'Johnny B. Goode', artist: 'Chuck Berry', orig: 'B♭', bpm: 168, section: '[벌스]', prog: 'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7',
      note: '12마디 블루스! I7(C7)·IV7(F7)·V7(G7) 세 도미넌트 7화음으로 달려요.' },
    { day: 5, title: "I'm Yours", artist: 'Jason Mraz', orig: 'C', bpm: 76, section: '[벌스]', prog: 'C G Am F',
      note: 'C G Am F — 세상에서 가장 많이 쓰인 4코드 기본형이에요.' },

    /* ---------- 2단계 · 토닉·서브도미넌트·도미넌트 역할 ---------- */
    { day: 6, title: 'Let It Be', artist: 'The Beatles', orig: 'C', bpm: 76, section: '[벌스]', prog: 'C G Am F C G F C',
      note: 'C(집)에서 출발해 G(긴장)를 지나 F(흐름)로 돌아오는, 토닉 중심의 찬송 같은 진행.' },
    { day: 7, title: 'Hey Jude', artist: 'The Beatles', orig: 'F', bpm: 74, section: '[코러스]', prog: 'C G G7 C F C G C',
      note: 'I–V–V7–I로 해결한 뒤 IV(F)로 숨을 고르는 서브도미넌트의 위로가 커요.' },
    { day: 8, title: 'Twist and Shout', artist: 'The Beatles', orig: 'D', bpm: 129, section: '[벌스]', prog: 'C F G7 C',
      note: 'I–IV–V7–I. G7이 “집(C)으로!” 하고 강하게 끌어당기는 교과서 진행!' },
    { day: 9, title: 'Lean on Me', artist: 'Bill Withers', orig: 'C', bpm: 75, section: '[벌스]', prog: 'C Dm Em F F Em Dm C',
      note: '계단처럼 올라갔다 내려와요 — ii(Dm)·iii(Em)가 토닉 대리로 부드럽게 받쳐요.' },
    { day: 10, title: 'La Bamba', artist: 'Ritchie Valens', orig: 'C', bpm: 150, section: '[벌스]', prog: 'C F G C',
      note: 'I–IV–V–I 세 코드만으로 신나게 도는 기본형이에요.' },

    /* ---------- 3단계 · 유명한 패턴 ---------- */
    { day: 11, title: 'Canon in D', artist: 'Johann Pachelbel', orig: 'D', bpm: 60, section: '[벌스]', prog: 'C G Am Em F C F G',
      note: '캐논 진행 I–V–vi–iii–IV–I–IV–V! 300년 넘게 사랑받은 걸음걸이예요.' },
    { day: 12, title: 'Love Story', artist: 'Taylor Swift', orig: 'D', bpm: 119, section: '[코러스]', prog: 'C G Am F',
      note: 'I–V–vi–IV 4코드 팝 진행 — 반짝이는 설렘의 대명사예요.' },
    { day: 13, title: 'Autumn Leaves', artist: '재즈 스탠더드 (Kosma)', orig: 'Gm', bpm: 120, section: '[벌스]', prog: 'Am7 Dm7 G7 Cmaj7 Fmaj7 Bdim E7 Am7',
      note: '5도씩 내려가는 서클 진행! vi7–ii7–V7–Imaj7로 집에 닿은 뒤, Bdim–E7이 Am7로 돌아와요.' },
    { day: 14, title: 'Stand by Me', artist: 'Ben E. King', orig: 'A', bpm: 118, section: '[벌스]', prog: 'C Am F G',
      note: 'I–vi–IV–V, 50년대 두왑의 심장! C7–F7–G7으로 치면 12마디 블루스가 돼요.' },
    { day: 15, title: 'Viva la Vida', artist: 'Coldplay', orig: 'A♭', bpm: 138, section: '[코러스]', prog: 'F G C Am',
      note: 'IV–V–I–vi. 원곡은 D♭maj7–E♭7sus4–A♭–Fm — 유명 패턴을 비틀어 쓴 좋은 예예요.' },

    /* ---------- 4단계 · 대리코드와 보이싱 ---------- */
    { day: 16, title: 'Perfect', artist: 'Ed Sheeran', orig: 'A♭', bpm: 95, section: '[벌스]', prog: 'C Am F G',
      note: 'I–vi–IV–V. vi(Am)이 토닉 대리로 C를 부드럽게 대신해요. (원키 A♭, 12/8 · 카포 1 G 형태로도 많이 쳐요)' },
    { day: 17, title: 'Fly Me to the Moon', artist: 'Frank Sinatra', orig: 'C', bpm: 119, section: '[벌스]', prog: 'Am7 Dm7 G7 Cmaj7 Fmaj7',
      note: 'vi–ii–V–I! ii7(Dm7)이 서브도미넌트 대리, vii°(Bdim)는 G7의 도미넌트 대리예요.' },
    { day: 18, title: 'The Girl from Ipanema', artist: 'Stan Getz & João Gilberto', orig: 'F', bpm: 128, section: '[벌스]', prog: 'Cmaj7 D7 Dm7 Db7',
      note: 'D7→Dm7→Db7(♭II7)→Cmaj7! Db7이 G7 대신 반음 위에서 Cmaj7로 미끄러지는 트라이톤 대리예요.' },
    { day: 19, title: 'Someone Like You', artist: 'Adele', orig: 'A', bpm: 135, section: '[벌스]', prog: 'C G/B Am F',
      note: 'I–V6–vi–IV. G/B(1전위)가 베이스를 반음씩 내려주는 전위의 맛을 보여 줘요.' },
    { day: 20, title: 'Count on Me', artist: 'Bruno Mars', orig: 'C', bpm: 88, section: '[벌스]', prog: 'C Em Am G F Dm',
      note: 'C–Em–Am–G에 F–Dm까지! iii(Em)·vi(Am)·ii(Dm)로 바꿔 끼우며 나만의 진행을 만들어 봐요.' },

    /* ---------- 5단계 · 텐션과 차용화음 ---------- */
    { day: 21, title: 'Sweet Home Alabama', artist: 'Lynyrd Skynyrd', orig: 'D', bpm: 98, section: '[벌스]', prog: 'C Bb F C',
      note: 'I–♭VII–IV–I. Bb(♭VII)가 은은하게 낯선 색을 더해요.' },
    { day: 22, title: 'Hallelujah', artist: 'Leonard Cohen', orig: 'C', bpm: 56, section: '[벌스]', prog: 'C Am C Am F G C G C F Am F G E7 Am',
      note: 'G→Am(속임 종지)로 살짝 돌고, 마지막 E7(나란한조 Am의 도미넌트)→Am으로 닫혀요.' },
    { day: 23, title: 'Wonderwall', artist: 'Oasis', orig: 'F♯m', bpm: 87, section: '[벌스]', prog: 'Am7 C Gsus4 D',
      note: '원곡 벌스 Em7–G–Dsus4–A7sus4(Dsus4→D7sus4 자리). sus4가 해결 없이 공중에 떠 몽환적이에요.' },
    { day: 24, title: 'Off My Face', artist: 'Justin Bieber', orig: 'E', bpm: 92, section: '[벌스]', prog: 'C E7 Am G',
      note: 'I–V7/vi–vi–V. E7(G♯ 포함)이 Am만 콕 집어 노리는 세컨더리 도미넌트예요.' },
    { day: 25, title: 'Happier Than Ever', artist: 'Billie Eilish', orig: 'C', bpm: 90, section: '[벌스]', prog: 'C E7 Am Fm',
      note: 'C→E7(세컨더리 도미넌트)→Am→Fm(iv 차용). 마지막 Fm이 갑자기 몽글몽글한 반전을 만들어요.' },

    /* ---------- 6단계 · 전조와 자기 패턴 만들기 ---------- */
    { day: 26, title: 'The House of the Rising Sun', artist: 'The Animals', orig: 'Am', bpm: 78, section: '[벌스]', prog: 'Am C D F Am C E7 Am',
      note: 'Am에서 출발해 나란한조 C로 스쳐 E7→Am으로 돌아와요.' },
    { day: 27, title: 'I Want to Hold Your Hand', artist: 'The Beatles', orig: 'G', bpm: 131, section: '[벌스]', prog: 'C G Am E7',
      note: '원곡은 G→C로 4도 위 전조! C키 기준으로 옮기면 C→F로 전조해요(다리에서 E7→F).' },
    { day: 28, title: 'All of Me', artist: 'John Legend', orig: 'A♭', bpm: 120, section: '[벌스]', prog: 'Am F C G',
      note: 'vi–IV–I–V. 벌스(Am F C G)와 코러스(C Am Dm G)가 A–B–A 구조를 만들어요.' },
    { day: 29, title: 'Dance Monkey', artist: 'Tones and I', orig: 'F♯m', bpm: 98, section: '[코러스]', prog: 'Am F G Em',
      note: 'i–VI–VII–v. 4온더플로어 댄스 비트와 Am–F–G–Em 루프가 찰떡이에요.' },
    { day: 30, title: 'Imagine', artist: 'John Lennon', orig: 'C', bpm: 76, section: '[벌스]', prog: 'C Cmaj7 F C',
      note: 'C–Cmaj7–F–C. 네 코드로도 충분히 아름다워요 — 이제 나만의 8마디를 완성해요!' }
  ];

  var BY = {};
  LIST.forEach(function (s) { BY[s.day] = s; });
  function byDay(n) { return BY[n] || null; }

  CP.Songs = { LIST: LIST, byDay: byDay };
})();
