// The eventplus hero, after Nx (hero options v4, E): pick a block and the screens that use it light up.
// Above, three of the 12 shared blocks of src/components/events/event; below, the stage detail screens of the two
// roles, one cell per screen by its stage name (admin 10, partner 8). A pointer presses 정산, then 상세 견적 협의, then
// 행사 기본 정보, and the screens of both roles that render the block light up together: 4, then 8, then all 18.
// Which screen renders which block is the block list of EventplusBoard (eventplusBlocks.tsx, taken from the pages' JSX
// at the author's last commit 4db51050), counted again for this hero:
//   EventSettlement            the settlement stages of each role only (lines 62-63 and 75-76)            2 + 2 = 4
//   EventEstimateConsultation  A_CON and C_CON, from the contract stage on (lines 52, 60-63; 67, 73-76)   4 + 4 = 8
//   EventBasic                 BASE, in every stage list (line 47)                                       10 + 8 = 18
// Stage names are the demo's (lines 54-63, 69-76). The partner row sits under the last eight admin columns, so the
// stages of one name stand one above the other, 미팅 진행 to 정산 완료. After the loop a visitor can press the blocks.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Cursor, Frame, Stack, useLoop, vars, type HeroProps } from "./core";
import s from "./eventplus.module.css";

const B = "EventBasic", E = "EventEstimateConsultation", S = "EventSettlement";
const BLOCKS = [
  { id: B, label: "행사 기본 정보" },
  { id: E, label: "상세 견적 협의" },
  { id: S, label: "정산" },
];

type Stage = { name: string; uses: string[] };
const ADMIN: Stage[] = [
  { name: "의뢰 접수", uses: [B] },
  { name: "구체화 진행", uses: [B] },
  { name: "구체화 완료", uses: [B] },
  { name: "입찰 진행", uses: [B] },
  { name: "입찰 마감", uses: [B] },
  { name: "미팅 진행", uses: [B] },
  { name: "계약 진행", uses: [B, E] },
  { name: "매칭 완료", uses: [B, E] },
  { name: "정산 진행", uses: [B, E, S] },
  { name: "정산 완료", uses: [B, E, S] },
];
const COMPANY: Stage[] = [
  { name: "입찰 요청", uses: [B] },
  { name: "입찰 완료", uses: [B] },
  { name: "선정 입찰", uses: [B] },
  { name: "미팅 진행", uses: [B] },
  { name: "계약 진행", uses: [B, E] },
  { name: "매칭 완료", uses: [B, E] },
  { name: "정산 진행", uses: [B, E, S] },
  { name: "정산 완료", uses: [B, E, S] },
];
const COLS = ADMIN.length;
const ROWS = [
  { label: "관리자", stages: ADMIN, off: 0 },
  { label: "파트너사", stages: COMPANY, off: COLS - COMPANY.length },
];
const TOTAL = ADMIN.length + COMPANY.length;
/** how many detail screens render the block: 18, 8 and 4 */
const used = (id: string) => ROWS.reduce((n, r) => n + r.stages.filter((st) => st.uses.includes(id)).length, 0);
const COUNTS = ["0개", ...BLOCKS.map((b) => `${used(b.id)}개`)];

/*  step  what happens                                    ms    chosen block   pointer
    0     nothing chosen, the pointer comes in           400   none           start, beside 정산
    1     it glides to 정산                              750   none           정산
    2     it presses: 4 screens light                    250   정산           down
    3     they stay lit                                  950   정산
    4     it glides to 상세 견적 협의                      750   정산           상세 견적 협의
    5     it presses: 8 screens                          250   상세 견적 협의   down
    6     they stay lit                                  950   상세 견적 협의
    7     it glides to 행사 기본 정보                      750   상세 견적 협의   행사 기본 정보
    8     it presses: all 18                             250   행사 기본 정보   down
    9     end scene                                     3000   행사 기본 정보
    10    all go dark, the pointer leaves                400   none           hidden */
const MS = [400, 750, 250, 950, 750, 250, 950, 750, 250, 3000, 400];
const END = 9;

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
/** the block buttons' boxes, in px from the scene's top left, and the scene's width; measured again when the scene
 *  resizes or the fonts arrive */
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
  // a visitor's own press ends the replay: their block stays chosen and the pointer goes
  const [pick, setPick] = useState<number | null>(null);

  const played = step < 2 || step === 10 ? -1 : step < 5 ? 2 : step < 8 ? 1 : 0;
  const chosen = pick ?? played;
  const aim = step === 0 ? -1 : step < 4 ? 2 : step < 7 ? 1 : 0;
  const down = step === 2 || step === 5 || step === 8;

  // the arrow's tip presses the lower right of a button, so it covers little of the label; the finger presses its middle
  // and lifts off once the screens have lit, so the chosen label reads in the holds and the end scene
  const lift = narrow && (step === 3 || step === 6 || step === 9);
  const spot = (b: Box): Spot => (narrow ? { x: b.l + b.w / 2, y: b.t + b.h / 2 } : { x: b.l + b.w * 0.74, y: b.t + b.h * 0.7 });
  let cur: Spot | null = null;
  if (spots && spots.at.length === BLOCKS.length) {
    const last = spot(spots.at[BLOCKS.length - 1]);
    cur = aim < 0 ? { x: Math.min(last.x + 72, spots.w - 24), y: last.y + 40 } : spot(spots.at[aim]);
  }

  return (
    <div className={s.ep} ref={root} data-step={step}>
      <div className={s.top}>
        <span className={s.lab}>공용 블록</span>
        <div className={s.btns} role="group" aria-label="공용 블록">
          {BLOCKS.map((b, i) => (
            <button key={b.id} type="button" className={s.btn} data-block="" aria-pressed={chosen === i} onClick={() => setPick(i)}>
              {b.label}
            </button>
          ))}
        </div>
        <p className={s.count}>
          상세 화면 {TOTAL}개 가운데 <b aria-hidden="true"><Stack at={chosen + 1} items={COUNTS} /></b>
          <span className={s.sr}>{COUNTS[chosen + 1]}</span>
        </p>
      </div>

      <div className={s.grid} aria-hidden="true">
        {ROWS.map((r, ri) => [
          <span key={r.label} className={s.lab} style={vars({ "--dc": 1, "--dr": ri + 1, "--mc": ri + 1, "--mr": 1 })}>{r.label}</span>,
          ...r.stages.map((st, i) => {
            const col = r.off + i;
            const on = chosen >= 0 && st.uses.includes(BLOCKS[chosen].id);
            const [a, z] = st.name.split(" ");
            return (
              <span
                key={`${r.label}-${st.name}`}
                className={s.cell}
                data-on={on || undefined}
                style={vars({ "--dc": 2 + col, "--dr": ri + 1, "--mc": ri + 1, "--mr": 2 + col, "--k": COLS - 1 - col })}
              >
                <span>{a}</span> <span>{z}</span>
              </span>
            );
          }),
        ])}
      </div>

      {cur && (
        <Cursor
          kind={narrow ? "touch" : "arrow"}
          x={cur.x}
          y={cur.y}
          down={down && pick === null}
          hidden={step === 10 || pick !== null || lift}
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
    label="공용 블록 정산, 상세 견적 협의, 행사 기본 정보를 차례로 누르면 그 블록을 쓰는 관리자와 파트너사 상세 화면이 함께 켜져요. 4개, 8개, 18개예요."
    note="칸 하나가 단계별 상세 화면 하나예요. 블록 목록은 제 마지막 커밋의 화면 코드 그대로예요."
    scene={<Scene />}
  />
);
export default Eventplus;
