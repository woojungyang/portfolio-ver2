# AI 코딩/디자인 에이전트 제품 — 결과물 시연 포맷 리서치

촬영: Playwright, Chrome, 1440x900, load + 3000ms, 900px 스크롤 최대 6컷. 파일은 이 폴더 `<slug>-<n>.png`.
경로 접두: `/Users/woojungyang/포트폴리오/portfolio-ver2/docs/refs/case-dowhat/research/aidemo/` (아래는 파일명만 적음)
스크립트: `/private/tmp/claude-501/s/166657498928/scratchpad/aidemo/` (shoot.js, shoot2.js, int1.js, meas.js, sheet.js)

## 로드 확인 요약
- 로드 OK: v0, v0docs, bolt, impeccable(+docs/slop/gallery), jakub.kr, cursor, cursor-bugbot, copilot, linear-ai, vercel-ai, stitch, relume, magicpatterns, uizard, framer-ai, figmamake, claudecode, coderabbit, graphite, amp, greptile, devin
- lovable.dev: HTTP 403 (Cloudflare 챌린지), 캡처 전부 빈 화면 — 사용 불가
- impeccable.style/live: 404 (Live 섹션은 홈의 "Impeccable in action"에 있음)
- stitch: 스크롤 컨테이너가 내부라 6컷이 전부 같은 첫 화면 (stitch-1만 유효)
- v0 홈: 같은 이유로 스크롤 무효 (v0-1만 유효). v0는 "프롬프트창 + 템플릿 썸네일 그리드"가 전부라 에이전트 결과물 시연이 약함
- jakub.kr: 개인 사이트. "Skills — agent skills 모음"은 텍스트 리스트 한 줄뿐, 시연 없음 (스킬 소개 포맷으로는 참고 가치 낮음)
- warp: 캡처는 했으나 비중 낮아 제외

---

## 1. 사이트별 노트

### impeccable.style  (최우선 레퍼런스, 스킬/슬래시커맨드 제품이라 우리와 정확히 같은 종류)
URL: https://impeccable.style/ , /slop/ , /docs/ , /gallery/
파일: impeccable-1.png(히어로), impeccable-2.png(Detector), impeccable-3~4.png(커맨드 칩), impeccable-5.png(in action), impeccable-6.png(방향 갤러리), impeccable-int-1~6.png(인터랙션 상태), impeccable-slop-1~6.png, impeccable-docs-1~6.png, impeccable-gallery-1~6.png

