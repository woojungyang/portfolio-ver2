# 실제 /ds-make · /ds-fix 검증 (2026-12-16)

- 대상: `admin-app` HEAD(d417ca697)의 **일회용 worktree** `/private/tmp/ds-skill-test/admin-app` (원본 저장소의 미커밋 변경은 건드리지 않음)
- 실행 위치: `packages/modules/housekeeping` (소비앱 — `node_modules/@dowhat/design-system/scripts` 사용)
- 명령 정의: `dowhat_desgin-system/.claude/commands/ds-make.md`, `ds-fix.md` 를 worktree에 복사해 사용
- 실행: `claude -p "<프롬프트>" --permission-mode bypassPermissions --model sonnet`

## 1. /ds-make

**프롬프트**
> 분실물 관리 목록 화면: 상단에 습득일 기간·보관 상태(보관중/반환완료/폐기) 필터와 키워드 검색, 표 컬럼은 습득일·물품명·습득 장소·객실·보관 위치·상태, 행 클릭 시 상세 Drawer. (마지막 위치 질문 답: dir=src/modules/lost-found, route는 기존 형식, 묻지 말고 생성 후 게이트까지)

**결과: 끝까지 실행됨 (약 45분)** — 로그 `ds-make.log`, 생성물 `ds-make-lost-found/`, 배선 diff `ds-make-edited.diff`

| 게이트 | 결과 |
|---|---|
| DS 규칙 스캔 | 위반 0 (처음 1건 → 스스로 수정) |
| 인라인 `style=` | 0 |
| `pnpm gates` | 26개 통과 |
| 새 단위 테스트 | 2개 통과 |
| 모듈 tsc | 새 파일 오류 0 (기존 파일 오류 71건은 원래 있던 것) |
| host tsc | 실행 실패(타입 정의 못 찾음) — 확인 못 함 |
| `docs:modules:check` | 실패(모듈 문서 4개 낡음) — 갱신 안 함 |

**프롬프트 반영도**
- 필터(기간·상태·검색) ✓, 컬럼 6개 ✓, 행 클릭 → 읽기 전용 Drawer ✓
- 다른 점 1: **상태 컬럼을 맨 앞**으로 — 저장소 규칙(루트 CLAUDE.md "상태 컬럼 맨 앞")을 프롬프트보다 우선. 보고서에 명시함.
- 다른 점 2: 컬럼 설정 기어 없음 — DS에서 deprecated라 의도적으로 뺌.
- 배선: `screenRegistry`, i18n 4개 언어, host `navManifest`·`integrations`까지 최소 수정.

**클린코드 검수 (생성 파일 13개, 540줄)**

좋은 점
- 층 분리 명확: `api / repository / model(raw→domain) / queries / stores / ui / pages`. 기존 `remark` 모듈과 같은 구조.
- 서버 상태 = React Query, UI 상태 = zustand(필터·페이지·선택만) — 역할 분리 주석까지 있음.
- DS 컴포넌트만 사용(`ListPageTemplate`, `PagePanel`, `DataFilter`, `DataTable`, `ViewDrawer`, `DataList`, `StatusCell`), 하드코딩 색 0, 인라인 스타일 0, `any` 0, `console.log` 0.
- props 타입 명시, 셀렉터 훅 분리(`useLfFilters`, `useLfPaging` + `useShallow`).
- mock-first: `__mock__` + raw 계약 초안 + 모델 변환 테스트.

고칠 점
1. `queries/useLostFoundQueries.ts:27-35` — `queryFn` 안에서 `setFailedKey`(React state)를 바꿈. 공용 훅 `usePagedListQuery`가 에러 플래그를 안 내줘서 우회한 것. 부수효과가 쿼리 함수에 섞여 있어 재시도·캐시 공유 때 어긋날 수 있음 → **공용 훅이 `isError`를 반환하도록 고치는 게 정답**(DS/shared-hooks 쪽 과제).
2. `queries/useLostFoundQueries.ts:49` — `id!` 단언. `enabled`로 막혀 있어 실제 문제는 없지만 `id ?? ''` 가드가 더 안전.
3. `ui/LostFoundTable.tsx:7` — 번역 함수 타입 `T`를 `shared/period`에서 가져옴. 기간 유틸과 i18n 타입이 엮인 기존 구조를 그대로 따른 것(생성물 문제라기보다 저장소 부채).
4. `ui/LostFoundTable.tsx:62` — `buildLostFoundColumns(t)`를 렌더마다 새로 만듦. `useMemo(() => build(t), [t])` 권장(경미).
5. **배포 위험**: API가 없는데 `navManifest`에 메뉴를 노출함 → 운영 빌드에선 "불러오지 못했습니다" 화면. 보고서가 스스로 경고했지만, 기본값은 **메뉴를 플래그 뒤에 숨기는 쪽**이 맞음.

