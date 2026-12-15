# 2026-12-15 검수·디자인 변경 증적

캡처 스크립트: `.claude/qa/evidence.cjs` (데스크톱 1512×982, iPhone 13). 매 단계 `가로 넘침`·`콘솔 에러`를 함께 기록.

| 단계 | 파일 접두어 | 결과 |
|---|---|---|
| 변경 전 | `01-before-*` | 넘침 없음, 에러 없음 |
| 1차 변경 후 | `02-after-*` | 넘침 없음, 에러 없음 |
| 최종 | `03-final-*` | 넘침 없음, 에러 없음 |

## 이번에 바꾼 디자인

1. **메인 화면 우상단 "대표 사례 · Dowhat DS" 카드 제거** — Dowhat DS는 프로젝트 타일로 열리게 정리(카드 대신 타일, 핸드오프 7번 결정). `Tv.tsx`, `tv.module.css`.
2. **Dowhat 프로젝트 설명 줄바꿈** — `/ds-` 와 `make` 사이에서 끊기던 것을 명령어 단위로 묶음(`keepCommandsWhole`). 비교: `01-before-desk-work-dowhat.png`(이미 반영된 상태로 찍힘) → 이전 상태는 검수 캡처에서 확인.
3. **사례 페이지 체험 데모(`workflowDemo.module.css`)** — 밝은 베이지 + 연두 포인트로 페이지(검정 + `#FFEE00`)와 따로 놀던 것을 같은 톤으로 통일. 한글 라벨이 고정폭 글꼴로 벌어지던 것 수정, 게이트 목록 글자 크기·위계 정리. 비교: `01-before-desk-ds-fix-after.png` ↔ `03-final-desk-ds-fix-after.png`.
4. **사례 페이지 본문(`dowhatCase.module.css`)** — Codex가 정리(검정·노랑 톤, 모바일 한 열, iframe 높이 제한).

## 기능 검수 (/ds-make · /ds-fix 체험 데모)

- `/ds-make`: 위치 선택 전 "사람이 위치를 고르면…" → `src/features/members/` 선택 후 `✓ 생성 위치 확인 / …/MemberListPage.tsx / ✓ 디자인 시스템 계약을 입력으로 사용`. 데스크톱·폰 동일.
- `/ds-fix`: 적용 전 "인라인 스타일 1 · 수정 필요" → "샘플 수정 적용" 후 모든 게이트 "통과", 코드에 `style={{` 없음.
- 회원 관리 iframe 데모: 본문 텍스트 로드 확인(데스크톱 693자, 폰 562자).
- 실제 스킬(Claude Code에서 프롬프트 입력) 검수 결과: `ds-skills-test.md`.
