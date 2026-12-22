// Skill sections of /case/dowhat:
//  - JsdocChain: how one JSDoc sentence becomes the agent's contract (real excerpts, verbatim)
//  - Anatomy:    the files a skill is made of (real paths and line counts from the DS repo)
//  - MakeDemo:   request → whole page (v0-style), rendered live with the real DS
//  - FixDemo:    before/after with detector labels on the two violations of the real test run
import { useState } from "react";
import CodeViewer from "./CodeViewer";
import { sampleRows, type Spec } from "./makeFromPrompt";
import s from "./story.module.css";
import Terminal from "./Terminal";
import { TRACES } from "./traces";

const enc = (o: unknown) => encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(o)))));
export const liveSrc = (spec: Spec & { mode?: "before" | "after"; marks?: boolean; rows?: Record<string, string>[] }) =>
  `/ds-live/index.html?try=${enc({ ...spec, rows: spec.rows ?? sampleRows(spec, 14) })}`;

// the screen /ds-make built in the real run (columns in the order it chose: status first)
export const LOST_FOUND: Spec = {
  title: "분실물 관리",
  entity: "분실물",
  filters: [
    { kind: "date", label: "습득일" },
    { kind: "select", label: "보관 상태", options: ["보관중", "반환완료", "폐기"] },
    { kind: "search", label: "물품명" },
  ],
  columns: ["상태", "습득일", "물품명", "습득 장소", "객실", "보관 위치"],
  detail: true,
  create: false,
};

export function BrowserFrame({ src, title, path, height = 600 }: { src: string; title: string; path: string; height?: number }) {
  return (
    <div className={s.browser}>
      <div className={s.browserBar}>
        <i /><i /><i />
        <span>{path}</span>
      </div>
      <div className={s.heroScroll}>
        <iframe src={src} title={title} style={{ height }} />
      </div>
    </div>
  );
}

/* ---------------- JSDoc → contract ---------------- */

const JSDOC = `/**
 * Vertical density.
 * - \`'sm'\` — compact, embedded contexts
 *   (e.g. \`<DataTable empty={{ content: <EmptyState /> }}>\`).
 * - \`'md'\` — default, list/card containers.
 * - \`'lg'\` — full-page empty screens.
 */
size?: EmptyStateSize;`;

const API = `"EmptyStateProps": {
  "members": {
    "size": "Vertical density.\\n- \`'sm'\` — compact,
      embedded contexts (e.g. \`<DataTable empty=…>\`).\\n
      - \`'md'\` — default …\\n- \`'lg'\` — full-page …",
    "title": "Top line — describes the current state …",
    …
  }
}`;

const PACKET = `$ node scripts/ds-contract-packet.mjs EmptyState

# 계약 packet — EmptyState
> ds-rules/ds.api.json 에서 verbatim 회수.
> 여기 없는 prop 은 존재하지 않는다.

### EmptyStateProps
- **size** — Vertical density.
- \`'sm'\` — compact, embedded contexts …`;

const FIX = `// FILE_AUDIT · LostFoundTable.tsx
{ "clause": "'sm' — compact, embedded contexts
             (e.g. <DataTable empty=…>)",
  "evidence": "LostFoundTable.tsx:69",
  "action": "표 안 EmptyState md → sm" }

-  empty={{ content: <EmptyState size="md" … /> }}
+  empty={{ content: <EmptyState size="sm" … /> }}`;

