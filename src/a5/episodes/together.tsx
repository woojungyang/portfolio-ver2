// 같이운동 (경력기술서 v3.1, "타입 하나 고치면 프로젝트 전체가 빨개지는 코드베이스"). One topic: how far a change to one
// model file reaches, and where a shared schema has to live so that reach follows the data. Starts from the 1fef5c8 version
// of this page (title, opening line, the import-reach demo, three rounds of the split), with its facts corrected.
// Read from together-training-reservation-admin-client (read-only):
//   3c9c643 (2024-10-23, init, another developer)  6 model files; MemberFranchise (member.ts), MemberPassItemFranchise
//            (memberPass.ts), PassFranchise (pass.ts), all { id: number; name: string }; PassCategory.id is number,
//            MemberPassItemCategory.id is string. Every later commit that touches src/models is mine.
//   70d5b63 (2024-11-25, mine)  TrainerFranchise (trainer.ts) and ReservationProgram.franchise (reservation.ts)
//   2505866 (2024-12-11 17:18)  the last commit before the split: the franchise type in those five files
//   efeae1d (16:51)  @hug/model swapped for the version that parses with the class's static schema (library by another developer)
//   578a497 (23:36, 21 files, +669 −706)  types to zod schemas; franchiseSummarySchema in member.ts, categoriesSummarySchema
//            in memberPass.ts, trainerSummarySchema in programSchedule.ts; trainer.ts imports from './member'
//   19bc0c0 (23:49)  common.ts, 21 lines, the four summary schemas, no imports
//   97ebb99 (12-12)  common.ts 30 lines, imports PaymentMethodType from './memberTransaction' (which imports CouponType from './coupon')
//   251a963 (12-13 18:52)  common.ts 85 lines, imports ReservationState from './memberReservation'; models/index.ts; member.ts
//            imports franchiseSummarySchema from '@/models'
//   22c3223 (20:54, 22 files, +240 −275)  common.ts and index.ts deleted, schemas moved to their own files
//   ce543f4 (12-16)  program.ts imports ReservationState from './memberPass', ProgramCategoryState moved to programCategory.ts;
//            no import loop in src/models from here to the last model commit 2a67fca (scratchpad/w3-pairs.cjs)
//   Onemove 9c11e0e (2025-01-14, mine)  franchiseSummarySchema in franchise.ts, no common.ts
// Reach counts in the text (3 -> 10 for member.ts, 16 for coupon.ts, 12 for franchise.ts) are the demo's own BFS over those
// graphs (togetherSpread.tsx), checked with scratchpad/together/dump.cjs. Quoted code is wrapped for a 390px column.
import type { Episode } from "./EpisodeCase";
import { SpreadDemo } from "./togetherSpread";

