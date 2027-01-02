// The onemove hero, a before/after slider over one divider (hero options v4, onemove D; reference JuxtaposeJS, two frames
// of one place split by a line the reader can drag). On top, the divider's class as the case quotes it
// (onemove.tsx act 1 and the last diff: border-b-[0.5px] border-b-[#ACACAC]). Under it one band: the place the divider
// runs through, drawn large enough to see device pixels, twice in one cell.
//   left of the split, a retina screen (devicePixelRatio 2): device pixels of 8px, the line paints one row of them,
//         CSS 0.5px; Computed 0.5px (onemove.tsx act 2, "Chrome 159 측정" in its evidence).
//   right of the split, a monitor (devicePixelRatio 1): device pixels of 16px, the line paints one row of them, CSS 1px,
//         twice as thick; Computed 1px. The browser paints a border in whole device pixels and at least one row.
// Both rows end on the same edge, since a bottom border lies inside the element's box. The pictures are drawn, not read
// from the reader's screen, so they look the same on any screen: every size is a whole number of CSS px.
// The split starts at the right end (the whole band a retina screen), a pointer takes the handle and drags it to the
// left end (the whole band a monitor), brings it back to the middle and lets go. At the end the handle is the reader's:
// drag it (or use the arrow keys on it) to move the split; the loop then stops.
import { useContext, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Cursor, Frame, Live, still, useLoop, vars, type HeroProps } from "./core";
import s from "./onemove.module.css";

/* 0 rest, the split at the right end | 1 the pointer comes to the handle | 2 press | 3 drags it to the left end |
   4 holds there | 5 drags it back to the middle | 6 lets go | 7 end scene */
const MS = [1300, 700, 200, 2600, 800, 1400, 250, 3000];
const END = MS.length - 1;
/** where the split is in each step, as a fraction of the band from its left edge, and how long the move into it takes */
const P = [1, 1, 1, 0, 0, 0.5, 0.5, 0.5];
const DUR = [0, 0, 0, 2400, 2400, 1200, 1200, 1200];
/** the band's height (11 monitor pixels of 16px, in onemove.module.css), and the pointer's places on the split */
const H = 176;
const REST = { x: -76, y: H / 2 + 52 };
const GRAB = { x: 3, y: H / 2 + 4 };
/** one arrow key press moves the split by this much */
const STEP = 0.05;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

function Scene() {
  const loop = useLoop(MS, END);
  const i = still() ? END : loop;
  const band = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [hand, setHand] = useState<number | null>(null); // the reader's split, once they move it
  const grab = useRef<number | null>(null); // while dragging: the pointer's distance from the split, in px

  const p = hand ?? P[i];
  const jump = hand !== null || i === 0;
  // a label goes faint while its side of the band is empty
  const leftOff = hand !== null ? p <= 0.005 : i === 4;
  const rightOff = hand !== null ? p >= 0.995 : i <= 2;
  const at = i === 0 ? REST : GRAB;

  /** where the split is drawn now, also in the middle of a move */
  const seen = () => {
    const b = band.current?.getBoundingClientRect();
    const r = rail.current?.getBoundingClientRect();
    return b && r && b.width ? clamp((r.left - b.left) / b.width) : p;
  };
  const onDown = (e: PointerEvent<HTMLSpanElement>) => {
    const b = band.current?.getBoundingClientRect();
    if (!b) return;
    const now = seen();
    grab.current = e.clientX - (b.left + now * b.width);
    e.currentTarget.setPointerCapture(e.pointerId);
    setHand(now);
  };
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    const b = band.current?.getBoundingClientRect();
    if (grab.current === null || !b || !b.width) return;
    setHand(clamp((e.clientX - grab.current - b.left) / b.width));
  };
  const onUp = () => { grab.current = null; };
  const onKey = (e: KeyboardEvent<HTMLSpanElement>) => {
    const now = hand ?? seen();
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown" ? now - STEP
      : e.key === "ArrowRight" || e.key === "ArrowUp" ? now + STEP
      : e.key === "Home" ? 0
      : e.key === "End" ? 1
      : null;
    if (next === null) return;
    e.preventDefault();
    setHand(clamp(Math.round(next / STEP) * STEP));
  };
  const n = Math.round(p * 100);

  return (
    <div className={s.stage}>
      <p className={s.code}><code>border-b-[0.5px] border-b-[#ACACAC]</code></p>
      <div className={s.heads}>
        <span className={s.head} data-off={leftOff || undefined}><span>레티나 화면,</span> <span>Computed <b>0.5px</b></span></span>
        <span className={s.head} data-side="right" data-off={rightOff || undefined}><span>일반 모니터,</span> <span>Computed <b>1px</b></span></span>
      </div>
      {/* data-reset: the loop's return to the start fades the band in again, so the split does not cut back at once */}
      <div
        className={s.band}
        ref={band}
        data-jump={jump || undefined}
        data-reset={(hand === null && i === 0) || undefined}
        style={vars({ "--p": p, "--dur": `${DUR[i]}ms` })}
      >
        <div className={s.view} aria-hidden="true">
          <div className={s.layer} data-ratio="1"><i className={s.row} /></div>
          <div className={s.layer} data-ratio="2"><i className={s.row} /></div>
        </div>
        <div className={s.rail} ref={rail}>
          <i className={s.rule} />
          <span
            className={s.knob}
            data-held={(hand === null && i >= 2 && i <= 5) || undefined}
            role="slider"
            tabIndex={0}
            aria-label="레티나 화면과 일반 모니터의 결과를 가르는 선"
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={n}
            aria-valuetext={`왼쪽 ${n}%는 레티나 화면, 오른쪽 ${100 - n}%는 일반 모니터 결과`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onKeyDown={onKey}
          >
            <svg viewBox="0 0 16 12" aria-hidden="true"><path d="M6 2.5 2.5 6 6 9.5M10 2.5 13.5 6 10 9.5" /></svg>
          </span>
          <Cursor x={at.x} y={at.y} down={i >= 2 && i <= 5} hidden={hand !== null || i === 0 || i >= END} jump={i === 0} />
        </div>
      </div>
    </div>
  );
}

/** the scene starts again from its first step each time the hero comes back into sight */
function Replay() {
  const live = useContext(Live);
  const [round, setRound] = useState(0);
  const was = useRef(live);
  useEffect(() => {
    if (was.current && !live) setRound((r) => r + 1);
    was.current = live;
  }, [live]);
  return <Scene key={round} />;
}

const Onemove = (p: HeroProps) => (
  <Frame
    p={p}
    size="wide"
    layout="center"
    big
    label="구분선 코드 border-b-[0.5px] border-b-[#ACACAC] 를 기기 픽셀 칸이 보이게 확대해, 가르는 선 왼쪽에는 레티나 화면에서 그려지는 0.5px 선을, 오른쪽에는 일반 모니터에서 그려지는 두 배 두께의 1px 선을 나란히 둔 띠예요."
    note="확대한 칸 하나가 기기 픽셀 하나예요. 두 결과는 보고 계신 화면과 상관없이 브라우저가 0.5px border 를 칠하는 규칙대로 그렸어요."
    scene={<Replay />}
  />
);
export default Onemove;