export function JsdocChain() {
  const steps: [string, string, string, string][] = [
    ["01", "JSDoc", "컴포넌트 코드 옆에 언제 · 어떻게 쓰는지 적습니다. 규칙의 원본은 여기 한 곳입니다.", JSDOC],
    ["02", "ds.api.json", "빌드 때(pnpm build:contract) ts-morph 가 모든 JSDoc 을 심볼 단위로 원문 그대로 모읍니다. 지금 752개 심볼.", API],
    ["03", "계약 packet", "화면이 실제로 쓰는 컴포넌트의 계약만 잘라 에이전트에게 줍니다. 에이전트는 문서를 다시 찾지 않고, 여기 없는 prop 은 쓰지 못합니다.", PACKET],
    ["04", "판정 · 수정", "에이전트는 조항 원문을 인용해야만 수정할 수 있습니다. 실제 /ds-fix 실행에서 위 문장을 근거로 고친 한 줄입니다.", FIX],
  ];
  return (
    <ol className={s.chain}>
      {steps.map(([n, name, desc, code]) => (
        <li key={n}>
          <div className={s.chainHead}>
            <span>{n}</span>
            <b>{name}</b>
          </div>
          <p>{desc}</p>
          <pre>
            <code>{code}</code>
          </pre>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- skill anatomy ---------------- */

const FILES: [string, string, string, string][] = [
  [".claude/commands/ds-make.md", "65줄", "명령", "요구 기록 → 시안 → 생성 → 게이트. 사람에게 묻는 건 생성 위치 한 번"],
  [".claude/commands/ds-fix.md", "103줄", "명령", "대상 잠금 → packet → 파일당 owner 동시 실행 → 게이트"],
  [".claude/agents/ds-fix-owner.md", "42줄", "에이전트", "파일 하나만 맡아 조항별 감사 후 최소 수정. 결과는 FILE_AUDIT JSON"],
  ["scripts/ds-closure.mjs", "160줄", "스크립트", "페이지 진입점의 정적 import 만 따라가 수정 대상을 manifest 로 잠금"],
  ["scripts/ds-contract-packet.mjs", "72줄", "스크립트", "컴포넌트 이름 → 계약 원문 packet. 없는 이름이면 exit 3"],
  ["scripts/ds-rules/contract-scope.mjs", "749줄", "스크립트", "기존 화면이 import 한 컴포넌트의 계약을 모아 packet 으로"],
  ["scripts/ds-rules/scan.mjs", "199줄", "스크립트", "ast-grep 규칙 스캔 — 게이트의 '잔존 0' 을 판정"],
  ["scripts/ds-rules/extract-contract.mjs", "475줄", "빌드", "JSDoc → ds.api.json (ts-morph, 모듈 헤더 주석까지 원문 보존)"],
  ["ds-rules/ds.api.json", "752 심볼", "계약", "에이전트가 읽는 유일한 기준"],
];

export function Anatomy() {
  const [flow, setFlow] = useState<"make" | "fix">("make");
  return (
    <div className={s.anatomy}>
      <div className={s.tree}>
        <p className={s.treeRoot}>@dowhat/design-system</p>
        <ul>
          {FILES.map(([path, size, kind, role]) => (
            <li key={path}>
              <code>{path}</code>
              <span className={s.kind} data-kind={kind}>{kind}</span>
              <em>{size}</em>
              <p>{role}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className={s.flowBox}>
        <div className={s.flowTabs} role="tablist" aria-label="명령별 순서">
          {(["make", "fix"] as const).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={flow === k} onClick={() => setFlow(k)}>
              /ds-{k}
            </button>
          ))}
        </div>
        {flow === "make" ? (
          <>
            <p className={s.flowTitle}>/ds-make 한 번이 도는 순서 · 서브에이전트 없이 한 세션</p>
            <ol key="make">
              <li><b>1. 요구 기록</b><span>요구 한 줄 · 화면 이미지 · 링크에서 보이는 것만 그대로 받아 적음. 해석이나 디자인 제안은 쓰지 않음</span></li>
              <li><b>2. 시안</b><span>화면 유형 4개 중 1개와 정본 패턴 1개를 고르고, 쓸 컴포넌트를 ds-contract-packet 으로 검증. 없는 이름이면 exit 3</span></li>
              <li className={s.fan}><b>3. 마지막 질문 1회</b><span>“여기다 만들까?” 생성 위치 · 라우트만 확인. 그 전엔 되묻지 않음</span></li>
              <li><b>4. 생성</b><span>정본 패턴을 복제하고 데이터 · 문구 · 배선만 바꿈. packet 에 없는 컴포넌트 · prop 은 쓸 수 없음</span></li>
              <li><b>5. 명령 게이트</b><span>/ds-fix 와 같은 게이트. 스캔 0 · 인라인 style 0 · 범위 밖 변경 0 · tsc 신규 에러 0</span></li>
            </ol>
          </>
        ) : (
          <>
            <p className={s.flowTitle}>/ds-fix 한 번이 도는 순서 · 파일마다 에이전트 하나</p>
            <ol key="fix">
              <li><b>coordinator</b><span>ds-closure 로 대상 파일 잠금 → contract-scope · scan 으로 packet 생성. 소스는 직접 읽지도 고치지도 않음</span></li>
              <li className={s.fan}>
                <b>owner × 파일 수 (동시, 최대 8)</b>
                <span>파일 하나 = 에이전트 하나. packet 의 조항 원문을 인용해야 수정 가능</span>
                <div className={s.owners}>{["Page.tsx", "Toolbar.tsx", "Table.tsx", "Drawer.tsx"].map((f) => <i key={f}>{f}</i>)}</div>
              </li>
              <li><b>명령 게이트</b><span>재스캔 0 · 인라인 style 0 · 변경 ⊆ 잠근 파일 · tsc 신규 에러 0. 실패한 파일만 수리 라운드</span></li>
            </ol>
          </>
        )}
        <p className={s.flowNote}>명령 파일은 패키지 <code>files</code> 에 포함 — 앱이 디자인 시스템을 설치하면 명령도 함께 깔립니다.</p>
      </div>
    </div>
  );
}

/* ---------------- /ds-make ---------------- */

// condensed from the recorded run (TRACES.make) — same steps, same files, same numbers
const MAKE_LOG: [string, string, string, "step" | "warn" | "ok"][] = [
  ["§", "규약에서 필요한 § 만 읽기", "00-master-contract → 10-page-layout · 07-table · 06a-drawer", "step"],
  ["◇", "정본 패턴 story 선택", "src/patterns/ListPage.stories.tsx", "step"],
  ["{}", "계약 packet — 쓸 컴포넌트만", "ListPageTemplate · PagePanel · DataFilter · DataTable · ViewDrawer · DataList …", "step"],
  ["+", "새 파일 17개 작성", "model · api · repository · queries · store · ui 3 · page · locales 4", "step"],
  ["!", "규칙 스캔 1건 → 직접 수정 → 재스캔 0건", "ds-closure · ds-rules/scan", "warn"],
  ["✓", "게이트 통과", "인라인 style 0 · pnpm gates 26 · 새 테스트 2 · 새 파일 tsc 오류 0", "ok"],
];

export function MakeDemo() {
  return (
    <div className={s.make}>
      <div className={s.win}>
        <div className={s.winBar}>
          <i /><i /><i />
          <span>admin-app — /ds-make</span>
        </div>
        <div className={s.winBody}>
          <div className={s.agent}>
            <p className={s.agentLabel}>요구</p>
            <div className={s.ask}>{TRACES.make.prompt}</div>
            <p className={s.agentLabel}>Agent</p>
            <p className={s.agentSay}>기존 패턴을 복제해 데이터와 문구만 바꾸고, 명령 게이트를 통과한 뒤 넘기겠습니다.</p>
            <ol className={s.log}>
              {MAKE_LOG.map(([icon, title, sub, kind], i) => (
                <li key={title} data-kind={kind} style={{ animationDelay: `${0.25 + i * 0.35}s` }}>
                  <i>{icon}</i>
                  <div>
                    <b>{title}</b>
                    <span>{sub}</span>
                  </div>
                </li>
              ))}
            </ol>
            <div className={s.input}>
              <span className={s.chipCmd}>/ds-make</span>
              <span className={s.chipArg}>분실물 관리 목록 화면…</span>
              <em className={s.caret} />
            </div>
          </div>
          <div className={s.result}>
            <div className={s.addr}><span>admin / 하우스키핑 / 분실물 관리</span></div>
            <div className={s.resultPage}>
              <iframe src={liveSrc(LOST_FOUND)} title="/ds-make 결과 화면 (실제 컴포넌트로 동작)" />
            </div>
          </div>
        </div>
      </div>
      <p className={s.cap}>
        2026-12-16 실제 실행을 줄인 로그와, 생성된 구성(템플릿 · 필터 · 표 · 상세 Drawer)을 실제 컴포넌트로 다시 그린 화면입니다. 행을 누르면 상세가
        열립니다. {TRACES.make.summary}.
      </p>
    </div>
  );
}

export function MakeEvidence() {
  return (
    <>
      <p className={s.cap}>테스트용 앱에서 띄운 실제 결과 화면과, 같은 실행이 쓴 코드 원문입니다.</p>
      <div className={s.pair}>
        <img src="/ds-shots/lf-list-light.png" alt="/ds-make 가 만든 분실물 목록 화면" />
        <img src="/ds-shots/lf-detail-light.png" alt="행을 누르면 열리는 상세 Drawer" />
      </div>
      <CodeViewer mode="files" />
    </>
  );
}

/* ---------------- /ds-fix ---------------- */

const FINDINGS: [string, string, string, string][] = [
  ["pages/LostFoundPage.tsx", "인라인 스타일 기준선", "style={{ marginTop: 12, padding: '8px 16px', color: '#16835d', … }}", "래퍼 제거 — 표를 PagePanel 에 바로"],
  ["ui/LostFoundTable.tsx", "EmptyState · size JSDoc", "'sm' — compact, embedded contexts (e.g. <DataTable empty=…>)", "표 안 EmptyState md → sm"],
];

export function FixDemo() {
  const [after, setAfter] = useState(false);
  const [marks, setMarks] = useState(true);
  const spec = { ...LOST_FOUND, rows: [], mode: after ? ("after" as const) : ("before" as const), marks };
  return (
    <div className={s.fix}>
      <div className={s.fixBar}>
        <div className={s.seg} role="tablist" aria-label="수정 전후">
          <button type="button" role="tab" aria-selected={!after} onClick={() => setAfter(false)}>수정 전</button>
          <button type="button" role="tab" aria-selected={after} onClick={() => setAfter(true)}>/ds-fix 후</button>
        </div>
        <label className={s.switch} data-off={after || undefined}>
          <input type="checkbox" checked={marks} disabled={after} onChange={(e) => setMarks(e.target.checked)} />
          <span />
          위반 표시
        </label>
      </div>
      <BrowserFrame src={liveSrc(spec)} title={after ? "/ds-fix 후 화면" : "위반 2건이 있는 화면"} path="하우스키핑 / 분실물 관리" height={560} />
      <p className={s.cap}>/ds-make 로 만든 화면에 위반 2건을 일부러 심고 /ds-fix 를 돌린 실제 기록입니다. 화면은 실제 컴포넌트로 다시 그렸습니다.</p>
      <div className={s.findings}>
        {FINDINGS.map(([file, src, clause, action], i) => (
          <div key={file}>
            <span className={s.fNo}>{i + 1}</span>
            <code className={s.fFile}>{file}</code>
            <p className={s.fSrc}>근거 · {src}</p>
            <blockquote>{clause}</blockquote>
            <p className={s.fAct}>→ {action}</p>
          </div>
        ))}
      </div>
      <ul className={s.gate}>
        <li><b>12</b>잠근 파일</li>
        <li><b>2</b>수정한 파일</li>
        <li><b>0</b>범위 밖 변경</li>
        <li><b>0</b>tsc 신규 에러</li>
      </ul>
    </div>
  );
}

export function FixEvidence() {
  return (
    <>
      <Terminal trace={TRACES.fix} />
      <CodeViewer mode="diff" />
    </>
  );
}
