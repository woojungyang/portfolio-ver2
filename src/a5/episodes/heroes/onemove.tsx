// The onemove hero, a before/after slider over one table (hero options v4, onemove D; reference JuxtaposeJS, two frames
// of one place split by a line the reader can drag). One member table on page 2, the header checkbox pressed once.
// The table is drawn twice in one cell: below, as the code before 646f271 leaves it; on top, as the code after d369ad3
// leaves it, shown only above the line. The line comes down through the table, goes to the bottom, and stops between
// the second and third rows, so the end scene shows both: above it the fixed result, below it the old one.
//   before: the header checkbox's onClick was made on page 1 (useMemo(…, [isPageSelected]) in MemberTable.tsx), so the
//           press puts page 1's four members in selectedMembers; no row on page 2 is checked and the first effect unsets
//           the header check in the same tick (onemove.tsx act 3; onemoveSelect Before).
//   after:  the header passes the members it draws ([isPageSelected, members]), so page 2's four members are selected,
//           its four rows are checked and so is the header (onemove.tsx act 4; onemoveSelect After).
// The selectedMembers column stands for the array the page passes to the modals; the case's demo shows the same array
// under its table. Members are the demo's sample members (onemoveSelect MEMBERS). The labels are the demo's switch.
// At the end the handle is the reader's: drag it (or use the arrow keys on it) to move the line; the loop then stops.
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { Check, Cursor, Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./onemove.module.css";

type M = [string, string];
const PAGE1: M[] = [["김다온", "강남점"], ["이한결", "강남점"], ["박소율", "역삼점"], ["최윤후", "역삼점"]];
const PAGE2: M[] = [["정하린", "강남점"], ["한서진", "역삼점"], ["오지안", "강남점"], ["윤도경", "역삼점"]];

// the sheet has seven rows of one height (toolbar, header, four members, pager), so the line's places are sevenths:
// it goes down to the last member row (6/7, every member row fixed, the pager row still the old one) and comes back to
// between rows 2 and 3 (4/7)
const LOW = 6 / 7;
const END = 4 / 7;
/* 0 rest | 1 to the header checkbox | 2 press: page 1's members land in the list | 3 the pointer leaves |
   4 the line comes down past the last member | 5 holds there | 6 goes back up between rows 2 and 3 | 7 end scene */
const MS = [500, 800, 200, 1100, 1200, 700, 1000, 3000];
const LINE = [0, 0, 0, 0, LOW, LOW, END, END];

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

/** one whole sheet: the toolbar, the table on page 2 and the pager, as one version of the code leaves it */
function Sheet({ fixed, pressed }: { fixed: boolean; pressed: boolean }) {
  const list = pressed ? (fixed ? PAGE2 : PAGE1) : [];
  const from = fixed ? 2 : 1;
  const checked = pressed && fixed;
  const tag = fixed ? "수정 뒤 코드" : "수정 전 코드";
  return (
    <div className={s.sheet} data-fixed={fixed || undefined}>
      <div className={s.tr} data-bar="">
        <b>전체 회원 8명</b>
        <span className={s.tag}>{tag}</span>
      </div>
      <div className={s.tr} data-head="">
        <span><i className={s.box} data-on={checked || undefined} data-pt={fixed ? undefined : "head"}><Check /></i></span>
        <span>이름</span>
        <span data-more="">지점</span>
        <span><code>selectedMembers</code></span>
      </div>
      {PAGE2.map(([name, branch], r) => (
        <div key={name} className={s.tr} data-on={checked || undefined}>
          <span><i className={s.box} data-on={checked || undefined}><Check /></i></span>
          <span>{name}</span>
          <span data-more="">{branch}</span>
          <span className={s.sel}>{list[r] && <span className={s.selIn} style={vars({ "--i": r })}>{list[r][0]}<small>{from}p</small></span>}</span>
        </div>
      ))}
      <div className={s.tr} data-bar="">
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
  const pts = usePoints(box);
  const [hand, setHand] = useState<number | null>(null); // the reader's line, once they move it
  const drag = useRef(false);

  const pressed = hand !== null || i >= 2;
  const line = hand ?? LINE[i];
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
  const onKey = (e: KeyboardEvent<HTMLSpanElement>) => {
    const d = e.key === "ArrowUp" ? -1 / 7 : e.key === "ArrowDown" ? 1 / 7 : 0;
    if (!d) return;
    e.preventDefault();
    setHand((h) => Math.min(1, Math.max(0, Math.round(((h ?? line) + d) * 7) / 7)));
  };

  return (
    <div className={s.stage} ref={box}>
      {/* data-reset: the loop's return to the start fades the sheet in again, so the line and the list do not cut back at once */}
      <div className={s.split} ref={sheet} data-jump={jump || undefined} data-reset={(hand === null && i === 0) || undefined} style={vars({ "--p": line })}>
        <div aria-hidden="true"><Sheet fixed={false} pressed={pressed} /></div>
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
    size="narrow"
    label="회원 표 2페이지에서 헤더 체크박스를 누른 뒤의 결과. 가르는 선 위는 수정 뒤 코드로 2페이지 회원 네 명이 선택되고 행이 체크돼요. 선 아래는 수정 전 코드로 1페이지 회원이 선택되고 행은 체크되지 않아요."
    note="회원 이름은 데모용이에요."
    scene={<Scene />}
  />
);
export default Onemove;
