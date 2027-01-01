// The sasurea hero, a moving diagram after MLU-Explain's decision tree (hero build v4, option A). One cell per hook that
// the four role repositories all have under src/hooks (HOOKS in sasureaMatrix, generated from the four repositories at
// the author's last commit). The cells start as one row and fall through three questions, the case's own four kinds of
// difference (sasureaDemos' CLUSTERS) asked in the order the case narrows them (sasurea.tsx, "같지 않은 훅 24개 가운데
// 11개는 API 주소만 달라요 … 3개는 따옴표와 빈 줄만 달라요 … 나머지 10개는 코드가 다르고"). A "yes" ends in a leaf, a
// "no" goes on to the next question. Only the leaf of files that are the same in all four gets the case's colour.
// Every count is computed from HOOKS (41; 17, 11, 3, 10). On a wide screen the tree hangs down with its leaves on one
// line; on a phone it is a column: the questions on one spine, each "yes" to the right.
import { HOOKS } from "../sasureaMatrix";
import { Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./sasurea.module.css";

type Kind = "s" | "r" | "q" | "c";
/** the leaves, left to right: a cell of kind KINDS[g] ends in leaf g */
const KINDS: Kind[] = ["s", "r", "q", "c"];
/** question n sends kind n to its leaf and the rest on */
const ASK = ["바이트까지 같아요?", "API 주소만 달라요?", "따옴표와 빈 줄만 달라요?"];

const CELLS = HOOKS.map(([name, , why], i) => ({ name, i, g: KINDS.indexOf(why as Kind) }));
const COUNT = KINDS.map((_, g) => CELLS.filter((c) => c.g === g).length);

/*  step  what happens                                           ms
    0     41 cells in one row, the tree empty                   1200
    1     question 1: 17 cells to their leaf, 24 go on           1200
    2     question 2: 11 to their leaf, 13 go on                 1200
    3     question 3: 3 and 10 to the last two leaves            1200
    4     the 17 same files in colour (end scene)                3000 */
const MS = [1200, 1200, 1200, 1200, 3000];

type Pt = { x: number; y: number };
type Group = Pt & { cols: number };
type Geo = {
  k: "wide" | "phone";
  w: number; h: number; d: number; p: number; gap: number;
  root: Group; rest: Group[]; leaf: Group[];
  ask: (Pt & { center: boolean })[];
  yes: Pt[]; no: Pt[];
  rootCount: Pt; count: Pt[];
  lines: string;
};

const slot = (o: Group, n: number, p: number, gap: number): Pt => ({ x: o.x + (n % o.cols) * p, y: o.y + Math.floor(n / o.cols) * gap });

/* ---- wide: the tree hangs down, its leaves on one line ---------------------------------------------------------- */
const WIDE: Geo = (() => {
  const d = 14, p = 17, w = 760;
  const span = (n: number) => (n - 1) * p + d;
  // the four leaves fill the column's width, the room left over split into three equal gaps
  const gap = (w - COUNT.reduce((a, n) => a + span(n), 0)) / 3;
  const leafX = [0];
  for (let g = 1; g < COUNT.length; g++) leafX.push(leafX[g - 1] + span(COUNT[g - 1]) + gap);
  const mid = leafX.map((x, g) => x + span(COUNT[g]) / 2);
  const n3 = (mid[2] + mid[3]) / 2, n2 = (mid[1] + n3) / 2, n1 = (mid[0] + n2) / 2;
  const at = [n1, n2, n3];
  const rootY = 0, boxH = 32;
  const top = [38, 150, 262];
  const bar = top.map((t) => t + boxH + 24);
  const restY = [114, 226];
  const leafY = 340;
  // the cells that go on after question 1 and 2 (24, 13) wait in a row above the next question
  const goOn = [HOOKS.length - COUNT[0], HOOKS.length - COUNT[0] - COUNT[1]];
  const rest = goOn.map((n, j) => ({ x: at[j + 1] - span(n) / 2, y: restY[j], cols: 99 }));
  const r = 6;
  const fork = (cx: number, t: number, b: number, l: number, rt: number, lEnd: number, rEnd: number) =>
    `M${cx} ${t + boxH}V${b}M${l} ${lEnd}V${b + r}Q${l} ${b} ${l + r} ${b}H${rt - r}Q${rt} ${b} ${rt} ${b + r}V${rEnd}`;
  const lines = [
    `M${n1} ${rootY + d + 8}V${top[0]}`,
    fork(n1, top[0], bar[0], mid[0], n2, leafY - 8, top[1]),
    fork(n2, top[1], bar[1], mid[1], n3, leafY - 8, top[2]),
    fork(n3, top[2], bar[2], mid[2], mid[3], leafY - 8, leafY - 8),
  ].join("");
  const yesX = [(mid[0] + n1) / 2, (mid[1] + n2) / 2, (mid[2] + n3) / 2];
  const noX = [(n1 + n2) / 2, (n2 + n3) / 2, (n3 + mid[3]) / 2];
  return {
    k: "wide", w, h: leafY + d + 32, d, p, gap: p,
    root: { x: 0, y: rootY, cols: 99 },
    rest,
    leaf: leafX.map((x) => ({ x, y: leafY, cols: 99 })),
    ask: at.map((x, j) => ({ x, y: top[j], center: true })),
    yes: yesX.map((x, j) => ({ x, y: bar[j] - 4 })),
    no: noX.map((x, j) => ({ x, y: bar[j] - 4 })),
    rootCount: { x: span(HOOKS.length) + 16, y: rootY + d / 2 },
    count: leafX.map((x) => ({ x, y: leafY + d + 20 })),
    lines,
  };
})();

/* ---- phone: one spine down the left, the questions on it, each "yes" to the right ------------------------------- */
const PHONE: Geo = (() => {
  // w 300 keeps the column inside a 360px screen too
  const d = 7, p = 9, w = 300, X = 96, spine = 12, boxH = 30;
  const top = [34, 130, 226];
  const yesY = top.map((t) => t + boxH + 20);
  const noY = yesY.map((y) => y + 26);
  const tee = (y: number) => `M${spine} ${y}H${spine + 12}`;
  const lines = [
    `M${spine} 26V${top[0]}`,
    `M${spine} ${top[0] + boxH}V${top[1]}`, tee(yesY[0]), tee(noY[0]),
    `M${spine} ${top[1] + boxH}V${top[2]}`, tee(yesY[1]), tee(noY[1]),
    `M${spine} ${top[2] + boxH}V${noY[2] - 6}Q${spine} ${noY[2]} ${spine + 6} ${noY[2]}H${spine + 12}`, tee(yesY[2]),
  ].join("");
  const leafY = [yesY[0], yesY[1], yesY[2], noY[2]];
  return {
    k: "phone", w, h: noY[2] + 12, d, p, gap: 11,
    root: { x: 0, y: 0, cols: 21 },
    rest: [0, 1].map((j) => ({ x: X, y: noY[j] - d / 2, cols: 99 })),
    leaf: leafY.map((y) => ({ x: X, y: y - d / 2, cols: 99 })),
    ask: top.map((y) => ({ x: 0, y, center: false })),
    yes: yesY.map((y) => ({ x: 28, y })),
    no: noY.map((y) => ({ x: 28, y })),
    rootCount: { x: 21 * p + 10, y: 9 },
    count: leafY.map((y, g) => ({ x: X + COUNT[g] * p + 4, y })),
    lines,
  };
})();

/** where a cell sits after question n (0 = before the first) */
function place(g: Geo, c: (typeof CELLS)[number], n: number): Pt {
  if (n === 0) return slot(g.root, c.i, g.p, g.gap);
  if (c.g < n || n === 3) return slot(g.leaf[c.g], CELLS.filter((o) => o.g === c.g && o.i < c.i).length, g.p, g.gap);
  return slot(g.rest[n - 1], CELLS.filter((o) => o.g >= n && o.i < c.i).length, g.p, g.gap);
}
/** a cell's delay when question n moves it: the "yes" cells first, the ones that go on just after */
function delay(c: (typeof CELLS)[number], n: number) {
  if (c.g < n - 1) return 0;
  const yes = c.g === n - 1;
  const rank = CELLS.filter((o) => o.i < c.i && (yes ? o.g === n - 1 : o.g >= n)).length;
  return rank * 10 + (yes ? 0 : 60);
}

function Tree({ g, step }: { g: Geo; step: number }) {
  return (
    <div className={s.tree} data-k={g.k} style={vars({ "--w": `${g.w}px`, "--h": `${g.h}px`, "--d": `${g.d}px` })}>
      <svg className={s.lines} viewBox={`0 0 ${g.w} ${g.h}`} width={g.w} height={g.h}>
        <path d={g.lines} />
        {/* where the 41 started: the row stays as empty slots once its cells have gone down */}
        {CELLS.map((c) => { const at = place(g, c, 0); return <rect key={c.name} x={at.x} y={at.y} width={g.d} height={g.d} rx={g.d / 4} />; })}
      </svg>
      {ASK.map((q, j) => (
        <p key={q} className={s.ask} data-center={g.ask[j].center || undefined} data-on={step === j + 1 || undefined} style={vars({ "--x": `${g.ask[j].x}px`, "--y": `${g.ask[j].y}px` })}>{q}</p>
      ))}
      {ASK.map((q, j) => (
        <span key={`y${q}`} className={s.edge} data-center={g.ask[j].center || undefined} data-side="yes" style={vars({ "--x": `${g.yes[j].x}px`, "--y": `${g.yes[j].y}px` })}>예</span>
      ))}
      {ASK.map((q, j) => (
        <span key={`n${q}`} className={s.edge} data-center={g.ask[j].center || undefined} data-side="no" style={vars({ "--x": `${g.no[j].x}px`, "--y": `${g.no[j].y}px` })}>아니요</span>
      ))}
      <b className={s.count} data-on="" style={vars({ "--x": `${g.rootCount.x}px`, "--y": `${g.rootCount.y}px` })}>{HOOKS.length}</b>
      {KINDS.map((k, n) => (
        <b key={k} className={s.count} data-on={step >= Math.min(n + 1, 3) || undefined} data-end={(n === 0 && step === 4) || undefined} style={vars({ "--x": `${g.count[n].x}px`, "--y": `${g.count[n].y}px` })}>{COUNT[n]}</b>
      ))}
      {CELLS.map((c) => {
        const v: Record<string, string> = {};
        for (let n = 0; n < 4; n++) {
          const at = place(g, c, n);
          v[`--x${n}`] = `${at.x}px`;
          v[`--y${n}`] = `${at.y}px`;
          if (n > 0) v[`--t${n}`] = `${delay(c, n)}ms`;
        }
        const k = CELLS.filter((o) => o.g === c.g && o.i < c.i).length;
        return <i key={c.name} className={s.cell} data-same={c.g === 0 || undefined} style={vars({ ...v, "--tc": `${k * 24}ms` })} />;
      })}
    </div>
  );
}

export default function Sasurea(p: HeroProps) {
  const step = useLoop(MS);
  return (
    <Frame
      p={p}
      size="narrow"
      label={`네 저장소에 모두 있는 훅 ${HOOKS.length}개가 질문 세 개를 지나 바이트까지 같은 ${COUNT[0]}개, API 주소만 다른 ${COUNT[1]}개, 따옴표와 빈 줄만 다른 ${COUNT[2]}개, 코드가 다른 ${COUNT[3]}개로 갈라지는 나무`}
      scene={
        <div className={s.field} data-step={step} aria-hidden="true">
          <Tree g={WIDE} step={step} />
          <Tree g={PHONE} step={step} />
        </div>
      }
    />
  );
}
