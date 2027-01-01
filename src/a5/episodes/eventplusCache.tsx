// EventPlus: one press, "assign a manager" on the 의뢰 접수 list, run under the code of two days.
// The calls and keys are the real ones from event-plus-customer:
//   2024-02-27 (ecadfb94)  queryClient.resetQueries('events') then eventReLoad() (the list's refetch)
//   2024-03-06 (4c306945)  the same, with queryClient.refetchQueries(['adminEventCount']) in between, after the sidebar
//                          moved to useQuery(['adminEventCount', state]) on 2024-03-05 (94d3535d, another developer)
//   every other query key is built by useHttpQuery as [url, config, ...extraQueryKey]
// A filter finds a key the way react-query 3.39.3 partialMatchKey does: slot by slot, starting at slot 0.
// The events and numbers are made up and params are shortened; the screen says so.
import { useEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./eventplusCache.module.css";

type Mode = "feb" | "mar";
type Log = { t: string; k?: "bad" | "ok" };
type CacheKey = { id: "side" | "list"; label: string; slots: string[] };
type Call = { code: string; filter?: string[]; refetch?: true };

const STAGES = ["의뢰 접수", "구체화 진행", "구체화 완료", "입찰 진행"];
const START = [3, 2, 4, 1];
const ROWS = ["기업 송년회", "신제품 발표회", "임직원 워크숍"];
const EVENTS_URL = "'/api/v1/admin/events'";
const LIST: CacheKey = { id: "list", label: "의뢰 접수 목록", slots: [EVENTS_URL, "{ params }", "'events'"] };
const KEYS: Record<Mode, CacheKey[]> = {
  feb: [{ id: "side", label: "사이드바 개수", slots: [EVENTS_URL, "{ params }"] }, LIST],
  mar: [{ id: "side", label: "사이드바 개수 (3월 5일부터)", slots: ["'adminEventCount'", "state"] }, LIST],
};
// (queryClient. is left off the log lines so they fit a phone; the code figures below the demo show it)
const RESET: Call = { code: "resetQueries('events')", filter: ["'events'"] };
const RELOAD: Call = { code: "eventReLoad()", refetch: true };
const CALLS: Record<Mode, Call[]> = {
  feb: [RESET, RELOAD],
  mar: [RESET, { code: "refetchQueries(['adminEventCount'])", filter: ["'adminEventCount'"] }, RELOAD],
};
const SAY = {
  first: "의뢰 접수 목록을 연 상태",
  patch: "PATCH 담당자 배정 → 구체화 진행",
  reload: "eventReLoad() → 목록을 다시 가져옴",
  refresh: "새로고침 → 레이아웃부터 다시 마운트",
};
const found = (c: Call, n: number) => `${c.code} → ${n}개 찾음`;
/* the four longest lines the log can hold at once size the log box, so it keeps one height */
const LOG_ROOM = [found(CALLS.mar[1], 1), found(RESET, 0), SAY.refresh, SAY.reload];
const VERDICT = { hit: "0번 칸이 같아서 찾았어요", miss: "0번 칸이 달라서 못 찾았어요" };
/* what the filter row says when the last call had no filter */
const NO_FILTER = {
  wait: "호출을 기다리는 중",
  reload: "없음: eventReLoad() 는 목록 query 하나를 바로 다시 가져와요",
  refresh: "없음: 새로고침하면 캐시가 비고 화면마다 다시 가져와요",
};

/** react-query 3 compares the filter with the key slot by slot from slot 0 (partialMatchKey) */
const matches = (filter: string[], key: string[]) => filter.every((f, i) => key[i] === f);
const STEP_MS = 700;

export function EventplusCache() {
  const [mode, setMode] = useState<Mode>("feb");
  const [truth, setTruth] = useState(START);
  const [shown, setShown] = useState(START);
  const [assigned, setAssigned] = useState<boolean[]>(ROWS.map(() => false));
  const [listed, setListed] = useState<boolean[]>(ROWS.map(() => false));
  const [log, setLog] = useState<Log[]>([{ t: SAY.first }]);
  const [cmp, setCmp] = useState<{ filter: string[]; code: string } | null>(null);
  const [bare, setBare] = useState<keyof typeof NO_FILTER>("wait");
  // which cache entry was just asked for again (it flashes once); sideN and listN replay the count bump and the list entrance
  const [ask, setAsk] = useState<{ id: "side" | "list" | null; n: number }>({ id: null, n: 0 });
  const [sideN, setSideN] = useState(0);
  const [listN, setListN] = useState(0);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
  const stop = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => {
    const t = timers;
    return () => t.current.forEach((x) => window.clearTimeout(x));
  }, []);

  const reset = (m: Mode) => {
    stop();
    setMode(m);
    setTruth(START);
    setShown(START);
    setAssigned(ROWS.map(() => false));
    setListed(ROWS.map(() => false));
    setLog([{ t: SAY.first }]);
    setCmp(null);
    setBare("wait");
    setAsk({ id: null, n: 0 });
    setSideN(0);
    setListN(0);
    setBusy(false);
  };

  const assign = (row: number) => {
    if (busy || assigned[row]) return;
    const nextTruth = truth.slice();
    nextTruth[0] -= 1;
    nextTruth[1] += 1;
    const nextAssigned = assigned.slice();
    nextAssigned[row] = true;
    setBusy(true);
    setCmp(null);
    setBare("wait");
    setTruth(nextTruth);
    setAssigned(nextAssigned);
    setLog((l) => [...l, { t: SAY.patch }]);
    const calls = CALLS[mode];
    calls.forEach((c, i) => {
      later(STEP_MS * (i + 1), () => {
        if (c.filter) {
          const hit = KEYS[mode].filter((k) => matches(c.filter!, k.slots));
          setCmp({ filter: c.filter, code: c.code });
          setLog((l) => [...l, { t: found(c, hit.length), k: hit.length ? "ok" : "bad" }]);
          if (hit.some((k) => k.id === "side")) {
            setShown(nextTruth);
            setAsk((a) => ({ id: "side", n: a.n + 1 }));
            setSideN((n) => n + 1);
          }
        } else {
          setCmp(null);
          setBare("reload");
          setListed(nextAssigned);
          setAsk((a) => ({ id: "list", n: a.n + 1 }));
          setListN((n) => n + 1);
          setLog((l) => [...l, { t: SAY.reload, k: "ok" }]);
        }
      });
    });
    later(STEP_MS * calls.length + 500, () => setBusy(false));
  };

  // a browser refresh mounts the layout again, so the sidebar asks for its count once more
  const refresh = () => {
    setShown(truth);
    setListed(assigned);
    setCmp(null);
    setBare("refresh");
    setAsk((a) => ({ id: "side", n: a.n + 1 }));
    setSideN((n) => n + 1);
    setListN((n) => n + 1);
    setLog((l) => [...l, { t: SAY.refresh }]);
  };

  const stale = truth.some((n, i) => n !== shown[i]);
  const left = ROWS.map((name, i) => ({ name, i })).filter((r) => !listed[r.i]);
  const server = (t: number[]) => `서버 값: ${STAGES[0]} ${t[0]}, ${STAGES[1]} ${t[1]}`;
  const serverAll = [0, 1, 2, 3].map((k) => server([START[0] - k, START[1] + k]));

  // plays by itself while on screen: two presses under the 2/27 code (the sidebar keeps its numbers), a refresh,
  // then the same presses under the 3/6 code
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["담당자 배정", 3600], ["담당자 배정", 3600], ["새로고침", 2600],
    ["3월 6일 코드", 1600], ["담당자 배정", 4000], ["담당자 배정", 4000],
    ["2월 27일 코드", 1800],
  ], { first: 1200 });

  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>행사 관리: 의뢰 접수에서 담당자 배정</span>
        <div className={e.seg} role="group" aria-label="어느 날의 코드로 실행할지">
          <button type="button" aria-pressed={mode === "feb"} onClick={() => reset("feb")}>2월 27일 코드</button>
          <button type="button" aria-pressed={mode === "mar"} onClick={() => reset("mar")}>3월 6일 코드</button>
        </div>
      </div>

      <div className={s.board} data-stage="">
        <div className={s.side}>
          <p className={s.cap}>사이드바</p>
          {STAGES.map((st, i) => (
            <div key={st} className={s.row} data-on={i === 0 || undefined}>
              {st}
              <b className={s.count} data-stale={truth[i] !== shown[i] || undefined} data-bump={(sideN > 0 && i < 2) || undefined}>
                <span key={`${i}-${sideN}`}>{shown[i]}</span>
              </b>
            </div>
          ))}
          <p className={s.server}><Held show={server(truth)} all={serverAll} /></p>
        </div>

        <div className={s.main}>
          <div className={s.list}>
            <p className={s.listHead}>
              의뢰 접수 ({left.length})
              <small>가상의 행사</small>
            </p>
            <div className={s.rows} key={`l${listN}`}>
              {left.map((r, j) => (
                <div key={r.name} className={s.item} style={{ ["--i" as string]: j }}>
                  {r.name}
                  <button type="button" className={s.assign} disabled={busy || assigned[r.i]} onClick={() => assign(r.i)}>
                    {assigned[r.i] ? "배정됨" : "담당자 배정"}
                  </button>
                </div>
              ))}
              {left.length === 0 && <p className={s.empty}>의뢰 접수 행사가 없어요</p>}
            </div>
          </div>
          <div className={s.tools}>
            <button type="button" className={e.btnGhost} onClick={() => reset(mode)}>처음으로</button>
            {/* stays in the row (hidden) under the 3/6 code, so the row never rewraps */}
            <button
              type="button"
              className={e.btnGhost}
              onClick={refresh}
              disabled={!stale || busy}
              aria-hidden={mode !== "feb" || undefined}
              style={{ visibility: mode === "feb" ? undefined : "hidden" }}
            >
              새로고침
            </button>
          </div>
          <div className={s.hold}>
            <div className={s.log} aria-hidden="true" style={{ visibility: "hidden" }}>{LOG_ROOM.map((t) => <div key={t}>{t}</div>)}</div>
            <div className={s.log} aria-live="polite">
              {log.slice(-4).map((x, i) => (
                <div key={Math.max(0, log.length - 4) + i} data-k={x.k}>{x.t}</div>
              ))}
            </div>
          </div>
        </div>

        <div className={s.cache}>
          <p className={s.cap}>캐시에 있는 query key</p>
          <div className={s.filter}>
            <span>필터</span>
            {cmp ? (
              <span className={s.slots}>
                <span key={cmp.code} className={s.slot} data-cmp="probe">
                  <i>0</i>
                  <code>{cmp.filter[0]}</code>
                </span>
              </span>
            ) : (
              <span key={bare} className={s.wait}>{NO_FILTER[bare]}</span>
            )}
          </div>
          {KEYS[mode].map((k) => {
            const r = cmp ? (matches(cmp.filter, k.slots) ? "hit" : "miss") : undefined;
            return (
              <div key={`${mode}${k.id}`} className={s.key}>
                {ask.id === k.id && <i key={ask.n} className={s.pulse} aria-hidden="true" />}
                <small>{k.label}</small>
                <span className={s.slots}>
                  {k.slots.map((x, i) => (
                    <span
                      key={i}
                      className={s.slot}
                      data-cmp={i === 0 ? r : undefined}
                      data-echo={(cmp && i > 0 && x === cmp.filter[0]) || undefined}
                    >
                      <i>{i}</i>
                      <code>{x}</code>
                    </span>
                  ))}
                </span>
                <span className={s.verdict} data-res={r}>
                  <Held show={r ? VERDICT[r] : ""} all={[VERDICT.hit, VERDICT.miss, ""]} />
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <p className={e.note}>
        재구성한 화면이에요. 행사와 숫자는 가상이에요. key 와 호출은 2월 27일과 3월 6일 코드 그대로이고, params 객체와 호출 앞의 queryClient 는 줄여 적었어요. 3월 5일에 바뀐 사이드바 key 는 다른 개발자의 코드예요. 호출 사이의 간격은 보기 쉽게 늘렸어요. 점선은 필터와 같은 글자가 다른 칸에 있다는 표시예요.
      </p>
    </div>
  );
}

// Every queryClient.resetQueries(...) call in event-plus-customer/src today (blame: all by the author), grouped by filter.
// Each was run through react-query 3.39.3 findAll against keys built the way useHttpQuery builds them: 0 found each time
// (scratchpad/eventplus-keymatch.cjs). No key in the app starts with these names, so the count does not depend on what is cached.
const TALLY: [string, number][] = [["'event'", 22], ["'events'", 8], ["'reference'", 1], ["'references'", 1]];

export function EventplusTally() {
  let at = 0;
  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>지금 저장소에 남은 resetQueries 32곳</span>
      </div>
      <div className={s.tally} role="table" aria-label="필터별 resetQueries 호출 수와 찾은 query 수">
        {TALLY.map(([f, n]) => {
          const from = at;
          at += n;
          return (
            <div key={f} className={s.trow} role="row">
              <code className={s.tfilter} role="rowheader">resetQueries({f})</code>
              <span className={s.tdots} aria-hidden="true">
                {Array.from({ length: n }, (_, i) => <i key={i} style={{ ["--i" as string]: from + i }} />)}
              </span>
              <span className={s.tn} role="cell">{n}곳</span>
              <b className={s.tres} role="cell">0개</b>
            </div>
          );
        })}
        <p className={s.tfoot}>
          오른쪽 숫자는 각 호출이 찾은 query 수예요. useHttpQuery 가 만든 key 는 <code>[URL, 요청 설정, 이름]</code> 순서라서 0번 칸이 언제나 URL 이에요. 0번 칸이 이 네 이름 가운데 하나인 key 는 저장소에 없어요.
        </p>
      </div>
    </div>
  );
}
