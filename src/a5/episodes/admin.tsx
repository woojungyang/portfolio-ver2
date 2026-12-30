// Dowhat new business, one write-up told through UX/UI. Booking extended a system already in use; subdivided sales
// replaced hand-kept Excel, so migrating and designing its rules took long collaboration, and the first client hotel
// (the new business's first adopter) found the result hard (the user's account).
// the hotel booking engine's admin and the subdivided-sales module,
// built in the same operations admin from 2026.09 to 2026.12. The base system was hard and client hotels' operators
// could not follow the screens, so the same screens were rebuilt several times; reviews were run against operator
// personas: a front-desk staffer and a subdivided-sales officer, since office staff use the admin most (the user's account; commit be08388469 "페르소나 UX 리뷰 FE 개선").
// Source: commits exported from the company machine (2026-12-25), the user's own commits.
// Quoted: 66f0693d14 · d4146bd44a · 9a1b678673 (planning input), 2ff58fe31b → 5f65cbc5a0 → b5b6af639c (rate/inventory
// screen redesigned three times), 4170f679fa (work queue), aad102a26d · 467f886a08 · 48d6f5af2f · 507352fc38 (wizards to
// one sheet), f3c3b3fd35 (detail drawer to one column), 9496a97e3c (operator wording), 77 "관리자 UI 규칙" commits on
// 2026-11-18, ea87414199 (permission buttons), be08388469 (persona review), cf669d931b · bdddb66ba3 (proxy booking),
// ff9f2de4ec … d9a82f7301 + 136523a0c3 (UX review and the partial rollback).
// The product/client name, hotel names, contract and reservation ids, hosts, API codes and people are left out. Demo room numbers are illustrative.
import { useState } from "react";
import type { ReactNode } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

/* Demo 0: the work-queue counters before and after the redesign (real counts from the commit, 39 contracts) */
type Stage = "pay" | "ready" | "grant" | "done";
const STAGE: Record<Stage, { now: string; before: string; count: number }> = {
  pay: { now: "납부 확인", before: "납부 확인 대기", count: 15 },
  ready: { now: "이용 준비", before: "이용 준비 대기", count: 1 },
  grant: { now: "권리 부여", before: "대기 없음", count: 5 },
  done: { now: "처리 완료", before: "대기 없음", count: 18 },
};
const ORDER: Stage[] = ["pay", "ready", "grant", "done"];
/* sample rows (illustrative); the counts above are the real ones from commit 4170f679fa */
const CONTRACTS: [string, string, Stage][] = [
  ["1203호", "별장형", "pay"], ["1207호", "별장형", "grant"], ["1305호", "일반형", "done"], ["1311호", "별장형", "grant"],
  ["1402호", "일반형", "ready"], ["1408호", "별장형", "grant"], ["1502호", "일반형", "pay"], ["1510호", "일반형", "done"],
];
/* Before/after numbers under a demo. Each row: what was measured, before, after, and what the after number means. */
function Metrics({ rows }: { rows: [string, string, string, string][] }) {
  return (
    <dl className={d.mx}>
      {rows.map(([k, a, b, note]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd data-bad="">{a}</dd>
          <span aria-hidden="true">→</span>
          <dd>{b}</dd>
          <p>{note}</p>
        </div>
      ))}
    </dl>
  );
}
function QueueDemo() {
  const [pick, setPick] = useState<Stage>("grant");
  return (
    <div className={d.fs}>
      <p className={d.pbHint}>오른쪽에서 단계를 골라 보세요. 왼쪽 화면에서 같은 계약이 어디에 있었는지 함께 표시돼요.</p>
      <div className={d.pbGrid}>
        <section>
          <p className={d.pbTag}>재설계 전</p>
          <div className={d.pbDrawer} data-ui="">
            <p className={d.pbHead}>처리 현황</p>
            <dl className={d.qStats}>
              <div><dt>계약 상태</dt><dd>등록 <b>16</b></dd><dd>활성 <b>23</b></dd><dd className={d.qSum} data-hit={pick === "done" || undefined}>= 39</dd></div>
              <div><dt>대기 단계</dt><dd>납부 확인 대기 <b>15</b></dd><dd>이용 준비 대기 <b>1</b></dd><dd data-hit={pick === "grant" || pick === "done" || undefined}>대기 없음 <b>23</b></dd><dd className={d.qSum} data-hit={pick === "done" || undefined}>= 39</dd></div>
            </dl>
            <div className={d.qTabs}><span data-on="">계약 목록</span><span data-hit={pick === "done" || undefined}>상태 롤업 <i>7</i></span></div>
            <ul className={d.qList}>
              {CONTRACTS.map(([room, kind, st]) => (
                <li key={room} data-hit={st === pick || undefined}>
                  <span>{room} · {kind}</span><em>{STAGE[st].before}</em>
                </li>
              ))}
            </ul>
          </div>
          <p className={d.pbNote} data-bad="">
            {pick === "grant" ? "숙박권을 아직 못 준 계약이 ‘대기 없음’에 섞여 있었어요. 할 일이 남았는데 끝난 것처럼 보였죠." : pick === "done" ? "같은 39건이 통계 두 줄과 롤업 탭에서 이름만 바꿔 세 번 나와요. 그래서 ‘숫자가 안 맞는다’고 읽혔어요." : "왼쪽에서도 같은 계약은 찾을 수 있어요. 다만 39건을 세는 곳이 세 군데라 어느 숫자를 믿을지 정해야 했어요."}
          </p>
        </section>
        <section>
          <p className={d.pbTag} data-after="">재설계 후 · 4단계</p>
          <div className={d.pbDrawer} data-ui="">
            <p className={d.pbHead}>처리 현황 <small>계약 39건</small></p>
            <div className={d.qSeg} role="group" aria-label="단계">
              {ORDER.map((k) => (
                <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)} style={{ flexGrow: STAGE[k].count + 4 }}>
                  <span>{STAGE[k].now}</span><b>{STAGE[k].count}</b>
                </button>
              ))}
            </div>
            <ul className={d.qList}>
              {CONTRACTS.filter((c) => c[2] === pick).map(([room, kind, st]) => (
                <li key={room} data-hit="">
                  <span>{room} · {kind}</span><em>{STAGE[st].now}</em>
                </li>
              ))}
            </ul>
          </div>
          <p className={d.pbNote}>네 단계에 한 번씩만 세고, 탭은 없앴어요. 단계를 누르면 그 단계의 계약만 보여요. ‘처리 완료’를 누르면 왼쪽에서 39건이 세 번 나오던 곳이 표시돼요.</p>
        </section>
      </div>
      <Metrics
        rows={[
          ["같은 39건을 세는 곳", "3곳", "1곳", "통계 두 줄과 상태 롤업 탭을 네 단계 한 줄로. 15 + 1 + 5 + 18 = 39"],
          ["숙박권을 못 받았는데 ‘대기 없음’에 든 계약", "5건", "0건", "새로 세운 ‘권리 부여’ 단계로 옮겨, 오늘 할 일로 보여요."],
        ]}
      />
    </div>
  );
}


