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
  const [src, setSrc] = useState<string | null>(null);
  const g = after ? AFTER : BEFORE;
  const dist = useMemo(() => (src && g[src] ? spread(g, src) : {}), [g, src]);
  const hit = Object.keys(dist).length - (src ? 1 : 0);
  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>모델 파일 하나를 고쳐 보세요</span>
        <div className={e.seg} role="group" aria-label="분리 전후">
          <button type="button" aria-pressed={!after} onClick={() => { setAfter(false); setSrc(null); }}>분리 전</button>
          <button type="button" aria-pressed={after} onClick={() => { setAfter(true); setSrc(null); }}>common.ts 분리 후</button>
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
      <p className={e.note}>
        실제 저장소의 import 관계 그대로예요 (분리 전 = 커밋 19bc0c0 직전, 분리 후 = 19bc0c0). 직 · 간접으로 import 하는 모델 파일을
        셌어요. Weekday · ReservationState 같은 enum 때문에 생긴 순환 import 는 이 커밋 뒤에도 남아 있어서, programSchedule 처럼 여전히 넓게 번지는 파일도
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
  title: ["회원 파일 한 줄 고쳤는데", "강사 화면이 빨개졌다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "zod", "Tailwind CSS", "react-query", "shadcn/ui", "ApexCharts", "react-big-calendar"],
  intro: [
    "운동센터 지점 관리자가 지점 운영 · 수업 · 회원을 관리하는 웹 애플리케이션이에요. 이미 Next.js + TypeScript 로 짜인 코드를 이어받았습니다.",
    "그런데 공통 타입 하나를 고치면 상관없어 보이는 곳까지 빨간 줄이 번졌어요. 왜 그랬는지, 아래에서 회원 모델(member.ts)을 눌러 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <SpreadDemo /> },
    {
      t: "p",
      c: (
        <>
          지점 요약 정보(<code>franchiseSummarySchema</code>)는 회원 모델 안에 정의돼 있었어요. 회원권 · 일정 · 예약 · 강사 모델은 지점 정보가 필요할 때마다{" "}
          <b>회원 모델에서</b> 그걸 가져다 썼습니다. 회원과 상관없는 강사 모델도 회원 파일에 묶여 있었던 거죠.
        </>
      ),
    },
    { t: "h2", c: "같은 데이터가 여러 곳에 흩어져 있었어요" },
    {
      t: "causes",
      items: [
        "API 요청 · 응답의 공통 형식이 모델로 분리돼 있지 않아, 같은 도메인 객체가 여러 파일에서 조금씩 다르게 정의됐어요.",
        "공통 타입을 고치면 그걸 쓰는 모든 코드로 번졌고, 어디까지 영향이 갈지 예측할 수 없었어요.",
        "복잡한 제네릭에서는 추론에 기댈 수 없어 수동으로 타입을 적어야 했고, 기존 컨벤션과 새 작업 스타일이 부딪혔어요.",
      ],
    },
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
    { t: "h2", c: "3차: 공통 파일은 이틀 만에 다시 문제가 됐어요" },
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
      cap: "누구의 것도 아닌 파일이 결국 결제 · 예약 모델을 import 하기 시작했어요. 모두가 common 을 import 하고, common 이 다시 그들을 import 하는 구조예요.",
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
    { t: "h2", c: "지금 다시 한다면" },
    { t: "p", c: "이번엔 의존 방향을 사람이 지켰어요. 다시 한다면 규칙을 도구에 맡기겠어요. ESLint 의 import/no-cycle 로 모델 사이 순환을 빌드에서 막고, Weekday · ReservationState 처럼 여러 모델이 쓰는 enum 은 다른 모델을 import 하지 않는 맨 아래 파일로 내려서 의존이 한 방향으로만 흐르게 하겠습니다. 그리고 ‘공통’이라는 이름의 파일은 만들지 않을 거예요. 무언가가 거기 들어가려 할 때가, 그 주인을 정해야 할 때니까요." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["공통 모델 분리가 안정성을 만든다", "같은 데이터를 한 곳에서 정의하니, 고칠 때 영향 범위를 예측할 수 있게 됐어요."],
        ["타입 컨벤션은 협업 도구", "체계적인 타입 관리와 컨벤션이 협업과 인수인계에 직접 영향을 줬습니다. 바로 다음 프로젝트(Onemove)가 이 구조를 그대로 가져갔어요."],
        ["엄격함은 단기 비용, 예방은 장기 이익", "TypeScript 의 엄격함이 처음엔 느리게 느껴져도, 버그를 미리 막는 쪽이 결국 빨랐어요."],
      ],
    },
    { t: "h2", c: "모델 정리는 넉 달 중 사흘이었어요" },
    {
      t: "p",
      c: "위 이야기는 커밋 네 개짜리예요. 나머지 시간엔 화면을 만들었습니다. 이 저장소 커밋 406개 중 359개가 제 것이고, 커밋 메시지로 나눠 보면 이렇게 흘러갔어요.",
    },
    {
      t: "facts",
      items: [
        ["2024-10 · 설정 화면부터", "19"],
        ["2024-11 · 일정 · 캘린더 · 회원 모달", "42"],
        ["2024-12 · 모델 정리 · 결제 · 대시보드", "45"],
        ["2025-01 · 오픈 준비, QA 수정", "157"],
        ["2025-02 · QA · 회원권 · 예약 마무리", "96"],
      ],
    },
    {
      t: "steps",
      items: [
        ["회원 · 회원권 (79개 커밋)", "회원 목록 · 등록 · 상세, 회원권 관리와 조정 모달(MemberPassAdjustmentModal). 가장 오래, 가장 많이 만진 영역이에요."],
        ["일정관리 · 캘린더 (59개)", <>react-big-calendar 위에 수업 일정, 주간 일정 복사 모달, 예약 회원 추가 · 삭제, 무한 스크롤을 붙였어요.</>],
        ["설정 (13개)", "지점 정보 · 수업 일정 · 운영 설정 화면. 처음 맡은 화면이고, 여기서 모델 분리가 시작됐어요(4f1f057)."],
        ["결제 · 매출 · 대시보드 · 쿠폰 · 공지 (30개)", "ApexCharts 대시보드, 거래 내역, 쿠폰 · 공지 · 알림 화면."],
        ["공통 컴포넌트 (10개)", "MultiSelect, Toast, TimePicker 를 shadcn/ui 위에 추가했어요."],
        ["QA 수정 (90개)", "1 – 2월, 오픈을 앞두고 받은 수정 요청을 처리한 커밋이에요. 전체의 4분의 1이에요."],
      ],
    },
    {
      t: "p",
      c: "숫자로 보면 모델 정리는 작은 일이었어요. 그래도 1월에 수정 요청이 몰려 커밋이 157개가 됐을 때, 그 수정들이 올라선 바닥은 12월의 그 사흘이었다고 생각해요.",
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
