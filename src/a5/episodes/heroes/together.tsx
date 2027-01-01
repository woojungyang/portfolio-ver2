// The together hero, a code block that changes in place (hero options v4, together B; reference Shiki Magic Move, where
// lines that stay slide to their new place and new lines fade in). One file, src/models/common.ts, at the three commits
// the case follows, read from together-training-reservation-admin-client (read-only, git show):
//   19bc0c0  21 lines: import z, then franchise, categories, memberPass and trainer summary schemas (lines 3, 8, 13, 18)
//   97ebb99  30 lines: line 2 imports PaymentMethodType from './memberTransaction' (that file does not import common.ts)
//   251a963  85 lines: line 4 imports ReservationState from './memberReservation'; the summary schemas move to lines 18,
//            24, 30 and 36 under the Weekday enum. Line 3 (Enum from '@hug/enum') and everything under line 36 stay folded.
// memberReservation.ts imports the summary schemas from './common' at all three commits (line 4 at 19bc0c0 and 97ebb99,
// lines 1-6 at 251a963); its line is written as the case writes it, folded with "…". Line counts match the case's facts
// block (together.tsx, act 3) and togetherCycles' common field.
// One line changes per step: the memberTransaction import comes in grey, the memberReservation import comes in orange,
// then the line of memberReservation.ts that imports common.ts turns orange too.
import type { ReactNode } from "react";
import { Frame, Stack, useLoop, vars, type HeroComponent } from "./core";
import s from "./together.module.css";

type Row = { id: string; w: string; n: string[]; num: (number | null)[]; hot?: boolean; exp?: boolean };
const ROWS: Row[] = [
  { id: "zod", w: "import { z } from 'zod';", n: ["import { z } from 'zod';"], num: [1, 1, 1] },
  { id: "tx", w: "import { PaymentMethodType } from './memberTransaction';", n: ["import { PaymentMethodType }", "  from './memberTransaction';"], num: [null, 2, 2] },
  { id: "rs", w: "import { ReservationState } from './memberReservation';", n: ["import { ReservationState }", "  from './memberReservation';"], num: [null, null, 4], hot: true },
  { id: "fr", w: "export const franchiseSummarySchema = z.object({ … });", n: ["export const franchiseSummarySchema …"], num: [3, 4, 18], exp: true },
  { id: "ca", w: "export const categoriesSummarySchema = z.object({ … });", n: ["export const categoriesSummarySchema …"], num: [8, 9, 24], exp: true },
  { id: "mp", w: "export const memberPassSummarySchema = z.object({ … });", n: ["export const memberPassSummarySchema …"], num: [13, 14, 30], exp: true },
  { id: "tr", w: "export const trainerSummarySchema = z.object({ … });", n: ["export const trainerSummarySchema …"], num: [18, 19, 36], exp: true },
];
const LINES = ["21줄", "30줄", "85줄"];
const PARTNER = { w: "import { franchiseSummarySchema, … } from './common';", n: ["import { franchiseSummarySchema, … }", "  from './common';"] };

/** where each row stands in file state f, in lines (wide rows are one line, narrow rows as many as they have); a row not
 *  in the file yet stands where it will come in, so only the rows under it move when it does. Half a line between the
 *  imports and the schemas, as the blank line in the file. */
function layout(f: number) {
  let w = 0, n = 0, gap = false;
  const at: Record<string, [number, number]> = {};
  for (const r of ROWS) {
    if (r.exp && !gap) { w += 0.5; n += 0.5; gap = true; }
    at[r.id] = [w, n];
    if (r.num[f] !== null) { w += 1; n += r.n.length; }
  }
  return { at, w, n };
}
const FULL = layout(2);

const KW = /(\bimport\b|\bfrom\b|\bexport\b|\bconst\b)|('[^']*')/g;
/** one line of code with its keywords and strings set apart */
function tok(line: string) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of Array.from(line.matchAll(KW))) {
    const i = m.index ?? 0;
    if (i > last) out.push(line.slice(last, i));
    out.push(<span key={i} className={m[1] ? s.kw : s.str}>{m[0]}</span>);
    last = i + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

function Code({ w, n }: { w: string; n: string[] }) {
  return (
    <>
      <code className={s.w}>{tok(w)}</code>
      <code className={s.n}>{n.map((l, i) => <span key={i}>{tok(l)}</span>)}</code>
    </>
  );
}

// 0 21 lines | 1 30 lines, the memberTransaction import comes in | 2 85 lines, the memberReservation import comes in,
// orange | 3 memberReservation.ts's import of common.ts turns orange (end scene)
const MS = [1600, 1200, 1200, 3000];

function Scene() {
  const step = useLoop(MS);
  const f = Math.min(step, 2);
  const L = layout(f);
  return (
    <div className={s.scene} data-step={step} aria-hidden="true">
      <div className={s.file}>
        <p className={s.head}>
          <span>src/models/common.ts</span>
          <Stack at={f} items={LINES} className={s.count} />
        </p>
        <div className={s.body} style={vars({ "--hw": FULL.w, "--hn": FULL.n })}>
          {ROWS.map((r) => {
            const num = r.num[f];
            const on = num !== null;
            return (
              <div key={r.id} className={s.row} data-on={on || undefined} data-hot={(on && r.hot) || undefined}
                style={vars({ "--yw": L.at[r.id][0], "--yn": L.at[r.id][1] })}>
                <div className={s.in}>
                  <i className={s.num} key={num ?? "x"}>{num}</i>
                  <Code w={r.w} n={r.n} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className={s.file} data-partner="">
        <p className={s.head}><span>src/models/memberReservation.ts</span></p>
        <div className={s.line} data-hot={step === 3 || undefined}>
          <div className={s.in}>
            <i className={s.num} />
            <Code w={PARTNER.w} n={PARTNER.n} />
          </div>
        </div>
      </div>
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="narrow"
    label="common.ts 가 21줄에서 30줄, 85줄로 자라며 import 줄이 하나씩 늘고, 마지막에 들어온 memberReservation.ts import 와 memberReservation.ts 의 common.ts import 가 함께 주황으로 켜져요."
    scene={<Scene />}
  />
);
export default hero;
