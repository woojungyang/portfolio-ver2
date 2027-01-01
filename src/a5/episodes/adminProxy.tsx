// The proxy-booking drawer ("예약 등록") of the subdivided-sales admin at four of the user's own commits, rebuilt
// from the commit export (2026-12-25): a64ff3c1b0 and 5818266e27 (2026-11-20), 00e339effd (11-21), be08388469 (12-09).
// Section titles, field labels, placeholders and messages are the shipped ko strings at each commit; the layout
// follows the drawer config (기본 정보 → 객실·일정 → 인원 → 예약 요약) and the docked guide bar component.
// Names, room numbers, dates, counts and the list rows behind the drawer are illustrative.
// Step 3 (12-09) carries what changed on the way: the account wording 「계정 발급」 (16875a787b, 11-25), the reason
// written as one string with brackets (daba6a6abf, 11-30; the bar cuts title from text only at " · ", so it shows whole),
// and the move button kept next to refresh after the first trip (85d2850a78, 12-04).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { tap, useAutoplay } from "../case/motion";
import d from "./demos.module.css";
import p from "./adminProxy.module.css";

type Phase = "go" | "refresh" | "checking" | "notYet" | "done";

const STEPS = [
  { sha: "a64ff3c1b0", date: "11월 20일", name: "빈 칸", add: "예약 계정 칸이 꺼지고 ‘연결된 회원 없음’만 보여요. 왜 없는지, 어디서 연결하는지는 화면에 없어요." },
  { sha: "5818266e27", date: "11월 20일", name: "사유와 이동 단추", add: "칸 아래에 사유 한 줄, 칸 옆에 그 수분양자의 회원 연결 화면을 여는 단추, 같은 내용의 토스트를 붙였어요." },
  { sha: "00e339effd", date: "11월 21일", name: "안내 바 하나로", add: "같은 말이 세 군데에 나와서, 토스트와 칸 옆 단추와 빨간 줄을 지우고 등록 단추 위의 안내 바 하나로 모았어요. 이동, 새로고침, 반영 확인을 이 바에서 해요." },
  { sha: "be08388469", date: "12월 9일", name: "객실 칸의 이유", add: "페르소나 리뷰 뒤, 꺼진 객실 칸 아래에 무엇을 먼저 해야 열리는지 한 줄을 적었어요. 그사이 ‘회원 연결’은 ‘계정 발급’이라는 말로 바뀌었고, 다녀온 뒤에도 이동 단추가 남아요." },
] as const;

/* shipped strings per commit */
const TXT = [
  { title: "", desc: "", go: "", notYet: "", link: "", linked: "" },
  { title: "회원 미연결", desc: "수분양자 상세에서 회원 연결 필요", go: "수분양자 회원 연결 열기", notYet: "", link: "", linked: "" },
  { title: "회원 미연결", desc: "수분양자 상세에서 회원 연결 필요", go: "수분양자 회원 연결 열기", notYet: "아직 미반영 · 처리 내역 다시 확인 필요", link: "회원 연결", linked: "" },
  { title: "계정 미발급 (수분양자 상세에서 계정 발급 필요)", desc: "", go: "수분양자 상세 열기", notYet: "아직 반영되지 않음. 이동한 화면에서 처리를 완료한 뒤 다시 새로고침 필요", link: "계정 발급", linked: "계정 발급·회원 연결 완료" },
];
const DONE = "이어서 입력 가능";
const AUTO_MS = 2600;
const MEMBER = "수분양자 A (본인) / 회원 A (010-****-1234)";
const ROWS: [string, string, string, string][] = [
  ["R-2612-0418", "수분양자 C", "12.24 – 12.26 (2박)", "예약 확정"],
  ["R-2612-0417", "수분양자 A", "12.20 – 12.21 (1박)", "투숙 완료"],
  ["R-2612-0409", "수분양자 F", "12.31 – 01.02 (2박)", "예약 확정"],
  ["R-2612-0398", "수분양자 B", "12.13 – 12.14 (1박)", "취소"],
  ["R-2612-0391", "수분양자 D", "12.06 – 12.08 (2박)", "투숙 완료"],
  ["R-2611-0377", "수분양자 A", "11.29 – 11.30 (1박)", "투숙 완료"],
  ["R-2611-0370", "수분양자 E", "11.27 – 11.29 (2박)", "투숙 완료"],
  ["R-2611-0362", "수분양자 C", "11.22 – 11.23 (1박)", "투숙 완료"],
  ["R-2611-0355", "수분양자 G", "11.20 – 11.22 (2박)", "취소"],
  ["R-2611-0341", "수분양자 B", "11.15 – 11.16 (1박)", "투숙 완료"],
  ["R-2611-0338", "수분양자 H", "11.14 – 11.16 (2박)", "투숙 완료"],
  ["R-2611-0329", "수분양자 D", "11.08 – 11.09 (1박)", "투숙 완료"],
  ["R-2611-0317", "수분양자 F", "11.06 – 11.08 (2박)", "취소"],
  ["R-2611-0304", "수분양자 A", "11.01 – 11.02 (1박)", "투숙 완료"],
  ["R-2610-0296", "수분양자 E", "10.30 – 11.01 (2박)", "투숙 완료"],
  ["R-2610-0288", "수분양자 C", "10.25 – 10.26 (1박)", "투숙 완료"],
  ["R-2610-0271", "수분양자 G", "10.23 – 10.25 (2박)", "투숙 완료"],
  ["R-2610-0265", "수분양자 B", "10.18 – 10.19 (1박)", "투숙 완료"],
];

