// EventPlus — "Cache 이슈의 흑막은 URL?" (경력기술서 v3.1). Every code line is quoted from event-plus-admin
// (react-query 3.39): src/layouts/providers/queryClient.js (refetchOnWindowFocus: false),
// src/hooks/query/useHttpQuery.js (key = [url, config, ...extra]), src/components/common/Navigation.js
// (sidebar count query, mounted in the layout), pages/admin/events/processing-bid/[id]/index.js (detail +
// refetch). The fix (domain keys + invalidateQueries) is told from the career description; it is not in
// the local repository, so no code is shown for it. The simulator is a reconstruction and says so.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const STAGES = ["의뢰 접수", "구체화 진행", "입찰 진행", "미팅 진행", "계약 진행", "매칭 완료", "정산 진행"];
const START = [3, 2, 4, 1, 2, 5, 1];

type Mode = "url" | "unit";
type Log = { t: string; k?: "bad" | "ok" };
const FIRST: Log[] = [{ t: "상세 화면에서 ‘구체화 진행’ 행사 하나를 열어 둔 상태" }];

function CacheDemo() {
  const [mode, setMode] = useState<Mode>("url");
  const [truth, setTruth] = useState(START);
  const [shown, setShown] = useState(START);
  const [stage, setStage] = useState(1);
  const [bump, setBump] = useState(0);
  const [log, setLog] = useState<Log[]>(FIRST);

  const reset = (m: Mode) => {
    setMode(m);
    setTruth(START);
    setShown(START);
    setStage(1);
    setLog(FIRST);
  };

  const advance = () => {
    if (stage >= STAGES.length - 1) return;
    const next = truth.slice();
    next[stage] -= 1;
    next[stage + 1] += 1;
    setTruth(next);
    setStage(stage + 1);
    if (mode === "url") {
      setLog((l) => [
        ...l,
        { t: `PATCH /admin/events/12 → ${STAGES[stage + 1]}` },
        { t: "refetch() → 상세 key 하나만 다시 요청", k: "bad" },
        { t: "사이드바 key: stale 표시만, 다시 가져올 계기 없음", k: "bad" },
      ]);
    } else {
      setShown(next);
      setBump((b) => b + 1);
      setLog((l) => [
        ...l,
        { t: `PATCH /admin/events/12 → ${STAGES[stage + 1]}` },
        { t: "onSuccess: invalidateQueries(['events'])", k: "ok" },
        { t: "‘events’로 시작하는 key 전부 다시 요청 → 사이드바 갱신", k: "ok" },
      ]);
    }
  };

  const remount = () => {
    setShown(truth);
    setBump((b) => b + 1);
    setLog((l) => [...l, { t: "새로고침 → 레이아웃이 다시 마운트되며 사이드바가 새로 가져옴" }]);
  };

  const keys: { k: string; note: string; stale?: boolean; hit?: boolean }[] =
    mode === "url"
      ? [
          { k: "['/api/v1/admin/events', { params: { state, limit: 1, offset: 1 } }]", note: "사이드바 개수 (Navigation)", stale: true },
          { k: "['/api/v1/admin/events/12', {}, 'event']", note: "상세 (refetch 대상)" },
        ]
      : [
          { k: "['events', 'count']", note: "사이드바 개수", hit: true },
          { k: "['events', 'list', stage]", note: "단계별 목록", hit: true },
          { k: "['events', 'detail', 12]", note: "상세", hit: true },
        ];
  const stale = mode === "url" && truth.some((n, i) => n !== shown[i]);

  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>행사 관리: 단계를 넘겨 보세요</span>
        <div className={e.seg} role="group" aria-label="query key 방식">
          <button type="button" aria-pressed={mode === "url"} onClick={() => reset("url")}>당시: URL = key</button>
          <button type="button" aria-pressed={mode === "unit"} onClick={() => reset("unit")}>바꾼 뒤: 도메인 key</button>
        </div>
      </div>
      <div className={d.cache}>
        <div className={d.side}>
          <p>사이드바 · 단계별 개수</p>
          {STAGES.map((st, i) => (
            <div key={st} data-on={i === stage || undefined}>
              {st}
              <b key={`${i}-${bump}`} data-stale={(stale && truth[i] !== shown[i]) || undefined} data-bump={(bump > 0 && (i === stage || i === stage - 1)) || undefined}>
                {shown[i]}
              </b>
            </div>
          ))}
        </div>
        <div>
          <div className={d.detail}>
            <h4>기업 송년회 (가상의 행사)</h4>
            <p>실제 서버 값: {STAGES[stage - 1]} {truth[stage - 1]}건 · {STAGES[stage]} {truth[stage]}건</p>
            <span className={d.stage}>{STAGES[stage]}</span>
            <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className={e.btn} onClick={advance} disabled={stage >= STAGES.length - 1}>
                다음 단계로 →
              </button>
              {mode === "url" && (
                <button type="button" className={e.btnGhost} onClick={remount} disabled={!stale}>새로고침</button>
              )}
              <button type="button" className={e.btnGhost} onClick={() => reset(mode)}>처음으로</button>
            </div>
          </div>
          <div className={d.log} aria-live="polite">
            {log.slice(-4).map((x, i) => (
              <div key={`${log.length}-${i}`} data-bad={x.k === "bad" || undefined} data-ok={x.k === "ok" || undefined}>
                {x.t}
              </div>
            ))}
          </div>
        </div>
        <div className={d.keys}>
          <p>캐시에 있는 query key</p>
          {keys.map((x, i) => (
            <div key={i} data-stale={(stale && x.stale) || undefined} data-hit={x.hit || undefined}>
              {x.k}
              <br />
              <span style={{ color: "#8b95a1" }}>{x.note}</span>
            </div>
          ))}
        </div>
      </div>
      <p className={e.note}>
        재구성한 시뮬레이션이에요. 숫자와 행사는 가상입니다. ‘당시’의 key 는 실제 코드 그대로이고, ‘바꾼 뒤’의 key 이름은 구조를 보여 주려고 붙인 예시예요.
      </p>
    </div>
  );
}

