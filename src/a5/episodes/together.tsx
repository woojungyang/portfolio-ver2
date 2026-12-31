// 같이운동 (경력기술서 v3.1). Import graph is the real one from together-training-reservation-admin-client:
// before = parent of 19bc0c0, after = 19bc0c0 (2024-12-11, "model 관심사 공통 관심사 2차 분리", new src/models/common.ts).
// 1st pass 578a497 (21 files, +669 −706) and 4f1f057 (2024-10-29, options moved from a page into models/program.ts).
import { useEffect, useMemo, useRef, useState } from "react";
import { useAutoplay } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";
import { HoldingReplay } from "./togetherHolding";

type Graph = Record<string, { owns: string[]; imports: string[] }>;

// imports between model files, read from git (all symbols, enums included). Cycles are real.
const BEFORE: Graph = {
  "member.ts": { owns: ["franchiseSummary"], imports: ["memberPass.ts"] },
  "memberPass.ts": { owns: ["categoriesSummary"], imports: ["pass.ts", "programSchedule.ts", "member.ts"] },
  "programSchedule.ts": { owns: ["trainerSummary"], imports: ["program.ts", "memberReservation.ts", "memberPass.ts", "member.ts"] },
  "memberReservation.ts": { owns: ["memberPassSummary"], imports: ["program.ts", "programSchedule.ts", "member.ts"] },
  "reservationHistory.ts": { owns: [], imports: ["program.ts", "memberReservation.ts", "member.ts", "programSchedule.ts"] },
  "pass.ts": { owns: [], imports: ["programSchedule.ts", "memberPass.ts"] },
  "trainer.ts": { owns: [], imports: ["member.ts"] },
  "program.ts": { owns: [], imports: ["programSchedule.ts"] },
};

const AFTER: Graph = {
  "common.ts": { owns: ["franchiseSummary", "categoriesSummary", "memberPassSummary", "trainerSummary"], imports: [] },
  "member.ts": { owns: [], imports: ["memberPass.ts", "common.ts"] },
  "memberPass.ts": { owns: [], imports: ["pass.ts", "programSchedule.ts", "common.ts"] },
  "programSchedule.ts": { owns: [], imports: ["program.ts", "memberReservation.ts", "memberPass.ts", "common.ts"] },
  "memberReservation.ts": { owns: [], imports: ["program.ts", "common.ts"] },
  "reservationHistory.ts": { owns: [], imports: ["program.ts", "memberReservation.ts", "common.ts"] },
  "pass.ts": { owns: [], imports: ["programSchedule.ts", "common.ts"] },
  "trainer.ts": { owns: [], imports: ["common.ts"] },
  "program.ts": { owns: [], imports: ["programSchedule.ts"] },
};

// 22c3223 (2024-12-13, 22 files, +240 −275): common.ts deleted, each summary schema moved into the file of the domain that owns it.
// Weekday moved to pass.ts, so nothing imports programSchedule.ts any more. The enum cycle among program, memberReservation,
// programCategory, pass and memberPass is still there.
const OWNED: Graph = {
  "franchise.ts": { owns: ["franchiseSummary"], imports: [] },
  "programCategory.ts": { owns: ["categoriesSummary"], imports: ["program.ts"] },
  "trainer.ts": { owns: ["trainerSummary"], imports: ["franchise.ts"] },
  "memberPass.ts": { owns: ["memberPassSummary"], imports: ["pass.ts", "programCategory.ts", "franchise.ts"] },
  "member.ts": { owns: [], imports: ["memberPass.ts", "franchise.ts"] },
  "programSchedule.ts": { owns: [], imports: ["program.ts", "programCategory.ts", "franchise.ts", "trainer.ts", "pass.ts", "memberPass.ts"] },
  "memberReservation.ts": { owns: [], imports: ["program.ts", "franchise.ts", "trainer.ts", "memberPass.ts", "programCategory.ts"] },
  "reservationHistory.ts": { owns: [], imports: ["program.ts", "memberReservation.ts", "franchise.ts", "trainer.ts", "memberPass.ts"] },
  "pass.ts": { owns: [], imports: ["franchise.ts", "programCategory.ts"] },
  "program.ts": { owns: [], imports: ["memberReservation.ts", "pass.ts"] },
};

