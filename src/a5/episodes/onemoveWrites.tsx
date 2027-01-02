// Onemove act 3: who writes isPageSelected, and in what order, when the header checkbox is pressed on page 2.
// The turns are the ones React ran for src/app/franchises/members/page.tsx and src/features/member/MemberTable.tsx as of
// bec7681 (the parent of d369ad3), logged by wrapping the setters and effects of that code in React 18.3.1 (the version
// installed in onemove-reservation-admin-client) and in React 19, with the same order in both:
//   the header's onClick (made while page 1 was drawn) writes true and puts page 1's four members in selectedMembers;
//   the page renders with true (the header is drawn checked); the first effect runs (isPageSelected and selectedMembers
//   changed), finds none of page 2's members in the list and writes false; the second effect runs (selectedMembers
//   changed), finds 4 unequal to all 8 and writes only isAllSelected(false); the page renders with false; the first
//   effect runs once more (isPageSelected changed) and writes the same false, so nothing is drawn again.
// As of d369ad3 the press only adds page 2's members (the header passes the members it draws) and the render works out
// checkedPage with useMemo; no effect writes a check.
// The demo steps through those turns; it does not run React's own timing. Members are the demo's sample members
// (onemoveSelect MEMBERS), all members are eight as there.
import { useEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import s from "./onemoveWrites.module.css";

type Mode = "before" | "after";
type Who = "handler" | "first" | "second";
type Step = {
  turn?: string;
  who?: Who;
  render?: boolean;
  /** isPageSelected as stored (before) or checkedPage from the last render (after) */
  value: boolean;
  last: string;
  /** selectedMembers: empty, page 1's four, page 2's four */
  picked: 0 | 1 | 2;
  /** what the last render drew: the header checkbox, and the buttons above the table */
  head: boolean;
  on: boolean;
  says?: Partial<Record<Who, string>>;
  note: string;
};

const WAIT = "렌더링 뒤에 돌아요";
const GONE = "지운 코드예요";
const STEPS: Record<Mode, Step[]> = {
  before: [
    {
      value: false, last: "처음 값", picked: 0, head: false, on: false,
      says: { handler: "누르면 돌아요", first: WAIT, second: WAIT },
      note: "2페이지를 연 뒤예요. 선택 목록은 비어 있어요. 헤더 체크박스를 눌러 보세요.",
    },
    {
      turn: "클릭", who: "handler", value: true, last: "클릭 핸들러", picked: 1, head: false, on: false,
      says: { handler: "true 를 써요" },
      note: "클릭 핸들러가 isPageSelected 에 true 를 쓰고, 선택 목록에 1페이지 회원 네 명을 넣어요. 아직 렌더링 전이라 화면은 그대로예요.",
    },
    {
      turn: "렌더링", render: true, value: true, last: "클릭 핸들러", picked: 1, head: true, on: true,
      note: "true 로 렌더링해요. 헤더 체크박스가 켜지고, 선택 목록이 비어 있지 않아서 단추도 눌리는 상태가 돼요.",
    },
    {
      turn: "첫 effect", who: "first", value: false, last: "첫 effect", picked: 1, head: true, on: true,
      says: { first: "false 를 써요" },
      note: "렌더링이 끝나면 effect 가 돌아요. 첫 effect 는 선택 목록에서 2페이지 회원을 한 명도 찾지 못해 false 를 써요.",
    },
    {
      turn: "둘째 effect", who: "second", value: false, last: "첫 effect", picked: 1, head: true, on: true,
      says: { second: "돌지만 쓰지 않아요" },
      note: "둘째 effect 도 돌아요. 선택 목록의 4명이 전체 회원 8명과 달라서 isPageSelected 는 쓰지 않아요.",
    },
    {
      turn: "렌더링", render: true, value: false, last: "첫 effect", picked: 1, head: false, on: true,
      note: "false 로 다시 렌더링해요. 헤더 체크박스는 꺼지고, 선택 목록은 그대로라 단추는 눌리는 상태로 남아요.",
    },
    {
      turn: "첫 effect", who: "first", value: false, last: "첫 effect", picked: 1, head: false, on: true,
      says: { first: "false 를 또 써요" },
      note: "isPageSelected 가 바뀌었으니 첫 effect 가 한 번 더 돌고 false 를 써요. 같은 값이라 화면은 그대로예요.",
    },
  ],
  after: [
    {
      value: false, last: "렌더링할 때 계산", picked: 0, head: false, on: false,
      says: { handler: GONE, first: GONE, second: GONE },
      note: "같은 2페이지예요. 선택 목록은 비어 있어요. 헤더 체크박스를 눌러 보세요.",
    },
    {
      turn: "클릭", who: "handler", value: false, last: "렌더링할 때 계산", picked: 2, head: false, on: false,
      says: { handler: "selectedMembers 만 써요" },
      note: "클릭 핸들러는 선택 목록에 2페이지 회원 네 명을 더하기만 해요. 체크 여부는 어디에도 쓰지 않아요.",
    },
    {
      turn: "렌더링", render: true, value: true, last: "렌더링할 때 계산", picked: 2, head: true, on: true,
      note: "렌더링하면서 선택 목록으로 checkedPage 를 계산해요. 2페이지 회원 4명이 모두 들어 있어서 true 이고, 헤더 체크박스가 켜져요.",
    },
  ],
};

/* where each write sits in page.tsx before d369ad3, and the line that writes */
const WRITERS: { who: Who; name: string; where: string; code: string[] }[] = [
  { who: "handler", name: "클릭 핸들러", where: "onPageSelected={(checked) => {", code: ["setIsPageSelected(checked);"] },
  { who: "first", name: "첫 effect", where: "useEffect(…, [currentPageMemberIds, isPageSelected, selectedMembers])", code: ["if (…) setIsPageSelected(true);", "else setIsPageSelected(false);"] },
  { who: "second", name: "둘째 effect", where: "useEffect(…, [selectedMembers])", code: ["if (… == allMemberIds.length)", "  setIsPageSelected(true);"] },
];

const TRACK = STEPS.before.slice(1).map((x) => x.turn as string);
const GAP = 1250;

const ALL_NOTES = [...STEPS.before, ...STEPS.after].map((x) => x.note);
const ALL_SAYS = Array.from(new Set([...STEPS.before, ...STEPS.after].flatMap((x) => Object.values(x.says ?? {}) as string[])));
const ALL_LAST = Array.from(new Set([...STEPS.before, ...STEPS.after].map((x) => x.last)));
const PICKED = ["비어 있음", "1페이지 회원 4명", "2페이지 회원 4명"];
const DECL = {
  before: "const [isPageSelected,\n  setIsPageSelected]\n  = useState(false);",
  after: "const checkedPage = useMemo(\n  () => …,\n  [selectedMembers,\n   currentPageMemberIds]);",
};
const NAME = { before: "isPageSelected", after: "checkedPage" };
const SUB = { before: "2페이지에서 헤더 체크박스를 누를 때", after: "같은 클릭, 수정 뒤 코드" };
const WRITERS_LAB = { before: "isPageSelected 를 쓰는 곳", after: "isPageSelected 를 쓰던 곳" };

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Check({ checked, onClick }: { checked: boolean; onClick: () => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label="이 페이지 전체 선택" className={s.check} data-head="" onClick={onClick}>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.6 6.3 5 8.6l4.4-5" /></svg>
    </button>
  );
}

export function WriteOrder() {
  const reduce = useRef(still()).current;
  const [mode, setMode] = useState<Mode>("before");
  const steps = STEPS[mode];
  const [at, setAt] = useState(reduce ? steps.length - 1 : 0);
  const timer = useRef(0);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // a press starts the turns from the state before it; they follow one another on their own, slowed down
  const press = () => {
    stop();
    const n = STEPS[mode].length;
    if (reduce) { setAt(n - 1); return; }
    let k = 1;
    setAt(k);
    const next = () => {
      k++;
      if (k >= n) return;
      setAt(k);
      timer.current = window.setTimeout(next, GAP);
    };
    timer.current = window.setTimeout(next, GAP);
  };
  const pick = (m: Mode) => {
    stop();
    setMode(m);
    setAt(reduce ? STEPS[m].length - 1 : 0);
  };

  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["[data-head]", GAP * 5 + 2600],
    ["수정 뒤 코드", 1300],
    ["[data-head]", GAP + 2800],
    ["수정 전 코드", 1100],
  ], { first: 1200 });

  const cur = steps[at];
  const says = (w: Who) => {
    for (let j = at; j >= 0; j--) { const t = steps[j].says?.[w]; if (t) return t; }
    return "";
  };
  const marks = (w: Who) => steps.slice(1, at + 1).flatMap((x, j) => (x.who === w ? [j + 1] : []));

  return (
    <div className={s.card} ref={root} data-stage="">
      <div className={s.head}>
        <div className={s.title}>
          <b>isPageSelected 를 쓰는 차례</b>
          <code><Held show={SUB[mode]} all={Object.values(SUB)} /></code>
        </div>
        <div className={s.seg} role="group" aria-label="코드">
          <button type="button" aria-pressed={mode === "before"} onClick={() => pick("before")}>수정 전 코드</button>
          <button type="button" aria-pressed={mode === "after"} onClick={() => pick("after")}>수정 뒤 코드</button>
        </div>
      </div>

      <div className={s.board} key={mode}>
        <div className={s.screen}>
          {cur.render && <i key={at} className={s.flash} aria-hidden="true" />}
          <div className={s.top}>
            <p className={s.lab}><span>화면</span><span>마지막 렌더링이 그린 것</span></p>
            <div className={s.acts}>
              {["수강권 부여", "수강권 연장/차감", "푸시 알림 보내기"].map((t, i) => (
                <span key={t} className={s.act} data-on={cur.on || undefined} data-main={i === 2 || undefined}>{t}</span>
              ))}
            </div>
          </div>
          <div className={s.hrow}>
            <span><Check checked={cur.head} onClick={press} /></span>
            <span>이름</span>
            <span>지점</span>
            <span>수강권</span>
            <span className={s.pg}>2페이지</span>
          </div>
        </div>

        <div className={s.writers}>
          <p className={s.lab}><Held show={WRITERS_LAB[mode]} all={Object.values(WRITERS_LAB)} /></p>
          {WRITERS.map((w) => {
            const m = marks(w.who);
            return (
              <div key={w.who} className={s.w} data-now={(at > 0 && cur.who === w.who) || undefined} data-gone={mode === "after" || undefined}>
                <b>
                  <span className={s.marks} aria-label={m.length ? `${m.join(", ")}번째 차례` : undefined}>
                    {[0, 1].map((j) => (m[j] ? <i key={`${j}-${m[j]}`}>{m[j]}</i> : <i key={j} data-off="" aria-hidden="true" />))}
                  </span>
                  {w.name}
                </b>
                <span className={s.say}><Held show={says(w.who)} all={ALL_SAYS} /></span>
                <code className={s.where}>{w.where}</code>
                <code className={s.code}>{w.code.join("\n")}</code>
              </div>
            );
          })}
        </div>

        <div className={s.val}>
          <p className={s.lab}><span>값</span><span>{mode === "before" ? "저장" : "계산"}</span></p>
          <div className={s.big}>
            <span className={s.name}><Held show={NAME[mode]} all={Object.values(NAME)} /></span>
            <b key={`${mode}-${String(cur.value)}`} data-v={String(cur.value)}>{String(cur.value)}</b>
          </div>
          <p className={s.row}>
            <span>{mode === "before" ? "마지막에 쓴 곳" : "쓰는 곳"}</span>
            <b><Held show={mode === "before" ? cur.last : "없음, " + cur.last} all={[...ALL_LAST, ...ALL_LAST.map((x) => "없음, " + x)]} /></b>
          </p>
          <p className={s.row}>
            <span><code>selectedMembers</code></span>
            <b data-bad={cur.picked === 1 || undefined}><Held show={PICKED[cur.picked]} all={PICKED} /></b>
          </p>
          <code className={s.decl}><Held show={DECL[mode]} all={Object.values(DECL)} /></code>
        </div>
      </div>

      <div className={s.track} role="group" aria-label="차례">
        {TRACK.map((t, i) => {
          const gone = i + 1 >= steps.length;
          return (
            <button
              key={i}
              type="button"
              aria-pressed={at === i + 1}
              data-past={(at > i + 1) || undefined}
              disabled={gone}
              onClick={() => { stop(); setAt(i + 1); }}
            >
              <small>{i + 1}</small>
              <span>{gone ? t : steps[i + 1].turn}</span>
            </button>
          );
        })}
      </div>

      <p className={s.note} aria-live="polite"><Held show={cur.note} all={ALL_NOTES} /></p>
    </div>
  );
}
