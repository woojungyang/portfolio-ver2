// Skill sections of /case/dowhat:
//  - JsdocChain: how one JSDoc sentence becomes the agent's contract (real excerpts, verbatim)
//  - Anatomy:    the files a skill is made of (real paths and line counts from the DS repo)
//  - MakeDemo:   request → whole page (v0-style), rendered live with the real DS
//  - FixDemo:    before/after with detector labels on the two violations of the real test run
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CodeViewer from "./CodeViewer";
import { Count, useAutoplay } from "./motion";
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

// The preview is a desktop screen. When the frame is narrower than FRAME_W the whole screen is zoomed down to fit,
// so the parts the demo is about (the marked violations) stay on screen instead of off to the right.
const FRAME_W = 900;
export function BrowserFrame({ src, title, path, height = 600 }: { src: string; title: string; path: string; height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  // measured before the first paint: on a narrow screen the frame would otherwise show one frame at full size and then shrink
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      setZoom(w > 0 && w < FRAME_W ? w / FRAME_W : 1);
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className={s.browser}>
      <div className={s.browserBar}>
        <i /><i /><i />
        <span>{path}</span>
      </div>
      <div className={s.heroScroll} ref={box}>
        <iframe src={src} title={title} style={zoom < 1 ? { width: FRAME_W, height, zoom } : { height }} />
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

const FIX = `// FILE_AUDIT, LostFoundTable.tsx
{ "clause": "'sm' — compact, embedded contexts
             (e.g. <DataTable empty=…>)",
  "evidence": "LostFoundTable.tsx:69",
  "action": "표 안 EmptyState md → sm" }

-  empty={{ content: <EmptyState size="md" … /> }}
+  empty={{ content: <EmptyState size="sm" … /> }}`;

type ChainStep = { no: string; name: string; tag: string; rule: string; role: string; without: string; code: string };
const CHAIN: ChainStep[] = [
  { no: "01", name: "JSDoc", tag: "원본은 한 곳", code: JSDOC,
    rule: "값마다 쓰는 곳을 한 줄씩. sm 표 안, md 목록, lg 전체 페이지 (계약 14 jsdoc-grammar)",
    role: "사람이 IDE 에서 읽는 설명 = 에이전트가 인용하는 조항",
    without: "기준이 3천 줄 문서와 기준 코드에 흩어져, 화면마다 다시 탐색" },
  { no: "02", name: "ds.api.json", tag: "752 심볼", code: API,
    rule: "요약 없이 원문 그대로 옮김 (extract-contract.mjs, ts-morph)",
    role: "에이전트가 읽는 유일한 기준. 패키지와 함께 배포",
    without: "읽은 범위가 실행마다 달라, 같은 화면도 판정이 매번 다름" },
  { no: "03", name: "계약 packet", tag: "쓰는 것만", code: PACKET,
    rule: "화면이 쓰는 컴포넌트만 잘라냄. 없는 이름이면 exit 3",
    role: "packet 밖 prop 은 ‘존재하지 않는다’, 쓸 수 없음",
    without: "타입을 일부만 인용한 채 판정" },
  { no: "04", name: "판정, 수정", tag: "근거 인용", code: FIX,
    rule: "수정마다 clause(조항 원문), evidence(파일:줄), action 필수",
    role: "01 의 sm 문장을 근거로 LostFoundTable.tsx:69 md → sm",
    without: "보고만 믿다가 빈 자료로 “위반 0건” 보고" },
];
const HIT = /'sm'|compact|embedded contexts|"clause"/;
const STEP_MS = 4200;

/* Plays like the other demos: on arrival it presses each step button in turn (01 first, so the first step is seen too)
   and starts over after the last. A press of the reader's own hands it over. With reduced motion it rests on the last
   step, where the sentence is cited as the reason for the fix. */
const CHAIN_PLAY: [string, number][] = CHAIN.map((_, i) => [`[data-k="${i}"]`, STEP_MS]);
export function JsdocChain() {
  const [at, setAt] = useState(() => (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? CHAIN.length - 1 : 0));
  const [auto, setAuto] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, CHAIN_PLAY);
  /* the replay's presses keep the step timer showing; the reader's own press ends it */
  const pick = (i: number, own: boolean) => { setAt(i); setAuto(!own); };
  return (
    <div ref={root} className={s.jpipe} style={{ ["--at" as string]: at, ["--ms" as string]: `${STEP_MS}ms` }}>
      <ol className={s.jpipeTrack} role="tablist" aria-label="JSDoc 한 문장이 수정 근거가 되기까지">
        <i className={s.jpipeRail}><b /><em /></i>
        {CHAIN.map((c, i) => (
          <li key={c.no} data-on={i === at || undefined} data-past={i < at || undefined}>
            <button type="button" role="tab" data-k={i} aria-selected={i === at} onClick={(ev) => pick(i, ev.isTrusted)}>
              <span className={s.jpipeDot}>{c.no}</span>
              <b>{c.name}</b>
              <em>{c.tag}</em>
              {i === at && auto && <u key={`p${at}`} className={s.jpipeTimer} />}
            </button>
          </li>
        ))}
      </ol>
      {/* every step is laid out in one cell and only the current one shows, so the box keeps the height of its tallest
          step and nothing under it moves while the steps play */}
      <div className={s.jpipeHold}>
        {CHAIN.map((c, n) => (
          <div className={s.jpipeStage} key={(n === at ? "on" : "off") + n} aria-hidden={n !== at || undefined}>
            <pre className={s.jpipeCode}>
              {c.code.split("\n").map((ln, i) => (
                <code key={i} style={{ ["--l" as string]: i }}
                  data-hit={HIT.test(ln) || undefined}
                  data-diff={ln.startsWith("-") ? "del" : ln.startsWith("+") ? "add" : undefined}>
                  {ln || " "}
                </code>
              ))}
            </pre>
            <dl className={s.jpipeMeta}>
              <div><dt>규칙</dt><dd>{c.rule}</dd></div>
              <div><dt>역할</dt><dd>{c.role}</dd></div>
              <div data-bad=""><dt>없던 때</dt><dd>{c.without}</dd></div>
            </dl>
          </div>
        ))}
      </div>
      <p className={s.jpipeHint}>노란 줄이 같은 문장이에요. JSDoc 주석 한 줄이 계약 파일과 packet 을 거쳐 실제 수정의 근거로 인용돼요.</p>
    </div>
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
  ["scripts/ds-rules/scan.mjs", "199줄", "스크립트", "ast-grep 규칙 스캔. 게이트의 '잔존 0' 을 판정"],
  ["scripts/ds-rules/extract-contract.mjs", "475줄", "빌드", "JSDoc → ds.api.json (ts-morph, 모듈 헤더 주석까지 원문 보존)"],
  ["ds-rules/ds.api.json", "752 심볼", "계약", "에이전트가 읽는 유일한 기준"],
];

type FlowStep = { t: string; d: string; uses: number[]; owners?: boolean };
// uses = indexes into FILES. Only the files a step's own sentence (or that file's role line) names.
const FLOWS: Record<"make" | "fix", { title: string; steps: FlowStep[] }> = {
  make: {
    title: "/ds-make 한 번이 도는 순서, 서브에이전트 없이 한 세션",
    steps: [
      { t: "1. 요구 기록", d: "요구 한 줄, 화면 이미지, 링크에서 보이는 것만 그대로 받아 적어요. 해석이나 디자인 제안은 쓰지 않아요", uses: [0] },
      { t: "2. 시안", d: "화면 유형 4개 중 1개와 정본 패턴 1개를 고르고, 쓸 컴포넌트를 ds-contract-packet 으로 검증해요. 없는 이름이면 exit 3", uses: [4, 8] },
      { t: "3. 마지막 질문 1회", d: "“여기다 만들까?” 생성 위치와 라우트만 확인해요. 그 전엔 되묻지 않아요", uses: [0] },
      { t: "4. 생성", d: "정본 패턴을 복제하고 데이터, 문구, 연결만 바꿔요. packet 에 없는 컴포넌트와 prop 은 쓸 수 없어요", uses: [4] },
      { t: "5. 명령 게이트", d: "명령 파일에는 /ds-fix 와 같은 게이트로 적었어요. 스캔 0, 인라인 style 0, 범위 밖 변경 0, tsc 신규 오류 0", uses: [6] },
    ],
  },
  fix: {
    title: "/ds-fix 한 번이 도는 순서, 파일마다 에이전트 하나",
    steps: [
      { t: "coordinator", d: "ds-closure 로 대상 파일을 잠그고, contract-scope 와 scan 으로 packet 을 만들어요. 소스는 직접 읽지도 고치지도 않아요", uses: [1, 3, 5, 6] },
      { t: "owner × 파일 수 (동시, 최대 8)", d: "파일 하나에 에이전트 하나예요. packet 의 조항 원문을 인용해야 고칠 수 있어요", uses: [2], owners: true },
      { t: "명령 게이트", d: "재스캔 0, 인라인 style 0, 변경 ⊆ 잠근 파일, tsc 신규 오류 0. 통과하지 못한 파일만 수리 라운드를 돌아요", uses: [6] },
    ],
  },
};
const FLOW_MS = 1700;
const base = (p: string) => p.slice(p.lastIndexOf("/") + 1);

export function Anatomy() {
  const [flow, setFlow] = useState<"make" | "fix">("make");
  const [at, setAt] = useState(-1);
  const [auto, setAuto] = useState(false);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; setAuto(false); };
  const play = (k: "make" | "fix") => {
    stop();
    setAt(-1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = FLOWS[k].steps.length;
    setAuto(true);
    for (let i = 0; i < n; i++) timers.current.push(window.setTimeout(() => setAt(i), 700 + i * FLOW_MS));
    timers.current.push(window.setTimeout(() => { setAt(-1); setAuto(false); }, 700 + n * FLOW_MS));
  };
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setSeen(true);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // plays by itself while on screen: the steps of /ds-make, then those of /ds-fix, in turn
  const span = (k: "make" | "fix") => 700 + FLOWS[k].steps.length * FLOW_MS + 1500;
  useAutoplay(root, [["/ds-make", span("make")], ["/ds-fix", span("fix")]], { first: 900 });
  const steps = FLOWS[flow].steps;
  const lit = at >= 0 && steps[at] ? steps[at].uses : [];
  const pick = (i: number) => { stop(); setAt((v) => (v === i ? -1 : i)); };
  return (
    <div ref={root} className={s.anatomy} data-seen={seen || undefined}>
      <div className={s.tree}>
        <p className={s.treeRoot}>@dowhat/design-system</p>
        <ul data-focus={at >= 0 || undefined}>
          {FILES.map(([path, size, kind, role], i) => (
            <li key={path} data-on={lit.includes(i) || undefined} style={{ ["--i" as string]: i }}>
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
            <button key={k} type="button" role="tab" aria-selected={flow === k} onClick={() => { setFlow(k); play(k); }}>
              /ds-{k}
            </button>
          ))}
        </div>
        {/* both commands are laid out in one cell and only the chosen one shows: the box keeps the taller one's height */}
        <div className={s.flowHold}>
          {(["make", "fix"] as const).map((k) => {
            const on = k === flow;
            return (
              <div key={k} aria-hidden={!on || undefined}>
                <p className={s.flowTitle}>{FLOWS[k].title}</p>
                <ol key={on ? "on" : "off"} data-focus={(on && at >= 0) || undefined} style={{ ["--ms" as string]: `${FLOW_MS}ms` }}>
                  {FLOWS[k].steps.map((st, i) => (
                    <li key={st.t} data-on={(on && i === at) || undefined} data-auto={(on && i === at && auto) || undefined}>
                      <button type="button" className={s.flowStep} aria-pressed={on && i === at} onClick={() => on && pick(i)}>
                        <b>{st.t}</b>
                        <span>{st.d}</span>
                      </button>
                      {st.owners && <div className={s.owners}>{["Page.tsx", "Toolbar.tsx", "Table.tsx", "Drawer.tsx"].map((f) => <i key={f}>{f}</i>)}</div>}
                      <div className={s.uses}>{st.uses.map((u) => <i key={u}>{base(FILES[u][0])}</i>)}</div>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
        <p className={s.flowNote}>단계를 누르면 그 단계가 쓰는 파일이 파일 목록에서 켜져요. 명령 파일은 패키지 <code>files</code> 에 들어 있어서, 앱이 디자인 시스템을 설치하면 명령도 같이 받아요.</p>
      </div>
    </div>
  );
}

// condensed from the recorded run (TRACES.make) — same steps, same files, same numbers
const MAKE_LOG: [string, string, string, "step" | "warn" | "ok"][] = [
  ["§", "규약에서 필요한 § 만 읽기", "00-master-contract → 10-page-layout, 07-table, 06a-drawer", "step"],
  ["◇", "정본 패턴 story 선택", "src/patterns/ListPage.stories.tsx", "step"],
  ["{}", "계약 packet, 쓸 컴포넌트만", "ListPageTemplate, PagePanel, DataFilter, DataTable, ViewDrawer, DataList …", "step"],
  ["+", "새 파일 17개 작성", "model, api, repository, queries, store, ui 3, page, locales 4", "step"],
  ["!", "규칙 스캔 1건 → 직접 수정 → 재스캔 0건", "ds-closure, ds-rules/scan", "warn"],
  ["✓", "게이트 통과", "인라인 style 0, pnpm gates 26, 새 테스트 2, 새 파일 tsc 오류 0", "ok"],
];

export function MakeDemo() {
  const prompt = TRACES.make.prompt;
  const root = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0); // 0 = not started; each replay bumps it
  const [typed, setTyped] = useState(prompt.length);
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setTyped(0);
    // starts when the top of the window has come a third of the way up the screen, whatever the window's own height is
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setRun(1);
    }, { rootMargin: "0px 0px -30% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!run) return;
    setTyped(0);
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const n = Math.min(prompt.length, Math.round(((t - t0) / 1600) * prompt.length));
      setTyped(n);
      if (n < prompt.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, prompt]);
  const playing = run > 0;
  const done = typed >= prompt.length;
  return (
    <div ref={root} className={s.make} data-play={playing || undefined}>
      <div className={s.win}>
        <div className={s.winBar}>
          <i /><i /><i />
          <span>admin-app, /ds-make</span>
          {playing && (
            <button type="button" className={s.replay} onClick={() => setRun((r) => r + 1)} aria-label="처음부터 다시 재생">
              ↻ 다시 재생
            </button>
          )}
        </div>
        <div className={s.winBody} key={run}>
          <div className={s.agent}>
            <p className={s.agentLabel}>요구</p>
            {/* the whole request holds the box's height while it is typed, and the answer holds its room before it arrives:
                on a narrow screen the window is as tall as its content, and it used to grow by a screen as it played */}
            <div className={s.ask}>
              <span aria-hidden="true">{prompt}</span>
              <span>
                {prompt.slice(0, typed)}
                {!done && <em className={s.caret} />}
              </span>
            </div>
            <div className={s.agentOut} key={done ? "out" : "wait"} aria-hidden={!done || undefined}>
              <p className={s.agentLabel}>Agent</p>
              <p className={s.agentSay}>기존 패턴을 복제해 데이터와 문구만 바꾸고, 명령 게이트를 통과한 뒤 넘기겠습니다.</p>
              <ol className={s.log}>
                {MAKE_LOG.map(([icon, title, sub, kind], i) => (
                  <li key={title} data-kind={kind} style={{ animationDelay: `${0.2 + i * 0.35}s` }}>
                    <i>{icon}</i>
                    <div>
                      <b>{title}</b>
                      <span>{sub}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className={s.input}>
              <span className={s.chipCmd}>/ds-make</span>
              <span className={s.chipArg}>분실물 관리 목록 화면…</span>
              {done && <em className={s.caret} />}
            </div>
          </div>
          <div className={s.result}>
            <div className={s.addr}><span>admin / 하우스키핑 / 분실물 관리</span></div>
            {done ? (
              <div className={s.resultPage} style={{ animationDelay: `${0.4 + MAKE_LOG.length * 0.35}s` }}>
                <iframe src={liveSrc(LOST_FOUND)} title="/ds-make 결과 화면 (실제 컴포넌트로 동작)" />
              </div>
            ) : (
              <div className={s.resultWait}><span>생성 대기 중…</span></div>
            )}
          </div>
        </div>
      </div>
      <p className={s.cap}>
        실제 실행을 줄인 로그와, 생성된 구성(템플릿, 필터, 표, 상세 Drawer)을 실제 컴포넌트로 다시 그린 화면이에요. 행을 누르면 상세가
        열려요. 결과: {TRACES.make.summary}.
      </p>
    </div>
  );
}

export function MakeEvidence() {
  return (
    <>
      <p className={s.cap}>테스트용 앱에서 띄운 실제 결과 화면과, 같은 실행이 쓴 코드 원문이에요.</p>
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
  ["pages/LostFoundPage.tsx", "인라인 스타일 기준선", "style={{ marginTop: 12, padding: '8px 16px', color: '#16835d', … }}", "래퍼 제거, 표를 PagePanel 에 바로"],
  ["ui/LostFoundTable.tsx", "EmptyState, size JSDoc", "'sm' — compact, embedded contexts (e.g. <DataTable empty=…>)", "표 안 EmptyState md → sm"],
];

export function FixDemo() {
  const [after, setAfter] = useState(false);
  const [marks, setMarks] = useState(true);
  // Both screens stay loaded and the demo shows one of them. (It used to load the frame again on every switch: each
  // load starts the whole design-system app, and the demo switches by itself every few seconds while it is on screen.)
  const src = (mode: "before" | "after") => liveSrc({ ...LOST_FOUND, rows: [], mode, marks });
  const met = useRef(false); // the fixed screen is loaded the first time it is asked for, then kept
  if (after) met.current = true;
  // plays by itself while on screen: the screen before the fix and after it, in turn
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [["/ds-fix 후", 4600], ["수정 전", 4200]], { first: 2600 });
  return (
    <div className={s.fix} ref={root} data-stage="">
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
      <div className={s.fixStage}>
        <div data-on={!after || undefined} aria-hidden={after || undefined}>
          <BrowserFrame src={src("before")} title="위반 2건이 있는 화면" path="하우스키핑 / 분실물 관리" height={560} />
        </div>
        {met.current && (
          <div data-on={after || undefined} aria-hidden={!after || undefined}>
            <BrowserFrame src={src("after")} title="/ds-fix 후 화면" path="하우스키핑 / 분실물 관리" height={560} />
          </div>
        )}
      </div>
      <p className={s.cap}>/ds-make 가 남긴 실수 1건과 일부러 넣은 위반 1건을 /ds-fix 가 고친 실제 결과예요. 화면은 실제 컴포넌트로 다시 그렸어요.</p>
      <div className={s.findings} data-stage="">
        {FINDINGS.map(([file, src, clause, action], i) => (
          <div key={file} data-done={after || undefined}>
            <span className={s.fNo} key={String(after)}>{after ? "✓" : i + 1}</span>
            <code className={s.fFile}>{file}</code>
            <p className={s.fSrc}>근거: {src}</p>
            <blockquote>{clause}</blockquote>
            <p className={s.fAct}>→ {action}</p>
          </div>
        ))}
      </div>
      <ul className={s.gate} data-wait={!after || undefined} data-stage="">
        <li><b>{after ? <Count to={12} ms={700} /> : 12}</b>잠근 파일</li>
        <li><b>{after ? <Count to={2} ms={700} /> : 2}</b>수정한 파일</li>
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