// what each state shows. Every count in a note is the demo's own count for that state (spread() over the graph above).
const VIEWS: { label: string; g: Graph; note: string }[] = [
  { label: "분리 전", g: BEFORE, note: "12월 11일 커밋 직전이에요. 지점 요약은 회원 파일에, 강사 요약은 일정 파일에 있는 식이라, 요약 하나를 쓰려면 그 파일을 통째로 import 해야 했어요." },
  { label: "공통 파일로", g: AFTER, note: "12월 11일 커밋이에요. 요약 네 개를 common.ts 로 모아서 member.ts 를 고쳐도 번지지 않아요. 대신 common.ts 를 고치면 여덟 파일이 다 걸리고, 요일 enum 이 일정 파일에 있어서 programSchedule.ts 는 여전히 여섯 파일로 번져요." },
  { label: "주인 파일로", g: OWNED, note: "12월 13일 커밋이에요. common.ts 를 지우고 요약마다 주인 파일로 옮겼어요. franchise.ts 를 고치면 나머지 아홉 파일이 다 걸리는 건 공통 파일 때와 같아요. 달라진 건 이름이에요. 지점 요약을 쓰는 파일이 franchise.ts 를 import 하니까 왜 가져다 쓰는지가 import 문에 나와요. 요일 enum 은 pass.ts 로 옮겨서 programSchedule.ts 를 고쳐도 번지지 않아요. program.ts 와 memberReservation.ts 처럼 enum 을 서로 가져다 쓰는 파일은 순환이 남아서 일곱 파일로 번져요." },
];

/** files that must be re-checked when `src` changes, with their distance (for the stagger) */
function spread(g: Graph, src: string) {
  const dist: Record<string, number> = { [src]: 0 };
  const q = [src];
  while (q.length) {
    const cur = q.shift() as string;
    for (const [f, n] of Object.entries(g)) {
      if (dist[f] === undefined && n.imports.includes(cur)) {
        dist[f] = dist[cur] + 1;
        q.push(f);
      }
    }
  }
  return dist;
}

/** the line under a file name: what it defines, or what it imports */
const sub = (n: Graph[string]) => (n.owns.length > 0 ? `요약 스키마 정의: ${n.owns.join(", ")}` : n.imports.length ? `import: ${n.imports.map((x) => x.replace(".ts", "")).join(", ")}` : "다른 모델을 import 하지 않음");
/** each file that must be checked again after `src` changes, with the import it reaches `src` through */
const chainOf = (g: Graph, src: string) => {
  const dist = spread(g, src);
  return Object.entries(dist)
    .filter(([, k]) => k > 0)
    .sort((x, y) => x[1] - y[1])
    .map(([f, k]) => ({ f, k, text: k === 1 ? `${src} 를 직접 import` : `${g[f].imports.find((i) => dist[i] === k - 1)} 를 거쳐서 (${k}단계)` }));
};
// the list of every file in every state: laid out unseen under the shown one, so the demo is always as tall as its longest list
const ALL_CHAINS = VIEWS.flatMap((v) => Object.keys(v.g).map((f) => chainOf(v.g, f))).filter((c) => c.length > 1);

