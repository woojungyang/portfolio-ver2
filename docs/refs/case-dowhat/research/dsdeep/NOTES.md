# DS 문서 사이트 정밀 실측: SEED(채택) / Geist / shadcn vs 우리 DS

측정: 2026-12-21, Playwright chrome, 1440x900. 원본 `measure.json`, 스크린샷 `<slug>-<page>-<n>.png`
(slug = seed / geist / shadcn / ours). 우리: `localhost:3400/case/dowhat/ds#/components, #/atoms-button, #/organisms-datatable, #/colors`.

## 0. 결론: SEED 하나를 복제한다

이유
- Geist는 컴포넌트 **개요(그리드) 페이지가 없다**(`/geist/components`가 introduction으로 리다이렉트). 컴포넌트 페이지에 **Props 표도 없다**. 우리가 필요한 (a)(b) 중 (a)가 비어 있고 (b)도 절반이다.
- shadcn 개요는 썸네일 없는 텍스트 3열 목록이라 "카드 그리드" 요구에 안 맞는다.
- SEED는 개요 3열 썸네일 그리드 + 미리보기/코드 탭 프리뷰 + Props 표 + 우측 TOC가 전부 있다. 우리 DS는 이미 SEED 골격(사이드바 / 본문 / TOC, 60px h1, 3열 썸네일)이라 **차이만 메우면 되고** 이식 비용이 가장 낮다. 한글 폰트도 같은 계열(Pretendard)이다.
- 정정: 이전 NOTES의 "회색 면 + radius 24 프리뷰"는 **현재 SEED와 다르다**. 지금 SEED 프리뷰는 흰 바탕 + 1px 보더 + 상단 탭 헤더다. 개요 썸네일도 라이브 컴포넌트가 아니라 **정적 이미지(img object-cover)**다. 우리도 이미 img라서 같은 방식이다.

## 1. SEED 실측 스펙

