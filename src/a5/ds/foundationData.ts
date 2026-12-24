// Foundation values copied from the design-system source (read-only):
// src/tokens/typography.ts, src/styles/theme.scss (--ds-font-* L378-464, --ds-duration/easing L539-544,
// --ds-size-* L552-664, --ds-z-* L697-711), src/tokens/breakpoint.ts, CHANGELOG.md, README.md (install).

/** Text variants — the closed set the Text component accepts (typographyRole). [name, size, weight, lineHeight, use] */
export const TEXT_VARIANTS: [string, number, number, number, string][] = [
  ["pageTitle", 20, 700, 1.18, "깊이 1 — 화면에 단 하나. 페이지 제목 · Drawer/Dialog 제목"],
  ["sectionTitle", 16, 600, 1.35, "깊이 2 — 페이지를 나누는 덩어리. Card · Panel 제목"],
  ["groupTitle", 14, 700, 1.4, "깊이 3 — 덩어리 안 소그룹, 리스트의 식별자(표 첫 칼럼 값)"],
  ["body", 14, 400, 1.55, "본문"],
  ["bodyStrong", 14, 600, 1.55, "문장 안 강조 전용. 제목 대용 금지"],
  ["label", 13, 600, 1.3, "폼 입력에 붙는 이름"],
  ["caption", 12, 400, 1.55, "짧은 설명"],
  ["helper", 12, 400, 1.55, "폼 도움말. 값은 caption 과 같고 의미만 다름"],
];

/** Font size ladder (--ds-font-size-*). */
export const FONT_SIZES: [string, number][] = [
  ["xxs", 10], ["sm", 12], ["ms", 13], ["md", 14], ["lg", 16], ["xl", 20], ["xxl", 24], ["xxxl", 30],
];
export const FONT_WEIGHTS: [string, number][] = [["regular", 400], ["medium", 500], ["semibold", 600], ["bold", 700]];

/** Control sizes — button/input heights shared across controls (--ds-size-button-*, --ds-size-input-*). */
export const CONTROL_SIZES: [string, number, string][] = [
  ["xs", 24, "12 / 500"],
  ["sm", 28, "13 / 500 · 필터 툴바 기본"],
  ["md", 32, "14 / 500 · 폼 기본"],
];

export const MOTION: { duration: [string, string][]; easing: [string, string][] } = {
  duration: [["fast", "150ms"], ["normal", "220ms"], ["slow", "350ms"]],
  easing: [
    ["inout", "cubic-bezier(0.25, 0.1, 0.25, 1)"],
    ["out", "cubic-bezier(0.22, 1, 0.36, 1)"],
    ["in", "cubic-bezier(0.55, 0, 1, 0.45)"],
  ],
};

/** z-index ladder (--ds-z-*). Drawer = overlay backdrop + panel, Dialog = modal backdrop + modal. */
export const Z_INDEX: [string, number, string][] = [
  ["floating", 10, "Sticky floating"],
  ["sticky", 20, "Sticky base"],
  ["sticky-header", 30, "Sticky header + column"],
  ["app-header", 1100, "앱 헤더"],
  ["overlay-backdrop", 1200, "Drawer 배경"],
  ["overlay-panel", 1201, "Drawer 패널"],
  ["modal-backdrop", 1240, "Dialog 배경 — Drawer 패널 위를 덮음"],
  ["modal", 1250, "Dialog"],
  ["popover", 1300, "Popover · DropdownMenu · Combobox"],
  ["tooltip", 1400, "Tooltip"],
  ["toast", 1500, "Toast"],
];

export const BREAKPOINTS: [string, number][] = [["tabletPortrait", 768], ["tablet", 1024], ["desktop", 1024], ["wide", 1440]];

/** Fixed sizes components share (theme.scss). */
export const FIXED_SIZES: [string, string][] = [
  ["header-height", "56px"],
  ["page-header md", "48px"],
  ["panel-header", "48px"],
  ["table-header-cell", "40px"],
  ["table-cell (1줄)", "44px"],
  ["table-cell (2줄)", "56px"],
  ["tab-min-height", "40px"],
  ["touch-target", "44px"],
  ["drawer-width", "min(480px, 38vw)"],
];

export const INSTALL = `pnpm add @dowhat/design-system`;
export const QUICK_START = `// 앱 진입점에서 한 번만
import '@dowhat/design-system/fonts.css';   // 선택 — Pretendard 동봉
import '@dowhat/design-system/styles.css';

import { Button, DesignSystemProvider, Field, Input, toast } from '@dowhat/design-system';

export function App() {
  return (
    <DesignSystemProvider>
      <Field label="Email" help="We'll never share it.">
        <Input placeholder="you@example.com" />
      </Field>
      <Button color="primary" onClick={() => toast.success({ title: 'Saved' })}>
        Save
      </Button>
    </DesignSystemProvider>
  );
}`;

