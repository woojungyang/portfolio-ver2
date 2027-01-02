// 같이운동 (경력기술서 v3.1). One topic: the franchise {id, name} type written five times, turned into one zod schema, and
// where such a schema should live once it is a value that model files import. Read from together-training-reservation-admin-client
// (read-only):
//   efeae1d (2024-12-11 16:51)  @hug/model swapped for the version that parses each response with the class's static schema
//                               (lib/@hug/model/src/Model.ts; the library's package.json names another developer as author)
//   efeae1d / 2505866  the models right before the first split: the same {id, name} franchise type in five model files
//   578a497 (2024-12-11 23:36, 21 files, 17 of them models, +669 −706)  types turned into zod schemas; trainer.ts imports
//                               franchiseSummarySchema from './member'; 5 pairs of model files import each other
//   19bc0c0 (23:49)  src/models/common.ts, 21 lines, the four summary schemas; 2 pairs left
//   97ebb99 (12-12 16:55)  common.ts 30 lines, imports memberTransaction.ts; 1 pair
//   251a963 (12-13 18:52, "일정 상세, 예약 회원 추가 작업")  common.ts 85 lines, Weekday and five schedule schemas, imports
//                               memberReservation.ts which imports it back; models/index.ts added and member.ts imports '@/models'; 2 pairs
//   5a889a1 (19:07)  memberReservation.ts only: the './common' import moved below './program' and 'zod'
//   22c3223 (20:54, 22 files, +240 −275)  common.ts and index.ts deleted, every schema moved to the file that owns it; the unused
//                               PassWeekday (Monday = 0) deleted; 1 pair, plus program.ts -> pass.ts -> programCategory.ts -> program.ts
//   ce543f4 (12-16 20:18)  program.ts imports ReservationState from memberPass.ts, ProgramCategoryState moved to programCategory.ts; 0
// Pair counts: the import lines of src/models at every commit that touched it (83 commits, commented-out imports left out),
// re-counted for this rewrite with scratchpad/w3-pairs.cjs. 37 commits before 578a497 and 37 from ce543f4 to 2025-02-17 have none.
// Onemove (same company): first code commit 9c11e0e (2025-01-14, mine) has franchiseSummarySchema in franchise.ts and no common.ts.
// Act 1 demo (togetherParse.tsx): at 2505866 the trainer list hook returned the response as any and trainers/page.tsx:142 read
//   franchiseTrainer.franchise.name from the response object (no model, no ?.); ffbd3a3 (2024-12-19, mine) made the hook's select
//   Trainer.fromArray(…), and the same line sits at :140. Error texts from the repo's zod 3.24.1 (scratchpad/together/zod-issues.cjs).
// Quoted code is wrapped for a 390px column and cut where it shows "…".
import type { Episode } from "./EpisodeCase";
import { CycleTrail } from "./togetherCycles";
import { ParseTrace } from "./togetherParse";

