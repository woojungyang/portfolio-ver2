// EventPlus: "Cache 이슈의 흑막은 URL?" (경력기술서 v3.1). The sidebar's per-stage counts stayed the same after a stage
// change because every query key started with the URL; a key that starts with the name of the data found it.
// Story (the 1fef5c8 version's topic and acts, facts re-checked): act 1 the list came back and the sidebar did not,
// act 2 staleTime only marks a query stale and the sidebar had no trigger, act 3 the name filters compared slot 0 and
// slot 0 was the URL, act 4 a key starting with the data name ('adminEventCount', another developer) was found by the
// author's one line, and the author built the notification badge the same way.
// Sources, all read only; "author" means git %an woojungyang:
//   event-plus-admin 85b579b (2024-02-06, author): sidebar count useAdminEventsQuery({ state, limit: 1, offset: 1 }).
//   event-plus-customer: useHttpQuery.js useQuery([url, config, ...extraQueryKey]) (in the first setup commit of all three
//     repositories); queryClient.js refetchOnWindowFocus: false; VerticalLayout.js + _app.js getLayout (the sidebar sits in
//     the layout that wraps every page); confirmed-request/index.js (queryKey 'events', stateCount in the title,
//     eventReLoad={refetch}); ecadfb94 (2024-02-27, author) resetQueries('events') + eventReLoad() after assigning;
//     git log -S resetQueries: every commit that added one is the author's, the one other-developer commit (343f7894)
//     removed two; 32 calls in src today, filters 'event', 'events', 'reference', 'references'; the only keys whose slot 0
//     is a name are ['adminEventCount', state] and ['headerNotifications'].
//     94d3535d (2024-03-05, another developer) sidebar key ['adminEventCount', state], state follows the path,
//     refetchQueries after the tax invoice; 4c306945 (2024-03-06, author) refetchQueries(['adminEventCount']) after
//     assigning; d41ec2a0 (2024-03-13, author) ['headerNotifications'] badge and refetchQueries in the alarm pages.
//   react-query 3.39.3 (the repository's node_modules): queryObserver.js 547-566 (staleTime is read only by isStale),
//     utils.js 251-271 (partialMatchKey from slot 0), useMutation.js 56-58 (mutate returns nothing), queryClient.js 131-194.
// Not in any repository, so not told as the author's work: the staleTime 0 attempt (told as a thought), invalidateQueries,
// and redefining the key convention (the sidebar key change is another developer's commit).
import type { Episode } from "./EpisodeCase";
import { EventplusCache } from "./eventplusCache";

