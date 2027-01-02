// The eventplus hero, after Nx (hero options v4, E): a large title, and under it a toy the reader can press.
// Above, what was suspected and what was called: staleTime: 0, resetQueries('events'), refetchQueries(['adminEventCount']).
// Below, four query cells with their keys as they are in event-plus-customer (read only); slot 0 is bold:
//   의뢰 접수 목록            ['/api/v1/admin/events', { params }, 'events']   confirmed-request/index.js (useHttpQuery)
//   사이드바 개수 (당시 key)   ['/api/v1/admin/events', { params }]             Navigation.js before 94d3535d
//   사이드바 개수 (바뀐 key)   ['adminEventCount', state]                      94d3535d, another developer
//   알림 배지                 ['headerNotifications']                          d41ec2a0, the author
// The pointer presses the three in turn. staleTime: 0 only marks the four stale (react-query 3 reads staleTime in isStale
// only), so 0 of 4 are requested again; resetQueries('events') puts the filter's slot 0 beside each cell's slot 0 and none
// matches (partialMatchKey compares from slot 0), 0; refetchQueries(['adminEventCount']) matches the changed sidebar key, 1.
// The four cells are the repository's keys side by side, not one cache at one moment, and staleTime: 0 is not in the
// repository (the case tells it as a thought); the note under the scene says both. After the loop a visitor can press.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Cursor, Frame, Stack, useLoop, type HeroProps } from "./core";
import s from "./eventplus.module.css";

const TRIES = [
  { id: "stale", label: "staleTime: 0" },
  { id: "reset", label: "resetQueries('events')", filter: "'events'" },
  { id: "count", label: "refetchQueries(['adminEventCount'])", filter: "'adminEventCount'" },
];

type Query = { id: string; name: string; slots: string[]; note?: string };
const QUERIES: Query[] = [
  { id: "list", name: "의뢰 접수 목록", slots: ["'/api/v1/admin/events'", "{…}", "'events'"] },
  { id: "old", name: "사이드바 개수 (당시 key)", slots: ["'/api/v1/admin/events'", "{…}"] },
  { id: "new", name: "사이드바 개수 (바뀐 key)", slots: ["'adminEventCount'", "state"], note: "다른 개발자가 바꾼 key" },
  { id: "badge", name: "알림 배지", slots: ["'headerNotifications'"] },
];
/** how many of the four each press requests again: the filter finds a query when its slot 0 equals the key's slot 0 */
const found = (i: number) => {
  const f = TRIES[i].filter;
  return f ? QUERIES.filter((q) => q.slots[0] === f).length : 0;
};
const COUNTS = ["0개", ...TRIES.map((_, i) => `${found(i)}개`)];

/*  step  what happens                                          ms    chosen                pointer
    0     nothing chosen, the pointer comes in                  400   none                  start, beside the last
    1     it glides to staleTime: 0                             750   none                  staleTime: 0
    2     it presses: the four cells are marked stale, 0        250   staleTime: 0          down
    3     they stay marked                                     1300   staleTime: 0
    4     it glides to resetQueries('events')                   750   staleTime: 0          resetQueries
    5     it presses: 'events' beside every slot 0, 0           250   resetQueries          down
    6     the filter stays beside slot 0, no cell matches      1100   resetQueries
    7     the filter goes, 0 stays                              700   resetQueries
    8     it glides to refetchQueries(['adminEventCount'])      750   resetQueries          refetchQueries
    9     it presses: the changed sidebar key lights, 1         250   refetchQueries        down
    10    the filter stays beside slot 0                        900   refetchQueries
    11    end scene                                            3000   refetchQueries
    12    all go dark, the pointer leaves                       400   none                  hidden */
const MS = [400, 750, 250, 1300, 750, 250, 1100, 700, 750, 250, 900, 3000, 400];
const END = 11;
const PROBE_MS = 1200;

