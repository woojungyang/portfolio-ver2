# 디자인 시스템 사이트 레퍼런스 (1440x900 실측)

스크린샷: 이 폴더의 `<slug>-<home|overview|component|color>.png`. 원본 측정값은 `measure.json`.
타입 표기: 폰트 크기/굵기 색 line-height. 확인 일자 2026-12-21. 후보 중 접속 불가: Park UI(타임아웃), Spotify Encore(도메인 없음). Spectrum은 URL 404, Montage/Seed는 재측정함.

## 순위
1. seed 2. geist 3. shadcn 4. radix 5. montage 6. untitled 7. chakra 8. ark 9. fluent2 10. atlassian
(차점: primer, mantine, m3 / 제외 사유: antd·carbon·govuk은 문서가 빽빽하고 구식 느낌, polaris는 shopify.dev로 리다이렉트)

---
## 1. seed (당근)
- URL: https://seed-design.io / /components / /components/action-button / /foundations/color
- 파일: seed-home / seed-overview / seed-component / seed-color .png
- 스켈레톤: 상단 nav 풀폭(로고 좌, 메뉴 중앙, 다크모드·검색 우). 좌 사이드바 240px(활성 항목 회색 pill, radius 약 8), 본문 900px(x290~1190), 우 TOC 약 200px(세로 가이드 라인 + 들여쓰기).
- 타입: Pretendard Variable. h1 60/500 #1a1c20 lh66, h2 24/500 lh32, body 16/400 lh24. 배경 #fff. h1이 매우 크고 weight는 500으로 낮춰 세련됨.
- 프리뷰 프레임: overview는 3열 카드, 카드 상단 회색(#eeeff1) 면에 라이브 컴포넌트 중앙 정렬, 제목은 카드 아래 밖에. 컴포넌트 페이지는 900x470 회색 면 + radius 약 24, 큼직한 실물(라이브) 중앙.
- 따라할 점: 회색 면에 큰 실물 하나만 두는 프리뷰, 패딩 넉넉, 카드 외곽선 없음. 색 페이지는 다크 면 위 도형 오브제 히어로. 홈은 거대 타이포 모션. 플랫폼 체크 뱃지(Figma/React/iOS/Android).

## 2. geist (Vercel)
- URL: https://vercel.com/geist/introduction , /geist/button , /geist/colors
- 파일: geist-home / geist-overview(=introduction) / geist-component / geist-color .png
- 스켈레톤: 전체가 1220px 중앙 쉘(x110~1330)에 양옆 1px 보더. 사이드바 260px, 헤더 64px(검색 ⌘K), 본문 960px. TOC 없음.
- 타입: Geist Sans. h1 40/600 #171717 lh48(자간 타이트), h2 24/600 lh32, body 16/400 lh24. 배경 #fafafa/#fff.
- 프리뷰: 흰 카드 1px 보더 radius 약 8, 상단 영역에 컴포넌트, 하단 "Show code" 접힘 바(회색 띠). 섹션 사이는 풀폭 가로선으로 구분.
- 따라할 점: 섹션을 가로선+넉넉한 패딩(약 48)으로 분할, 소개 페이지의 2x2 비주얼 타일(브랜드/컴포넌트/컬러/타입), 컬러 페이지의 10단계 스케일 스와치 그리드(라벨 좌측 고정, 우클릭 복사).

## 3. shadcn/ui
- URL: https://ui.shadcn.com , /docs/components , /docs/components/base/button , /colors
- 파일: shadcn-home / shadcn-overview / shadcn-component / shadcn-color .png
- 스켈레톤: 상단 nav 풀폭 64px(텍스트 메뉴, 검색 pill, GitHub 별수, 검정 "New" 버튼). 좌 사이드바 약 250(활성 pill), 본문 640px, 우 TOC 약 200 + Vercel 광고 카드.
- 타입: Geist. h1 30/600 #000 lh36, h2 18.75/600 lh26, body 16/400 lh24. 배경 흰색.
- 프리뷰: 640x400 흰 카드, 1px 보더 radius 약 16, 가운데 컴포넌트, 하단 코드는 그라디언트로 페이드되고 "View Code" 버튼으로 펼침. 상단에 Base UI / React Aria / Radix 탭.
- 따라할 점: 홈 히어로 아래 컴포넌트 조합 카드 4열 매소닉(실제 라이브 UI 콜라주), overview는 카드 없이 텍스트 3열 목록, 우측 TOC 활성 하이라이트, "Copy Page" 액션.

## 4. radix (Themes)
- URL: https://www.radix-ui.com/themes , /themes/docs/components/button , /themes/docs/theme/color
- 파일: radix-home / radix-component / radix-color .png (overview는 component와 동일 페이지)
- 스켈레톤: 상단 nav 48px(Themes/Primitives/Icons/Colors 세그먼트), 좌 사이드바 약 250(활성은 연한 인디고 pill), 본문 730px(x428~1158), 우 "Quick nav" 250.
- 타입: Untitled Sans. h1 35/500 #1c2024 lh40, h2 24/500 lh30, body 16/400. 부제는 회색 20px.
- 프리뷰: 연한 보더 radius 약 8, 위는 라이브 컴포넌트, 아래는 코드 블록이 같은 박스(옅은 인디고 tint). API 표는 보더 박스 + 인라인 코드 pill.
- 따라할 점: 홈 히어로가 세리프 대형 헤드라인 + 파스텔 그라디언트 위에 라이브 UI 카드(팀 목록, 알림 토글, 카드, 인보이스)가 우측으로 흘러넘침. 컬러 페이지 스와치 9열.

## 5. montage (원티드)
- URL: https://montage.wanted.co.kr , /docs/components , /docs/components/actions/button/design , /docs/foundations/base-material/colors/semantic
- 파일: montage-home / montage-overview / montage-component / montage-color .png
- 스켈레톤: 1080px 중앙 컨테이너(x190~1250), 상단 nav 얇음(중앙 4메뉴). 좌 사이드바 180px(활성 pill + 화살표), 본문 710px(x500~1210). TOC 없음, 상단 탭(Design/Web/iOS/Android).
- 타입: Pretendard Variable. h1 36/700 #000 lh48, h2 22/600 #171719 lh30, body 16/400. 사이드바 그룹 라벨은 11px 연회색.
- 프리뷰: overview는 5열 가까운 작은 썸네일(#fafafa 면, radius 약 12, 그라디언트 테두리 디바이스 프레임 안에 컴포넌트), 이름은 아래. 상세는 710x300 흰 박스 1px 보더 radius 24.
- 따라할 점: 홈 히어로가 블러 3D 도형 마퀴 + 중앙 정렬 큰 영문 헤드라인 + 한글 서브카피, 디바이스 프레임 그라디언트 테두리 오브제, 좁은 단일 컬럼의 읽기 좋은 폭, 시맨틱 컬러를 가로 막대 띠로 표현.

## 6. untitled (Untitled UI React)
- URL: https://www.untitledui.com/react/components , /react/components/buttons (color 페이지는 404)
- 파일: untitled-overview / untitled-component .png
- 스켈레톤: 좌 사이드바 248(아이콘+라벨), 상단 빵부스러기 바 56px(우측 로그인/Get PRO 보라 버튼), 본문 1128px 풀폭 가까이.
- 타입: Inter. h1 24/600 lh32, h2 20/600 lh30, body 16/400 lh24. 배경 흰색.
- 프리뷰: 1128x320 큰 박스 1px 보더 radius 24, 중앙에 라이브 버튼 3종, 우상단 Preview/Code 세그먼트 + 다크모드 토글 + 복사 아이콘. 점선 구분선.
- 따라할 점: Preview/Code 세그먼트 컨트롤, 프리뷰 박스 단독 대형, 점선 섹션 구분, FREE 뱃지.

## 7. chakra
- URL: https://chakra-ui.com , /docs/components/concepts/overview , /docs/components/button , /docs/theming/customization/colors
- 파일: chakra-home / chakra-overview / chakra-component / chakra-color .png
- 스켈레톤: 상단 배너(그라디언트) + nav 2단(상위 Docs/Showcase, 하위 Get Started/Components/…/Theming 탭). 좌 사이드바 약 250(활성 민트 pill), 본문 780(x324~1104), 우 TOC 약 250.
- 타입: Wix Madefor Text. h1 30/600 #09090b lh38, h2 20.8/600, body 16/400 lh24.
- 프리뷰: Preview/Code 탭 + 1px 보더 radius 약 8 박스, 라이브 예제, 아래 다크 코드 블록(#18181b).
- 따라할 점: 홈 히어로 타이핑 효과 헤드라인("with speed" 민트 하이라이트 블록) + 설치 커맨드 칩, 그 아래 컴포넌트 라이브 카드 가로 스트립(카드 400x260, 하단 모노 라벨).

## 8. ark (Ark UI)
- URL: https://ark-ui.com/docs/components/dialog , /accordion , /color-picker (홈은 타임아웃)
- 파일: ark-overview(accordion) / ark-component(dialog) / ark-color(color-picker) .png
- 스켈레톤: 좌 사이드바 272(그룹 접힘), 상단 nav 64px(프레임워크 셀렉터), 본문 720, 우 TOC 약 250.
- 타입: Wix Madefor Text. h1 36/700 #21201c lh44, h2 18/600 회색 #63635e(부제), body 16/400. 배경 따뜻한 오프화이트 #fdfdfc.
- 프리뷰: 720x160 보더 박스 radius 약 4, 라이브 트리거 하나만. 아래에 큐레이트된 예제 카드 2열, "Anatomy" 섹션은 붉은 면 위 라벨 선 다이어그램.
- 따라할 점: 해부도(Anatomy) 다이어그램 섹션, "Copy Page" 버튼, 크림톤 배경에 주황 포인트.

## 9. fluent2 (Microsoft)
- URL: https://fluent2.microsoft.design , /components/web/react/core/button/usage , /color
- 파일: fluent2-home / fluent2-component / fluent2-color .png
- 스켈레톤: 좌 사이드바 320(로고+검색 포함, 항목 사이 구분선), 본문 약 770, 우 TOC "On this page"(활성 좌측 바).
- 타입: Segoe UI. 홈 h1 68/600 lh92, 상세 h1 약 60, h2 32/600 lh40, body 18/400.
- 프리뷰: 770x200 흰 박스 radius 약 12 + 하단 검정 "Open in CodeSandbox" 바. 리소스 카드 3열(그림자 + 아이콘).
- 따라할 점: 홈 히어로의 3D 유리 도형 + 대형 "Fluent 2" 타이틀 + Design/Develop 2카드. 사이드바에 Figma/Dev 분기.

## 10. atlassian
- URL: https://atlassian.design , /components , /components/button/examples , /foundations/color
- 파일: atlassian-overview / atlassian-component / atlassian-color .png (홈은 로딩 상태라 빈 화면)
- 스켈레톤: 상단 nav 70px, 좌 사이드바 350(트리 + Beta/Caution 뱃지), 본문 약 980(x405~1385), 우 Contents 약 180.
- 타입: Atlassian Sans. h1 40/700 #292a2e lh44, h2 16/653(섹션은 24), body 14/400 lh20.
- 프리뷰: 체커보드 배경 프리뷰 + 하단 툴바(Styles / Copy code / Edit in sandbox) + 코드 블록이 한 박스에 결합, 상단 탭 Examples/Code/Usage/Changelog.
- 따라할 점: 프리뷰+툴바+코드 결합 박스, 상태 뱃지(Caution/Beta), 파란 안내 콜아웃.

---
## 차점 메모
- primer: 사이드바 300, 본문 730, TOC 우. 프리뷰 박스 단순. React/Rails/Figma 리소스 카드 3개와 Ready 뱃지 패턴은 참고할 만함.
- mantine: 프리뷰 + 우측 컨트롤 패널(Variant/Color/Size/Radius 슬라이더)이 가장 인터랙티브. 화면은 다소 밀도 높음.
- m3: 좌측 아이콘 레일 88px, 대형 둥근 카드 히어로. 화려하지만 구조가 독자적이라 이식 난이도 높음.
- antd/carbon/govuk: 정보 구조는 훌륭하나 시각이 구식 또는 밀도가 높아 제외.

## 공통 패턴 요약
- 본문 폭 640~960, 사이드바 240~320, TOC 200~250.
- h1 30~60px, weight 500~700, 자간 타이트. body 16/24.
- 프리뷰는 "회색 면(seed) 또는 1px 보더 흰 카드(geist/shadcn/untitled)" 두 계열. 둘 다 radius 16~24, 패딩 넉넉, 코드는 접거나 탭으로 분리.
