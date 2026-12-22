// Replay data for the case-page terminal. Every line comes from the real runs on 2026-12-16
// (throwaway worktree of an internal admin app, `claude -p` with the repo's /ds-make and /ds-fix commands).
// Raw sources: docs/evidence/2026-12-15/{ds-make.log, ds-fix-2.log, ds-skills-test.md} and the
// session transcripts (scripts/extract-run-trace.cjs). Lines are shortened, never invented.

export type TraceLine =
  | { kind: "step"; text: string; detail?: string }
  | { kind: "write"; text: string }
  | { kind: "agent"; text: string }
  | { kind: "ok"; text: string; detail?: string }
  | { kind: "note"; text: string };

export interface Trace {
  command: string;
  prompt: string;
  lines: TraceLine[];
  gates: [string, string][];
  summary: string;
}

export const TRACES: Record<"make" | "fix", Trace> = {
  make: {
    command: "/ds-make",
    prompt:
      "분실물 관리 목록 화면: 상단에 습득일 기간·보관 상태(보관중/반환완료/폐기) 필터와 키워드 검색, 표 컬럼은 습득일·물품명·습득 장소·객실·보관 위치·상태, 행 클릭 시 상세 Drawer",
    lines: [
      { kind: "step", text: "작업 위치 확인", detail: "git status · src/modules · src/headless" },
      { kind: "step", text: "라우트 레지스트리 읽기", detail: "src/headless/screenRegistry.tsx" },
      { kind: "step", text: "마스터 계약에서 필요한 §만 찾기", detail: "00-master-contract → 10-page-layout · 07-table · 06a-drawer" },
      { kind: "step", text: "가장 가까운 기존 화면 읽기", detail: "remark 모듈 (Page · Toolbar · Table · Drawer)" },
      { kind: "step", text: "정본 패턴 story 읽기", detail: "src/patterns/ListPage.stories.tsx" },
      { kind: "step", text: "계약 packet 생성 — 쓸 컴포넌트만", detail: "ds-contract-packet ListPageTemplate PagePanel DataFilter DataTable ViewDrawer DataList …" },
      { kind: "step", text: "공용 조회 훅 확인", detail: "shared-hooks/list-query · usePagedListQuery" },
      { kind: "write", text: "model/lostFound.raw.ts · lostFound.model.ts · types.ts" },
      { kind: "write", text: "api/lostFound.api.ts · __mock__/lostFound.mock.ts" },
      { kind: "write", text: "repository/lostFound.repository.ts" },
      { kind: "write", text: "queries/useLostFoundQueries.ts · stores/lostFound.store.ts" },
      { kind: "write", text: "ui/LostFoundToolbar.tsx · LostFoundTable.tsx · LostItemDrawer.tsx" },
      { kind: "write", text: "pages/LostFoundPage.tsx" },
      { kind: "write", text: "locales/{ko,en,ja,zh}/domains/hk-lost-found.json" },
      { kind: "step", text: "배선 — 최소 수정", detail: "screenRegistry · navManifest · integrations · i18n" },
      { kind: "step", text: "게이트: closure manifest → 규칙 스캔", detail: "ds-closure · ds-rules/scan" },
      { kind: "note", text: "스캔 1건 → 직접 수정 → 재스캔 0건" },
      { kind: "step", text: "게이트: 인라인 style · 범위 밖 변경 · tsc · pnpm gates" },
    ],
    gates: [
      ["DS 규칙 스캔", "0건 (처음 1건 수정)"],
      ["인라인 style={{", "0"],
      ["pnpm gates", "26 통과"],
      ["새 단위 테스트", "2 통과"],
      ["새 파일 tsc 오류", "0"],
    ],
    summary: "새 파일 17개(모듈 13 + 번역 4) · 기존 파일 11개 최소 수정 · 사람에게 묻는 건 생성 위치 1번",
  },
  fix: {
    command: "/ds-fix",
    prompt: "src/modules/lost-found/pages/LostFoundPage.tsx",
    lines: [
      { kind: "step", text: "대상 고정 — 정적 import closure", detail: "manifest: 파일 12개 · SCSS 0" },
      { kind: "step", text: "계약 · 스캔 · 타입 기준선 만들기", detail: "사용 컴포넌트 10종 JSDoc 회수" },
      { kind: "step", text: "결정론 스캔 기준선" },
      { kind: "agent", text: "owner · LostFoundPage.tsx" },
      { kind: "agent", text: "owner · useLostFoundQueries.ts" },
      { kind: "agent", text: "owner · lostFound.store.ts" },
      { kind: "agent", text: "owner · LostFoundTable.tsx" },
      { kind: "agent", text: "owner · LostFoundToolbar.tsx" },
      { kind: "agent", text: "owner · LostItemDrawer.tsx" },
      { kind: "agent", text: "owner · model · repository · api · mock (6)" },
      { kind: "ok", text: "LostFoundPage.tsx — 표를 감싼 인라인 style div 제거" },
      { kind: "ok", text: "LostFoundTable.tsx — 표 안 EmptyState md → sm (JSDoc: 내장 맥락은 sm)" },
      { kind: "step", text: "§5 완료 게이트 실행" },
    ],
    gates: [
      ["style={{ (12 파일)", "모두 0"],
      ["범위 밖 변경", "0줄"],
      ["대상 tsc 오류", "0 → 0"],
      ["패키지 tsc", "71 → 71 (기존, 동일 줄)"],
      ["수정 파일 eslint", "통과"],
    ],
    summary: "12개 중 2개 수정 · 파일당 owner 1명 · 완료는 명령 출력으로만",
  },
};