export const together: Episode = {
  slug: "together",
  company: "아멕스지 코리아",
  name: "같이운동",
  period: "2024.10.15 – 2025.02.28",
  title: ["지점 스키마가", "왜 회원 파일에 있어요?"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "zod", "Tailwind CSS", "react-query", "shadcn/ui", "ApexCharts", "react-big-calendar"],
  about: "같이운동 어드민은 운동센터 지점 관리자가 지점 운영과 수업, 회원을 관리하는 웹 애플리케이션이에요. 다른 개발자가 Next.js 와 TypeScript 로 시작한 코드를 이어받았고, 그 뒤로 모델 파일을 고친 커밋은 모두 제 것이에요.",
  intro: [
    "공통 타입 하나를 고쳤을 뿐인데, 상관없어 보이는 파일까지 빨간 줄이 번졌어요.",
    "스키마를 각자 그 데이터를 정의하는 도메인 파일로 옮기자, 강사 파일은 지점 스키마를 './member' 대신 './franchise' 에서 가져오게 됐고 회원 파일을 고쳐도 더는 영향을 받지 않았어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "같은 지점이 다섯 가지 이름으로 적혀 있었어요", log: "모델 파일마다 API 응답의 모양을 따로 적어 두었어요." },
    {
      t: "p",
      c: "이어받은 코드의 모델 파일에는 API 응답의 모양이 파일마다 따로 적혀 있었어요. 회원 파일(member.ts)은 회원에 딸린 지점을 MemberFranchise 로, 수강권 파일(pass.ts)은 같은 지점을 PassFranchise 로 적었고, 둘 다 id 와 name 두 칸이었어요. 수업 카테고리는 수강권 파일에서는 id 가 number 였고, 회원권 파일(memberPass.ts)에서는 string 이었어요.",
    },
    {
      t: "p",
      c: "저도 강사와 예약 모델을 만들면서 같은 방식으로 적었어요. 그래서 정리를 시작하기 직전에는 지점 {id, name} 타입이 모델 파일 다섯 곳에 있었어요.",
    },
    {
      t: "code",
      title: "지점 {id, name} 을 적은 곳",
      src: "src/models, 정리 직전",
      lines: [
        { t: "// 다섯 곳 모두 id: number, name: string" },
        { t: "member.ts" },
        { t: "  interface MemberFranchise", m: "hit" },
        { t: "memberPass.ts" },
        { t: "  interface MemberPassItemFranchise", m: "hit" },
        { t: "pass.ts" },
        { t: "  interface PassFranchise", m: "hit" },
        { t: "trainer.ts" },
        { t: "  interface TrainerFranchise", m: "hit" },
        { t: "reservation.ts" },
        { t: "  ReservationProgram 의 franchise", m: "hit" },
      ],
      cap: "이름은 다섯 가지였지만 모양은 모두 같았어요.",
    },
    {
      t: "p",
      c: "같은 데이터를 여러 벌 적어 두면, 지점 응답의 모양이 바뀔 때 다섯 곳을 모두 찾아 고쳐야 해요. 한 곳이라도 빠지면 나머지와 어긋나고, 그 타입을 가져다 쓰는 코드가 어디까지인지는 파일을 하나씩 열어 봐야 알 수 있었어요.",
    },
    {
      t: "p",
      c: (
        <>
          그래서 데이터 하나에 스키마 하나만 두기로 했어요. 다른 개발자가 만든 모델 기반 클래스의 새 버전은 클래스의 <code>static schema</code> 로 응답을 parse
          해요. 먼저 이 버전으로 바꾼 뒤, 타입을 zod 스키마로 옮기며 합쳤고 지점 다섯 벌은 <code>franchiseSummarySchema</code> 하나가 됐어요.
        </>
      ),
    },
    {
      t: "diff",
      title: "",
      labels: ["trainer.ts, 합치기 전", "합친 뒤"],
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
        { t: "export class Trainer" },
        { t: "  extends Model<TrainerSchema> {" },
        { t: "  static schema = trainerSchema;", m: "add" },
        { t: "}" },
      ],
      cap: "지점 타입은 스키마 하나로 합쳐졌고, 강사 파일은 그 스키마를 회원 파일에서 가져와요.",
    },

    { t: "act", n: 2, title: "지점 스키마를 회원 파일에 두자, 강사 파일이 회원 파일을 import 했어요", log: "타입을 따로 적을 때는 없던 import 가 모델 파일 사이에 생겼어요." },
    {
      t: "p",
      c: "합친 스키마는 그때 고치던 파일에 두었어요. 지점 스키마는 회원 파일에, 카테고리 스키마는 회원권 파일에, 강사 요약 스키마는 일정 파일에 들어갔어요. 그래서 위 diff 의 강사 파일처럼, 지점 스키마가 필요한 모델 파일은 모두 회원 파일을 import 하게 됐어요. 강사 파일의 import 줄만 보면 강사 모델이 회원 데이터를 쓰는 것처럼 보여요.",
    },
    {
      t: "p",
      c: "파일 하나의 타입이 바뀌면, 그 파일을 import 하는 파일과 그 파일을 다시 import 하는 파일까지 영향을 받을 수 있어요. 회원 파일과 회원권 파일처럼 서로를 import 하는 파일도 생겼어요. 회원 파일은 회원권 상태 enum 을, 회원권 파일은 지점 스키마를 서로에게서 가져왔어요. 이렇게 순환을 이룬 파일들은 어느 하나를 고쳐도 순환에 든 파일 전체가 다시 확인 대상이 돼요.",
    },
    {
      t: "p",
      c: "아래 그림에서 파일 칸을 누르면, 그 파일을 고쳤을 때 다시 확인할 모델 파일이 빨갛게 바뀌어요. 지점 스키마를 회원 파일에 둔 뒤로, 회원 파일을 고칠 때 다시 확인할 모델 파일은 3개에서 10개로 늘었어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <SpreadDemo />,
      cap: "단계마다 그 시점 저장소의 src/models import 줄로 그렸어요. 빨간 칸은 고친 파일을 직접 또는 다른 모델을 거쳐 import 하는 파일이고, 칸 아래 이름은 그 칸이 import 해서 영향을 받는 파일이에요. 실제로 빨간 줄이 생긴 파일 수가 아니라 다시 확인할 범위예요.",
    },
    {
      t: "p",
      c: "다음에는 지점, 카테고리, 회원권, 강사 요약 스키마 네 개를 새 파일 common.ts 로 옮겼어요. 아무것도 import 하지 않는 21줄짜리 파일이었어요. 지점 스키마가 필요한 파일은 이제 회원 파일 대신 common.ts 를 import 했고, 그림의 ‘common 21줄’ 단계에서는 회원 파일을 고쳐도 다시 확인할 모델 파일이 없어요.",
    },

    { t: "act", n: 3, title: "common.ts 에는 무엇을 넣을지 기준이 없었어요", log: "두 파일 이상이 쓰는 스키마면 무엇이든 common.ts 로 들어왔어요." },
    {
      t: "p",
      c: "common.ts 에 무엇을 넣을지 정한 기준은 ‘두 파일 이상이 쓴다’ 하나였어요. 결제 수단 스키마가 들어오면서, common.ts 는 결제 수단 enum 때문에 처음으로 다른 모델 파일인 회원 거래 파일(memberTransaction.ts)을 import 했어요. 수업 일정 상세에서 예약 회원을 보는 화면을 만들 때는 요일 enum 과 일정 스키마 다섯 개가 더 들어와 85줄이 됐고, 그중 한 스키마가 쓰는 예약 상태 enum 때문에 예약 파일(memberReservation.ts)도 import 했어요.",
    },
    {
      t: "code",
      title: "common.ts 와 memberReservation.ts",
      src: "src/models",
      lines: [
        { t: "// common.ts (85줄)" },
        { t: "import { PaymentMethodType }", m: "bad" },
        { t: "  from './memberTransaction';", m: "bad" },
        { t: "import { ReservationState }", m: "bad" },
        { t: "  from './memberReservation';", m: "bad" },
        { t: "…" },
        { t: "" },
        { t: "// memberReservation.ts" },
        { t: "import { franchiseSummarySchema, … }", m: "bad" },
        { t: "  from './common';", m: "bad" },
        { t: "…" },
      ],
      cap: "common.ts 는 예약 파일에서 예약 상태 enum 을, 예약 파일은 common.ts 에서 요약 스키마를 가져와요.",
    },
    {
      t: "p",
      c: (
        <>
          예약 파일은 요약 스키마 때문에 이미 common.ts 를 import 하고 있었으니, 두 파일이 순환을 이뤘어요. 같은 작업에서 모든 모델을 다시 내보내는{" "}
          <code>models/index.ts</code> 도 만들었는데, 회원 파일이 지점 스키마를 <code>'@/models'</code> 에서 가져오면서 이 둘도 서로를 import 했어요.
        </>
      ),
    },
    {
      t: "p",
      c: "회원 거래 파일은 할인권 파일(coupon.ts)의 할인권 종류 enum 을 쓰고 있었어요. 그래서 할인권 파일을 고치면 회원 거래 파일과 common.ts 를 거쳐, common.ts 를 import 하는 모델 파일이 모두 다시 확인 대상이 됐어요. 그림의 ‘common 85줄’ 단계에서 coupon.ts 를 누르면 16개가 빨개져요. 할인권과 상관없는 일정 모델과 강사 모델까지 다시 확인 대상이 된 거예요.",
    },
    {
      t: "p",
      c: "common.ts 가 영향을 막아 준 건 아무것도 import 하지 않을 때뿐이었어요. 기준이 ‘여러 파일이 쓴다’ 였으니 많이 쓰이는 스키마일수록 common.ts 로 모였고, 그 스키마가 도메인 enum 을 쓰는 순간 common.ts 도 그 도메인 파일을 import 해야 했어요.",
    },

    { t: "act", n: 4, title: "스키마는 그 데이터를 정의하는 파일에 두었어요", log: "common.ts 를 지우고, 스키마를 각자 도메인 파일로 옮겼어요." },
    {
      t: "p",
      c: "그래서 공통 파일을 두지 않기로 했어요. common.ts 와 models/index.ts 를 지우고, 스키마마다 그 데이터를 정의하는 도메인 파일로 옮겼어요. 지점 스키마는 지점 파일(franchise.ts)로, 강사 요약은 강사 파일로, 회원권 요약은 회원권 파일로, 카테고리 요약은 카테고리 파일로 갔어요. 결제 수단 스키마는 회원 거래 파일로 갔어요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["reservationHistory.ts, common.ts 시절", "도메인 파일로 옮긴 뒤"],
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
      cap: "import 는 세 줄로 늘었지만, 지점 스키마는 지점 파일에서, 강사 요약은 강사 파일에서 와요.",
    },
    {
      t: "p",
      c: "지점 스키마를 가진 지점 파일은 마지막 모델 커밋까지 다른 모델 파일을 하나도 import 하지 않았어요. 지점 스키마가 필요한 파일이 지점 파일을 import 할 뿐, 반대 방향의 import 는 생기지 않아요. 새 스키마를 어디에 둘지도 ‘여러 파일이 쓰나’ 가 아니라 ‘무엇의 데이터인가’ 로 정해져요.",
    },
    {
      t: "p",
      c: "옮기고 나서 남은 순환도 같은 질문으로 풀었어요. 프로그램 파일의 import 한 줄이 예약 상태 enum 의 옛 위치를 가리키고 있었고, 카테고리 상태 enum 은 아직 프로그램 파일에 있었어요. import 를 회원권 파일로 고치고 카테고리 상태 enum 을 카테고리 파일로 옮기자 순환이 없어졌고, 마지막 모델 커밋까지 다시 생기지 않았어요.",
    },
    {
      t: "p",
      c: "그림의 ‘도메인 파일’ 단계에서 회원 파일을 고치면 다시 확인할 모델 파일이 없어요. 지점 파일을 고치면 빨간 칸이 12개인데, 지점 데이터를 쓰는 모델이 그만큼 많기 때문이에요. 범위가 줄지는 않았고, 달라진 것은 이유가 보인다는 점이에요. 빨간 칸 아래 이름을 따라가면 어느 칸이든 import 줄을 거쳐 franchise.ts 로 이어지고, 강사 파일의 import 줄에는 './franchise' 가 적혀 있어요. 지점 스키마를 고치기 전에 어느 파일을 다시 봐야 하는지 import 줄로 알 수 있게 됐어요.",
    },
    {
      t: "p",
      c: "같은 회사의 다음 어드민인 Onemove 는 제 첫 커밋부터 지점 스키마를 지점 파일에 두고 시작했고, 모델 폴더에 공통 파일을 두지 않았어요.",
    },
    {
      t: "p",
      c: "이 일로 타입은 그것을 쓰는 화면이 아니라 도메인 단위로 한 파일이 가져야 한다는 걸 배웠어요. 스키마를 옮길 때마다 import 줄을 고치는 수고가 들었지만, 그 줄이 있어서 파일 하나를 고칠 때 어디까지 확인할지 정할 수 있었어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, 같이운동", "이어받은 코드, 타입 수정이 다른 부분으로 번지던 상황, 타입은 도메인 단위로 가져야 한다는 배운 점"],
        ["git log -- src/models", "모델 파일을 고친 커밋은 첫 커밋 3c9c643(다른 개발자)을 빼고 모두 본인 커밋"],
        ["커밋 3c9c643 (2024-10-23)", "이어받은 모델 파일 6개. member.ts 의 MemberFranchise, memberPass.ts 의 MemberPassItemFranchise, pass.ts 의 PassFranchise, 카테고리 id 는 pass.ts 가 number, memberPass.ts 가 string"],
        ["커밋 70d5b63 (2024-11-25)", "trainer.ts 의 TrainerFranchise, reservation.ts 의 ReservationProgram.franchise 추가"],
        ["커밋 2505866 (2024-12-11)", "정리 직전, 지점 {id, name} 타입 다섯 곳 (데모의 ‘합치기 전’)"],
        ["커밋 efeae1d (2024-12-11), lib/@hug/model/src/Model.ts", "모델 기반 클래스를 static schema 로 응답을 parse 하는 버전으로 교체, 라이브러리 작성자는 다른 개발자"],
        ["커밋 578a497 (2024-12-11)", "모델 1차 정리, 파일 21개 +669 −706. franchiseSummarySchema 는 member.ts 에, trainer.ts 는 './member' 에서 import (데모의 ‘회원 파일’)"],
        ["커밋 19bc0c0 (2024-12-11)", "common.ts 신설(21줄), 요약 스키마 4개 이동 (데모의 ‘common 21줄’)"],
        ["커밋 97ebb99 (2024-12-12)", "common.ts 30줄, memberTransaction.ts 의 PaymentMethodType import"],
        ["커밋 251a963 (2024-12-13)", "일정 상세와 예약 회원 작업, common.ts 85줄, memberReservation.ts 의 ReservationState import, models/index.ts 신설 (데모의 ‘common 85줄’)"],
        ["커밋 22c3223 (2024-12-13)", "common.ts 와 models/index.ts 삭제, 스키마를 각 도메인 파일로 이동, 파일 22개 +240 −275"],
        ["커밋 ce543f4 (2024-12-16)", "program.ts 의 ReservationState import 수정, ProgramCategoryState 를 programCategory.ts 로 이동, 순환 없음 (데모의 ‘도메인 파일’)"],
        ["src/models import 집계", "단계마다 src/models/*.ts 의 import 줄(주석 제외)로 그래프를 만들고, 그 파일을 직접 또는 다른 모델을 거쳐 import 하는 모델 파일을 셈. 마지막 모델 커밋 2a67fca(2025-02-17)까지 순환 없음"],
        ["Onemove 저장소, 커밋 9c11e0e (2025-01-14)", "첫 코드 커밋, franchiseSummarySchema 는 franchise.ts 에, common.ts 없음"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 ‘팀 내 타입 지정 컨벤션 합의, 코드 리뷰로 준수 확인’: 저장소에 컨벤션 문서나 리뷰 기록이 없음",
    "경력기술서의 ‘해석이 어려운 타입 에러를 기존 작업자와 함께 추적’: 저장소로 확인 안 됨",
    "경력기술서의 ‘복잡한 제네릭에서 타입 추론이 안 돼 직접 지정’: 저장소에서 사례를 특정하지 못함",
    "이어받을 때 실제로 난 타입 에러의 수와 내용: 기록이 없어 본문은 중복 정의와 import 범위만 씀. 데모의 수는 import 로 닿는 범위이고 캡션에 그렇게 적음",
    "화면 파일 안의 데이터 타입(설정 화면의 FranchiseInformation 등)은 본인이 작성해서 ‘이어받은 코드’ 로 쓰지 않음",
    "as 로 붙이던 타입 대신 zod parse 로 응답을 검사하게 된 일, 강사 목록 훅의 Trainer.fromArray: 영향 범위와 다른 이야기라 본문에서 뺌 (togetherParse.tsx 는 파일만 남김)",
    "커밋별로 서로 import 하는 파일 쌍을 센 막대(togetherCycles.tsx): 영향 범위 데모와 같은 그래프라 본문에서 뺌",
    "5a889a1 의 import 순서 변경: 목적이 적혀 있지 않아 쓰지 않음",
    "import/order 린트 규칙(71aa024): 순환이나 스키마 위치를 검사하지 않아 쓰지 않음",
    "회원권 홀딩 모달, 사이드바 새로고침, useQuery select memoize, 월별 커밋 수: 이 글의 주제와 다른 일이라 뺌",
  ],
};
