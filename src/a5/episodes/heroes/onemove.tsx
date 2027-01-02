// The onemove hero, a before/after slider over one table (hero options v4, onemove D; reference JuxtaposeJS, two frames
// of one place split by a line the reader can drag). One member table on page 2, the header checkbox pressed once.
// Above the table, one line: the selectedMembers list. The list line, the table and the pager are drawn twice in one
// cell: below, as the code before 646f271 leaves them; on top, as the code after d369ad3 leaves them, shown only above
// the line. The line starts at the list line, comes down to the bottom of the table, and stops between the second and
// third rows, so the end scene shows both: above it the fixed result, below it the old one.
//   before: the header checkbox's onClick was made on page 1 (useMemo(..., [isPageSelected]) in MemberTable.tsx), so the
//           press puts page 1's four members in selectedMembers; no row on page 2 is checked and the first effect unsets
//           the header check in the same tick (onemove.tsx act 3; onemoveSelect Before).
//   after:  the header passes the members it draws ([isPageSelected, members]), so page 2's four members are selected,
//           its four rows are checked and so is the header (onemove.tsx act 4; onemoveSelect After).
// The list line is the array the page passes to the modals (onemove.tsx act 1); the case's demo shows it by the table
// with each member's page ("1p") and "비어 있음" when it is empty. Members, branches and passes are the demo's sample
// members (onemoveSelect MEMBERS), the columns are the demo table's. The labels are the demo's switch.
// At the end the handle is the reader's: drag it (or use the arrow keys on it) to move the line; the loop then stops.
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { Check, Cursor, Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./onemove.module.css";

const PAGE1 = ["김다온", "이한결", "박소율", "최윤후"];
const PAGE2: [string, string, string][] = [["정하린", "강남점", "10회권"], ["한서진", "역삼점", "6개월권"], ["오지안", "강남점", "20회권"], ["윤도경", "역삼점", "3개월권"]];

/* 0 rest | 1 to the header checkbox | 2 press: page 1's members land in the list line | 3 the pointer leaves |
   4 the line comes down from the list line to the bottom of the table | 5 holds there | 6 goes back up between rows 2
   and 3 | 7 end scene */
const MS = [500, 800, 200, 1100, 1200, 700, 1000, 3000];
const LINE: ("top" | "low" | "end")[] = ["top", "top", "top", "top", "low", "low", "end", "end"];

type Pt = { x: number; y: number };
/** centres of the [data-pt] elements inside ref, in px from its top left; measured again when it resizes */
function usePoints(ref: RefObject<HTMLElement | null>) {
  const [pts, setPts] = useState<Record<string, Pt>>({});
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const next: Record<string, Pt> = {};
      el.querySelectorAll<HTMLElement>("[data-pt]").forEach((n) => {
        const b = n.getBoundingClientRect();
        next[n.dataset.pt as string] = { x: Math.round(b.left - r.left + b.width / 2), y: Math.round(b.top - r.top + b.height / 2) };
      });
      setPts((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return pts;
}

type Edges = { all: number[]; low: number; end: number };
/** the tops of the sheet's rows as fractions of its height (the list line is taller on a phone, so they are measured):
 *  low is the bottom of the table (the pager's top), end is the top of the third member row */
function useEdges(ref: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState<Edges>({ all: [0, 1 / 7, 2 / 7, 3 / 7, 4 / 7, 5 / 7, 6 / 7, 1], low: 6 / 7, end: 4 / 7 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      if (!r.height) return;
      const at = (n: Element | null) => (n ? Math.round(((n.getBoundingClientRect().top - r.top) / r.height) * 1000) / 1000 : 0);
      const next: Edges = {
        all: [...Array.from(el.querySelectorAll("[data-row]"), at), 1],
        low: at(el.querySelector("[data-edge='low']")),
        end: at(el.querySelector("[data-edge='end']")),
      };
      setEdges((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return edges;
}

/** one whole sheet: the list line, the table on page 2 and the pager, as one version of the code leaves them */
function Sheet({ fixed, pressed }: { fixed: boolean; pressed: boolean }) {
  const list = pressed ? (fixed ? PAGE2.map((m) => m[0]) : PAGE1) : [];
  const from = fixed ? 2 : 1;
  const checked = pressed && fixed;
  const tag = fixed ? "수정 뒤 코드" : "수정 전 코드";
  return (
    <div className={s.sheet} data-fixed={fixed || undefined}>
      <div className={s.list} data-row="">
        <code>selectedMembers</code>
        <span className={s.names}>
          {list.length
            ? list.map((name, r) => <span key={name} className={s.name} style={vars({ "--i": r })}>{name}<small>{from}p</small></span>)
            : <span className={s.empty}>비어 있음</span>}
        </span>
        <span className={s.tag}>{tag}</span>
      </div>
      <div className={s.tr} data-head="" data-row="">
        <span><i className={s.box} data-on={checked || undefined} data-pt={fixed ? undefined : "head"}><Check /></i></span>
        <span>이름</span>
        <span>지점</span>
        <span data-more="">수강권</span>
      </div>
      {PAGE2.map(([name, branch, pass], r) => (
        <div key={name} className={s.tr} data-on={checked || undefined} data-row="" data-edge={r === 2 ? "end" : undefined}>
          <span><i className={s.box} data-on={checked || undefined}><Check /></i></span>
          <span>{name}</span>
          <span>{branch}</span>
          <span data-more="">{pass}</span>
        </div>
      ))}
      <div className={s.tr} data-bar="" data-row="" data-edge="low">
        <span className={s.pager}><span>1</span><span data-on="">2</span></span>
        <span className={s.tag}>{tag}</span>
      </div>
    </div>
  );
}

function Scene() {
  const i = useLoop(MS);
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLDivElement>(null);
  const pts = usePoints(box);
  const edges = useEdges(before);
  const [hand, setHand] = useState<number | null>(null); // the reader's line, once they move it
  const drag = useRef(false);

  const pressed = hand !== null || i >= 2;
  const stop = LINE[i];
  const line = hand ?? (stop === "top" ? 0 : edges[stop]);
  const jump = hand !== null || i === 0;
  const showLine = hand !== null || i >= 4;
  const at = i === 0 ? pts.rest : pts.head;

  const place = (clientY: number) => {
    const r = sheet.current?.getBoundingClientRect();
    if (!r) return;
    setHand(Math.min(1, Math.max(0, (clientY - r.top) / r.height)));
  };
  const onDown = (e: PointerEvent<HTMLSpanElement>) => {
    drag.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    place(e.clientY);
  };
  const onMove = (e: PointerEvent<HTMLSpanElement>) => { if (drag.current) place(e.clientY); };
  const onUp = () => { drag.current = false; };
  // the arrow keys move the line one row at a time
  const onKey = (e: KeyboardEvent<HTMLSpanElement>) => {
    const d = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
    if (!d) return;
    e.preventDefault();
    const now = hand ?? line;
    const next = d > 0 ? edges.all.find((x) => x > now + 0.001) : [...edges.all].reverse().find((x) => x < now - 0.001);
    setHand(next ?? (d > 0 ? 1 : 0));
  };

  return (
    <div className={s.stage} ref={box}>
      {/* data-reset: the loop's return to the start fades the sheet in again, so the line and the list do not cut back at once */}
      <div className={s.split} ref={sheet} data-jump={jump || undefined} data-reset={(hand === null && i === 0) || undefined} style={vars({ "--p": line })}>
        <div ref={before} aria-hidden="true"><Sheet fixed={false} pressed={pressed} /></div>
        <div className={s.reveal} aria-hidden="true">
          <div className={s.counter}><Sheet fixed pressed /></div>
        </div>
        <div className={s.rail} data-on={showLine || undefined}>
          <i className={s.rule} />
          <span
            className={s.knob}
            role="slider"
            tabIndex={0}
            aria-label="수정 전과 수정 뒤를 가르는 선"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(line * 100)}
            aria-valuetext={`위 ${Math.round(line * 100)}% 수정 뒤`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
          >
            <svg viewBox="0 0 12 16" aria-hidden="true"><path d="M2.5 6 6 2.5 9.5 6M2.5 10 6 13.5 9.5 10" /></svg>
          </span>
        </div>
      </div>
      <span className={s.rest} data-pt="rest" aria-hidden="true" />
      {at && <Cursor x={at.x} y={at.y} down={i === 2} hidden={hand !== null || i === 0 || i >= 3} jump={i === 0} />}
    </div>
  );
}

const Onemove = (p: HeroProps) => (
  <Frame
    p={p}
    size="wide"
    layout="center"
    big
    label="회원 표 2페이지에서 헤더 체크박스를 누른 뒤의 결과. 수정 전 코드는 표 위 선택 목록에 1페이지 회원 네 명이 들어가고 행은 체크되지 않아요. 가르는 선이 지나간 곳은 수정 뒤 코드로, 선택 목록에 2페이지 회원 네 명이 들어가고 네 행이 모두 체크돼요."
    note="회원 이름은 데모용이에요."
    scene={<Scene />}
  />
);
export default Onemove;
