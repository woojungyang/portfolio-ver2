// The together hero, a moving diagram of dots and lines (hero research 2027-01-01, "5편 together"; reference: Pudding,
// Six Degrees of Kevin Bacon). Model files are dots; two files that import each other are a lens (two arcs); a file that
// imports common.ts is a straight arrow into it. Every edge is read from together-training-reservation-admin-client,
// src/models, at each commit (togetherCycles.tsx has the same pairs):
//   578a497  pairs member-memberPass, memberPass-pass, memberPass-programSchedule, memberReservation-programSchedule,
//            program-programSchedule
//   19bc0c0  common.ts (21 lines); member, memberPass, pass, programSchedule, memberReservation import it; the three pairs
//            that went through summary schemas are gone, memberPass-programSchedule and program-programSchedule stay
//   251a963  common.ts 85 lines; program imports it, member now imports '@/models' instead; the two pairs are gone
//            (97ebb99 and 251a963); common.ts imports ReservationState from memberReservation, which imports it back.
//            The other pair of that commit, member.ts and models/index.ts, is left out of the drawing.
import { useContext, useEffect, useRef, useState, type RefObject } from "react";
import { Frame, Live, still, useLoop, type HeroComponent } from "./core";
import s from "./together.module.css";

type F = "M" | "MP" | "P" | "PS" | "MR" | "PG";
const NAME: Record<F, string> = { M: "member.ts", MP: "memberPass.ts", P: "pass.ts", PS: "programSchedule.ts", MR: "memberReservation.ts", PG: "program.ts" };
type Pt = [number, number];
type Anchor = "start" | "middle" | "end";
type Layout = {
  w: number; h: number; r: number; font: number; bow: number; loopBow: number;
  c: Pt; cw: number; ch: number; at: Record<F, Pt>; label: Record<F, [number, number, Anchor]>;
};

const WIDE: Layout = {
  w: 760, h: 300, r: 6, font: 14, bow: 9, loopBow: 22,
  c: [380, 168], cw: 152, ch: 34,
  at: { M: [62, 152], MP: [190, 74], P: [160, 246], PS: [570, 74], MR: [588, 246], PG: [702, 156] },
  label: { M: [62, 178, "middle"], MP: [190, 56, "middle"], P: [160, 272, "middle"], PS: [570, 56, "middle"], MR: [588, 272, "middle"], PG: [702, 182, "middle"] },
};
const NARROW: Layout = {
  w: 342, h: 330, r: 4.5, font: 12, bow: 7, loopBow: 15,
  c: [171, 176], cw: 128, ch: 30,
  at: { M: [22, 128], MP: [84, 58], P: [62, 262], PS: [262, 58], MR: [252, 272], PG: [322, 150] },
  label: { M: [8, 150, "start"], MP: [84, 41, "middle"], P: [62, 284, "middle"], PS: [262, 41, "middle"], MR: [252, 296, "middle"], PG: [336, 172, "end"] },
};

// pairs of 578a497, and the state from which each is gone
const PAIRS: [F, F, number][] = [["M", "MP", 2], ["MP", "P", 2], ["MR", "PS", 2], ["MP", "PS", 3], ["PG", "PS", 3]];
// arrows into common.ts: [file, first state, state from which it is gone]
const SPOKES: [F, number, number][] = [["M", 1, 3], ["MP", 1, 9], ["P", 1, 9], ["PS", 1, 9], ["MR", 1, 4], ["PG", 3, 9]];

// 0 the pairs of 578a497, 1 common.ts and its arrows, 2 three pairs gone, 3 85 lines and the last pairs gone, 4 the loop
const MS = [1300, 1200, 1300, 1200, 3000];
const END = MS.length - 1;

const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const len = (v: Pt) => Math.hypot(v[0], v[1]);
/** the point `d` px from a towards b */
const toward = (a: Pt, b: Pt, d: number): Pt => { const v = sub(b, a); const l = len(v); return [a[0] + (v[0] / l) * d, a[1] + (v[1] / l) * d]; };
/** where the line from the centre of common.ts towards p leaves its box, `pad` px out */
function edge(L: Layout, p: Pt, pad: number): Pt {
  const v = sub(p, L.c);
  const t = Math.min((L.cw / 2 + pad) / Math.abs(v[0] || 1e-6), (L.ch / 2 + pad) / Math.abs(v[1] || 1e-6));
  return [L.c[0] + v[0] * t, L.c[1] + v[1] * t];
}
const f1 = (n: number) => Math.round(n * 10) / 10;
/** two arcs between a and b, bowing `k` px to each side: one closed path */
function lens(a: Pt, b: Pt, k: number) {
  const v = sub(b, a); const l = len(v); const n: Pt = [-v[1] / l, v[0] / l];
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const q1: Pt = [m[0] + n[0] * k * 2, m[1] + n[1] * k * 2];
  const q2: Pt = [m[0] - n[0] * k * 2, m[1] - n[1] * k * 2];
  return `M${f1(a[0])} ${f1(a[1])}Q${f1(q1[0])} ${f1(q1[1])} ${f1(b[0])} ${f1(b[1])}Q${f1(q2[0])} ${f1(q2[1])} ${f1(a[0])} ${f1(a[1])}`;
}

