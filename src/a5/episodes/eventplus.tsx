// EventPlus: the event detail blocks that the admin app and the partner app each kept a copy of, merged into one folder
// that every stage detail screen picks from. All commits named here are the author's own, in three read-only repositories:
//   event-plus-company 2ce69ac (2024-01-05), e90e96a (01-08): the detail blocks are first built in the partner app.
//   event-plus-admin c54fd31 (2024-01-16): the admin app starts with src/components/events, 18 files, every blob the same
//     as event-plus-company ecfdfd6 (01-15).
//   event-plus-customer, where both apps were moved:
//     698c9e6f^ tree: components/admin/events 25 files 2,367 lines (10 pages), components/company/events 18 files
//       1,339 lines (9 pages), 16 same-name pairs, 5 identical, 11 different (SettlementContent 371 vs 148 lines).
//     698c9e6f (02-22) copy of the 25 admin files to components/events/event with Event names; 26bd4fa9 (02-22) 10 admin
//     pages switch; 818f96a0, 0ab0433b (02-22) EventReference rename and EventMyBid; fa635b01 (02-22) partner pages switch,
//     0 pages left on the old folders; 4e6b400d (02-22) isAdmin branch and partner buttons in EventSettlement, partner
//     EstimateConsultation prop estimate -> contract; 212be83b (02-23) partner settlement flow, isAdmin toasts and confirm
//     texts, standardState, partner reLoad -> eventReload; 0cc029a0, e00645cb (02-23) old folders deleted (28 files
//     -2,423, 33 files -2,148); b26e5e0f (03-04) role check User.checkUser() == RoleState.Admin; 4db51050 (03-28) the
//     author's last commit: 18 stage detail pages, 27 files, 12 shared blocks, 96% of the folder's lines by the author.
//     f28fdb02 (2025-05-15, repository's last commit): the folder is unchanged, 22 pages import it, 87% by the author.
// staleTime and invalidateQueries, which the career description mentions, are in none of the three repositories.
import type { Episode } from "./EpisodeCase";
import { EventplusBoard, EventplusSettlement } from "./eventplusBlocks";