/* Demo 2: the room picker in proxy booking, before and after side by side. Before, it was just locked; after, it says what to do first.
   The messages are the shipped Korean strings from be08388469. */
const LOCK = (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);
type Member = "none" | "linked" | "loading" | "ready" | "picked";
/* real strings: be08388469 (room lock reasons), reservation-list create (no member link) */
const WHY = {
  contract: "계약을 고르고 확인한 뒤 객실 선택 가능",
  member: "예약 계정 확인 후 객실 선택 가능",
  stay: "투숙 기간을 선택해야 객실 선택 가능",
};
function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className={d.pbRow}>
      <span className={d.pbLabel}>{label}</span>
      {children}
      {hint && <p className={d.pbHelp}>{hint}</p>}
    </div>
  );
}
function BeforeDrawer() {
  const [contract, setContract] = useState(false);
  const [peek, setPeek] = useState(false);
  return (
    <div className={d.pbDrawer} data-ui="">
      <p className={d.pbHead}>대리예약 등록</p>
      <Field label="수분양자"><div className={d.pbField} data-filled="">수분양자 A · 1203호</div></Field>
      <Field label="계약">
        <button type="button" className={d.pbField} data-filled={contract || undefined} onClick={() => setContract(!contract)}>
          <span>{contract ? "별장형 · 2026 계약" : "계약 선택"}</span>
        </button>
      </Field>
      <Field label="예약 계정">
        <button type="button" className={d.pbField} onClick={() => setPeek(!peek)}><span>계정 선택</span><i aria-hidden="true">▾</i></button>
        {peek && <div className={d.pbMenu}>선택할 수 있는 계정이 없습니다</div>}
      </Field>
      <Field label="투숙 기간"><div className={d.pbField}><span>날짜 선택</span></div></Field>
      <Field label="객실"><div className={d.pbField} data-locked=""><span className={d.pbMute}>객실 선택</span></div></Field>
      <button type="button" className={d.pbSubmit} disabled>등록</button>
    </div>
  );
}
function AfterDrawer({ onAway }: { onAway: (v: boolean) => void }) {
  const [contract, setContract] = useState(false);
  const [member, setMember] = useState<Member>("none");
  const [away, setAway] = useState(false);
  const [stay, setStay] = useState(false);
  const [room, setRoom] = useState(false);
  const [done, setDone] = useState(false);
  const memberOk = member === "picked";
  const next = !contract ? "contract" : !memberOk ? "member" : !stay ? "stay" : !room ? "room" : "";
  const go = (v: boolean) => { setAway(v); onAway(v); };
  const refresh = () => { setMember("loading"); setTimeout(() => setMember("ready"), 600); };
  const reset = () => { setContract(false); setMember("none"); setStay(false); setRoom(false); setDone(false); go(false); };
  return (
    <div className={d.pbStage}>
      <div className={d.pbDrawer} data-ui="" aria-hidden={away || undefined}>
        <p className={d.pbHead}>대리예약 등록 <button type="button" className={d.pbReset} onClick={reset}>처음부터</button></p>
        <Field label="수분양자"><div className={d.pbField} data-filled="">수분양자 A · 1203호</div></Field>
        <Field label="계약" hint="회원이 연결된 수분양자의 계약만 표시 · 잔여 숙박권이 없는 계약은 선택 불가(숙박권 관리에서 지급) · 회원 미연결 계약은 수분양자 상세에서 회원 연결 후 표시">
          <button type="button" className={d.pbField} data-filled={contract || undefined} data-next={next === "contract" || undefined} onClick={() => setContract(!contract)}>
            <span>{contract ? "별장형 · 2026 계약" : "계약 선택"}</span>{next === "contract" && <b>다음</b>}
          </button>
        </Field>
        <Field label="예약 계정" hint={member === "picked" ? undefined : "예약 계정은 수분양자 상세의 ‘회원 연결’에서 이어 둔 부킹 회원이에요. 회원 연결과 완납 확인이 끝나야 예약 자격이 생겨요."}>
          {member === "picked" ? (
            <button type="button" className={d.pbField} data-filled="" onClick={() => setMember("ready")}><span>회원 A · 수분양자 A 본인</span><i aria-hidden="true">×</i></button>
          ) : member === "ready" ? (
            <button type="button" className={d.pbField} data-next={next === "member" || undefined} onClick={() => setMember("picked")}><span>회원 A · 수분양자 A 본인 (선택)</span>{next === "member" && <b>다음</b>}</button>
          ) : (
            <div className={d.pbBlock} data-next={next === "member" || undefined}>
              {member === "none" ? (
                <>
                  <p>연결된 회원이 없어요. 수분양자 화면에서 회원 연결부터 해 주세요</p>
                  <button type="button" onClick={() => go(true)}>수분양자 화면 열기 ↗</button>
                </>
              ) : (
                <>
                  <p>{member === "loading" ? "계정을 다시 불러오는 중…" : "다른 화면에서 바꿨다면 새로고침으로 불러와요. 위에 입력한 내용은 그대로예요."}</p>
                  <button type="button" onClick={refresh} disabled={member === "loading"}>↻ 새로고침</button>
                </>
              )}
            </div>
          )}
        </Field>
        <Field label="투숙 기간">
          <button type="button" className={d.pbField} data-filled={stay || undefined} data-next={next === "stay" || undefined} onClick={() => setStay(!stay)}>
            <span>{stay ? "1월 12일 – 14일 · 2박" : "날짜 선택"}</span>{next === "stay" && <b>다음</b>}
          </button>
        </Field>
        <Field label="객실" hint={next === "contract" || next === "member" || next === "stay" ? "객실은 계약 자격, 숙박권, 날짜별 한도, 객실 재고를 모두 통과한 것만 보여 줘요. 그래서 앞 칸이 다 채워져야 열려요." : undefined}>
          {next === "contract" || next === "member" || next === "stay" ? (
            <div className={d.pbField} data-locked=""><span className={d.pbWhy}>{LOCK}{WHY[next]}</span></div>
          ) : (
            <button type="button" className={d.pbField} data-filled={room || undefined} data-next={next === "room" || undefined} onClick={() => setRoom(!room)}>
              <span>{room ? "1201호 · 오션뷰" : "객실 선택"}</span>{next === "room" && <b>다음</b>}
            </button>
          )}
        </Field>
        <button type="button" className={d.pbSubmit} disabled={!!next} onClick={() => setDone(true)}>{done ? "예약을 등록했어요" : "등록"}</button>
      </div>
      <div className={d.pbAway} data-open={away || undefined} data-ui="" aria-hidden={!away || undefined}>
        <p className={d.pbHead}>수분양자 상세 · 수분양자 A</p>
        <p className={d.pbLabel}>회원 연결</p>
        <div className={d.pbField} data-filled={member !== "none" || undefined}>
          <span>{member === "none" ? "연결된 회원 없음" : "회원 A · 본인 · 연결됨"}</span>
        </div>
        <button type="button" className={d.pbSubmit} disabled={member !== "none"} onClick={() => setMember("linked")}>
          {member === "none" ? "회원 연결" : "연결했어요"}
        </button>
        <button type="button" className={d.pbBack} onClick={() => go(false)}>← 대리예약으로 돌아가기</button>
      </div>
    </div>
  );
}
function RoomLockDemo() {
  const [away, setAway] = useState(false);
  return (
    <div className={d.fs}>
      <p className={d.pbHint}>오른쪽 화면에서 계약을 고른 뒤 <b>예약 계정</b>에서 막혀 보세요. 다른 화면에 다녀와서 이어서 끝까지 등록할 수 있어요.</p>
      <div className={d.pbGrid}>
        <section>
          <p className={d.pbTag}>이전</p>
          <BeforeDrawer />
          <p className={d.pbNote} data-bad="">칸마다 무엇에 엮여 있는지 적혀 있지 않아요. 계정 칸을 열어도 ‘없습니다’뿐이라, 메뉴 구조를 모르는 직원은 왜 막혔는지 알 수 없어요.</p>
        </section>
        <section>
          <p className={d.pbTag} data-after="">페르소나 리뷰 뒤</p>
          <AfterDrawer onAway={setAway} />
          <p className={d.pbNote}>{away ? "회원을 연결하고 돌아가 보세요. 대리예약 화면은 입력한 그대로 남아 있어요." : "칸마다 어느 메뉴와 엮여 있는지 사유를 적고, 막히면 갈 곳을 알려 줘요. 돌아오면 새로고침으로 이어서 진행해요."}</p>
        </section>
      </div>
      <Metrics
        rows={[
          ["막힌 이유가 적힌 칸", "0칸", "3칸", "계약, 예약 계정, 객실. 객실 칸은 아직 안 한 일 중 가장 앞의 것 하나만 보여 줘요."],
          ["막혔을 때 풀러 가는 버튼", "없음", "1개", "예약 계정이 없으면 수분양자 화면으로 바로 가요. 이 화면에서는 풀 수 없는 막힘이라서요."],        ]}
      />
    </div>
  );
}

