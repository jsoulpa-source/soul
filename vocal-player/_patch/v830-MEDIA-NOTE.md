# v8.30 미디어·기능 — 남은 것 인계

이번 실행(2026-12-06)에서 **끝난 것**과 **못 한 것**을 그대로 적는다.

## 끝난 것
| 항목 | 결과 |
|---|---|
| 싱어 윙크 9명 | `img/singers/<id>-wink.webp` 9장 — 레오·세라는 윙크가 약해 재생성 2회(레오 OK, 세라는 한쪽 눈만 완전히 감김) |
| 싱어 미소 9명 | `img/singers/<id>-smile.webp` 9장 — 9명 모두 좋음 |
| 드러머 | `img/band/drummer.webp` 640×800 · 81KB (재생성 + 누끼 페더, 960×1200/163KB 폐기) |
| 밴드 알파 페더 | 4명 덮어쓰기(0.5px 침식 + 1px 블러 + 경계 3px 인페인트로 헤일로 제거) |
| @2x | 15장(1280×1600) — **전부 Lanczos 2배 + 언샤프(40%, r1)**, 드러머만 원본 1115×1410에서 축소. 총 1.5MB, 장당 ≤150KB |
| 코드 | `srcset`(1x/2x) — 무대 얼굴·완료 연출·정답 피드백·밴드 5곳 / `maximum-scale=1.8` / 표정 컷 / 4동굴 유사도 / 격려 팝업 |

## 못 한 것 — ① 노래 루프 영상 (D)
- `videos` 호출이 **`energy_exhausted`(사용 크레딧 소진)** 로 거부됐다. 파일 0개.
- 코드 경로는 넣어 두었다: `LOOP_VIDEO`(현재 빈 객체) · `mountLoop()` · rAF 120프레임 평균 20ms 초과 시 자동 off · `prefers-reduced-motion`·`saveData`·배터리 20% 이하·밝은 테마에서 off.
- 영상이 생기면 `__DLV9.setLoop('eden','img/motion/eden-loop.mp4')` 로 바로 붙여 확인할 수 있다(새로고침하면 사라짐). 상시 적용은 `LOOP_VIDEO` 객체에 경로를 채우면 된다.
- 첫 프레임 합성 스크립트: `work/_loopframe.py` (720×900 무대 톤 + 캐릭터). 생성된 프레임: `work/motion_in/{eden,roa,sera}-frame.png`.

## 못 한 것 — ② 비밀 연구실 3D 비교 팝업의 유사도 %
- 데일리 `발성` 축 결과에는 넣었다(`voiceReportHtml`).
- 연구실 팝업은 **`#labFrame` iframe 안쪽 DOM**이라, 팝업이 실제로 그려진 상태를 못 봐서(연구실 진입 암호 필요, iframe 문서 길이 0) 붙이지 못했다.
- 붙이는 방법(다음 실행용): 연구실 iframe 로드 후 `contentDocument`에서 `.eq-row` 4줄(동굴·나·가수·차이)을 찾아, 2번째 자식(나)·3번째 자식(가수)의 숫자를 읽어 `voiceSim(me, target)` → `.v830sim` 카드를 표 위에 1회 삽입. 표가 다시 그려지면(`MutationObserver`) 카드도 다시 계산. 스타일은 이 파일의 `.v830sim` 규칙을 iframe 안에 `<style>`로 복사.

## 참고
- 4동굴 유사도 공식: `sim = 100 - Σ|m_i − t_i| / 2`. 검증 예 `40/32/22/6 vs 32/32/32/14` 는 **92%**(|차|합 16 → 16/2=8). 지시서의 88% 는 이 식으로는 나오지 않는다.
- 처방 문구: 목표보다 낮으면 "…%p 더 섞고, 그 구간에서 N dB 더 올려 보세요", 높으면 "…%p 줄이고, 그 구간에서 N dB 눌러 보세요". dB = clamp(round(%p×0.35), 1, 6), 90% 이상 동굴은 제외, 최대 2개.
- 격려 팝업 저장: `localStorage['yhDailyV9'].breaks['YYYY-MM-DD'] = {axis, brk, q}`.