export const together: Episode = {
  slug: "together",
  company: "아멕스지 코리아",
  name: "같이운동",
  period: "2024.10.15 – 2025.02.28",
  title: ["타입 다섯 벌을 스키마 하나로,", "스키마는 주인 파일에 두었다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "zod", "Tailwind CSS", "react-query", "shadcn/ui", "ApexCharts", "react-big-calendar"],
  intro: [
    "같이운동 어드민에서 지점 관리자가 보는 회원 목록, 강사 목록, 수강권 목록에는 모두 지점 이름이 나와요. 그 지점 {id, name} 의 타입이 모델 파일 다섯 곳에 이름만 바꿔 따로 적혀 있었어요. 타입은 응답 값에 as 로 붙이는 이름일 뿐이라, 서버가 다른 모양을 보내도 앱은 알 수 없었어요.",
    "타입을 zod 스키마로 바꾸자 스키마는 파일이 로드될 때 만들어지는 값이 됐고, 모델 파일끼리 서로를 import 하는 순환이 생겼어요. 공통 파일로 모으는 대신, 스키마마다 그 데이터를 정의하는 파일을 주인으로 정하는 규칙으로 풀었어요. 순환은 0이 된 뒤 다시 생기지 않았고, 같은 회사의 다음 프로젝트 Onemove 는 첫 커밋부터 이 규칙으로 시작했어요.",
    "같이운동 어드민은 피트니스 센터의 지점 관리자가 수업 일정과 회원, 수강권을 관리하는 웹이에요. 다른 개발자가 Next.js 와 TypeScript 로 시작한 코드를 이어받았는데, 같은 데이터의 타입이 여러 파일에 따로 있어서 타입 하나를 고치면 다른 화면까지 에러가 번졌어요. 첫 커밋 뒤로 모델 파일을 고친 커밋은 모두 제 것이에요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "as 로 붙이던 타입을 응답을 검사하는 스키마로", log: "모델 기반 클래스가 스키마로 응답을 parse 하는 구조라서 zod 를 골랐어요." },
    {
      t: "p",
      c: "정리 전에는 지점을 가리키는 타입이 회원, 회원권, 수강권, 강사, 예약 모델 파일에 하나씩 있었어요. 모양은 다섯 곳 모두 id 와 name 두 칸이었고, 타입 이름은 MemberFranchise, PassFranchise, TrainerFranchise 처럼 파일마다 달랐어요.",
    },
    {
      t: "p",
      c: (
        <>
          getter 는 응답에서 값을 꺼내 <code>as</code> 로 이 타입을 붙여 돌려줘요. <code>as</code> 는 컴파일러에게 그렇다고 알릴 뿐 실행 중에는 아무것도 확인하지 않아요. 강사 목록 화면은 강사 모델을
          만들지도 않았어요. 목록 훅이 돌려준 응답 객체를 그대로 강사 목록으로 쓰고, 강사 카드 맨 윗줄에서 <code>franchiseTrainer.franchise.name</code> 으로 지점 이름을 읽었어요. 그래서 서버가 지점
          칸을 다른 모양으로 보내면 문제는 이 줄에 가서야 드러나요. 지점이 null 로 오면 이 줄에서 TypeError 가 나고, name 칸 이름이 바뀌면 지점 칸이 비어요. 개발자는 그 화면에서부터 거꾸로 원인을
          찾아야 해요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          다섯 벌을 interface 하나로 합치면 중복은 없어지지만 <code>as</code> 는 그대로 남아요. 응답을 검사하는 방법은 모델 기반 클래스에 이미 있었어요. 함께 일한 개발자가 만든 모델 라이브러리의 새 버전은 모델
          객체를 만들 때 클래스의 <code>static schema</code> 로 응답을 parse 해요. 스키마가 없는 모델은 빈 스키마로 parse 하니 어떤 모양이든 통과했어요. 그래서 이 버전으로 바꾸면서 타입을 zod
          스키마로 옮기고, 타입은 스키마에서 <code>z.infer</code> 로 뽑게 했어요. 선언 한 벌이 타입이 되고, 같은 선언으로 응답을 검사해요.
        </>
      ),
    },
    {
      t: "diff",
      title: "",
      labels: ["trainer.ts, 정리 전", "정리 뒤"],
      before: [
        { t: "export interface TrainerFranchise {", m: "del" },
        { t: "  id: number;", m: "del" },
        { t: "  name: string;", m: "del" },
        { t: "}", m: "del" },
        { t: "" },
        { t: "export class Trainer extends Model {" },
        { t: "  get franchise() {", m: "del" },
        { t: "    return this.resource.franchise", m: "del" },
        { t: "      as TrainerFranchise;", m: "del" },
        { t: "  }", m: "del" },
        { t: "  …" },
        { t: "}" },
      ],
      after: [
        { t: "import { franchiseSummarySchema }", m: "add" },
        { t: "  from './member';", m: "hit" },
        { t: "" },
        { t: "export const trainerSchema = z.object({", m: "add" },
        { t: "  id: z.number(),", m: "add" },
        { t: "  franchise: franchiseSummarySchema,", m: "add" },
        { t: "  name: z.string(),", m: "add" },
        { t: "  phoneNumber: z.string(),", m: "add" },
        { t: "});", m: "add" },
        { t: "export type TrainerSchema =", m: "add" },
        { t: "  z.infer<typeof trainerSchema>;", m: "add" },
        { t: "" },
        { t: "export class Trainer extends Model<TrainerSchema> {" },
        { t: "  static schema = trainerSchema;", m: "add" },
        { t: "}" },
      ],
      cap: "getter 와 as 가 없어지고, 같은 스키마가 타입을 만들고 강사 응답을 검사해요.",
    },
    {
      t: "p",
      c: (
        <>
          지점 타입 다섯 벌이 <code>franchiseSummarySchema</code> 하나가 됐고, zod 스키마를 쓰는 모델 파일은 3개에서 16개가 됐어요. 스키마는 모델을 만들 때만 응답을 검사해요. 그래서 강사 목록
          훅도 응답을 받으면 <code>Trainer.fromArray</code> 로 강사 모델부터 만들게 바꿨어요. 이제 지점 칸이 다른 모양으로 오면, 화면이 지점 이름을 읽기 전에 강사 모델을 만드는 순간 zod 가
          오류를 내요.
        </>
      ),
    },
    {
      t: "demo",
      wide: true,
      el: <ParseTrace />,
      cap: "응답을 고르면 같은 강사 한 건이 세 곳을 차례로 지나고, 걸린 곳이 빨갛게 바뀌어요. 코드는 저장소의 해당 줄이고, 오류 문구는 저장소의 zod 3.24.1 로 같은 스키마를 parse 해서 얻었어요. 강사, 지점, 전화번호와 title 이라는 칸 이름은 데모용이에요.",
    },
    {
      t: "p",
      c: (
        <>
          지점 이름을 읽는 줄은 정리 전과 정리 뒤에 똑같아요. 바뀐 것은 잘못된 응답이 걸리는 곳이에요. 정리 뒤에 나는 ZodError 에는 틀린 칸의 path 가 <code>franchise</code> 나{" "}
          <code>franchise.name</code> 으로 붙어 있어서, 화면에서 거꾸로 따라가지 않아도 어느 칸이 틀렸는지 알 수 있어요. 남은 일은 합친 스키마를 어느 파일에 두느냐였어요.
        </>
      ),
    },

    { t: "act", n: 2, title: "스키마는 값이라, 둔 곳이 순환을 만들었어요", log: "타입만 주고받을 때는 없던 순환이 모델 파일 다섯 쌍에 생겼어요." },
    {
      t: "p",
      c: "합친 스키마는 그때 고치던 파일에 두었어요. 지점 요약은 회원 파일(member.ts)에, 카테고리 요약은 회원권 파일에, 강사 요약은 일정 파일에 들어갔어요. 그래서 강사 모델을 고치는 개발자는 지점 요약을 가져오려고 회원 파일을 import 해야 했어요. 위 diff 에서 표시한 import 가 그 줄이에요.",
    },
    {
      t: "p",
      c: (
        <>
          이렇게 서로를 import 하는 모델 파일이 다섯 쌍 생겼어요. 그전에 모델 파일을 고친 커밋 37개에서는 한 쌍도 없었어요. 타입만 가져오는 import 는 빌드하면 지워져서, 두 파일이 서로 import 해도 실행될
          것이 없어요. zod 스키마와 enum 은 다르게 파일이 로드될 때 만들어지는 <b>값</b>이에요. 두 파일이 파일 최상단의 <code>z.object</code> 안에서 서로의 값을 바로 쓰면, 어느 쪽을 먼저 불러오든
          한쪽은 상대가 아직 만들지 않은 값을 읽어요. 타입을 값으로 바꾼 순간부터 import 의 방향을 따져야 했던 거예요.
        </>
      ),
    },
    {
      t: "demo",
      wide: true,
      el: <CycleTrail />,
      cap: "막대 높이는 서로를 import 하는 파일 쌍의 수이고, 단계를 누르면 두 파일이 서로에게서 가져다 쓰던 이름이 나와요.",
    },
    {
      t: "p",
      c: "쌍 하나는 스키마 하나를 옮기면 풀려요. 하지만 스키마를 쓰는 파일은 화면이 늘 때마다 늘어나니, 어디에 둘지를 정하는 기준이 필요했어요. 처음 고른 기준은 공통 파일이었어요.",
    },

    { t: "act", n: 3, title: "기준 없는 공통 파일은 순환의 한쪽이 됐어요", log: "여러 파일이 쓰는 스키마를 모으다 보니 공통 파일이 도메인 파일을 import 했어요." },
    {
      t: "p",
      c: "지점, 카테고리, 회원권, 강사 요약 스키마를 새 파일 common.ts 로 옮겼어요. 네 개 모두 id 와 name 만 있는 21줄짜리 파일이었어요. 아무것도 import 하지 않는 파일은 순환에 들어갈 수 없으니, 요약 스키마로만 이어져 있던 세 쌍이 바로 없어졌어요.",
    },
    {
      t: "p",
      c: "그 조건은 오래가지 않았어요. common.ts 에 무엇을 넣을지 정한 기준이 없어서, 두 파일 이상이 쓰는 스키마면 무엇이든 들어왔어요. 결제 수단 스키마가 들어오면서 common.ts 는 결제 수단 enum 때문에 처음으로 도메인 파일을 import 했어요. 지점 관리자가 수업 일정 상세에서 예약 회원을 보는 화면을 만들 때는 요일 enum 과 일정 스키마 다섯 개가 들어와 85줄이 됐고, 그중 하나가 예약 상태 enum 을 써야 했어요.",
    },
    {
      t: "code",
      title: "common.ts 와 memberReservation.ts",
      src: "src/models",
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
      cap: "두 파일이 서로에게서 가져온 값을 파일 최상단의 z.object 안에서 바로 써요.",
    },
    {
      t: "p",
      c: (
        <>
          common.ts 는 예약 파일에서 예약 상태 enum 을, 예약 파일은 common.ts 에서 요약 스키마 네 개를 가져와요. 같은 작업에서 모든 모델을 다시 내보내는 <code>models/index.ts</code> 도
          만들었는데, 회원 파일이 지점 요약을 <code>'@/models'</code> 에서 가져오면서 이 둘도 한 쌍이 됐어요.
        </>
      ),
    },
    {
      t: "p",
      c: "공통 파일이 순환을 막는 건 아무것도 import 하지 않을 때뿐이에요. 들어온 스키마가 도메인 enum 을 쓰는 순간 common.ts 도 그 도메인 파일을 import 해야 하고, 그 도메인 파일은 요약 스키마 때문에 이미 common.ts 를 import 하고 있어요. 기준이 ‘여러 파일이 쓴다’ 였으니 많이 쓰이는 스키마일수록 common.ts 로 모였고, common.ts 가 import 하는 도메인 파일도 그만큼 늘었어요.",
    },

    { t: "act", n: 4, title: "스키마는 그 데이터를 정의하는 파일이 가져요", log: "공통 파일을 지우고, 남은 순환 두 곳까지 같은 기준으로 풀자 0이 됐어요." },
    {
      t: "p",
      c: "순환을 그대로 두고 불러오는 순서만 맞추는 방법도 있었어요. 예약 파일에서 common.ts 를 import 하는 줄을 아래로 내려 봤지만, 두 파일 중 어느 쪽이 먼저 로드되는지는 둘을 처음 가져다 쓰는 파일이 정해요. 파일 안의 import 순서로는 고정되지 않아요.",
    },
    {
      t: "p",
      c: "그래서 공통 파일을 두지 않기로 했어요. common.ts 와 models/index.ts 를 지우고, 스키마마다 그 데이터를 정의하는 파일을 주인으로 정해 옮겼어요. 지점 요약은 지점 파일(franchise.ts)로, 강사 요약은 강사 파일로, 회원권 요약은 회원권 파일로 갔어요. 결제 수단 스키마는 결제 파일로, 일정 스키마는 프로그램 파일로 갔어요.",
    },
    {
      t: "p",
      c: "주인 파일은 자기 데이터를 정의할 뿐, 요약을 얻으려고 다른 모델을 import 할 일이 없어요. 지점 파일은 지금도 다른 모델 파일을 하나도 import 하지 않아요. 지점 요약이 필요한 파일이 지점 파일을 import 할 뿐 반대 방향은 없어요. 새 스키마를 어디에 둘지도 ‘여러 파일이 쓰나’ 가 아니라 ‘무엇의 데이터인가’ 하나로 정해져요. 같은 데이터의 타입을 여러 파일이 따로 갖던 것이 이어받은 코드의 문제였으니, 스키마도 데이터마다 한 파일만 갖게 한 거예요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["reservationHistory.ts, common.ts 시절", "주인 파일로 옮긴 뒤"],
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
      cap: "import 는 세 줄로 늘었지만, 지점 요약은 지점 파일에서, 강사 요약은 강사 파일에서 와요.",
    },
    {
      t: "p",
      c: "예약 이력 모델을 여는 개발자는 import 줄만 보고도 이 모델이 지점, 강사, 회원권 데이터를 쓴다는 걸 알아요. common.ts 에서 한꺼번에 가져올 때는 보이지 않던 정보예요. 요일은 월요일을 0 으로 세는 enum 과 일요일을 0 으로 세는 enum 이 따로 있었는데, 주인을 한 파일로 정하면서 쓰이지 않던 월요일 쪽을 지웠어요.",
    },
    {
      t: "p",
      c: "옮기고 나서 남은 순환 두 곳도 같은 질문으로 풀었어요. 프로그램 파일의 import 한 줄이 예약 상태 enum 의 옛 위치를 가리키고 있었고, 카테고리 상태 enum 이 아직 프로그램 파일에 있어서 세 파일이 돌아가며 서로를 import 했어요. import 를 주인 파일로 고치고 카테고리 상태 enum 을 카테고리 파일로 옮기자, 순환에 걸린 모델 파일이 0개가 됐어요.",
    },
    {
      t: "p",
      c: "그 뒤 모델 파일을 고친 커밋 37개에서 순환은 다시 생기지 않았어요. 같은 회사의 다음 어드민인 Onemove 는 제 첫 커밋부터 지점 요약을 지점 파일에 두고 시작했고, 모델 폴더에 공통 파일을 두지 않았어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, 같이운동", "이어받은 코드, 타입 수정이 다른 화면으로 번지던 상황, 도메인 단위로 타입을 가져야 한다는 배운 점"],
        ["커밋 efeae1d (2024-12-11)", "모델 기반 클래스를 static schema 로 응답을 parse 하는 라이브러리 버전으로 교체, 지점, 사용자, 쿠폰 모델을 zod 로"],
        ["lib/@hug/model/src/Model.ts", "생성자에서 schema.parse, 기본 스키마는 z.object({}), 라이브러리 작성자는 다른 개발자"],
        ["커밋 578a497 (2024-12-11)", "모델 1차 분리. 파일 21개(모델 17개) +669 −706, 지점 타입 다섯 곳을 franchiseSummarySchema 하나로, zod 모델 3개에서 16개로"],
        ["커밋 19bc0c0 (2024-12-11)", "models/common.ts 신설(21줄), 요약 스키마 4개 이동"],
        ["커밋 97ebb99 (2024-12-12)", "common.ts 30줄, memberTransaction.ts import 추가"],
        ["커밋 251a963 (2024-12-13)", "일정 상세와 예약 회원 작업, common.ts 85줄, memberReservation.ts import, models/index.ts 신설"],
        ["커밋 5a889a1 (2024-12-13)", "memberReservation.ts 의 import 순서만 변경"],
        ["커밋 22c3223 (2024-12-13)", "common.ts, models/index.ts 삭제, 스키마를 주인 파일로 이동, 쓰이지 않던 PassWeekday 삭제, 파일 22개 +240 −275"],
        ["커밋 ce543f4 (2024-12-16)", "program.ts 의 ReservationState import 수정, ProgramCategoryState 를 programCategory.ts 로"],
        ["src/models import 집계 (모델을 고친 커밋 83개)", "커밋마다 import 문(주석 제외)으로 서로 import 하는 쌍과 순환에 걸린 파일을 셈 (데모). 578a497 전 37개, ce543f4 부터 37개는 0"],
        ["src/features/member/MemberTable.tsx, trainers/page.tsx, MemberPassCard.tsx", "회원, 강사, 수강권 화면의 지점 이름 표시"],
        ["trainers/page.tsx, 커밋 2505866 (2024-12-11) 과 ffbd3a3", "강사 카드가 지점 이름을 읽는 줄(142행, 140행)은 ?. 없이 두 커밋에서 같음. 2505866 에서는 목록 훅이 응답을 any 로 돌려주고 화면이 응답 객체를 그대로 씀 (데모)"],
        ["커밋 ffbd3a3 (2024-12-19), useInfiniteFranchiseTrainersQuery.ts", "목록 훅의 select 에서 Trainer.fromArray 로 응답을 강사 모델로 만듦 (데모)"],
        ["저장소 node_modules: zod 3.24.1, @tanstack/query-core 5.59.13", "데모의 오류 문구는 같은 스키마로 세 응답을 parse 해서 얻음. select 안에서 난 오류는 query 오류가 되고 강사 목록은 빈 배열이 됨"],
        ["Onemove 저장소, 커밋 9c11e0e (2025-01-14)", "첫 코드 커밋, franchiseSummarySchema 는 franchise.ts 에, common.ts 없음"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 ‘팀 내 타입 지정 컨벤션 합의, 코드 리뷰로 준수 확인’: 저장소에 컨벤션 문서나 리뷰 기록이 없음",
    "경력기술서의 ‘해석이 어려운 타입 에러를 기존 작업자와 함께 추적’: 저장소로 확인 안 됨",
    "이어받을 때의 타입 에러 수: 저장소로 셀 수 없음",
    "순환이 실제로 어떤 실행 오류를 냈는지: 커밋과 코드에 오류 기록이 없어 쓰지 않음. 5a889a1 의 import 순서 변경도 목적이 적혀 있지 않아 ‘해 봤다’ 까지만 씀",
    "주인 파일 규칙을 지킨 건 사람이었음: 두 저장소 모두 import/no-cycle 린트 규칙이 없고, 같이운동의 import/order 규칙(71aa024)은 src/models 를 대상에 넣지 않음",
    "Onemove 에서도 결제 모델 두 파일이 서로를 import 한 적이 있고 고쳐서 없앰(ebb15ce, 2f0d21e)",
    "지점 파일을 고치면 직접 또는 다른 모델을 거쳐 영향을 받는 모델 수(21개 중 11개): 주제와 다른 비용 이야기라 뺌",
    "회원권 홀딩 유효성 검사, 사이드바 새로고침, useQuery select memoize, 월별 커밋 수: 이 글의 주제와 다른 일이라 뺌",
  ],
};
