// 투게더: the member pass holding modal, replayed commit by commit.
//   src/features/memberPass/MemberPassHoldingModal.tsx, the user's 13 commits of 2025-01-21 – 22
//   (982144c 793ae80 643678e · 7e4b1f9 6129e68 a1ee045 375dc68 80e6c2a d766107 c7144a9 17f45cb 964eee1 1d48cbb),
//   and the file as it stood before them (5fa0bd6).
// Each row is one input, tried on its own against the same pass (1/1 – 6/30, one holding already on 2/3 – 2/7, today 1/22),
// and the answer is what the save button and the toast code of that commit give for it. Every answer here comes out the
// same whether the date compare looks at the time of day or only the date. Toast texts are the original strings.
// Commit subjects are quoted without their "fix(@id) :" prefix, cut to the part about this modal.
import { useRef, useState } from "react";
import { useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./togetherHolding.module.css";

const SAY = {
  conf: "종료날짜를 확인해주세요.",
  over: "기존 홀딩/정지 기간과 겹칩니다.",
  pick: "시작날짜 이전 날짜는 선택 불가능합니다.",
  use: "수강권이 사용중 상태로 변경되었습니다",
  hReg: "수강권 홀딩이 등록되었습니다",
  pBad: "수강권 정지이 등록되었습니다",
  pReg: "수강권 정지가 등록되었습니다",
  hOn0: "수강권이 홀딩 상태로 등록되었습니다",
  hOn1: "수강권이 홀딩 상태로 변경되었습니다",
  hOn2: "수강권 홀딩이 변경 되었습니다",
  hOn3: "수강권 홀딩 상태로 변경되었습니다",
  edit: "홀딩 내용이 수정되었습니다.",
} as const;
type Say = keyof typeof SAY;

const STEPS: { day: string; time: string; msg: string; note: string }[] = [
  { day: "1월 21일 전", time: "", msg: "", note: "기간 두 개를 고르면 확인 창이 바로 떴어요. 겹치는 기간도, 시작과 끝이 뒤바뀐 기간도 그대로 저장됐어요." },
  { day: "1월 21일", time: "15:26", msg: "회원권 홀딩 겹치는 유효성검사 추가", note: "저장 버튼에 검사 두 개를 넣었어요. 이미 있는 기간과 겹치면 막고, 시작일이 종료일보다 앞이 아니면 막아요. 그래서 하루짜리 홀딩도 막혔어요." },
  { day: "1월 21일", time: "17:11", msg: "토스트 문구 수정", note: "정지일 때 ‘정지가’로 쓰려고 조사를 나눴어요. 그런데 상태 이름 ‘정지’를 상태 값 3 과 비교해서 늘 ‘정지이’가 나왔어요." },
  { day: "1월 21일", time: "19:06", msg: "…홀딩/정지 수정 시 선택한 홀딩/정지 내역을 제외하고 필터링하도록 수정", note: "기록을 고칠 때는 고치는 기록을 빼고 겹침을 봐요. 기간을 늘리려던 홀딩이 자기 자신과 겹친다고 막히던 문제예요." },
  { day: "1월 22일", time: "09:26", msg: "홀딩 하루 등록되지않는 이슈, 홀딩 기간 조정, …", note: "하루짜리 홀딩을 살리려고 검사 앞의 ! 를 뺐어요. 이번에는 시작일이 종료일보다 앞인 기간이 모두 막혔어요." },
  { day: "1월 22일", time: "10:51", msg: "홀딩 이후 사용중으로 변경되는 기간의 회원권으로 수강신청 가능, …", note: "지난 기간이면 ‘사용중 상태로 변경’을 띄우던 줄을 주석으로 막았어요. 저장 버튼은 아직 여러 날짜를 막고 있어요." },
  { day: "1월 22일", time: "11:08", msg: "간헐적홀딩 토스트 이슈 수정", note: "저장 버튼의 날짜 순서 검사를 주석으로 막았어요. 여러 날짜가 다시 저장되지만, 뒤바뀐 기간도 저장돼요." },
  { day: "1월 22일", time: "11:11", msg: "홀딩 토스트 메세지 분기처리 추가", note: "‘사용중 상태로 변경’ 줄을 되살리면서 비교 순서가 반대로 들어갔어요. 아직 끝나지 않은 기간이 ‘사용중’이 돼요." },
  { day: "1월 22일", time: "11:17", msg: "홀딩 토스트 메세지 분기처리 추가", note: "기록을 고칠 때도 같은 분기로 토스트를 띄워요. 반대로 된 비교가 수정 화면에도 들어갔어요." },
  { day: "1월 22일", time: "11:58", msg: "홀딩 토스트 메세지 분기처리 추가, 차감 분기처리 수정", note: "비교 순서를 바로잡고, 조사는 상태 값으로 나눴어요. ‘정지가 등록되었습니다’가 여기서 처음 나와요." },
  { day: "1월 22일", time: "12:26", msg: "홀딩/정지 날짜 유효성 검사 추가", note: "날짜를 고를 때 시작일보다 앞선 종료일을 받지 않아요. 저장 버튼에서 뺀 순서 검사가 날짜 선택으로 옮겨 왔어요." },
  { day: "1월 22일", time: "14:11", msg: "홀딩/정지 날짜 유효성 검사 추가", note: "등록할 때와 고칠 때의 토스트를 함수 하나로 모았어요. 오늘이 기간 안에 있는 경우를 따로 나눠요." },
  { day: "1월 22일", time: "16:30", msg: "홀딩/정지 토스트 문구 분기처리 추가 수정, …", note: "날짜를 자정으로 맞춰 비교해요. 오늘 끝나는 기간이 ‘지금’ 안으로 잡히지 않던 문제라, 아래 일곱 줄은 그대로예요." },
  { day: "1월 22일", time: "16:56", msg: "…홀딩.정지 토스트 문구 수정", note: "문구를 ‘수강권 홀딩 상태로 변경되었습니다’로 다듬었어요." },
];

/* the answer of each commit (0 = before 1/21), and whether it is the one the input should get */
type Cell = [Say, boolean];
const o = (k: Say): Cell => [k, true];
const x = (k: Say): Cell => [k, false];
const CASES: { name: string; range: string; want: string; at: Cell[] }[] = [
  { name: "하루만 홀딩", range: "1/24 – 1/24", want: "저장돼야 해요",
    at: [o("hReg"), x("conf"), x("conf"), x("conf"), o("hReg"), o("hReg"), o("hReg"), x("use"), x("use"), o("hReg"), o("hReg"), o("hReg"), o("hReg"), o("hReg")] },
  { name: "지난 기간을 홀딩으로", range: "1/13 – 1/17", want: "사용중으로 돌아가야 해요",
    at: [o("use"), o("use"), o("use"), o("use"), x("conf"), x("conf"), x("hOn1"), x("hOn1"), x("hOn1"), o("use"), o("use"), o("use"), o("use"), o("use")] },
  { name: "오늘부터 홀딩", range: "1/22 – 1/24", want: "지금 홀딩 상태여야 해요",
    at: [o("hOn0"), o("hOn0"), o("hOn0"), o("hOn0"), x("conf"), x("conf"), o("hOn1"), x("use"), x("use"), o("hOn1"), o("hOn1"), o("hOn2"), o("hOn2"), o("hOn3")] },
  { name: "다음 주 정지", range: "1/27 – 1/31", want: "‘정지가’ 등록돼야 해요",
    at: [x("pBad"), x("pBad"), x("pBad"), x("pBad"), x("conf"), x("conf"), x("pBad"), x("use"), x("use"), o("pReg"), o("pReg"), o("pReg"), o("pReg"), o("pReg")] },
  { name: "2/3 홀딩을 2/9 까지로", range: "2/3 – 2/9", want: "고쳐져야 해요",
    at: [o("edit"), x("over"), x("over"), o("edit"), x("conf"), x("conf"), o("edit"), o("edit"), x("use"), o("hReg"), o("hReg"), o("hReg"), o("hReg"), o("hReg")] },
  { name: "2/3 홀딩과 겹치는 홀딩", range: "2/6 – 2/10", want: "막혀야 해요",
    at: [x("hReg"), o("over"), o("over"), o("over"), x("conf"), x("conf"), o("over"), o("over"), o("over"), o("over"), o("over"), o("over"), o("over"), o("over")] },
  { name: "시작과 끝이 뒤바뀜", range: "1/31 – 1/27", want: "막혀야 해요",
    at: [x("hReg"), o("conf"), o("conf"), o("conf"), x("hReg"), x("hReg"), x("hReg"), x("use"), x("use"), x("hReg"), o("pick"), o("pick"), o("pick"), o("pick")] },
];
const okAt = (i: number) => CASES.filter((c) => c.at[i][1]).length;
const PLAY = STEPS.map((_, i): [string, number] => [`[data-k="${i}"]`, i === 4 || i === 9 || i === 10 ? 4200 : 3400]).slice(1);
PLAY.push([`[data-k="0"]`, 3000]);

export function HoldingReplay() {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  useAutoplay(root, PLAY, { first: 2600 });
  const ok = okAt(at);
  const days = ["1월 21일 전", "1월 21일", "1월 22일"];
  return (
    <div ref={root} className={`${e.demo} ${s.wrap}`} data-stage="">
      <p className={s.lead}>
        일곱 경우 가운데 <b key={ok} data-n={ok}>{ok}</b>개를 의도대로 처리해요.
      </p>
      <div className={s.scrub} role="group" aria-label="커밋 고르기">
        {days.map((d) => (
          <div key={d} className={s.group} data-wide={d === "1월 22일" || undefined}>
            <span className={s.day}>{d}</span>
            <div className={s.ticks}>
              {STEPS.map((st, i) =>
                st.day !== d ? null : (
                  <button key={i} type="button" data-k={i} aria-pressed={at === i} aria-label={st.time ? `${st.day} ${st.time} 커밋` : "1월 21일 첫 커밋 전"} onClick={() => setAt(i)}>
                    <i style={{ height: `${10 + okAt(i) * 4}px` }} />
                    <span>{st.time || "전"}</span>
                  </button>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
      <div className={s.now} aria-live="polite">
        {STEPS.map((st, i) => (
          <div key={i} className={s.note} data-on={at === i || undefined} aria-hidden={at !== i}>
            <p className={s.when}>
              {st.time ? `${st.day} ${st.time}` : "1월 21일 첫 커밋 전"}
              {st.msg && <q>{st.msg}</q>}
            </p>
            <p>{st.note}</p>
          </div>
        ))}
      </div>
      <ul className={s.rows}>
        {CASES.map((c) => {
          const [k, good] = c.at[at];
          return (
            <li key={c.name} data-ok={good || undefined}>
              <span className={s.case}>
                <b>{c.name}</b>
                <small>
                  <code>{c.range}</code> {c.want}
                </small>
              </span>
              <span key={k} className={s.say}>
                <em aria-label={good ? "맞음" : "틀림"}>{good ? "✓" : "✕"}</em>
                {SAY[k]}
              </span>
            </li>
          );
        })}
      </ul>
      <p className={s.cap}>
        회원권 기간은 1월 1일부터 6월 30일까지이고, 2월 3일부터 7일까지 홀딩이 하나 있어요. 오늘은 1월 22일로 두었어요. 일곱 경우는 하나씩 따로 넣었고, 답은 그 커밋의 저장
        버튼 검사와 토스트 코드를 따라 적은 원래 문구예요. 위쪽 막대의 높이는 그 커밋에서 의도대로 처리한 경우의 수예요.
      </p>
    </div>
  );
}
