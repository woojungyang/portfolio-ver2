// Cover pictures for the case pages. Each one is the case's own moment, drawn in code and looping slowly:
// the link preview that was empty, the import that spread, the half pixel, the stuck counter, the misspelt
// path, the table that left the phone, the string '100' that sorted before '20'. Reduced motion shows the final frame.
import { useEffect, useState } from "react";
import k from "./covers.module.css";

function useTick(ms: number, steps: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setI(steps - 1);
      return;
    }
    const t = setInterval(() => setI((x) => (x + 1) % steps), ms);
    return () => clearInterval(t);
  }, [ms, steps]);
  return i;
}

/* clinic: a messenger link preview, empty (client-rendered) → filled (server metadata) */
function Clinic() {
  const on = useTick(2600, 2) === 1;
  return (
    <div className={k.chat} data-on={on || undefined}>
      <div className={k.msg}>여기 성장클리닉 괜찮대요</div>
      <div className={k.card}>
        <div className={k.cardImg}><span>1200 × 630</span></div>
        <b>{on ? "성장클리닉 | 우리 아이 키 성장 상담" : "‎"}</b>
        <p>{on ? "성장 검사부터 상담까지, 성장 단계에 맞춘 진료" : "‎"}</p>
        <small>{on ? "og:title, og:description, og:image" : "<title></title>, 미리보기 없음"}</small>
      </div>
    </div>
  );
}

