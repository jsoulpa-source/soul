/* CHORD PALETTE — data-theory.js
 * 음이름 · 12키/장단조 · 8종류 코드(96패드) · 기능 분석(토닉/서브도미넌트/도미넌트/차용) ·
 * 보이싱(전위) · 대리코드 후보 · 유명한 진행 패턴 15개
 */
(function () {
  'use strict';
  var CP = (window.CP = window.CP || {});

  /* ---------- 음이름 ---------- */
  var SHARP   = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var FLAT    = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var ASCII_S = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var ASCII_F = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  /* 조성별 임시표 표기 (플랫을 쓰는 조) */
  var FLAT_MAJOR = { 0: 1, 1: 1, 3: 1, 5: 1, 6: 1, 8: 1, 10: 1 };
  var FLAT_MINOR = { 0: 1, 2: 1, 3: 1, 5: 1, 7: 1, 10: 1 };

  function usesFlats(root, mode) {
    return mode === 'minor' ? !!FLAT_MINOR[root] : !!FLAT_MAJOR[root];
  }

  /* 키 셀렉트용 루트 이름 (12개) */
  var ROOT_NAMES = ['C', 'D♭/C♯', 'D', 'E♭', 'E', 'F', 'F♯/G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var ROOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

  function noteName(pc, key, ascii) {
    pc = ((pc % 12) + 12) % 12;
    var flat = key ? usesFlats(key.root, key.mode) : true;
    if (ascii) return flat ? ASCII_F[pc] : ASCII_S[pc];
    return flat ? FLAT[pc] : SHARP[pc];
  }

  /* ---------- 코드 종류 8가지 ---------- */
  var QUALITIES = [
    { id: 'maj',  suffix: '',     kr: '메이저',    short: 'Maj',  intervals: [0, 4, 7] },
    { id: 'm',    suffix: 'm',    kr: '마이너',    short: 'm',    intervals: [0, 3, 7] },
    { id: 'maj7', suffix: 'maj7', kr: '메이저7',   short: 'Maj7', intervals: [0, 4, 7, 11] },
    { id: 'm7',   suffix: 'm7',   kr: '마이너7',   short: 'm7',   intervals: [0, 3, 7, 10] },
    { id: '7',    suffix: '7',    kr: '도미넌트7', short: '7',    intervals: [0, 4, 7, 10] },
    { id: 'sus4', suffix: 'sus4', kr: '서스4',     short: 'sus4', intervals: [0, 5, 7] },
    { id: 'dim',  suffix: 'dim',  kr: '디미니시',  short: 'dim',  intervals: [0, 3, 6] },
    { id: 'aug',  suffix: 'aug',  kr: '어그먼트',  short: 'aug',  intervals: [0, 4, 8] }
  ];
  var QUAL = {};
  QUALITIES.forEach(function (q) { QUAL[q.id] = q; });
  var QUAL_IDS = QUALITIES.map(function (q) { return q.id; });

  /* ---------- 기호 색 (연호 스튜디오 다크 네이비 + 골드) ---------- */
  var FN_COLORS = {
    tonic:   '#5A8AB0',
    subdom:  '#5B9A78',
    dom:     '#BC5E62',
    borrow:  '#8E72AD',
    neutral: '#8792A6'
  };
  var FN_INFO = {
    tonic:   { key: 'tonic',   name: '안정', role: '토닉',        desc: '토닉 · 해결',      legend: '안정 토닉',      color: FN_COLORS.tonic },
    subdom:  { key: 'subdom',  name: '흐름', role: '서브도미넌트', desc: '서브도미넌트',     legend: '흐름 서브',      color: FN_COLORS.subdom },
    dom:     { key: 'dom',     name: '긴장', role: '도미넌트',    desc: '도미넌트',         legend: '긴장 도미넌트',  color: FN_COLORS.dom },
    borrow:  { key: 'borrow',  name: '몽환', role: '차용·텐션',   desc: '차용화음 · 텐션',  legend: '몽환 차용',      color: FN_COLORS.borrow },
    neutral: { key: 'neutral', name: '중립', role: '중립',        desc: '중립',             legend: '중립',           color: FN_COLORS.neutral }
  };
  var FN_ORDER = ['tonic', 'subdom', 'dom', 'borrow'];

  /* ---------- 코드 문자열 파싱 ---------- */
  var NAT_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var SUFFIX = {
    '': 'maj', 'M': 'maj', 'maj': 'maj', 'major': 'maj',
    'm': 'm', 'min': 'm', '-': 'm',
    'maj7': 'maj7', 'M7': 'maj7', 'Δ7': 'maj7', '△7': 'maj7', 'Maj7': 'maj7',
    'm7': 'm7', 'min7': 'm7',
    '7': '7', 'dom7': '7',
    'sus4': 'sus4', 'sus': 'sus4',
    'dim': 'dim', '°': 'dim', 'o': 'dim',
    'aug': 'aug', '+': 'aug'
  };

  function parseChord(str) {
    if (str && typeof str === 'object') return { r: str.r, q: str.q, inv: str.inv || 0 };
    var text = String(str).trim();
    var slashBass = null;
    var slash = text.split('/');
    if (slash.length === 2) { text = slash[0].trim(); slashBass = slash[1].trim(); }
    var m = /^([A-Ga-g])([#b♯♭]?)(.*)$/.exec(text);
    if (!m) throw new Error('코드를 읽을 수 없어요: ' + str);
    var pc = NAT_PC[m[1].toUpperCase()];
    if (m[2] === '#' || m[2] === '♯') pc += 1;
    if (m[2] === 'b' || m[2] === '♭') pc -= 1;
    pc = ((pc % 12) + 12) % 12;
    var suf = m[3] || '';
    var q = SUFFIX[suf];
    if (!q) throw new Error('코드 종류를 읽을 수 없어요: ' + str);
    var inv = 0;
    if (slashBass) {
      var bm = /^([A-Ga-g])([#b♯♭]?)/.exec(slashBass);
      if (bm) {
        var bp = NAT_PC[bm[1].toUpperCase()];
        if (bm[2] === '#' || bm[2] === '♯') bp += 1;
        if (bm[2] === 'b' || bm[2] === '♭') bp -= 1;
        bp = ((bp % 12) + 12) % 12;
        var ivs = QUAL[q].intervals;
        for (var i = 0; i < ivs.length; i++) { if ((pc + ivs[i]) % 12 === bp) { inv = i; break; } }
      }
    }
    return { r: pc, q: q, inv: inv };
  }

  function parseProg(str) {
    if (Array.isArray(str)) return str.map(function (c) { return parseChord(c); });
    return String(str).trim().split(/\s+/).filter(Boolean).map(parseChord);
  }

  /* ---------- 코드 이름 · 보이싱 ---------- */
  function chordName(c, key) {
    return noteName(c.r, key) + QUAL[c.q].suffix;
  }

  /* 코드의 기본(근음) MIDI — C3=48 기준 */
  function rootMidi(c) { return 48 + ((c.r % 12) + 12) % 12; }

  /* 전위를 적용한 보이싱(오름차순 MIDI 배열) */
  function voicing(c) {
    var iv = QUAL[c.q].intervals;
    var base = rootMidi(c);
    var tones = iv.map(function (s) { return base + s; });
    var inv = (((c.inv || 0) % tones.length) + tones.length) % tones.length;
    for (var i = 0; i < inv; i++) tones.push(tones.shift() + 12);
    return tones;
  }

  function maxInversion(c) { return QUAL[c.q].intervals.length - 1; }

  /* 가장 낮은 음(베이스)의 피치클래스 — 슬래시 표기용 */
  function bassPc(c) {
    var v = voicing(c);
    return ((v[0] % 12) + 12) % 12;
  }

  function chordLabel(c, key) {
    var n = chordName(c, key);
    if (c.inv) return n + '/' + noteName(bassPc(c), key);
    return n;
  }

  function chordToneNames(c, key) {
    return QUAL[c.q].intervals.map(function (s) { return noteName((c.r + s) % 12, key); });
  }

  /* ---------- 조성 · 기능 분석 ---------- */
  var MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
  var MINOR_STEPS = [0, 2, 3, 5, 7, 8, 10];
  var FN_BY_DEG = ['tonic', 'subdom', 'tonic', 'subdom', 'dom', 'tonic', 'dom'];

  /* 장조: I ii iii IV V vi vii° / 단조(자연+화성): i ii° III iv v VI VII (+V, vii°) */
  var DIA_MAJOR_TRIAD = ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'];
  var DIA_MAJOR_7TH   = ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', null];
  var DIA_MINOR_TRIAD = ['m', 'dim', 'maj', 'm', 'm', 'maj', 'maj'];
  var DIA_MINOR_7TH   = ['m7', null, 'maj7', 'm7', 'm7', 'maj7', null];

  var ROMAN_MAJOR = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♯IV', 'V', '♭VI', 'VI', '♭VII', 'VII'];
  var ROMAN_MINOR = ['I', '♭II', 'II', 'III', '♯III', 'IV', '♯IV', 'V', 'VI', '♯VI', 'VII', '♯VII'];

  function romanFor(d, mode, q) {
    var base = (mode === 'minor' ? ROMAN_MINOR : ROMAN_MAJOR)[d];
    var acc = '';
    if (base.charAt(0) === '♭' || base.charAt(0) === '♯') { acc = base.charAt(0); base = base.slice(1); }
    if (mode === 'minor' && d === 11) acc = '';               /* 화성단조 이끔음 vii° */
    var lower = (q === 'm' || q === 'm7' || q === 'dim');
    var suf = '';
    if (q === 'maj7') suf = 'maj7';
    else if (q === 'm7') suf = '7';
    else if (q === '7') suf = '7';
    else if (q === 'sus4') suf = 'sus4';
    else if (q === 'dim') suf = '°';
    else if (q === 'aug') suf = '+';
    return acc + (lower ? base.toLowerCase() : base) + suf;
  }

  /* 코드 하나의 기능 분류: { fn, deg } */
  function classify(d, q, mode) {
    var steps = mode === 'minor' ? MINOR_STEPS : MAJOR_STEPS;
    var deg = steps.indexOf(d);
    var diaT = mode === 'minor' ? DIA_MINOR_TRIAD : DIA_MAJOR_TRIAD;
    var dia7 = mode === 'minor' ? DIA_MINOR_7TH : DIA_MAJOR_7TH;

    /* 1) 조성 안의 기본 3화음·7화음 */
    if (deg >= 0) {
      if (q === diaT[deg]) return { fn: FN_BY_DEG[deg], deg: deg };
      if (dia7[deg] && q === dia7[deg]) return { fn: FN_BY_DEG[deg], deg: deg };
    }
    /* 2) 도미넌트 7화음(7)은 어디에 놓여도 긴장(도미넌트) */
    if (q === '7') return { fn: 'dom', deg: deg };

    if (mode === 'major') {
      if (deg >= 0) {
        if (q === 'sus4' && deg === 3) return { fn: 'subdom', deg: deg };  /* IVsus4 */
        if (q === 'sus4' && deg === 4) return { fn: 'dom', deg: deg };     /* Vsus4 */
        if (deg === 0 && (q === 'm' || q === 'm7')) return { fn: 'borrow', deg: deg };      /* 병행단조 i */
        if (deg === 1 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: deg };  /* V/V */
        if (deg === 2 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: deg };  /* V/vi */
        if (deg === 3 && (q === 'm' || q === 'm7')) return { fn: 'borrow', deg: deg };      /* iv 차용 */
        if (deg === 4 && (q === 'm' || q === 'm7')) return { fn: 'borrow', deg: deg };      /* v 차용 */
        if (deg === 5 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: deg };  /* V/ii */
      } else {
        if (d === 1 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: -1 };     /* ♭II 나폴리탄 */
        if (d === 3 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: -1 };     /* ♭III */
        if (d === 6 && q === 'dim') return { fn: 'borrow', deg: -1 };                       /* ♯iv° (vii°/V) */
        if (d === 8 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: -1 };     /* ♭VI */
        if (d === 10 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: -1 };    /* ♭VII */
      }
      return { fn: 'neutral', deg: deg };
    }

    /* 단조 */
    if (deg >= 0) {
      if (q === 'sus4' && deg === 4) return { fn: 'dom', deg: deg };       /* Vsus4 */
      if (deg === 4 && q === 'maj') return { fn: 'dom', deg: deg };        /* 화성단조 V */
      if (deg === 6 && q === 'dim') return { fn: 'dom', deg: deg };        /* 화성단조 vii° */
      if (deg === 1 && (q === 'm' || q === 'm7')) return { fn: 'subdom', deg: deg };  /* 도리안 ii */
      if (deg === 0 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: deg };  /* 병행장조 I */
      if (deg === 2 && (q === 'm' || q === 'm7')) return { fn: 'borrow', deg: deg };
      if (deg === 3 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: deg };  /* 도리안 IV */
      if (deg === 6 && (q === '7' || q === 'm7')) return { fn: 'borrow', deg: deg };
    } else {
      if (d === 1 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: -1 };     /* ♭II */
      if (d === 4 && (q === 'maj' || q === 'maj7')) return { fn: 'borrow', deg: -1 };     /* V/iv */
      if (d === 6 && q === 'dim') return { fn: 'borrow', deg: -1 };
      if (d === 9 && (q === 'maj' || q === '7' || q === 'maj7')) return { fn: 'borrow', deg: -1 };
      if (d === 11 && (q === 'dim' || q === 'maj' || q === 'maj7')) return { fn: 'dom', deg: -1 }; /* 화성단조 V, vii° */
    }
    return { fn: 'neutral', deg: deg };
  }

  function subsFor(fn, deg, q, mode) {
    if (fn === 'tonic') {
      if (mode === 'minor') {
        if (deg === 0) return ['III·VI 토닉 대리'];
        if (deg === 2) return ['III 토닉 대리', 'i로 대체'];
        if (deg === 5) return ['VI 토닉 대리', 'i로 대체'];
      } else {
        if (deg === 0) return ['iii·vi 토닉 대리'];
        if (deg === 2) return ['iii 토닉 대리', 'I로 대체'];
        if (deg === 5) return ['vi 토닉 대리', 'I로 대체'];
      }
      return ['토닉 대리'];
    }
    if (fn === 'subdom') {
      return deg === 3 ? ['ii 서브도미넌트 대리'] : ['ii 서브도미넌트 대리', 'IV로 대체'];
    }
    if (fn === 'dom') {
      if (q === 'dim') return ['도미넌트 대리', 'V로 대체'];
      if (q === '7' && deg !== 4) return ['도미넌트7 · 다음 코드로 해결', '♭II7 트라이톤 대리'];
      return ['vii° 도미넌트 대리', '♭II7 트라이톤 대리'];
    }
    if (fn === 'borrow') return ['차용화음 · 텐션'];
    return ['중립 코드'];
  }

  function analyze(c, key) {
    var d = ((c.r - key.root) % 12 + 12) % 12;
    var cl = classify(d, c.q, key.mode);
    var info = FN_INFO[cl.fn];
    return {
      fn: cl.fn,
      info: info,
      degree: cl.deg,
      d: d,
      roman: romanFor(d, key.mode, c.q),
      subs: subsFor(cl.fn, cl.deg, c.q, key.mode),
      rec: cl.fn !== 'neutral'
    };
  }

  /* 조성의 다이아토닉 코드 목록 (3화음 + 7화음) */
  function diatonicList(key) {
    var steps = key.mode === 'minor' ? MINOR_STEPS : MAJOR_STEPS;
    var tri = key.mode === 'minor' ? DIA_MINOR_TRIAD : DIA_MAJOR_TRIAD;
    var sev = key.mode === 'minor' ? DIA_MINOR_7TH : DIA_MAJOR_7TH;
    var out = [];
    for (var i = 0; i < 7; i++) {
      var r = (key.root + steps[i]) % 12;
      out.push({ r: r, q: tri[i], fn: FN_BY_DEG[i], deg: i, seventh: false });
      if (sev[i]) out.push({ r: r, q: sev[i], fn: FN_BY_DEG[i], deg: i, seventh: true });
    }
    /* 화성단조의 V, vii° */
    if (key.mode === 'minor') {
      out.push({ r: (key.root + 7) % 12, q: 'maj', fn: 'dom', deg: 4, seventh: false });
      out.push({ r: (key.root + 7) % 12, q: '7', fn: 'dom', deg: 4, seventh: true });
      out.push({ r: (key.root + 11) % 12, q: 'dim', fn: 'dom', deg: 6, seventh: false });
    }
    return out;
  }

  /* 진행 칩에서 "대리 후보"로 바꿔 볼 수 있는 코드들 */
  function substituteCandidates(c, key) {
    var a = analyze(c, key);
    var out = [];
    var seen = {};
    function add(r, q, label) {
      var k = r + ':' + q;
      if (seen[k] || (r === c.r && q === c.q)) return;
      seen[k] = 1;
      out.push({ r: r, q: q, label: label });
    }
    var isSev = (c.q === 'maj7' || c.q === 'm7' || c.q === '7');

    if (a.fn === 'tonic' || a.fn === 'subdom' || a.fn === 'dom') {
      var list = diatonicList(key);
      for (var i = 0; i < list.length; i++) {
        var dc = list[i];
        if (dc.fn !== a.fn) continue;
        if (dc.seventh !== isSev) continue;
        if (dc.r === c.r && dc.q === c.q) continue;
        var info = FN_INFO[dc.fn];
        add(dc.r, dc.q, info.role + ' 대리');
      }
      /* 도미넌트7의 트라이톤 대리 (근음 +6) */
      if (c.q === '7') add((c.r + 6) % 12, '7', '♭II7 트라이톤 대리');
      /* V의 sus4 대체 */
      if (a.fn === 'dom' && c.q === '7') add(c.r, 'sus4', 'sus4 텐션');
    }
    if (!out.length) {
      /* 차용·중립 코드는 같은 루트의 다른 성질과 나란한조로 제안 */
      var alts = ['maj', 'm', 'maj7', 'm7', '7', 'sus4'];
      for (var j = 0; j < alts.length && out.length < 3; j++) {
        if (alts[j] === c.q) continue;
        var alt = { r: c.r, q: alts[j] };
        var altFn = analyze(alt, key).fn;
        if (altFn === 'tonic' || altFn === 'subdom' || altFn === 'dom') add(c.r, alts[j], '같은 루트 변형');
      }
      if (c.q === 'm' || c.q === 'm7') add((c.r + 3) % 12, c.q === 'm7' ? 'maj7' : 'maj', '나란한조 대리');
      if (c.q === 'maj' || c.q === 'maj7') add((c.r + 9) % 12, c.q === 'maj7' ? 'm7' : 'm', '나란한조 대리');
    }
    return out.slice(0, 4);
  }

  /* ---------- 유명한 진행 패턴 15개 ---------- */
  var PATTERN_RAW = [
    { id: 'canon',        name: '캐논 진행',       chords: 'C G Am Em F C F G' },
    { id: 'fourchord',    name: '포코드 진행',     chords: 'C G Am F' },
    { id: 'emopop',       name: '감성 팝 진행',    chords: 'Am F C G' },
    { id: 'doowop',       name: '두왑 진행',       chords: 'C Am F G' },
    { id: 'royalroad',    name: '로열로드 진행',   chords: 'F G Em Am' },
    { id: 'circle',       name: '서클 진행',       chords: 'Am7 Dm7 G7 Cmaj7' },
    { id: 'jazz251',      name: '재즈 ii–V–I',     chords: 'Dm7 G7 Cmaj7' },
    { id: 'blues12',      name: '12마디 블루스',   chords: 'C7 C7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7' },
    { id: 'andalusian',   name: '안달루시안 진행', chords: 'Cm Bb Ab G' },
    { id: 'minorpop',     name: '마이너 팝 진행',  chords: 'Cm Ab Eb Bb' },
    { id: 'ballad',       name: '발라드 루틴',     chords: 'C Am7 Fmaj7 G' },
    { id: 'ost',          name: 'OST 루틴',        chords: 'Am7 Fmaj7 Cmaj7 G' },
    { id: 'relativemove', name: '나란한조 이동',   chords: 'Am Em C G' },
    { id: 'plagal',       name: '플라갈 귀환',     chords: 'F C F C' },
    { id: 'maj7min7',     name: 'maj7–min7 루프',  chords: 'Cmaj7 Am7 Fmaj7 G7' }
  ];
  var PATTERNS = PATTERN_RAW.map(function (p) {
    return { id: p.id, name: p.name, chords: parseProg(p.chords), raw: p.chords };
  });

  /* ---------- 96 패드 (12 루트 × 8 성질) ---------- */
  function allPads() {
    var pads = [];
    for (var q = 0; q < QUAL_IDS.length; q++) {
      for (var r = 0; r < 12; r++) {
        pads.push({ r: r, q: QUAL_IDS[q] });
      }
    }
    return pads;
  }

  /* ---------- 내보내기 ---------- */
  CP.Theory = {
    SHARP: SHARP, FLAT: FLAT, ROOT_NAMES: ROOT_NAMES, ROOTS: ROOTS,
    QUALITIES: QUALITIES, QUAL: QUAL, QUAL_IDS: QUAL_IDS,
    FN_COLORS: FN_COLORS, FN_INFO: FN_INFO, FN_ORDER: FN_ORDER,
    MAJOR_STEPS: MAJOR_STEPS, MINOR_STEPS: MINOR_STEPS,
    noteName: noteName, usesFlats: usesFlats,
    parseChord: parseChord, parseProg: parseProg,
    chordName: chordName, chordLabel: chordLabel, chordToneNames: chordToneNames,
    rootMidi: rootMidi, voicing: voicing, maxInversion: maxInversion, bassPc: bassPc,
    analyze: analyze, classify: classify, romanFor: romanFor, diatonicList: diatonicList,
    substituteCandidates: substituteCandidates,
    PATTERNS: PATTERNS, allPads: allPads
  };
})();
