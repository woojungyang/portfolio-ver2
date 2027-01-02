// 같이운동: press a model file and see which model files have to be checked again when it changes: the files that import
// it, and the files that import those (BFS over the import lines, counted in the demo itself, not typed in).
// Each stage is the import lines of src/models/*.ts at one commit of together-training-reservation-admin-client
// (read-only, git show; commented-out imports left out; scratchpad/together/dump.cjs prints these graphs):
//   0 합치기 전   2505866  16 files; the franchise {id, name} type is written in member, memberPass, pass, trainer and
//                          reservation (ReservationProgram.franchise). history.ts and reservation.ts are renamed in 578a497
//                          to memberPassHistory.ts and memberReservation.ts, so they keep those slots under their old names.
//   1 회원 파일   578a497  18 files; franchiseSummarySchema in member.ts, trainer.ts imports it from './member'
//   2 common 21줄 19bc0c0  19 files; the four summary schemas in common.ts, which imports nothing
//   3 common 85줄 251a963  23 files; common.ts imports memberTransaction.ts (PaymentMethodType, since 97ebb99) and
//                          memberReservation.ts (ReservationState); models/index.ts re-exports every model and member.ts
//                          imports franchiseSummarySchema from '@/models'
//   4 도메인 파일 ce543f4  21 files; common.ts and index.ts gone (22c3223), franchiseSummarySchema in franchise.ts, no file
//                          on an import loop (the same at the last model commit, 2a67fca)
// Counts the demo shows, checked against dump.cjs: member.ts 3, 10, 0, 1, 0; coupon.ts 16 at stage 3 and 2 at stage 4;
// franchise.ts 12 at stage 4.
import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./togetherSpread.module.css";

type Graph = Record<string, string[]>;
type Stage = { label: string; g: Graph; def: string[]; names?: Record<string, string>; note: string };

/* every file that is in the model folder at any stage, in one fixed order, so a file keeps its place between stages */
const SLOTS = [
  "common", "coupon", "dashboard", "franchise", "index", "member", "memberPass", "memberPassHistory", "memberReservation",
  "memberTransaction", "memo", "notice", "notification", "pass", "payment", "program", "programCategory", "programReservation",
  "programSchedule", "reservationHistory", "trainer", "transaction", "user",
];

const STAGES: Stage[] = [
  {
    label: "합치기 전",
    g: {
      coupon: [], franchise: [], memberPassHistory: ["user"], member: ["memberPass"], memberPass: ["pass", "coupon"], memo: ["member"],
      notice: [], notification: ["member"], pass: [], payment: ["memberPass", "coupon", "member"], program: [], programReservation: [],
      programSchedule: ["program"], memberReservation: ["program"], trainer: [], user: [],
    },
    def: ["member", "memberPass", "pass", "trainer", "memberReservation"],
    names: { memberPassHistory: "history", memberReservation: "reservation" },
    note: "지점 {id, name} 타입이 다섯 파일에 따로 적혀 있어요. ‘지점’ 표시가 붙은 칸이 그 파일이에요.",
  },
  {
    label: "회원 파일",
    g: {
      coupon: [], franchise: [], member: ["memberPass"], memberPass: ["pass", "programSchedule", "member"], memberPassHistory: ["user"],
      memberReservation: ["program", "programSchedule", "member"], memberTransaction: ["coupon"], memo: ["member"], notice: [],
      notification: ["member"], pass: ["programSchedule", "memberPass"], payment: [], program: ["programSchedule"],
      programReservation: ["memberReservation"], programSchedule: ["program", "memberReservation", "memberPass", "member"],
      reservationHistory: ["program", "memberReservation", "member", "programSchedule"], trainer: ["member"], user: [],
    },
    def: ["member"],
    note: "지점 스키마 하나를 member.ts 에 두자, 지점이 필요한 파일이 모두 member.ts 를 import 했어요.",
  },
  {
    label: "common 21줄",
    g: {
      common: [], coupon: [], franchise: [], member: ["memberPass", "common"], memberPass: ["pass", "programSchedule", "common"],
      memberPassHistory: ["user"], memberReservation: ["program", "common"], memberTransaction: ["coupon"], memo: ["common"], notice: [],
      notification: ["common"], pass: ["programSchedule", "common"], payment: [], program: ["programSchedule"],
      programReservation: ["memberReservation"], programSchedule: ["program", "memberReservation", "memberPass", "common"],
      reservationHistory: ["program", "memberReservation", "common"], trainer: ["common"], user: [],
    },
    def: ["common"],
    note: "요약 스키마 네 개를 아무것도 import 하지 않는 common.ts 로 옮겼어요.",
  },
  {
    label: "common 85줄",
    g: {
      common: ["memberTransaction", "memberReservation"], coupon: [], dashboard: [], franchise: [],
      index: [
        "common", "coupon", "dashboard", "franchise", "member", "memberPass", "memberPassHistory", "memberReservation", "memberTransaction",
        "memo", "notice", "notification", "pass", "payment", "program", "programCategory", "programReservation", "programSchedule",
        "reservationHistory", "trainer", "transaction", "user",
      ],
      member: ["memberPass", "index"], memberPass: ["pass", "common", "memberReservation"], memberPassHistory: ["user"],
      memberReservation: ["common", "program"], memberTransaction: ["coupon"], memo: ["common"], notice: [], notification: ["common"],
      pass: ["common"], payment: [], program: ["common"], programCategory: ["program"], programReservation: ["memberReservation"],
      programSchedule: ["program", "memberReservation", "common"], reservationHistory: ["program", "memberReservation", "common"],
      trainer: ["common"], transaction: ["memberTransaction", "common"], user: [],
    },
    def: ["common"],
    note: "common.ts 가 memberTransaction.ts 와 memberReservation.ts 를 import 해요. 모든 모델을 다시 내보내는 index.ts 도 생겼어요.",
  },
  {
    label: "도메인 파일",
    g: {
      coupon: [], dashboard: [], franchise: [], member: ["memberPass", "franchise"], memberPass: ["pass", "programCategory", "franchise"],
      memberPassHistory: ["user"], memberReservation: ["program", "franchise", "trainer", "memberPass", "programCategory"],
      memberTransaction: ["coupon"], memo: ["franchise"], notice: [], notification: ["franchise"], pass: ["franchise", "programCategory"],
      payment: [], program: ["pass", "memberPass"], programCategory: [], programReservation: ["memberReservation"],
      programSchedule: ["program", "programCategory", "franchise", "trainer", "pass", "memberPass"],
      reservationHistory: ["program", "memberReservation", "franchise", "trainer", "memberPass"], trainer: ["franchise"],
      transaction: ["memberTransaction", "trainer"], user: [],
    },
    def: ["franchise"],
    note: "common.ts 와 index.ts 를 지우고, 스키마마다 그 데이터를 정의하는 파일로 옮겼어요. 지점 스키마는 franchise.ts 에 있어요.",
  },
];