/** Release history (CHANGELOG.md headings). Summaries only where the entry says so. */
export const RELEASES: [string, string, string][] = [
  ["Unreleased", "2026-09-21", "DatePicker minDate/maxDate 가 타이핑 · 「현재」 버튼까지 막음 · FormField date 에 minDate/maxDate"],
  ["Unreleased", "2026-09-17", "/ds-fix · /ds-make 를 터미널 레인으로 복귀 — dev 서버 없이 DS 스크립트 + 명령 게이트로 증명"],
  ["5.0.0", "2026-09-15", "BREAKING — 소비 앱에 배포하던 하네스와 devtools 전부 폐기. 컴포넌트 · 토큰 · 스타일은 그대로"],
  ["4.4.1", "2026-06-20", ""],
  ["4.4.0", "2026-06-20", ""],
  ["3.12.19", "2026-05-29", ""],
  ["3.8.4", "2026-05-19", ""],
  ["0.3.1", "2026-05-10", ""],
  ["0.2.0", "2026-04-29", ""],
  ["0.1.0", "2026-04-29", ""],
];

/** Canonical screen patterns (src/patterns/*.stories.tsx). Client-specific screens are counted, not named. */
export const PATTERNS: [string, string][] = [
  ["ListPage", "목록"], ["ListPageWithTabs", "목록"], ["MultiView", "목록"], ["TableViewSwitch", "목록"], ["OutletList", "목록"],
  ["NoticeManagement", "목록"], ["TagManagement", "목록"], ["Inventory", "목록"], ["ReservationTotal", "목록"],
  ["Dashboard", "대시보드"], ["CalendarSchedule", "대시보드"], ["MonthlyReservation", "대시보드"], ["SprintBoard", "대시보드"],
  ["OrganizationChart", "대시보드"], ["TeamMembersCard", "대시보드"], ["ChangeHistory", "대시보드"], ["ChatLog", "대시보드"],
  ["AppointmentCreateDrawer", "Drawer"], ["CustomerNotificationDrawer", "Drawer"], ["InsertPollDrawer", "Drawer"],
  ["NewRailDrawer", "Drawer"], ["NoticeEditDrawer", "Drawer"], ["ProductDetailDrawer", "Drawer"], ["RegistrationCardDrawer", "Drawer"],
  ["TierAddDrawer", "Drawer"], ["TierEditDrawer", "Drawer"], ["TierWizardDrawer", "Drawer"],
  ["AddExperienceDialog", "Dialog"], ["AnalyticalInformationDialog", "Dialog"], ["DurationPickerDialog", "Dialog"],
  ["SendPaymentLinkDialog", "Dialog"], ["TableBlockDialog", "Dialog"], ["UploadProjectDialog", "Dialog"], ["ShareAccessPopover", "Dialog"],
  ["Form", "폼 · 기타"], ["OnboardingWizard", "폼 · 기타"], ["LoginHero", "폼 · 기타"], ["CommandPalette", "폼 · 기타"], ["PageLayoutGuide", "폼 · 기타"],
];
export const PRIVATE_PATTERN_COUNT = 5;

/** Page types /ds-make picks from (.claude/commands/ds-make.md §2). */
export const PAGE_TYPES: [string, string][] = [
  ["ListPage", "필터 · 표 · 상세 Drawer 의 기본 목록"],
  ["ListPage + Sub-Tabs", "목록 위에 하위 탭"],
  ["ListPageSplit", "좌 목록 + 우 상세가 나란히"],
  ["ListPageSplit + Sub-Tabs", "분할 목록 위에 하위 탭"],
];

/** Usage contracts (docs/contracts). */
export const CONTRACTS: [string, string][] = [
  ["00", "master-contract — 작업 → 읽을 § 매핑"],
  ["01", "hard-gate"],
  ["02", "token"],
  ["03", "typography"],
  ["04", "form"],
  ["05", "overlay-form-reference"],
  ["06", "interaction-trigger-state · 06a drawer-interaction"],
  ["07", "table"],
  ["08", "pattern"],
  ["09", "text"],
  ["10", "page-layout"],
  ["11", "component-naming"],
  ["12", "calendar"],
  ["13", "kpi-card"],
  ["14", "jsdoc-grammar"],
];