/* together: change one field in member.ts, and the Problems panel fills with files that have nothing to do with members */
const PROBLEMS: [string, string][] = [
  ["memberPass.ts", "회원권이니까… 그럴 수 있죠"],
  ["memberReservation.ts", "예약도 회원이 하니까, 네"],
  ["programSchedule.ts", "수업 일정이 왜요?"],
  ["reservationHistory.ts", "이력은 또 왜요?"],
  ["trainer.ts", "강사는 회원이 아닌데요"],
  ["pass.ts", "…"],
  ["program.ts", "저 그냥 퇴근해도 될까요"],
];
function Together() {
  const step = useTick(650, PROBLEMS.length + 5);
  const typed = step >= 1;
  const shown = Math.max(0, Math.min(PROBLEMS.length, step - 1));
  const fixed = step >= PROBLEMS.length + 3;
  return (
    <div className={k.ide} data-fixed={fixed || undefined}>
      <div className={k.ideTab}><i />member.ts</div>
      <pre className={k.ideCode}>
        <span>export const franchiseSummarySchema = z.object({"{"}</span>
        <span>  id: z.number(),</span>
        <span data-edit={typed || undefined}>  name: z.string(),{typed && <b>  region: z.string(), </b>}</span>
        <span>{"});"}</span>
      </pre>
      <div className={k.ideProb}>
        <p>
          문제 <b>{fixed ? 0 : shown}</b>
          {/* the three lines share one cell, so the cover (and the page under it) keeps its height when a shorter line shows */}
          <em style={{ display: "grid", flex: 1, minWidth: 0 }}>
            {["회원 파일에 있던 지점 요약, 필드 하나만 추가해 볼게요", "필드 하나 추가했을 뿐인데", "지점 요약을 지점 파일로 옮긴 뒤, 같은 수정에 빨간 줄 0"].map((m, i) => {
              const on = i === (fixed ? 2 : typed ? 1 : 0);
              return <span key={m} aria-hidden={!on || undefined} style={{ gridArea: "1 / 1", visibility: on ? undefined : "hidden" }}>{m}</span>;
            })}
          </em>
        </p>
        <ul>
          {PROBLEMS.map(([f, c], i) => (
            <li key={f} data-on={(!fixed && i < shown) || undefined}>
              <span>{f}</span>
              <small>{c}</small>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* onemove: the same 0.5px line at 1× and under a loupe, where it is one whole device pixel */
function Onemove() {
  const z = useTick(2400, 2) === 1;
  return (
    <div className={k.hair} data-z={z || undefined}>
      <div className={k.hairLine} />
      <div className={k.loupe}>
        <div className={k.pixels}>
          {Array.from({ length: 48 }).map((_, i) => (
            <i key={i} data-on={(i >= 24 && i < 32) || undefined} />
          ))}
        </div>
      </div>
      <p className={k.hairCap}>border-b-[0.5px] → 계산값 <b>1px</b>, 기기 픽셀 비율 1</p>
    </div>
  );
}

/* eventplus: the sidebar keeps its number after the PATCH */
function EventPlus() {
  const step = useTick(1500, 4);
  return (
    <div className={k.side}>
      {[["구체화 진행", 2, 1], ["입찰 진행", 4, 5]].map(([n, a, b]) => (
        <div key={n as string}>
          <span>{n}</span>
          <b data-stale={step >= 2 || undefined}>{a}</b>
          <em data-on={step >= 2 || undefined}>서버 {step >= 2 ? b : a}</em>
        </div>
      ))}
      <p>
        {step === 0 && "PATCH /admin/events/12 …"}
        {step === 1 && "refetch() → 상세 key 만 다시 요청"}
        {step >= 2 && "사이드바 key 는 stale, 다시 가져올 계기 없음"}
      </p>
    </div>
  );
}

/* sasurea: the same route in four repositories; one of them lost a letter */
function Sasurea() {
  const i = useTick(1400, 4);
  const repos = ["mentee", "mentor", "enterprise", "super"];
  return (
    <div className={k.paths}>
      {repos.map((r, j) => (
        <div key={r} data-on={i === j || undefined}>
          <span>sasurea{r[0].toUpperCase() + r.slice(1)}</span>
          <code>
            /dashboard/{r === "mentor" ? <>mento<mark>‸</mark>ingmanagement</> : r === "super" ? "mentoringmanagement" : "mentoringmanagement"}
          </code>
        </div>
      ))}
    </div>
  );
}

/* fitdoc: a resized editor table leaves the phone, then the editor-only style pulls it back */
function FitDoc() {
  const fixed = useTick(2400, 2) === 1;
  return (
    <div className={k.phone}>
      <div className={k.screen} data-fixed={fixed || undefined}>
        <i className={k.island} />
        <b>주간 운동 처방</b>
        <p>이번 주는 <mark>하체 가동성</mark>을 먼저 회복합니다.</p>
        <div className={k.table}>
          {["운동 · 세트 · 횟수 · 메모", "힙 브릿지 · 3 · 15 · 허리 고정", "스쿼트 · 3 · 12 · 무릎 정렬"].map((r) => <span key={r}>{r}</span>)}
        </div>
        <small>{fixed ? "table .ck-table-resized { max-width: 100% }" : "style=\"width:520px\""}</small>
      </div>
    </div>
  );
}

/* biza: the withdraw check compared two strings. '1' comes before '2', so 100 passed a balance of 20 */
function Biza() {
  const step = useTick(1500, 3);
  const lit = (v: string) => <>{v[0]}<mark data-on={step >= 1 || undefined}>{v[1]}</mark>{v.slice(2)}</>;
  return (
    <div className={k.num}>
      <p>보낼 수량</p>
      <b>{lit("'100'")}</b>
      <p>잔액</p>
      <b>{lit("'20.0000'")}</b>
      <div className={k.numRow} data-on={step >= 1 || undefined}>
        <span>amount &gt; balance</span>
        <strong>false</strong>
      </div>
      <div className={k.numRow} data-on={step >= 2 || undefined}>
        <span>new Decimal(amount).comparedTo(balance) &gt; 0</span>
        <strong>true</strong>
      </div>
    </div>
  );
}

/* wooteek: a product shelf being dragged; before the fix the drag ends on a product page */
function Wooteek() {
  const step = useTick(1100, 4);
  const shift = [0, -60, -120, -120][step];
  return (
    <div className={k.shelf}>
      <div className={k.shelfRow} style={{ transform: `translateX(${shift}px)` }}>
        {["린넨 셔츠", "와이드 데님", "니트 베스트", "캔버스 토트", "레더 로퍼"].map((n, i) => (
          <div key={n} className={k.shelfCard} data-hit={(step === 2 && i === 2) || undefined}>
            <i style={{ background: `hsl(${(i * 47) % 360} 30% 82%)` }} />
            <b>{n}</b>
          </div>
        ))}
      </div>
      <span className={k.cursor} data-down={(step === 1 || step === 2) || undefined} />
      <p className={k.shelfCap} data-bad={step === 2 || undefined}>
        {step === 0 && "끌어서 넘기는 중…"}
        {step === 1 && "mousedown → mousemove 120px"}
        {step === 2 && "mouseup → click → /items/3 로 이동"}
        {step === 3 && "10px 넘게 움직였으면 클릭 무시"}
      </p>
    </div>
  );
}

/* refclone: five candidates on a board; the agent keeps landing on the same one, then a person picks */
function RefClone() {
  const step = useTick(900, 7);
  const on = step < 4 ? (step % 2 === 0 ? 0 : 1) : 2;
  return (
    <div className={k.board}>
      <div className={k.boardRow}>
        {["A", "B", "C", "D", "E"].map((n, i) => (
          <div key={n} className={k.boardKit} data-on={on === i || undefined} data-me={step >= 4 && on === i ? "" : undefined}>
            <i /><i /><b>{n}</b>
          </div>
        ))}
      </div>
      <p className={k.boardCap}>{step < 4 ? "에이전트: " + ["A", "B", "A", "B"][step] + ", 또 같은 후보" : "사람: C 로 정했어요 → 그대로 따라 만들기"}</p>
    </div>
  );
}

/* waiting: a queue ticket whose number and notice disagree, then get fixed */
function Waiting() {
  const step = useTick(1200, 4);
  const fixed = step >= 2;
  return (
    <div className={k.tix}>
      <p className={k.tixHead}>온라인 줄서기 · 내 순서</p>
      <p className={k.tixNum}>
        <b key={fixed ? "a" : "b"}>{fixed ? 1 : 2}</b>번
      </p>
      <p className={k.tixMsg} data-bad={!fixed || undefined}>
        {fixed ? "현재는 온라인 대기를 운영하지 않습니다" : "온라인 줄서기가 가능합니다\""}
      </p>
      <span className={k.tixTag}>{fixed ? "수정 후" : "수정 전"}</span>
    </div>
  );
}

/* admin: the work queue showed the same 39 contracts three times under different names; it folds into one 4-stage bar
   (real counts from commit 4170f679fa: 15 / 1 / 5 / 18, the 5 were hidden inside "nothing pending") */
const QUEUE: [string, number, boolean?][] = [["납부 확인", 15], ["이용 준비", 1], ["권리 부여", 5, true], ["처리 완료", 18]];
function Admin() {
  const step = useTick(1500, 4);
  const after = step >= 2;
  return (
    <div className={k.q} data-after={after || undefined}>
      <p className={k.qHead}><span>처리 현황</span><b>{after ? "4단계, 39건" : "통계 3줄, 탭 1개"}</b></p>
      <div className={k.qBody}>
        <ul className={k.qBefore} aria-hidden={after || undefined}>
          <li><span>계약 상태</span><i>등록 16 · 활성 23</i></li>
          <li><span>대기 단계</span><i>납부 15 · 준비 1 · 대기 없음 23</i></li>
          <li><span>상태 롤업</span><i>7행</i></li>
          <li className={k.qChip} data-on={step === 1 || undefined}>같은 39건, 세 번</li>
        </ul>
        <div className={k.qAfter} aria-hidden={!after || undefined}>
          <div className={k.qBar}>
            {QUEUE.map(([n, v, hot], i) => (
              <i key={n} style={{ flexGrow: v, transitionDelay: `${after ? i * 60 : 0}ms` }} data-hot={hot || undefined} />
            ))}
          </div>
          <ul className={k.qLegend}>
            {QUEUE.map(([n, v, hot]) => (
              <li key={n} data-hot={hot || undefined}><span>{n}</span><b>{v}</b></li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export const COVERS: Record<string, () => JSX.Element> = {
  admin: Admin,
  waiting: Waiting,
  refclone: RefClone,
  clinic: Clinic,
  together: Together,
  onemove: Onemove,
  eventplus: EventPlus,
  sasurea: Sasurea,
  fitdoc: FitDoc,
  biza: Biza,
  wooteek: Wooteek,
};
