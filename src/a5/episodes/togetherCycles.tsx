// 같이운동: model files that import each other, commit by commit, from the night of the first split (2024-12-11) to the
// commit after which there were none (2024-12-16). Every state is read from together-training-reservation-admin-client:
// for each commit, the import lines of src/models/*.ts (imports that are commented out are left out), then every two
// files that import each other, with the names each one takes from the other.
//   efeae1d (12/11 16:51, the last model commit before the split), 578a497, 19bc0c0, 97ebb99, 251a963, 22c3223, ce543f4
// "inCycle" counts the model files on any import loop (strongly connected components), not only the pairs:
//   22c3223 keeps program.ts -> pass.ts -> programCategory.ts -> program.ts besides its one pair.
// Commit subjects are quoted without their "chore(@id):" / "feature(@id):" prefix.
import { useRef, useState } from "react";
import { useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./togetherCycles.module.css";

type Pair = [string, string, string, string]; // file a, what a takes from b, file b, what b takes from a
// what / did: the two short lines on each rail button (what the commit touched, what it did); when: the panel heading
type State = { what: string; did: string; when: string; msg?: string; inCycle: number; common: string; note: string; pairs: Pair[] };

const STATES: State[] = [
  {
    what: "정리", did: "전", when: "1차 정리 전", inCycle: 0, common: "없음",
    note: "지점 {id, name} 타입이 다섯 파일에 따로 적혀 있었고, 서로를 import 하는 모델 파일은 없었어요.",
    pairs: [],
  },
  {
    what: "스키마", did: "합침", when: "1차 정리, 타입을 zod 스키마로", msg: "model 관심사 분리 1차 수정", inCycle: 6, common: "없음",
    note: "요약 타입을 zod 스키마 하나로 합쳐 그때 고치던 파일에 두자 다섯 쌍이 생겼어요.",
    pairs: [
      ["member.ts", "MemberPassState", "memberPass.ts", "franchiseSummarySchema, MemberDetailSchema"],
      ["memberPass.ts", "PassTimeType, PassType", "pass.ts", "categoriesSummarySchema"],
      ["memberPass.ts", "Weekday", "programSchedule.ts", "categoriesSummarySchema, franchiseDetailSchema"],
      ["memberReservation.ts", "trainerSummarySchema", "programSchedule.ts", "ReservationState"],
      ["program.ts", "Weekday", "programSchedule.ts", "programImageSchema, ProgramType"],
    ],
  },
  {
    what: "common", did: "생성", when: "요약 스키마를 common.ts 로", msg: "model 관심사 공통 관심사 2차 분리", inCycle: 5, common: "21줄",
    note: "요약 스키마 네 개를 common.ts 로 옮기자 세 쌍이 없어졌어요. programSchedule.ts 의 요일 enum 을 쓰는 두 쌍이 남았어요.",
    pairs: [
      ["memberPass.ts", "Weekday", "programSchedule.ts", "franchiseDetailSchema"],
      ["program.ts", "Weekday", "programSchedule.ts", "programImageSchema, ProgramType"],
    ],
  },
  {
    what: "결제", did: "추가", when: "결제 수단 스키마 추가", msg: "model 관심사 공통 관심사 작업으로 인한 api 수정", inCycle: 3, common: "30줄",
    note: "common.ts 가 처음으로 다른 모델 파일 memberTransaction.ts 를 import 했어요. programSchedule.ts 가 memberPass.ts 를 더는 import 하지 않아 한 쌍이 없어졌어요.",
    pairs: [["program.ts", "Weekday", "programSchedule.ts", "programImageSchema, ProgramType"]],
  },
  {
    what: "일정", did: "추가", when: "요일 enum 과 일정 스키마 추가", msg: "일정 상세, 예약 회원 추가 작업", inCycle: 5, common: "85줄",
    note: "예약 상태 enum 을 가져온 common.ts 가 memberReservation.ts 와 한 쌍이 됐어요. 같은 커밋에서 만든 index.ts 도 member.ts 와 한 쌍이에요.",
    pairs: [
      ["common.ts", "ReservationState", "memberReservation.ts", "categoriesSummarySchema, franchiseSummarySchema, memberPassSummarySchema, trainerSummarySchema"],
      ["member.ts", "franchiseSummarySchema", "index.ts", "export * from './member'"],
    ],
  },
  {
    what: "common", did: "삭제", when: "common.ts 삭제, 주인 파일로 이동", msg: "model schema 재분리, 일정 상세 페이지 작업진행중", inCycle: 5, common: "삭제",
    note: "common.ts 와 index.ts 를 지우고 스키마를 주인 파일로 옮겼어요. 옛 위치를 가리키는 import 한 줄과, 세 파일을 거치는 순환이 남았어요.",
    pairs: [["program.ts", "ReservationState", "memberReservation.ts", "ProgramType"]],
  },
  {
    what: "import", did: "수정", when: "program.ts 의 import 수정", msg: "커뮤니티, 수강권 페이지 작업, 설정페이지 작업중", inCycle: 0, common: "없음",
    note: "program.ts 의 import 를 memberPass.ts 로 고치고, 카테고리 상태 enum 을 programCategory.ts 로 옮기자 0이 됐어요. 마지막 모델 커밋까지 그대로였어요.",
    pairs: [],
  },
];

// from the state before the split through each commit, then back to the start; the wait is how long each state stays
const WAIT = [3400, 5600, 5000, 5000, 5600, 5000, 4600];
const PLAY: [string, number][] = [1, 2, 3, 4, 5, 6, 0].map((i): [string, number] => [`[data-k="${i}"]`, WAIT[i]]);

const MARK = new Set(["common.ts", "index.ts"]);

function Side({ file, takes }: { file: string; takes: string }) {
  return (
    <p className={s.side}>
      <code data-mark={MARK.has(file) || undefined}>{file}</code>
      <span className={s.arrow} aria-label="가 가져다 쓰는 이름">←</span>
      <span className={s.names}>{takes}</span>
    </p>
  );
}

function List({ st }: { st: State }) {
  if (st.pairs.length === 0) return <ul className={s.pairs} data-none=""><li className={s.none}>서로를 import 하는 모델 파일이 없어요.</li></ul>;
  return (
    <ul className={s.pairs}>
      {st.pairs.map(([a, at, b, bt], j) => (
        <li key={a + b} style={{ ["--j" as string]: j }}>
          <i className={s.both} aria-hidden="true">⇄</i>
          <Side file={a} takes={at} />
          <Side file={b} takes={bt} />
        </li>
      ))}
    </ul>
  );
}

export function CycleTrail() {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useAutoplay(root, PLAY, { first: 2400 });
  const st = STATES[at];
  const n = st.pairs.length;
  return (
    <div ref={root} className={`${e.demo} ${s.wrap}`} data-stage="">
      <div className={s.top}>
        <p className={s.lead}>
          서로를 import 하는 모델 파일 <b key={at} data-zero={n === 0 || undefined}>{n}</b>쌍
        </p>
        <dl className={s.stats}>
          <div><dt>순환에 걸린 파일</dt><dd key={`c${at}`}>{st.inCycle}개</dd></div>
          <div><dt>common.ts</dt><dd key={`l${at}`} data-mark={/줄$/.test(st.common) || undefined}>{st.common}</dd></div>
        </dl>
      </div>

      <div className={s.rail} role="group" aria-label="커밋 고르기">
        {STATES.map((x, i) => (
          <button key={i} type="button" data-k={i} aria-pressed={at === i} aria-label={x.when} onClick={() => setAt(i)}>
            <i style={{ height: `${6 + x.pairs.length * 8}px` }} />
            <small>{x.what}</small>
            <span>{x.did}</span>
          </button>
        ))}
      </div>

      {/* every commit's panel is laid out in the same cell, so the box keeps the height of the tallest while it plays */}
      <div className={s.stack} aria-live="polite">
        {STATES.map((x, i) => (
          <div key={i} className={s.panel} data-on={at === i || undefined} aria-hidden={at !== i}>
            <p className={s.when}>
              {x.when}
              {x.msg && <q>{x.msg}</q>}
            </p>
            <p className={s.note}>{x.note}</p>
            <List st={x} />
          </div>
        ))}
      </div>
    </div>
  );
}