/* Demo 3: the words, on the screens they lived on. Left strings shipped before 9496a97e3c / be08388469, right after.
   "need" = what a hotel employee had to already know to read the left word; "tells" = what the right word says by itself. */
const TERMS: { before: string; after: string; need: string; tells: string }[] = [
  { before: "서버 연결 전 · 저장 안 됨", after: "예정 화면 · 아래 값은 예시이며 저장되지 않음", need: "‘서버 연결’이 무슨 상태인지, 그래서 지금 입력해도 되는지를 직원이 추측해야 해요.", tells: "아직 쓸 수 없는 화면이고, 보이는 값은 예시이며, 입력해도 남지 않는다는 것." },
  { before: "빌키", after: "등록 카드(자동 결제와 청구)", need: "결제사가 자동 결제용 카드에 붙이는 키를 개발에서 부르는 이름이에요. 직원은 이게 카드인지조차 알 수 없어요.", tells: "등록된 카드라는 것, 그리고 자동 결제와 청구에 쓰인다는 것." },
  { before: "PG", after: "결제대행사", need: "Payment Gateway 의 약자예요. 개발과 결제 업계 안에서만 쓰는 말이에요.", tells: "카드 결제를 대신 처리하는 회사와 연결돼 있다는 것." },
  { before: "대상 스냅샷 버전", after: "정산 기준 자료 버전", need: "정산 대상을 어느 시점에 저장해 둔 사본이라는 개발 개념을 알아야 읽혀요.", tells: "정산을 어떤 자료를 기준으로 계산했는지, 그 자료의 버전이라는 것." },
  { before: "원장 없음", after: "아직 지급되지 않았습니다", need: "‘원장’은 거래 기록을 쌓는 표의 이름이에요. 비어 있다는 건지 오류인지 구분이 안 돼요.", tells: "숙박권을 아직 준 적이 없다는 상태. 오류가 아니라는 것." },
];
function WordScreen({ after, pick, setPick }: { after: boolean; pick: number; setPick: (i: number) => void }) {
  const t = (i: number) => (
    <button type="button" className={d.wTerm} data-on={pick === i || undefined} data-after={after || undefined} onClick={() => setPick(i)}>
      {after ? TERMS[i].after : TERMS[i].before}
      {!after && <i className={d.wNeed} aria-label="뜻을 따로 알아야 하는 말">?</i>}
    </button>
  );
  return (
    <div className={d.pbDrawer} data-ui="">
      <p className={d.wBanner}>{t(0)}</p>
      <p className={d.pbHead}>수분양자 상세</p>
      <dl className={d.wRows}>
        <div><dt>결제 수단</dt><dd>{t(1)} <span>•• 4821</span></dd></div>
        <div><dt>결제사</dt><dd>{t(2)} <span>연동됨</span></dd></div>
        <div><dt>정산</dt><dd>{t(3)} <span>v3</span></dd></div>
      </dl>
      <p className={d.wSub}>숙박권 이력</p>
      <div className={d.wEmpty}>{t(4)}</div>
    </div>
  );
}
function WordsDemo() {
  const [pick, setPick] = useState(1);
  const w = TERMS[pick];
  return (
    <div className={d.fs}>
      <p className={d.pbHint}>같은 수분양자 상세 화면이에요. 말을 하나씩 눌러, 직원이 그 말을 읽으려면 무엇을 알아야 했는지와 바꾼 말이 무엇을 알려 주는지 비교해 보세요.</p>
      <div className={d.pbGrid}>
        <section>
          <p className={d.pbTag}>바꾸기 전 · 개발자 말</p>
          <p className={d.wCount} data-bad="">뜻을 따로 알아야 하는 말 <b>5</b>개</p>
          <WordScreen after={false} pick={pick} setPick={setPick} />
        </section>
        <section>
          <p className={d.pbTag} data-after="">바꾼 뒤 · 운영자 말</p>
          <p className={d.wCount}>뜻을 따로 알아야 하는 말 <b>0</b>개</p>
          <WordScreen after pick={pick} setPick={setPick} />
        </section>
      </div>
      <div className={d.wExplain} key={pick} aria-live="polite">
        <div data-bad="">
          <small>바꾸기 전</small>
          <b>{w.before}</b>
          <p>{w.need}</p>
        </div>
        <span aria-hidden="true">→</span>
        <div>
          <small>바꾼 뒤</small>
          <b>{w.after}</b>
          <p>{w.tells}</p>
        </div>
      </div>
      <p className={d.rbCredit}>화면 문구는 커밋 9496a97e3c, be08388469 전후 그대로예요. 같은 커밋에서 ‘서버’, ‘503’ 같은 말도 걷어 냈고, 같은 사람을 명의자, 당사자로 섞어 부르던 것을 수분양자 하나로 맞췄어요. 4개 언어 문구를 함께 고쳤어요.</p>
    </div>
  );
}