### 페이지 골격 (1440)
| 영역 | 값 |
|---|---|
| 헤더 | sticky, h 76, 로고 x16, 메뉴 중앙(x366~1074, 항목 h36, padding 6/12, radius 8, 16/400 #1a1c20), 우측 다크모드/검색 원형 버튼 |
| 좌 사이드바 | 0~240, 항목은 x12~228(w216) h40 padding 0 8, radius 8, 14/400/lh20, 비활성 #555d6d, 활성 bg rgba(0,0,0,.047) + 글자 #1a1c20(굵기 400). 그룹 라벨 12/16, padding 6 10 4, 색 #555d6d 70% 투명도. 상단에 버전 셀렉트 h36 |
| 본문 | main x240~1240(w1000), article padding 56/32/24. 콘텐츠 x290~1190 = **900** |
| 우 TOC | x1240~1440(w200). 제목 "목차" 12px. 항목 12/400/lh20, padding 6 0 6 20(2뎁스 32). 비활성 #555d6d, 활성 #0f172a, 좌측 세로 가이드선 |
| 개요 페이지 | TOC 없음. 콘텐츠 x272~1408 = **1136** |

### 타입 (Pretendard Variable)
| 요소 | 값 |
|---|---|
| h1 | 60/500, lh66, 자간 -1.5px, #1a1c20 |
| 리드 | 16/300, lh24, #555d6d, margin-top 16 (h1 아래), margin-bottom 32 |
| h2 | 24/500, lh32, 자간 0, margin-top 48, margin-bottom 24 |
| h3 | 20/500, lh32, margin-bottom 12 |
| 본문 | 16/400, lh28(prose), 색 #1a1c20 90% |
| 개요 카드 제목 | **20/500, lh30**, #1a1c20 |
| 페이지 헤더 수직 | 헤더 하단(76)에서 h1 상단(192)까지 116. 브레드크럼("React", 14px)은 y150, 우측 "LLMS.txt" 버튼 h36 radius 8 bg rgba(0,0,0,.047) |

### (a) 컴포넌트 개요 그리드
- `ul.grid` 3열, **column-gap 24, row-gap 32**, 아래 padding 40. 평면 알파벳 목록(그룹 h2 없음, 54개).
- 카드 = `a` 363x254, flex-col **gap 20**. 위 썸네일 363x204 = `aspect-video`, **radius 8**, overflow hidden, 바탕 #f3f4f5(243,244,245).
- 썸네일은 **정적 img(object-cover, 꽉 참)**, 로딩 전엔 content-placeholder 아이콘 102px이 중앙. 컴포넌트를 스케일한 라이브가 아니다.
- 카드 아래에 제목만(20/500). 보더/그림자 없음. 호버 시 img transition.
- 위쪽: h1 y140(헤더 바로 아래 64), 리드 y222, 첫 카드 y302 (리드 하단에서 56).

### (b) 컴포넌트 단일 페이지 (Action Button 기준)
- 헤더 영역: 브레드크럼+LLMS.txt → h1(60) → 리드(16/300) → 오른쪽 정렬 "사용 가능 버전" 메타(12px/14px) → 프리뷰.
- 섹션 순서: (프리뷰) → Installation(h2) → Props(h2) → Examples(h2) → 예시마다 h3 + 프리뷰.
- **프리뷰 박스**: 900x383, **border 1px solid rgba(0,0,0,.063), radius 12**, 바탕 투명(=흰), padding 0, overflow visible.
  - 헤더 행 60px: padding 12/16, 안에 pill 탭 2개(**h36, radius 9999, padding 0 14, 14/500**). 활성 bg rgba(0,0,0,.047) 글자 #1a1c20, 비활성 투명 + #555d6d. 탭 이름 "미리보기 / 코드".
  - 구분선 1px rgba(0,0,0,.063).
  - 본문 **min-height 320(실측 321)**, 컴포넌트를 flex center로 **원래 크기(스케일 없음)**. 버튼 56x40 하나. 배경 따로 없음.
  - 코드 탭을 누르면 같은 박스 안이 코드로 바뀐다(별도 "코드 보기" 바 없음).
- **코드 블록(설치)**: 같은 보더 박스(radius 12, 1px), 안 pre padding 12 0, 모노 14/22, 색 #1a1c20 90%, 토큰 색은 보라/파랑 일부.
- **Props 표**: 바깥 박스 900, 1px border, radius 12, **padding 4, 흰 바탕**. 안쪽 grid `[1fr 3fr]` = 216/648, padding 12, row-gap 16.
  - 헤더 행 "Prop / Type": 14/500 #555d6d.
  - Prop 이름: 모노 **16px**(ui-monospace) #1a1c20, 끝에 `?`.
  - Type: 인라인 code 칩 12.88px mono, bg rgba(0,0,0,.047), radius 4, padding 2 0, 유니온 `|`는 붉은색, 키워드 파랑. 행 오른쪽에 chevron(펼치면 설명). 행 높이 약 38~100(내용에 따라).
  - 열: **Prop | Type** (+ 펼침 시 설명/Default).
- 섹션 간격: 프리뷰 하단 → 다음 h2 상단 48. 예시 프리뷰끼리 h3(32)+mb12 후 박스, 박스 하단 ~32 후 다음 h3.
- 하단: 이전/다음 문서 카드 2열 438x77, bg rgba(0,0,0,.047), radius 12, padding 14 20, gap 24.

### 폼 / 데이터 컴포넌트 페이지에서 확인한 점
- Text Field, Tabs도 같은 프리뷰 틀. 프리뷰 높이는 내용에 맞게 늘어난다(Tabs 443). 즉 min-height 321, max 없음.
- Props가 여러 서브컴포넌트면 h3(모노 코드 칩 스타일, 예 `TextField`) 아래에 표가 반복되고 TOC 2뎁스에 코드 칩으로 표시.

## 2. Geist 실측 (참고만)
- 전체가 1220 셸(x110~1330), 양옆 1px 보더. 헤더 65, 사이드바 260. 본문 콘텐츠 862(x418~1280). TOC 없음.
- h1 40/600 lh48 자간 -2.4px #171717. 리드 20/400 lh30 #4d4d4d. h2 24/600 lh32 자간 -0.96.
- 섹션 = 풀폭 1px 가로선으로 분리, 위 48/아래 49 padding. 프리뷰 카드 862, 1px rgba(0,0,0,.08), radius 8, 하단 "Show code" 접힘 바(48, bg #fafafa, 위 1px).
- 표: th 14/500 #4d4d4d padding 0 8 h36, td 14/400 padding 10 8 lh20, 행 40. 줄무늬/보더 변형 별도 카드로 나열.
- 개요 페이지 없음, Props 표 없음 → 복제 대상 제외.

## 3. shadcn 실측 (참고만)
- 헤더 64 풀폭, 본문 640, TOC 우측 + 광고 카드. h1 30/600 lh36 자간 -0.75, h2 18.75/600.
- 프리뷰 640x399, 1px #e5e5e5, radius 18. 위 288 프리뷰 + 아래 코드 pane 108이 그라디언트로 잘려 "View Code" 버튼으로 펼침. 상단 Base UI / React Aria / Radix 탭.
- 개요는 카드 없는 텍스트 3열(18px 제목, 행 높이 48, 열 240).
- Props 표 th 15/500, td 15/400 lh22.5, 셀 padding 11 15 11 0, 보더 없음.

## 4. 우리 vs SEED 차이와 수정 목록 (시각 임팩트 순)

우리 현황(실측): 헤더 72, 사이드바 x16~256(w240) 항목 radius 10, 본문 x296~1164(**868**), TOC x1204(w220) 12/18, 폰트 **Inter**(한글은 시스템 폴백), 프리뷰 = 회색 #f2f3f6 radius 20 borderless 868x320 padding 40 + 안쪽 하단 "코드 보기" 바 48.

1. **프리뷰 프레임 교체 (가장 큼)**
   - 바탕 #f2f3f6 -> **#fff**, border **1px solid rgba(0,0,0,.063)**, radius 20 -> **12**.
   - 위에 헤더 행 추가: padding 12/16, pill 탭 "미리보기 | 코드"(h36, radius 9999, padding 0 14, 14/500, 활성 bg rgba(0,0,0,.047)), 아래 1px rgba(0,0,0,.063) 구분선.
   - 본문 min-height **320**, flex center, 컴포넌트는 스케일 없이 원 크기. 기존 하단 "코드 보기" 바(48, border-top) 삭제하고 코드는 "코드" 탭으로.
   - 코드 탭: 모노 14/22, padding 12 16, 같은 박스 안.
2. **폰트를 Pretendard Variable로** (`font-family: "Pretendard Variable", Pretendard, -apple-system, system-ui, "Apple SD Gothic Neo", sans-serif`). 현재 Inter라 한글 리드/제목 질감이 다르다. 리드 16/300 #555d6d 유지.
3. **개요 카드 스펙**
   - 제목 15/500 -> **20/500 lh30**, 썸네일-제목 gap 12 -> **20**.
   - 썸네일 radius 16 -> **8**, 바탕 #f2f3f6 -> **#f3f4f5**, aspect-video 유지.
   - 열 gap 16 -> **24**, 행 gap **32**(현재 카드 하단 여백 포함 약 40 -> 32).
   - 개요 페이지는 TOC를 숨기고 콘텐츠 폭을 **1136**(카드 363x204)로 넓힌다. 현재 279x157은 작아 보인다. 그룹 h2(Primitives/Atoms...)는 유지해도 되지만 24/500, margin-top 48, mb 24.
4. **본문 폭/배치**: 콘텐츠 **900**(x290), 사이드바 240(항목 x12~228, w216, radius **8**, padding 0 8), TOC **200**(x1240). 현재 868/240(x16)/220이라 모든 컬럼이 살짝 좁고 어긋난다. 헤더 높이 72 -> **76**.
5. **사이드바 색/굵기**: 비활성 글자 #1a1c20 -> **#555d6d**, 활성 weight 500 -> **400**, 활성 bg #f2f3f6 -> **rgba(0,0,0,.047)**, 그룹 라벨 12px/16, 색 #555d6d 70%.
6. **Props 표 구조**: 현재 "이름 칩 + 설명" 2열(행 58, 상단 1px 선만, 접기 버튼 있음) -> SEED식 **박스 표**: 외곽 1px rgba(0,0,0,.063) radius 12 padding 4, 안쪽 grid 216/648, padding 12, row-gap 16, 헤더 "Prop / Type" 14/500 #555d6d, prop 이름 모노 16px, **타입 칩**(12.88px mono, bg rgba(0,0,0,.047), radius 4, padding 2 4) 열 추가. 설명은 chevron 펼침 또는 3열째로. "나머지 N개 더 보기" 버튼 제거(전체 노출 또는 박스 내 스크롤).
7. **제목 리듬**: h1 자간 -1.8 -> **-1.5px**. h2 자간 -0.48 -> **0**, margin-top **48**, margin-bottom 16 -> **24**. h3 20/500 mb 14 -> **12**(lh32 유지). 페이지 상단: 브레드크럼 y150, h1 y192(헤더 하단에서 116), 현재는 99라서 약 17px 더 내린다. 리드 하단 -> 첫 프리뷰 간격을 약 **100**(SEED는 버전 메타 줄 포함)으로, 우리는 메타 줄이 없으면 **64**.
8. **TOC 세부**: 폭 220 -> **200**, 항목 lh18 -> **20**, padding 6 0 6 **20**(2뎁스 **32**), 활성 색 #0f172a, 좌측 가이드선 1px rgba(0,0,0,.063). 제목 "목차" 12px.

추가(낮음)
- 프리뷰 본문이 긴 컴포넌트(DataTable)는 현재 회색 면 위에 흰 표가 얹혀 이중 박스처럼 보인다. 흰 박스(수정 1)가 되면 해결되고, 표 컨테이너 자체 보더/배경은 제거.
- 하단 이전/다음 카드: 현재 bg #f7f8fa 계열 -> SEED 438x77, bg rgba(0,0,0,.047), radius 12, padding 14/20, 라벨 14/400 + 제목 16/500, gap 24.
- 우리 "Storybook 스토리 N / JSDoc props N" 배지는 SEED에 없다. 유지해도 되지만 리드 아래 한 줄 메타(12px #555d6d, 우측 정렬)로 낮추면 SEED 리듬에 맞는다.
- Foundations/Color 페이지(#/colors)는 팔레트 스와치 레이아웃이 이미 깔끔함. 헤더 영역만 위 4,7번 값 적용.

## 5. 파일
- 스크린샷: `seed-overview-1..2, seed-button-1..6, seed-textfield-*, seed-tabs-*, geist-{button,input,table}-*, shadcn-{overview,button,input,tabs}-*, ours-{components,button,datatable,colors}-*`
- 측정 원본: `measure.json` (페이지별 h1/h2/h3/p, frame rect, 박스/코드/표 스타일). 스크립트: `/private/tmp/claude-501/s/166657498928/scratchpad/dsdeep/`