function Lab({ children, req }: { children: string; req?: boolean }) {
  return <span className={p.lab}>{children}{req && <i aria-hidden="true">*</i>}</span>;
}

export function ProxyBookingDemo() {
  // starts on the first commit when it will autoplay; otherwise on the last, interactive one
  const [step, setStep] = useState(() => (typeof IntersectionObserver !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3));
  const [tab, setTab] = useState<"list" | "owner">("list");
  const [linked, setLinked] = useState(false);
  const [phase, setPhase] = useState<Phase>("go");
  const [stay, setStay] = useState(false);
  const [room, setRoom] = useState(false);
  const [sent, setSent] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // plays by itself while on screen: the four commits in order, then the last one is worked through to the end
  // (open the owner, issue the account, come back, refresh, pick the stay and the room, register)
  const [auto, setAuto] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const stopAuto = () => setAuto(-1);
  // a commit is pressed like any other control, and its time bar starts with the press
  const commit = (i: number) => () => { tap(root.current?.querySelector(`[data-c="${i}"]`), () => { reset(i); setAuto(i < 3 ? i : -1); }); };
  useAutoplay(root, [
    [commit(0), AUTO_MS],
    [commit(1), AUTO_MS],
    [commit(2), AUTO_MS],
    [commit(3), 2400],
    [TXT[3].go, 1900],
    [TXT[3].link, 1800],
    ["예약 목록", 1300],
    ["새로고침", 2300],
    ['[data-f="stay"]', 1600],
    ['[data-f="room"]', 1500],
    ["등록", 3400],
  ], { first: 600 });
  const reset = (s: number) => {
    window.clearTimeout(timer.current);
    setStep(s); setTab("list"); setLinked(false); setPhase("go"); setStay(false); setRoom(false); setSent(false);
  };
  const t = TXT[step];
  const live = step >= 2;
  const memberOk = live && phase === "done";
  // the owner page takes the height the booking screen had, so the page under the demo does not move on the way there and back
  const stageEl = useRef<HTMLDivElement>(null);
  const [hold, setHold] = useState(0);
  const toOwner = () => { setHold((h) => stageEl.current?.offsetHeight ?? h); setTab("owner"); };
  // the booking screen never gets shorter than it has been (a commit with a shorter form would pull up everything under the demo);
  // a new width starts over
  const [floor, setFloor] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- measures after every render; the guard stops the loop
  useLayoutEffect(() => { const h = Math.ceil(stageEl.current?.getBoundingClientRect().height ?? 0); if (h > floor) setFloor(h); });
  useEffect(() => {
    let w = window.innerWidth;
    const on = () => { if (window.innerWidth !== w) { w = window.innerWidth; setFloor(0); } };
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const go = () => { toOwner(); setPhase("refresh"); };
  const refresh = () => {
    setPhase("checking");
    timer.current = window.setTimeout(() => setPhase(linked ? "done" : "notYet"), 700);
  };
  const roomOpen = memberOk && stay;
  const roomHint = step === 3 ? (!memberOk ? "예약 계정 확인 후 객실 선택 가능" : !stay ? "투숙 기간을 선택해야 객실 선택 가능" : null) : null;
  const canSubmit = roomOpen && room && !sent;
  const barText = phase === "done" ? DONE : phase === "notYet" ? t.notYet : t.desc;

  const say = !live
    ? step === 0
      ? "이 시점의 화면이에요. 투숙 기간을 골라도 객실 칸은 열리지 않고, 이유는 화면 어디에도 없어요."
      : "사유와 갈 곳이 생겼어요. 다만 같은 말이 토스트, 칸 아래, 단추 세 군데에 나와요."
    : sent
      ? "등록까지 끝났어요. 위에서 앞의 커밋을 눌러 같은 막힘이 어떻게 보였는지 비교해 보세요."
      : tab === "owner"
        ? linked
          ? "처리했어요. 위의 ‘예약 목록’ 탭으로 돌아가 새로고침을 누르세요."
          : `여기서 ‘${t.link}’을 누른 뒤 ‘예약 목록’ 탭으로 돌아가세요. 누르지 않고 돌아가 새로고침을 눌러 봐도 돼요.`
        : phase === "go"
          ? "안내 바의 단추를 눌러 보세요. 그 수분양자의 화면이 새 탭으로 열려요."
          : phase === "refresh"
            ? step === 3
              ? "예약 등록 창은 입력한 그대로예요. 이동 단추 옆에 새로고침이 생겼어요."
              : "예약 등록 창은 입력한 그대로예요. 같은 단추가 새로고침으로 바뀌었어요."
            : phase === "checking"
              ? "다시 조회하는 중이에요."
              : phase === "notYet"
                ? "처리하지 않고 돌아오면 이렇게 알려 줘요. ‘수분양자 목록’ 탭에서 처리하고 다시 눌러 보세요."
                : !stay
                  ? step === 3
                    ? "예약 계정이 채워졌고, 객실 칸 아래 문장이 다음 할 일로 바뀌었어요. 투숙 기간을 골라 보세요."
                    : "예약 계정이 채워졌어요. 이 시점의 객실 칸은 아직 이유를 말하지 않아요. 투숙 기간을 골라 보세요."
                  : !room
                    ? "객실 칸이 열렸어요. 객실을 고르세요."
                    : "등록 단추가 켜졌어요.";

  return (
    <div className={d.fs} ref={root} data-stage="" onPointerDownCapture={stopAuto} onKeyDownCapture={stopAuto}>
      <p className={d.pbHint}>
        같은 상황이에요. 회원이 연결되지 않은 수분양자의 계약으로 대리예약을 잡으려는 직원의 화면을 커밋 순서대로 놓았어요. <b>뒤의 두 단계는 직접 풀어 볼 수 있어요.</b>
      </p>
      <div className={p.head}>
      <ol className={p.steps}>
        {STEPS.map((s, i) => (
          <li key={s.sha}>
            <button type="button" data-c={i} aria-pressed={step === i} data-auto={auto === i || undefined} style={{ ["--ms" as string]: `${AUTO_MS}ms` }} onClick={() => reset(i)}>
              <small>{s.date}</small>
              <b>{s.name}</b>
            </button>
          </li>
        ))}
      </ol>
      <p className={p.what} key={step}>
        {STEPS[step].add}
      </p>
      </div>

      <div className={p.app} data-ui="" data-stage="">
        <div className={p.tabs} role="tablist" aria-label="열린 화면">
          <button type="button" role="tab" aria-selected={tab === "list"} onClick={() => setTab("list")}>예약 목록</button>
          {live && phase !== "go" && (
            <button type="button" role="tab" aria-selected={tab === "owner"} onClick={toOwner}>수분양자 목록</button>
          )}
        </div>

        {tab === "owner" ? (
          <div className={p.owner} style={{ minHeight: Math.max(hold, floor) || undefined }}>
            <div className={p.ownerIn}>
            <p className={p.crumb}>수분양 관리 › 수분양자 목록 › 수분양자 상세</p>
            <h4>수분양자 A</h4>
            <dl className={p.info}>
              <div><dt>계약</dt><dd>별장형 · 1203호</dd></div>
              <div><dt>계약 기간</dt><dd>2026.01.01 – 2026.12.31</dd></div>
              <div><dt>상태</dt><dd>활성</dd></div>
              <div><dt>잔여</dt><dd>숙박권 12장</dd></div>
            </dl>
            <div className={p.card}>
              <b>연결된 회원</b>
              {linked ? (
                <div className={p.linkRow}>{MEMBER}{t.linked && <em>{t.linked}</em>}</div>
              ) : (
                <p>연결된 회원 없음</p>
              )}
              <button type="button" className={p.primary} disabled={linked} onClick={() => setLinked(true)}>
                {linked ? "처리 완료" : t.link}
              </button>
            </div>
            </div>
          </div>
        ) : (
          <div className={p.stage} ref={stageEl} data-stage="" style={{ minHeight: floor || undefined }}>
            <div className={p.page} aria-hidden="true">
              <div className={p.pageHead}><b>예약 목록</b><span>예약 등록</span></div>
              <div className={p.table}>
                <div><span>예약번호</span><span>수분양자</span><span>투숙 기간</span><span>상태</span></div>
                {ROWS.map((r) => (
                  <div key={r[0]}><span>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span><span><em>{r[3]}</em></span></div>
                ))}
              </div>
              <div className={p.pageFoot}><span>총 128건</span><span>1 / 7</span></div>
            </div>
            {step === 1 && (
              <div className={p.toast} data-new="" role="status">
                <i aria-hidden="true">!</i>
                <span><b>{t.title}</b><small>{t.desc}</small></span>
                <em>열기</em>
              </div>
            )}
            <div className={p.drawer} role="group" aria-label="예약 등록" data-stage="">
              <header><b>예약 등록</b><span aria-hidden="true">✕</span></header>
              <div className={p.body} data-stage="">
                <h5>기본 정보</h5>
                <div className={p.row2}>
                  <div className={p.f}>
                    <Lab req>수분양자</Lab>
                    <div className={p.ctl}><span>수분양자 A</span><i aria-hidden="true">▾</i></div>
                  </div>
                  <div className={p.f}>
                    <Lab req>계약</Lab>
                    <div className={p.ctl}><span>별장형 · 1203호</span><i aria-hidden="true">▾</i></div>
                  </div>
                </div>
                {step === 3 && <p className={p.hint}>예약 가능한 계약만 선택 가능 (회원 미연결 계약은 선택 후 예약 계정 항목에 안내)</p>}
                <dl className={p.info}>
                  <div><dt>계약 기간</dt><dd>2026.01.01 – 2026.12.31</dd></div>
                  <div><dt>호실</dt><dd>1203호</dd></div>
                  <div><dt>계약 상품</dt><dd>별장형</dd></div>
                  <div><dt>잔여</dt><dd>숙박권 12장</dd></div>
                </dl>

                <div className={p.f}>
                  <Lab req>예약 계정</Lab>
                  {memberOk ? (
                    <div className={p.ctl}><span data-v="">{MEMBER}</span><i aria-hidden="true">▾</i></div>
                  ) : step === 1 ? (
                    <div className={p.withBtn}>
                      <div className={p.ctl} data-off=""><span>연결된 회원 없음</span><i aria-hidden="true">▾</i></div>
                      <span className={p.solid} data-new="">{t.go}</span>
                    </div>
                  ) : (
                    <div className={p.ctl} data-off="" data-bad={live ? "" : undefined} data-new={step === 0 ? "" : undefined}>
                      <span>연결된 회원 없음</span><i aria-hidden="true">▾</i>
                    </div>
                  )}
                  {step === 1 && <p className={p.err} data-new="">{t.title} · {t.desc}</p>}
                </div>
                <div className={p.f}>
                  <Lab req>투숙객</Lab>
                  <div className={p.chips}><span data-on="">수분양자 본인</span><span>다른 사람</span></div>
                </div>

                <h5>객실·일정</h5>
                <div className={p.f}>
                  <Lab req>투숙 기간</Lab>
                  <button type="button" className={p.ctl} data-f="stay" data-ph={stay ? undefined : ""} aria-pressed={stay} onClick={() => { setStay(!stay); setRoom(false); setSent(false); }}>
                    <span key={String(stay)} data-v="">{stay ? "2027.01.12 – 2027.01.14 (2박)" : "시작일 – 종료일"}</span><i aria-hidden="true">▦</i>
                  </button>
                </div>
                <div className={p.f}>
                  <Lab req>객실</Lab>
                  {roomOpen ? (
                    <button type="button" className={p.ctl} data-f="room" data-ph={room ? undefined : ""} aria-pressed={room} onClick={() => { setRoom(!room); setSent(false); }}>
                      <span key={String(room)} data-v="">{room ? "1203호 · 별장형 (계약 호실)" : "객실 선택"}</span><i aria-hidden="true">▾</i>
                    </button>
                  ) : (
                    <div className={p.ctl} data-off=""><span>객실 선택</span><i aria-hidden="true">▾</i></div>
                  )}
                  {roomHint && <p className={p.hint} data-new="" key={roomHint}>{roomHint}</p>}
                </div>

                <h5>인원</h5>
                <div className={p.counts}>
                  {([["성인", 2, "명"], ["어린이", 0, "명"], ["유아", 0, "명"], ["반려동물", 0, "마리"]] as const).map(([k, n, u]) => (
                    <div className={p.f} key={k}>
                      <Lab>{k}</Lab>
                      <div className={p.stepper}><i aria-hidden="true">−</i><span>{n}{u}</span><i aria-hidden="true">+</i></div>
                    </div>
                  ))}
                </div>

                {roomOpen && room && (
                  <>
                    <h5>예약 요약</h5>
                    <dl className={p.sum}>
                      <div><dt>숙박권 적용</dt><dd>숙박권 2장 사용</dd></div>
                      <div><dt>현장 결제 금액</dt><dd>0원</dd></div>
                    </dl>
                  </>
                )}
              </div>

              {live && !sent && !(phase === "done" && stay) && (
                <div className={p.bar} data-done={phase === "done" ? "" : undefined} data-shake={phase === "notYet" ? "" : undefined} data-new={step === 2 && phase === "go" ? "" : undefined} role="status">
                  <i aria-hidden="true">{phase === "done" ? "✓" : "!"}</i>
                  <span key={phase === "checking" ? "refresh" : phase} data-v="">
                    <b>{phase === "done" ? "반영 완료" : t.title}</b>
                    {barText && <small>{barText}</small>}
                  </span>
                  {phase !== "done" && (
                    <span className={p.barBtns}>
                      {(phase === "go" || step === 3) && <button type="button" onClick={go}>{t.go}</button>}
                      {phase !== "go" && (
                        <button type="button" onClick={refresh} disabled={phase === "checking"}>{phase === "checking" ? "확인 중" : "새로고침"}</button>
                      )}
                    </span>
                  )}
                </div>
              )}
              <footer>
                <span className={p.ghost}>취소</span>
                <button type="button" className={p.primary} disabled={!canSubmit} onClick={() => setSent(true)}><span key={String(sent)} data-v="">{sent ? "등록 완료" : "등록"}</span></button>
              </footer>
            </div>
          </div>
        )}
      </div>

      <p className={d.pbNote} data-bad={!live ? "" : undefined} aria-live="polite"><span key={say} className={d.tx}>{say}</span></p>
      <dl className={d.mx} data-stage="">
        <div>
          <dt>막힌 이유를 읽을 수 있는 곳</dt>
          <dd data-bad="">0곳</dd><span aria-hidden="true">→</span><dd>2곳</dd>
          <p>안내 바와 객실 칸 아래예요. 중간에 토스트, 칸 아래, 단추 세 군데로 늘었던 것은 하루 만에 안내 바 하나로 줄였어요.</p>
        </div>
        <div>
          <dt>막힘을 풀러 가는 단추</dt>
          <dd data-bad="">없음</dd><span aria-hidden="true">→</span><dd>1개</dd>
          <p>이 화면에서는 풀 수 없는 막힘이라 그 수분양자의 상세를 새 탭으로 열어요. 다녀오면 같은 단추가 새로고침이 돼요.</p>
        </div>
      </dl>
      <p className={d.rbCredit}>칸 이름과 안내 문구는 각 커밋 시점의 실제 문구예요. 이름, 호실, 날짜, 수량과 뒤의 목록은 예시 값이에요.</p>
    </div>
  );
}
