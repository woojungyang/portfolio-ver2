# 핸드오프 — redesign-a5 감도 다듬기 (2026-12-15)

## 지금 상태

- **브랜치:** `redesign-a5`
- **마지막 커밋:** b5d7e8e. 이번 작업은 **커밋하지 않았고, 배포도 하지 않았어요.**
- **라이브** (https://portfolio-woojungyang.web.app): b5d7e8e에 파비콘 교체만 더한 버전이에요. 이번 변경은 아직 올라가지 않았어요.
- **작업 트리:** 내 변경과 **다른 세션이 한 변경이 섞여 있어요.** 아래 표를 보고 구분하세요.

## 이번에 한 일 (내 변경)

| 파일 | 내용 |
|---|---|
| `src/a5/components/Title.tsx` | 이름을 크롬 회색 판에서 **노란 버블 글자**로 바꿨어요. Lilita One, 기울임, `#121212` 외곽선과 아래 왼쪽 그림자예요. 예전 판은 git b5d7e8e에 있어요. |
| `src/a5/components/Burst.tsx` | 별을 레퍼런스처럼 바꿨어요. 바늘 12개, 큰 흰 몸통, 검은 외곽선 없음, 그림자는 옅은 회색이에요. "×"와 "AND I'M A"도 다른 줄과 함께 튀어나오게 했어요. |
| `src/a5/a5.module.css` | 노랑을 `#ffee00` 하나로 통일했어요 (레퍼런스 값). 별 면은 흰색이고 외곽선을 없앴어요. 이름 클래스는 `.burstNameInk`와 `.burstNameFace`예요. 예전 `.nameInk`/`.nameFace`와 이름이 겹쳐서 바꿨어요. 글자 떨림 애니메이션은 뺐어요. 세로 화면 이름 폭은 52%예요. |
| `src/a5/components/Room.tsx` | 방 그림 전체를 흑백으로 만들고 대비를 올렸어요 (얼굴과 파란 눈이 컬러였어요). 화면 가장자리로 갈수록 어두워지는 조명 원도 넣었어요. |
| `src/a5/components/Tv.tsx` | 물음표 레몬을 둥근 몸통에 양끝 꼭지가 있는 모양으로 다시 그렸어요. 안쪽 선은 4.4이고 크기에 맞춰 같이 커져요. OPEN TO WORK 스티커는 PNG에서 SVG 마름모로 바꿨어요 (`#1d8139`, 노란 안쪽 선). 가장자리 타일에는 흐림과 색 번짐을 더 줬어요 (`ca = min(8, round(6·r²))`, blur는 ca×0.75). 유리 가장자리는 feather 14로 부드럽게 했어요. |
| `src/a5/components/tv.module.css` | 스티커를 -14° 기울이고 글자를 노랑으로, 가운데 정렬했어요. "Let's Talk"는 Figtree 600이에요. 스캔라인은 고해상도 화면에서 기기 픽셀 2개 간격으로 촘촘하게 했어요. "드래그해서 둘러보기" 힌트는 배경 박스를 빼고 13px 반투명 글씨로 바꿨어요. |
| `public/index.html` | Lilita One을 추가했어요 (`display=swap`). |
| `public/*` 아이콘, `manifest.json` | 파비콘 작업이에요. **이미 라이브에 배포했고**, 커밋은 안 했어요. |

## 다른 세션이 한 변경 (내가 한 게 아님, 검증 안 함)

- `Tv.tsx`, `tv.module.css`: 오른쪽 위에 노란 테두리 **"대표 사례 · Dowhat DS 자세히 보기"** 카드를 추가했어요. 힌트와 도움말 문구도 한글로 바꿨어요. 열린 프로젝트에는 "사례 자세히 보기" 링크가 생겼어요 (`/case/dowhat`).
- `tvTiles.tsx`: Dowhat 타일을 맨 앞에 두고, Skills 설명을 바꿨어요.
- `data.ts`: 프로젝트 area와 desc 문구를 한글로 다듬었어요.
- `src/index.js`, `src/a5/DowhatCase.tsx`, `dowhatCase.module.css`: `/case/dowhat` 페이지예요 (새 파일).

## 검증한 것

- `tsc`는 오류가 없어요. production build는 "Compiled with warnings"였어요 (기존 레거시 파일 경고). 마지막 작은 수정 3개 전에 돌린 결과예요.
- 로컬(localhost:3400)에서 데스크톱 1512×982와 iPhone 13으로 찍었고, 페이지 오류는 없었어요.
  - 이름이 노랗고 별 안에 들어가요.
  - 스티커와 레몬이 레퍼런스와 같은 모양이에요.
  - 방은 흑백이에요.
- **아직 눈으로 확인 못 한 것:** 마지막 수정 3개 (가장자리 흐림 세기, feather 14, ×/AND I'M A 등장 타이밍).
  - 캡처는 찍어 뒀어요: `/private/tmp/claude-501/-Users-woojungyang-------portfolio-ver2/04541c16-fe6f-4f4e-97c4-798ca200f87d/scratchpad/final/v4-desk.png`, `…/final/v4-phone.png`, `…/final/v4-desk-next.png`.
  - 임시 폴더라 지워질 수 있어요. 지워졌으면 다시 찍으면 돼요.

## 이어서 할 일 (우선순위 순)

1. **v4 캡처 확인.** 가장자리 타일이 너무 뭉개지면 `Tv.tsx`의 `ca` 식이나 blur 배율을 낮춰요.
2. **배포.**
   - `CI=false GENERATE_SOURCEMAP=false npx react-scripts build`
   - `firebase deploy --only hosting --project portfolio-woojungyang`
   - 다른 세션의 "대표 사례" 카드도 같이 나가요. 내보낼지 먼저 정하세요.
3. **커밋.**
   - 넣지 않을 것: `outputs/`, `Pre-Build Studio 기술 기획서.html`, `public/resume.pdf.bak_1122_2105`, 안 쓰는 `hero-layered` 시안 PNG들, `coding-character-hero.png`, `hero-screen-texture.png`, `profile-character-face.png`.
   - `open-to-work-sticker.png`는 이제 Tv에서 안 쓰지만, 예전 `Hero.tsx`가 아직 import해요.
4. **방 그림 새로 그리기 (새 그림 필요, 효과 가장 큼).**
   - 지금은 치비 캐릭터와 다른 화풍의 방이 섞여 있고, 소품이 40개 정도라 산만해요.
   - "BLNK 18Z" 같은 깨진 글씨와 거미줄도 있어요.
   - 다시 그릴 때: 한 화풍, 소품 10개 이하, 검정·흰색·회색 2단계, 캐릭터가 화면 높이의 40% 이상. ntch의 소품 배치를 그대로 따라 하지 말 것.
5. **프로젝트 썸네일 (새 이미지 필요).**
   - 10개 중 6개가 회색 와이어프레임(`tvTiles.tsx` `LAYOUT`)이라 로딩 화면처럼 보여요.
   - 실제 화면을 캡처해서 풀컬러로 넣고, 기기 프레임 스타일을 하나로 맞춰요.
6. **폰 첫 화면 크기 다시 재기.**
   - 리뷰 의견: ntch는 패널이 화면의 약 66%, 우리는 약 50%예요.
   - 이전 debug 로그 측정(phone z0.43)과 맞지 않아요. ntch 인트로가 끝난 뒤(약 12초) 다시 재고 나서 `tvTiles.tsx` `introFor`를 조정하세요.
7. **화면 위 버튼 정리.** 레퍼런스에는 모서리 스티커 2개뿐이에요. "대표 사례" 카드를 둘지, Dowhat 타일을 방 옆에 두는 것으로 대신할지 정해야 해요.
8. **폰트 줄이기.** `index.html`이 8개 넘는 폰트를 불러와요. 이 페이지에 필요한 건 Lilita One(이름), Bricolage 75%/800(대문자), Figtree·Pretendard(본문)예요. 열린 프로젝트의 한글 제목은 얇게 보여서 더 굵은 한글 폰트가 필요해요.
9. **인트로 리듬.** 레퍼런스는 약 1.2초에 방으로 넘어가고 멈춰요. 우리는 약 2.3초에 자리 잡고, 별 외곽선이 계속 흔들려요. 흔들림을 2회로 제한하는 걸 검토하세요.
10. **작은 버그.**
    - 폰에서 모니터의 "> HELLO" 앞부분이 잘려요. 글자는 x=964에 있는데, 폰 crop은 약 1060부터 보여줘요 (`Room.tsx`).
    - `FULL_VIEW` 높이 941과 실제 이미지 높이 942가 달라요.
    - `burstShiver` keyframes가 이제 안 쓰여요.
    - Lilita One을 preload하는 걸 검토하세요.
11. **열린 프로젝트 링크 버튼.** `.hudLinks`의 알약 버튼을 노란 밑줄 텍스트 링크로 바꾸는 걸 검토하세요.

## 레퍼런스(ntch.design)에서 확인한 값

- **색:** 노랑 `#FFEE00`, 스티커 초록 `#1D8139`, 잉크 `#121212`, 별 `#FEFEFE`
- **폰트:** GT Walsheim Condensed Medium/Ultra Bold, GT Walsheim Medium (유료라 무료 대체를 씀)
- **SVG 에셋:** 이름 로고(`/hero/ilnaz-logo.svg`), 별(`/hero/star.svg`), 스티커(`/ui/sticker-help.svg`, `/ui/sticker-open-to-work.svg`) 모두 SVG예요.
- **캡처 규칙:** 쿠키나 동의 버튼은 누르지 않아요. 보기, 휠, 키 입력, URL 이동만 써요.
