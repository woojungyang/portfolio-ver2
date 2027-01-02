// EventPlus: the event detail blocks that the admin app and the partner app each kept a copy of, merged into one folder.
// Story: the opening scene is the same settlement seen by the partner and the admin through two files of the same name;
// act 1 the two copies drifted apart, act 2 the admin copy kept as the base and the names the partner pages pass made
// the same, act 3 the role differences moved inside the block (isAdmin, standardState) so the pages never ask the role,
// act 4 what came after: fixes land once for both roles, and new screens by another developer reuse the blocks.
// Sources, all in read-only repositories; every commit named as the author's is by the author (git log %an):
//   event-plus-company 2ce69ac (2024-01-05), e90e96a (01-08): the detail blocks first built in the partner app.
//   event-plus-admin c54fd31 (2024-01-16, "기존 작업된 파일들 추가"): 18 files, every blob the same as event-plus-company ecfdfd6.
//   event-plus-customer, where both apps were moved:
//     698c9e6f^ tree: components/admin/events 25 files, components/company/events 18 files, 16 same-name pairs (index.js
//       not counted), 5 identical, 11 different. The only partner file with no admin counterpart is MyBidContent; 8 admin
//       files have no partner counterpart. AdditionalInfoContent: partner `content || '-'`, admin `description` (blank);
//       AdditionalManagerContent chip '파트너사 공유' vs '파트너 공유'; SettlementContent 148 vs 371 lines, reLoad vs eventReload;
//       EstimateConsultationContent prop estimate vs contract, CompanyEventStates.Matching vs EventState.CompletedMatching.
//     698c9e6f (02-22) the 25 admin files copied to components/events/event with Event names; 26bd4fa9 admin pages switch;
//     818f96a0, 0ab0433b EventReference rename, EventMyBid; fa635b01 partner pages switch (reLoad -> eventReload,
//     estimate -> contract), 0 pages left on the old folders; 4e6b400d (02-22) isAdmin branch in EventSettlement and
//     primaryValues in EventEstimateConsultation, role read from the first path segment; 212be83b (02-23) isAdmin toasts and
//     confirm texts, primaryValues renamed standardState; 0cc029a0, e00645cb (02-23) old folders deleted (-2,423, -2,148);
//     b26e5e0f (03-04) role read with User.checkUser() from the one stored login; 4db51050 (03-28) the author's last commit.
//     Another developer: cc060a9f, 713dd47a, f4b1791e, bc4142bb (02-26) empty values shown as '-' in the shared blocks;
//     f694c545..e652bd4b (03-18 to 03-26) customer progress-case detail with 6 shared blocks; 8f3bcb80, 9710c51b, 46d607c3
//     (03-29) admin cancelled, partner applied, partner cancelled details with 10, 7, 7 shared blocks.
//     f28fdb02 (2025-05-15, the repository's last commit): the folder still 27 files, 22 pages import it.
// Code excerpts keep only the lines that show the point; indentation and line breaks are adjusted.
// staleTime and invalidateQueries, which the career description mentions, are in none of the three repositories.
import type { Episode } from "./EpisodeCase";
import { EventplusBoard, EventplusSettlement } from "./eventplusBlocks";