/** the files to check again when `src` changes: how many imports away, and the import the change comes in through */
function reach(g: Graph, src: string) {
  const dist: Record<string, number> = { [src]: 0 };
  const q = [src];
  while (q.length) {
    const cur = q.shift() as string;
    for (const [f, imps] of Object.entries(g)) {
      if (dist[f] === undefined && imps.includes(cur)) {
        dist[f] = dist[cur] + 1;
        q.push(f);
      }
    }
  }
  const out: Record<string, { d: number; via: string }> = {};
  for (const [f, d] of Object.entries(dist)) if (d > 0) out[f] = { d, via: g[f].find((i) => dist[i] === d - 1) as string };
  return out;
}

const file = (st: Stage, f: string) => `${st.names?.[f] ?? f}.ts`;

// plays by itself: member.ts through the stages, then coupon.ts from the 85-line common.ts on, then franchise.ts and
// member.ts once the schemas sit in their own files, and back to the start
const PLAY: [string, number][] = [
  ['[data-k="1"]', 3800],
  ['[data-k="2"]', 3400],
  ['[data-k="3"]', 2600],
  ['[data-f="coupon"]', 4200],
  ['[data-k="4"]', 3600],
  ['[data-f="franchise"]', 4200],
  ['[data-f="member"]', 3200],
  ['[data-k="0"]', 3400],
];
const still = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SpreadDemo() {
  const root = useRef<HTMLDivElement>(null);
  /* with reduced motion the demo does not play: it rests on the last stage, the end of the story */
  const [at, setAt] = useState(() => (still() ? STAGES.length - 1 : 0));
  const [src, setSrc] = useState("member");
  useAutoplay(root, PLAY, { first: 1200 });
  const st = STAGES[at];
  const hit = reach(st.g, src);
  const n = Object.keys(hit).length;
  const total = Object.keys(st.g).length;
  const pickStage = (i: number) => {
    setAt(i);
    if (!(src in STAGES[i].g)) setSrc("member");
  };

  return (
    <div ref={root} className={`${e.demo} ${s.wrap}`} data-stage="">
      <div className={s.head}>
        <p className={s.title}>모델 파일 하나를 고치면</p>
        <div className={s.rail} role="group" aria-label="정리 단계">
          {STAGES.map((x, i) => (
            <button key={x.label} type="button" data-k={i} aria-pressed={at === i} onClick={() => pickStage(i)}>{x.label}</button>
          ))}
        </div>
      </div>

      <div className={s.sum} aria-live="polite">
        <p className={s.what}>
          <code>{file(st, src)}</code> 를 고치면
          <br />
          다시 확인할 모델 파일
        </p>
        <p className={s.count}>
          <b key={`${at}:${src}`} data-zero={n === 0 || undefined}>{n}</b>
          <span>모델 파일 {total}개 중</span>
        </p>
      </div>

      <div className={s.grid}>
        {SLOTS.map((f) => {
          const on = f in st.g;
          const h = hit[f];
          const me = on && f === src;
          return (
            <button
              key={f}
              type="button"
              className={s.cell}
              data-f={f}
              disabled={!on}
              aria-pressed={me}
              data-hit={h ? "" : undefined}
              data-off={on ? undefined : ""}
              style={{ ["--dl" as string]: h ? h.d : 0 } as CSSProperties}
              onClick={() => setSrc(f)}
            >
              <span className={s.top}>
                <span className={s.name}>{file(st, f)}</span>
                {on && st.def.includes(f) && <i className={s.def}>지점</i>}
              </span>
              <span className={s.via}>{me ? "고친 파일" : h ? `← ${file(st, h.via)}` : ""}</span>
            </button>
          );
        })}
      </div>

      {/* every stage's note laid in one cell, so the box keeps the height of the longest */}
      <div className={s.notes}>
        {STAGES.map((x, i) => (
          <p key={x.label} className={s.note} data-on={at === i || undefined} aria-hidden={at !== i || undefined}>{x.note}</p>
        ))}
      </div>
    </div>
  );
}
