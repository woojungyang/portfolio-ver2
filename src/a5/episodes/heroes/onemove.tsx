// The onemove hero, a working part: one member table as the code before 646f271 / d369ad3 runs it (onemoveSelect's
// Before). The page opens on page 1, so the header checkbox's onClick is made there: useMemo(…, [isPageSelected]) in
// MemberTable.tsx keeps it while the page changes. The pointer goes to page 2 and presses the header checkbox:
// selectedMembers becomes 4 (page 1's members), the header check is set and unset in the same tick by the first
// effect (no page-2 member is selected), so no frame shows it, and no row on page 2 is checked. Then page 1: its four
// rows are checked and the effect checks the header. Checked in the live demo (onemove-hero-probe.cjs): header
// aria-checked true then false within 1ms, every animation frame false; page 1 rows true ×4, header true, 4개.
// Members are the demo's sample members (onemoveSelect MEMBERS).
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Check, Cursor, Frame, Stack, useLoop, type HeroProps } from "./core";
import s from "./onemove.module.css";

const PAGES: [string, string, string][][] = [
  [["김다온", "강남점", "10회권"], ["이한결", "강남점", "3개월권"], ["박소율", "역삼점", "20회권"], ["최윤후", "역삼점", "1개월권"]],
  [["정하린", "강남점", "10회권"], ["한서진", "역삼점", "6개월권"], ["오지안", "강남점", "20회권"], ["윤도경", "역삼점", "3개월권"]],
];
/* rest | to page 2, press, up | to the header checkbox, press, up (the count moves, the rows do not) | to page 1, press | end */
const MS = [800, 700, 180, 500, 700, 180, 1200, 700, 180, 3000];
const AT = ["rest", "p2", "p2", "p2", "head", "head", "head", "p1", "p1", "p1"];
const DOWN = new Set([2, 5, 8]);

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

function Scene() {
  const i = useLoop(MS);
  const page = i >= 2 && i < 8 ? 2 : 1;
  const picked = i >= 5; // selectedMembers holds page 1's four members from the press on page 2
  const shown = i >= 8; // back on page 1: its rows and the header are checked
  const box = useRef<HTMLDivElement>(null);
  const pts = usePoints(box);
  const at = pts[AT[i]];
  return (
    <div className={s.stage} ref={box}>
      <div className={s.top}>
        <b>전체 회원 8명</b>
        <span className={s.sel}>
          <code>selectedMembers</code>
          <Stack at={picked ? 1 : 0} items={["0개", "4개"]} className={s.n} />
        </span>
      </div>
      <div className={s.table} role="table" aria-label="회원 목록">
        <div className={s.tr} data-head="" role="row">
          <span role="columnheader">
            <i className={s.box} data-on={shown || undefined} data-pt="head" aria-label="이 페이지 전체 선택"><Check /></i>
          </span>
          <span role="columnheader">이름</span>
          <span role="columnheader">지점</span>
          <span role="columnheader" data-more="">수강권</span>
        </div>
        <div className={s.rows}>
          {PAGES.map((rows, k) => (
            <div key={k} className={s.page} data-on={page === k + 1 || undefined} aria-hidden={page !== k + 1 || undefined}>
              {rows.map(([name, branch, pass], r) => {
                const on = k === 0 && shown;
                return (
                  <div key={name} className={s.tr} data-on={on || undefined} role="row" style={{ ["--r" as string]: r }}>
                    <span role="cell"><i className={s.box} data-on={on || undefined}><Check /></i></span>
                    <span role="cell">{name}</span>
                    <span role="cell">{branch}</span>
                    <span role="cell" data-more="">{pass}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className={s.pager} aria-label="페이지">
        <span data-pt="p1" data-on={page === 1 || undefined}>1</span>
        <span data-pt="p2" data-on={page === 2 || undefined}>2</span>
      </div>
      <span className={s.rest} data-pt="rest" aria-hidden="true" />
      {at && <Cursor x={at.x} y={at.y} down={DOWN.has(i)} hidden={i === 0} jump={i === 0} />}
    </div>
  );
}

const Onemove = (p: HeroProps) => (
  <Frame
    p={p}
    size="narrow"
    label="회원 표의 2페이지에서 헤더 체크박스를 누르면 선택 수는 4가 되지만 그 페이지 행은 체크되지 않고, 1페이지로 가면 네 행이 체크돼 있는 장면"
    note="수정 전 코드가 하는 대로 그렸어요. 회원 이름은 데모용이에요."
    scene={<Scene />}
  />
);
export default Onemove;