export const admin: Episode = {
  slug: "admin",
  company: "두왓",
  name: "호텔 부킹엔진 · 수분양 관리",
  period: "2026.09 – 2026.12",
  title: ["매뉴얼 없이 쓰게 하려고", "같은 화면을 여러 번 고쳤어요"],
  crew: "운영 어드민 저장소 23명 · 기획, 디자인, 백엔드와 함께",
  share: "수분양 98% · 부킹 모듈 81% · 부킹 관리자 91%",
  stack: ["React", "TypeScript", "TanStack Query", "사내 디자인 시스템", "i18n 4개 언어"],
  intro: [
    "‘등록 버튼이 어디 갔지?’ 권한 없는 계정으로 등록 창을 다 채운 호텔 직원이 한 말이에요.",
    "두왓의 신사업으로 호텔에 두 가지를 함께 들였어요. 하나는 호텔이 요금, 재고, 패키지, 쿠폰을 관리하는 부킹엔진 관리자예요. 다른 하나는 분양형 호텔의 수분양 관리예요. 객실마다 주인(수분양자)이 따로 있어서, 호텔은 그 주인들의 계약, 숙박권, 대신 잡아 주는 예약, 수익 정산까지 관리해야 해요. 수분양의 대리예약은 부킹엔진의 예약 위에서 돌아가서, 9월부터 12월까지 둘을 한 덩어리로 같이 만들었어요.",
    "기능은 기획대로 다 들어갔어요. 그런데 엑셀로 일하던 직원들에게서 처음 돌아온 말은 ‘어렵다’였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "엑셀로 일하던 호텔에 시스템을 들였어요", log: "첫 고객사, 수기 엑셀, 기획 문서 그대로 세운 화면. 어렵다는 말이 먼저 돌아왔어요." },
    { t: "h2", c: "엑셀에 흩어진 규칙부터 시스템으로" },
    { t: "p", c: "두 쪽은 출발점부터 달랐어요. 부킹은 이미 쓰던 시스템이 있어서, 그 위에 기능을 더하고 운영 어드민으로 옮기면 됐어요. 수분양은 호텔이 계약, 소유 관계, 숙박권, 정산을 수기 엑셀로 관리하고 있었어요. 시스템으로 옮기려면 엑셀에 흩어진 규칙부터 다시 설계해야 했고, 기획, 백엔드와 그 규칙을 맞추는 데 가장 오래 걸렸어요." },
    { t: "h2", c: "기획 문서를 화면 구조로" },
    {
      t: "p",
      c: "9월에는 따로 떨어져 있던 부킹엔진 관리자를 운영 어드민 안의 모듈로 옮기면서 디자인 시스템 위에서 다시 짰고, 10월 말에는 같은 어드민에 수분양 모듈을 새로 세웠어요. 수분양의 첫 커밋에는 코드보다 기획 입력이 먼저 들어 있어요. 기획 문서의 메뉴 구조도를 기준으로 화면을 나누고, 상세 화면의 탭 순서도 구조도와 하나씩 맞췄어요. 11월에는 기획 프로토타입의 메뉴 53개를 하나씩 대조해, 빠져 있던 명의 변경, 예약 현황, 자료 이관, 운영사 관리를 메뉴로 세웠어요. 아직 서버가 없는 메뉴에는 ‘(예정)’을 붙여 어디까지 쓸 수 있는지 메뉴에서 바로 보이게 했고요.",
    },
    { t: "h2", c: "기능은 다 있는데, 어렵다고 했어요" },
    { t: "p", c: "이 호텔은 신사업을 가장 먼저 들여 쓰기로 한 첫 고객사였어요. 엑셀로 일하던 사람들에게 메뉴 53개짜리 시스템은 어렵게 받아들여졌어요. 기능을 더 넣는다고 풀릴 문제가 아니었어요. 그래서 페르소나를 먼저 세웠어요. 관리자 화면을 오래 붙잡고 쓰는 사람은 사무실 직원들이에요. 예약과 요금을 다루는 프런트 직원, 계약과 숙박권을 다루는 수분양 담당자 두 사람을 세워 두고, 그 사람들이 어디서 멈추는지를 따라가며 화면을 고치기로 했어요." },
    { t: "act", n: 2, title: "쓰는 사람이 읽는 단위로 화면을 다시 나눴어요", log: "요금과 재고는 기간으로, 처리 현황은 단계로, 위자드는 한 장으로, 개발자 말은 운영자 말로." },
    { t: "h2", c: "같은 화면을 이틀 동안 세 번" },
    {
      t: "p",
      c: "부킹엔진의 요금과 재고 화면은 날짜별로 객실 재고와 상품별 요금을 보고 고치는 곳이에요. 처음 화면은 ‘무엇을 볼지’로 나뉘어 있었어요. 요금재고 탭과 판매현황 탭이 따로 있고, 객실과 상품은 툴바의 선택 상자 두 개로 골랐어요. 달력으로 보려면 같은 내용을 모달로 한 번 더 열어야 했고요. 프런트 직원 입장에서는 같은 숫자를 여러 군데서 따로 찾아야 하는 화면이었어요.",
    },
    {
      t: "p",
      c: "첫 번째로 손본 건 달력 칸이었어요. 한 칸에 객실 재고와 상품 배정이 섞여 있어서, 칸을 위아래 두 층으로 나눴어요. 위는 그날 객실의 총 재고와 판매, 실선 아래는 상품별 배정이에요. 다음 날에는 화면을 나누는 기준 자체를 바꿨어요. ‘무엇을 볼지’ 대신 ‘얼마 동안 볼지’로요. 주별을 고르면 여러 대상을 가로 7칸 표로 나란히 비교하고, 월별을 고르면 대상 하나를 달력으로 봐요. 판매현황 탭은 판매 수를 칸에 늘 보여 주면서 없앴고, 달력 모달도 본문의 월별 보기로 흡수했어요. 툴바의 선택 상자는 왼쪽의 대상 목록으로 옮기고, 칸을 누르면 오른쪽에서 상세와 편집을 모은 패널이 밀려 들어오게 했어요.",
    },
    {
      t: "p",
      c: "같은 날 한 번 더 고친 건 표기였어요. ‘잔여’와 ‘여유’는 총 재고에서 판매를 빼면 나오는 숫자라 지우고, 마감은 칸의 배경색으로만 보여 주게 했어요. 구역 제목 ‘배정 (4)’는 열 제목의 ‘배정’과 헷갈린다는 말에 ‘상품 (4)’로 바꿨어요. 열 제목과 값 행은 같은 그리드를 쓰게 해서, 글자 크기나 자릿수가 바뀌어도 줄이 어긋나지 않게 했어요. 이틀 사이 세 번 바뀐 건 처음 설계가 틀려서라기보다, 프런트 직원이 실제로 이 화면에서 하는 일, 즉 ‘이번 주 이 객실이 몇 개 팔렸지, 이 상품에 몇 개 줬지’에 화면을 맞춰 간 과정이었어요.",
    },
    { t: "h2", c: "같은 숫자가 세 번 나오면, 안 맞는다고 읽어요" },
    { t: "demo", wide: true, el: <QueueDemo /> },
    {
      t: "p",
      c: "수분양의 처리 현황은 수분양 담당자가 오늘 손댈 계약을 고르는 화면이에요. 처음에는 통계 줄 두 개와 ‘상태 롤업’ 탭이 있었는데, 숫자가 안 맞는다는 반응이 나왔어요. 실제 계약 39건을 하나씩 대조해 보니 숫자는 맞았어요. 롤업 탭의 7행은 전부 통계 줄 세 항목으로 설명됐고, 같은 수가 다른 이름으로 세 번 나오니 안 맞는다고 읽힌 거였어요. 그래서 탭을 없애고, 계약 하나가 거치는 단계를 납부 확인, 이용 준비, 권리 부여(숙박권 지급), 처리 완료 네 단계로 다시 짰어요. 그동안 단계에 없던 권리 부여를 세우자, ‘대기 없음’에 섞여 있던 5건이 제자리를 찾았어요. ‘막힌 계약’은 ‘처리 대기 계약’으로, ‘대기 없음’은 ‘처리 완료’로 이름도 바꿨어요.",
    },
    { t: "h2", c: "단계를 넘기는 위자드보다, 한 장에 다 보이게" },
    {
      t: "p",
      c: "수분양자 등록, 숙박권 발행, 정산 명세 등록, 계약 상품 초안은 처음에 [다음]을 눌러 가는 단계별 위자드였어요. 문제는 10월에 권리 부여 위자드를 손보면서 먼저 보였어요. 앞 단계에서 고른 계약이 다음 단계에서 안 보이면, 지금 무엇에 숙박권을 주는지 확인하러 다시 돌아가야 했어요. 그때는 단계를 넷에서 셋으로 줄이고 계약과 그 맥락을 한 화면에 모았는데, 11월 16일에는 아예 위자드 네 개를 모두 카드가 세로로 이어지는 한 장으로 바꿨어요. 처음부터 끝까지 무엇을 넣어야 하는지 한눈에 보이고, 검사는 저장 직전에 한 번, 막힌 칸은 그 칸이 있는 카드 안에서 알려 줘요.",
    },
    {
      t: "p",
      c: "예약과 결제 상세 창도 같은 방향으로 바꿨어요. 본문 옆에 요약 칸을 따로 두는 구성이라 본문이 400px 남짓밖에 안 됐고, 옵션표를 다 보려면 가로로 밀어야 했어요. 요약 칸을 걷어 내 한 줄로 쌓고, 옵션표의 수량 네 칸은 한 칸에 겹쳐 아홉 칸을 여섯 칸으로 줄였어요.",
    },
    { t: "h2", c: "개발자 말을 운영자 말로" },
    { t: "demo", wide: true, el: <WordsDemo /> },
    {
      t: "p",
      c: "위자드를 바꾼 같은 날, 화면에 남아 있던 개발 말도 걷어 냈어요. 빌키, PG, 스냅샷, 원장, 서버, 503 같은 말이 운영자 화면에 그대로 나오고 있었어요. 같은 사람을 명의자, 당사자로 섞어 부르던 것도 수분양자 하나로 맞췄고요. 4개 언어 문구를 함께 고쳤고, 다른 메뉴로 안내하는 말은 그 메뉴의 실제 이름을 그대로 쓰게 했어요.",
    },
    { t: "h2", c: "검증 목록은 번호 그대로, 다음 날엔 같은 틀로" },
    {
      t: "p",
      c: "11월 17일에는 기획의 UX 검증 목록이 번호를 달고 들어왔어요. 저는 커밋 제목에 그 번호를 그대로 적고, 계약, 수분양자, 소유 현황, 숙박권과 정산, 명의 변경 다섯 묶음으로 나눠 같은 날 반영했어요. 그리고 같은 날 그중 다섯 건을 일부 되돌렸어요. 계약 진행 단계에 ‘해결 방법’ 열을 더하고 처리 이력에 시즌 칸을 붙인 것처럼, 하나하나는 친절해 보여도 표가 무거워져 오히려 읽기 어려워진 것들이에요. 쉬운 말로 바꾼 사유 문구는 남기고 늘어난 칸만 걷어 냈어요. 화면을 다시 고친다는 건 더하는 일만이 아니라, 더한 걸 다시 빼는 일이기도 했어요.",
    },
    {
      t: "p",
      c: "다음 날인 11월 18일에는 틀을 하나로 맞췄어요. ‘관리자 UI 규칙’이라는 커밋 77건으로, 부킹과 수분양 화면에 같은 관리자 화면 규칙을 적용했어요. 목록이라면 상자 하나 안에 필터, 건수, 검색, 보기 설정을 한 줄로 두고, 다른 메뉴로 가는 버튼은 화면 위쪽의 더보기 메뉴로 모으고, 비었을 때와 불러오지 못했을 때는 같은 빈 화면 부품으로 구분해 보여 줘요. 화면마다 생김새가 다르면 운영자는 메뉴를 옮길 때마다 처음부터 다시 배워야 하니까요.",
    },
    { t: "p", c: "화면의 틀은 맞췄어요. 그런데 틀이 맞아도, 버튼이 왜 안 눌리는지 화면이 말해 주지 않는 곳은 남아 있었어요." },
    { t: "act", n: 3, title: "대리예약은 날짜부터 고르면 거의 매번 막혔어요", log: "그리고 권한이 없어 숨긴 버튼은 ‘기능이 없다’로 읽혔어요." },
    { t: "h2", c: "막히는 자리마다, 막힌 이유를" },
    {
      t: "p",
      c: "11월 20일부터 24일까지는 대리예약을 다시 짰어요. 대리예약은 계약마다 쓸 수 있는 숙박권과 시즌, 하루 객실 수와 한 달 박 수 한도가 달라서, 날짜부터 고르면 거의 매번 ‘예약 불가’를 만나요. 그래서 계약을 고르기 전에는 인원, 객실, 일정 칸을 숨기고, 계약을 고르면 한도와 남은 수를 먼저 계산해 견적까지 보여 줘요. 막혔을 때는 사유를 빗금으로 이어 붙인 한 줄 대신 ‘이 날짜 예약 불가’ 아래 사유마다 한 줄씩 나눴어요.",
    },
    {
      t: "p",
      c: "숙박권이 남았는데도 막히는 건 시즌이 겹친 경우가 많아서, 쓸 수 있는 시즌을 보여 주는 안내는 같은 날 세 번 바꿨어요. 글 상자로 시작해 겹침을 빨간 캡션으로 표시해 보고, 마지막에는 시설 예약 화면의 운영 시간표처럼 날짜 축 위에 시즌 막대를 그리고 겹친 구간에 빨간 띠를 둘렀어요. 운영자가 이미 다른 메뉴에서 보던 그림을 그대로 빌려 와서, 새로 배울 게 없게요.",
    },
    {
      t: "p",
      c: "권한 없는 버튼도 같은 주에 다시 정했어요. 11월 21일에는 누를 수 없는 버튼을 숨기기로 정했는데, 사흘 뒤 현장에서 권한 없는 계정으로 등록 창을 다 채운 직원이 ‘등록 버튼이 어디 갔지?’ 하고 멈췄어요. 숨긴 버튼은 ‘이 기능이 없다’로 읽혀요. 그날 바로 숨김을 거두고, 버튼은 늘 보여 주되 누르면 ‘○○ 권한 없음’과 ‘관리자에게 ○○ 권한 요청’을 띄우게 바꿨어요. 부킹과 수분양 두 모듈을 한꺼번에요.",
    },
    { t: "p", c: "막힌 대리예약과 숨긴 버튼은 같은 문제였어요. 안 되는 이유를 화면이 말해 주지 않았어요. 화면 하나씩 고쳐서는 끝나지 않는 문제라, 12월에는 전체를 처음부터 다시 따라가기로 했어요." },
    { t: "act", n: 4, title: "잠긴 이유를 다음 할 일로 바꿨어요", log: "12월 페르소나 리뷰에서, 막힌 칸마다 이유와 갈 곳을 적었어요." },
    { t: "h2", c: "12월, 두 페르소나로 처음부터 다시" },
    {
      t: "p",
      c: "12월에는 부킹과 수분양 화면 전체를 두 페르소나의 눈으로 처음부터 다시 따라갔어요. 프런트 직원은 요금을 고치고 대리예약을 잡는 길을, 수분양 담당자는 숙박권을 주고 명의 변경을 확정하는 길을 따라가며 손이 멈추는 곳을 찾았어요. 가장 많이 걸린 곳은 버튼이 눌리지 않는데 그 이유가 화면에 없는 곳이었고, 대리예약이 대표적이었어요.",
    },
    {
      t: "p",
      c: "기획 가이드에 적힌 대리예약은 수분양자 목록에서 고객의 계약을 고르고 예약을 시작하는 흐름이에요. 직원이 대신 접수해도 계약 자격, 숙박권, 날짜별 한도, 객실 재고 검사는 고객이 직접 예약할 때와 똑같이 적용돼요. 그리고 예약 자격은 수분양자를 등록했다고 생기지 않아요. 수분양자 상세에서 회원을 연결하고 완납이 확인돼야 켜져요. 예약 한 건이 수분양자, 계약, 숙박권 관리, 이용 정책, 객실 재고까지 다섯 메뉴의 상태에 걸려 있는 셈이에요. 설계로는 당연한 연결이지만, 이 구조를 모르는 호텔 직원에게는 ‘이게 왜 안 되지?’라는 물음만 남아요.",
    },
    { t: "demo", wide: true, el: <RoomLockDemo /> },
    {
      t: "p",
      c: "그래서 칸마다 어느 메뉴의 값을 가져오는지 적었어요. 계약 칸 아래에는 회원이 연결된 수분양자의 계약만 보이고, 숙박권이 남지 않은 계약은 숙박권 관리에서 지급해야 고를 수 있다고 써 두었어요. 잠긴 객실 칸에는 아직 안 한 일 중 가장 앞의 것 하나만 보여 줘요. 이유를 한꺼번에 늘어놓으면 직원은 그걸 다시 순서대로 읽어야 하니까요.",
    },
    {
      t: "p",
      c: "예약 계정처럼 이 화면에서 풀 수 없는 막힘에는, 해결하는 화면으로 가는 버튼을 붙였어요. 수분양자 화면에서 회원을 연결하고 돌아와 새로고침하면, 입력해 둔 값은 그대로 남고 이어서 등록할 수 있어요. 처음부터 다시 입력하지 않아도 되게요.",
    },
    {
      t: "p",
      c: "같은 리뷰에서 다른 화면도 같은 원칙으로 고쳤어요. 판매가 막힌 상품에는 원인과 결과 두 마디로 된 툴팁을 달았고, 재고 칸의 ‘A/B’ 숫자에는 무엇을 무엇으로 나눈 값인지 범례를 붙였어요. 다른 화면에서 필터를 걸고 넘어오면 ‘필터 적용 중’과 [전체 보기]를 보여 줘요. 등록 폼 위에는 ‘입력 필요 3건’처럼 남은 일의 개수를 띄웠어요. 명의 변경은 접수한 뒤 계약이 바뀌었으면 접수 당시와 달라진 항목과 처리 방법을 나란히 보여 주고, 확정할 수 없을 때는 어느 메뉴에서 무엇을 눌러야 하는지 알려 줘요. 매뉴얼을 따로 쥐여 주는 대신, 화면이 그 자리에서 다음 할 일을 알려 주게 한 거예요.",
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["회사 컴퓨터에서 추출한 본인 커밋 diff (2026-12-25)", "수분양 모듈 1,049/1,066 · 어드민 부킹 모듈 778/959 · 부킹 관리자 112/123"],
        ["커밋 66f0693d14 · d4146bd44a · 9a1b678673", "수분양 첫 커밋 ‘스캐폴드 + 기획 입력’ · 메뉴 구조도 기준 상세 탭 · 프로토타입 메뉴 53개 대조로 메뉴 4개 신설"],
        ["커밋 2ff58fe31b (11-02) → 5f65cbc5a0 · b5b6af639c (11-03)", "요금과 재고 칸 두 층 분리 → 기간 기준 · 대상 목록 · 상세 패널 → 표기 정리"],
        ["커밋 4170f679fa (2026-11-09)", "처리 현황 4단계 재설계 · 실데이터 39건 대조 · 권리 부여 단계 추가"],
        ["커밋 aad102a26d · 467f886a08 · 48d6f5af2f · 507352fc38 (11-16)", "등록 위자드 네 개 → 한 장"],
        ["커밋 f3c3b3fd35 (2026-11-09)", "예약과 결제 상세 창 한 줄로 · 옵션표 9칸 → 6칸"],
        ["커밋 be08388469 (2026-12-09)", "페르소나 UX 리뷰 반영 · 객실 잠김 원인 · 판매 불가 사유 · 재고 범례 · 넘어온 필터 안내 · 명의 변경 달라진 항목"],
        ["커밋 9496a97e3c (11-16) · ‘관리자 UI 규칙’ 커밋 77건 (11-18)", "운영자 말로 문구 정리(4개 언어) · 목록 화면 틀 통일"],
        ["커밋 9a91be978f · 765c059420 · cf669d931b · 0e6ccb0949 → bdddb66ba3 (11-20 – 24)", "대리예약 계약 먼저 · 한도 미리 계산과 견적 · 막힘 사유 한 줄씩 · 시즌 안내 → 간트"],
        ["커밋 ea87414199 (2026-11-24)", "권한 없는 버튼 숨김 폐기 · 누르면 ‘○○ 권한 없음’ 안내 · 부킹과 수분양"],
        ["커밋 ff9f2de4ec · 99a1cc97e6 · 70edce7e41 · 4f8a690e5c · d9a82f7301 → 136523a0c3", "UX 검증 다섯 묶음 반영 · 과한 수정 5건 부분 되돌림"],
      ],
    },
  ],
};
