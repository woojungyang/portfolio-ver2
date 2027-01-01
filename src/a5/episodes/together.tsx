// 같이운동 (경력기술서 v3.1). One topic: where a small summary schema such as the franchise {id, name} should live, and the
// import cycles between model files that each answer made. Everything is read from together-training-reservation-admin-client
// (read-only):
//   2505866 / efeae1d  the models right before the first split: the same {id, name} franchise type in five model files
//   578a497 (2024-12-11 23:36, 21 files, 17 of them models, +669 −706)  types turned into zod schemas; 5 pairs of model files import each other
//   19bc0c0 (23:49)  src/models/common.ts, 21 lines, the four summary schemas; 2 pairs left (both through Weekday in programSchedule.ts)
//   97ebb99 (12-12 16:55)  common.ts 30 lines, imports memberTransaction.ts; 1 pair
//   251a963 (12-13 18:52)  common.ts 85 lines, Weekday and five schedule schemas, imports memberReservation.ts which imports it back;
//                          models/index.ts added and member.ts imports '@/models'; 2 pairs
//   22c3223 (12-13 20:54, 22 files, +240 −275)  common.ts and index.ts deleted, every schema moved to the file that owns it; 1 pair,
//                          plus program.ts -> pass.ts -> programCategory.ts -> program.ts through ProgramCategoryState
//   ce543f4 (12-16 20:18)  program.ts imports ReservationState from memberPass.ts, ProgramCategoryState moved to programCategory.ts; 0
// Pair counts and cycle members: the import lines of src/models at every commit that touched it (83 commits, commented-out
// imports left out). 37 commits before 578a497 and 37 from ce543f4 to 2025-02-17 have none.
// The lint rule of 2025-01-02 (71aa024) is import/order for src/features, src/hooks and src/app only; neither repo has import/no-cycle.
// Onemove (same company, first commit 9c11e0e on 2025-01-14 is mine): franchiseSummarySchema in franchise.ts from the start;
// memberTransaction.ts and transaction.ts import each other from ebb15ce (2025-01-31) to 2f0d21e (2025-02-04).
import type { Episode } from "./EpisodeCase";
import { CycleTrail } from "./togetherCycles";

