// The together hero, one code block that changes in place (hero board, together B, reference Shiki Magic Move: lines
// that stay slide to their new place, lines that go fade out, new lines fade in, 750ms). The title's two halves, in order:
//   "타입 다섯 벌을 스키마 하나로"  the franchise {id, name} type written five times, one row per model file, slides
//        into one row, franchiseSummarySchema. Read from together-training-reservation-admin-client (read-only, git):
//        efeae1d  member.ts MemberFranchise, memberPass.ts MemberPassItemFranchise, pass.ts PassFranchise,
//                 trainer.ts TrainerFranchise (each `{ id: number; name: string }`), reservation.ts ReservationProgram's
//                 inline `franchise: { id: number; name: string }`
//        578a497  member.ts:17 `export const franchiseSummarySchema = z.object({ id: z.number(), name: z.string() })`
//   "스키마는 주인 파일에 두었다"  the row's file changes as the case's acts 2 to 4 do, with a file that imports it under it
//        and the count of model file pairs that import each other (together.tsx, header comment and acts 2 to 4):
//        578a497  in member.ts; trainer.ts:3 `import { franchiseSummarySchema } from './member'`; 5 pairs
//        19bc0c0  in common.ts; reservationHistory.ts:5 imports it with two more summaries from './common'; 2 pairs
//        ce543f4  in franchise.ts, its owner (franchise.ts:26, moved there by 22c3223); reservationHistory.ts:5
//                 `import { franchiseSummarySchema } from './franchise'`; 0 pairs, the last two fixed the same way (act 4)
// Declarations are set on one row the way an editor folds them; on a phone each row puts its file above its code.
import type { ReactNode } from "react";
import { Frame, Stack, useLoop, vars, type HeroComponent } from "./core";
import s from "./together.module.css";

type Row = { f: string; w: string; n: string[] };
const SHAPE = "{ id: number; name: string }";
const TYPES: Row[] = [
  { f: "member.ts", w: `interface MemberFranchise ${SHAPE}`, n: ["interface MemberFranchise", `  ${SHAPE}`] },
  { f: "memberPass.ts", w: `interface MemberPassItemFranchise ${SHAPE}`, n: ["interface MemberPassItemFranchise", `  ${SHAPE}`] },
  { f: "pass.ts", w: `interface PassFranchise ${SHAPE}`, n: ["interface PassFranchise", `  ${SHAPE}`] },
  { f: "trainer.ts", w: `interface TrainerFranchise ${SHAPE}`, n: ["interface TrainerFranchise", `  ${SHAPE}`] },
  { f: "reservation.ts", w: `franchise: ${SHAPE}`, n: ["franchise:", `  ${SHAPE}`] },
];
const SCHEMA: Row = {
  f: "",
  /* folded as an editor folds it: its two fields are the shape of the five rows it replaces */
  w: "export const franchiseSummarySchema = z.object({…});",
  n: ["export const franchiseSummarySchema =", "  z.object({ id, name });"],
};
/* where the schema lives at each placement, a file that imports it, and the pairs of model files importing each other */
const PLACES = [
  { home: "member.ts", user: "trainer.ts", w: "import { franchiseSummarySchema } from './member';", n: ["import { franchiseSummarySchema }", "  from './member';"], pairs: "5쌍" },
  { home: "common.ts", user: "reservationHistory.ts", w: "import { franchiseSummarySchema, … } from './common';", n: ["import { franchiseSummarySchema, … }", "  from './common';"], pairs: "2쌍" },
  { home: "franchise.ts", user: "reservationHistory.ts", w: "import { franchiseSummarySchema } from './franchise';", n: ["import { franchiseSummarySchema }", "  from './franchise';"], pairs: "0쌍" },
];

const KW = /(\bimport\b|\bfrom\b|\bexport\b|\bconst\b|\binterface\b)|('[^']*')/g;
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

/* rows in lines. Wide: a row is one line, the five types fill lines 0 to 4, the schema takes line 1 and the import line 3.
   Narrow: a row is its file line plus its code lines, half a line apart. */
const NARROW = (() => {
  const types: number[] = [];
  let y = 0;
  for (const r of TYPES) { types.push(y); y += 1 + r.n.length + 0.5; }
  const h = y - 0.5;
  /* the schema and its importer sit in the middle of the block, so the five rows gather onto it from above and below */
  const merged = 1 + SCHEMA.n.length + 1.5 + 1 + PLACES[0].n.length;
  const schema = (h - merged) / 2;
  const user = schema + 1 + SCHEMA.n.length + 1.5;
  return { types, schema, user, h };
})();

// 0 five types | 1 one schema, in member.ts | 2 in common.ts | 3 in franchise.ts, its owner: the file name takes the
// case's orange (end scene)
const MS = [1900, 2000, 1700, 3800];

function Scene() {
  const step = useLoop(MS);
  const merged = step > 0;
  const at = Math.max(0, step - 1);
  const owner = step === 3;
  return (
    <div className={s.scene} data-step={step} aria-hidden="true">
      <div className={s.file} style={vars({ "--nh": NARROW.h })}>
        <p className={s.head}>
          <span className={s.name}>src/models</span>
          <Stack className={s.count} at={step} items={[
            <>지점 타입 <b>다섯 벌</b></>,
            ...PLACES.map((p) => <>서로 import 하는 파일 <b>{p.pairs}</b></>),
          ]} />
        </p>
        <div className={s.body}>
          {TYPES.map((r, i) => (
            <div key={r.f} className={s.row} data-type data-gone={merged || undefined}
              style={vars({ "--yw": merged ? 1 : i, "--yn": merged ? NARROW.schema : NARROW.types[i], "--k": i })}>
              <span className={s.fname}>{r.f}</span>
              <Code w={r.w} n={r.n} />
            </div>
          ))}
          <div className={s.row} data-schema data-on={merged || undefined} style={vars({ "--yw": 1, "--yn": NARROW.schema })}>
            <Stack className={s.fname} at={at} items={PLACES.map((p, i) => <span className={s.home} data-owner={(i === 2 && owner) || undefined}>{p.home}</span>)} />
            <Code w={SCHEMA.w} n={SCHEMA.n} />
          </div>
          <div className={s.row} data-user data-on={merged || undefined} style={vars({ "--yw": 3, "--yn": NARROW.user })}>
            <Stack className={s.fname} at={at} items={PLACES.map((p) => p.user)} />
            <Stack className={s.code} at={at} items={PLACES.map((p) => <Code w={p.w} n={p.n} />)} />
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
    label="모델 파일 다섯 곳의 지점 타입 다섯 줄이 미끄러져 franchiseSummarySchema 한 줄로 합쳐지고, 그 스키마가 member.ts, common.ts 를 거쳐 주인 파일 franchise.ts 로 옮겨 가는 동안 가져오는 줄이 바뀌고 서로 import 하는 파일이 5쌍, 2쌍, 0쌍이 되는 장면"
    scene={<Scene />}
    note="줄마다 왼쪽은 그 줄이 있던 파일이에요. 아래 줄은 그 스키마를 가져다 쓰는 파일이에요."
  />
);
export default hero;