export const eventplus: Episode = {
  slug: "eventplus",
  company: "허그소프트",
  name: "EventPlus",
  period: "2023.12.13 – 2024.02.22",
  title: ["staleTime: 0 은", "다시 가져오라는 뜻이 아니었다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js 13", "react-query 3", "axios", "SCSS", "CKEditor 5"],
  intro: [
    "행사를 다음 단계로 넘겼는데, 사이드바의 숫자가 움직이지 않았어요.",
    "고객이 행사를 의뢰하면 파트너사가 입찰해서 맡아 진행하는 매칭 플랫폼이에요. 저는 슈퍼관리자와 파트너사 관리 화면을 만들었습니다. 행사 하나는 의뢰 접수 → 구체화 → 입찰 → 미팅 → 계약 → 매칭 → 정산을 거치고, 왼쪽 사이드바에는 단계별 행사 개수가 떠 있어요.",
    "먼저 문제 하나 낼게요. 아래는 당시 실제 코드 세 조각입니다.",
  ],
  blocks: [
    { t: "act", n: 1, title: "단계를 넘겨도 사이드바 숫자는 그대로였어요", log: "사이드바의 단계별 개수는 관리자가 오늘 처리할 일의 목록이에요. 그 숫자가 새로고침 전까지 움직이지 않았어요." },
    {
      t: "quiz",
      file: "// 1. queryClient.js",
      code: [
        { t: "new QueryClient({ defaultOptions: { queries: { retry: 0, refetchOnWindowFocus: false } } })", m: "bad" },
        { t: "" },
        { t: "// 2. Navigation.js: 레이아웃에 항상 떠 있는 사이드바" },
        { t: "const { body: events } = useAdminEventsQuery({ state, limit: 1, offset: 1 })", m: "bad" },
        { t: "<span>{events?.stateCount?.[naviItem.count]}</span>" },
        { t: "" },
        { t: "// 3. processing-bid/[id]/index.js: 상세 화면" },
        { t: "const { body: event, refetch } = useAdminEventQuery(id, { queryKey: 'event' })" },
        { t: "// 단계 변경 PATCH 뒤 → eventReload={refetch}", m: "bad" },
      ],
      q: "상세 화면에서 행사를 다음 단계로 넘겼어요. 사이드바 숫자는 언제 바뀔까요?",
      options: ["바로 바뀐다", "다른 탭에 갔다 오면 바뀐다", "새로고침해야 바뀐다"],
      answer: 2,
      explain: [
        <><code>refetch</code> 는 그 훅이 구독한 key 하나만 다시 가져와요. 다시 가져온 건 상세 데이터뿐이고, 사이드바는 다른 key 를 쓰고 있었습니다.</>,
        <>탭을 오가도 소용없어요. <code>refetchOnWindowFocus: false</code> 라서 창에 다시 들어와도 다시 가져오지 않습니다. 사이드바는 레이아웃에 붙어 있어 페이지를 옮겨도 다시 마운트되지 않았고요.</>,
        <>결국 새로고침으로 레이아웃 전체가 다시 마운트될 때만 숫자가 맞았어요. 아래에서 직접 넘겨 보세요.</>,
      ],
    },
    { t: "demo", wide: true, el: <CacheDemo /> },
    { t: "act", n: 2, title: "캐시를 의심했고, 문서를 처음부터 다시 읽었어요", log: "staleTime 을 0 으로 바꿔도 숫자는 그대로였어요. 문제는 캐시의 기간이 아니라, 아무도 다시 가져오라고 하지 않았다는 데 있었어요." },
    { t: "h2", c: "처음엔 캐시가 너무 오래 남는 줄 알았어요" },
    {
      t: "p",
      c: (
        <>
          그래서 처음 손댄 건 <code>staleTime</code> 이었어요. 0으로 두면 매번 새로 가져올 거라고 생각했죠. 그런데 숫자는 그대로였습니다. 상태 변경 뒤에{" "}
          <code>refetch</code> 를 불러도 마찬가지였어요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          React Query 문서를 처음부터 다시 읽고 나서야 오해를 알았어요. <b>staleTime 은 ‘언제 다시 가져올지’가 아니라 ‘다시 가져와도 되는지’를 정하는 값</b>
          이었습니다. 0이면 받자마자 ‘낡음(stale)’ 표시가 붙을 뿐이에요. 실제로 다시 요청하려면 따로 계기가 있어야 합니다.
        </>
      ),
    },
    { t: "h3", c: "react-query 3 이 stale 쿼리를 다시 가져오는 계기" },
    {
      t: "lessons",
      items: [
        ["그 key 를 쓰는 컴포넌트가 새로 마운트될 때", <>사이드바는 레이아웃 안에 있어서 페이지를 옮겨도 마운트된 채로 남았어요. <b>✗</b></>],
        ["창에 다시 포커스가 갈 때", <>QueryClient 기본값이 <code>refetchOnWindowFocus: false</code> 였어요. <b>✗</b></>],
        ["네트워크가 다시 연결될 때", <>평소에는 일어나지 않아요. <b>✗</b></>],
        ["refetchInterval 로 주기를 정했을 때", <>사이드바 쿼리에는 없었어요. <b>✗</b></>],
        ["그 key 를 직접 refetch 하거나 invalidate 할 때", <>상세 화면은 자기 key 만 refetch 했고, invalidate 는 어디에도 없었어요. <b>✗</b></>],
      ],
    },
    { t: "p", c: "다섯 가지 계기가 하나도 일어나지 않았어요. 캐시가 ‘너무 오래 남은’ 게 아니라, 아무도 다시 가져오라고 하지 않았던 거예요." },
    { t: "h2", c: "그럼 사이드바 key 를 무효화하면 되지 않나?" },
    {
      t: "p",
      c: "맞아요. 그런데 여기서 두 번째 문제가 나왔어요. 무효화하려면 key 를 지목해야 하는데, 우리 key 는 URL 로 만들어지고 있었습니다.",
    },
    {
      t: "code",
      title: "src/hooks/query/useHttpQuery.js",
      src: "event-plus-admin",
      lines: [
        { t: "export default function useHttpQuery(url, config = {}, options = {}, client = Axios) {" },
        { t: "  const { queryKey, ...otherOptions } = options;" },
        { t: "  const extraQueryKey = wrapArray(queryKey);" },
        { t: "  otherOptions.queryFn = otherOptions.queryFn || makeQueryFunction(client);" },
        { t: "  const queryResult = useQuery([url, config, ...extraQueryKey], otherOptions);", m: "hit" },
        { t: "  return useMemo(() => makeHttpQueryResult(queryResult), [queryResult]);" },
        { t: "}" },
      ],
      cap: "key = [URL, 요청 설정(params 포함), 추가 key]. 모든 조회 훅이 이 함수를 거쳤어요.",
    },
    {
      t: "p",
      c: (
        <>
          <code>invalidateQueries</code> 는 key 배열의 <b>앞부분이 같은</b> 쿼리를 한꺼번에 무효화해요. 그런데 첫 칸이 URL 문자열이면, ‘행사와 관련된 것 전부’를
          한 번에 가리킬 수가 없습니다. 목록은 <code>'/api/v1/admin/events'</code>, 상세는 <code>'/api/v1/admin/events/12'</code> 예요. 사람 눈엔 같은 도메인이지만
          배열 비교에선 전혀 다른 첫 칸이에요. 같은 목록 URL 도 params 가 다르면 다른 key 가 됩니다. 사이드바(<code>offset: 1</code>)와 상세 화면 안의 개수 조회(
          <code>offset: -1</code>)도 같은 엔드포인트인데 서로 다른 캐시였어요.
        </>
      ),
    },
    {
      t: "causes",
      items: [
        <><b>계기가 없었어요.</b> staleTime 0 은 표시일 뿐이고, 사이드바는 다시 마운트되지도, 포커스로 다시 가져오지도 않았어요.</>,
        <><b>refetch 의 범위가 좁았어요.</b> 상세 화면의 refetch 는 상세 key 하나만 다시 가져왔어요.</>,
        <><b>key 가 갱신 단위를 담지 못했어요.</b> URL 이 첫 칸이라, 함께 바뀌는 데이터(목록, 개수, 상세)를 한 번에 무효화할 수 없었어요.</>,
      ],
    },
    { t: "h2", c: "고를 수 있었던 방법들" },
    {
      t: "steps",
      items: [
        ["창 포커스 refetch 를 켠다.", "다른 탭에 갔다 오는 경우만 해결돼요. 같은 화면에서 단계를 넘기는 이 문제에는 계기가 되지 못해요."],
        ["사이드바를 주기적으로 다시 가져온다.", "refetchInterval 이면 숫자는 언젠가 맞지만, 넘긴 직후엔 여전히 틀리고 모든 관리자가 계속 요청을 보내요."],
        ["캐시 값을 직접 고친다.", "setQueryData 로 개수를 ±1 하면 빠르지만, 서버의 단계 규칙(취소, 정지 등)을 프론트에서 다시 구현해야 해요."],
        ["key 를 도메인 단위로 바꾸고, 변경 뒤 무효화한다.", "‘행사’에 속한 목록과 개수, 상세가 같은 앞부분을 갖게 하면, 변경 한 번에 관련 캐시를 한꺼번에 무효화할 수 있어요. 이 방법을 골랐습니다."],
      ],
    },
    {
      t: "p",
      c: "React Query 의 캐싱 원리와 staleTime 과 query key 의 역할을 기준으로 지금 구조의 문제를 정리해 공유하고, key 를 엔드포인트가 아니라 행사 단계와 페이지 특성에 맞춰 붙이도록 컨벤션을 다시 정했어요. 데이터를 바꾼 뒤에는 invalidateQueries 로 관련 캐시를 무효화하고, 단계 전환 경로마다 숫자가 맞게 바뀌는지 시나리오로 확인했습니다.",
    },
    { t: "quote", c: "query key 는 데이터를 찾는 주소가 아니라, 함께 버려야 할 데이터를 묶는 이름이다." },
    { t: "p", c: "사이드바는 이렇게 고쳤어요. 그런데 diff 를 다시 읽으면, 이 프로젝트에서 더 오래 발목을 잡은 건 캐시가 아니라 복사였어요." },
    { t: "act", n: 3, title: "복사된 화면 열 개가 같은 일을 열 번 했어요", log: "단계마다 따로 만든 상세 페이지, 전부 'name' 인 정렬 key, 값이 0 이라 숨은 조건식." },
    { t: "h2", c: "앱 세 개, 커밋 650개, 그리고 복사된 화면 열 개" },
    { t: "p", c: "EventPlus 는 관리자, 기업, 고객용 앱이 따로 있었고 저는 세 저장소 모두에 커밋했어요. 관리자 118개, 기업 155개, 고객 377개예요. 고객 앱은 여러 명이 함께 쓴 저장소라 제 커밋만 셌어요. 캐시 이야기는 그중 하나였고, 관리자 앱과 고객 앱의 diff 를 다시 읽으면 다른 문제가 보여요." },
    { t: "facts", items: [["2023-12 · 합류", "26"], ["2024-01 · 퍼블리싱", "172"], ["2024-02 · API 연동", "389"], ["2024-03 · 고객 앱 마무리", "63"]] },
    { t: "h3", c: "1. 행사 단계마다 상세 페이지가 하나씩 있었어요" },
    {
      t: "p",
      c: "행사는 의뢰 접수에서 구체화, 입찰, 미팅, 계약, 정산까지 단계를 거쳐요. 관리자 앱에는 단계마다 목록과 상세 페이지가 따로 있었고, 상세 페이지만 열 개예요. 각 파일은 110줄에서 214줄 사이이고, 서로 비교하면 차이가 몇 줄이에요.",
    },
    {
      t: "diff",
      title: "pages/admin/events/…/[id]/index.js 두 파일 비교",
      labels: ["completed-matching", "completed-settlement"],
      before: [
        { t: "export default function CompletedMatchingDetail() {" },
        { t: "  const { body: event, isLoading } = useAdminEventQuery(id, …)" },
        { t: "  async function requestProcessingSettlement() {", m: "del" },
        { t: "    await adminResponsibleForEvent.mutateAsync({", m: "del" },
        { t: "      data: { state: EventState.ProcessingSettlement, … }", m: "del" },
        { t: "    })", m: "del" },
        { t: "  }", m: "del" },
        { t: "  <CommonLayout subTitle={'매칭 완료'} detail={true}>", m: "hit" },
        { t: "    <DefaultButtonLarge text='정산 진행' … />", m: "del" },
      ],
      after: [
        { t: "export default function CompletedSettlementDetail() {" },
        { t: "  const { body: event, isLoading, refetch } = useAdminEventQuery(id, …)" },
        { t: "" },
        { t: "" },
        { t: "" },
        { t: "" },
        { t: "" },
        { t: "  <CommonLayout subTitle={'정산 완료'} detail={true}>", m: "hit" },
        { t: "    <SettlementContent settlement={…} />", m: "add" },
      ],
      cap: "다른 건 부제목, 보여 줄 섹션 하나, 다음 단계로 넘기는 버튼 하나예요. 나머지는 같은 코드입니다.",
    },
    {
      t: "p",
      c: "2월 7일 커밋 515e136 ‘행사관리 api 1차 작업’은 이 열 개 파일을 거의 같은 모양으로 고친 커밋이에요. 파일 하나에 150줄을 지우고 200줄을 넣는 수정이 페이지 수만큼 반복돼요. 퍼블리싱 단계에서 단계별로 화면을 복사해 두었기 때문에, API 를 붙일 때 같은 일을 열 번 했어요.",
    },
    { t: "h3", c: "2. 어느 열을 눌러도 이름순이었어요" },
    {
      t: "diff",
      title: "pages/admin/events/processing-bid/index.js (같은 커밋에서 다른 목록도)",
      labels: ["수정 전", "0dad2c4 · 2024-02-20"],
      before: [
        { t: "{ title: '행사 유형', key: 'name' },", m: "del" },
        { t: "{ title: '예산', key: 'name' },", m: "del" },
        { t: "{ title: '일정', key: 'name' },", m: "del" },
        { t: "{ title: '입찰 마감', key: 'name' },", m: "del" },
        { t: "{ title: '입찰 요청 수', key: 'name' },", m: "del" },
        { t: "" },
      ],
      after: [
        { t: "{ title: '행사 유형', key: 'type' },", m: "add" },
        { t: "{ title: '예산', key: 'budget' },", m: "add" },
        { t: "{ title: '일정', key: 'schedule' },", m: "add" },
        { t: "{ title: '입찰 마감', key: 'request.bidDeadline' },", m: "add" },
        { t: "{ title: '입찰 요청 수', key: 'bid.bidRequestCount' },", m: "add" },
        { t: "useEffect(() => { if (type || search || orderBy) changePage(1) }, …)", m: "hit" },
      ],
      cap: "열 제목은 위 diff 를 읽기 쉽게 붙인 것이고, key 값은 커밋 그대로예요.",
    },
    {
      t: "p",
      c: "표의 열마다 정렬에 쓸 key 가 있는데, 전부 'name' 이었어요. 열 하나를 만들고 복사해서 제목만 바꾼 흔적이에요. 화면에서는 아무 문제가 없어 보이고, 정렬 버튼을 눌러야 드러나요. 같은 커밋에서 필터나 검색어, 정렬이 바뀌면 1페이지로 돌아가게 했어요. 그 전에는 5페이지를 보다가 필터를 바꾸면 결과가 3페이지뿐이어도 5페이지를 요청했어요. 이 두 가지를 목록 페이지마다 똑같이 고쳤어요.",
    },
    { t: "h3", c: "3. 케이터링 이름이 요약에서 사라졌어요" },
    {
      t: "p",
      c: "2월 10일, ‘데이터 누락 추가 수정’이라는 같은 메시지의 커밋이 세 개 있어요. 행사 요약에 케이터링 종류와 인원 한도를 함께 보여 주는 한 줄이에요.",
    },
    {
      t: "code",
      title: "src/components/events/EventSummary.js",
      src: "커밋 6dc562f → 234cd53 → b21f469 · 2024-02-10",
      lines: [
        { t: "// 6dc562f: 처음 쓴 코드" },
        { t: "content={ caterings.join(', ') + !!event?.eventInformation?.caterings?.quota &&", m: "del" },
        { t: "  formatNumber(…quota) + Event.koreaUnit('케이터링') + ' 이하' }" },
        { t: "" },
        { t: "// 234cd53: 필드 이름 caterings → catering" },
        { t: "  …eventInformation?.catering?.quota &&", m: "add" },
        { t: "" },
        { t: "// b21f469: 템플릿 문자열로" },
        { t: "content={`${caterings.join(', ')} ${", m: "add" },
        { t: "  !!event?.eventInformation?.catering?.quota &&" },
        { t: "  formatNumber(…quota) + Event.koreaUnit('케이터링')" },
        { t: "} 이하`}", m: "hit" },
      ],
      cap: "+ 가 && 보다 먼저 계산돼요. 첫 코드는 (이름 + true) && (한도) 로 읽혀서, 앞부분이 항상 참이 되고 한도만 화면에 남아요.",
    },
    {
      t: "p",
      c: "첫 번째 코드는 연산자 우선순위 때문에 케이터링 이름을 버렸어요. 두 번째 커밋은 API 필드 이름이 catering 인데 caterings 로 읽고 있던 걸 고쳤고, 세 번째 커밋이 템플릿 문자열로 앞뒤를 나눠서 이름이 다시 보이게 했어요. 홍보 마케팅 줄도 같은 모양이라 함께 고쳤어요.",
    },
    {
      t: "p",
      c: "지금 보면 세 번째 코드도 끝난 게 아니에요. 한도가 없으면 && 가 false 를 돌려주고, 템플릿 문자열은 그걸 글자 그대로 넣어서 ‘뷔페 false 이하’가 돼요. 조건부 문구는 삼항 연산자나 별도 함수로 빈 문자열을 명시적으로 돌려줘야 했어요.",
    },
    { t: "h3", c: "4. 단계가 바뀐 행사를 올바른 주소로 보내는 레이아웃" },
    {
      t: "p",
      c: "단계별 페이지가 따로 있으니, 다른 사람이 행사를 다음 단계로 넘긴 뒤 내가 예전 단계의 상세 주소로 들어오는 경우가 생겨요. 2월 29일, 고객 앱에 이걸 맞춰 주는 StateSynchronizeLayout 을 만들었어요. 페이지가 맡은 단계(pageState)보다 행사의 실제 단계(eventState)가 앞서 있으면, 실제 단계의 주소로 replace 해요.",
    },
    {
      t: "code",
      title: "src/components/common/StateSynchroniseLayout.js",
      src: "커밋 66fc096f (2/29) 이후, db7d7fe5 (3/1) · d5ebd3a0 (3/4) 에서 수정",
      lines: [
        { t: "const companyUrls = {" },
        { t: "  [CompanyEventStates.ProcessingBid]: '/processing-bids',", m: "del" },
        { t: "  [CompanyEventStates.ProcessingBid]: '/processing-bid',", m: "add" },
        { t: "  …" },
        { t: "}" },
        { t: "useEffect(() => {" },
        { t: "  if (isCompany && pageState == EventState.PendingRequest) {" },
        { t: "    router.back(); toast('…진행을 거절하셨습니다.')" },
        { t: "  } else if (!isCompany && EventState.PendingRequest) {", m: "del" },
        { t: "  } else if (!isCompany && pageState == EventState.PendingRequest) {", m: "add" },
        { t: "    router.back(); toast('…의뢰취소 진행하셨습니다.')" },
        { t: "  } else if (pageState < eventState) {" },
        { t: "    router.replace({ pathname: `…${companyUrls[eventState]}/${eventId}` })", m: "hit" },
        { t: "  } else setLoading(false)" },
        { t: "}, [pageState, eventState])" },
      ],
      cap: "단계와 주소를 짝지은 표가 두 개(파트너사용, 관리자용) 있고, 앞선 단계로 보내는 분기가 마지막에 있어요.",
    },
    {
      t: "p",
      c: "처음 버전에는 버그가 두 개 있었어요. 첫째, 파트너사용 주소 표에 ‘/processing-bids’ 처럼 복수형이 세 개 섞여 있었어요. 실제 페이지 폴더는 단수형이라, 입찰 단계로 넘어간 행사는 없는 주소로 보내졌어요. 다음 날 db7d7fe5 에서 세 줄을 고쳤어요.",
    },
    {
      t: "p",
      c: "둘째는 조건식이에요. 관리자 분기에 pageState == 가 빠져서 !isCompany && EventState.PendingRequest 가 됐어요. PendingRequest 의 값은 0 이라서 이 조건은 항상 거짓이에요. 그래서 관리자가 고객이 의뢰를 취소한 행사에 들어가도 안내 없이 그대로 상세가 열렸어요. 값이 1 이었다면 반대로 관리자 상세 페이지 전부가 ‘의뢰취소’ 토스트를 띄우고 뒤로 갔을 거예요. 0 이었기 때문에 눈에 띄지 않았고, 나흘 뒤에야 고쳐졌어요.",
    },
    { t: "h3", c: "5. ‘더블클릭 방지’ 커밋에서 방지 코드가 사라졌어요" },
    {
      t: "diff",
      title: "src/components/common/DefaultButtonSmall.js",
      labels: ["수정 전", "3ac3427a · 2024-03-04"],
      before: [
        { t: "let flag = false", m: "del" },
        { t: "" },
        { t: "onClick={e => {", m: "del" },
        { t: "  if (!flag) {", m: "del" },
        { t: "    flag = true", m: "del" },
        { t: "    onClick()", m: "del" },
        { t: "  }", m: "del" },
        { t: "}}", m: "del" },
      ],
      after: [
        { t: "function handleEvent(event) {", m: "add" },
        { t: "  event.preventDefault()", m: "add" },
        { t: "  onClick()", m: "add" },
        { t: "}", m: "add" },
        { t: "" },
        { t: "onClick={handleEvent}", m: "hit" },
        { t: "" },
        { t: "" },
      ],
      cap: "커밋 메시지는 ‘버튼 더블클릭 방지 추가 수정’이에요.",
    },
    {
      t: "p",
      c: "수정 전의 flag 는 컴포넌트 함수 안의 일반 변수예요. 컴포넌트가 다시 렌더링될 때마다 false 로 새로 만들어져서, 부모가 로딩 상태를 바꾸는 순간 막아 둔 게 풀려요. 수정 후에는 그 변수를 지우고 preventDefault 를 넣었는데, preventDefault 는 폼 제출 같은 브라우저 기본 동작을 막을 뿐 두 번째 클릭을 막지는 않아요. 메시지와 달리 이 커밋 뒤의 버튼에는 중복 클릭을 막는 코드가 없어요. 각 버튼을 쓰는 쪽에 있던 e.preventDefault() 를 주석 처리한 걸 보면, 이 커밋의 실제 목적은 그 중복 호출을 공통 버튼으로 모으는 것이었던 걸로 보여요.",
    },
    {
      t: "p",
      c: "렌더링을 넘어 값을 유지하려면 useRef 가 필요하고, 요청 중인지가 기준이라면 버튼이 disabled 를 props 로 받는 게 맞아요. Onemove 에서도 마지막 fix 커밋이 수강권 등록 더블 클릭이었어요. 공통 버튼에서 풀지 않은 문제는 다음 프로젝트에서 다시 나왔어요.",
    },
    { t: "act", n: 4, title: "다섯 문제를 한 줄로 묶으면", log: "복사한 코드, 조용히 거짓이 되는 0, 그리고 key 를 손으로 쓰지 않는 구조." },
    { t: "h2", c: "다섯 문제의 공통점" },
    {
      t: "causes",
      items: [
        <><b>복사한 코드는 고칠 때도 복사해야 해요.</b> 상세 페이지와 목록이 단계마다 있으니, API 연동도, 정렬 key 수정도, 페이지 초기화도 페이지 수만큼 했어요. 단계별 차이를 설정 객체 하나로 두고 페이지 하나가 그걸 읽었다면 한 번이면 됐어요.</>,
        <><b>0 과 빈 값은 조건식에서 조용히 거짓이 돼요.</b> PendingRequest 가 0 이라서 빠진 비교가 나흘 동안 드러나지 않았어요. 렌더링마다 새로 만들어지는 flag 도 처음 한 번은 잘 동작하는 것처럼 보여요. 둘 다 직접 그 상황을 만들어 봐야 보이는 버그였어요.</>,
        <><b>복사된 실수는 화면에 보이지 않아요.</b> key: 'name' 은 표가 멀쩡하게 그려지고, 누군가 정렬을 눌러야 드러나요.</>,
        <><b>문자열을 이어 붙이는 조건식은 결과를 직접 확인해야 했어요.</b> 이 프로젝트는 자바스크립트라서, + 와 && 의 순서나 템플릿 안의 false 를 잡아 줄 타입 검사가 없었어요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: (
        <>
          key 를 화면마다 손으로 쓰지 않고, 도메인별 key 를 한 파일에서 만들어 쓰게 하겠어요. 예를 들어 <code>eventKeys.all → eventKeys.lists() → eventKeys.detail(id)</code>{" "}
          처럼 앞부분을 공유하는 함수를 두면, 무효화 범위가 코드 구조에 그대로 드러나요. 그리고 레이아웃처럼 오래 마운트되는 컴포넌트가 쓰는 데이터는 ‘누가 이걸 다시
          가져오게 하는가’를 먼저 정해 두겠습니다. 이번 문제는 캐시 설정이 아니라, 그 질문에 답이 없었던 데서 시작됐으니까요.
        </>
      ),
    },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["staleTime 은 시점이 아니라 자격", "stale 은 ‘다시 가져와도 된다’는 뜻이고, 실제로 가져오는 건 마운트, 포커스, 재연결, 주기, 무효화 같은 계기예요."],
        ["key 는 갱신 단위", "같은 엔드포인트라도 함께 바뀌는 단위가 다르면 key 가 달라야 하고, 함께 바뀌는 것들은 앞부분을 공유해야 해요."],
        ["오래 사는 컴포넌트를 조심한다", "레이아웃의 사이드바처럼 다시 마운트되지 않는 곳은 마운트 계기에 기댈 수 없어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 앱 세 개", "본인 커밋 admin 118 · company 155 · customer 377 (월별 합산)"],
        ["관리자 앱 커밋 515e136 · 0dad2c4 · 6dc562f · 234cd53 · b21f469", "단계별 상세 페이지 · 정렬 key · 페이지 초기화 · 케이터링 요약 문구"],
        ["고객 앱 커밋 66fc096f · db7d7fe5 · d5ebd3a0 · 3ac3427a", "StateSynchronizeLayout 주소 표와 조건식 · 공통 버튼 중복 클릭"],
        ["경력기술서 v3.1 · EventPlus", "문제 · 원인 · 해결 과정 · 배운 점 (invalidateQueries 적용 포함)"],
        ["src/layouts/providers/queryClient.js", "retry: 0, refetchOnWindowFocus: false"],
        ["src/hooks/query/useHttpQuery.js", "useQuery([url, config, ...extraQueryKey])"],
        ["src/components/common/Navigation.js", "사이드바 개수 = useAdminEventsQuery({ state, limit: 1, offset: 1 })"],
        ["src/pages/admin/events/*/[id]/index.js (7곳)", "useAdminEventQuery(id, { queryKey: 'event' }) + refetch"],
      ],
    },
  ],
  omitted: ["invalidateQueries 호출 코드는 로컬 저장소에서 찾지 못해 코드로는 보여 주지 않음 (경력기술서 서술만)"],
};
