// Act 1 figure of /case/dowhat: the lines of instructions of the first tool /dd at five points, stacked by source.
// Counted in the design-system repo with git ls-tree and git show (newlines per file, as wc -l):
//   command file      .claude/commands/dd.md
//   phase files       .claude/dd/*.md, top level only. .claude/dd/archive is left out: it keeps the old v5.6 dd.md
//                     (1,520 lines) and two more files, 1,714 lines in all, which no agent reads (dd-gate --budget skips
//                     the folder too). With it the last two totals would be 6,261 and 6,638.
//   agent definitions .claude/agents/*.md, the whole folder (agents of the other commands included), as the case's
//                     other counts do. Only the agents /dd dispatches would give 5,395, 3,348, 5,593, 3,518, 3,580.
// Points (dd.md title names the version):
//   b9b11069~1 = 2ce828a9 (v3.6)   3,054 +     0 + 3,335 = 6,389   before the rewrite
//   b9b11069              (v3.6)   1,007 +     0 + 3,335 = 4,342   rewrite: runtime §0 to §4, 2,203 lines, removed
//   8b489462              (v5.6)   1,520 +     0 + 5,833 = 7,353   last commit before the phase split; 5b29b3c5 put the
//                                                                  contracts into 11 agents (own commits throughout)
//   8d93fecd              (v6.3)     144 + 1,809 + 2,594 = 4,547   the split came with v6.0 (7a9c2201, another
//                                                                  developer's commit, so the note says nothing of who)
//   8b51fc79~1 = 3569e3e1 (v6.3)     150 + 1,865 + 2,909 = 4,924   just before v5.0.0 removed the tool
// Colours: the first three categorical slots of the dataviz reference palette, dark steps, validated on #000
// (validate_palette.js: band, chroma, CVD 12.8, normal vision 27.4, contrast all pass).
import { useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import s from "./dowhatLines.module.css";

type Layer = "cmd" | "phase" | "agents";
const LAYERS: { k: Layer; name: string }[] = [
  { k: "cmd", name: "명령 파일" },
  { k: "phase", name: "단계 파일" },
  { k: "agents", name: "에이전트 정의" },
];

type Point = Record<Layer, number> & { short: string; long: string; ver: string; note: string };
const POINTS: Point[] = [
  { short: "쓰기 전", long: "명령 파일을 다시 쓰기 전", ver: "v3.6", cmd: 3054, phase: 0, agents: 3335,
    note: "명령 파일 가운데 2,203줄이 총괄 에이전트가 직접 따르는 실행 절차였어요." },
  { short: "쓴 직후", long: "명령 파일을 다시 쓴 직후", ver: "v3.6", cmd: 1007, phase: 0, agents: 3335,
    note: "실행 절차를 지우고, 전문가를 부르고 결과를 받는 순서만 남겼어요." },
  { short: "늘어난 뒤", long: "규칙을 더해 다시 늘어난 뒤", ver: "v5.6", cmd: 1520, phase: 0, agents: 5833,
    note: "명령 파일이 다시 늘었고, 에이전트 정의 11개에는 규약 문서 원문이 자동으로 들어갔어요." },
  { short: "나눈 뒤", long: "단계 파일로 나뉜 뒤", ver: "v6.3", cmd: 144, phase: 1809, agents: 2594,
    note: "명령 파일에는 단계 표와 호출 순서만 남았고, 에이전트 정의에서는 규약 원문이 빠지고 읽을 문서 목록만 남았어요." },
  { short: "빼기 직전", long: "1차 도구를 빼기 직전", ver: "v6.3", cmd: 150, phase: 1865, agents: 2909,
    note: "v5.0.0 에서 1차 도구의 명령과 단계 파일, 에이전트가 모두 패키지에서 빠졌어요." },
];

const MAX = 8000;
const TICKS = [0, 2000, 4000, 6000, 8000];
const fmt = (n: number) => n.toLocaleString("ko-KR");
const sum = (p: Point) => p.cmd + p.phase + p.agents;
const signed = (d: number) => (d === 0 ? "변화 없음" : `${d > 0 ? "+" : "−"}${fmt(Math.abs(d))}`);
// the first point has no change to show; a no-break space keeps a text baseline there, so the row height stays put
const delta = (i: number, get: (p: Point) => number) => (i === 0 ? " " : signed(get(POINTS[i]) - get(POINTS[i - 1])));
const all = (f: (p: Point, i: number) => string) => POINTS.map(f);

// without motion (or without the observer the autoplay needs) the chart rests on its last point, every bar shown
const still = () => typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DowhatLines() {
  const [at, setAt] = useState(() => (still() ? POINTS.length - 1 : 0));
  const root = useRef<HTMLDivElement>(null);
  // plays by itself while on screen: the points are pressed one after another, then it starts again from the first
  useAutoplay(root, [
    ['[data-p="1"]', 2600],
    ['[data-p="2"]', 2800],
    ['[data-p="3"]', 2800],
    ['[data-p="4"]', 3800],
    ['[data-p="0"]', 2200],
  ], { first: 1000 });
  const p = POINTS[at];
  return (
    <div className={s.box} ref={root} data-stage="">
      <p className={s.title}>1차 도구 /dd 의 지시문 줄 수</p>
      <div className={s.plot}>
        <div className={s.grid} aria-hidden="true">
          {TICKS.map((t) => (
            <span key={t} style={{ ["--y" as string]: t / MAX }}><em>{fmt(t)}</em></span>
          ))}
        </div>
        <div className={s.cols} role="group" aria-label="시점">
          {POINTS.map((q, i) => (
            <button key={q.short} type="button" className={s.col} data-p={i} aria-pressed={i === at}
              data-s={i < at ? "past" : i === at ? "on" : "next"}
              aria-label={`${q.long}, ${q.ver}, 합계 ${fmt(sum(q))}줄`}
              onClick={() => setAt(i)}>
              <span className={s.area} style={{ ["--h" as string]: sum(q) / MAX }}>
                <span className={s.bar}>
                  {LAYERS.filter((l) => q[l.k] > 0).map((l) => (
                    <i key={l.k} data-k={l.k} style={{ flexGrow: q[l.k] }} />
                  ))}
                </span>
                <b className={s.sum}>{fmt(sum(q))}</b>
              </span>
              <span className={s.lab}>
                <b>{q.short}</b>
                <small>{q.ver}</small>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={s.read} aria-live="polite">
        <p className={s.when}>
          <b><Held show={p.long} all={all((x) => x.long)} /></b>
          <small><Held show={`/dd ${p.ver}`} all={all((x) => `/dd ${x.ver}`)} /></small>
        </p>
        <dl className={s.rows}>
          {LAYERS.map((l) => (
            <div key={l.k} data-k={l.k}>
              <dt><i aria-hidden="true" />{l.name}</dt>
              <dd>
                <b><Held show={fmt(p[l.k])} all={all((x) => fmt(x[l.k]))} /></b>
                <small><Held show={delta(at, (x) => x[l.k])} all={all((_, i) => delta(i, (x) => x[l.k]))} /></small>
              </dd>
            </div>
          ))}
          <div data-total="">
            <dt>합계</dt>
            <dd>
              <b><Held show={fmt(sum(p))} all={all((x) => fmt(sum(x)))} /></b>
              <small><Held show={delta(at, sum)} all={all((_, i) => delta(i, sum))} /></small>
            </dd>
          </div>
        </dl>
        <p className={s.note}><Held show={p.note} all={all((x) => x.note)} /></p>
      </div>
    </div>
  );
}
