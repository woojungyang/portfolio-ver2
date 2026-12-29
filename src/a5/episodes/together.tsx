// 같이운동 (경력기술서 v3.1). Import graph is the real one from together-training-reservation-admin-client:
// before = parent of 19bc0c0, after = 19bc0c0 (2024-12-11, "model 관심사 공통 관심사 2차 분리", new src/models/common.ts).
// 1st pass 578a497 (21 files, +669 −706) and 4f1f057 (2024-10-29, options moved from a page into models/program.ts).
import { useMemo, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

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

function SpreadDemo() {
  const [after, setAfter] = useState(false);
  const [src, setSrc] = useState<string | null>("member.ts");
  const g = after ? AFTER : BEFORE;
  const dist = useMemo<Record<string, number>>(() => (src && g[src] ? spread(g, src) : {}), [g, src]);
  const hit = Object.keys(dist).length - (src ? 1 : 0);
  // each re-checked file, with the import it reaches the edited file through
  const chain = Object.entries(dist)
    .filter(([, k]) => k > 0)
    .sort((x, y) => x[1] - y[1])
    .map(([f, k]) => ({ f, k, via: g[f].imports.find((i) => dist[i] === k - 1) as string }));
  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>모델 파일 하나를 고쳐 보세요</span>
        <div className={e.seg} role="group" aria-label="분리 전후">
          <button type="button" aria-pressed={!after} onClick={() => { setAfter(false); setSrc("member.ts"); }}>분리 전</button>
          <button type="button" aria-pressed={after} onClick={() => { setAfter(true); setSrc("member.ts"); }}>common.ts 분리 후</button>
        </div>
      </div>
      <div className={d.files}>
        {Object.entries(g).map(([f, n]) => {
          const dd = dist[f];
          return (
            <button
              key={f}
              type="button"
              className={d.file}
              data-src={src === f || undefined}
              data-err={(dd !== undefined && dd > 0) || undefined}
              data-model={n.owns.length > 0 || undefined}
              style={{ ["--dl" as string]: `${(dd ?? 0) * 140}ms`, textAlign: "left", border: 0, cursor: "pointer" }}
              onClick={() => setSrc(src === f ? null : f)}
            >
              {f}
              <small>
                {n.owns.length > 0 ? `요약 스키마 정의: ${n.owns.join(", ")}` : n.imports.length ? `import: ${n.imports.map((x) => x.replace(".ts", "")).join(", ")}` : "다른 모델을 import 하지 않음"}
              </small>
            </button>
          );
        })}
      </div>
      <div className={d.row} style={{ marginTop: 16 }}>
        <span style={{ fontSize: 14 }}>
          {src ? <><b>{src}</b> 를 고치면 다시 확인해야 하는 모델 파일</> : "파일을 눌러 그 파일의 타입을 바꿨다고 해 볼게요"}
        </span>
        <span className={d.count} data-bad={(src && hit > 1) || undefined} data-ok={(src && hit <= 1) || undefined}>
          {src ? `${hit}개` : "–"}
        </span>
      </div>
      {src && (
        <ol className={d.chain} aria-label="다시 확인해야 하는 파일과 경로">
          {chain.length === 0 && <li>이 파일을 import 하는 모델이 없어요.</li>}
          {chain.map((c) => (
            <li key={c.f} style={{ ["--dl" as string]: `${c.k * 140}ms` }}>
              <code>{c.f}</code>
              <span>{c.k === 1 ? `${src} 를 직접 import` : `${c.via} 를 거쳐서 (${c.k}단계)`}</span>
            </li>
          ))}
        </ol>
      )}
      <p className={e.note}>
        실제 저장소의 import 관계 그대로예요 (분리 전은 커밋 19bc0c0 직전, 분리 후는 19bc0c0). 직접 또는 간접으로 import 하는 모델 파일을
        셌어요. Weekday, ReservationState 같은 enum 때문에 생긴 순환 import 는 이 커밋 뒤에도 남아 있어서, programSchedule 처럼 여전히 넓게 번지는 파일도
        있습니다. 화면까지 세면 범위는 더 넓어져요.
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
    "운동센터 지점 관리자가 지점 운영과 수업, 회원을 관리하는 웹 애플리케이션이에요. 이미 Next.js + TypeScript 로 짜인 코드를 이어받았습니다.",
    "원인은 모델 파일 사이의 import 관계에 있었어요. 아래에서 회원 모델(member.ts)을 눌러 보세요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "회원 파일이 지점 정보를 들고 있었어요", log: "이어받은 코드의 import 관계를 그대로 옮겨 왔어요." },
    { t: "demo", wide: true, el: <SpreadDemo /> },
    {
      t: "p",
      c: (
        <>
          지점 요약 정보(<code>franchiseSummarySchema</code>)는 회원 모델 안에 정의돼 있었어요. 회원권, 일정, 예약, 강사 모델은 지점 정보가 필요할 때마다{" "}
          <b>회원 모델에서</b> 그걸 가져다 썼습니다. 회원과 상관없는 강사 모델도 회원 파일에 묶여 있었던 거죠.
        </>
      ),
    },
    { t: "h2", c: "같은 데이터가 여러 곳에 흩어져 있었어요" },
    {
      t: "causes",
      items: [
        "API 요청과 응답의 공통 형식이 모델로 분리돼 있지 않아, 같은 도메인 객체가 여러 파일에서 조금씩 다르게 정의됐어요.",
        "공통 타입을 고치면 그걸 쓰는 모든 코드로 번졌고, 어디까지 영향이 갈지 예측할 수 없었어요.",
        "복잡한 제네릭에서는 추론에 기댈 수 없어 수동으로 타입을 적어야 했고, 기존 컨벤션과 새 작업 스타일이 부딪혔어요.",
      ],
    },
    { t: "act", n: 2, title: "정의를 옮기고, 공통 파일을 만들었어요", log: "화면에 있던 정의를 모델로 옮기고, 서로 빌려 쓰던 스키마를 common.ts 하나에 모았어요. 여기서 끝난 줄 알았어요." },
    { t: "h2", c: "1차: 화면이 들고 있던 것을 모델로" },
    {
      t: "p",
      c: "기존 개발자가 enum 만 분리해 둔 걸 넓혀서, 화면 안에 있던 정의를 도메인 모델 파일로 옮기는 것부터 했습니다. 첫 커밋은 운영 설정 화면이 직접 만들던 선택지 목록이었어요.",
    },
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
      cap: "커밋 4f1f057 (2024-10-29) “프로그램 관심사 분리”. 화면은 이제 모델에서 import 만 해요.",
    },
    {
      t: "p",
      c: (
        <>
          12월 11일 1차 정리에서는 모델 21개 파일을 손봤어요(+669 / −706). <code>history.ts</code> 는 <code>memberPassHistory.ts</code> 로,{" "}
          <code>reservation.ts</code> 는 <code>memberReservation.ts</code> 로 이름부터 도메인을 드러내게 바꾸고, 결제 모델에 섞여 있던 회원 거래는{" "}
          <code>memberTransaction.ts</code> 로 떼어 냈습니다.
        </>
      ),
    },
    { t: "h2", c: "2차: 모두가 쓰는 건 누구의 것도 아니게" },
    {
      t: "p",
      c: "같은 날 2차로, 여러 모델이 서로에게서 빌려 쓰던 요약 스키마 네 개를 한 파일로 모았습니다.",
    },
    {
      t: "code",
      title: "src/models/common.ts (새 파일)",
      src: "커밋 19bc0c0 · 2024-12-11",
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
      cap: "예약 이력 하나가 세 모델에 기대던 것이, 공통 파일 하나로 줄었어요. 위 데모의 ‘분리 후’가 이 상태입니다.",
    },
    { t: "act", n: 3, title: "공통 파일은 이틀 만에 85줄이 됐어요" },
    { t: "h2", c: "3차: 21줄, 31줄, 85줄" },
    {
      t: "p",
      c: "여기서 끝났으면 좋았겠지만, 커밋 기록을 보면 그렇지 않았어요. ‘어디에 둘지 애매한 것’이 전부 common.ts 로 모이기 시작했습니다.",
    },
    {
      t: "facts",
      items: [
        ["12/11 · 19bc0c0 · 요약 스키마 4개", "21줄"],
        ["12/12 · 97ebb99 · API 수정하며 추가", "31줄"],
        ["12/13 · 251a963 · Weekday · 결제수단 · 시간 설정 …", "85줄"],
      ],
    },
    {
      t: "code",
      title: "src/models/common.ts · 삭제 직전 (일부)",
      src: "커밋 22c3223 에서 삭제 · 2024-12-13",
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
      cap: "누구의 것도 아닌 파일이 결국 결제와 예약 모델을 import 하기 시작했어요. 모두가 common 을 import 하고, common 이 다시 그들을 import 하는 구조예요.",
    },
    {
      t: "p",
      c: (
        <>
          ‘공통’이라는 이름은 기준이 없어서, 들어오는 것을 막을 수 없었어요. zod 스키마는 타입이 아니라 <b>실행되는 값</b>이라, 이렇게 순환하는 import 는 타입 에러로
          끝나지 않고 모듈 초기화 순서에 따라 아직 만들어지지 않은 스키마를 참조할 위험까지 생겨요. 그래서 12월 13일, common.ts 와 모든 모델을 다시 내보내던{" "}
          <code>models/index.ts</code> 를 함께 지웠습니다.
        </>
      ),
    },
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
      cap: "커밋 22c3223 (22개 파일, +240 −275). 지점 요약은 지점 파일이, 강사 요약은 강사 파일이 갖게 했어요.",
    },
    {
      t: "p",
      c: (
        <>
          처음 문제는 ‘지점 요약이 <b>엉뚱한</b> 도메인(회원)에 있다’였어요. 2차에서는 그걸 ‘<b>아무</b> 도메인에도 없게’ 풀었고, 3차에서야 ‘<b>자기</b> 도메인에 있게’
          풀었습니다. 강사 모델이 지점 요약을 쓰려면 지점 파일을 import 하는 게 자연스럽고, 그 의존은 읽는 사람에게도 설명이 돼요.
        </>
      ),
    },
    {
      t: "steps",
      items: [
        ["컨벤션을 합의했어요.", "타입을 어디에 두고 어떻게 지정할지 팀 안에서 정하고, 기존 코드부터 점진적으로 적용했습니다. 지키는지는 코드 리뷰로 확인했어요."],
        ["어려운 에러는 같이 봤어요.", "해석이 어려운 타입 에러는 기존 작업자와 함께 원인을 추적하고, 결론을 컨벤션에 다시 반영했습니다."],
      ],
    },
    { t: "quote", c: "타입은 화면이 아니라 도메인이 소유해야 한다. ‘공통’은 주인이 없다는 뜻이지, 모두의 것이라는 뜻이 아니다." },
    { t: "act", n: 4, title: "정리 뒤의 시간은 화면이었어요", log: "홀딩 모달, 사이드바, select, import 순서. 커밋 359개 중 몇 개를 diff 로 열어 볼게요." },
    { t: "h2", c: "모델 정리는 넉 달 중 사흘이었어요" },
    {
      t: "p",
      c: "이 저장소 커밋 406개 중 359개가 제 것이고, 그중 몇 개를 diff 로 열어 보면 무슨 일을 했는지가 더 정확히 보여요.",
    },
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
      c: "회원권을 잠시 멈추는 기능이 두 가지 있었어요. 홀딩은 멈춘 만큼 만료일이 뒤로 밀리고, 정지는 밀리지 않아요. 화면은 모달 하나였지만, 1월 21 – 22일 이틀 동안 이 파일에만 커밋이 13개 쌓였습니다.",
    },
    {
      t: "code",
      title: "MemberPassHoldingModal.tsx · 기간이 겹치는지",
      src: "982144c · 2025-01-21 ‘회원권 홀딩 겹치는 유효성검사 추가’",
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
      cap: "두 기간이 겹치는 조건은 ‘내 시작 ≤ 상대 끝’ 이면서 ‘내 끝 ≥ 상대 시작’ 하나면 돼요. 초록 줄은 같은 날 오후(643678e)에 더한 것: 수정할 때는 지금 고치는 기록 자신과 겹친다고 막지 않도록 빼고 비교해요.",
    },
    {
      t: "steps",
      items: [
        ["하루짜리 홀딩이 안 됐어요 (7e4b1f9)", <>종료일이 시작일보다 ‘뒤’여야 한다는 검사(<code>isBeforeDateTime(startedAt, endedAt)</code>)는 시작과 끝이 같은 날이면 거짓이에요. 하루만 멈추려는 회원은 ‘종료날짜를 확인해주세요’를 봤어요.</>],
        ["홀딩이 끝나면 다시 수강 신청 (6129e68)", "홀딩 뒤 ‘사용중’으로 돌아가는 기간의 회원권으로는 예약할 수 있게, 만료 예정 회원권은 막게 바꿨어요."],
        ["토스트 문구만 다섯 번", "기간이 과거, 오늘, 미래 중 어디냐에 따라 ‘사용중 상태로 변경’ ‘홀딩이 등록’ ‘홀딩 상태로 등록’을 나눴어요. 사용자가 방금 무슨 일이 일어났는지 정확히 알게 하려는 분기예요."],
        ["목록 새로고침 (39842f2, 2/4)", "홀딩을 걸어도 회원권 목록 배지가 그대로인 문제. 저장 후 관련 쿼리를 다시 가져오게 했어요. EventPlus 에서 배운 그 문제였죠."],
      ],
    },
    { t: "h3", c: "사이드바가 새로고침하면 접혀 있었어요" },
    {
      t: "diff",
      title: "",
      labels: ["SidebarNavList.tsx · 전", "후 (28475ab · 12/26)"],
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
      cap: "defaultOpen 은 처음 마운트될 때 한 번만 읽혀요. 새로고침 직후엔 현재 경로를 아직 몰라 active 가 false 였고, 나중에 true 가 돼도 메뉴는 접힌 채였어요. 열림 상태를 직접 들고 active 가 바뀔 때마다 맞추게 했습니다.",
    },
    { t: "h3", c: "select 를 바꾸자 불필요한 렌더링이 줄었어요" },
    {
      t: "diff",
      title: "",
      labels: ["useFranchiseTrainerQuery.ts · 전", "후 (ffbd3a3 · 12/19, 훅 12개)"],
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
      cap: "react-query 의 select 는 렌더마다 새 함수면 다시 실행되고, 매번 새 객체를 돌려주면 데이터가 바뀐 것처럼 보여요. 함수를 고정하고 결과를 memoize 해서, 서버 응답이 같으면 같은 모델 객체가 나오게 했어요. 같이 보니 주소에 슬래시가 두 개(trainers//)였던 것도 이때 고쳤어요.",
    },
    { t: "h3", c: "import 순서를 규칙으로 (71aa024, 1/2)" },
    {
      t: "p",
      c: (
        <>
          오픈 직전 QA 를 앞두고 <code>.eslintrc.json</code> 에 <code>import/order</code> 를 넣었어요. react, next → 외부 라이브러리 → <code>@hug/**</code>,{" "}
          <code>@/lib</code> → <code>@/hooks</code> → <code>@/models</code> → <code>@/assets</code> 순서, 그룹 사이엔 빈 줄, 그룹 안은 알파벳 순. 자동 수정으로 파일 수십 개가
          한꺼번에 바뀌었어요(2,791줄). 그다음부터는 순서가 틀리면 저장하는 순간 린트가 에러로 알려 줘요. 모델 정리 때 사람이 지킨 규칙을, 이번엔 도구가 지키게 한 거예요.
        </>
      ),
    },
    {
      t: "steps",
      items: [
        ["회원과 회원권 (79개 커밋)", "회원 목록과 상세, 회원권 부여와 할인, 홀딩과 정지, 환불, 거래 내역 모달. 12/22 ‘회원관리 전체 수정’ 한 커밋이 3,047줄이었어요."],
        ["일정관리와 캘린더 (59개)", "react-big-calendar 위에 그룹과 커뮤니티 수업 등록 모달, 주간 일정 복사, 예약 회원 추가와 삭제, 무한 스크롤."],
        ["매출 대시보드와 회원 세그먼트", "월별 재등록 차트(ApexCharts), 활성 회원과 만료 임박 회원, 재등록 회원 목록과 필터."],
        ["QA 수정 (90개)", "1 – 2월. 위의 홀딩 이틀이 그 한가운데였어요."],
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    { t: "p", c: "이번엔 의존 방향을 사람이 지켰어요. 다시 한다면 규칙을 도구에 맡기겠어요. ESLint 의 import/no-cycle 로 모델 사이 순환을 빌드에서 막고, Weekday, ReservationState 처럼 여러 모델이 쓰는 enum 은 다른 모델을 import 하지 않는 맨 아래 파일로 내려서 의존이 한 방향으로만 흐르게 하겠습니다. 그리고 ‘공통’이라는 이름의 파일은 만들지 않을 거예요. 무언가가 거기 들어가려 할 때가, 그 주인을 정해야 할 때니까요." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["공통 모델 분리가 안정성을 만든다", "같은 데이터를 한 곳에서 정의하니, 고칠 때 영향 범위를 예측할 수 있게 됐어요."],
        ["타입 컨벤션은 협업 도구", "체계적인 타입 관리와 컨벤션이 협업과 인수인계에 직접 영향을 줬습니다. 바로 다음 프로젝트(Onemove)가 이 구조를 그대로 가져갔어요."],
        ["엄격함은 단기 비용, 예방은 장기 이익", "TypeScript 의 엄격함이 처음엔 느리게 느껴져도, 버그를 미리 막는 쪽이 결국 빨랐어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1 · 같이운동", "문제 · 원인 · 해결 · 배운 점"],
        ["git log (2024-10-25 – 2025-02-27)", "본인 커밋 359 / 전체 406 · 월별 수 · 커밋 메시지로 영역 분류 (메시지 기준이라 대략치)"],
        ["커밋 4f1f057 (2024-10-29)", "운영 설정 화면의 선택지 생성 → models/program.ts"],
        ["커밋 578a497 (2024-12-11)", "모델 1차 분리 · 21개 파일 +669 −706"],
        ["커밋 19bc0c0 (2024-12-11)", "models/common.ts 신설, 요약 스키마 4개 이동 · import 관계 (데모)"],
        ["커밋 97ebb99 · 251a963 · 22c3223 (12-12 ~ 13)", "common.ts 21 → 31 → 85줄, 이후 삭제 · 주인 도메인으로 이동 · models/index.ts 삭제"],
      ],
    },
  ],
};