export const together: Episode = {
  slug: "together",
  company: "아멕스지 코리아",
  name: "같이운동",
  period: "2024.10.15 – 2025.02.28",
  title: ["순환을 줄인 공통 파일이", "이틀 뒤 순환을 만들었다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "zod", "Tailwind CSS", "react-query", "shadcn/ui", "ApexCharts", "react-big-calendar"],
  intro: [
    "2024년 12월 11일 밤 11시 36분, 파일 21개를 바꾼 커밋 하나로 서로를 import 하는 모델 파일이 0쌍에서 5쌍이 됐어요. 13분 뒤에 만든 common.ts 가 그중 세 쌍을 없앴지만, 이틀 뒤에는 common.ts 자신이 memberReservation.ts 와 서로를 import 하고 있었어요.",
    "같이운동 어드민은 피트니스 센터 관리자가 수업 예약과 회원권을 관리하는 웹이에요. 다른 개발자가 Next.js 와 TypeScript 로 시작한 코드를 이어받았고, 모델 파일은 처음 6개에서 21개가 됐어요. 첫 커밋 뒤로 모델 파일을 고친 커밋은 모두 제 것이에요.",
    "이 글은 지점 {id, name} 같은 작은 요약 스키마를 어느 파일에 둘지를 두고 세 번 옮긴 기록이에요. 순환은 12월 16일에 0이 됐고, 그 뒤로 다시 생기지 않았어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "지점 타입 다섯 개를 스키마 하나로 합쳤어요", log: "합친 스키마는 그때 고치던 파일에 두었어요." },
    { t: "p", c: "정리 전 모델 파일에는 지점을 가리키는 같은 모양의 타입이 다섯 번 적혀 있었어요. member.ts, memberPass.ts, pass.ts 의 세 개는 처음 받은 코드에 있었고, trainer.ts 와 reservation.ts 의 두 개는 제가 같은 방식으로 모델을 만들면서 더했어요." },
    {
      t: "code",
      title: "지점 타입, 1차 정리 직전",
      src: "2024-12-11",
      lines: [
        { t: "member.ts        MemberFranchise" },
        { t: "memberPass.ts    MemberPassItemFranchise" },
        { t: "pass.ts          PassFranchise" },
        { t: "trainer.ts       TrainerFranchise" },
        { t: "reservation.ts   franchise: { … }" },
      ],
      cap: "다섯 곳 모두 { id: number; name: string } 이에요. 파일 이름과 타입 이름만 적었어요.",
    },
    {
      t: "p",
      c: (
        <>
          이 타입은 getter 가 응답 값에 <code>as</code> 로 붙이는 이름일 뿐이라, 서버가 다른 모양을 보내도 실행 중에는 알 수 없었어요. 모델 기반 클래스는 객체를 만들 때{" "}
          <code>static schema</code> 로 응답을 parse 하는데, 이 모델들에는 스키마가 없었어요. 12월 11일 밤 1차 정리에서 이 타입들을 zod 스키마로 바꾸고, 타입은 스키마에서{" "}
          <code>z.infer</code> 로 뽑게 했어요. zod 를 쓰는 모델 파일이 3개에서 16개가 됐어요.
        </>
      ),
    },
    {
      t: "diff",
      title: "",
      labels: ["member.ts, 1차 정리 전", "12월 11일 23:36"],
      before: [
        { t: "export interface MemberFranchise {", m: "del" },
        { t: "  id: number;", m: "del" },
        { t: "  name: string;", m: "del" },
        { t: "}", m: "del" },
        { t: "" },
        { t: "get franchise() {", m: "del" },
        { t: "  return this.resource.franchise", m: "del" },
        { t: "    as MemberFranchise;", m: "del" },
        { t: "}", m: "del" },
      ],
      after: [
        { t: "export const franchiseSummarySchema =", m: "add" },
        { t: "  z.object({", m: "add" },
        { t: "    id: z.number(),", m: "add" },
        { t: "    name: z.string(),", m: "add" },
        { t: "  });", m: "add" },
        { t: "" },
        { t: "export const memberSchema = z.object({" },
        { t: "  …" },
        { t: "  franchise: franchiseSummarySchema,", m: "add" },
        { t: "  …" },
        { t: "});" },
        { t: "export type MemberSchema =" },
        { t: "  z.infer<typeof memberSchema>;" },
      ],
      cap: "타입이 스키마에서 나와요. 줄을 나누고 일부를 줄여 적었어요.",
    },
    {
      t: "p",
      c: (
        <>
          같은 모양 다섯 개가 <code>franchiseSummarySchema</code> 하나가 됐어요. 문제는 둔 곳이었어요. 지점 요약은 그때 고치던 member.ts 에, 카테고리 요약은 memberPass.ts 에, 강사
          요약은 programSchedule.ts 에 들어갔어요. 강사 모델 trainer.ts 가 지점 요약을 쓰려면 회원 파일 member.ts 를 import 해야 했어요.
        </>
      ),
    },
    { t: "p", c: "이 커밋으로 서로를 import 하는 모델 파일이 다섯 쌍 생겼어요. 첫 커밋부터 이 커밋 전까지, 모델 파일을 고친 커밋 37개에서는 한 쌍도 없었어요." },
    {
      t: "p",
      c: (
        <>
          interface 만 주고받는 import 는 빌드하면 지워지지만, zod 스키마와 enum 은 파일이 로드될 때 만들어지는 <b>값</b>이에요. 두 파일이 함수 안이 아니라 파일 최상단에서 서로의 값을 바로
          쓰면, 어느 쪽을 먼저 불러오든 한쪽은 상대가 아직 만들지 않은 값을 읽게 돼요. 아래는 커밋마다 모델 파일의 import 문을 읽어, 서로를 import 하는 쌍을 센 결과예요.
        </>
      ),
    },
    {
      t: "demo",
      wide: true,
      el: <CycleTrail />,
      cap: "커밋마다 src/models 파일의 import 문을 읽어 셌어요. 주석으로 막아 둔 import 는 세지 않았어요. ← 오른쪽은 왼쪽 파일이 상대 파일에서 가져다 쓰는 이름이에요. 순환에 걸린 파일은 세 파일 이상을 거쳐 돌아오는 import 까지 센 수예요.",
    },
    { t: "p", c: "다섯 쌍을 줄이려고 13분 뒤에 꺼낸 답이 공통 파일이었어요." },

    { t: "act", n: 2, title: "13분 뒤, 요약 스키마만 담은 common.ts 를 만들었어요", log: "12월 11일 23:49, 21줄짜리 파일이었어요." },
    { t: "p", c: "23시 49분, 지점, 카테고리, 회원권, 강사 요약 스키마를 새 파일 common.ts 로 옮겼어요. 네 개 모두 id 와 name 만 있었어요. 요약 스키마를 쓰던 파일은 이제 common.ts 하나만 import 하면 됐어요." },
    {
      t: "diff",
      title: "",
      labels: ["reservationHistory.ts, 23:36", "23:49"],
      before: [
        { t: "import { memberPassSummarySchema,", m: "del" },
        { t: "  ReservationState }", m: "del" },
        { t: "  from './memberReservation';", m: "del" },
        { t: "import { franchiseSummarySchema }", m: "del" },
        { t: "  from './member';", m: "del" },
        { t: "import { trainerSummarySchema }", m: "del" },
        { t: "  from './programSchedule';", m: "del" },
      ],
      after: [
        { t: "import { ReservationState }" },
        { t: "  from './memberReservation';" },
        { t: "import { franchiseSummarySchema,", m: "add" },
        { t: "  memberPassSummarySchema,", m: "add" },
        { t: "  trainerSummarySchema }", m: "add" },
        { t: "  from './common';", m: "add" },
      ],
      cap: "요약 스키마 세 개를 세 파일에서 가져오던 import 가 common.ts 하나로 줄었어요. 줄을 나눠 적었어요.",
    },
    { t: "p", c: "요약 스키마로만 이어져 있던 세 쌍이 이 커밋으로 없어졌어요. 남은 두 쌍은 programSchedule.ts 에 있던 요일 enum(Weekday)을 가져다 쓰는 memberPass.ts 와 program.ts 였어요. 위 그림의 23:49 예요." },
    {
      t: "p",
      c: "다음 날 오후 API 를 고치면서 결제 수단 스키마도 common.ts 에 들어와 30줄이 됐어요. 이 스키마는 결제 수단 enum 이 필요해서, common.ts 가 처음으로 다른 모델 파일(memberTransaction.ts)을 import 했어요. 그 파일은 common.ts 를 import 하지 않아서 순환은 생기지 않았어요. 하지만 common.ts 가 도메인 파일의 값을 가져오기 시작한 건 이때부터예요.",
    },

    { t: "act", n: 3, title: "85줄이 된 common.ts 가 순환의 한쪽이 됐어요", log: "12월 13일 18:52, 요일 enum 과 일정 스키마가 들어왔어요." },
    {
      t: "facts",
      items: [
        ["12월 11일 23:49, 요약 스키마 4개", "21줄"],
        ["12월 12일 16:55, 결제 수단 스키마", "30줄"],
        ["12월 13일 18:52, 요일 enum 과 일정 스키마 5개", "85줄"],
      ],
    },
    { t: "p", c: "18시 52분 커밋에서 요일 enum 과 일정 스키마 다섯 개가 common.ts 로 들어왔어요. program.ts 가 요일을 common.ts 에서 가져오게 되면서 programSchedule.ts 와의 마지막 쌍은 없어졌어요. 그런데 같이 들어온 일정 스키마 하나가 예약 상태 enum 을 써야 했어요." },
    {
      t: "code",
      title: "common.ts 와 memberReservation.ts",
      src: "2024-12-13",
      lines: [
        { t: "// common.ts (85줄)" },
        { t: "import { ReservationState }", m: "bad" },
        { t: "  from './memberReservation';", m: "bad" },
        { t: "…" },
        { t: "export const" },
        { t: "  programScheduleReservationSummarySchema =" },
        { t: "  z.object({" },
        { t: "    …" },
        { t: "    state: z.nativeEnum(ReservationState),", m: "hit" },
        { t: "  });" },
        { t: "" },
        { t: "// memberReservation.ts" },
        { t: "import { franchiseSummarySchema, … }", m: "bad" },
        { t: "  from './common';", m: "bad" },
        { t: "…" },
        { t: "export const memberReservationSchema =" },
        { t: "  z.object({" },
        { t: "    program: z.object({" },
        { t: "      …" },
        { t: "      franchise: franchiseSummarySchema,", m: "hit" },
        { t: "      …" },
      ],
      cap: "두 파일이 서로를 import 하고, 가져온 값을 파일 최상단의 z.object 안에서 바로 써요. 줄을 나누고 일부를 줄여 적었어요.",
    },
    {
      t: "p",
      c: "common.ts 는 memberReservation.ts 에서 예약 상태 enum 을, memberReservation.ts 는 common.ts 에서 요약 스키마 네 개를 가져왔어요. memberReservation.ts 를 먼저 불러오면 common.ts 가 아직 정의되지 않은 ReservationState 를 읽고, common.ts 를 먼저 불러오면 memberReservation.ts 가 아직 정의되지 않은 요약 스키마를 읽어요.",
    },
    {
      t: "p",
      c: (
        <>
          같은 커밋에서 모든 모델을 다시 내보내는 <code>models/index.ts</code> 도 만들었어요. member.ts 가 지점 요약을 <code>'@/models'</code> 에서 가져오자, index.ts 와 member.ts
          도 서로를 import 하는 쌍이 됐어요.
        </>
      ),
    },
    {
      t: "p",
      c: "common.ts 에는 무엇을 넣고 무엇을 넣지 않을지 기준이 없었어요. 두 파일 이상이 쓰는 것이면 무엇이든 들어갈 수 있었고, 들어온 스키마가 도메인 enum 을 쓰는 순간 common.ts 도 그 도메인 파일을 import 해야 했어요. 요약 스키마를 모아 순환을 줄인 파일이, 스키마를 더 받으면서 순환의 한쪽이 된 거예요.",
    },

    { t: "act", n: 4, title: "스키마마다 주인 파일을 정하자 순환이 0이 됐어요", log: "두 시간 뒤 common.ts 를 지웠고, 사흘 뒤 남은 순환을 고쳤어요." },
    {
      t: "p",
      c: "그래서 두 시간 뒤에는 공통 파일을 두지 않기로 했어요. 20시 54분, common.ts 와 models/index.ts 를 지우고, 스키마마다 그 데이터를 정의하는 파일을 주인으로 정해 옮겼어요. 지점 요약은 franchise.ts, 카테고리 요약은 programCategory.ts, 강사 요약은 trainer.ts, 회원권 요약은 memberPass.ts 로 갔어요. 결제 수단 스키마는 memberTransaction.ts, 요일 enum 은 pass.ts, 일정 스키마 다섯 개는 program.ts 로 옮겼어요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["reservationHistory.ts, 18:52", "20:54"],
      before: [
        { t: "import { franchiseSummarySchema,", m: "del" },
        { t: "  memberPassSummarySchema,", m: "del" },
        { t: "  trainerSummarySchema }", m: "del" },
        { t: "  from './common';", m: "del" },
      ],
      after: [
        { t: "import { franchiseSummarySchema }", m: "add" },
        { t: "  from './franchise';", m: "add" },
        { t: "import { trainerSummarySchema }", m: "add" },
        { t: "  from './trainer';", m: "add" },
        { t: "import { memberPassSummarySchema }", m: "add" },
        { t: "  from './memberPass';", m: "add" },
      ],
      cap: "다시 세 줄이 됐지만, 이번에는 지점 요약을 지점 파일에서, 강사 요약을 강사 파일에서 가져와요. 줄을 나눠 적었어요.",
    },
    {
      t: "p",
      c: "franchise.ts 는 다른 모델 파일을 하나도 import 하지 않아요. 지점 요약이 필요한 파일이 franchise.ts 를 import 할 뿐, 반대 방향의 import 는 없어요. 요일 enum 을 pass.ts 로 옮기면서 pass.ts 에 따로 있던 PassWeekday 도 지웠어요. PassWeekday 는 월요일을, Weekday 는 일요일을 0 으로 셌어요.",
    },
    {
      t: "p",
      c: "이 커밋 뒤에도 순환은 두 군데 남았어요. 하나는 program.ts 의 import 한 줄이에요. common.ts 에서 옮겨 온 일정 스키마가 예약 상태 enum 을 쓰는데, 그 줄이 옛 위치인 memberReservation.ts 를 그대로 가리켰어요. 예약 상태 enum 은 같은 커밋에서 memberPass.ts 로 옮긴 뒤였어요.",
    },
    {
      t: "p",
      c: "다른 하나는 카테고리 상태 enum 이에요. 이 enum 이 아직 program.ts 에 있어서 programCategory.ts 가 program.ts 를 import 했어요. program.ts 는 요일 enum 때문에 pass.ts 를, pass.ts 는 카테고리 요약 때문에 programCategory.ts 를 import 했어요. 세 파일이 차례로 서로를 import 하는 순환이었어요. 12월 16일에 import 줄을 고치고, 카테고리 상태 enum 을 주인인 programCategory.ts 로 옮겼어요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["program.ts, 12월 13일", "12월 16일"],
      before: [
        { t: "import { ReservationState }", m: "del" },
        { t: "  from './memberReservation';", m: "del" },
        { t: "import { Weekday } from './pass';" },
        { t: "" },
        { t: "export enum ProgramCategoryState {", m: "del" },
        { t: "  Enabled = 0,", m: "del" },
        { t: "  Disabled = 1,", m: "del" },
        { t: "}", m: "del" },
      ],
      after: [
        { t: "import { Weekday } from './pass';" },
        { t: "import { ReservationState }", m: "add" },
        { t: "  from './memberPass';", m: "add" },
        { t: "" },
        { t: "// programCategory.ts" },
        { t: "export const ProgramCategoryState =", m: "add" },
        { t: "  Enum.enumerate({", m: "add" },
        { t: "    Enabled: 0,", m: "add" },
        { t: "    Disabled: 1,", m: "add" },
        { t: "  });", m: "add" },
      ],
      cap: "카테고리 상태 enum 은 programCategory.ts 로 옮기면서 Enum.enumerate 로 바꿨어요. 줄을 나눠 적었어요.",
    },
    { t: "p", c: "이 커밋부터 순환에 걸린 모델 파일은 0개였어요. 2월 17일 마지막 모델 커밋까지, 모델 파일을 고친 커밋 37개에서 다시 생기지 않았어요." },

    { t: "h2", c: "남은 것과 약점" },
    {
      t: "p",
      c: "남은 건 기준 하나예요. 요약 스키마는 그 데이터를 정의하는 도메인 파일이 갖고, 쓰는 쪽이 그 파일을 import 해요. 같은 회사의 다음 어드민인 Onemove 는 1월 14일 제 첫 커밋부터 지점 요약을 franchise.ts 에 두고 시작했고, 그때 서로를 import 하는 모델 파일은 없었어요.",
    },
    { t: "p", c: "약점도 남았어요. 먼저, 다섯 쌍은 이어받은 코드에서 온 게 아니에요. 제가 파일 21개를 한 커밋에서 바꾸면서 생겼어요." },
    {
      t: "p",
      c: (
        <>
          기준을 지킨 건 사람이었어요. 두 저장소 모두 순환을 검사하는 린트 규칙(<code>import/no-cycle</code>)이 없었고, 1월 2일에 넣은 린트 규칙은 import 순서만 정하면서 src/models
          는 대상에 넣지 않았어요. Onemove 에서는 1월 31일에 결제 모델 두 파일이 서로를 import 하기 시작했고, 2월 4일에 고쳤어요.
        </>
      ),
    },
    {
      t: "p",
      c: "타입을 하나로 합친 만큼, 고칠 때 영향을 받는 파일도 많아요. 지금도 franchise.ts 를 고치면 모델 21개 가운데 11개가 직접 또는 다른 모델을 거쳐 영향을 받아요. 달라진 건 그 11개가 franchise.ts 를 쓴다는 사실이 import 줄에 적혀 있다는 점이에요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, 같이운동", "기술적 난관, 원인 분석, 해결 과정, 배운 점"],
        ["커밋 578a497 (2024-12-11 23:36)", "모델 1차 분리. 파일 21개(모델 17개) +669 −706, 지점 타입 다섯 곳을 franchiseSummarySchema 하나로"],
        ["커밋 19bc0c0 (2024-12-11 23:49)", "models/common.ts 신설(21줄), 요약 스키마 4개 이동"],
        ["커밋 97ebb99 (2024-12-12 16:55)", "common.ts 30줄, memberTransaction.ts import 추가"],
        ["커밋 251a963 (2024-12-13 18:52)", "common.ts 85줄, memberReservation.ts import, models/index.ts 신설"],
        ["커밋 22c3223 (2024-12-13 20:54)", "common.ts, models/index.ts 삭제, 스키마를 주인 파일로 이동, 파일 22개 +240 −275"],
        ["커밋 ce543f4 (2024-12-16 20:18)", "program.ts 의 ReservationState import 수정, ProgramCategoryState 를 programCategory.ts 로"],
        ["src/models import 집계 (모델을 고친 커밋 83개)", "커밋마다 import 문(주석 제외)으로 서로 import 하는 쌍과 순환에 걸린 파일을 셈 (데모). 578a497 전 37개, ce543f4 부터 37개는 0"],
        ["lib/@hug/model, Model.ts", "객체를 만들 때 static schema 로 응답을 parse"],
        ["커밋 71aa024 (2025-01-02)", ".eslintrc.json import/order, 대상은 src/features, src/hooks, src/app"],
        ["Onemove 저장소, 커밋 9c11e0e (2025-01-14)", "첫 커밋, franchiseSummarySchema 는 franchise.ts 에"],
        ["Onemove 저장소, 커밋 ebb15ce (2025-01-31), 2f0d21e (2025-02-04)", "memberTransaction.ts 와 transaction.ts 의 상호 import 와 해소"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 ‘팀 내 타입 지정 컨벤션 합의, 코드 리뷰로 준수 확인’: 저장소에 컨벤션 문서나 리뷰 기록이 없음",
    "경력기술서의 ‘해석이 어려운 타입 에러를 기존 작업자와 함께 추적’: 저장소로 확인 안 됨",
    "경력기술서의 ‘타입 하나 고치면 프로젝트 전체가 빨개짐’: 이어받을 때의 에러 수를 저장소로 셀 수 없음",
    "회원권 홀딩 유효성 검사(2025-01-21 – 22), 사이드바 새로고침(12-26), useQuery select memoize(12-19), 월별 커밋 수: 이 글의 주제와 다른 일이라 뺌",
  ],
};