export const eventplus: Episode = {
  slug: "eventplus",
  company: "허그소프트",
  name: "EventPlus",
  period: "2023.12.13 – 2024.02.22",
  title: ["staleTime: 0 은", "다시 가져오라는 뜻이 아니었다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js 13", "react-query 3", "axios", "SCSS", "CKEditor 5"],
  about: "EventPlus 는 고객이 행사를 의뢰하면 파트너사가 입찰해서 맡아 진행하는 매칭 플랫폼이에요. 저는 슈퍼관리자와 파트너사 화면을 만들었어요. 행사는 의뢰 접수부터 정산 완료까지 열 단계를 거치고, 단계마다 목록 화면과 상세 화면이 따로 있어요.",
  intro: [
    "행사를 다음 단계로 넘겼는데, 사이드바의 숫자가 움직이지 않았어요. 관리자 화면 왼쪽 사이드바에는 단계마다 행사 개수가 떠 있는데, 의뢰 접수 목록에서 담당자를 배정해 행사를 구체화 진행으로 넘긴 뒤에도 두 단계의 숫자가 그대로였어요.",
    "원인은 query key 의 첫 칸에 들어 있던 URL 이었어요. 저장할 때마다 이름을 넘겨 resetQueries 를 불렀지만, 첫 칸이 주소인 key 는 그 이름으로 하나도 찾히지 않았어요. 다른 개발자가 사이드바 개수의 key 를 ‘adminEventCount’ 라는 데이터 이름으로 시작하게 바꾸자, 제가 담당자 배정 함수에 넣은 한 줄이 그 이름으로 사이드바 개수를 찾아 다시 요청했어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "목록은 다시 가져왔고, 사이드바는 그대로였어요", log: "배정 뒤에 부른 refetch 는 목록 query 하나만 다시 가져왔어요." },
    { t: "demo", wide: true, el: <EventplusCache /> },
    {
      t: "p",
      c: "데모의 ‘당시 코드’ 는 담당자 배정 함수가 배정 요청 뒤에 부르던 두 줄을 그대로 돌려요. 목록 제목의 숫자와 사이드바의 숫자는 같은 API 가 돌려주는 stateCount 에서 와요. 그런데 캐시에서는 둘이 서로 다른 query 였어요.",
    },
    {
      t: "code",
      title: "의뢰 접수 목록과 사이드바",
      src: "confirmed-request/index.js 외 1",
      lines: [
        { t: "// 의뢰 접수 목록 화면" },
        { t: "const { body: events, refetch } =" },
        { t: "  useAdminEventsQuery(" },
        { t: "    { state, type, search, limit, offset, orderBy }," },
        { t: "    { queryKey: 'events' })" },
        { t: "subTitle={`의뢰 접수 (${formatNumber(" },
        { t: "  events?.stateCount?.confirmedRequest)})`}", m: "hit" },
        { t: "<ModalAssignManager … eventReLoad={refetch} />", m: "hit" },
        { t: "" },
        { t: "// 사이드바: 모든 관리자 화면을 감싸는 레이아웃 안에 있어요" },
        { t: "const [state, setState] =" },
        { t: "  useState(EventState.CanceledContract)" },
        { t: "const { body: events } = useAdminEventsQuery({" },
        { t: "  state: state || EventState.CanceledContract," },
        { t: "  limit: 1, offset: 1" },
        { t: "})" },
        { t: "<span>{events?.stateCount?.[naviItem.count]}</span>", m: "hit" },
      ],
      cap: "사이드바는 다른 개발자가 고치기 전 코드이고, 처음 만든 건 제 커밋이에요. 줄을 나누고 마크업과 쓰지 않는 변수는 줄였어요.",
    },
    {
      t: "p",
      c: (
        <>
          두 query 는 URL 이 같고 params 가 달라서 캐시에 따로 저장돼요. 배정 뒤에 부른 <code>eventReLoad</code> 는 목록 화면이 넘긴 <code>refetch</code> 라서, 목록 query 하나만 다시 가져왔어요.
          사이드바 query 를 부르는 줄은 없었어요.
        </>
      ),
    },

    { t: "act", n: 2, title: "캐시가 너무 오래 남는 줄 알았어요", log: "staleTime 을 의심했고, 저장이 끝나면 resetQueries 와 refetch 를 함께 불렀어요." },
    { t: "p", c: "처음엔 캐시가 너무 오래 남는다고 봤어요. staleTime 을 0 으로 두면 매번 새로 가져올 거라고 생각했어요." },
    {
      t: "p",
      c: "react-query 코드를 읽고 나서 그게 오해라는 걸 알았어요. staleTime 은 데이터가 stale 인지 가르는 데만 쓰여요. stale 인 query 를 실제로 다시 요청하는 건 정해진 계기가 있을 때뿐이에요.",
    },
    {
      t: "code",
      title: "react-query 3.39.3 이 staleTime 을 읽는 곳",
      src: "lib/core/queryObserver.js",
      lines: [
        { t: "function shouldFetchOn(query, options, field) {" },
        { t: "  if (options.enabled !== false) {" },
        { t: "    var value = typeof field === 'function'" },
        { t: "      ? field(query) : field;" },
        { t: "    return value === 'always' ||" },
        { t: "      value !== false && isStale(query, options);", m: "hit" },
        { t: "  }" },
        { t: "  return false;" },
        { t: "}" },
        { t: "" },
        { t: "function isStale(query, options) {" },
        { t: "  return query.isStaleByTime(options.staleTime);", m: "hit" },
        { t: "}" },
      ],
      cap: "staleTime 은 isStale 안에서만 읽혀요. isStale 은 마운트, key 변경, 창 포커스, 재연결 때 다시 요청할지 정하는 데 쓰여요. 줄을 나눴어요.",
    },
    { t: "h3", c: "stale query 를 다시 요청하는 계기와 사이드바" },
    {
      t: "lessons",
      items: [
        ["그 key 를 쓰는 컴포넌트가 마운트될 때", <>사이드바는 모든 관리자 화면을 감싸는 레이아웃 안에 있어서, 페이지를 옮겨도 다시 마운트되지 않았어요. <b>✗</b></>],
        ["query 의 key 가 바뀔 때", <>사이드바 key 의 <code>state</code> 는 사이드바 메뉴를 누를 때만 바뀌었어요. 담당자 배정은 메뉴를 누르지 않아요. <b>✗</b></>],
        ["창에 다시 포커스가 갈 때", <>QueryClient 기본값이 <code>refetchOnWindowFocus: false</code> 였어요. <b>✗</b></>],
        ["네트워크가 다시 연결될 때", <>배정하는 동안에는 일어나지 않아요. <b>✗</b></>],
        ["refetchInterval 주기가 돌아올 때", <>사이드바 query 에는 주기를 정하지 않았어요. <b>✗</b></>],
        ["코드에서 그 query 를 직접 부를 때", <>배정 뒤에 부른 건 목록의 <code>refetch</code> 와 <code>resetQueries('events')</code> 였어요.</>],
      ],
    },
    {
      t: "p",
      c: "새로고침하면 레이아웃부터 다시 마운트되니 그때는 숫자가 맞았어요. 같은 화면에 머무는 동안 사이드바를 다시 요청하게 할 방법은 마지막 줄, 코드에서 그 query 를 직접 부르는 것뿐이었어요.",
    },
    {
      t: "p",
      c: "제가 담당자 배정 뒤에 넣은 코드는 resetQueries 와 refetch 두 줄이었어요.",
    },
    {
      t: "diff",
      title: "담당자 배정 함수",
      labels: ["수정 전", "수정 뒤"],
      before: [
        { t: "toast('담당자 배정 완료')" },
        { t: "" },
        { t: "eventReLoad?.()", m: "del" },
        { t: "router.push('/admin/events/confirmed-request')", m: "del" },
        { t: "setVisible(false)" },
      ],
      after: [
        { t: "toast('담당자 배정 완료')" },
        { t: "queryClient.resetQueries('events')", m: "add" },
        { t: "eventReLoad()", m: "add" },
        { t: "// router.push('/admin/events/confirmed-request')", m: "add" },
        { t: "setVisible(false)" },
      ],
      cap: "커밋 제목에 ‘새로고침 이슈 수정’ 이 들어간 제 커밋이에요.",
    },
    {
      t: "p",
      c: (
        <>
          저장하는 화면마다 같은 두 줄을 넣어서, 지금 저장소에 <code>resetQueries</code> 가 32곳 있어요. 이 줄을 넣은 커밋은 모두 제 커밋이에요. 두 줄 가운데 어느 쪽이 실제로 query 를 찾는지는 key
          를 보면 알 수 있어요.
        </>
      ),
    },

    { t: "act", n: 3, title: "이름을 넘겼지만, key 의 첫 칸은 URL 이었어요", log: "필터는 key 를 0번 칸부터 비교하는데, 이름은 마지막 칸에 들어 있었어요." },
    { t: "p", c: "조회 훅은 모두 useHttpQuery 를 거쳐요. key 는 이 함수가 만들어요." },
    {
      t: "code",
      title: "모든 조회 훅이 거치는 key 생성",
      src: "useHttpQuery.js",
      lines: [
        { t: "export default function useHttpQuery(" },
        { t: "  url, config = {}, options = {}, client = Axios" },
        { t: ") {" },
        { t: "  const { queryKey, ...otherOptions } = options;" },
        { t: "  const extraQueryKey = wrapArray(queryKey);" },
        { t: "  …" },
        { t: "  const queryResult = useQuery(" },
        { t: "    [url, config, ...extraQueryKey], otherOptions);", m: "hit" },
        { t: "  …" },
        { t: "}" },
      ],
      cap: "프로젝트 처음부터 있던 함수예요. 줄을 나누고 타입 주석과 가운데 몇 줄은 줄였어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>queryKey</code> 로 넘긴 이름은 key 의 마지막 칸에 들어가요. 의뢰 접수 목록의 key 는 <code>['/api/v1/admin/events', {"{ params }"}, 'events']</code>, 사이드바의 key 는{" "}
          <code>['/api/v1/admin/events', {"{ params }"}]</code> 예요. 0번 칸은 언제나 URL 이에요. <code>resetQueries('events')</code> 에 넘긴 <code>'events'</code> 는 <code>['events']</code> 로
          바뀌어서 캐시의 key 와 이렇게 비교돼요.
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
        { t: "    ensureQueryKeyArray(a), ensureQueryKeyArray(b));" },
        { t: "}" },
        { t: "// a 는 캐시의 key, b 는 필터" },
        { t: "function partialDeepEqual(a, b) {" },
        { t: "  if (a === b) return true;" },
        { t: "  …" },
        { t: "  return !Object.keys(b).some(function (key) {" },
        { t: "    return !partialDeepEqual(a[key], b[key]);", m: "hit" },
        { t: "  });" },
        { t: "}" },
      ],
      cap: "줄을 나누고 타입을 확인하는 줄은 줄였어요. 주석은 제가 붙였어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>Object.keys(['events'])</code> 는 <code>['0']</code> 이라서, 필터는 캐시 key 의 0번 칸하고만 비교돼요. 0번 칸이 URL 인 key 는 하나도 맞지 않아요. 목록 key 의 2번 칸에{" "}
          <code>'events'</code> 가 있어도 그 칸은 비교하지 않아요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          32곳의 필터는 <code>'event'</code>, <code>'events'</code>, <code>'reference'</code>, <code>'references'</code> 네 가지인데, 0번 칸이 이 이름인 key 는 저장소에 없어요. 그래서 32곳 모두 찾는
          query 가 0개예요. 목록을 다시 가져온 건 바로 다음 줄의 <code>refetch</code> 였어요.
        </>
      ),
    },
    {
      t: "p",
      c: "사이드바 key 에는 이름조차 없었어요. 행사의 단계가 바뀔 때 같이 바뀌는 데이터는 단계별 개수인데, key 에는 그 데이터를 가리키는 말이 없고 주소와 params 만 있었어요. 같은 URL 을 쓰는 단계별 목록 화면이 여럿이라, 주소로 부르면 단계별 개수 하나만 골라 부를 수도 없었어요.",
    },

    { t: "act", n: 4, title: "데이터 이름으로 시작하는 key 가 사이드바를 찾았어요", log: "사이드바 key 가 ‘adminEventCount’ 로 시작하게 바뀌었고, 저는 배정 함수와 알림 배지에서 이름으로 key 를 불렀어요." },
    {
      t: "p",
      c: (
        <>
          사이드바는 다른 개발자가 고쳤어요. 커밋 제목은 ‘관리자 사이드바동기화’ 예요. 개수 조회를 useHttpQuery 대신 <code>useQuery</code> 로 바로 부르면서 key 를 <code>['adminEventCount', state]</code> 로
          바꿨어요. 같은 커밋에는 경로가 바뀌면 <code>state</code> 를 그 단계로 맞추는 코드와, 세금계산서 발급 뒤 이 key 를 다시 요청하는 줄도 있어요.
        </>
      ),
    },
    {
      t: "code",
      title: "사이드바 개수 조회 (다른 개발자)",
      src: "Navigation.js",
      lines: [
        { t: "const { data: events, isLoading } = useQuery(" },
        { t: "  ['adminEventCount', state],", m: "hit" },
        { t: "  async () => {" },
        { t: "    const res = await axios.get(`…/api/v1/admin/events`, {" },
        { t: "      …" },
        { t: "      params: { state: state || EventState.CanceledContract," },
        { t: "                limit: 1, offset: 1 }" },
        { t: "    })" },
        { t: "    return res?.data" },
        { t: "  }," },
        { t: "  …" },
        { t: ")" },
        { t: "" },
        { t: "// 경로가 바뀌면 그 경로의 단계로 state 를 맞춰요" },
        { t: "useEffect(() => { … setState(e?.state) … }, [currentPath])", m: "hit" },
      ],
      cap: "줄을 나누고 주소 앞부분, 요청 헤더, 옵션, 경로를 찾는 부분은 줄였어요. 주석은 제가 붙였어요.",
    },
    {
      t: "p",
      c: (
        <>
          이 key 의 0번 칸은 주소가 아니라 사이드바의 단계별 개수를 가리키는 데이터 이름이에요. 행사의 단계를 바꾸는 화면이면 어디서든 이 이름 하나로 사이드바를 부를 수 있어요. 경로가 바뀌면{" "}
          <code>state</code> 가 바뀌어 key 도 바뀌니, 다른 단계의 화면으로 옮길 때도 사이드바가 다시 요청해요.
        </>
      ),
    },
    { t: "p", c: "저는 담당자 배정 함수에 이 이름을 부르는 줄을 더했어요." },
    {
      t: "diff",
      title: "담당자 배정 함수",
      labels: ["수정 전", "수정 뒤"],
      before: [
        { t: "toast('담당자 배정 완료')" },
        { t: "queryClient.resetQueries('events')" },
        { t: "" },
        { t: "// queryClient.removeQueries('events')" },
        { t: "eventReLoad()" },
      ],
      after: [
        { t: "toast('담당자 배정 완료')" },
        { t: "queryClient.resetQueries('events')" },
        { t: "queryClient.refetchQueries(['adminEventCount'])", m: "add" },
        { t: "// queryClient.removeQueries('events')" },
        { t: "eventReLoad()" },
      ],
    },
    {
      t: "p",
      c: (
        <>
          필터 <code>['adminEventCount']</code> 의 0번 칸이 사이드바 key 의 0번 칸과 같아서, 이 줄은 사이드바 query 를 찾아 다시 요청해요. 데모의 ‘바뀐 코드’ 가 이 상태예요. 같은 함수의{" "}
          <code>resetQueries('events')</code> 는 여전히 0개를 찾아요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          알림 배지를 만들 때는 처음부터 이름을 0번 칸에 두었어요. 파트너사와 고객 화면의 내비게이션에 새 알림 수를 띄우면서 key 를 <code>['headerNotifications']</code> 로 정했고, 알림 페이지가 알림 목록을
          받으면 <code>onSuccess</code> 에서 이 key 를 다시 요청하게 했어요.
        </>
      ),
    },
    {
      t: "code",
      title: "알림 배지",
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
        { t: "  { role: RoleState.Company, read: true, offset, limit }," },
        { t: "  {" },
        { t: "    enabled: …," },
        { t: "    onSuccess: res => {" },
        { t: "      queryClient.refetchQueries('headerNotifications')", m: "hit" },
        { t: "    }" },
        { t: "  }" },
        { t: ")" },
      ],
      cap: "요청 함수와 조건, 결과를 받는 변수는 줄이고 줄을 나눴어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>'headerNotifications'</code> 도 <code>['headerNotifications']</code> 로 바뀌어 key 의 0번 칸과 비교되고, 같아서 찾혀요. 0번 칸이 데이터 이름인 key 는 이 저장소에 사이드바와 알림 배지
          둘뿐이에요. 사이드바 key 는 다른 개발자가 바꿨고, 저는 그 key 를 부르는 한 줄과 같은 방식의 알림 배지를 만들었어요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          담당자 배정 함수에는 지금도 남아 있는 문제가 하나 있어요. PATCH 를 <code>await patchAdminEvent.mutate(...)</code> 로 보내는데, react-query 3 의 <code>mutate</code> 는 아무것도 돌려주지 않아서{" "}
          <code>await</code> 이 응답을 기다리지 않아요. 그래서 사이드바와 목록을 다시 요청하는 줄이 PATCH 응답보다 먼저 실행되고, 서버가 조회를 먼저 처리하면 바뀌기 전 숫자를 받아요. 응답을 기다리려면{" "}
          <code>mutateAsync</code> 를 써야 해요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          지금 다시 만든다면 useHttpQuery 가 데이터 이름을 key 의 0번 칸에 받게 하겠어요. key 가 <code>['events', url, config]</code> 순서가 되면 이름으로 부르는 호출이 query 를 찾아요. 단계를 바꾸는 요청은{" "}
          <code>mutateAsync</code> 로 응답을 기다린 뒤 <code>invalidateQueries</code> 로 그 이름의 query 를 무효화하겠어요. <code>resetQueries</code> 는 찾은 query 의 데이터를 비우고 다시 가져와서 화면이
          로딩 상태로 돌아가고, <code>invalidateQueries</code> 는 데이터를 둔 채 다시 가져와요.
        </>
      ),
    },
    { t: "quote", c: "query key 는 주소가 아니라 데이터가 바뀌는 단위로 잡는다. 함께 다시 가져올 데이터의 이름은 0번 칸에 둔다." },

    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, EventPlus", "문제 상황, 원인 분석, 배운 점. staleTime 0 시도, invalidateQueries 구현, key 컨벤션 재정의는 저장소에서 확인되지 않아 본인 작업으로 쓰지 않음"],
        ["관리자 앱 저장소 커밋 85b579b, 2024-02-06", "사이드바 단계별 개수를 useAdminEventsQuery({ state, limit: 1, offset: 1 }) 로 처음 만든 본인 커밋"],
        ["고객 앱 저장소 src/hooks/query/useHttpQuery.js", "useQuery([url, config, ...extraQueryKey]), 세 저장소 모두 첫 파일 정리 커밋부터 있음"],
        ["고객 앱 저장소 src/layouts/providers/queryClient.js", "retry: 0, refetchOnWindowFocus: false"],
        ["고객 앱 저장소 src/pages/_app.js, src/components/common/VerticalLayout.js", "사이드바가 모든 화면을 감싸는 레이아웃 안에 있음"],
        ["고객 앱 저장소 src/pages/admin/events/confirmed-request/index.js", "목록 key 의 'events', 제목의 stateCount.confirmedRequest, eventReLoad={refetch}"],
        ["고객 앱 저장소 커밋 ecadfb94, 2024-02-27", "담당자 배정 뒤 resetQueries('events') 와 eventReLoad()"],
        ["고객 앱 저장소 git log -S resetQueries, 현재 src", "resetQueries 32곳, 필터 'event', 'events', 'reference', 'references'. 추가한 커밋은 모두 본인 커밋, 다른 개발자 커밋 343f7894 는 두 곳을 지움"],
        ["react-query 3.39.3 lib/core/queryObserver.js 547-566행", "shouldFetchOnMount, shouldFetchOn, shouldFetchOptionally, isStale"],
        ["react-query 3.39.3 lib/core/utils.js 251-271행", "partialMatchKey, partialDeepEqual: 필터의 칸마다 key 의 같은 칸과 비교"],
        ["react-query 3.39.3 lib/react/useMutation.js 56-58행", "mutate 는 오류를 noop 으로 버리고 아무것도 돌려주지 않음"],
        ["react-query 3.39.3 lib/core/queryClient.js 131-194행", "resetQueries 는 query.reset() 뒤 다시 요청, invalidateQueries 는 invalidate() 뒤 다시 요청"],
        ["고객 앱 저장소 커밋 94d3535d, 2024-03-05, 다른 개발자", "사이드바 key ['adminEventCount', state], 경로에 맞춘 state, 세금계산서 발급 뒤 refetchQueries"],
        ["고객 앱 저장소 커밋 4c306945, 2024-03-06", "담당자 배정 뒤 refetchQueries(['adminEventCount'])"],
        ["고객 앱 저장소 커밋 d41ec2a0, 2024-03-13", "알림 배지 key ['headerNotifications'] 와 알림 페이지 onSuccess 의 refetchQueries"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 staleTime 0 시도: 저장소에 남은 코드가 없어 당시 생각으로만 씀",
    "경력기술서의 invalidateQueries 구현과 key 컨벤션 재정의: 세 저장소 이력에 없고 사이드바 key 는 다른 개발자 커밋이라 본인 작업으로 쓰지 않음, invalidateQueries 는 다시 만든다면의 방안으로만 씀",
    "시나리오 테스트와 팀 공유: 근거 자료가 없어 뺌",
    "행사 블록 합치기, 단계별 상세 페이지 복사, 정렬 key, StateSynchronizeLayout, 더블클릭 방지: 캐시 주제가 아니라 뺌",
  ],
};
