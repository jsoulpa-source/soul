/* =====================================================================
   v7.4 · 👤 내 프로필 & 레슨 기록판
   · 기기 안(localStorage)에만 저장 — 서버로 아무것도 안 보낸다
   · 프로필마다 데일리·랩·즐겨찾기·OTL 기록을 따로 담는다
   · 5축 오각형: 지난 기록(점선) vs 지금 내 실력(보라) · 발성 축 포함
   · 동물 캐릭터 11종 × 3단계 진화(아기 → 연습생 → 마스터)
   ===================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function clamp(n, a, b) { n = Math.round(Number(n) || 0); return n < a ? a : (n > b ? b : n); }

  /* ---------------- 동물 캐릭터 11종 (파스텔 SVG) ---------------- */
  var AV = [
    {
      id: 'tiger', name: '아기 호랑이',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF1E1"/>' +
        '<circle cx="20.6" cy="24.6" r="9" fill="#F7B96E"/><circle cx="51.4" cy="24.6" r="9" fill="#F7B96E"/>' +
        '<circle cx="20.6" cy="24.6" r="4.4" fill="#F6A5A0"/><circle cx="51.4" cy="24.6" r="4.4" fill="#F6A5A0"/>' +
        '<circle cx="36" cy="40.4" r="18.8" fill="#F8BC72"/>' +
        '<path d="M36 22.4c1.6 3.6 1.6 5.6-.1 8.2" stroke="#7A4A1E" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M28.6 25.6c1.1 2.6.7 4.8-.7 6.4M43.4 25.6c-1.1 2.6-.7 4.8.7 6.4" stroke="#7A4A1E" stroke-width="2.1" fill="none" stroke-linecap="round"/>' +
        '<path d="M17.6 33.6c2.6 1.2 4.6 1.2 6.6.4M54.4 33.6c-2.6 1.2-4.6 1.2-6.6.4M16.8 40.4c2.4.6 4.2.3 5.8-.4M55.2 40.4c-2.4.6-4.2.3-5.8-.4" stroke="#7A4A1E" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="47" rx="10.6" ry="8" fill="#FFF5E8"/>' +
        '<circle cx="29.8" cy="37.8" r="2.5" fill="#3E2A17"/><circle cx="42.2" cy="37.8" r="2.5" fill="#3E2A17"/>' +
        '<circle cx="30.6" cy="37" r=".9" fill="#fff"/><circle cx="43" cy="37" r=".9" fill="#fff"/>' +
        '<path d="M33.9 44.6h4.2l-2.1 2.9z" fill="#D97C6A"/>' +
        '<path d="M36 47.5v2M36 49.5c-1.3 1.5-3.1 1.5-4.2.2M36 49.5c1.3 1.5 3.1 1.5 4.2.2" stroke="#8A5A2B" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="44.6" rx="3.4" ry="2.2" fill="#F6A5A0" opacity=".5"/>' +
        '<ellipse cx="48.6" cy="44.6" rx="3.4" ry="2.2" fill="#F6A5A0" opacity=".5"/>'
    },
    {
      id: 'capybara', name: '카피바라',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FBF3E5"/>' +
        '<circle cx="22" cy="26" r="6.6" fill="#C69A6B"/><circle cx="50" cy="26" r="6.6" fill="#C69A6B"/>' +
        '<circle cx="22" cy="26" r="3" fill="#E4C29C"/><circle cx="50" cy="26" r="3" fill="#E4C29C"/>' +
        '<ellipse cx="36" cy="41.4" rx="19" ry="17.4" fill="#C99D6F"/>' +
        '<ellipse cx="36" cy="47.6" rx="12.2" ry="8.6" fill="#E4C6A3"/>' +
        '<circle cx="29.4" cy="36.4" r="2.3" fill="#3B2A1C"/><circle cx="42.6" cy="36.4" r="2.3" fill="#3B2A1C"/>' +
        '<path d="M27.2 33.2c1.4-1 3-1 4.4 0M40.4 33.2c1.4-1 3-1 4.4 0" stroke="#5B4327" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="44.4" rx="2.9" ry="2.2" fill="#7A5A38"/>' +
        '<path d="M36 46.6v1.4M36 48c-1.2 1.4-2.8 1.4-3.8.1M36 48c1.2 1.4 2.8 1.4 3.8.1" stroke="#8A6A46" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.6" cy="45" rx="3" ry="1.9" fill="#DFA79A" opacity=".45"/>' +
        '<ellipse cx="48.4" cy="45" rx="3" ry="1.9" fill="#DFA79A" opacity=".45"/>' +
        '<circle cx="46" cy="17.6" r="5.4" fill="#F6A93B"/><path d="M44.4 13.6c1.2-1.4 3.4-1.4 4.4.2" stroke="#5E8C3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<path d="M46 12.8c-2-2-4.6-1.4-5.6.6 2 1.2 4 1 5.6-.6z" fill="#69A24A"/>'
    },
    {
      id: 'quokka', name: '쿼카',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FDF1E6"/>' +
        '<circle cx="21.6" cy="25.6" r="7.6" fill="#D9A279"/><circle cx="50.4" cy="25.6" r="7.6" fill="#D9A279"/>' +
        '<circle cx="21.6" cy="25.6" r="3.4" fill="#F4CDB4"/><circle cx="50.4" cy="25.6" r="3.4" fill="#F4CDB4"/>' +
        '<circle cx="36" cy="41" r="19" fill="#E0AB84"/>' +
        '<ellipse cx="36" cy="47.4" rx="9.6" ry="7" fill="#FBE7D6"/>' +
        '<circle cx="29.6" cy="36.6" r="2.5" fill="#3E2A1B"/><circle cx="42.4" cy="36.6" r="2.5" fill="#3E2A1B"/>' +
        '<circle cx="30.4" cy="35.8" r=".9" fill="#fff"/><circle cx="43.2" cy="35.8" r=".9" fill="#fff"/>' +
        '<path d="M33.9 44.2h4.2l-2.1 2.6z" fill="#8A5A3C"/>' +
        '<path d="M32.4 48.4c2.2 2.6 5 2.6 7.2 0" stroke="#8A5A3C" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.2" cy="43.6" rx="3.6" ry="2.3" fill="#EFA6A0" opacity=".55"/>' +
        '<ellipse cx="48.8" cy="43.6" rx="3.6" ry="2.3" fill="#EFA6A0" opacity=".55"/>'
    },
    {
      id: 'otter', name: '수달',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#F1F6FA"/>' +
        '<circle cx="21.8" cy="26" r="7.2" fill="#9E7B5E"/><circle cx="50.2" cy="26" r="7.2" fill="#9E7B5E"/>' +
        '<circle cx="21.8" cy="26" r="3.2" fill="#D9B99C"/><circle cx="50.2" cy="26" r="3.2" fill="#D9B99C"/>' +
        '<circle cx="36" cy="41" r="18.6" fill="#B08A69"/>' +
        '<ellipse cx="36" cy="47.2" rx="11" ry="8" fill="#F6EADA"/>' +
        '<circle cx="29.6" cy="36.8" r="2.4" fill="#32241A"/><circle cx="42.4" cy="36.8" r="2.4" fill="#32241A"/>' +
        '<circle cx="30.4" cy="36" r=".85" fill="#fff"/><circle cx="43.2" cy="36" r=".85" fill="#fff"/>' +
        '<ellipse cx="36" cy="44" rx="3.1" ry="2.3" fill="#5B4130"/>' +
        '<path d="M36 46.3v1.5M36 47.8c-1.2 1.4-2.8 1.4-3.8.1M36 47.8c1.2 1.4 2.8 1.4 3.8.1" stroke="#7D5C44" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M18.4 43.6l-6.2-1.4M18.2 46.4l-6.2 1.2M53.6 43.6l6.2-1.4M53.8 46.4l6.2 1.2" stroke="#E3D2C0" stroke-width="1.5" stroke-linecap="round"/>' +
        '<ellipse cx="23.6" cy="45" rx="3" ry="1.9" fill="#DFA79A" opacity=".4"/>' +
        '<ellipse cx="48.4" cy="45" rx="3" ry="1.9" fill="#DFA79A" opacity=".4"/>'
    },
    {
      id: 'alpaca', name: '알파카',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FBF4EC"/>' +
        '<path d="M20 30c-2-8 2-14 6-14 3 0 4 3 4 6" fill="#F3E4D2" stroke="#E0C9B2" stroke-width="1.4" stroke-linecap="round"/>' +
        '<path d="M52 30c2-8-2-14-6-14-3 0-4 3-4 6" fill="#F3E4D2" stroke="#E0C9B2" stroke-width="1.4" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="42" rx="18.4" ry="17.6" fill="#F6E9DA"/>' +
        '<path d="M24 27c2-4 4-3 4-3M31 24c2-3 5-2 5 0M41 24c1-3 4-3 5 0M48 27c1-3 3-3 4 0" stroke="#E7D5C1" stroke-width="2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="36" cy="48" rx="10" ry="7.4" fill="#FFFBF4"/>' +
        '<circle cx="29.8" cy="38.4" r="2.4" fill="#4A3A2A"/><circle cx="42.2" cy="38.4" r="2.4" fill="#4A3A2A"/>' +
        '<circle cx="30.6" cy="37.6" r=".85" fill="#fff"/><circle cx="43" cy="37.6" r=".85" fill="#fff"/>' +
        '<path d="M34.4 45h3.2l-1.6 2.2z" fill="#C99A8A"/>' +
        '<path d="M34 48.6c1.2 1.3 2.8 1.3 4 0" stroke="#BFA18E" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.8" cy="44.6" rx="3.2" ry="2" fill="#EFAFA6" opacity=".45"/>' +
        '<ellipse cx="48.2" cy="44.6" rx="3.2" ry="2" fill="#EFAFA6" opacity=".45"/>'
    },
    {
      id: 'redpanda', name: '랫서판다',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FDF0EA"/>' +
        '<circle cx="20.8" cy="25" r="8.2" fill="#C4703E"/><circle cx="51.2" cy="25" r="8.2" fill="#C4703E"/>' +
        '<circle cx="20.8" cy="25" r="3.6" fill="#F0C6AC"/><circle cx="51.2" cy="25" r="3.6" fill="#F0C6AC"/>' +
        '<circle cx="36" cy="41" r="18.6" fill="#D8804A"/>' +
        '<ellipse cx="36" cy="47.4" rx="11" ry="8.2" fill="#FBEADF"/>' +
        '<path d="M24 33.4c3 1.6 5.4 1.6 7.4.6M48 33.4c-3 1.6-5.4 1.6-7.4.6" stroke="#A85B32" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
        '<circle cx="29.6" cy="37.6" r="2.5" fill="#3B2418"/><circle cx="42.4" cy="37.6" r="2.5" fill="#3B2418"/>' +
        '<circle cx="30.4" cy="36.8" r=".9" fill="#fff"/><circle cx="43.2" cy="36.8" r=".9" fill="#fff"/>' +
        '<ellipse cx="36" cy="44.4" rx="3" ry="2.2" fill="#5B3A28"/>' +
        '<path d="M36 46.6v1.3M36 47.9c-1.2 1.4-2.8 1.4-3.8.1M36 47.9c1.2 1.4 2.8 1.4 3.8.1" stroke="#8A5A3C" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="45" rx="3.2" ry="2" fill="#EFA6A0" opacity=".45"/>' +
        '<ellipse cx="48.6" cy="45" rx="3.2" ry="2" fill="#EFA6A0" opacity=".45"/>'
    },
    {
      id: 'rabbit', name: '토끼',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF0F7"/>' +
        '<ellipse cx="26" cy="22" rx="5.4" ry="13" fill="#FFFDFE" stroke="#F3D3E4" stroke-width="1.4" transform="rotate(-9 26 22)"/>' +
        '<ellipse cx="46" cy="22" rx="5.4" ry="13" fill="#FFFDFE" stroke="#F3D3E4" stroke-width="1.4" transform="rotate(9 46 22)"/>' +
        '<ellipse cx="26" cy="22" rx="2.6" ry="8.6" fill="#FBD5E6" transform="rotate(-9 26 22)"/>' +
        '<ellipse cx="46" cy="22" rx="2.6" ry="8.6" fill="#FBD5E6" transform="rotate(9 46 22)"/>' +
        '<circle cx="36" cy="42" r="18" fill="#FFFDFE" stroke="#F3D3E4" stroke-width="1.4"/>' +
        '<circle cx="30" cy="40" r="2.4" fill="#4A3350"/><circle cx="42" cy="40" r="2.4" fill="#4A3350"/>' +
        '<circle cx="30.8" cy="39.2" r=".85" fill="#fff"/><circle cx="42.8" cy="39.2" r=".85" fill="#fff"/>' +
        '<path d="M34.6 45.6h2.8l-1.4 2z" fill="#EF8FAF"/>' +
        '<path d="M36 47.6v1.6M36 49.2c-1.1 1.3-2.7 1.3-3.6.1M36 49.2c1.1 1.3 2.7 1.3 3.6.1" stroke="#C98AA4" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="46.4" rx="3.4" ry="2.2" fill="#F9BBD3" opacity=".7"/>' +
        '<ellipse cx="48.6" cy="46.4" rx="3.4" ry="2.2" fill="#F9BBD3" opacity=".7"/>'
    },
    {
      id: 'cat', name: '고양이',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#F4EEFF"/>' +
        '<path d="M18 30l1.6-13 11 6.6z" fill="#E4D6FA"/><path d="M54 30l-1.6-13-11 6.6z" fill="#E4D6FA"/>' +
        '<path d="M21.4 28.4l.9-7.4 6.2 3.8z" fill="#F7C6DA"/><path d="M50.6 28.4l-.9-7.4-6.2 3.8z" fill="#F7C6DA"/>' +
        '<circle cx="36" cy="41" r="18" fill="#FBF7FF" stroke="#E4D6FA" stroke-width="1.4"/>' +
        '<path d="M28 35.6c.9-1.6 3.1-1.6 4 0M40 35.6c.9-1.6 3.1-1.6 4 0" stroke="#4A3A63" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
        '<path d="M34.6 43.6h2.8l-1.4 2z" fill="#EFA3BE"/>' +
        '<path d="M33.4 47.4c1 1.4 4.2 1.4 5.2 0" stroke="#B79DC9" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<path d="M18.6 42.2l6.4 1M18.8 46l6.2.6M53.4 42.2l-6.4 1M53.2 46l-6.2.6" stroke="#C9B6E4" stroke-width="1.5" stroke-linecap="round"/>' +
        '<ellipse cx="25.6" cy="39.2" rx="3.2" ry="2" fill="#F9BBD3" opacity=".65"/>' +
        '<ellipse cx="46.4" cy="39.2" rx="3.2" ry="2" fill="#F9BBD3" opacity=".65"/>'
    },
    {
      id: 'fox', name: '여우',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FFF3EA"/>' +
        '<path d="M17.6 31L20 12.6l13 8.4z" fill="#F6B27E"/><path d="M54.4 31L52 12.6l-13 8.4z" fill="#F6B27E"/>' +
        '<path d="M20.4 28.6l1-6.8 6.6 4.2z" fill="#FFE7D6"/><path d="M51.6 28.6l-1-6.8-6.6 4.2z" fill="#FFE7D6"/>' +
        '<path d="M36 23.4c10.4 0 18.6 7.8 18.6 17.4S46.4 58.6 36 58.6 17.4 50.4 17.4 40.8 25.6 23.4 36 23.4z" fill="#F9C69B"/>' +
        '<path d="M36 46.6c5.6 0 10.4 3.2 10.4 7.4S41.6 60.4 36 60.4 25.6 57.6 25.6 54s4.8-7.4 10.4-7.4z" fill="#FFF3E8"/>' +
        '<circle cx="29.6" cy="39" r="2.5" fill="#4A3320"/><circle cx="42.4" cy="39" r="2.5" fill="#4A3320"/>' +
        '<circle cx="30.4" cy="38.2" r=".9" fill="#fff"/><circle cx="43.2" cy="38.2" r=".9" fill="#fff"/>' +
        '<path d="M33.9 47.4h4.2l-2.1 2.7z" fill="#4A3320"/>' +
        '<path d="M36 50.1c-1.2 1.6-3 1.6-4.1.2M36 50.1c1.2 1.6 3 1.6 4.1.2" stroke="#A8794E" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
    },
    {
      id: 'panda', name: '판다',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#EFF2F9"/>' +
        '<circle cx="20.6" cy="26" r="8.4" fill="#3B3A44"/><circle cx="51.4" cy="26" r="8.4" fill="#3B3A44"/>' +
        '<circle cx="20.6" cy="26" r="4.2" fill="#6A6878"/><circle cx="51.4" cy="26" r="4.2" fill="#6A6878"/>' +
        '<circle cx="36" cy="41" r="18.4" fill="#FDFDFF" stroke="#E2E5EE" stroke-width="1.3"/>' +
        '<ellipse cx="29" cy="38.6" rx="5.4" ry="6.2" fill="#3B3A44" transform="rotate(-14 29 38.6)"/>' +
        '<ellipse cx="43" cy="38.6" rx="5.4" ry="6.2" fill="#3B3A44" transform="rotate(14 43 38.6)"/>' +
        '<circle cx="29.6" cy="38.8" r="2.4" fill="#fff"/><circle cx="42.4" cy="38.8" r="2.4" fill="#fff"/>' +
        '<circle cx="30" cy="39.4" r="1.3" fill="#2A2933"/><circle cx="42" cy="39.4" r="1.3" fill="#2A2933"/>' +
        '<ellipse cx="36" cy="47.6" rx="3" ry="2.3" fill="#3B3A44"/>' +
        '<path d="M36 49.9c-1.2 1.6-3 1.6-4 .2M36 49.9c1.2 1.6 3 1.6 4 .2" stroke="#9A98A8" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="45.6" rx="3.2" ry="2" fill="#F9BBD3" opacity=".55"/>' +
        '<ellipse cx="48.6" cy="45.6" rx="3.2" ry="2" fill="#F9BBD3" opacity=".55"/>'
    },
    {
      id: 'bear', name: '곰돌이',
      svg: '<rect x="1" y="1" width="70" height="70" rx="22" fill="#FBF2E6"/>' +
        '<circle cx="21" cy="25.4" r="8.2" fill="#E7C6A2"/><circle cx="51" cy="25.4" r="8.2" fill="#E7C6A2"/>' +
        '<circle cx="21" cy="25.4" r="4" fill="#F2D9BF"/><circle cx="51" cy="25.4" r="4" fill="#F2D9BF"/>' +
        '<circle cx="36" cy="41" r="18.2" fill="#EFD2B4"/>' +
        '<ellipse cx="36" cy="47.4" rx="9.4" ry="6.8" fill="#FBEEDF"/>' +
        '<circle cx="30" cy="38.4" r="2.4" fill="#4A3320"/><circle cx="42" cy="38.4" r="2.4" fill="#4A3320"/>' +
        '<circle cx="30.8" cy="37.6" r=".85" fill="#fff"/><circle cx="42.8" cy="37.6" r=".85" fill="#fff"/>' +
        '<ellipse cx="36" cy="44.6" rx="2.6" ry="2" fill="#6B4B2E"/>' +
        '<path d="M36 46.6v1.6M36 48.2c-1.1 1.4-2.7 1.4-3.6.1M36 48.2c1.1 1.4 2.7 1.4 3.6.1" stroke="#8A6A4C" stroke-width="1.7" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="23.4" cy="44.6" rx="3.4" ry="2.2" fill="#EFAFA6" opacity=".55"/>' +
        '<ellipse cx="48.6" cy="44.6" rx="3.4" ry="2.2" fill="#EFAFA6" opacity=".55"/>'
    }
  ];
  function avBase(id) {
    for (var i = 0; i < AV.length; i++) { if (AV[i].id === id) return AV[i]; }
    return AV[0];
  }

  /* ---------------- 3단계 진화 (아기 · 연습생 · 마스터) ---------------- */
  var STAGES = [
    { n: 1, em: '🐣', name: '아기', min: 0, max: 150, tip: '젖병 들고 첫 발성 중' },
    { n: 2, em: '🎧', name: '연습생', min: 150, max: 300, tip: '헤드폰 끼고 매일 연습' },
    { n: 3, em: '👑', name: '마스터', min: 300, max: 500, tip: '무대 위의 어른' }
  ];
  function stageOf(total) {
    if (total >= 300) return STAGES[2];
    if (total >= 150) return STAGES[1];
    return STAGES[0];
  }
  function overlay(n) {
    if (n === 2) {                     /* 연습생 — 헤드폰 */
      return '<path d="M17.4 41c0-11.2 8.3-19.4 18.6-19.4S54.6 29.8 54.6 41" fill="none" stroke="#7c3aed" stroke-width="3.1" stroke-linecap="round"/>' +
        '<rect x="12.6" y="36.6" width="9" height="13" rx="4.5" fill="#8b5cf6" stroke="#6d28d9" stroke-width="1"/>' +
        '<rect x="50.4" y="36.6" width="9" height="13" rx="4.5" fill="#8b5cf6" stroke="#6d28d9" stroke-width="1"/>' +
        '<circle cx="56" cy="53.5" r="2.2" fill="#a855f7" opacity=".5"/>';
    }
    if (n === 3) {                     /* 마스터 — 왕관 + 무대 빛 */
      return '<circle cx="36" cy="40" r="24" fill="none" stroke="#fbbf24" stroke-width="1.6" opacity=".55"/>' +
        '<path d="M25.4 22.6l1.4-9.4 5.1 5 4.1-7 4.1 7 5.1-5 1.4 9.4z" fill="#f8d472" stroke="#c9a45c" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<circle cx="36" cy="17.6" r="1.5" fill="#fff5cf"/>' +
        '<path d="M12 16l1.4 3.4L17 21l-3.6 1.6L12 26l-1.4-3.4L7 21l3.6-1.6z" fill="#fde68a"/>' +
        '<path d="M60 24l1 2.6 2.6 1-2.6 1L60 31l-1-2.4-2.6-1 2.6-1z" fill="#fbcfe8"/>' +
        '<path d="M57 8.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#e9d5ff"/>';
    }
    /* 아기 — 쪽쪽이 + 발그레 */
    return '<ellipse cx="36" cy="50.2" rx="4.6" ry="3.6" fill="#fff" stroke="#e7b7c9" stroke-width="1.5"/>' +
      '<circle cx="36" cy="50.2" r="1.7" fill="#f2a7c3"/>' +
      '<path d="M31.4 50.2h-2.8M40.6 50.2h2.8" stroke="#e7b7c9" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="22.6" cy="44.4" r="3" fill="#f7a9a2" opacity=".38"/>' +
      '<circle cx="49.4" cy="44.4" r="3" fill="#f7a9a2" opacity=".38"/>';
  }
  function avSvg(id, stage) {
    var a = avBase(id);
    return '<svg viewBox="0 0 72 72" aria-hidden="true">' + a.svg + overlay(stage) + '</svg>';
  }
  function avName(id) { return avBase(id).name; }

  /* ---------------- 저장소 (기기 안) ---------------- */
  var KEY = 'yhProfV74';
  var NS = ['yhDailyV6', 'yhRapV73', 'yhFavV72', 'vpRhythmV24', 'yhOtlV74'];
  var DB = { v: 1, active: '', list: [], data: {} };
  try {
    var raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (raw && Array.isArray(raw.list)) {
      DB.v = 1;
      DB.active = raw.active || '';
      DB.list = raw.list.filter(function (p) { return p && p.id && p.name; });
      DB.data = (raw.data && typeof raw.data === 'object') ? raw.data : {};
    }
  } catch (e) { /* noop */ }
  function saveDB() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* noop */ } }

  function readJSON(k) {
    try { var v = localStorage.getItem(k); return v == null ? null : JSON.parse(v); } catch (e) { return null; }
  }
  function snapshotKeys() {
    var o = {};
    NS.forEach(function (k) {
      try { var v = localStorage.getItem(k); if (v != null) o[k] = v; } catch (e) { /* noop */ }
    });
    return o;
  }

  /* ---------------- 지금 기록 읽기 ---------------- */
  function readDaily() {
    var o = readJSON('yhDailyV6') || {};
    function c(t) { var m = o[t] || {}; return Object.keys(m).filter(function (k) { return !!m[k]; }).length; }
    return { r: Math.min(6, c('rhythm')), h: Math.min(6, c('harmony')), w: Math.min(6, c('world')) };
  }
  function readRap() {
    var o = readJSON('yhRapV73') || {};
    var train = 0, lyric = 0, bestTap = 0, bestEar = 0;
    var d = o.done || {};
    Object.keys(d).forEach(function (k) {
      ['tap', 'lyric', 'ear'].forEach(function (m) {
        if (d[k] && d[k][m]) { train++; if (m === 'lyric') lyric++; }
      });
    });
    var sc = o.sc || {};
    Object.keys(sc).forEach(function (k) {
      var x = sc[k] || {};
      if (+x.tap > bestTap) bestTap = +x.tap;
      if (+x.ear > bestEar) bestEar = +x.ear;
    });
    var place = o.place || null;
    return {
      train: Math.min(18, train), lyric: Math.min(18, lyric),
      lv: place ? clamp(place.lv, 1, 6) : 0,
      ms: place ? clamp(place.ms, 0, 999) : 0,
      bestTap: clamp(bestTap, 0, 100), bestEar: clamp(bestEar, 0, 100), tested: !!place
    };
  }
  function readFav() { var a = readJSON('yhFavV72'); return Array.isArray(a) ? a : []; }
  function readPractice() {
    var o = readJSON('vpRhythmV24') || {}, n = 0;
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (v && (v.s1 || v.s2 || v.s3)) n++;
    });
    return n;
  }
  function readOtl() {
    var o = readJSON('yhOtlV74') || {};
    return { best: clamp(o.best, 0, 100), runs: clamp(o.runs, 0, 999) };
  }

  /* ---------------- 5축 점수 ---------------- */
  function axes() {
    var d = readDaily(), rap = readRap(), fav = readFav(), prac = readPractice(), otl = readOtl();
    var favHarm = 0;
    fav.forEach(function (x) { if (x && (x.kind === 'harmony' || x.kind === 'melisma')) favHarm++; });
    var r = 100 * (0.40 * Math.min(1, d.r / 6) + 0.25 * (rap.bestTap / 100) +
                   0.20 * (otl.best / 100) + 0.15 * Math.min(1, prac / 6));
    var f = 100 * (0.28 * Math.min(1, rap.lv / 6) + 0.27 * (rap.train / 18) +
                   0.25 * (otl.best / 100) + 0.20 * (rap.ms ? Math.max(0, 1 - Math.min(rap.ms, 200) / 200) : 0));
    var p = 100 * (0.72 * Math.min(1, d.h / 6) + 0.28 * Math.min(1, favHarm / 3));
    /* 🗣️ 발성·호흡 — 가사(숨·호흡) 훈련 · 화음/멜리즈마 · OTL · 리듬 연습량 */
    var v = 100 * (0.40 * Math.min(1, rap.lyric / 12) + 0.22 * Math.min(1, favHarm / 3) +
                   0.20 * Math.min(1, otl.runs / 6) + 0.18 * Math.min(1, prac / 6));
    var w = 100 * (0.55 * Math.min(1, d.w / 6) + 0.25 * (rap.train / 18) + 0.20 * Math.min(1, fav.length / 8));
    return { r: clamp(r, 0, 100), f: clamp(f, 0, 100), p: clamp(p, 0, 100), v: clamp(v, 0, 100), w: clamp(w, 0, 100) };
  }
  function totalOf(a) { return a.r + a.f + a.p + a.v + a.w; }

  /* ---------------- 프로필 만들기 · 바꾸기 ---------------- */
  function uid() { return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10); }
  function current() {
    for (var i = 0; i < DB.list.length; i++) { if (DB.list[i].id === DB.active) return DB.list[i]; }
    return DB.list[0] || null;
  }
  function ensure() {
    if (!DB.list.length) {
      var id = uid();
      DB.list.push({ id: id, name: '연호', av: 'tiger', at: Date.now() });
      DB.data[id] = { keys: snapshotKeys(), base: axes(), at: Date.now() };
      DB.active = id;
      saveDB();
    }
    if (!current()) { DB.active = DB.list[0].id; saveDB(); }
    if (!DB.data[DB.active]) DB.data[DB.active] = { keys: snapshotKeys(), base: null, at: Date.now() };
  }
  function saveActive() {
    if (!DB.active || !DB.data[DB.active]) return;
    DB.data[DB.active].keys = snapshotKeys();
    saveDB();
  }
  function activate(id) {
    if (!DB.data[id]) return;
    if (id === DB.active) { saveActive(); paint(); return; }
    saveActive();
    var target = DB.data[id];
    NS.forEach(function (k) {
      try {
        if (target.keys && target.keys[k] != null) localStorage.setItem(k, target.keys[k]);
        else localStorage.removeItem(k);
      } catch (e) { /* noop */ }
    });
    DB.active = id;
    saveDB();
    location.reload();
  }
  function addProfile(name) {
    saveActive();
    var id = uid();
    DB.list.push({ id: id, name: name || ('프로필 ' + (DB.list.length + 1)), av: AV[DB.list.length % AV.length].id, at: Date.now() });
    DB.data[id] = { keys: {}, base: { r: 0, f: 0, p: 0, v: 0, w: 0 }, at: Date.now() };
    DB.active = id;
    saveDB();
    NS.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) { /* noop */ } });
    location.reload();
  }
  function setAvatar(aid) {
    var p = current();
    if (!p) return;
    p.av = aid;
    saveDB();
    paint();
    if (window.YHProfile) window.YHProfile.syncHome();
  }
  function setBase() {
    if (!DB.data[DB.active]) return;
    DB.data[DB.active].base = axes();
    DB.data[DB.active].baseAt = Date.now();
    saveDB();
    paint();
    toast('📸 지금 실력을 기준점으로 저장했어요');
  }

  /* ---------------- 5축 오각형 ---------------- */
  var CX = 180, CY = 153, R = 82;
  var AX = [
    { k: 'r', em: '🥁', name: '박자·리듬', a: -90, anchor: 'middle', dx: 0, dy: -22 },
    { k: 'f', em: '🎤', name: '랩·플로우', a: -18, anchor: 'start', dx: 15, dy: -1 },
    { k: 'p', em: '🎹', name: '음정·화음', a: 54, anchor: 'start', dx: 12, dy: 13 },
    { k: 'v', em: '🗣️', name: '발성·호흡', a: 126, anchor: 'end', dx: -12, dy: 13 },
    { k: 'w', em: '📚', name: '세계관·꾸준함', a: 198, anchor: 'end', dx: -15, dy: -1 }
  ];
  function pt(i, val) {
    var a = AX[i].a * Math.PI / 180;
    var rad = R * Math.max(0, Math.min(100, val)) / 100;
    return [CX + Math.cos(a) * rad, CY + Math.sin(a) * rad];
  }
  function ptsOf(v) {
    var out = [];
    for (var i = 0; i < AX.length; i++) {
      var q = pt(i, v[AX[i].k]);
      out.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
    }
    return out.join(' ');
  }
  function radar(cur, base) {
    var grid = '';
    [20, 40, 60, 80, 100].forEach(function (g) {
      var pts = [];
      for (var i = 0; i < AX.length; i++) {
        var q = pt(i, g);
        pts.push(q[0].toFixed(1) + ',' + q[1].toFixed(1));
      }
      grid += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#eee6fa" stroke-width="1"/>';
    });
    var spokes = '';
    for (var i = 0; i < AX.length; i++) {
      var q2 = pt(i, 100);
      spokes += '<line x1="' + CX + '" y1="' + CY + '" x2="' + q2[0].toFixed(1) + '" y2="' + q2[1].toFixed(1) +
        '" stroke="#efe7fb" stroke-width="1"/>';
    }
    var labels = '';
    AX.forEach(function (ax, k) {
      var a = ax.a * Math.PI / 180;
      var lx = CX + Math.cos(a) * (R + 10) + ax.dx;
      var ly = CY + Math.sin(a) * (R + 10) + ax.dy;
      labels += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + ax.anchor +
        '" font-size="10" font-weight="900" fill="#3b2a63">' + ax.em + ' ' + esc(ax.name) + '</text>';
      var val = cur[ax.k];
      labels += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 14).toFixed(1) + '" text-anchor="' + ax.anchor +
        '" font-size="12.5" font-weight="900" fill="' + (val ? '#7c3aed' : '#b9b0cd') + '">' +
        (val ? val : '준비') + (val ? '<tspan font-size="7.5" fill="#a79dc2">/100</tspan>' : '') + '</text>';
    });
    var dots = '';
    for (var j = 0; j < AX.length; j++) {
      var q3 = pt(j, cur[AX[j].k]);
      dots += '<circle cx="' + q3[0].toFixed(1) + '" cy="' + q3[1].toFixed(1) + '" r="3.4" fill="#fff" stroke="#7c3aed" stroke-width="2.2"/>';
    }
    var zero = [];
    for (var z = 0; z < AX.length; z++) zero.push(CX + ',' + CY);
    return '<svg viewBox="0 0 360 320" role="img" aria-label="5축 오각형 실력 그래프 — 박자·리듬, 랩·플로우, 음정·화음, 발성·호흡, 세계관·꾸준함">' +
      '<defs><radialGradient id="pfFill" cx="50%" cy="46%" r="60%">' +
      '<stop offset="0%" stop-color="#a855f7" stop-opacity=".62"/><stop offset="100%" stop-color="#7c3aed" stop-opacity=".34"/>' +
      '</radialGradient></defs>' +
      grid + spokes +
      (base ? '<polygon points="' + ptsOf(base) + '" fill="none" stroke="#b9b0cd" stroke-width="1.7" stroke-dasharray="5 4"/>' : '') +
      '<polygon id="pfCurPoly" points="' + zero.join(' ') + '" data-to="' + ptsOf(cur) + '" fill="url(#pfFill)" ' +
      'stroke="#7c3aed" stroke-width="2.1" stroke-linejoin="round" opacity="0"/>' +
      dots + labels + '</svg>';
  }

  /* ---------------- 화면 그리기 ---------------- */
  var UI = { renaming: false, adding: false, from: 'home' };
  function paint() {
    var host = $('#profBody');
    if (!host) return;
    ensure();
    var p = current();
    var cur = axes();
    var base = (DB.data[p.id] && DB.data[p.id].base) || null;
    var d = readDaily(), rap = readRap(), fav = readFav(), otl = readOtl();
    var tot = totalOf(cur);
    var st = stageOf(tot);
    var diff = base ? {
      r: cur.r - base.r, f: cur.f - base.f, p: cur.p - base.p,
      v: cur.v - (base.v || 0), w: cur.w - base.w
    } : null;
    var grow = diff ? (diff.r + diff.f + diff.p + diff.v + diff.w) : 0;
    var baseTot = base ? totalOf({ r: base.r, f: base.f, p: base.p, v: base.v || 0, w: base.w }) : 0;

    /* 진화 진행도 */
    var span = st.max - st.min;
    var prog = st.n === 3 ? 100 : clamp((tot - st.min) / span * 100, 0, 100);
    var toNext = st.n === 3 ? 0 : Math.max(0, st.max - tot);

    var html = '';

    /* 히어로 + 진화 */
    html += '<div class="pf-hero"><div class="pf-av pf-av' + st.n + '">' + avSvg(p.av, st.n) + '</div>' +
      '<div class="hf-tx"><b>' + esc(p.name) + '</b>' +
      '<span>' + esc(avName(p.av)) + ' · ' + st.em + ' ' + st.name + '</span>' +
      '<span class="pf-evo"><i style="width:' + prog.toFixed(0) + '%"></i></span>' +
      '<span class="pf-evotx">' + (st.n === 3 ? '👑 마스터 완성! 총 ' + tot + '점' : '다음 진화까지 <b>' + toNext + '점</b> · 총 ' + tot + '점') + '</span>' +
      '</div></div>';

    /* 프로필 전환 */
    html += '<div class="pf-switch">' + DB.list.map(function (x) {
      return '<button class="pf-chip' + (x.id === p.id ? ' on' : '') + '" type="button" data-pf="pick" data-id="' + x.id + '">' +
        '<span class="pc-av">' + avSvg(x.av, st.n) + '</span>' + esc(x.name) + '</button>';
    }).join('') + '<button class="pf-chip add" type="button" data-pf="add">＋ 새 프로필</button></div>';

    if (UI.adding) {
      html += '<div class="pf-form"><input id="pfNewName" type="text" maxlength="10" placeholder="이름 (예: 민정)" aria-label="새 프로필 이름">' +
        '<button class="pf-btn primary" type="button" data-pf="addgo" style="flex:none;padding:11px 14px">만들기</button></div>';
    }

    /* 아바타 고르기 */
    html += '<div class="pf-sec"><b>🐾 내 캐릭터</b><span>' + st.em + ' ' + st.name + ' 단계로 보여요</span></div>' +
      '<div class="pf-avs">' + AV.map(function (a) {
        return '<button class="' + (a.id === p.av ? 'on' : '') + '" type="button" data-pf="av" data-av="' + a.id + '" aria-label="' + esc(a.name) + '">' +
          '<span class="av-i">' + avSvg(a.id, st.n) + '</span><span class="av-n">' + esc(a.name) + '</span></button>';
      }).join('') + '</div>';

    /* 5축 오각형 */
    html += '<div class="pf-sec"><b>💎 5축 실력 오각형</b><span>지난 기록 → 지금</span></div>' +
      '<div class="pf-card pf-dia">' +
      '<span class="pf-badge ' + (grow > 0 ? '' : 'zero') + '">' +
      (baseTot === 0 && grow > 0 ? '💪 첫 기록!' :
        (grow > 0 ? '+' + grow + '점 성장!' : (base ? '기준점과 같아요' : '기준점 없음'))) + '</span>' +
      radar(cur, base) +
      '<div class="pf-legend"><span><i class="solid"></i>지금 내 실력</span><span><i></i>지난 기록</span></div>' +
      '<div class="pf-stats">' +
      stat('🥁', '박자·리듬', cur.r, diff ? diff.r : 0) +
      stat('🎤', '랩·플로우', cur.f, diff ? diff.f : 0) +
      stat('🎹', '음정·화음', cur.p, diff ? diff.p : 0) +
      stat('🗣️', '발성·호흡', cur.v, diff ? diff.v : 0) +
      stat('📚', '세계관·꾸준함', cur.w, diff ? diff.w : 0) +
      '</div>' +
      '<p class="pf-voice">🗣️ <b>발성·호흡</b>은 랩 가사의 숨·호흡 훈련, 화음·멜리즈마 즐겨찾기, OTL 도전으로 자라요. 1:1 발성 레슨도 함께해 보세요!</p>' +
      '</div>';

    /* 레슨 기록 */
    html += '<div class="pf-sec"><b>📋 레슨 기록</b><span>' + (rap.tested ? 'LV.' + rap.lv + ' 시작 레벨' : '테스트 전') + '</span></div>' +
      '<div class="pf-card">' +
      row('📚', '데일리 레슨', '리듬 ' + d.r + '/6 · 화음 ' + d.h + '/6 · 세계관 ' + d.w + '/6', (d.r + d.h + d.w) + '/18') +
      row('🎤', '랩 아카데미', '현재 레벨 LV.' + (rap.lv || 1) + ' · 훈련 ' + rap.train + '/18', rap.tested ? '±' + rap.ms + 'ms' : '테스트 전') +
      row('🏆', 'OTL 실전 미션', otl.best ? '최고 정확도 ' + otl.best + '% · ' + otl.runs + '회 도전' : '루피 〈OTL〉 24마디', otl.best ? otl.best + '%' : '미도전') +
      row('🗣️', '발성·호흡', '가사(숨·호흡) 훈련 ' + rap.lyric + '/12 · 화음 기록 ' + (fav.length ? '있음' : '없음'), cur.v ? cur.v + '점' : '준비') +
      row('⭐', '즐겨찾기', '리듬 · 화음 · 필인 모아 두기', fav.length + '개') +
      '</div>';

    /* 버튼 */
    html += '<div class="pf-acts">' +
      '<button class="pf-btn primary" type="button" data-pf="base">📸 현재 실력을 기준점으로 저장</button>' +
      '<button class="pf-btn" type="button" data-pf="rename" style="flex:none;padding:11px 12px">✏️ 이름</button>' +
      '</div>';
    if (UI.renaming) {
      html += '<div class="pf-form"><input id="pfRename" type="text" maxlength="10" value="' + esc(p.name) + '" aria-label="이름 바꾸기">' +
        '<button class="pf-btn primary" type="button" data-pf="renamego" style="flex:none;padding:11px 14px">저장</button></div>';
    }
    html += '<p class="otl-note">이 기록은 이 기기(브라우저 저장소)에만 남아요 · 로그인 없이 쓰는 앱이라 서버로 보내지 않아요</p>';

    host.innerHTML = html;
    animatePoly(cur);
    syncHome();
  }

  function stat(em, name, v, dv) {
    var badge = dv ? '<i class="' + (dv < 0 ? 'dn' : '') + '">' + (dv > 0 ? '+' : '') + dv + '</i>' : '';
    return '<div class="pf-stat"><span class="ps-e">' + em + '</span><span class="ps-t"><b>' + esc(name) + '</b>' +
      '<span class="pf-meter"><i style="width:' + v + '%"></i></span></span>' +
      '<span class="ps-v">' + (v ? v : '준비') + badge + '</span></div>';
  }
  function row(em, title, sub, val) {
    return '<div class="pf-row"><span class="pr-e">' + em + '</span><span class="pr-t"><b>' + esc(title) + '</b>' +
      '<span>' + esc(sub) + '</span></span><span class="pr-v">' + esc(val) + '</span></div>';
  }

  /* 오각형이 가운데에서 자라나듯 */
  function animatePoly(cur) {
    var poly = $('#pfCurPoly');
    if (!poly) return;
    var to = (poly.getAttribute('data-to') || '').split(' ').filter(function (x) { return x; });
    if (!to.length) return;
    var t0 = performance.now(), dur = 620;
    poly.setAttribute('opacity', '1');
    function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      var pts = to.map(function (pair) {
        var xy = pair.split(',');
        return (CX + (parseFloat(xy[0]) - CX) * e).toFixed(1) + ',' + (CY + (parseFloat(xy[1]) - CY) * e).toFixed(1);
      });
      poly.setAttribute('points', pts.join(' '));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- 홈 프로필 칩 ---------------- */
  function syncHome() {
    var el = $('#hmProf');
    if (!el) return;
    ensure();
    var p = current();
    var cur = axes();
    var st = stageOf(totalOf(cur));
    var tot = Math.round(totalOf(cur) / 5);
    el.innerHTML = '<span class="hp-av">' + avSvg(p.av, st.n) + '</span>' +
      '<span class="hp-tx"><b>' + esc(p.name) + ' · ' + st.em + ' ' + st.name + '</b><span>' +
      esc(avName(p.av)) + ' · 실력 ' + tot + '/100</span></span>' +
      '<span class="hp-go">프로필 ›</span>';
  }

  /* ---------------- 토스트 ---------------- */
  function toast(msg) {
    var t = $('#yhToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'yhToast';
      t.className = 'yh-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('on'); }, 2100);
  }

  /* ---------------- 열기 · 닫기 ---------------- */
  function open() {
    var r = $('#profRoot');
    if (!r) return;
    ensure();
    UI.from = (window.YHNav && YHNav.key) ? YHNav.key() : 'home';
    try { if (window.VP && VP.rap && VP.rap.stop) VP.rap.stop(); } catch (e) { /* noop */ }
    ['#homeScreen'].forEach(function (s) { var el = $(s); if (el) el.hidden = true; });
    ['#rhythmRoot', '#harmonyRoot', '#produceRoot', '#dailyRoot', '#rapRoot'].forEach(function (s) {
      var el = $(s); if (el) el.hidden = true;
    });
    r.hidden = false;
    try { if (window.YHNav && YHNav.push) YHNav.push('profile'); } catch (e) { /* noop */ }
    UI.renaming = false; UI.adding = false;
    paint();
    var b = $('#profBody'); if (b) b.scrollTop = 0;
  }
  function close() {
    var r = $('#profRoot');
    if (r) r.hidden = true;
    var from = UI.from || 'home';
    if (window.YHNav && YHNav.force && from !== 'profile') {
      YHNav.force(from);
    } else {
      var h = $('#homeScreen');
      if (h) h.hidden = false;
    }
    syncHome();
    if (window.YHNav && YHNav.dropProfile) YHNav.dropProfile();
  }

  /* ---------------- 이벤트 ---------------- */
  function onProf(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var el = t.closest('[data-pf]');
    if (!el) return;
    var act = el.getAttribute('data-pf');
    if (act === 'pick') { activate(el.getAttribute('data-id')); return; }
    if (act === 'av') { setAvatar(el.getAttribute('data-av')); return; }
    if (act === 'base') { setBase(); return; }
    if (act === 'add') { UI.adding = true; UI.renaming = false; paint(); var i = $('#pfNewName'); if (i) i.focus(); return; }
    if (act === 'addgo') {
      var inp = $('#pfNewName');
      var nm = inp ? inp.value.trim() : '';
      if (!nm) { toast('이름을 적어 주세요'); if (inp) inp.focus(); return; }
      addProfile(nm);
      return;
    }
    if (act === 'rename') { UI.renaming = true; UI.adding = false; paint(); var j = $('#pfRename'); if (j) j.focus(); return; }
    if (act === 'renamego') {
      var inp2 = $('#pfRename');
      var nm2 = inp2 ? inp2.value.trim() : '';
      var p = current();
      if (nm2 && p) { p.name = nm2; saveDB(); }
      UI.renaming = false;
      paint();
      return;
    }
  }

  function init() {
    var root = $('#profRoot');
    if (root) root.addEventListener('click', onProf);
    $$('[data-prof-open]').forEach(function (b) { b.addEventListener('click', open); });
    var closeBtn = $('#profClose');
    if (closeBtn) closeBtn.addEventListener('click', close);
    var playerBtn = $('#profPlayer');
    if (playerBtn) playerBtn.addEventListener('click', function () {
      close();
      var b = $('#modeVocal'); if (b) b.click();
    });
    ensure();
    syncHome();
  }

  window.YHProfile = {
    open: open,
    close: close,
    paint: paint,
    syncHome: syncHome,
    toast: toast,
    axes: axes,
    avatar: avSvg,
    stage: function () { var a = axes(); var t = totalOf(a); return { total: t, stage: stageOf(t).n, name: stageOf(t).name }; },
    state: function () {
      ensure();
      var p = current();
      var a = axes();
      var st = stageOf(totalOf(a));
      return {
        active: p.id, name: p.name, av: p.av,
        list: DB.list.map(function (x) { return { id: x.id, name: x.name, av: x.av }; }),
        axes: a, total: totalOf(a), stage: st.n, stageName: st.name,
        base: DB.data[p.id] ? DB.data[p.id].base : null
      };
    },
    refresh: function () { if ($('#profRoot') && !$('#profRoot').hidden) paint(); syncHome(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
