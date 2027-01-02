// The sasurea hero, after setosa.io's Image Kernels (hero board, option C): a big title, then a row you can point at.
// One cell per hook that all four role repositories have under src/hooks (HOOKS in sasureaMatrix, generated from the
// four repositories at the author's last commit: 41). Under the row, one line shows the cell the pointer rests on: the
// file, its line count in each repository (멘티, 멘토, 기업, 슈퍼관리자) and what kind of difference it is, since a file
// can have the same count in all four and still differ (the board's risk note, useMentoringQuery 28 x 4).
// A pointer rests on httpClient/useHttpClient (38 38 38 38), httpClient/useApiClient (91 91 91 88) and
// queryString/useQueryString (38 38 51 38), the board's three; then it leaves, and only the 17 cells whose file is the
// same bytes in all four take the case's blue. After the loop a visitor can point at (or tap) any cell.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { HOOKS } from "../sasureaMatrix";
import { Cursor, Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./sasurea.module.css";

const REPOS = ["멘티", "멘토", "기업", "슈퍼관리자"];
const KIND: Record<string, string> = { s: "바이트까지 같아요", r: "API 주소만 달라요", q: "따옴표와 빈 줄만 달라요", c: "코드가 달라요" };
const CELLS = HOOKS.map(([name, , why, ...lines], i) => ({ name, why, lines, i }));
const SAME = CELLS.filter((c) => c.why === "s");
/** a same cell's rank among the same cells, for the stagger of the blue */
const RANK = new Map(SAME.map((c, k) => [c.i, k]));
const at = (name: string) => CELLS.findIndex((c) => c.name === name);
const TOUR = [at("httpClient/useHttpClient"), at("httpClient/useApiClient"), at("queryString/useQueryString")];

/*  step  what happens                                         ms    pointer on
    0     the row, nothing shown, the pointer comes in         400   start, under the row
    1     it glides to useHttpClient                           650   TOUR[0]
    2     the line shows 38 38 38 38, 바이트까지 같아요        1500   TOUR[0]
    3     it glides to useApiClient                            450   TOUR[1]
    4     91 91 91 88, 코드가 달라요                          1500   TOUR[1]
    5     it glides to useQueryString                          900   TOUR[2]
    6     38 38 51 38, 코드가 달라요                          1500   TOUR[2]
    7     it leaves: the 17 same cells turn blue (end scene)  3000   hidden
    8     all back to grey                                     400   hidden */
const MS = [400, 650, 1500, 450, 1500, 900, 1500, 3000, 400];
const END = 7;
const AIM = [-1, 0, 0, 1, 1, 2, 2, -1, -1];
const SHOWN = [-1, -1, 0, 0, 1, 1, 2, -1, -1];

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

type Box = { l: number; t: number; w: number; h: number };
/** the cells' boxes in px from the scene's top left, and the scene's width; measured again on resize and font load */
function useBoxes(root: RefObject<HTMLDivElement | null>) {
  const [m, setM] = useState<{ w: number; at: Box[] } | null>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const r = el.getBoundingClientRect();
      const boxes = Array.from(el.querySelectorAll<HTMLElement>("[data-cell]")).map((b) => {
        const q = b.getBoundingClientRect();
        return { l: Math.round(q.left - r.left), t: Math.round(q.top - r.top), w: Math.round(q.width), h: Math.round(q.height) };
      });
      const next = { w: Math.round(r.width), at: boxes };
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
  const boxes = useBoxes(root);
  // a visitor's own pointing ends the replay: the cell they rest on shows, and the 17 stay blue
  const [touched, setTouched] = useState(false);
  const [own, setOwn] = useState<number | null>(null);
  const point = (i: number) => { setTouched(true); setOwn(i); };

  const shown = touched ? own ?? -1 : SHOWN[step] < 0 ? -1 : TOUR[SHOWN[step]];
  const blue = touched || step === END;
  const c = shown >= 0 ? CELLS[shown] : null;
  const summary = !c && blue;

  let cur: { x: number; y: number } | null = null;
  if (boxes && boxes.at.length === CELLS.length) {
    const spot = (b: Box) => (narrow ? { x: b.l + b.w / 2, y: b.t + b.h / 2 } : { x: b.l + b.w * 0.7, y: b.t + b.h * 0.72 });
    const home = boxes.at[TOUR[0]];
    const aim = AIM[step];
    cur = aim < 0 ? { x: Math.min(home.l + 90, boxes.w - 24), y: home.t + home.h + 46 } : spot(boxes.at[TOUR[aim]]);
  }

  return (
    <div className={s.ss} ref={root} data-step={step}>
      <p className={s.head}>
        <span>네 저장소에 모두 있는 훅 <b>{CELLS.length}</b>개</span>
        <span className={s.legend} data-on={blue || undefined}><i /><span>네 곳 모두 바이트까지 같은 파일 <b>{SAME.length}</b>개</span></span>
      </p>

      <div className={s.row} role="group" aria-label="훅 파일" onPointerLeave={() => setOwn(null)}>
        {CELLS.map((x) => (
          <button
            key={x.name}
            type="button"
            className={s.cell}
            data-cell=""
            data-on={shown === x.i || undefined}
            data-blue={(blue && x.why === "s") || undefined}
            style={vars({ "--k": RANK.get(x.i) ?? 0 })}
            aria-label={`${x.name}, ${x.lines.join(", ")}줄, ${KIND[x.why]}`}
            onPointerEnter={() => point(x.i)}
            onFocus={() => point(x.i)}
            onBlur={() => setOwn(null)}
            onClick={() => point(x.i)}
          />
        ))}
      </div>

      <div className={s.info} aria-hidden="true">
        <div className={s.file} data-off={summary || undefined}>
          <span className={s.name}>{c ? `${c.name}.js` : ""}</span>
          {REPOS.map((r, k) => (
            <span key={r} className={s.n}>
              <small>{r}</small>
              <b>{c ? c.lines[k] : ""}</b>
            </span>
          ))}
          <span className={s.kind} data-same={c?.why === "s" || undefined}>{c ? KIND[c.why] : ""}</span>
        </div>
        <p className={s.sum} data-off={!summary || undefined}>
          <span>{CELLS.length}개 가운데 <b>{SAME.length}</b>개만 네 저장소에서 바이트까지 같아요</span>
        </p>
      </div>

      {cur && <Cursor kind={narrow ? "touch" : "arrow"} x={cur.x} y={cur.y} hidden={touched || step >= END} jump={step === 0} />}
    </div>
  );
}

const Sasurea = (p: HeroProps) => (
  <Frame
    p={p}
    size="wide"
    big
    label={`네 저장소에 모두 있는 훅 ${CELLS.length}개를 칸으로 둔 줄이에요. 칸에 커서를 올리면 네 저장소의 줄 수가 나와요. useHttpClient 는 38, 38, 38, 38, useApiClient 는 91, 91, 91, 88, useQueryString 은 38, 38, 51, 38 이에요. 커서가 떠나면 바이트까지 같은 ${SAME.length}칸만 파랑으로 남아요.`}
    note="칸 하나가 네 저장소에 모두 있는 훅 파일 하나예요. 줄 수는 제 마지막 커밋의 네 저장소 그대로예요."
    scene={<Scene />}
  />
);
export default Sasurea;
