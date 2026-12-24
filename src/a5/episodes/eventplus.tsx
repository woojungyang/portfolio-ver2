// EventPlus — "Cache 이슈의 흑막은 URL?" (경력기술서 v3.1). Code quoted from event-plus-admin:
// src/hooks/query/useHttpQuery.js (key = [url, config, ...extra]) and the stage detail pages
// (useAdminEventQuery(id, { queryKey: 'event' })). The fix itself is described from the career
// description; the simulator below is a reconstruction and says so.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const STAGES = ["의뢰 접수", "구체화 진행", "입찰 진행", "미팅 진행", "계약 진행", "매칭 완료", "정산 진행"];
const START = [3, 2, 4, 1, 2, 5, 1];

type Mode = "url" | "unit";

function CacheDemo() {
  const [mode, setMode] = useState<Mode>("url");
  const [truth, setTruth] = useState(START);
  const [shown, setShown] = useState(START);
  const [stage, setStage] = useState(1);
  const [bump, setBump] = useState(0);
  const [log, setLog] = useState<{ t: string; k?: "bad" | "ok" }[]>([{ t: "상세 화면: ‘구체화 진행’ 행사 하나를 열어 둔 상태" }]);

  const reset = (m: Mode) => {
    setMode(m);
    setTruth(START);
    setShown(START);
    setStage(1);
    setLog([{ t: "상세 화면: ‘구체화 진행’ 행사 하나를 열어 둔 상태" }]);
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
        { t: `PATCH 완료 → ${STAGES[stage + 1]}` },
        { t: "refetch() · staleTime 0 … 같은 key 의 캐시가 다시 쓰임", k: "bad" },
        { t: "사이드바 숫자 그대로", k: "bad" },
      ]);
    } else {
      setShown(next);
      setBump((b) => b + 1);
      setLog((l) => [
        ...l,
        { t: `PATCH 완료 → ${STAGES[stage + 1]}` },
        { t: "invalidateQueries(['events']) → 단계별 목록 · 개수 key 무효화", k: "ok" },
        { t: "사이드바 숫자 갱신", k: "ok" },
      ]);
    }
  };

  const keys: { k: string; note: string; stale?: boolean; hit?: boolean }[] =
    mode === "url"
      ? [
          { k: "['/admin/events', {}]", note: "사이드바 개수", stale: true },
          { k: "['/admin/events', {}]", note: "단계별 목록 (같은 key)", stale: true },
          { k: "['/admin/events/12', {}, 'event']", note: "상세" },
        ]
      : [
          { k: "['events', 'count']", note: "사이드바 개수", hit: true },
          { k: `['events', '${STAGES[Math.max(0, stage - 1)]}']`, note: "단계별 목록", hit: true },
          { k: "['event', 12]", note: "상세" },
        ];
  const stale = mode === "url" && truth.some((n, i) => n !== shown[i]);

  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>행사 관리 — 단계를 넘겨 보세요</span>
        <div className={e.seg} role="group" aria-label="query key 방식">
          <button type="button" aria-pressed={mode === "url"} onClick={() => reset("url")}>엔드포인트 = key</button>
          <button type="button" aria-pressed={mode === "unit"} onClick={() => reset("unit")}>갱신 단위 = key</button>
        </div>
      </div>
      <div className={d.cache}>
        <div className={d.side}>
          <p>사이드바 · 단계별 개수</p>
          {STAGES.map((st, i) => (
            <div key={st} data-on={i === stage || undefined}>
              {st}
              <b key={`${i}-${bump}`} data-stale={(stale && truth[i] !== shown[i]) || undefined} data-bump={(mode === "unit" && bump > 0 && (i === stage || i === stage - 1)) || undefined}>
                {shown[i]}
              </b>
            </div>
          ))}
        </div>
        <div>
          <div className={d.detail}>
            <h4>기업 송년회 (가상의 행사)</h4>
            <p>상세 화면에서도, 목록에서도 다음 단계로 넘길 수 있었어요.</p>
            <span className={d.stage}>{STAGES[stage]}</span>
            <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" className={e.btn} onClick={advance} disabled={stage >= STAGES.length - 1}>
                다음 단계로 →
              </button>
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
      <p className={e.note}>당시 상황을 재구성한 시뮬레이션입니다. 숫자와 행사는 가상이고, key 구조는 아래 실제 코드를 따랐어요.</p>
    </div>
  );
}

