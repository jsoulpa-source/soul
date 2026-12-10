/* 연호 스튜디오 v8.47 · 🎙️ 오늘 온 실제 사람 목소리 3종 — ‘딱 한 음 3초’
   원본: 정현호 님이 보낸 2026-12-08 녹음
     · 바리톤_gaudiolab_vocal*.wav       9.03~9.45초  → audio/real-baritone.mp3  A3
     · 테너 스케일*.mp3                  8.72~9.31초  → audio/real-tenor.mp3     F5
     · 하이퍼 소프라노스케일 0.6*.mp3     1.98~2.30초  → audio/real-soprano.mp3   G♭6(휘슬)
   편집(v8.47): 원본에서 가장 공명이 선명하고 음정이 안정적인 한 음 구간만 뽑아
     피치 동기 오버랩애드(PSOLA)로 3.10초 한 음으로 평탄화(스케일·비브라토 없이 일정한 음),
     음정은 12평균율 음에 맞춰 ±1센트 안으로 고정(아래 hz 그대로) · 느린 음량 평탄화 ·
     앞뒤 25ms 페이드 · 피크 -3dBFS. (v8.45의 10~16초 스케일 클립을 대체)
   mix: 4동굴 비중(%) — 앱의 실제 YH_CAVE.ratios(bandRatios)에 2048 FFT 프레임을 통과시켜
        유성 프레임 평균한 값. 왼쪽 카드 · 하단 표 · 채점 기준이 모두 이 수치를 쓴다.
   db : 클립 전체 RMS(dBFS) — 참고용 */
window.YH_REAL_CLIPS = [
  { id: 'baritone', name: '바리톤 아저씨', file: 'audio/real-baritone.mp3',
    note: '낮은 바리톤 — 한 음을 길게', midi: 57, noteName: 'A3', hz: 220.0,
    dur: 3.10, mix: [4.4, 20.7, 37.5, 37.4], db: -13.1,
    src: '바리톤_gaudiolab_vocal.wav 9.03~9.45초 (원음 217.5Hz → A3)' },
  { id: 'tenor', name: '테너 스케일', file: 'audio/real-tenor.mp3',
    note: '테너 — 높은 음을 곧게', midi: 77, noteName: 'F5', hz: 698.5,
    dur: 3.10, mix: [0.4, 12.8, 12.2, 74.6], db: -12.3,
    src: '테너 스케일.mp3 8.72~9.31초 (원음 704.7Hz → F5)' },
  { id: 'soprano', name: '하이퍼 소프라노', file: 'audio/real-soprano.mp3',
    note: '초고음 — 가볍게 얹는 휘슬', midi: 90, noteName: 'G♭6', hz: 1480.0,
    dur: 3.10, mix: [0.0, 11.2, 5.2, 83.6], db: -10.3,
    src: '하이퍼 소프라노스케일 0.6.mp3 1.98~2.30초 (원음 1449.4Hz → G♭6)' },
  /* v8.55 — 정현호 님 2026-12-08 전두동 원음(jeondoo_1208_v2 22.38~23.18초)을 3.05초로 이어 붙인 것.
     비브라토 시범과 같은 파일(audio/vib-jeondoo.mp3)을 데일리 발성 문제로도 쓴다.
     mix 는 앱의 YH_CAVE.ratios(bandRatios)에 이 클립을 62프레임(2048 FFT) 통과시킨 평균. */
  /* v8.58 — 데일리 발성 4번이 '끊기던' 원인: 0.8초 조각을 이어 붙인 파일이라 경계가 들렸다.
     22.55~23.25초 구간을 피치 동기 그레인(PSOLA)로 3.05초로 늘리고, 그레인마다 로컬 피치를
     361.5Hz로 정규화해 비브라토까지 일직선으로 편 새 파일(audio/jeondoo-flat.mp3)을 쓴다.
     (비브라토 시범용 audio/vib-jeondoo.mp3 는 자연 비브라토 그대로 따로 남겨 둔다) */
  { id: 'jeondoo', name: '전두동 원음', file: 'audio/jeondoo-flat.mp3',
    note: '전두동 — 얼굴 앞쪽에 밝게 얹는 소리', midi: 66, noteName: 'F♯4', hz: 361.5,
    dur: 3.05, mix: [0.4, 16.0, 12.9, 70.8], db: -14.8,
    src: 'jeondoo_1208_v2.mp3 22.55~23.25초 (원음 361.5Hz → F♯4 · PSOLA 3.05초 일직선)' }
];
