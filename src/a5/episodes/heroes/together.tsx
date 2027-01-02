// The together hero, one code block that changes in place (hero board, together B; reference Shiki Magic Move, where
// lines that stay slide to their new place, lines that go fade out and new lines fade in, 750ms). The block shows one
// file, src/models/common.ts, at the three commits the case follows, read from together-training-reservation-admin-client
// (read-only, git show):
//   19bc0c0  21 lines: import z (1), then the franchise, categories, memberPass and trainer summary schemas (3, 8, 13, 18)
//   97ebb99  30 lines: PaymentMethodType from './memberTransaction' (2), the summaries at 4, 9, 14, 19, and the payment
//            method schema transactionMethodTypeSchema (24), which is why the import came in
//   251a963  85 lines: ReservationState from './memberReservation' (4), the Weekday enum (6), the summaries at 18, 24, 30,
//            36, transactionMethodTypeSchema (42) and the five schedule schemas: programImageSchema (51),
//            timeSettingSchema (59), programScheduleTimeSchema (66), programScheduleDateTimeSchema (73) and
//            programScheduleReservationSummarySchema (80, the one that uses ReservationState)
// Line 3 at 251a963 (Enum from '@hug/enum') is left out: the scene names only the ReservationState import as coming in.
// Schemas are folded the way an editor folds them ({…}); on a phone the rows keep their names and fold after them (…),
// and long rows wrap without indent as an editor's soft wrap does. memberReservation.ts imports the summary schemas from
// './common' in lines 1-6 at 251a963, folded here as one line. Line counts match the case (together.tsx, act 3 and the
// facts block).
import type { ReactNode } from "react";
import { Frame, Stack, useLoop, vars, type HeroComponent } from "./core";
import s from "./together.module.css";

type Row = { id: string; w: string; n: string[]; num: (number | null)[]; hot?: boolean; exp?: boolean };
const ROWS: Row[] = [
  { id: "zod", w: "import { z } from 'zod';", n: ["import { z } from 'zod';"], num: [1, 1, 1] },
  { id: "tx", w: "import { PaymentMethodType } from './memberTransaction';", n: ["import { PaymentMethodType } from", "'./memberTransaction';"], num: [null, 2, 2] },
  { id: "rs", w: "import { ReservationState } from './memberReservation';", n: ["import { ReservationState } from", "'./memberReservation';"], num: [null, null, 4], hot: true },
  { id: "wd", w: "export const Weekday = Enum.enumerate({…});", n: ["export const Weekday …"], num: [null, null, 6], exp: true },
  { id: "fr", w: "export const franchiseSummarySchema = z.object({…});", n: ["export const franchiseSummarySchema …"], num: [3, 4, 18], exp: true },
  { id: "ca", w: "export const categoriesSummarySchema = z.object({…});", n: ["export const categoriesSummarySchema …"], num: [8, 9, 24], exp: true },
  { id: "mp", w: "export const memberPassSummarySchema = z.object({…});", n: ["export const memberPassSummarySchema …"], num: [13, 14, 30], exp: true },
  { id: "tr", w: "export const trainerSummarySchema = z.object({…});", n: ["export const trainerSummarySchema …"], num: [18, 19, 36], exp: true },
  { id: "pm", w: "export const transactionMethodTypeSchema = z.object({…});", n: ["export const", "transactionMethodTypeSchema …"], num: [null, 24, 42], exp: true },
  { id: "im", w: "export const programImageSchema = z.array(…);", n: ["export const programImageSchema …"], num: [null, null, 51], exp: true },
  { id: "ts", w: "export const timeSettingSchema = z.object({…});", n: ["export const timeSettingSchema …"], num: [null, null, 59], exp: true },
  { id: "st", w: "export const programScheduleTimeSchema = z.object({…});", n: ["export const programScheduleTimeSchema …"], num: [null, null, 66], exp: true },
  { id: "sd", w: "export const programScheduleDateTimeSchema = z.object({…});", n: ["export const", "programScheduleDateTimeSchema …"], num: [null, null, 73], exp: true },
  { id: "sr", w: "export const programScheduleReservationSummarySchema = z.object({…});", n: ["export const", "programScheduleReservationSummarySchema …"], num: [null, null, 80], exp: true },
];
const LINES = ["21줄", "30줄", "85줄"];
const PARTNER = "import {…} from './common';";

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

// 0 21 lines | 1 30 lines: the memberTransaction import and the payment method schema slide in | 2 85 lines: the
// memberReservation import comes in orange, Weekday and the five schedule schemas join folded, then memberReservation.ts's
// line that imports common.ts shows beside the block's title in the same orange (end scene)
const MS = [2000, 1200, 4200];

function Scene() {
  const step = useLoop(MS);
  const L = layout(step);
  const full = step === 2;
  let k = 0;
  return (
    <div className={s.scene} data-step={step} aria-hidden="true">
      <div className={s.file} style={vars({ "--hw": FULL.w, "--hn": FULL.n, "--sw": FULL.w - L.w, "--sn": FULL.n - L.n, "--pon": full ? 1 : 0 })}>
        <div className={s.bg} />
        <p className={s.head}>
          <span className={s.name}>src/models/common.ts</span>
          <span className={s.partner} data-on={full || undefined}>
            <span className={s.pname}>memberReservation.ts</span>
            <code className={s.pline}>{tok(PARTNER)}</code>
          </span>
          <Stack at={step} items={LINES} className={s.count} />
        </p>
        <div className={s.body}>
          {ROWS.map((r) => {
            const num = r.num[step];
            const on = num !== null;
            const enter = on && step > 0 && r.num[step - 1] === null;
            return (
              <div key={r.id} className={s.row} data-on={on || undefined} data-hot={(on && r.hot) || undefined}
                style={vars({ "--yw": L.at[r.id][0], "--yn": L.at[r.id][1], "--k": enter ? k++ : 0 })}>
                <div className={s.in}>
                  <i className={s.num} key={num ?? "x"}>{num}</i>
                  <Code w={r.w} n={r.n} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="narrow"
    label="common.ts 가 21줄에서 30줄, 85줄로 자라요. 30줄에서 결제 수단 스키마와 memberTransaction.ts import 가 들어오고, 85줄에서 주황 memberReservation.ts import 와 요일 enum, 일정 스키마 다섯 개가 붙으며, 제목 옆에 memberReservation.ts 가 common.ts 를 가져오는 줄이 같은 주황으로 떠요."
    scene={<Scene />}
  />
);
export default hero;