export const eventplus: Episode = {
  slug: "eventplus",
  company: "허그소프트",
  name: "EventPlus",
  period: "2023.12.13 – 2024.02.22",
  title: ["단계를 넘겨도 그대로인 숫자,", "범인은 URL이었다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "react-query", "axios", "SCSS", "CKEditor 5"],
  intro: [
    "고객이 행사를 의뢰하면 파트너사가 입찰해서 맡아 진행하는 매칭 플랫폼이에요. 저는 슈퍼관리자와 파트너사 관리 화면을 만들었습니다.",
    "행사 하나는 의뢰 접수부터 구체화 · 입찰 · 미팅 · 계약 · 매칭 · 정산까지 단계를 거칩니다. 사이드바에는 단계별 행사 개수가 떠 있어야 했어요. 아래에서 행사를 다음 단계로 넘겨 보세요. 왼쪽 숫자가 바뀌나요?",
  ],
  blocks: [
    { t: "demo", wide: true, el: <CacheDemo /> },
    { t: "h2", c: "refetch 를 불러도, staleTime 을 0으로 해도" },
    {
      t: "p",
      c: (
        <>
          단계마다 입력 폼이 달랐고, 상세 페이지와 목록 양쪽에서 다음 단계로 넘길 수 있었어요. 데이터 패칭과 서버 상태는 React Query 로
          관리했습니다. 그런데 단계를 넘겨도 사이드바 숫자와 목록이 그대로였어요. <code>refetch</code> 를 불러도, <code>staleTime</code> 을 0으로
          둬도 캐시된 데이터가 계속 나왔습니다.
        </>
      ),
    },
    { t: "p", c: "원인은 query key 를 만드는 공통 훅에 있었어요. 팀 컨벤션이 ‘key 는 엔드포인트(URL) 기준’이었거든요." },
    {
      t: "code",
      title: "src/hooks/query/useHttpQuery.js",
      src: "event-plus-admin",
      lines: [
        { t: "export default function useHttpQuery(url, config = {}, options = {}, client = Axios) {" },
        { t: "  const { queryKey, ...otherOptions } = options;" },
        { t: "  const extraQueryKey = wrapArray(queryKey);" },
        { t: "" },
        { t: "  otherOptions.queryFn = otherOptions.queryFn || makeQueryFunction(client);" },
        { t: "" },
        { t: "  const queryResult = useQuery([url, config, ...extraQueryKey], otherOptions);", m: "hit" },
        { t: "  return useMemo(() => makeHttpQueryResult(queryResult), [queryResult]);" },
        { t: "}" },
      ],
      cap: "key 의 첫 칸이 URL 입니다. 같은 엔드포인트를 쓰는 화면은 같은 캐시를 나눠 써요.",
    },
    {
      t: "code",
      title: "단계별 상세 페이지 7곳",
      src: "pages/admin/events/*/[id]/index.js",
      lines: [
        { t: "// processing-bid, processing-meeting, processing-contract, processing-settlement …" },
        { t: "const { body: event, isLoading, refetch } =" },
        { t: "  useAdminEventQuery(id, { enabled: !!id, queryKey: 'event' })", m: "hit" },
      ],
      cap: "단계가 달라도 같은 엔드포인트 + 같은 'event' key. 단계마다 필요한 데이터 범위는 다른데, 캐시 갱신 단위는 하나였어요.",
    },
    {
      t: "causes",
      items: [
        "상태를 바꾼 뒤 refetch 를 하거나 staleTime 을 0으로 해도, 캐시된 데이터가 계속 제공됐어요.",
        "엔드포인트 기반 key 가 여러 페이지에서 겹쳐 쓰이면서 캐싱이 과하게 작동했어요.",
        "단계 · 페이지마다 필요한 데이터 범위가 다른데 같은 key 를 공유해서, 캐시를 갱신하는 단위가 맞지 않았어요.",
      ],
    },
    { t: "h2", c: "key 는 URL 이 아니라 ‘갱신 단위’로" },
    {
      t: "steps",
      items: [
        ["원리부터 정리했어요.", "React Query 의 캐싱 원리와 staleTime · query key 의 역할을 기준으로, 지금 key 구조의 문제를 정리했습니다."],
        ["key 컨벤션을 다시 정했어요.", "엔드포인트만이 아니라 행사 단계와 페이지 특성에 맞춰 고유한 query key 를 쓰도록 바꿨어요."],
        ["바꾼 뒤엔 무효화해요.", "데이터를 바꾼 뒤에는 invalidateQueries 로 관련 캐시를 무효화해서 최신 데이터를 다시 가져오게 했습니다."],
        ["시나리오로 확인했어요.", "단계 전환 경로마다 상태 업데이트를 테스트하고, 사용자 입장에서 숫자가 맞게 바뀌는지 확인했어요."],
      ],
    },
    {
      t: "p",
      c: "위 시뮬레이터에서 ‘갱신 단위 = key’로 바꾸고 다시 넘겨 보세요. 바뀐 두 단계의 숫자만 갱신됩니다.",
    },
    { t: "quote", c: "query key 는 엔드포인트가 아니라, 그 데이터가 함께 바뀌는 단위로 설계해야 한다." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["key 는 데이터의 갱신 단위", "URL 기반 key 가 캐시 갱신에 어떤 영향을 주는지 이해했어요. 같은 엔드포인트라도 갱신 단위가 다르면 key 도 달라야 합니다."],
        ["변경 뒤에는 무효화", "데이터를 바꾼 뒤 invalidateQueries 로 다시 가져오게 하는 것이 사용자 경험에 직접 영향을 줬어요."],
        ["동적 key 관리", "페이지 특성과 단계에 따라 고유한 key 를 붙이는 방법을 익혔습니다."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1 · EventPlus", "문제 · 원인 · 해결 과정 · 배운 점"],
        ["event-plus-admin · src/hooks/query/useHttpQuery.js", "useQuery([url, config, ...extraQueryKey])"],
        ["event-plus-admin · pages/admin/events/*/[id]/index.js", "단계별 상세 7곳의 useAdminEventQuery(id, { queryKey: 'event' })"],
      ],
    },
  ],
  omitted: ["invalidateQueries 호출 코드는 로컬 저장소(event-plus-admin · company · customer)에서 찾지 못해 코드로는 보여 주지 않음"],
};