**(a) 히어로: before/after 슬라이더 + 감지 라벨 (impeccable-1.png, int-1, int-2)**
- 포맷: 실제 UI 카드 한 장 위에 세로 슬라이더(노란 선+핸들). 왼쪽 BEFORE(AI 슬롭), 오른쪽 AFTER. 왼쪽에 노란 라벨이 카드 가장자리에서 가는 선으로 연결. 아래 알약 탭 `/polish /distill /clarify`를 누르면 샘플 카드 자체가 바뀜(int-1: 대시보드 차트, int-2: 온보딩 폼).
- 설득력: "무엇이 문제였는지"를 라벨로 이름 붙여 보여 주고, 슬라이더로 결과를 즉시 비교. 스크린샷이 아니라 실제 HTML이라 선명.
- 수치: 라벨 = JetBrains Mono 11px / weight 500 / 높이 29px / padding 0 7px / radius 2px / 배경 oklch(0.84 0.19 80.46) (앰버 노랑 약 #FFB800) / 글자색 거의 검정 / 1px 같은 색 보더. 알약 탭 컨테이너 363x48, radius 999px, padding 3px, 배경 oklch(0.92 0 0), 안쪽 inset shadow(0 1px 3px rgba .16 + 하단 흰 1px). 탭 글자 JetBrains Mono 12px, letter-spacing .24px, 탭 하나 110x38. 활성 탭은 흰 알약 + 좌측 청록 점. 라벨 전환 transition: opacity .26s / transform .34s, easing cubic-bezier(.2,.8,.2,1). 헤드라인 Alumni Sans Hero 89px/200 weight, 본문 Albert Sans, 배경 oklch(.978 0 0) 거의 흰 회색.

**(b) "Detects and removes AI slop" — 감지 라벨이 붙은 모자이크 (impeccable-2.png, int-3.png)**
- 포맷: 파스텔 배경의 6개 타일(2x3 모자이크) 각각에 AI 티 나는 UI 조각을 두고, 문제 부위를 노란 1px 박스 + 좌상단 노란 라벨("AI beige + serif", "Soft rounded card", "Side-tab border", "Eyebrow chip", "Pulsing status dot", "Cards in cards")로 표시. 우상단 토글 "Detector on"을 끄면(int-3) 라벨이 사라지고 순수 UI만 남음.
- 설득력: 라벨 문구가 구체적이고 이름이 붙어 있어 "규칙 위반 = 이름 있는 패턴"으로 읽힘. 켜고 끄는 토글이 체험을 만듦. 카피 "63 checks"처럼 수량 숫자 노출.
- 수치: 섹션 좌우 여백 56px, 모자이크 폭 1328px(56~1384), 타일 높이 약 266px 2행, 라벨 11px mono, 박스 윤곽 1px #FFB800 계열, 토글 162x30 / 글자 18px.
- /slop/ 페이지(impeccable-slop-1~6): 좌측 카테고리 사이드바(전체 69, 디자인시스템 4, 타이포 13 …) + 우측 3열 카드 그리드. 카드 = 회색 썸네일(나쁜 예) + 캡션 + "Caught in your source" 보조 문구. 전수 목록으로서 신뢰감.

**(c) "Start with what you want to change" — 커맨드 키보드 + 비교 슬라이더 (impeccable-3.png, 4.png, int-4, int-5)**
- 포맷: 샘플 인터페이스("Invite your team" 폼) 좌측 + 우측에 커맨드명(큰 글자 "typeset") + 검은 코드 필 `/impeccable typeset` + 설명. 하단에 CREATE/EVALUATE/REFINE/SIMPLIFY/HARDEN/SYSTEM 그룹으로 24개 커맨드가 "믹서 페이더(세로 슬라이더)"와 키캡 버튼으로 배치. "Drag a slider to compare" 안내. critique 선택 시(int-5) 샘플 위에 번호 마커 1~6과 점수(5.2)가 오버레이.
- 설득력: 커맨드마다 결과가 샘플에 즉시 적용. 문구 칩 4개("Make text easier to read" 등)로 입문 쉬움.
- 수치: 칩 183x40, radius 5px, 14px, padding 6/14, 흰 배경 + 3겹 미세 shadow(inset 흰 1px, 0 1px rgba .14, 0 2px 3px rgba .08). 커맨드 키캡 약 72x44, radius 4px, mono 13px. 컨테이너 radius 약 20px, 배경 #FAFAFA, 큰 부드러운 shadow.

**(d) "Impeccable in action" — 에이전트 로그(좌) + 라이브 프리뷰(우) (impeccable-5.png)**  <- /ds-make 추천 후보
- 포맷: macOS 창 크롬(트래픽 라이트 3개, 제목 "main", 우측 "Claudex Cocursor") 안에 2분할. 좌 = 검은 터미널 패널(Working tree, 사용자 프롬프트, "Agent" 라벨 + 진행 로그: `DESIGN.md loaded / Existing system preserved`, `4 tells found / AI beige · italic serif · side-tab · pulsing dot`, `Written to source / 0 detector findings`), 하단 입력창에 `/impeccable polish` 타이핑 애니메이션. 우 = 브라우저(주소창 localhost:3000) 안에 실제 호텔 사이트 프리뷰가 바뀌고, 하단에 떠 있는 어두운 알약 툴바(Pick / + / 눈 / 팔레트 / Steer / 마이크 / X).
- 설득력: "에이전트가 한 일(로그)"과 "그 결과(실제 페이지)"가 한 화면에 병치. 로그 줄마다 보조 문구(회색 12px)로 근거를 줌. 라이브 툴바는 "수정 가능한 상태"를 암시.
- 수치: 창 폭 1328px(56~1384), 높이 약 520~560px. 좌패널 폭 약 664px(50%), 배경 거의 검정, 로그 본문 흰색 15px / 보조 회색 oklch(.68 0 0) 12px / 로그 항목 구분선 1px, 항목 높이 약 55px. 입력창 높이 약 47px, radius 6px, 1px 회색 보더, 명령 토큰은 앰버 배경칩(`/impeccable`)과 청록 칩(`polish`). 창 상단바 높이 약 48px 회색(#EEE), 모서리 radius 약 12px, 큰 shadow. 툴바 높이 38px, 배경 #151515, radius 10px.

**(e) 방향 갤러리 (impeccable-6.png)**: 01 EXPLORE DIRECTIONS(6장 타일, 살짝 기울인 카드 + 라벨 GRAPHIC/ATMOSPHERE/INTERACTION) / 02 SEE ONE BUILT(1장 풀 결과 + "Explore the result"). 번호 매긴 2단계 구성, 노란 번호 배지.

**(f) 문서 /docs/ (impeccable-docs-2~3.png)**: "See it change your page" — 24개 커맨드 카드 4열 그리드, 각 카드 상단에 before|after 분할 썸네일(세로 검은 선으로 분할, 좌하단 "before" 우하단 "after" 미니 라벨), 아래 mono 커맨드명 + 한 줄 설명. 카드 폭 약 244px, 썸네일 높이 약 166px, radius 8px.

---

### cursor.com/bugbot  (ds-fix 후보 2순위)
URL: https://cursor.com/ko/bugbot (영문 /bugbot). 파일: cursor-bugbot-1.png ~ 3.png (본문은 쿠키 배너가 하단을 가림)
- 포맷: 수채화 풍 배경 위에 "GitHub Pull Request" 창 목업. 안에 `cursor [bot] reviewed` 헤더, 파일 경로 `src/waymo/planner/route.ts`, 삭제행(연한 빨강 배경 -)/추가행(연한 초록 +) diff, 굵은 제목 "Route settings leak between riders", 본문에 인라인 코드(`Object.assign`) 설명, 하단 이모지 반응. 아래로 3열 카드(각각 코멘트 UI 변형), 고객 인용 3개.
- 설득력: 개발자가 매일 보는 PR 코멘트 UI를 그대로 재현해 "내 PR에 이게 달린다"가 즉시 상상됨. diff는 한 쌍(-/+)만 보여 군더더기 없음.
- 수치: 창 폭 680px(가운데 정렬), 상단바 높이 약 28px 회색, diff 행 높이 약 19px, 11~12px mono, 삭제행 #F7E0E3 / 추가행 #DFF0E3 근사, 제목 16px/600, 본문 14px. 히어로 이미지 폭 1300px, 높이 약 700px, radius 약 6px.

### coderabbit.ai  (ds-fix 후보)
URL: https://www.coderabbit.ai/ . 파일: coderabbit-1.png(첫 PR 코멘트 노출), coderabbit-4.png(상세 코멘트), coderabbit-5~6.png
- 포맷: 다크 UI에서 `coderabbitai commented just now` 코멘트 카드. "Actionable Comments" 목록에 Major(주황 점)/Minor(노랑 점) 우선순위 + 파란 한 줄 설명, 접이식 요약(Prompt for AI Agents / Codebase Context / Merge Risk / Pre-merge checks 10 ok·1 fail), 하단 "Autofix" 흰 버튼. 오른쪽에 5개 기능이 스크롤/호버로 전환(활성 항목만 흰색, 나머지 회색 60%).
- 설득력: 등급(Major/Minor)과 수치 요약(10 passed 1 failed)이 "관리되는 리뷰" 느낌. 원클릭 "Autofix"로 "찾기 + 고치기"까지 보여줌 -> /ds-fix와 정확히 매칭.
- 수치: 카드 폭 약 676px, 배경 #0F1623 근사, radius 8px, 헤더 높이 약 40px, 제목 16px/600, 행 높이 약 30px, 14px. 우측 설명 컬럼 폭 약 330px, 제목 16px/600 + 본문 16px 회색. 크림색(#D9D0C4 계열) 텍스처 배경 위에 다크 카드를 올려 대비.

### framer.com/ai  (ds-make 후보)
URL: https://www.framer.com/ai/ . 파일: framer-ai-1.png, 3.png, 5.png, 6.png
- 포맷: 실제 에디터 UI 전체 스크린(좌 Pages 트리 / 중앙 Desktop 1200 캔버스에 완성된 사이트 / 우 Agent 패널). 우측 패널에 사용자 프롬프트 말풍선, "Thought 12s", "Edited 7 layers, removed 2 · 9s", "Viewed Home 6s" 같은 작업 로그. 스크롤하면 같은 프레임에서 프롬프트/결과가 바뀜(3, 5, 6).
- 설득력: 제품 UI 자체가 데모. "Thought 12s", "Edited 2 layers" 같은 숫자 로그가 에이전트의 실제 작업을 증명.
- 수치: 에디터 프레임 폭 1200px(120~1320), 상단 툴바 높이 50px, 우패널 폭 약 260px, 좌패널 폭 약 260px, 프레임 radius 12px, 1px 보더. 헤드라인 약 56px/600, 흰색 on 검정.

### github.com/features/copilot
파일: copilot-1~6.png. 데스크톱 앱 목업(세션 목록 + 입력창 "Check the top 5 issues in this repo and open a session with a plan for each"), 탭 아코디언 4개(Start from an issue / Run tasks in parallel …)에 따라 우측 화면 전환, "Review pull requests" 카드에 diff + `Commit suggestion` 버튼(copilot-4). 어두운 배경, 초록 강조(#238636 계열). 아코디언+우측 스테이지 포맷은 안정적이지만 우리에게는 과함.

### linear.app/ai
파일: linear-ai-1~6.png. 어두운 화면에 슬랙 스레드 + 이슈 상세 겹침 목업("Save button stays disabled after pasting content", Activity 타임라인에 "Slack thread connected", 사람/에이전트 코멘트). 섹션마다 헤드라인 2줄 + 작은 링크, 아래 큰 목업 한 장(폭 약 1120px, 흰 1px 헤어라인 보더, radius 12px). 절제된 타이포, 가장 "프리미엄"한 톤. 사진 같은 글로우 배경 + 어두운 카드.

### v0.app (v0-1.png), v0 docs(v0docs-*.png)
홈 = 중앙 프롬프트창 "What do you want to create?"(폭 690px, 높이 108px, radius 12px, 1px 회색 보더) + 아래 칩 4개 + 템플릿 썸네일 3열. 결과물 시연이 아니라 "시작 화면"이 곧 데모. 모방 가치는 프롬프트창 비례 정도.

### bolt.new (bolt-1~6.png)
다크, 중앙 프롬프트창 + 아이콘 4개(Website/App/Prototype/Slides). 스크롤하면 통계 타일(98% fewer errors, 1000x)과 "Build with your design system" 섹션(H1/H2 타이포 샘플 + 색 스와치 + 토글 UI 조각) — 디자인 시스템을 UI 조각 모음으로 보여 주는 방식은 참고 가능(bolt-3.png).

### vercel.com/ai (vercel-ai-1~6.png)
흰 배경, 3열 미니 일러스트 카드(AI Gateway 궤도 도식 / Sandbox 로그 / eve 파일트리). 실제 결과물 시연은 약하고 개념도 중심.

### stitch.withgoogle.com (stitch-1.png)
검정 + 북극광 그라디언트 위 "Describe your design" 프롬프트창만 노출. 결과 시연 없음.

### relume.io -> relume.ai (relume-1~6.png)
핑크/노랑 픽셀 장식 + 프롬프트 -> 사이트맵/와이어프레임/디자인 단계 탭 UI(relume-1, 3). 장식이 강해 우리 톤과 안 맞음. 탭 단계(Brief > Sitemap > Wireframe > Design) 표현만 참고.

### magicpatterns.com (magicpatterns-1~6.png)
밝은 배경, 에디터 목업(좌 페이지 트리, 중앙 캔버스, 우 채팅). 3열 소형 카드(Design System "Use your real components" 등). "Use your real components"가 우리 가치제안과 가장 가까운 카피이나 시연 화면은 작고 흐림.

### uizard.io/autodesigner (uizard-1~6.png)
보라 그라디언트 카드 + 디바이스 선택(Mobile/Tablet/Web) + "Describe your project" 입력 UI 위젯을 그대로 노출. 브랜드 킷 데모(색 칩 + 로고 + 로그인 화면). 장식 과다.

### figma.com/make (figmamake-1~6.png)
프롬프트창 + 칩 3개 -> 스크롤하면 로딩 상태(진행 체크리스트 "Checked project setup / Install project dependencies")가 파란 줄무늬 위에 뜨는 단계(figmamake-2). 큰 결과 이미지와 커서 오버레이(figmamake-4~6). "생성 중 진행 체크리스트" 연출은 참고 가능.

### claude.com/product/claude-code (claudecode-1~6.png)
앱 UI 목업(세션 사이드바 + 대화 "We're seeing duplicate charges when customers double-click the pay button. Can you find and fix it?" + 에이전트가 "Read 3 files, searched…" 로그 + 원인 설명). 설치 환경 아이콘 행(Terminal/Web/iOS/…). 터미널 목업(claudecode-5)은 검정 창 + 흰색 mono 한 줄 질문/응답. 깔끔하나 "결과물"은 대화 텍스트.

### graphite.com/features/ai-reviews (graphite-1~6.png)
"Instant AI code review." 다크, 상단 탭형 기능 스위처(Instant reviews / 1-click fixes / High signal / Custom rules)로 하단 목업 전환. 1-click fix는 diff(빨강 `const port = 3000` / 초록 `8000`) + "Commit suggestion" 버튼. "Catch more than just typos"에서 문제 유형 칩(Logic bug / Security issue / Performance …) 색 점 분류(graphite-6). 칩 색 분류 + 코멘트 말풍선이 흩뿌려진 구성은 참고.

### greptile.com (greptile-1~6.png)
"The AI Code Reviewer" 히어로(도트 이구아나 일러스트), 3단계 일러스트(Index / Swarm / Learn). greptile-4: NVIDIA / Meta PyTorch / Solana 3열 "실제 오픈소스 PR에서 잡은 버그" 카드(repo 별 수, 파일 경로, 변경 코드 막대, 하단 한 줄 버그 설명 "Unbalanced CUDA release wipes context"). 실제 레포 이름을 붙인 사례 카드가 신뢰감 높음 — 우리는 "실제 사내 화면 이름"으로 응용 가능.

### ampcode.com (amp-1~6.png)
다크 히어로 + 우측 앱 목업(스레드 대화). 하단 "Everything your agent should give you" 3x3 미니 카드(Orbs, Portals, Spaces …) 각각 작은 일러스트 + 한 줄 설명. 후기 카드 5열. 톤은 좋으나 결과물 시연은 약함.

### devin.ai (devin-1~6.png)
라이트. 히어로 아래 큰 앱 스크린(세션 + PR 요약 "Add enterprise SSO" + diff 스트립), 번호(01 Understand and plan / 02 Code and test) 섹션마다 스크린 1장. 정보량은 많지만 글자가 작아 가독성 낮음.

### 기타
cursor.com 홈(cursor-1~6.png): 수채화 배경 위 앱 스크린 + "Mission Control" 등 풀 스크린샷 큰 이미지 반복. 한국어 로케일로 로드됨.
lovable.dev: 403으로 확인 불가. jakub.kr: 스킬 소개 시연 없음.

---

## 2. 패턴 정리 (공통 원칙)
1. 가장 설득력 있는 건 "실제 UI(스크린샷이 아닌 렌더링) + 이름 붙은 주석 라벨". impeccable만 이걸 완성도 높게 한다.
2. 에이전트가 한 일은 "로그 3줄 + 보조 회색 문구" 정도로 압축한다(impeccable "tells found / Written to source / 0 findings", Framer "Thought 12s / Edited 7 layers").
3. 결과 검증은 숫자로 마무리한다(0 detector findings, 63 checks, Pre-merge checks 10 ok · 1 fail).
4. 인터랙션은 1개 축만(토글 또는 슬라이더 또는 탭). 여러 개를 섞지 않는다.
5. 장식(그라디언트/픽셀/일러스트)이 많을수록 신뢰감이 떨어진다(relume, uizard, stitch).

---

## 3. 추천

### /ds-make 용 — "에이전트 로그(좌) + 라이브 결과 페이지(우)" 2분할 창
기준 화면: **impeccable-5.png** ("Impeccable in action"). 보조: framer-ai-1.png(우측 에이전트 로그의 숫자 로그 형식), impeccable-3.png(커맨드 필 + 큰 커맨드명).
이유: 한 줄 요청 -> 페이지 전체라는 스토리는 "입력(프롬프트)·과정(로그)·결과(실제 페이지)"가 한 화면에 있어야 증명된다. impeccable-5가 이 3요소를 가장 절제된 톤(흰 배경, 검정 패널, 앰버 포인트)으로 담았고, Framer는 같은 구조에 숫자 로그를 더해 신뢰를 준다. 스크린샷 대신 실제 렌더링 페이지(우리 DS 컴포넌트로 만든 어드민 화면)를 iframe/컴포넌트로 직접 넣으면 "진짜 DS가 쓰였다"가 선명해진다.

빌드 스펙(그대로 복사 가능):
- 컨테이너: 폭 1328px(좌우 여백 56px, 최대폭 고정), 높이 560px, radius 12px, 1px 보더 rgba(0,0,0,.08), shadow `0 24px 60px rgba(0,0,0,.10)`. 상단 크롬 바 높이 44px, 배경 #EEEEEE, 트래픽 라이트 3개(지름 11px, 간격 8px, 회색 #D0D0D0 단색), 가운데 제목 mono 11px 회색 "main".
- 좌패널(폭 50%): 배경 #0E0E0E. 상단 라벨 "Working tree" mono 11px #ABABAB. 대화 영역 padding 20px. 사용자 프롬프트 박스: 1px #333 보더, radius 6px, 흰 15px, 예) `/ds-make 주문 관리 목록 페이지 만들어줘`. 에이전트 로그: "Agent" 라벨 12px #ABABAB, 본문 흰 15px/1.55, 이어서 로그 항목 3~5개(항목 높이 55px, 위 1px #222 구분선): 1줄 흰 13px 제목 + 2줄 #ABABAB 12px 보조. 항목 예: `Design system loaded / 토큰 142 · 컴포넌트 38`, `Layout: PageHeader + FilterBar + DataTable`, `Written 6 files / 0 rule violations`. 아이콘은 항목 앞 12px 글리프(체크 = 청록, 경고 = 앰버). 하단 입력창 높이 47px, radius 6px, 1px #333, 명령 토큰은 앰버 칩(`/ds-make`)과 청록 칩(인자), 타이핑 커서 깜빡임 1s steps.
- 우패널(폭 50%): 흰 배경 브라우저 영역. 주소창 높이 36px, 가운데 알약형 `localhost:3000/orders`(mono 11px). 아래에 실제 어드민 페이지 렌더링. 하단 중앙에 떠 있는 어두운 툴바(높이 38px, radius 10px, #151515, 12px 글자) — 선택 사항.
- 인터랙션/모션: (1) 진입 시 타이핑 1.6s -> 로그 항목이 0.35s 간격으로 아래로 슬라이드 인(translateY 6px -> 0, opacity 0 -> 1, 0.26s, cubic-bezier(.2,.8,.2,1)) -> 로그가 끝나면 우측 페이지가 섹션 단위(헤더 -> 필터 -> 표) 0.3s 간격으로 스태거 등장. (2) 하단 알약 탭 3개(예: 주문 목록 / 대시보드 / 설정 폼; 알약 높이 38px, 컨테이너 radius 999px, 활성은 흰 알약) 클릭 시 프롬프트·로그·결과가 통째로 교체. (3) 자동 순환은 8s, 호버 시 정지.
- 반응형: 900px 이하에서는 위(로그)/아래(결과) 세로 스택, 결과 패널 높이 360px.

### /ds-fix 용 — "실제 화면 위 이름 붙은 감지 라벨 + 토글 + 결과 diff"
기준 화면: **impeccable-2.png** ("Detects and removes AI slop", 라벨 모자이크 + Detector on/off 토글). 보조: impeccable-1.png(before/after 슬라이더 + 탭 전환), coderabbit-4.png(Major/Minor 등급 + Autofix + 합격 수치), cursor-bugbot-1.png(최소 diff 한 쌍).
이유: /ds-fix의 핵심 가치는 "위반을 정확한 이름으로 찾아서 해당 파일만 고친다"이다. impeccable의 라벨 박스는 "무엇이 문제인지"를 시각적으로 한눈에 보여 주고, 토글로 "고친 뒤 상태"로 전환할 수 있어 before/after를 1개의 인터랙션으로 해결한다. diff 카드(Bugbot/CodeRabbit)를 같은 영역 하단에 붙이면 "그 파일만 고쳤다"는 증거가 된다.

빌드 스펙:
- 레이아웃: 섹션 폭 1328px. 좌 60%(약 790px) = 실제 위반이 있는 어드민 화면(기존 화면 렌더링), 우 40% = 위반 목록/결과 패널. 상단 우측에 토글 "Violations 4 · Fixed" (162x30, 글자 16~18px, 토글 스위치 44x26 알약, 켜짐 색 청록 #0FA38E 계열).
- 감지 상태(토글 on = Before): 위반 요소마다 1px 앰버(#FFB800) 사각 윤곽 + 윤곽 좌상단에 붙는 라벨 칩(JetBrains Mono 11px/500, 높이 29px(또는 22px), padding 0 7px, radius 2px, 배경 #FFB800, 글자 #0A0A0A). 라벨 문구는 규칙 이름: `hex 색상 직접 사용`, `Button 대신 <button>`, `임의 spacing 13px`, `커스텀 모달`. 라벨은 요소 왼쪽 바깥에서 가는 1px 선으로 연결해도 됨(impeccable-1).
- 고침 상태(토글 off = After): 윤곽·라벨이 opacity .26s로 사라지고, 같은 요소들이 DS 컴포넌트로 바뀐 화면이 나타남. 변경된 요소는 0.6s 동안 청록 1px 링 펄스 1회.
- 우패널: 상단 "4 violations in 2 files" 숫자, 아래 항목 리스트(항목마다 파일 경로 mono 12px + 규칙 이름 + Major/Minor 점), 마지막 줄 "2 files changed · 0 violations" 체크. 하단에 diff 한 쌍(삭제행 #F7E0E3, 추가행 #DFF0E3, mono 12px, 행 높이 19px)과 흰 "Fix" 버튼(높이 32px, radius 6px, 1px 보더).
- 모션: 섹션이 뷰포트에 들어오면 라벨이 위에서 아래로 80ms 간격으로 순차 등장(opacity + translateY 4px, .26s, cubic-bezier(.2,.8,.2,1)). 토글 클릭 -> 1.2s 후 자동 전환도 가능. 슬라이더형 대안: impeccable-1처럼 세로 앰버 선(2px) + 원형 핸들(28px 흰 원, 앰버 보더)로 좌=Before / 우=After.
- 톤: 배경 #F7F7F7(oklch .978), 본문 #222, 장식(그라디언트/글로우) 없음. 라벨의 앰버 한 색만 포인트로 쓴다.
