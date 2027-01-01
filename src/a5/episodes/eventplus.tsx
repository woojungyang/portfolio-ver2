// EventPlus: the resetQueries calls that never found a query. Every code line is quoted from the three repositories
// (read only): event-plus-admin 85b579b (2024-02-06, sidebar) and 07ac8a1 (02-14), event-plus-company f4ba892 (02-13),
// event-plus-customer ecadfb94 (02-27), bb3015ca (03-04), 94d3535d (03-05, another developer), 4c306945 (03-06),
// d41ec2a0 (03-13). The 32 calls were counted with git blame on event-plus-customer/src, and each filter was run
// through react-query 3.39.3 (the repository's own node_modules) findAll: 0 found. staleTime and invalidateQueries,
// which the career description mentions, are not in any of the three repositories, so this case does not use them.
import type { Episode } from "./EpisodeCase";
import { EventplusCache, EventplusTally } from "./eventplusCache";

export const eventplus: Episode = {
  slug: "eventplus",
  company: "허그소프트",
  name: "EventPlus",
  period: "2023.12.13 – 2024.02.22",
  title: ["resetQueries 32곳이", "찾은 캐시는 0개였다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js 13", "react-query 3", "axios", "SCSS", "CKEditor 5"],
  intro: [
    "담당자를 배정하자 의뢰 접수 목록에서 행사가 빠지고 목록 제목의 숫자도 줄었어요. 같은 화면 왼쪽 사이드바의 의뢰 접수 숫자는 그대로였어요.",
    "EventPlus 는 고객이 행사를 의뢰하면 파트너사가 입찰해서 맡아 진행하는 매칭 플랫폼이에요. 저는 슈퍼관리자와 파트너사 화면을 만들었어요. 행사는 의뢰 접수부터 정산 완료까지 열 단계를 거치고, 관리자 화면 사이드바에는 단계마다 행사 개수가 떠 있어요.",
    <>
      그때 저는 저장이 끝나면 <code>queryClient.resetQueries</code> 를 불렀어요. 지금 저장소에 그 호출이 32곳 남아 있고, 모두 제가 쓴 줄이에요. 이 글을 쓰면서 당시 key 를 같은 버전의 react-query 에
      넣어 보니, 32곳 모두 찾은 캐시가 0개였어요.
    </>,
  ],
  blocks: [
    { t: "act", n: 1, title: "목록은 바뀌었고, 사이드바는 그대로였어요", log: "담당자 배정 뒤에 목록만 다시 가져왔어요. 사이드바 숫자는 새로고침해야 맞았어요." },
    { t: "demo", wide: true, el: <EventplusCache /> },
    { t: "p", c: "데모의 2월 27일 코드는 당시 담당자 배정 함수 그대로예요. 배정 요청을 보낸 뒤 두 줄을 불렀어요." },
    {
      t: "code",
      title: "담당자 배정 함수, 2월 27일",
      src: "ModalAssignManager.js",
      lines: [
        { t: "await patchAdminEvent.mutate({" },
        { t: "  data: { … }" },
        { t: "})" },
        { t: "toast('담당자 배정 완료')" },
        { t: "queryClient.resetQueries('events')", m: "hit" },
        { t: "eventReLoad()", m: "hit" },
        { t: "setVisible(false)" },
      ],
      cap: "data 객체는 줄이고, 주석으로 남은 한 줄은 뺐어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>eventReLoad</code> 는 목록 페이지가 넘겨 준 <code>refetch</code> 예요. 목록은 이 줄로 다시 가져와서 배정한 행사가 빠지고 제목의 숫자도 줄었어요. 사이드바 숫자도 같은 API 에서 오지만, 캐시에서는
          목록과 다른 query 였어요.
        </>
      ),
    },
    {
      t: "code",
      title: "사이드바와 QueryClient 기본값",
      src: "Navigation.js 외 1",
      lines: [
        { t: "// 사이드바: 레이아웃 안에 있어요" },
        { t: "const [state, setState] =" },
        { t: "  useState(EventState.CanceledContract)" },
        { t: "const { body: events } =" },
        { t: "  useAdminEventsQuery({" },
        { t: "    state, limit: 1, offset: 1" },
        { t: "  })" },
        { t: "// 메뉴를 누를 때만 state 가 바뀌어요", m: "hit" },
        { t: "onClick={() => {" },
        { t: "  router.push(naviItem?.path || '/')" },
        { t: "  setState(naviItem.state)" },
        { t: "}}" },
        { t: "" },
        { t: "// QueryClient 기본값" },
        { t: "queries: {" },
        { t: "  retry: 0," },
        { t: "  refetchOnWindowFocus: false", m: "hit" },
        { t: "}" },
      ],
      cap: "2월 6일 관리자 앱의 사이드바와 첫 커밋부터 있던 QueryClient 설정이에요. 줄을 나누고 isLoading 과 마크업은 뺐어요.",
    },
    {
      t: "p",
      c: (
        <>
          배정 뒤에는 사이드바 query 를 다시 가져오게 하는 계기가 없었어요. 사이드바는 레이아웃 안에 있어서 페이지를 옮겨도 다시 마운트되지 않아요. 창으로 돌아올 때 다시 가져오는 기능은 QueryClient
          기본값에서 꺼져 있었어요. key 의 <code>state</code> 는 메뉴를 누를 때만 바뀌는데, 담당자 배정은 메뉴를 누르지 않아요. 새로고침하면 레이아웃부터 다시 마운트되니 그때 숫자가 맞았어요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          남은 방법은 코드에서 그 query 를 직접 부르는 것뿐이었어요. 배정 뒤의 <code>resetQueries('events')</code> 는 이 화면에만 있던 줄이 아니었어요.
        </>
      ),
    },

    { t: "act", n: 2, title: "저장할 때마다 resetQueries 와 refetch 를 함께 불렀어요", log: "2월 13일 파트너사 화면에서 시작한 두 줄이 저장하는 화면마다 들어갔어요." },
    {
      t: "p",
      c: (
        <>
          처음 쓴 곳은 2월 13일, 파트너사 앱의 미팅 진행 상세예요. 상세 조회에 <code>queryKey: 'event'</code> 를 붙이고, 코멘트를 저장한 뒤 <code>resetQueries('event')</code> 와 <code>reLoad</code> 를
          차례로 불렀어요. <code>reLoad</code> 는 페이지가 넘긴 <code>refetch</code> 예요.
        </>
      ),
    },
    {
      t: "diff",
      title: "미팅 진행 상세의 코멘트 저장, 2월 13일",
      labels: ["수정 전", "2월 13일"],
      before: [
        { t: "const { body: event, refetch } =" },
        { t: "  useCompanyEventQuery(eventId, {}, {" },
        { t: "    enabled: !!eventId" },
        { t: "" },
        { t: "  })" },
        { t: "await patchMeetingInformation" },
        { t: "  .mutateAsync({ data: { memo: memo } })" },
        { t: "" },
        { t: "reLoad?.()" },
      ],
      after: [
        { t: "const { body: event, refetch } =" },
        { t: "  useCompanyEventQuery(eventId, {}, {" },
        { t: "    enabled: !!eventId," },
        { t: "    queryKey: 'event'", m: "add" },
        { t: "  })" },
        { t: "await companyMeeting" },
        { t: "  .mutateAsync({ data: { memo: memo } })" },
        { t: "queryClient.resetQueries('event')", m: "add" },
        { t: "reLoad?.()" },
      ],
      cap: "페이지의 상세 조회와 코멘트 컴포넌트의 저장 함수를 한 화면에 모았어요. 줄을 나누고 isLoading 은 뺐어요. 저장 함수의 이름만 바뀐 줄도 있어요.",
    },
    {
      t: "p",
      c: "다음 날 관리자 앱의 추가 행사 정보 저장에도 같은 두 줄을 넣었어요. 2월 21일에는 관리자와 파트너사 앱을 고객 앱 저장소로 합쳤어요. 2월 27일과 3월 4일 커밋은 제목에 ‘새로고침 이슈 수정’이 들어 있어요. 2월 27일 커밋은 앞에서 본 담당자 배정에, 3월 4일 커밋은 계약서 첨부 뒤에 같은 모양을 넣었어요.",
    },
    { t: "p", c: "저장한 뒤 목록과 상세는 바뀌었어요. 이 두 줄은 저장하는 화면마다 들어가서, 지금 저장소에 resetQueries 가 32곳 남아 있어요. 두 줄 가운데 어느 쪽이 화면을 바꿨는지는 key 를 보면 알 수 있어요." },

    { t: "act", n: 3, title: "resetQueries 는 한 번도 query 를 찾지 못했어요", log: "필터는 key 를 0번 칸부터 비교하는데, 이름은 마지막 칸에 붙어 있었어요." },
    { t: "p", c: "조회 훅은 모두 useHttpQuery 를 거쳐요. key 는 이 함수가 만들어요." },
    {
      t: "code",
      title: "모든 조회 훅이 거치는 key 생성",
      src: "useHttpQuery.js",
      lines: [
        { t: "export default function useHttpQuery(" },
        { t: "  url, config = {}," },
        { t: "  options = {}, client = Axios" },
        { t: ") {" },
        { t: "  const { queryKey, ...otherOptions } =" },
        { t: "    options;" },
        { t: "  const extraQueryKey =" },
        { t: "    wrapArray(queryKey);" },
        { t: "  …" },
        { t: "  const queryResult = useQuery(" },
        { t: "    [url, config, ...extraQueryKey],", m: "hit" },
        { t: "    otherOptions" },
        { t: "  );" },
      ],
      cap: "2023년 12월 첫 커밋부터 있던 함수예요. 줄을 나누고 가운데 몇 줄은 줄였어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>queryKey</code> 로 넘긴 이름은 key 의 마지막 칸에 붙어요. 행사 12번의 미팅 진행 상세는 <code>['/api/v1/company/events/12', {"{ params: {} }"}, 'event']</code>, 의뢰 접수 목록은{" "}
          <code>['/api/v1/admin/events', {"{ params }"}, 'events']</code> 예요. 0번 칸은 언제나 URL 이에요. <code>resetQueries</code> 에 넘긴 <code>'events'</code> 는 <code>['events']</code> 로 바뀌고, 캐시의
          key 와 이렇게 비교돼요.
        </>
      ),
    },
    {
      t: "code",
      title: "react-query 3.39.3 의 key 비교",
      src: "lib/core/utils.js",
      lines: [
        { t: "function partialMatchKey(a, b) {" },
        { t: "  return partialDeepEqual(" },
        { t: "    ensureQueryKeyArray(a)," },
        { t: "    ensureQueryKeyArray(b));" },
        { t: "}" },
        { t: "// a 는 캐시의 key, b 는 필터" },
        { t: "function partialDeepEqual(a, b) {" },
        { t: "  if (a === b) {" },
        { t: "    return true;" },
        { t: "  }" },
        { t: "  …" },
        { t: "  return !Object.keys(b).some(" },
        { t: "    function (key) {" },
        { t: "      return !partialDeepEqual(" },
        { t: "        a[key], b[key]);", m: "hit" },
        { t: "    });" },
        { t: "}" },
      ],
      cap: "줄을 나누고 타입을 확인하는 줄은 줄였어요. 주석은 제가 붙였어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>Object.keys(['events'])</code> 는 <code>['0']</code> 이라서, 필터는 캐시 key 의 0번 칸과만 비교돼요. 0번 칸이 URL 인 key 는 하나도 맞지 않아요. 목록 key 의 2번 칸에 <code>'events'</code> 가
          있어도 그 칸은 비교하지 않아요. 지금 저장소의 32곳을 모두 같은 방식으로 돌려 봤어요.
        </>
      ),
    },
    { t: "demo", el: <EventplusTally /> },
    {
      t: "p",
      c: (
        <>
          32곳 모두 0개였어요. 앞에서 본 두 화면을 바꾼 건 바로 다음 줄의 <code>refetch</code> 였어요. <code>refetch</code> 는 그 컴포넌트가 쓰는 query 하나를 key 비교 없이 다시 가져와요. 목록 화면에서는
          목록이, 상세 화면에서는 상세가 바뀌었고, 사이드바 query 는 어느 줄도 부르지 않았어요.
        </>
      ),
    },
    { t: "h2", c: "3월 5일, 이름으로 시작하는 key" },
    {
      t: "p",
      c: (
        <>
          사이드바는 3월 5일에 다른 개발자가 고쳤어요. 커밋 제목은 ‘관리자 사이드바동기화’예요. 개수 조회를 useHttpQuery 대신 <code>useQuery</code> 로 바로 부르면서 key 를{" "}
          <code>['adminEventCount', state]</code> 로 바꿨어요. 경로가 바뀌면 <code>state</code> 를 맞추는 코드와, 세금계산서 발급 뒤 이 key 를 다시 가져오는 줄도 같은 커밋에 있어요.
        </>
      ),
    },
    {
      t: "code",
      title: "사이드바 개수 조회, 3월 5일 (다른 개발자)",
      src: "Navigation.js",
      lines: [
        { t: "const { data: events, isLoading } =" },
        { t: "  useQuery(" },
        { t: "    ['adminEventCount', state],", m: "hit" },
        { t: "    async () => {" },
        { t: "      const res = await axios.get(" },
        { t: "        `…/api/v1/admin/events`, {" },
        { t: "          …" },
        { t: "          params: {" },
        { t: "            state: state || …," },
        { t: "            limit: 1, offset: 1" },
        { t: "          }" },
        { t: "        })" },
        { t: "      return res?.data" },
        { t: "    }," },
        { t: "    …" },
        { t: "  )" },
      ],
      cap: "줄을 나누고 주소 앞부분, 요청 헤더, 옵션은 줄였어요.",
    },
    { t: "p", c: "다음 날 담당자 배정 함수에 이 key 를 부르는 줄을 더했어요." },
    {
      t: "diff",
      title: "담당자 배정 뒤, 3월 6일",
      labels: ["수정 전", "3월 6일"],
      before: [
        { t: "toast('담당자 배정 완료')" },
        { t: "queryClient.resetQueries('events')" },
        { t: "" },
        { t: "" },
        { t: "// queryClient.removeQueries('events')" },
        { t: "eventReLoad()" },
      ],
      after: [
        { t: "toast('담당자 배정 완료')" },
        { t: "queryClient.resetQueries('events')" },
        { t: "queryClient.refetchQueries(", m: "add" },
        { t: "  ['adminEventCount'])", m: "add" },
        { t: "// queryClient.removeQueries('events')" },
        { t: "eventReLoad()" },
      ],
      cap: "더한 한 줄을 둘로 나눠 적었어요.",
    },
    {
      t: "p",
      c: (
        <>
          필터 <code>['adminEventCount']</code> 의 0번 칸이 사이드바 key 의 0번 칸과 같아서, 이 줄은 사이드바 query 를 찾아 다시 가져와요. 데모의 3월 6일 코드가 이 상태예요. 같은 함수의{" "}
          <code>resetQueries('events')</code> 는 여전히 0개를 찾아요.
        </>
      ),
    },
    { t: "p", c: "3월 13일에 알림 배지를 만들 때는 처음부터 이름을 0번 칸에 두었어요." },

    { t: "act", n: 4, title: "알림 배지는 이름이 0번 칸인 key 로 만들었어요", log: "알림 목록을 가져오면 배지 key 를 다시 가져오게 했고, 32곳은 그대로 남았어요." },
    {
      t: "p",
      c: (
        <>
          파트너사 앱 내비게이션의 알림 아이콘에 새 알림 개수를 띄우면서 개수 조회 key 를 <code>['headerNotifications']</code> 로 정했어요. 알림 페이지는 알림 목록을 가져오면 <code>onSuccess</code> 에서 이 key 를 다시
          가져와요. 고객 화면의 알림 페이지도 같은 모양이에요.
        </>
      ),
    },
    {
      t: "code",
      title: "알림 배지, 3월 13일",
      src: "Navigation.js 외 1",
      lines: [
        { t: "// 내비게이션의 알림 배지" },
        { t: "const notificationsQuery = useQuery(" },
        { t: "  ['headerNotifications'],", m: "hit" },
        { t: "  async () => { … }," },
        { t: "  { enabled: … }" },
        { t: ")" },
        { t: "" },
        { t: "// 알림 페이지" },
        { t: "useNotificationsQuery(" },
        { t: "  { role: RoleState.Company," },
        { t: "    read: true, offset, limit }," },
        { t: "  {" },
        { t: "    enabled: …," },
        { t: "    onSuccess: res => {" },
        { t: "      queryClient.refetchQueries(" },
        { t: "        'headerNotifications')", m: "hit" },
        { t: "    }" },
        { t: "  }" },
        { t: ")" },
      ],
      cap: "요청 함수, 조건, 결과를 받는 변수는 줄이고 줄을 나눴어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>'headerNotifications'</code> 도 <code>['headerNotifications']</code> 로 바뀌어 key 의 0번 칸과 비교되고, 같아서 찾혀요. 이름이 0번 칸에 있는 key 는 이 저장소에 사이드바와 알림 배지
          둘뿐이에요. 사이드바 key 는 다른 개발자가 바꿨고, 저는 그 key 를 부르는 한 줄과 알림 배지를 만들었어요.
        </>
      ),
    },
    { t: "h2", c: "남은 코드" },
    {
      t: "causes",
      items: [
        <>
          <b>resetQueries 32곳은 지금도 아무 query 도 찾지 않아요.</b> 지워도 화면 동작은 같아요. 화면을 바꾸는 건 다음 줄의 refetch 예요.
        </>,
        <>
          <b>useHttpQuery 의 0번 칸은 그대로 URL 이에요.</b> queryKey 로 붙인 이름은 마지막 칸에 가서, 이름으로 여러 query 를 한 번에 찾을 수 없어요.
        </>,
        <>
          <b>담당자 배정의 await 은 응답을 기다리지 않아요.</b> 코드는 <code>await patchAdminEvent.mutate(...)</code> 인데, react-query 3 의 <code>mutate</code> 는 <code>undefined</code> 를 돌려줘요.
          그래서 다음 줄의 refetch 들은 PATCH 응답이 오기 전에 나가요. 요청이 실패해도 오류는 라이브러리 안에서 버려져서, catch 대신 ‘담당자 배정 완료’ 토스트가 떠요. 2월 13일 코드처럼{" "}
          <code>mutateAsync</code> 를 써야 응답을 기다리고 실패를 catch 로 받아요.
        </>,
      ],
    },
    {
      t: "p",
      c: (
        <>
          지금 다시 만든다면 useHttpQuery 가 이름을 0번 칸에 받게 하겠어요. key 가 <code>['event', url, config]</code> 순서가 되면 32곳이 이름으로 query 를 찾아요. 호출도{" "}
          <code>invalidateQueries</code> 로 바꾸겠어요. <code>resetQueries</code> 는 찾은 query 의 데이터를 비우고 다시 가져와서 화면이 로딩 상태로 돌아가고, <code>invalidateQueries</code> 는 데이터를
          둔 채 다시 가져와요.
        </>
      ),
    },
    { t: "quote", c: "무효화 필터는 key 를 0번 칸부터 비교한다. 함께 찾을 이름은 0번 칸에 둔다." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["고객 앱 저장소 git blame", "resetQueries 32곳 모두 본인 줄: 'event' 22, 'events' 8, 'reference' 1, 'references' 1"],
        ["react-query 3.39.3 lib/core/utils.js 251-271행", "partialMatchKey, partialDeepEqual: 필터의 칸마다 key 의 같은 칸과 비교"],
        ["react-query 3.39.3 lib/react/useMutation.js 56-58행", "mutate 는 오류를 noop 으로 버리고 undefined 를 돌려줌"],
        ["src/hooks/query/useHttpQuery.js", "useQuery([url, config, ...extraQueryKey])"],
        ["src/layouts/providers/queryClient.js", "retry: 0, refetchOnWindowFocus: false"],
        ["관리자 앱 커밋 85b579b, 2024-02-06", "사이드바 개수 useAdminEventsQuery({ state, limit: 1, offset: 1 })"],
        ["파트너사 앱 커밋 f4ba892, 2024-02-13", "queryKey: 'event', 저장 뒤 resetQueries('event') 와 reLoad"],
        ["관리자 앱 커밋 07ac8a1, 2024-02-14", "추가 행사 정보 저장 뒤 resetQueries('event') 와 eventReload"],
        ["고객 앱 커밋 ecadfb94, 2024-02-27", "담당자 배정 뒤 resetQueries('events') 와 eventReLoad()"],
        ["고객 앱 커밋 bb3015ca, 2024-03-04", "계약서 첨부 뒤 resetQueries('events') 와 eventReload"],
        ["고객 앱 커밋 94d3535d, 2024-03-05", "다른 개발자: 사이드바 key ['adminEventCount', state]"],
        ["고객 앱 커밋 4c306945, 2024-03-06", "담당자 배정 뒤 refetchQueries(['adminEventCount'])"],
        ["고객 앱 커밋 d41ec2a0, 2024-03-13", "알림 배지 key ['headerNotifications'] 와 refetchQueries"],
        ["경력기술서 v3.1, EventPlus", "문제 상황과 개발 파트. staleTime 과 invalidateQueries 서술은 저장소에서 확인되지 않아 쓰지 않음"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 staleTime 0 과 invalidateQueries 해결 서술: 세 저장소의 소스 이력에 없어서 뺌",
    "단계를 key 에 넣은 사이드바 key 와 경로 동기화: 다른 개발자 커밋이라 본인 일로 쓰지 않음",
    "시나리오 테스트와 팀 공유: 근거 자료가 없어서 뺌",
    "정렬 key, StateSynchronizeLayout, 더블클릭 방지: 캐시 주제가 아니라 뺌",
  ],
};