const NARROW = "(max-width: 860px)";
function useNarrow() {
  const [n, setN] = useState(() => typeof window !== "undefined" && window.matchMedia(NARROW).matches);
  useEffect(() => {
    const m = window.matchMedia(NARROW);
    const on = () => setN(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return n;
}

type Spot = { x: number; y: number };
type Box = { l: number; t: number; w: number; h: number };
/** the buttons' boxes, in px from the scene's top left, and the scene's width; measured again when the scene resizes
 *  or the fonts arrive */
function useSpots(root: RefObject<HTMLDivElement | null>) {
  const [m, setM] = useState<{ w: number; at: Box[] } | null>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const r = el.getBoundingClientRect();
      const at = Array.from(el.querySelectorAll<HTMLElement>("[data-block]")).map((b) => {
        const q = b.getBoundingClientRect();
        return { l: Math.round(q.left - r.left), t: Math.round(q.top - r.top), w: Math.round(q.width), h: Math.round(q.height) };
      });
      const next = { w: Math.round(r.width), at };
      setM((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { alive = false; ro.disconnect(); };
  }, [root]);
  return m;
}

function Scene() {
  const step = useLoop(MS, END);
  const narrow = useNarrow();
  const root = useRef<HTMLDivElement>(null);
  const spots = useSpots(root);
  // a visitor's own press ends the replay: their choice stays and the pointer goes; a filter press shows its probe a moment
  const [pick, setPick] = useState<number | null>(null);
  const [probing, setProbing] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const press = (i: number) => {
    setPick(i);
    window.clearTimeout(timer.current);
    setProbing(!!TRIES[i].filter);
    timer.current = window.setTimeout(() => setProbing(false), PROBE_MS);
  };

  const played = step < 2 || step === 12 ? -1 : step < 5 ? 0 : step < 9 ? 1 : 2;
  const chosen = pick ?? played;
  const aim = step === 0 ? -1 : step < 4 ? 0 : step < 8 ? 1 : 2;
  const down = step === 2 || step === 5 || step === 9;
  const probe = pick === null ? step === 5 || step === 6 || step === 9 || step === 10 : probing;
  const filter = chosen >= 0 ? TRIES[chosen].filter : undefined;

  // the arrow's tip presses the lower right of a button, so it covers little of the label; the finger presses its middle
  // and lifts off once the cells have changed, so the chosen label reads in the holds and the end scene
  const lift = narrow && [3, 6, 7, 10, 11].includes(step);
  const spot = (b: Box): Spot => (narrow ? { x: b.l + b.w / 2, y: b.t + b.h / 2 } : { x: b.l + b.w * 0.74, y: b.t + b.h * 0.7 });
  let cur: Spot | null = null;
  if (spots && spots.at.length === TRIES.length) {
    const last = spot(spots.at[TRIES.length - 1]);
    cur = aim < 0 ? { x: Math.min(last.x + 72, spots.w - 24), y: last.y + 40 } : spot(spots.at[aim]);
  }

  return (
    <div className={s.ep} ref={root} data-step={step}>
      <div className={s.top}>
        <span className={s.lab}>의심한 것과 부른 것</span>
        <div className={s.btns} role="group" aria-label="의심한 것과 부른 것">
          {TRIES.map((b, i) => (
            <button key={b.id} type="button" className={s.btn} data-block="" aria-pressed={chosen === i} onClick={() => press(i)}>
              {b.label}
            </button>
          ))}
        </div>
        <p className={s.count} data-off={chosen < 0 || undefined}>
          다시 요청한 query {QUERIES.length}개 가운데 <b aria-hidden="true"><Stack at={chosen + 1} items={COUNTS} /></b>
          <span className={s.sr}>{COUNTS[chosen + 1]}</span>
        </p>
      </div>

      <div className={s.grid} aria-hidden="true">
        {QUERIES.map((q) => {
          const hit = !!filter && q.slots[0] === filter;
          const on = chosen === 2 && hit;
          return (
            <div key={q.id} className={s.cell} data-on={on || undefined}>
              <span className={s.name}>{q.name}</span>
              <span className={s.badge} data-show={chosen === 0 || undefined} data-mono="">stale</span>
              <span className={s.badge} data-show={on || undefined} data-tone="on">다시 요청</span>
              {/* while the filter's slot 0 sits beside the key's slot 0, the rest of the key steps back: only slot 0 is compared */}
              <span className={s.key} data-probe={(probe && !!filter) || undefined}>
                <span className={s.br}>[</span>
                <span className={s.slot} data-first="">
                  {q.slots[0]}
                  <span className={s.probe} data-res={hit ? "hit" : "miss"}>
                    <i>{hit ? "=" : "≠"}</i>
                    <code>{filter ?? TRIES[2].filter}</code>
                  </span>
                </span>
                <span className={s.rest}>
                  {q.slots.slice(1).map((x) => [
                    <span key={`${x}-c`} className={s.br}>,</span>,
                    <span key={x} className={s.slot}>{x}</span>,
                  ])}
                  <span className={s.br}>]</span>
                </span>
              </span>
              {q.note && <span className={s.note}>{q.note}</span>}
            </div>
          );
        })}
      </div>

      {cur && (
        <Cursor
          kind={narrow ? "touch" : "arrow"}
          x={cur.x}
          y={cur.y}
          down={down && pick === null}
          hidden={step === 12 || pick !== null || lift}
          jump={step === 0}
        />
      )}
    </div>
  );
}

const Eventplus = (p: HeroProps) => (
  <Frame
    p={p}
    size="full"
    layout="center"
    big
    label="staleTime: 0, resetQueries('events'), refetchQueries(['adminEventCount']) 를 차례로 누르면 아래 query 네 개 가운데 다시 요청한 수가 떠요. staleTime: 0 은 stale 표시만 붙여 0개, resetQueries 는 0번 칸이 'events' 인 key 가 없어 0개, refetchQueries 는 0번 칸이 같은 바뀐 사이드바 key 를 찾아 1개예요."
    note="칸은 저장소에 있는 query key 를 모은 것이고, 굵은 글자가 key 의 0번 칸이에요. staleTime: 0 은 당시 생각이라 저장소에는 없어요."
    scene={<Scene />}
  />
);
export default Eventplus;