export const eventplus: Episode = {
  slug: "eventplus",
  company: "허그소프트",
  name: "EventPlus",
  period: "2023.12.13 – 2024.02.22",
  title: ["관리자와 파트너사의 행사 블록을", "한 벌로 합쳐 화면 18개가 쓴다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js 13", "react-query 3", "axios", "SCSS", "CKEditor 5"],
  intro: [
    "파트너사 담당자는 행사 정산 화면에서 계약서를 올리고 세금계산서를 요청해요. 관리자는 같은 행사의 정산 화면에서 그 요청을 받아 발급을 완료로 처리해요. 그런데 두 사람이 보는 정산 블록은 이름만 같은 다른 파일이었어요. 다른 블록도 마찬가지여서, 추가 정보 칸이 비어 있으면 파트너사 화면에는 ‘-’ 가, 관리자 화면에는 빈칸이 나왔어요.",
    "저는 두 벌을 관리자 쪽 블록을 기준으로 한 폴더에 합치고, 역할마다 다른 단추와 문구는 블록이 로그인한 역할을 읽어서 나누게 했어요. 관리자 상세 화면 10개와 파트너사 상세 화면 8개가 같은 블록을 쓰게 됐고, 그 뒤 다른 개발자가 만든 새 화면 4개는 블록 파일을 하나도 새로 만들지 않았어요.",
    "EventPlus 는 고객이 행사를 의뢰하면 파트너사가 입찰해서 맡아 진행하는 매칭 플랫폼이에요. 행사는 의뢰 접수부터 정산 완료까지 단계를 거치고, 단계마다 상세 화면이 따로 있어요. 저는 관리자 화면과 파트너사 화면을 맡았어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "같은 일을 하는 두 벌이 따로 달라졌어요", log: "파트너사 화면과 관리자 화면은 같은 행사 데이터를 받아도 다르게 보였어요." },
    {
      t: "p",
      c: "행사 상세 블록은 파트너사 앱 저장소에서 먼저 만들었고, 관리자 앱은 그 블록 18개를 그대로 복사해서 시작했어요. 두 저장소의 블록은 모두 제가 만들었어요. 두 앱이 한 저장소로 옮겨졌을 때 두 폴더를 비교하니, 이름이 같은 파일 16쌍 가운데 내용까지 같은 건 5쌍뿐이었어요.",
    },
    {
      t: "pairs",
      head: ["파트너사 블록", "관리자 블록"],
      rows: [
        ["추가 정보가 비었을 때", "‘-’ 를 보여 줘요", "빈칸으로 둬요"],
        ["매니저 메모의 공유 표시", "‘파트너사 공유’", "‘파트너 공유’"],
        ["정산 블록", "148줄, 화면을 다시 불러오는 함수를 reLoad 로 받아요", "371줄, 같은 함수를 eventReload 로 받아요"],
        ["견적 협의 블록이 받는 데이터", "estimate", "contract"],
      ],
    },
    {
      t: "p",
      c: "어려운 점은 차이의 성격이 섞여 있다는 것이었어요. 정산 블록의 단추가 다른 건 역할이 달라서예요. 파트너사는 세금계산서를 요청하고, 관리자는 발급을 처리하니까요. 빈칸 표시, 공유 표시 문구, 함수 이름이 다른 건 두 벌을 따로 고치다 생긴 차이였어요. 파일만 봐서는 어느 차이를 남겨야 하는지 알 수 없었고, 한쪽을 고치면 다른 쪽은 그대로 남았어요.",
    },
    {
      t: "p",
      c: "그래서 합칠 때 할 일은 둘이었어요. 따로 고치다 생긴 차이는 하나로 맞추고, 역할 때문에 생긴 차이는 한 파일 안에 남기는 거예요.",
    },

    { t: "act", n: 2, title: "기준은 관리자 블록, 이름은 파트너사 화면이 맞췄어요", log: "관리자 블록 전부를 공용 폴더로 옮기고, 파트너사 쪽에서는 블록 하나만 가져왔어요." },
    {
      t: "p",
      c: "기준은 관리자 블록 폴더로 정했어요. 파트너사 블록 가운데 관리자 폴더에 같은 이름이 없는 건 나의 입찰 내용 블록 하나였어요. 관리자 폴더에는 입찰 업체 목록, 선정 파트너 정보처럼 관리자만 쓰는 블록이 여럿 더 있었고, 정산 블록도 관리자 쪽에 기능이 더 많았어요. 관리자 쪽을 살리면 파트너사 쪽에서 가져올 것은 블록 하나와 파트너사 단추 몇 개로 줄었어요.",
    },
    {
      t: "p",
      c: (
        <>
          관리자 블록 전부를 새 공용 폴더 <code>src/components/events/event</code> 로 복사하고, 파일 이름 앞에 Event 를 붙였어요. 나의 입찰 내용 블록은 EventMyBid 로 들어왔어요. 옮기는
          동안에는 옛 폴더 두 곳과 새 폴더가 같이 있었고, 상세 화면은 관리자 화면부터 차례로 새 폴더로 넘어갔어요. 옛 폴더는 그 폴더를 가져오는 화면이 하나도 남지 않은 뒤에 지웠어요.
        </>
      ),
    },
    {
      t: "p",
      c: "블록이 하나가 되면 블록이 받는 prop 이름도 하나여야 해요. 새 정산 블록은 관리자 코드라서, 요청이 끝나면 eventReload 로 받은 함수를 불러 화면을 다시 불러와요. 파트너사 화면이 예전처럼 reLoad 로 넘기면 블록은 그 함수를 받지 못해요. 그래서 파트너사 화면에서 reLoad 는 eventReload 로, 견적 협의 블록에 넘기던 estimate 는 contract 로 바꿨어요. 블록 코드가 관리자 쪽이라 관리자 화면은 prop 을 고칠 필요가 없었어요.",
    },
    {
      t: "diff",
      title: "파트너사 정산 진행 상세",
      labels: ["합치기 전", "합친 뒤"],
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
      cap: "가져오는 폴더와 함께 prop 이름이 관리자 화면과 같아지는 곳이에요.",
    },
    {
      t: "p",
      c: "합친 뒤 상세 화면마다 그리는 블록이에요. 단계를 누르면 그 화면이 고르는 블록이 켜지고, 역할을 바꾸면 다른 역할의 같은 이름 단계로 넘어가요.",
    },
    { t: "demo", wide: true, el: <EventplusBoard /> },
    {
      t: "p",
      c: "두 역할이 같은 파일을 쓰는 블록이 12개, 관리자 화면만 쓰는 블록이 8개, 파트너사 화면만 쓰는 블록이 3개예요.",
    },

    { t: "act", n: 3, title: "역할에 따른 차이는 블록 안에서 나눠요", log: "정산 블록과 견적 협의 블록이 로그인한 역할을 읽고 API, 문구, 단계 번호를 골라요." },
    {
      t: "p",
      c: "남은 것은 역할 때문에 생긴 차이였어요. 역할마다 파일을 따로 두면 합치기 전처럼 두 벌이 따로 달라져요. 블록은 자기가 어느 화면에 놓였는지 모르기 때문에, 로그인 정보에서 역할을 직접 읽어 isAdmin 값 하나를 만들고 그 값으로 부를 API, 토스트, 확인 문구를 골라요.",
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
      cap: "isAdmin 값 하나가 부를 API 와 보여 줄 문구를 같이 고르는 곳이에요.",
    },
    {
      t: "p",
      c: "파트너사 정산 블록에만 있던 ‘계약서를 먼저 첨부해주세요.’ 검사도 이 분기 안으로 옮겼어요. 그래서 상세 화면은 역할을 묻지 않아요. 관리자 정산 진행 화면과 파트너사 정산 진행 화면이 정산 블록에 넘기는 건 정산 데이터와 eventReload 로 같아요. 파트너사 단추의 문구를 바꿀 때 고치는 파일은 정산 블록 하나예요.",
    },
    {
      t: "p",
      c: "아래는 같은 정산 블록을 파트너사로 먼저 보고, 관리자로 바꿔서 다시 보는 데모예요. 블록 아래 줄에는 누른 단추가 실행한 분기를 적었어요.",
    },
    { t: "demo", wide: true, el: <EventplusSettlement /> },
    {
      t: "p",
      c: (
        <>
          단계 번호는 문구보다 까다로웠어요. 같은 계약 진행 단계가 관리자 API 에서는 <code>EventState.ProcessingContract</code> 인 40 으로 오고, 파트너사 API 에서는{" "}
          <code>CompanyEventStates.Contract</code> 인 5 로 와요. 매칭 완료는 50 과 6 이에요. 상세 화면은 받은 번호를 그대로 블록에 넘기니까, 번호를 해석하는 일도 블록이 해요.
        </>
      ),
    },
    {
      t: "p",
      c: "견적 협의 블록은 견적이 확정되고 행사가 매칭 완료 단계에 이르면 ‘히스토리 보기’ 를 보여 줘요. 이 단계 조건을 숫자 하나로 쓰면 한쪽 화면이 틀려요. 50 과 비교하면 파트너사 화면의 번호는 어느 단계에서도 50 에 닿지 않고, 6 과 비교하면 관리자 화면은 구체화 진행 단계인 10 부터 조건을 넘어요. 그래서 블록 첫머리에서 그 역할의 매칭 완료 번호를 standardState 로 한 번 정하고, 비교는 그 이름으로 해요.",
    },
    {
      t: "code",
      title: "견적 협의 블록의 단계 비교",
      src: "EventEstimateConsultation.js",
      lines: [
        { t: "const isAdmin = User.checkUser() == RoleState.Admin" },
        { t: "const standardState = isAdmin ? EventState.CompletedMatching : CompanyEventStates.Matching", m: "hit" },
        { t: "" },
        { t: "// 확정된 견적의 히스토리 보기" },
        { t: "estimate.state == ContractState.Completed && contract?.eventState >= standardState", m: "hit" },
        { t: "" },
        { t: "// 상세 견적 제목에 차수를 붙이는 조건" },
        { t: "(isAdmin && contract.eventState == EventState.ProcessingContract) ||" },
        { t: "(!isAdmin && contract.eventState == CompanyEventStates.Contract)" },
      ],
      cap: "같은 단계를 가리키는 비교는 standardState 한 이름으로, 한 단계에서만 갈리는 조건은 역할마다 한 줄씩 적었어요.",
    },
    {
      t: "p",
      c: "합치기 전에는 관리자 블록이 50 과, 파트너사 블록이 6 과 비교했어요. 숫자가 다른 두 파일이 하던 일을 이제는 한 파일이 역할을 보고 해요.",
    },

    { t: "act", n: 4, title: "그 뒤의 수정과 새 화면은 블록 한 벌로 끝났어요", log: "빈 값 표시를 고친 수정은 두 역할에 같이 들어갔고, 새 화면 4개는 블록을 가져다 만들었어요." },
    {
      t: "p",
      c: "상세 화면이 모두 공용 폴더를 가져오게 된 뒤 옛 폴더 두 곳을 지웠어요. 이제 행사 상세 블록은 공용 폴더에만 있어요.",
    },
    {
      t: "p",
      c: "합친 효과는 그 뒤의 수정에서 보였어요. 다른 개발자가 비어 있는 값을 ‘-’ 로 보이게 고칠 때, 참여 인원이나 1인당 단가 같은 칸은 블록 파일에서 한 번씩만 고쳤어요. 그 수정은 관리자 화면과 파트너사 화면에 같이 들어갔어요. 합치기 전처럼 한쪽 화면에만 ‘-’ 가 나오는 차이는 더 생기지 않았어요.",
    },
    {
      t: "p",
      c: "새 화면도 블록을 가져다 만들었어요. 다른 개발자가 만든 관리자 취소 상세, 파트너사 지원 내역 상세, 파트너사 취소 상세는 공용 폴더의 블록을 골라 행사 정보를 그려요. 고객이 보는 진행 사례 상세도 같은 폴더의 블록을 써요. 이 화면들이 생기는 동안 공용 폴더에 새 블록 파일은 하나도 생기지 않았어요.",
    },
    {
      t: "p",
      c: "저장소의 마지막 커밋에서도 공용 폴더는 파일 27개 그대로이고, 이 폴더를 가져오는 화면은 22개예요. 같은 행사를 그리는 블록은 한 벌만 두고 역할에 따른 차이는 블록 안에서 나누는 구조가, 제 마지막 커밋 뒤로도 바뀌지 않았어요.",
    },

    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["파트너사 앱 저장소 커밋 2ce69ac, e90e96a, 2024-01-05, 2024-01-08", "행사 상세 블록을 처음 만든 커밋"],
        ["관리자 앱 저장소 커밋 c54fd31, 2024-01-16", "src/components/events 파일 18개가 파트너사 앱 저장소 ecfdfd6 과 내용까지 같음"],
        ["고객 앱 저장소 698c9e6f 직전 트리", "관리자 블록 25개 2,367줄, 파트너사 블록 18개 1,339줄, 이름이 같은 16쌍 중 5쌍만 같음, 파트너사에만 있는 파일은 MyBidContent 하나, 관리자에만 있는 파일 8개"],
        ["같은 트리의 AdditionalInfoContent, AdditionalManagerContent, SettlementContent, EstimateConsultationContent", "빈 값 표시, 공유 표시 문구, 정산 블록 148줄과 371줄, reLoad 와 eventReload, estimate 와 contract, 비교 단계 6 과 50"],
        ["고객 앱 저장소 커밋 698c9e6f, 26bd4fa9, 818f96a0, 0ab0433b, 2024-02-22", "관리자 블록 25개를 공용 폴더로 복사, 관리자 상세 화면 10개 전환, EventReference 이름 정리, EventMyBid 추가"],
        ["고객 앱 저장소 커밋 fa635b01, 2024-02-22", "파트너사 상세 화면 8개 전환, reLoad 를 eventReload 로, estimate 를 contract 로, 옛 폴더를 가져오는 화면 0개"],
        ["고객 앱 저장소 커밋 4e6b400d, 2024-02-22, 212be83b, 2024-02-23", "정산 블록의 isAdmin 분기와 파트너사 단추, 토스트와 확인 문구 분기, standardState"],
        ["고객 앱 저장소 커밋 0cc029a0, e00645cb, 2024-02-23", "옛 폴더 삭제, 파일 28개 2,423줄과 파일 33개 2,148줄"],
        ["고객 앱 저장소 커밋 b26e5e0f, 2024-03-04", "역할 확인을 User.checkUser() == RoleState.Admin 으로 바꿈"],
        ["고객 앱 저장소 커밋 4db51050, 2024-03-28, 제 마지막 커밋", "상세 화면 18개의 블록 목록, 공용 폴더 파일 27개"],
        ["고객 앱 저장소 커밋 cc060a9f, 713dd47a, f4b1791e, bc4142bb, 2024-02-26, 다른 개발자", "빈 값을 ‘-’ 로 보이게 한 수정, 공용 블록 파일에서만 고침"],
        ["고객 앱 저장소 커밋 f694c545 부터 e652bd4b 까지, 2024-03-18 부터 2024-03-26 까지, 다른 개발자", "고객 진행 사례 상세, 공용 블록 6개"],
        ["고객 앱 저장소 커밋 8f3bcb80, 9710c51b, 46d607c3, 2024-03-29, 다른 개발자", "관리자 취소 상세 블록 10개, 파트너사 지원 내역 상세와 취소 상세 블록 7개씩"],
        ["고객 앱 저장소 커밋 f28fdb02, 2025-05-15, 저장소 마지막 커밋", "공용 폴더 파일 27개, 새 파일 없음, 가져오는 화면 22개"],
        ["경력기술서 v3.1, EventPlus", "기간과 담당 범위. staleTime 과 invalidateQueries 서술은 저장소에서 확인되지 않아 쓰지 않음"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 staleTime 과 invalidateQueries 서술: 세 저장소의 이력에 없어서 뺌",
    "두 앱을 고객 앱 저장소로 옮긴 작업: 다른 개발자의 파일 이동 커밋과 함께 한 일이라 배경으로만 씀",
    "Event 접두어를 붙인 이유: 커밋과 주석에 적힌 이유가 없어 본문에 이유를 쓰지 않음",
    "합친 뒤의 정산 모달 문구 수정 같은 후속 수정: 주제와 달라서 뺌",
    "StateSynchronizeLayout: 처음 만든 건 본인이지만 다른 개발자가 여러 번 고쳐서 이 글의 주제로 쓰지 않음",
    "목록 정렬, 더블클릭 방지, resetQueries 호출: 이 글의 주제와 달라서 뺌",
  ],
};
