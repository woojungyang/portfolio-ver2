// EventPlus: one press, "assign a manager" on the 의뢰 접수 list, run under the code before and after the sidebar key changed.
// The calls and keys are the real ones from event-plus-customer (read only):
//   before  queryClient.resetQueries('events') then eventReLoad() (the list's refetch), ModalAssignManager.js at ecadfb94
//   after   the same, with queryClient.refetchQueries(['adminEventCount']) in between (4c306945, the author), after another
//           developer moved the sidebar count to useQuery(['adminEventCount', state]) (94d3535d)
//   every other query key is built by useHttpQuery as [url, config, ...extraQueryKey]
// A filter finds a key the way react-query 3.39.3 partialMatchKey does: slot by slot, starting at slot 0.
// The events and numbers are made up and params are shortened; the screen says so. The real function does not wait for the
// PATCH (await on mutate), so the demo shows the case where the server handled the PATCH first, and says so.
import { useEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./eventplusCache.module.css";

type Mode = "before" | "after";
type Log = { t: string; k?: "bad" | "ok" };
type CacheKey = { id: "side" | "list"; label: string; slots: string[] };
type Call = { code: string; filter?: string[] };

const STAGES = ["의뢰 접수", "구체화 진행", "구체화 완료", "입찰 진행"];
const START = [3, 2, 4, 1];
const ROWS = ["기업 송년회", "신제품 발표회", "임직원 워크숍"];
const EVENTS_URL = "'/api/v1/admin/events'";
const LIST: CacheKey = { id: "list", label: "의뢰 접수 목록", slots: [EVENTS_URL, "{ params }", "'events'"] };
const KEYS: Record<Mode, CacheKey[]> = {
  before: [{ id: "side", label: "사이드바 개수", slots: [EVENTS_URL, "{ params }"] }, LIST],
  after: [{ id: "side", label: "사이드바 개수 (바뀐 key)", slots: ["'adminEventCount'", "state"] }, LIST],
};
// (queryClient. is left off the log lines so they fit a phone; the code figures in the article show it)
const RESET: Call = { code: "resetQueries('events')", filter: ["'events'"] };
const COUNT: Call = { code: "refetchQueries(['adminEventCount'])", filter: ["'adminEventCount'"] };
const RELOAD: Call = { code: "eventReLoad()" };
const CALLS: Record<Mode, Call[]> = { before: [RESET, RELOAD], after: [RESET, COUNT, RELOAD] };
const SAY = {
  first: "의뢰 접수 목록을 연 상태",
  patch: "PATCH 담당자 배정 → 구체화 진행",
  reload: "eventReLoad() → 목록을 다시 가져옴",
  refresh: "새로고침 → 레이아웃부터 다시 마운트",
};
const found = (c: Call, n: number) => `${c.code} → ${n}개 찾음`;
/* the four longest lines the log can hold at once size the log box, so it keeps one height */
const LOG_ROOM = [found(COUNT, 1), found(RESET, 0), SAY.refresh, SAY.reload];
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
const still = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type State = {
  mode: Mode; truth: number[]; shown: number[]; assigned: boolean[]; listed: boolean[]; log: Log[];
  cmp: { filter: string[]; code: string } | null; bare: keyof typeof NO_FILTER;
};
const FIRST: State = {
  mode: "before", truth: START, shown: START, assigned: ROWS.map(() => false), listed: ROWS.map(() => false),
  log: [{ t: SAY.first }], cmp: null, bare: "wait",
};
/* the still picture for reduced motion: two presses under the code after the change, stopped where the sidebar count was found */
const LAST: State = {
  mode: "after", truth: [1, 4, 4, 1], shown: [1, 4, 4, 1], assigned: [true, true, false], listed: [true, true, false],
  log: [{ t: SAY.patch }, { t: found(RESET, 0), k: "bad" }, { t: found(COUNT, 1), k: "ok" }, { t: SAY.reload, k: "ok" }],
  cmp: { filter: COUNT.filter!, code: COUNT.code }, bare: "reload",
};

export function EventplusCache() {
  const [init] = useState<State>(() => (still() ? LAST : FIRST));
  const [mode, setMode] = useState<Mode>(init.mode);
  const [truth, setTruth] = useState(init.truth);
  const [shown, setShown] = useState(init.shown);
  const [assigned, setAssigned] = useState<boolean[]>(init.assigned);
  const [listed, setListed] = useState<boolean[]>(init.listed);
  const [log, setLog] = useState<Log[]>(init.log);
  const [cmp, setCmp] = useState(init.cmp);
  const [bare, setBare] = useState<keyof typeof NO_FILTER>(init.bare);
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
    setTruth(FIRST.truth);
    setShown(FIRST.shown);
    setAssigned(FIRST.assigned);
    setListed(FIRST.listed);
    setLog(FIRST.log);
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

  // plays by itself while on screen: two presses under the code before the change (the sidebar keeps its numbers),
  // a refresh, then the same presses under the code after the change
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["담당자 배정", 3600], ["담당자 배정", 3600], ["새로고침", 2600],
    ["바뀐 코드", 1600], ["담당자 배정", 4000], ["담당자 배정", 4000],
    ["당시 코드", 1800],
  ], { first: 1200 });

  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>행사 관리: 의뢰 접수에서 담당자 배정</span>
        <div className={e.seg} role="group" aria-label="어느 코드로 실행할지">
          <button type="button" aria-pressed={mode === "before"} onClick={() => reset("before")}>당시 코드</button>
          <button type="button" aria-pressed={mode === "after"} onClick={() => reset("after")}>바뀐 코드</button>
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
            {/* stays in the row (hidden) under the code after the change, so the row never rewraps */}
            <button
              type="button"
              className={e.btnGhost}
              onClick={refresh}
              disabled={!stale || busy}
              aria-hidden={mode !== "before" || undefined}
              style={{ visibility: mode === "before" ? undefined : "hidden" }}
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
        재구성한 화면이에요. 행사와 숫자는 가상이고, key 와 호출은 두 코드 모두 당시 그대로예요. params 객체와 호출 앞의 queryClient 는 줄여 적었어요. 바뀐 코드의 사이드바 key 는 다른 개발자가 바꾼 코드예요. 실제 배정 함수는 PATCH 응답을 기다리지 않고 바로 다음 줄을 불러요. 데모는 서버가 PATCH 를 먼저 처리한 경우이고, 호출 사이의 간격은 보기 쉽게 늘렸어요. 점선은 필터와 같은 글자가 다른 칸에 있다는 표시예요.
      </p>
    </div>
  );
}