**스킬(.md)에 반영할 제안**
- §3 "마지막 질문"에 프롬프트로 dir/route가 이미 주어지면 묻지 않는다는 문장 추가(이번엔 지시문으로 우회).
- §4에 "API가 없는 화면은 메뉴 노출을 플래그 뒤로" 규칙 추가.
- §5 게이트에 host tsc 실패 시 원인(타입 정의 경로) 안내 추가.
- 실행 시간이 길다(45분) — §2에서 계약 문서를 셸 `cat`으로 통째 읽는 구간이 많았음. "필요한 §만"을 더 강하게.

## 2. /ds-fix

**방법**: 위에서 만든 `LostFoundPage.tsx`에 일부러 규약 위반을 심음 — 표를 감싸는 `<div style={{ marginTop: 12, padding: '8px 16px', color: '#16835d', background: '#e5f5ee' }}>`(원시 태그 + 인라인 스타일 + 하드코딩 색·px).
**프롬프트**: `/ds-fix src/modules/lost-found/pages/LostFoundPage.tsx`

**1차 실행 — 편집 전 스스로 중단 (로그 `ds-fix-1.log`)**
- 위반은 정확히 짚음: `LostFoundPage.tsx:30` 인라인 style + 하드코딩 색 `#16835d`·`#e5f5ee`, 모듈 내 `style={{` 는 이 1곳뿐.
- 중단 사유(전부 환경 문제, 스킬 설계대로의 안전 정지):
  1. `ast-grep` 미설치 → 결정론 스캔 불가 시 중단 규칙
  2. `ds-fix-owner` 에이전트가 소비앱 `.claude/agents/`에 없음 → 범용 에이전트 대체 금지 규칙
  3. 대상이 git 미추적 → `git diff` 기준선 없음
- 평가: "확신 못 하면 멈춘다"는 설계가 실제로 동작함. 다만 **소비앱에 스킬만 복사하고 에이전트·도구를 안 깔면 항상 여기서 멈춘다** → 설치 스크립트(`ds-install` 류)로 commands + agents + ast-grep 을 한 번에 배포해야 함.

**2차 실행 — 환경 보완 후**: ast-grep 임시 설치, owner 에이전트 복사, worktree에 기준선 커밋(690447126). 로그 `ds-fix-2.log`, 변경 `ds-fix.diff`.

**결과: 교정 완료, §5 게이트 통과**
- 12개 파일 중 2개 수정: `LostFoundPage.tsx` 인라인 style `div` 제거, `LostFoundTable.tsx` 표 안 `EmptyState` `md → sm`(JSDoc "sm = DataTable empty 같은 내장 맥락" 근거).
- 게이트: `style={{` 12개 파일 모두 0 · 범위 밖 변경 0줄 · lost-found tsc 오류 0→0 · 패키지 tsc 71→71(동일 줄, 기존 부채) · 수정 파일 eslint 통과.
- 수정 근거를 파일마다 루트 CLAUDE.md 조항·컴포넌트 JSDoc 으로 인용함 → "왜 고쳤는지"가 추적됨.

**발견한 스킬 결함**
1. **DS 규칙 스캐너가 인라인 style 위반을 못 잡음** — 교정 전 finding 0건. 실제 제거 근거는 `grep 'style={{'` 게이트였음. → `ds-rules` 에 `jsx-inline-style` / 하드코딩 색(`#[0-9a-f]{3,6}`) 룰 추가 필요. **가장 중요.**
2. 스캐너가 PATH의 `ast-grep`을 쓰지 않고 패키지 의존성만 찾음 → 소비앱에서 `@ast-grep/cli`, `ts-morph` 를 DS 패키지 dependencies 로 넣거나 PATH fallback 추가.
3. `pnpm gates`·host tsc 는 `/ds-fix` 게이트에 없음(ds-make 에는 있음) — 두 스킬 게이트를 같은 스크립트(`ds-gate.sh`)로 통일 권장.
4. 부수 발견: 툴바 건수 단위 기본값 `건`, 필터 내장 문구 영문 기본값 → 다국어 섞임. dev 빌드에서 api 가 항상 mock 반환한다는 보고 → 실서버 검증 경로 확인 필요.

## 3. 결론

| | /ds-make | /ds-fix |
|---|---|---|
| 프롬프트 입력 → 끝까지 실행 | ✓ (45분) | ✓ (환경 보완 후) |
| 프롬프트 반영 | 필터·컬럼·Drawer 전부 반영, 상태 컬럼만 규칙 우선으로 앞으로 | 지정 파일 closure 12개만 대상, 범위 밖 0 |
| 생성/수정 코드 품질 | 층 분리·DS 전용·타입·테스트 갖춤. 고칠 점 5개(위 1장) | 최소 수정, 근거 인용 |
| 막힌 곳 | host tsc, 모듈 문서 체크 | 스캐너가 인라인 style 미탐지, 소비앱 설치 누락 시 정지 |

worktree(`/private/tmp/ds-skill-test/admin-app`)는 지우지 않고 남겨둠. 정리: `git -C ~/프로젝트/dowhat/admin-app worktree remove --force /private/tmp/ds-skill-test/admin-app`.
