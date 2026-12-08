/* 연호 스튜디오 v8.45 · 🎙️ 오늘 온 실제 사람 목소리 3종
   원본: 정현호 님이 보낸 2026-12-08 녹음
     · 바리톤_gaudiolab_vocal*.wav      → audio/real-baritone.mp3
     · 테너 스케일*.mp3                 → audio/real-tenor.mp3
     · 하이퍼 소프라노스케일 0.6*.mp3    → audio/real-soprano.mp3
     (클리핑 심한 ‘소프라노 3옥’은 뺐다)
   편집: 모노 44.1kHz · 피크 -6~-3dBFS 로 낮춰 클리핑 없이 · 앞뒤 25ms 페이드
   mix: 4동굴 비중(%) — 데일리와 같은 계산(연구실 기준 bandRatios)을 프레임마다 내어 평균한 값
        (라이브 마이크도 프레임별 비중을 평균하므로 같은 방식)
   db : 유성 구간 중앙값 dBFS */
window.YH_REAL_CLIPS = [
  { id: 'baritone', name: '바리톤 아저씨', file: 'audio/real-baritone.mp3',
    note: '낮은 바리톤 — 여린 소리부터 높은 음까지', dur: 12.58, mix: [2.0, 11.5, 18.3, 68.3], db: -18.9 },
  { id: 'tenor', name: '테너 스케일', file: 'audio/real-tenor.mp3',
    note: '테너 — 한 호흡으로 올라가는 스케일', dur: 9.95, mix: [2.7, 15.1, 18.9, 63.3], db: -19.3 },
  { id: 'soprano', name: '하이퍼 소프라노', file: 'audio/real-soprano.mp3',
    note: '초고음 — 가볍게 얹는 휘슬 소리', dur: 15.9, mix: [7.6, 22.1, 29.9, 40.4], db: -21.4 }
];