export const eventplus: Episode = {
  slug: "eventplus",
  company: "허그소프트",
  name: "EventPlus",
  period: "2023.12.13 – 2024.02.22",
  title: ["두 벌이던 행사 블록을 합쳐", "상세 화면 18개가 같이 쓴다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js 13", "react-query 3", "axios", "SCSS", "CKEditor 5"],
  intro: [
    <>
      EventPlus 의 관리자 화면과 파트너사 화면은 행사 상세를 블록 폴더 하나로 그려요. <code>src/components/events/event</code> 에 파일 27개가 있고, 단계별 상세 화면 18개가 이 폴더에서
      필요한 블록을 골라 써요. 정산 블록처럼 두 역할이 같이 쓰는 블록이 12개예요.
    </>,
    "EventPlus 는 고객이 행사를 의뢰하면 파트너사가 입찰해서 맡아 진행하는 매칭 플랫폼이에요. 저는 관리자 화면과 파트너사 화면을 만들었어요. 행사는 의뢰 접수부터 정산 완료까지 단계를 거치고, 단계마다 상세 화면이 따로 있어요. 관리자 화면에 10개, 파트너사 화면에 8개예요.",
    "처음부터 한 폴더였던 건 아니에요. 두 화면은 다른 저장소에서 시작했고, 상세 화면을 그리는 블록도 저장소마다 한 벌씩 있었어요. 이 글은 두 벌을 한 벌로 합친 과정을 커밋 순서대로 따라가요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "이름이 같은 블록 16쌍 가운데 11쌍은 내용이 달랐어요", log: "관리자 앱은 파트너사 앱의 블록을 복사해서 시작했고, 두 벌은 따로 고쳐졌어요." },
    {
      t: "p",
      c: "관리자 앱 저장소에 처음 들어온 블록 파일 18개는 파트너사 앱 저장소의 블록 파일 18개와 내용까지 같아요. 관리자 화면은 파트너사 화면의 블록을 복사해서 시작했어요. 두 저장소의 블록은 모두 제가 만들었어요.",
    },
    {
      t: "p",
      c: "두 앱을 고객 앱 저장소로 옮겨 왔을 때 두 벌은 따로 고쳐져 있었어요. 관리자 블록 폴더에는 파일이 25개, 파트너사 블록 폴더에는 18개 있었어요. 이름이 같은 파일 16쌍 가운데 내용까지 같은 건 5쌍이었어요.",
    },
    {
      t: "facts",
      items: [
        ["이름이 같은 파일", "16쌍"],
        ["내용까지 같은 파일", "5쌍"],
        ["내용이 다른 파일", "11쌍"],
      ],
    },
    {
      t: "p",
      c: "줄 수가 가장 많이 다른 파일은 정산 블록이었어요. 관리자 쪽은 371줄, 파트너사 쪽은 148줄이에요. 컴포넌트 이름은 둘 다 SettlementContent 인데, 화면을 다시 불러오는 함수를 관리자 쪽은 eventReload 로, 파트너사 쪽은 reLoad 로 받았어요.",
    },
    {
      t: "code",
      title: "같은 이름의 정산 블록 두 벌",
      src: "SettlementContent.js",
      lines: [
        { t: "// src/components/admin/events/SettlementContent.js, 371줄" },
        { t: "import styles from 'src/styles/admin/_detail.module.scss'" },
        { t: "export const SettlementContent = ({ settlement = {}, eventReload }) => {", m: "hit" },
        { t: "  toast('세금 계산서 발급 완료')" },
        { t: "  content={'세금계산서 발급을 완료로 처리할까요?'}" },
        { t: "" },
        { t: "// src/components/company/events/SettlementContent.js, 148줄" },
        { t: "import styles from 'src/styles/company/_detail.module.scss'" },
        { t: "export const SettlementContent = ({ settlement = {}, reLoad }) => {", m: "hit" },
        { t: "  toast('세금 계산서 요청 완료')" },
        { t: "  content={'세금계산서를 요청할까요?'}" },
      ],
      cap: "고객 앱 저장소에서 공용 폴더로 합치기 직전의 두 파일이에요. 같은 일을 하는 줄만 골랐고, 들여쓰기는 줄였어요.",
    },
    {
      t: "p",
      c: "두 파일은 서로 다른 스타일 파일을 가져오고, 토스트와 확인 문구도 달랐어요. 정산 블록을 고치려면 같은 이름의 파일 두 개를 따로 열어야 했어요.",
    },

    { t: "act", n: 2, title: "블록을 공용 폴더 하나로 옮겼어요", log: "관리자 블록 25개에 Event 로 시작하는 이름을 붙여 옮기고, 상세 화면 18개가 이 폴더를 가져오게 바꿨어요." },
    {
      t: "p",
      c: (
        <>
          먼저 관리자 블록 폴더의 파일 25개를 <code>src/components/events/event</code> 로 복사하고, 파일 이름 앞에 Event 를 붙였어요. 이 글에서는 이 폴더를 공용 블록 폴더라고 불러요. 내용은 바꾸지
          않고 옮겼고, 이름은 그다음 커밋에서 하나씩 맞췄어요. 참고 행사 블록은 EventReferenceEvent 에서 EventReference 가 됐고, 파트너사 쪽에만 있던 나의 입찰 내용 블록은 EventMyBid 로 들어왔어요.
        </>
      ),
    },
    {
      t: "p",
      c: "그다음 화면 쪽을 바꿨어요. 관리자 상세 화면 10개가 먼저 공용 블록 폴더에서 블록을 가져오게 했고, 이어서 파트너사 상세 화면 8개를 바꿨어요. 파트너사 화면을 바꾼 커밋에서 옛 블록 폴더 두 곳을 가져오는 화면은 0개가 됐어요.",
    },
    {
      t: "diff",
      title: "파트너사 정산 진행 상세",
      labels: ["합치기 전", "제 마지막 커밋"],
      before: [
        { t: "import {" },
        { t: "  EstimateConsultationContent," },
        { t: "  SettlementContent" },
        { t: "} from 'src/components/company/events'", m: "del" },
        { t: "" },
        { t: "<SettlementContent", m: "del" },
        { t: "  settlement={event?.information?.settlement}" },
        { t: "  reLoad={refetch} />", m: "del" },
        { t: "<EstimateConsultationContent", m: "del" },
        { t: "  estimate={{ ...event?.information?.estimate,", m: "del" },
        { t: "    eventState: event.state }} />" },
      ],
      after: [
        { t: "import {" },
        { t: "  EventEstimateConsultation," },
        { t: "  EventSettlement" },
        { t: "} from 'src/components/events/event'", m: "add" },
        { t: "" },
        { t: "<EventSettlement", m: "add" },
        { t: "  settlement={event?.information?.settlement}" },
        { t: "  eventReload={refetch} />", m: "add" },
        { t: "<EventEstimateConsultation", m: "add" },
        { t: "  contract={{ ...event?.information?.estimate,", m: "add" },
        { t: "    eventState: event.state }} />" },
      ],
      cap: "pages/company/events/processing-settlement/[id] 의 import 와 두 블록을 부르는 줄이에요. import 목록의 나머지 블록 13개는 빼고, 긴 줄은 나눴어요.",
    },
    {
      t: "p",
      c: "경로와 이름만 바뀐 게 아니에요. 파트너사 화면이 넘기던 reLoad 와 estimate 를 관리자 화면과 같은 eventReload 와 contract 로 바꿨어요. 블록이 하나가 되면서 블록이 받는 prop 이름도 하나가 됐어요.",
    },
    {
      t: "p",
      c: "아래는 제 마지막 커밋에서 상세 화면마다 그리는 블록이에요. 단계를 누르면 그 화면이 고르는 블록이 켜지고, 역할을 바꾸면 다른 역할의 같은 이름 단계로 넘어가요.",
    },
    { t: "demo", wide: true, el: <EventplusBoard /> },
    {
      t: "p",
      c: "관리자 화면만 쓰는 블록 8개에는 입찰 업체 목록과 선정 파트너 정보가 있고, 파트너사 화면만 쓰는 블록 3개에는 나의 입찰 내용이 있어요. 나머지 12개는 두 역할이 같은 파일을 써요.",
    },

    { t: "act", n: 3, title: "역할마다 다른 동작은 블록 안에서 나눴어요", log: "정산 블록과 견적 협의 블록이 로그인한 역할을 읽고 단추와 문구를 골라요." },
    {
      t: "p",
      c: "공용 블록 폴더의 정산 블록은 관리자 쪽 코드였어요. 파트너사 화면에서 하던 일을 같은 파일에 넣어야 했어요. 파트너사는 계약서를 올리고 세금계산서를 요청하고, 관리자는 그 요청을 받아 발급을 완료로 처리해요. 단추도 문구도 역할마다 달라요.",
    },
    {
      t: "p",
      c: (
        <>
          블록은 로그인한 사용자의 역할로 <code>isAdmin</code> 값 하나를 만들고, 그 값으로 단추와 문구를 골라요. 파트너사 정산 블록에만 있던 ‘계약서를 먼저 첨부해주세요.’ 검사도 이 분기 안으로
          옮겼어요.
        </>
      ),
    },
    {
      t: "code",
      title: "정산 블록의 역할 분기",
      src: "EventSettlement.js",
      lines: [
        { t: "export const EventSettlement = ({ settlement = {}, eventReload }) => {" },
        { t: "  const isAdmin = User.checkUser() == RoleState.Admin", m: "hit" },
        { t: "" },
        { t: "  async function requestCompletedIssuedSettlement() {" },
        { t: "    if (isAdmin)", m: "hit" },
        { t: "      await adminResponsibleForEvent.mutateAsync({" },
        { t: "        data: { state: EventState.CompletedSettlement, settlement: settlement?.id }" },
        { t: "      })" },
        { t: "    else await companyEventSettlement.mutateAsync()" },
        { t: "    toast(isAdmin ? '세금 계산서 발급 완료' : '세금 계산서 요청 완료')", m: "hit" },
        { t: "  }" },
        { t: "" },
        { t: "  // 파트너사의 세금계산서 요청 단추" },
        { t: "  if (!settlement?.attachments?.length) toast('계약서를 먼저 첨부해주세요.')" },
        { t: "  else setIssuedSettlementModal(true)" },
        { t: "" },
        { t: "  <ModalConfirm" },
        { t: "    content={isAdmin ? '세금계산서 발급을 완료로 처리할까요?' : '세금계산서를 요청할까요?'}", m: "hit" },
        { t: "  />" },
      ],
      cap: "제 마지막 커밋의 파일이에요. try 블록과 화면을 옮기는 줄은 빼고, 역할로 갈리는 줄만 남겼어요.",
    },
    {
      t: "p",
      c: "아래 데모에서는 같은 정산 블록을 파트너사로 먼저 보고, 관리자로 바꿔서 다시 봐요. 블록 아래 줄에는 누른 단추가 실행한 분기를 적었어요.",
    },
    { t: "demo", wide: true, el: <EventplusSettlement /> },
    {
      t: "p",
      c: (
        <>
          역할을 나누자 단계 번호도 갈라야 했어요. 같은 계약 진행 단계가 관리자 화면에는 <code>EventState.ProcessingContract</code> 인 40으로 오고, 파트너사 화면에는{" "}
          <code>CompanyEventStates.Contract</code> 인 5로 와요. 매칭 완료도 50과 6으로 달라요.
        </>
      ),
    },
    {
      t: "p",
      c: "상세 화면은 API 가 준 단계를 그대로 블록에 넘겨요. 관리자 상세 화면은 EventState 로 단계를 확인하고, 파트너사 상세 화면은 CompanyEventStates 로 확인해요. 그래서 견적 협의 블록은 받은 번호를 어느 enum 으로 읽을지 isAdmin 으로 정해요.",
    },
    {
      t: "code",
      title: "견적 협의 블록의 단계 비교",
      src: "EventEstimateConsultation.js",
      lines: [
        { t: "const isAdmin = User.checkUser() == RoleState.Admin" },
        { t: "const standardState = isAdmin ? EventState.CompletedMatching : CompanyEventStates.Matching", m: "hit" },
        { t: "" },
        { t: "// 상세 견적 제목에 차수를 붙이는 조건" },
        { t: "(isAdmin && contract.eventState == EventState.ProcessingContract) ||", m: "hit" },
        { t: "(!isAdmin && contract.eventState == CompanyEventStates.Contract)", m: "hit" },
        { t: "  ? '-' + Number(key + 1) + '차'" },
        { t: "  : ''" },
        { t: "" },
        { t: "// 정산 진행 단추는 매칭 완료 단계의 파트너사 화면에만" },
        { t: "{!isAdmin && contract?.eventState == CompanyEventStates.Matching && (" },
        { t: "  <DefaultButtonSmall onClick={() => setSettlementModal(true)} text='정산 진행' />" },
        { t: ")}" },
      ],
      cap: "한 파일의 세 군데를 모았어요. 그 사이의 줄은 뺐어요.",
    },
    {
      t: "p",
      c: (
        <>
          역할을 읽는 줄도 바꿨어요. 처음에는 블록이 주소를 보고 역할을 찾았고, 그다음 User 모델의 함수로 모았어요. 제 마지막 커밋에서는 역할로 갈리는 블록 3개가 모두{" "}
          <code>User.checkUser() == RoleState.Admin</code> 한 줄로 역할을 읽어요.
        </>
      ),
    },

    { t: "act", n: 4, title: "옛 블록 폴더 두 곳을 지웠어요", log: "관리자 쪽 파일 28개와 파트너사 쪽 파일 33개를 지웠어요. 그다음 다른 개발자가 만든 상세 화면도 공용 블록 폴더를 썼어요." },
    {
      t: "p",
      c: "화면 18개가 모두 공용 블록 폴더를 가져오게 되자 옛 폴더를 지웠어요. 관리자 쪽은 블록 폴더와 상세 보조 폴더의 파일 28개이고, 파트너사 쪽은 블록 폴더를 포함한 파일 33개예요.",
    },
    {
      t: "facts",
      items: [
        ["관리자 쪽 삭제", "2,423줄"],
        ["파트너사 쪽 삭제", "2,148줄"],
      ],
    },
    {
      t: "pairs",
      head: ["합치기 전", "제 마지막 커밋"],
      rows: [
        ["블록 폴더", "관리자 블록 폴더와 파트너사 블록 폴더", "공용 블록 폴더 하나"],
        ["폴더의 파일", "25개와 18개", "27개"],
        ["이름이 같은 파일", "16쌍, 그중 11쌍은 내용이 다름", "없음"],
        ["정산 블록의 새로고침 prop", "eventReload 와 reLoad", "eventReload"],
        ["견적 협의 블록의 데이터 prop", "contract 와 estimate", "contract"],
      ],
    },
    {
      t: "p",
      c: "공용 블록 폴더는 저장소의 마지막 커밋에서도 파일 27개 그대로예요. 다른 개발자가 만든 취소 상세와 지원 내역 상세 화면 3개도 새 블록을 만들지 않고, 이 폴더에서 블록을 7개에서 10개씩 가져다 써요. 이 폴더를 가져오는 화면은 22개가 됐고, 폴더 안 줄의 87%는 제가 쓴 줄이에요.",
    },
    { t: "quote", c: "같은 행사를 그리는 블록은 한 벌만 둔다. 역할에 따른 차이는 블록 안의 분기로 둔다." },

    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["파트너사 앱 저장소 커밋 2ce69ac, e90e96a, 2024-01-05, 2024-01-08", "행사 상세 블록을 처음 만든 커밋"],
        ["관리자 앱 저장소 커밋 c54fd31, 2024-01-16", "src/components/events 파일 18개가 파트너사 앱 저장소 ecfdfd6 과 내용까지 같음"],
        ["고객 앱 저장소 698c9e6f 직전 트리", "관리자 블록 폴더 25개 2,367줄, 파트너사 블록 폴더 18개 1,339줄, 이름이 같은 파일 16쌍 중 5쌍만 같음"],
        ["고객 앱 저장소 커밋 698c9e6f, 2024-02-22", "관리자 블록 25개를 src/components/events/event 로 복사하고 파일 이름에 Event 를 붙임"],
        ["고객 앱 저장소 커밋 26bd4fa9, 2024-02-22", "관리자 상세 화면 10개의 import 를 공용 블록 폴더로 바꿈"],
        ["고객 앱 저장소 커밋 818f96a0, 0ab0433b, 2024-02-22", "EventReferenceEvent 를 EventReference 로 바꾸고 EventMyBid 를 추가"],
        ["고객 앱 저장소 커밋 fa635b01, 2024-02-22", "파트너사 상세 화면 8개를 바꿈, 옛 블록 폴더를 가져오는 화면 0개"],
        ["고객 앱 저장소 커밋 4e6b400d, 2024-02-22", "정산 블록에 isAdmin 분기와 파트너사 단추를 넣음, 파트너사 견적 협의 prop 을 contract 로 바꿈"],
        ["고객 앱 저장소 커밋 212be83b, 2024-02-23", "토스트와 확인 문구를 isAdmin 으로 나눔, standardState 추가, 파트너사 화면의 reLoad 를 eventReload 로 바꿈"],
        ["고객 앱 저장소 커밋 0cc029a0, e00645cb, 2024-02-23", "옛 폴더 삭제, 파일 28개 2,423줄과 파일 33개 2,148줄"],
        ["고객 앱 저장소 커밋 b26e5e0f, 2024-03-04", "역할 확인을 User.checkUser() == RoleState.Admin 으로 바꿈"],
        ["고객 앱 저장소 커밋 4db51050, 2024-03-28, 제 마지막 커밋", "상세 화면 18개의 블록 목록, 공용 블록 폴더 파일 27개, git blame 본인 줄 96%"],
        ["고객 앱 저장소 커밋 8f3bcb80, 9710c51b, 46d607c3, 2024-03-29", "다른 개발자의 취소 상세와 지원 내역 상세, 공용 블록 7개에서 10개를 가져다 씀"],
        ["고객 앱 저장소 커밋 f28fdb02, 2025-05-15, 저장소 마지막 커밋", "공용 블록 폴더 파일 27개, 가져오는 화면 22개, git blame 본인 줄 87%"],
        ["경력기술서 v3.1, EventPlus", "기간과 담당 범위. staleTime 과 invalidateQueries 서술은 저장소에서 확인되지 않아 쓰지 않음"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 staleTime 과 invalidateQueries 서술: 세 저장소의 이력에 없어서 뺌",
    "두 앱을 고객 앱 저장소로 옮긴 작업: 다른 개발자의 파일 이동 커밋과 함께 한 일이라 배경으로만 씀",
    "StateSynchronizeLayout: 처음 만든 건 본인이지만 다른 개발자가 여러 번 고쳐서 이 글의 주제로 쓰지 않음",
    "목록 정렬, 더블클릭 방지, resetQueries 호출: 이 글의 주제와 달라서 뺌",
  ],
};
