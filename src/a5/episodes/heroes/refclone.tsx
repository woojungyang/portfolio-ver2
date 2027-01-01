// The refclone hero, a collection: the five back-office kits of the real candidate board (refcloneBoard's BO and LOOK).
// A pointer picks A, then C, as I answered on the board ("백오피스에서 A, C"); the other three fade and the two picks
// are marked 통과 (the case title: the prototype built from them passed). Each thumbnail is drawn from the board's one-line
// description of the kit (BO[].feat) in the kit's own colours and corner (LOOK), not from the kit's images.
import { useLayoutEffect, useRef, useState } from "react";
import { BO, LOOK } from "../refcloneBoard";
import { Check, Cursor, Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./refclone.module.css";

const PICKS = ["A", "C"];
// 0 still, 1 to A, 2 press A, 3 to C, 4 press C, 5 the other three fade, 6 통과 (end scene)
const MS = [900, 900, 500, 900, 500, 1000, 3000];

export default function Refclone(p: HeroProps) {
  const step = useLoop(MS);
  return <Frame p={p} size="wide" label="후보 보드의 백오피스 키트 다섯 개" scene={<Scene step={step} />} />;
}

/* what each thumbnail shows, from the kit's line on the board:
   A 3열 위젯 대시보드, 밀도 중간 · B 그룹 사이드바, 얇은 보더 카드, 네이비 단색 · C 목록 위로 흰 슬라이드 패널, 그 안을 2열로
   · D KPI 띠 아래 전부 테이블, 가장 촘촘함 · E 행마다 카드인 목록 */
type Shape = { side: "card" | "acc" | "ink" | "none"; kpi: number; band?: boolean; rows: number; cards?: boolean; panel?: boolean; btn?: boolean };
const SHAPE: Record<string, Shape> = {
  A: { side: "card", kpi: 3, rows: 3, btn: true },
  B: { side: "acc", kpi: 4, rows: 3 },
  C: { side: "none", kpi: 0, rows: 7, panel: true },
  D: { side: "card", kpi: 4, band: true, rows: 6 },
  E: { side: "ink", kpi: 0, rows: 4, cards: true },
};
const times = (n: number) => Array.from({ length: n }, (_, i) => i);

function Shot({ k }: { k: string }) {
  const L = LOOK[k];
  const sh = SHAPE[k];
  return (
    <span className={s.shot} data-side={sh.side} data-line={L.line || undefined} style={vars({ "--bg": L.bg, "--ink": L.ink, "--acc": L.acc, "--card": L.card, "--r": L.r })}>
      {sh.side !== "none" && <span className={s.side}>{times(4).map((i) => <i key={i} />)}</span>}
      <span className={s.main}>
        <span className={s.top}><i />{sh.btn && <em />}</span>
        {sh.kpi > 0 && <span className={s.kpis} data-band={sh.band || undefined}>{times(sh.kpi).map((i) => <i key={i} />)}</span>}
        <span className={s.rows} data-cards={sh.cards || undefined}>{times(sh.rows).map((i) => <i key={i} />)}</span>
      </span>
      {sh.panel && (
        <span className={s.panel}>
          <i className={s.ph} />
          <span className={s.cols}>{times(8).map((i) => <i key={i} />)}</span>
          <em className={s.cta} />
        </span>
      )}
    </span>
  );
}

type Pt = { x: number; y: number };
function Scene({ step }: { step: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [pt, setPt] = useState<{ rest: Pt; A: Pt; C: Pt }>({ rest: { x: 0, y: 0 }, A: { x: 0, y: 0 }, C: { x: 0, y: 0 } });
  // the pointer's stops, measured from the laid-out cards so they hold at every width
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const at = (k: string, fx: number, fy: number): Pt => {
        const r = el.querySelector(`[data-k="${k}"] .${s.frame}`)?.getBoundingClientRect();
        return r ? { x: Math.round(r.left - b.left + r.width * fx), y: Math.round(r.top - b.top + r.height * fy) } : { x: 0, y: 0 };
      };
      setPt({ rest: at("D", 0.7, 1.32), A: at("A", 0.56, 0.58), C: at("C", 0.56, 0.58) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const to = step >= 3 ? pt.C : step >= 1 ? pt.A : pt.rest;
  return (
    <div className={s.stage} data-step={step} ref={box} aria-hidden="true">
      <ul className={s.kits}>
        {BO.map((x) => {
          const pick = PICKS.includes(x.k);
          const on = (x.k === "A" && step >= 2) || (x.k === "C" && step >= 4);
          return (
            <li key={x.k} data-k={x.k} data-on={on || undefined} data-dim={(!pick && step >= 5) || undefined}>
              <span className={s.frame}>
                <Shot k={x.k} />
                <span className={s.tick}><Check /></span>
              </span>
              <span className={s.name}><b>{x.k}</b>{x.name}</span>
              {pick && <span className={s.pass} data-show={step === 6 || undefined}><Check />통과</span>}
            </li>
          );
        })}
      </ul>
      <Cursor x={to.x} y={to.y} down={step === 2 || step === 4} hidden={step >= 5} />
    </div>
  );
}