function useNarrow() {
  const q = "(max-width: 720px)";
  const [n, setN] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const on = () => setN(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return n;
}

/** a dot that goes round the loop once every `period` ms while `on`; it moves by its transform only */
function useRound(on: boolean, path: RefObject<SVGPathElement | null>, dot: RefObject<SVGCircleElement | null>, key: string, period = 1600) {
  const live = useContext(Live);
  useEffect(() => {
    const p = path.current, d = dot.current;
    if (!p || !d) return;
    const total = p.getTotalLength();
    const place = (f: number) => { const pt = p.getPointAtLength(f * total); d.setAttribute("transform", `translate(${f1(pt.x)} ${f1(pt.y)})`); };
    place(0);
    if (!on || !live || still()) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => { place(((t - t0) % period) / period); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, live, path, dot, key, period]);
}

function Scene() {
  const step = useLoop(MS);
  const narrow = useNarrow();
  const L = narrow ? NARROW : WIDE;
  const loopRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  useRound(step === END, loopRef, dotRef, narrow ? "n" : "w");
  const gap = L.r + 4;
  const arrow = narrow ? "tgArrowN" : "tgArrowW";
  const mr = L.at.MR;
  const loopA = edge(L, mr, 5);
  const loopB = toward(mr, L.c, gap);
  const lines = step >= 3 ? "85줄" : "21줄";
  return (
    <div className={s.scene} data-step={step} aria-hidden="true">
      <svg className={s.svg} viewBox={`0 0 ${L.w} ${L.h}`} style={{ maxWidth: narrow ? 440 : undefined }}>
        <defs>
          <marker id={arrow} viewBox="0 0 8 8" refX="7" refY="4" markerWidth={narrow ? 7 : 8} markerHeight={narrow ? 7 : 8} orient="auto">
            <path className={s.head} d="M0 0.6 7.4 4 0 7.4z" />
          </marker>
        </defs>
        <g className={s.rest}>
          {PAIRS.map(([a, b, gone]) => (
            <path key={a + b} className={s.pair} data-off={step >= gone || undefined}
              d={lens(toward(L.at[a], L.at[b], gap), toward(L.at[b], L.at[a], gap), L.bow)} />
          ))}
          {SPOKES.map(([a, from, gone]) => {
            const p = toward(L.at[a], L.c, gap);
            const q = edge(L, L.at[a], 5);
            return <line key={a} className={s.spoke} data-off={step < from || step >= gone || undefined} x1={f1(p[0])} y1={f1(p[1])} x2={f1(q[0])} y2={f1(q[1])} markerEnd={`url(#${arrow})`} />;
          })}
          {(Object.keys(NAME) as F[]).filter((k) => k !== "MR").map((k) => (
            <g key={k} className={s.file}>
              <circle cx={L.at[k][0]} cy={L.at[k][1]} r={L.r} />
              <text x={L.label[k][0]} y={L.label[k][1]} textAnchor={L.label[k][2]} fontSize={L.font}>{NAME[k]}</text>
            </g>
          ))}
        </g>
        <path ref={loopRef} className={s.loop} data-on={step === END || undefined} d={lens(loopA, loopB, L.loopBow)} />
        <g className={s.file} data-hot={step === END || undefined}>
          <circle cx={mr[0]} cy={mr[1]} r={L.r} />
          <text x={L.label.MR[0]} y={L.label.MR[1]} textAnchor={L.label.MR[2]} fontSize={L.font}>{NAME.MR}</text>
        </g>
        <g className={s.common} data-on={step >= 1 || undefined} data-hot={step === END || undefined}>
          <rect x={L.c[0] - L.cw / 2} y={L.c[1] - L.ch / 2} width={L.cw} height={L.ch} rx={L.ch / 2} />
          <text x={L.c[0] - L.cw / 2 + (narrow ? 12 : 15)} y={L.c[1] + L.font * 0.36} fontSize={L.font}>common.ts</text>
          <text key={lines} className={s.lines} x={L.c[0] + L.cw / 2 - (narrow ? 12 : 15)} y={L.c[1] + L.font * 0.36} textAnchor="end" fontSize={L.font}>{lines}</text>
        </g>
        <circle ref={dotRef} className={s.dot} data-on={step === END || undefined} r={narrow ? 4.5 : 5.5} />
      </svg>
      <p className={s.path} data-on={step === END || undefined}><code>common.ts → memberReservation.ts → common.ts</code></p>
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="narrow"
    label="서로를 import 하던 모델 파일 다섯 쌍 가운데 세 쌍이 common.ts 를 만들자 없어지고, 85줄이 된 common.ts 가 memberReservation.ts 와 서로를 import 했어요."
    scene={<Scene />}
  />
);
export default hero;