function SpreadDemo() {
  const [view, setView] = useState(0);
  const [src, setSrc] = useState<string | null>("member.ts");
  // the red spread waits until the demo scrolls into view, so it is seen from its start. The rows keep their place
  // meanwhile (hidden, not absent), so nothing below the demo moves when it starts.
  const [live, setLive] = useState(
    () => typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || live) return;
    let t = 0;
    const io = new IntersectionObserver((es) => {
      if (!es.some((x) => x.isIntersecting)) return;
      io.disconnect();
      t = window.setTimeout(() => setLive(true), 500);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // plays by itself while on screen: one more file before the split, then each of the two later states with the file the others import
  useAutoplay(root, [["programSchedule.ts", 3200], ["공통 파일로", 3200], ["common.ts", 3200], ["주인 파일로", 3200], ["franchise.ts", 3400], ["분리 전", 3400]], { first: 3400 });
  const g = VIEWS[view].g;
  const dist = useMemo<Record<string, number>>(() => (src && g[src] ? spread(g, src) : {}), [g, src]);
  const hit = Object.keys(dist).length - (src ? 1 : 0);
  const chain = src && g[src] ? chainOf(g, src) : [];
  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>모델 파일 하나를 고쳐 보세요</span>
        <div className={e.seg} role="group" aria-label="정리 단계">
          {VIEWS.map((v, i) => (
            <button key={v.label} type="button" aria-pressed={view === i} onClick={() => { setView(i); setSrc("member.ts"); setLive(true); }}>{v.label}</button>
          ))}
        </div>
      </div>
      <div className={d.hold}>
        {VIEWS.map((v, vi) => vi !== view && (
          <div className={d.files} key={vi} aria-hidden="true" style={{ visibility: "hidden" }}>
            {Object.entries(v.g).map(([f, n]) => <button key={f} type="button" disabled tabIndex={-1} className={d.file} style={{ textAlign: "left", border: 0 }}>{f}<small>{sub(n)}</small></button>)}
          </div>
        ))}
      <div className={d.files} key={`v${view}`} data-stage="">
        {Object.entries(g).map(([f, n], idx) => {
          const dd = dist[f];
          return (
            <button
              key={f}
              type="button"
              className={d.file}
              data-src={(live && src === f) || undefined}
              data-err={(live && dd !== undefined && dd > 0) || undefined}
              data-model={n.owns.length > 0 || undefined}
              style={{ ["--dl" as string]: `${(dd ?? 0) * 140}ms`, ["--i" as string]: idx, textAlign: "left", border: 0, cursor: "pointer" }}
              onClick={() => { setSrc(live && src === f ? null : f); setLive(true); }}
            >
              {f}
              <small>{sub(n)}</small>
            </button>
          );
        })}
      </div>
      </div>
      <div className={d.row} style={{ marginTop: 16 }}>
        <span style={{ fontSize: 14 }}>
          <span key={`${view}${src}`} className={d.tx}>
            {src ? <><b>{src}</b> 를 고치면 다시 확인해야 하는 모델 파일</> : "파일을 눌러 그 파일의 타입을 바꿨다고 해 볼게요"}
          </span>
        </span>
        <span className={d.count} data-bad={(live && src && hit > 1) || undefined} data-ok={(live && src && hit <= 1) || undefined}>
          <span key={`${live}${view}${src}`} className={d.tx} style={{ ["--i" as string]: 2 }}>{live && src ? `${hit}개` : "–"}</span>
        </span>
      </div>
      {/* the list and the note keep the room of their longest state, so the page under the demo stays still while it plays */}
      <div className={d.hold}>
        {ALL_CHAINS.map((c, i) => (
          <ol key={i} className={d.chain} aria-hidden="true" style={{ visibility: "hidden" }}>
            {c.map((x) => <li key={x.f}><code>{x.f}</code><span>{x.text}</span></li>)}
          </ol>
        ))}
        {src && (
          <ol className={d.chain} key={`${live}${view}${src}`} style={live ? undefined : { visibility: "hidden" }} aria-label="다시 확인해야 하는 파일과 경로">
            {chain.length === 0 && <li>이 파일을 import 하는 모델이 없어요.</li>}
            {chain.map((c) => (
              <li key={c.f} style={{ ["--dl" as string]: `${c.k * 140}ms` }}>
                <code>{c.f}</code>
                <span>{c.text}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className={d.hold}>
        {VIEWS.map((v, i) => (
          <p key={v.label} className={`${e.note} ${i === view ? d.swapIn : ""}`} aria-hidden={i !== view || undefined} style={i === view ? undefined : { visibility: "hidden" }}>{v.note}</p>
        ))}
      </div>
      <p className={e.note}>
        세 상태 모두 실제 저장소의 import 관계 그대로예요. 모델 파일 가운데 서로 import 하던 파일만 그렸고, 그 안에서 직접 또는 간접으로 import 하는
        파일을 셌어요. memo.ts 처럼 요약만 가져다 쓰는 파일과 화면까지 세면 범위는 더 넓어져요.
      </p>
    </div>
  );
}

export const together: Episode = {
  slug: "together",
  company: "아멕스지 코리아",
  name: "같이운동",
  period: "2024.10.15 – 2025.02.28",
  title: ["지점 스키마가", "왜 회원 파일에 있어요?"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "zod", "Tailwind CSS", "react-query", "shadcn/ui", "ApexCharts", "react-big-calendar"],
  intro: [
    "공통 타입 하나를 고쳤을 뿐인데, 상관없어 보이는 파일까지 빨간 줄이 번졌어요.",
    "같이운동 어드민은 운동센터 지점 관리자가 지점 운영과 수업, 회원을 관리하는 웹 애플리케이션이에요. 이미 Next.js 와 TypeScript 로 짜인 코드를 이어받았어요.",
    "빨간 줄이 어디까지 번질지 알 수 없으니, 타입 하나를 고칠 때마다 관련 화면을 전부 열어 봐야 했어요. 이 구조를 정리하는 데 세 번이 걸렸어요. 두 번째 정리가 새 문제를 만들었기 때문이에요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "타입 하나를 고치면 일곱 파일을 다시 봐야 했어요", log: "이어받은 코드에서는 지점 정보가 회원 파일에 정의돼 있었어요. 아래에서 모델 파일을 눌러 보세요." },
    { t: "demo", wide: true, el: <SpreadDemo /> },
    {
      t: "p",
      c: (
        <>
          지점 요약 정보(<code>franchiseSummarySchema</code>)는 회원 모델 안에 정의돼 있었어요. 회원권, 일정, 예약, 강사 모델은 지점 정보가 필요할 때마다{" "}
          <b>회원 모델에서</b> 그걸 가져다 썼어요. 회원과 상관없는 강사 모델도 회원 파일을 import 하고 있었던 거죠.
        </>
      ),
    },
    { t: "h2", c: "같은 데이터가 여러 곳에 흩어져 있었어요" },
    {
      t: "causes",
      items: [
        "API 요청과 응답의 공통 형식이 모델로 분리돼 있지 않아, 같은 도메인 객체가 여러 파일에서 조금씩 다르게 정의됐어요.",
        "공통 타입을 고치면 그걸 쓰는 모든 코드로 번졌고, 어디까지 영향이 갈지 예측할 수 없었어요.",
        "복잡한 제네릭에서는 타입 추론이 되지 않아 직접 타입을 적어야 했고, 기존 컨벤션과 새 작업 스타일이 부딪혔어요.",
      ],
    },
    { t: "act", n: 2, title: "정의를 모델로 옮기고, 공통 파일을 만들었어요", log: "두 단계로 정리했어요. 두 번째 단계가 끝났을 때는 다 풀린 줄 알았어요." },
    { t: "h2", c: "1차. 화면 안에 있던 정의를 모델로" },
    { t: "p", c: "기존 개발자는 enum 만 모델 파일로 분리해 두었어요. 저는 그 범위를 넓혀서, 화면 안에 있던 정의를 도메인 모델 파일로 옮기는 것부터 했어요. 첫 커밋은 운영 설정 화면이 직접 만들던 선택지 목록이었어요." },
    {
      t: "diff",
      title: "",
      labels: ["settings/operation/page.tsx", "models/program.ts"],
      before: [
        { t: "function SettingOperationPage() {" },
        { t: "  function generateOptions(length, start, unit, firstFormat?) {", m: "del" },
        { t: "    return [...Array(length)].map(…);", m: "del" },
        { t: "  }", m: "del" },
        { t: "  const memberPeriod = generateOptions(56, 6, '일');", m: "del" },
        { t: "  const reservationDatePeriod = generateOptions(30, 0, '일', '당일');", m: "del" },
      ],
      after: [
        { t: "function generateProgramPeriodOptions(length, start, unit, firstFormat?) {", m: "add" },
        { t: "  return [...Array(length)].map(…);", m: "add" },
        { t: "}", m: "add" },
        { t: "export const memberPeriod = generateProgramPeriodOptions(56, 6, '일');", m: "add" },
        { t: "export const reservationDatePeriod =", m: "add" },
        { t: "  generateProgramPeriodOptions(30, 0, '일', '당일');", m: "add" },
      ],
      cap: "커밋 (2024-10-29) “프로그램 관심사 분리”. 화면은 이제 모델에서 import 만 해요.",
    },
    {
      t: "p",
      c: (
        <>
          12월 11일 1차 정리에서는 모델 21개 파일을 손봤어요(+669 / −706). <code>history.ts</code> 는 <code>memberPassHistory.ts</code> 로,{" "}
          <code>reservation.ts</code> 는 <code>memberReservation.ts</code> 로 이름부터 도메인을 드러내게 바꾸고, 결제 모델에 섞여 있던 회원 거래는{" "}
          <code>memberTransaction.ts</code> 로 떼어 냈어요.
        </>
      ),
    },
    { t: "h2", c: "2차. 서로 가져다 쓰던 스키마를 한 파일로" },
    { t: "p", c: "같은 날, 여러 모델이 서로 가져다 쓰던 요약 스키마 네 개를 common.ts 라는 새 파일로 모았어요. 지점 요약을 쓰려고 회원 모델을 import 하던 파일들이 이제 common.ts 만 import 하면 됐어요." },
    {
      t: "code",
      title: "src/models/common.ts (새 파일)",
      src: "2024-12-11 커밋",
      lines: [
        { t: "import { z } from 'zod';" },
        { t: "" },
        { t: "export const franchiseSummarySchema = z.object({ id: z.number(), name: z.string() });", m: "add" },
        { t: "export const categoriesSummarySchema = z.object({ id: z.string(), name: z.string() });", m: "add" },
        { t: "export const memberPassSummarySchema = z.object({ id: z.number(), name: z.string() });", m: "add" },
        { t: "export const trainerSummarySchema = z.object({ id: z.number(), name: z.string() });", m: "add" },
      ],
    },
    {
      t: "diff",
      title: "",
      labels: ["reservationHistory.ts · 전", "reservationHistory.ts · 후"],
      before: [
        { t: "import { memberPassSummarySchema, ReservationState }", m: "del" },
        { t: "  from './memberReservation';", m: "del" },
        { t: "import { franchiseSummarySchema } from './member';", m: "del" },
        { t: "import { trainerSummarySchema } from './programSchedule';", m: "del" },
      ],
      after: [
        { t: "import { ReservationState } from './memberReservation';" },
        { t: "import { franchiseSummarySchema, memberPassSummarySchema,", m: "add" },
        { t: "  trainerSummarySchema } from './common';", m: "add" },
      ],
      cap: "요약 스키마 세 개를 세 파일에서 가져오던 것이 공통 파일 하나로 줄었어요. 위 데모의 ‘공통 파일로’가 이 상태예요.",
    },
    { t: "act", n: 3, title: "공통 파일이 이틀 만에 85줄이 되고, 다시 순환했어요", log: "‘어디에 둘지 애매한 것’이 전부 common.ts 로 들어오기 시작했어요." },
    { t: "h2", c: "21줄, 31줄, 85줄" },
    { t: "p", c: "다음 날 API 를 고치면서 스키마가 더 들어왔고, 그다음 날에는 요일 enum, 결제 수단, 시간 설정까지 들어왔어요. 둘 곳이 마땅치 않으면 일단 common.ts 에 넣었어요. ‘공통’이라는 이름에는 무엇을 넣고 무엇을 넣지 않을지 기준이 없었어요." },
    {
      t: "facts",
      items: [
        ["12/11 · 요약 스키마 4개", "21줄"],
        ["12/12 · API 수정하며 추가", "31줄"],
        ["12/13 · Weekday · 결제수단 · 시간 설정 등", "85줄"],
      ],
    },
    {
      t: "code",
      title: "src/models/common.ts · 삭제 직전 (일부)",
      src: "2024-12-13 커밋에서 삭제",
      lines: [
        { t: "import { z } from 'zod';" },
        { t: "import { PaymentMethodType } from './memberTransaction';", m: "bad" },
        { t: "import { Enum } from '@hug/enum';" },
        { t: "import { ReservationState } from './memberReservation';", m: "bad" },
        { t: "" },
        { t: "export const Weekday = Enum.enumerate({ Sunday: 0, Monday: 1, … });" },
        { t: "export const franchiseSummarySchema = z.object({ id: z.number(), name: z.string() });" },
        { t: "export const transactionMethodTypeSchema = z.object({ type: z.nativeEnum(PaymentMethodType), … });" },
        { t: "export const programImageSchema = z.array(z.object({ id: z.string(), source: z.string() }));" },
        { t: "export const timeSettingSchema = z.object({ day: z.number(), hour: z.number(), minute: z.number() });" },
        { t: "…" },
      ],
      cap: "삭제 직전의 common.ts 예요. 위쪽 import 네 줄 가운데 둘이 결제 모델과 예약 모델이에요.",
    },
    {
      t: "p",
      c: (
        <>
          85줄이 된 common.ts 는 결제 모델과 예약 모델을 import 하고 있었어요. 모든 모델이 common.ts 를 import 하고, common.ts 가 다시 그 모델들을 import 하는
          구조예요. common.ts 를 거치는 순환이 새로 생긴 거예요. zod 스키마는 타입이 아니라 <b>실행되는 값</b>이라, 이런 순환은 타입 에러로 끝나지 않아요. 모듈 초기화
          순서에 따라 아직 만들어지지 않은 스키마를 참조할 수 있어요.
        </>
      ),
    },
    { t: "act", n: 4, title: "스키마마다 주인을 정하고, 규칙은 도구에 맡겼어요", log: "12월 13일에 common.ts 를 지웠고, 1월 2일에는 린트 규칙을 넣었어요." },
    { t: "h3", c: "1. common.ts 를 지우고, 주인 도메인으로 옮겼어요" },
    { t: "p", c: "12월 13일, common.ts 와 모든 모델을 다시 내보내던 models/index.ts 를 함께 지웠어요. 그리고 요약 스키마마다 그 데이터의 주인 파일을 정했어요. 지점 요약은 지점 파일이, 강사 요약은 강사 파일이 갖게 했어요." },
    {
      t: "diff",
      title: "",
      labels: ["common.ts (삭제)", "주인 도메인으로 이동"],
      before: [
        { t: "// common.ts", m: "del" },
        { t: "export const franchiseSummarySchema = …", m: "del" },
        { t: "export const categoriesSummarySchema = …", m: "del" },
        { t: "export const trainerSummarySchema = …", m: "del" },
        { t: "export const memberPassSummarySchema = …", m: "del" },
      ],
      after: [
        { t: "// franchise.ts       franchiseSummarySchema", m: "add" },
        { t: "// programCategory.ts categoriesSummarySchema", m: "add" },
        { t: "// trainer.ts         trainerSummarySchema", m: "add" },
        { t: "// memberPass.ts      memberPassSummarySchema", m: "add" },
      ],
      cap: "커밋 (22개 파일, +240 −275). 지점 요약은 지점 파일이, 강사 요약은 강사 파일이 갖게 했어요. 위 데모의 ‘주인 파일로’가 이 상태예요.",
    },
    {
      t: "p",
      c: (
        <>
          처음 문제는 지점 요약이 <b>엉뚱한</b> 도메인(회원)에 있다는 것이었어요. 2차에서는 <b>아무</b> 도메인에도 없게 풀었고, 3차에서야 <b>자기</b> 도메인에
          있게 풀었어요. 강사 모델이 지점 요약을 쓰려면 지점 파일을 import 하면 돼요. 이 의존은 파일 이름만 봐도 이유가 보여요.
        </>
      ),
    },
    { t: "h3", c: "2. 어디에 둘지를 팀 규칙으로" },
    {
      t: "steps",
      items: [
        ["컨벤션을 합의했어요.", "타입을 어디에 두고 어떻게 지정할지 팀 안에서 정하고, 기존 코드부터 차례로 적용했어요. 지키는지는 코드 리뷰로 확인했어요."],
        ["어려운 에러는 같이 봤어요.", "해석이 어려운 타입 에러는 기존 작업자와 함께 원인을 추적하고, 결론을 컨벤션에 다시 반영했어요."],
      ],
    },
    { t: "h3", c: "3. 모델을 쓰는 쪽도 고쳤어요" },
    { t: "p", c: "모델을 정리하고 나니 화면이 모델 객체를 받아 쓰는 방식이 보였어요. 쿼리 훅이 응답을 받을 때마다 새 모델 객체를 만들고 있어서, 데이터가 같아도 바뀐 것처럼 다시 렌더링됐어요. 12월 19일에 훅 12개를 한 번에 고쳤어요." },
    {
      t: "diff",
      title: "",
      labels: ["useFranchiseTrainerQuery.ts · 전", "후 (12/19, 훅 12개)"],
      before: [
        { t: "return useAPIQuery(`/api/v1/trainers//${trainerId}`,", m: "del" },
        { t: "  {}, options);", m: "del" },
      ],
      after: [
        { t: "const select = useCallback(", m: "add" },
        { t: "  memoize((response) => [Trainer.from(response.data), response] as const),", m: "add" },
        { t: "  []);", m: "add" },
        { t: "return useAPIQuery(`/api/v1/trainers/${trainerId}`, {}, { ...options, select });", m: "add" },
      ],
      cap: "react-query 의 select 는 렌더마다 새 함수면 다시 실행되고, 매번 새 객체를 돌려주면 데이터가 바뀐 것처럼 보여요. 함수를 고정하고 결과를 memoize 해서, 서버 응답이 같으면 같은 모델 객체가 나오게 했어요. 주소에 슬래시가 두 개(trainers//) 들어가 있던 것도 이때 같이 고쳤어요.",
    },
    { t: "h3", c: "4. import 순서는 린트가 지키게" },
    {
      t: "p",
      c: (
        <>
          오픈 직전 QA 를 앞두고 <code>.eslintrc.json</code> 에 <code>import/order</code> 를 넣었어요. react, next → 외부 라이브러리 → <code>@hug/**</code>,{" "}
          <code>@/lib</code> → <code>@/hooks</code> → <code>@/models</code> → <code>@/assets</code> 순서로 두고, 그룹 사이에는 빈 줄을 넣고, 그룹 안은 알파벳 순으로 정렬해요. 자동 수정으로 파일 수십 개가
          한꺼번에 바뀌었어요(2,791줄). 그다음부터는 순서가 틀리면 저장하는 순간 린트가 에러로 알려 줘요. 모델 정리 때 사람이 지킨 규칙을, 이번엔 도구가 지키게 한 거예요.
        </>
      ),
    },
    { t: "p", c: "다음 프로젝트인 Onemove 는 이 모델 구조를 그대로 가져가서 시작했어요. 다만 요일, 예약 상태처럼 여러 모델이 쓰는 enum 때문에 생긴 순환은 이때 다 풀지 못했어요. 위 데모의 ‘주인 파일로’에서 program.ts 를 누르면 여전히 일곱 파일로 번지는 이유예요." },
    { t: "h2", c: "정리 뒤 두 달은 오픈과 QA 였어요" },
    { t: "p", c: "이 저장소 커밋 406개 중 359개가 제 것이에요. 모델 정리는 그중 사흘이었고, 커밋 대부분은 1월과 2월 오픈 준비와 QA 에 있어요." },
    {
      t: "facts",
      items: [
        ["2024-10 · 설정 화면부터", "19"],
        ["2024-11 · 일정 · 캘린더 · 회원 모달", "42"],
        ["2024-12 · 모델 정리 · 회원권 · 대시보드", "45"],
        ["2025-01 · 오픈 준비, QA 수정", "157"],
        ["2025-02 · QA · 마무리", "96"],
      ],
    },
    { t: "h3", c: "홀딩 하나에 이틀, 커밋 열세 개" },
    {
      t: "p",
      c: "회원권을 잠시 멈추는 기능이 두 가지 있었어요. 홀딩은 멈춘 만큼 만료일이 뒤로 밀리고, 정지는 밀리지 않아요. 화면은 모달 하나였지만, 1월 21 – 22일 이틀 동안 이 파일에만 커밋이 13개 있어요. 아래는 같은 입력 일곱 개를 커밋마다 넣었을 때 모달이 띄운 문구예요.",
    },
    { t: "demo", wide: true, el: <HoldingReplay /> },
    {
      t: "p",
      c: "커밋 하나가 한 경우를 고치면서 다른 경우를 틀리게 만든 일이 여러 번 있었어요. 하루짜리 홀딩을 살린 9시 26분 커밋은 이틀 이상의 기간을 모두 막았고, 11시 11분 커밋은 ‘사용중’ 비교를 반대로 넣었어요. 같은 날짜 비교가 저장 버튼, 등록 토스트, 수정 토스트 세 곳에 따로 적혀 있었기 때문이에요. 일곱 경우가 모두 맞게 된 것은 12시 26분이고, 14시 11분에 두 토스트를 함수 하나로 모은 뒤로는 등록과 수정이 같은 분기를 거쳐요.",
    },
    {
      t: "code",
      title: "MemberPassHoldingModal.tsx · 기간이 겹치는지",
      src: "2025-01-21 커밋 ‘회원권 홀딩 겹치는 유효성검사 추가’",
      lines: [
        { t: "const histories = pauseInformation?.id" },
        { t: "  ? memberPassPauseHistories.filter((e) => e.id !== pauseInformation?.id)", m: "add" },
        { t: "  : memberPassPauseHistories;" },
        { t: "const overlapPauseHistories = histories.some((item) => {" },
        { t: "  const range1Start = toDateTime(startedAt);" },
        { t: "  const range1End = toDateTime(endedAt);" },
        { t: "  const range2Start = toDateTime(item.detail.startedAt);" },
        { t: "  const range2End = toDateTime(item.detail.endedAt);" },
        { t: "  return range1Start <= range2End && range1End >= range2Start;", m: "hit" },
        { t: "});" },
      ],
      cap: "두 기간이 겹치는 조건은 ‘내 시작 ≤ 상대 끝’ 이면서 ‘내 끝 ≥ 상대 시작’ 하나면 돼요. 초록 줄은 같은 날 오후에 더했어요. 수정할 때는 지금 고치는 기록이 자기 자신과 겹친다고 막히지 않도록 그 기록을 빼고 비교해요.",
    },
    { t: "p", c: "2월 4일에는 홀딩을 걸어도 회원권 목록의 배지가 그대로인 문제를 고쳤어요. 저장한 뒤 회원권 목록 쿼리도 다시 가져오게 했어요. EventPlus 에서 먼저 겪은 문제와 같았어요." },
    { t: "h3", c: "사이드바가 새로고침하면 접혀 있었어요" },
    {
      t: "diff",
      title: "",
      labels: ["SidebarNavList.tsx · 전", "후 (12/26)"],
      before: [
        { t: "<Collapsible defaultOpen={active}>", m: "del" },
        { t: "  <CollapsibleTrigger …>", m: "del" },
      ],
      after: [
        { t: "const [open, setOpen] = useState(false);", m: "add" },
        { t: "useLayoutEffect(() => { setOpen(active); }, [active]);", m: "add" },
        { t: "<Collapsible open={open}>", m: "add" },
        { t: "  <CollapsibleTrigger onClick={() => setOpen(!open)} …>", m: "add" },
      ],
      cap: "defaultOpen 은 처음 마운트될 때 한 번만 읽혀요. 새로고침 직후엔 현재 경로를 아직 몰라 active 가 false 였고, 나중에 true 가 돼도 메뉴는 접힌 채였어요. 열림 상태를 state 로 직접 관리하고 active 가 바뀔 때마다 맞추게 했어요.",
    },
    { t: "h2", c: "번지는 범위는 줄지 않았고, 이유를 읽을 수 있게 됐어요" },
    {
      t: "p",
      c: "모델 정리는 사흘이었어요. common.ts 를 만든 날에는 member.ts 를 고쳐도 다시 볼 파일이 없어졌어요. 그 전에는 일곱 개였어요. 이틀 뒤 그 common.ts 는 85줄이 되어 결제 모델과 예약 모델을 import 하고 있었고요. 파일을 지우고 요약마다 주인을 정한 뒤에도 franchise.ts 를 고치면 아홉 파일이 다 걸려요. 달라진 건 그 아홉 파일이 왜 걸리는지를 import 문에서 읽을 수 있다는 점이에요. ‘어디에 둘지 애매한 것’을 넣을 파일은 없어졌고, 어디에 둘지는 팀 규칙이 정해요.",
    },
    {
      t: "p",
      c: "다 풀지 못한 것도 있어요. 요일과 예약 상태 enum 때문에 생긴 순환은 남았고, 이 구조를 가져간 Onemove 에서 결제 모델 두 개가 서로 import 하는 같은 순환이 다시 나왔어요. 그때는 enum 을 한쪽 파일로 옮겨 import 방향을 하나로 만들었어요. 그 이야기는 다음 편에 있어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1 · 같이운동", "문제 · 원인 · 해결 · 배운 점"],
        ["git log (2024-10-25 – 2025-02-27)", "본인 커밋 359 / 전체 406 · 월별 수 · 커밋 메시지로 영역 분류 (메시지 기준이라 대략치)"],
        ["커밋 4f1f057 (2024-10-29)", "운영 설정 화면의 선택지 생성 → models/program.ts"],
        ["커밋 578a497 (2024-12-11)", "모델 1차 분리 · 21개 파일 +669 −706"],
        ["MemberPassHoldingModal.tsx · git log -p (2025-01-21 – 22, 커밋 13개)", "커밋마다의 저장 버튼 검사와 토스트 분기 · 입력 일곱 개로 다시 계산 (데모) · 982144c – 1d48cbb"],
        ["커밋 39842f2 (2025-02-04)", "홀딩 저장 뒤 회원권 목록 쿼리 갱신"],
        ["커밋 19bc0c0 (2024-12-11)","models/common.ts 신설, 요약 스키마 4개 이동 · import 관계 (데모)"],
        ["커밋 97ebb99 · 251a963 · 22c3223 (12-12 – 13)", "common.ts 21 → 31 → 85줄, 이후 삭제 · 주인 도메인으로 이동 · models/index.ts 삭제"],
      ],
    },
  ],
};
