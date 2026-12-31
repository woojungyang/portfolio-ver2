// Dowhat new business, one write-up told through UX/UI. Booking extended a system already in use; subdivided sales
// replaced hand-kept Excel, so migrating and designing its rules took long collaboration, and the first client hotel
// (the new business's first adopter) found the result hard (the user's account).
// the hotel booking engine's admin and the subdivided-sales module,
// built in the same operations admin from 2026.09 to 2026.12. The base system was hard and client hotels' operators
// could not follow the screens, so the same screens were rebuilt several times; reviews were run against operator
// personas: a front-desk staffer and a subdivided-sales officer, since office staff use the admin most (the user's account; commit be08388469 "페르소나 UX 리뷰 FE 개선").
// How the personas were used is written only as far as the sources go: who the two were and why (the user's account), the
// question asked of each screen ("does this person ask 'why?' here", the user's words), and what the December commit
// changed in fifteen places (seven booking, eight subdivided sales; rebuilt in adminPersona.tsx). No interviews, persona
// documents or checklists are claimed. Putting the front-desk staffer on booking and the officer on subdivided sales
// follows the commit's two scopes, and the four groups of fixes are this write-up's own sorting (said so in the text).
// Source: commits exported from the company machine (2026-12-25), the user's own commits.
// Quoted: 66f0693d14 · d4146bd44a · 9a1b678673 (planning input), 2ff58fe31b → 5f65cbc5a0 → b5b6af639c (rate/inventory
// screen redesigned three times), 4170f679fa (work queue), aad102a26d · 467f886a08 · 48d6f5af2f · 507352fc38 (wizards to
// one sheet), f3c3b3fd35 (detail drawer to one column), 9496a97e3c (operator wording), 77 "관리자 UI 규칙" commits on
// 2026-11-18, ea87414199 (permission buttons), be08388469 (persona review), cf669d931b · bdddb66ba3 (proxy booking),
// a64ff3c1b0 · 5818266e27 · 00e339effd (the proxy-booking blocker guidance, rebuilt in adminProxy.tsx),
// ff9f2de4ec … d9a82f7301 + 136523a0c3 (UX review and the partial rollback).
// The product/client name, hotel names, contract and reservation ids, hosts, API codes and people are left out. Demo room numbers are illustrative.
import { useRef, useState } from "react";
import { Held, useAutoplay, type AutoStep } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";
import { ProxyBookingDemo } from "./adminProxy";
import { PersonaWalkDemo } from "./adminPersona";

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
/* what the note under the old screen says for the picked stage */
const Q_NOTE = { grant: "숙박권을 아직 못 준 계약이 ‘대기 없음’에 섞여 있었어요. 할 일이 남았는데 끝난 것처럼 보였죠.", done: "같은 39건이 통계 두 줄과 롤업 탭에서 이름만 바꿔 세 번 나와요. 그래서 ‘숫자가 안 맞는다’고 읽혔어요.", rest: "재설계 전 화면에서도 같은 계약은 찾을 수 있어요. 다만 39건을 세는 곳이 세 군데라 어느 숫자를 믿을지 정해야 했어요." };
/* the most contracts one stage lists (the new screen keeps room for that many rows) */
const Q_MOST = ORDER.reduce((a, k) => (CONTRACTS.filter((c) => c[2] === k).length > CONTRACTS.filter((c) => c[2] === a).length ? k : a), ORDER[0]);
/* Before/after numbers under a demo. Each row: what was measured, before, after, and what the after number means. */
function Metrics({ rows }: { rows: [string, string, string, string][] }) {
  return (
    <dl className={d.mx} data-stage="">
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
  // plays by itself while on screen: each stage in turn, staying longest on the stage the redesign added
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, (["pay", "ready", "done", "grant"] as Stage[]).map((k): AutoStep => [`[data-k="${k}"]`, k === "grant" ? 3600 : 2600]), { first: 1400 });
  return (
    <div className={d.fs} ref={root} data-stage="">
      <p className={d.pbHint}>재설계 후 화면에서 단계를 골라 보세요. 재설계 전 화면에 같은 계약이 어디에 있었는지 함께 표시돼요.</p>
      <div className={d.pbGrid} data-stage="">
        <section data-stage="">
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
            <Held show={pick === "grant" ? Q_NOTE.grant : pick === "done" ? Q_NOTE.done : Q_NOTE.rest} all={Object.values(Q_NOTE)} className={d.txb} />
          </p>
        </section>
        <section data-stage="">
          <p className={d.pbTag} data-after="">재설계 후, 4단계</p>
          <div className={d.pbDrawer} data-ui="">
            <p className={d.pbHead}>처리 현황 <small>계약 39건</small></p>
            <div className={d.qSeg} role="group" aria-label="단계">
              {ORDER.map((k) => (
                <button key={k} type="button" data-k={k} aria-pressed={pick === k} onClick={() => setPick(k)} style={{ flexGrow: STAGE[k].count + 4 }}>
                  <span>{STAGE[k].now}</span><b>{STAGE[k].count}</b>
                </button>
              ))}
            </div>
            {/* the longest list is laid out under the shown one, hidden, so the screen keeps its height from stage to stage */}
            <div className={d.hold}>
              <ul className={d.qList} aria-hidden="true" style={{ visibility: "hidden" }}>
                {CONTRACTS.filter((c) => c[2] === Q_MOST).map(([room, kind, st]) => (
                  <li key={room}><span>{room} · {kind}</span><em>{STAGE[st].now}</em></li>
                ))}
              </ul>
              <ul className={d.qList}>
                {CONTRACTS.filter((c) => c[2] === pick).map(([room, kind, st]) => (
                  <li key={room} data-hit="">
                    <span>{room} · {kind}</span><em>{STAGE[st].now}</em>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className={d.pbNote}>네 단계에 한 번씩만 세고, 탭은 없앴어요. 단계를 누르면 그 단계의 계약만 보여요. ‘처리 완료’를 누르면 재설계 전 화면에서 39건이 세 번 나오던 곳이 표시돼요.</p>
        </section>
      </div>
      <Metrics
        rows={[
          ["같은 39건을 세는 곳", "3곳", "1곳", "통계 두 줄과 상태 롤업 탭을 네 단계 한 줄로 합쳤어요. 15 + 1 + 5 + 18 = 39"],
          ["숙박권을 못 받았는데 ‘대기 없음’에 든 계약", "5건", "0건", "새로 추가한 ‘권리 부여’ 단계로 옮겨, 오늘 할 일로 보여요."],
        ]}
      />
    </div>
  );
}


/* Demo 3: the words, on the screens they lived on. Left strings shipped before 9496a97e3c / be08388469, right after.
   "need" = what a hotel employee had to already know to read the left word; "tells" = what the right word says by itself. */
const TERMS: { before: string; after: string; need: string; tells: string }[] = [
  { before: "서버 연결 전 · 저장 안 됨", after: "예정 화면 · 아래 값은 예시이며 저장되지 않음", need: "‘서버 연결’이 무슨 상태인지, 그래서 지금 입력해도 되는지를 직원이 추측해야 해요.", tells: "아직 쓸 수 없는 화면이고, 보이는 값은 예시이며, 입력해도 저장되지 않는다는 걸 알려 줘요." },
  { before: "빌키", after: "등록 카드(자동 결제와 청구)", need: "결제사가 자동 결제용 카드에 붙이는 키를 개발에서 부르는 이름이에요. 직원은 이게 카드인지조차 알 수 없어요.", tells: "등록된 카드이고 자동 결제와 청구에 쓰인다는 걸 알려 줘요." },
  { before: "PG", after: "결제대행사", need: "Payment Gateway 의 약자예요. 개발과 결제 업계 안에서만 쓰는 말이에요.", tells: "카드 결제를 대신 처리하는 회사와 연결돼 있다는 걸 알려 줘요." },
  { before: "대상 스냅샷 버전", after: "정산 기준 자료 버전", need: "정산 대상을 어느 시점에 저장해 둔 사본이라는 개발 개념을 알아야 읽혀요.", tells: "정산을 계산할 때 기준으로 삼은 자료의 버전이라는 걸 알려 줘요." },
  { before: "원장 없음", after: "아직 지급되지 않았습니다", need: "‘원장’은 거래 기록을 적는 표의 이름이에요. 비어 있다는 건지 오류인지 구분이 안 돼요.", tells: "숙박권을 아직 준 적이 없는 상태이고, 오류가 아니라는 걸 알려 줘요." },
];
function WordScreen({ after, pick, setPick }: { after: boolean; pick: number; setPick: (i: number) => void }) {
  const t = (i: number) => (
    <button type="button" className={d.wTerm} data-w={i} data-on={pick === i || undefined} data-after={after || undefined} onClick={() => setPick(i)}>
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
  // plays by itself while on screen: each term in turn
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, TERMS.map((_, i): AutoStep => [`[data-w="${i}"]`, 3000]), { first: 1400 });
  return (
    <div className={d.fs} ref={root} data-stage="">
      <p className={d.pbHint}>같은 수분양자 상세 화면이에요. 말을 하나씩 눌러, 직원이 그 말을 읽으려면 무엇을 알아야 했는지와 바꾼 말이 무엇을 알려 주는지 비교해 보세요.</p>
      <div className={d.pbGrid} data-stage="">
        <section data-stage="">
          <p className={d.pbTag}>바꾸기 전, 개발자 말</p>
          <p className={d.wCount} data-bad="">뜻을 따로 알아야 하는 말 <b>5</b>개</p>
          <WordScreen after={false} pick={pick} setPick={setPick} />
        </section>
        <section data-stage="">
          <p className={d.pbTag} data-after="">바꾼 뒤, 운영자 말</p>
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
      <p className={d.rbCredit}>화면 문구는 11월 16일과 12월 9일 커밋 전후 그대로예요.</p>
    </div>
  );
}

export const admin: Episode = {
  slug: "admin",
  company: "두왓",
  name: "호텔 부킹엔진과 수분양 관리",
  period: "2026.09 – 2026.12",
  title: ["매뉴얼 없이 쓰게 하려고", "같은 화면을 여러 번 고쳤어요"],
  crew: "운영 어드민 저장소 23명 · 기획, 백엔드와 함께",
  share: "수분양 98% · 부킹 모듈 81% · 부킹 관리자 91%",
  stack: ["React", "TypeScript", "TanStack Query", "사내 디자인 시스템", "i18n 4개 언어"],
  intro: [
    "‘등록 버튼이 어디 갔지?’ 권한 없는 계정으로 등록 창을 다 채운 호텔 직원이 한 말이에요.",
    "두왓의 신사업으로 호텔에 두 가지를 함께 들였어요. 하나는 호텔이 요금, 재고, 패키지, 쿠폰을 관리하는 부킹엔진 관리자예요. 다른 하나는 분양형 호텔의 수분양 관리예요. 객실마다 주인(수분양자)이 따로 있어서, 호텔은 그 주인들의 계약, 숙박권, 대신 잡아 주는 예약, 수익 정산까지 관리해야 해요. 수분양의 대리예약은 부킹엔진의 예약 기능을 쓰기 때문에, 9월부터 12월까지 둘을 같이 만들었어요.",
    "기능은 기획대로 다 들어갔어요. 그런데 엑셀로 일하던 직원들에게서 처음 돌아온 말은 ‘어렵다’였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "엑셀로 일하던 호텔에 시스템을 들였어요", log: "첫 고객사는 수기 엑셀로 일하고 있었고, 화면은 기획 문서 그대로 만들었어요. 어렵다는 말이 먼저 돌아왔어요." },
    { t: "h2", c: "엑셀에 흩어진 규칙부터 시스템으로" },
    { t: "p", c: "두 쪽은 시작 조건이 달랐어요. 부킹은 이미 쓰던 시스템이 있어서, 그 위에 기능을 더하고 운영 어드민으로 옮기면 됐어요. 수분양은 호텔이 계약, 소유 관계, 숙박권, 정산을 수기 엑셀로 관리하고 있었어요. 시스템으로 옮기려면 엑셀에 흩어진 규칙부터 다시 설계해야 했고, 기획, 백엔드와 그 규칙을 맞추는 데 가장 오래 걸렸어요." },
    { t: "h2", c: "기획 문서를 화면 구조로" },
    {
      t: "p",
      c: "9월에는 따로 떨어져 있던 부킹엔진 관리자를 운영 어드민 안의 모듈로 옮기면서 디자인 시스템으로 다시 만들었고, 10월 말에는 같은 어드민에 수분양 모듈을 새로 만들었어요. 수분양의 첫 커밋에는 코드보다 기획 입력이 먼저 들어 있어요. 기획 문서의 메뉴 구조도를 기준으로 화면을 나누고, 상세 화면의 탭 순서도 구조도와 하나씩 맞췄어요. 11월에는 기획 프로토타입의 메뉴 53개를 하나씩 대조해, 빠져 있던 명의 변경, 예약 현황, 자료 이관, 운영사 관리를 메뉴로 추가했어요. 아직 서버가 없는 메뉴에는 ‘(예정)’을 붙여 어디까지 쓸 수 있는지 메뉴에서 바로 보이게 했고요.",
    },
    { t: "h2", c: "화면 디자인은 따로 없었어요" },
    { t: "p", c: "수분양 쪽에서 받은 건 기능을 확인하는 단순한 프로토타입이 전부였어요. 디자인팀이 없어서 화면 시안이 따로 나오지 않았어요. 주어진 디자인 시스템의 컴포넌트로 어떤 화면에 무엇을 어떤 순서로 놓을지를 제가 정해야 했고, 기능을 만드는 일과 화면을 다듬는 일을 같이 했어요." },
    { t: "h2", c: "기능은 다 있는데, 어렵다고 했어요" },
    { t: "p", c: "이 호텔은 신사업을 가장 먼저 들여 쓰기로 한 첫 고객사였어요. 엑셀로 일하던 사람들에게 메뉴 53개짜리 시스템은 어렵게 받아들여졌어요. 기능을 더 넣는다고 풀릴 문제가 아니었어요. 화면을 정하는 사람이 저였으니, 쓰는 사람이 화면을 보다가 ‘왜?’라고 묻게 되는 곳을 없애는 것도 제 일이었어요." },
    { t: "h2", c: "쓰는 사람 두 명을 먼저 정했어요" },
    { t: "p", c: "화면을 고치기 전에 누가 쓰는지부터 정했어요. 관리자 화면을 가장 많이 쓰는 사람은 호텔 사무실 직원이에요. 그 가운데 프런트 직원과 수분양 담당자를 페르소나로 잡았어요. 프런트 직원은 부킹 화면에서 객실이 팔리고 있는지, 요금과 재고가 맞는지를 봐요. 수분양 담당자는 수분양 화면에서 계약, 숙박권, 명의 변경을 처리해요. 이 일을 그동안 엑셀로 해 온 사람이에요." },
    { t: "p", c: "페르소나를 쓰는 방법은 하나였어요. 화면을 만들거나 고칠 때마다 그 화면을 쓰는 사람의 자리에서 다시 보고, ‘왜?’라는 물음이 생기는 곳을 찾았어요. 이 버튼은 왜 안 눌리는지, 이 숫자는 무엇을 센 것인지, 왜 일부만 보이는지가 화면에 적혀 있지 않으면 고칠 곳으로 봤어요. 뒤에 나오는 요금과 재고 화면, 처리 현황, 대리예약 안내는 이 물음으로 다시 고친 화면이에요." },
    { t: "act", n: 2, title: "쓰는 사람이 읽는 단위로 화면을 다시 나눴어요", log: "요금과 재고는 기간으로, 처리 현황은 단계로 나누고, 위자드는 한 장으로, 개발자 말은 운영자 말로 바꿨어요." },
    { t: "h2", c: "같은 화면을 이틀 동안 세 번" },
    {
      t: "p",
      c: "부킹엔진의 요금과 재고 화면은 날짜별로 객실 재고와 상품별 요금을 보고 고치는 곳이에요. 처음 화면은 ‘무엇을 볼지’로 나뉘어 있었어요. 요금재고 탭과 판매현황 탭이 따로 있고, 객실과 상품은 툴바의 선택 상자 두 개로 골랐어요. 달력으로 보려면 같은 내용을 모달로 한 번 더 열어야 했고요. 프런트 직원 입장에서는 같은 숫자를 여러 군데서 따로 찾아야 하는 화면이었어요.",
    },
    {
      t: "p",
      c: "첫 번째로 손본 건 달력 칸이었어요. 한 칸에 객실 재고와 상품 배정이 섞여 있어서, 칸을 위아래 두 층으로 나눴어요. 위는 그날 객실의 총 재고와 판매, 실선 아래는 상품별 배정이에요. 다음 날에는 화면을 나누는 기준 자체를 바꿨어요. ‘무엇을 볼지’ 대신 ‘얼마 동안 볼지’로요. 주별을 고르면 여러 대상을 가로 7칸 표로 나란히 비교하고, 월별을 고르면 대상 하나를 달력으로 봐요. 판매현황 탭은 판매 수를 칸에 늘 보여 주면서 없앴고, 달력 모달도 본문의 월별 보기로 합쳤어요. 툴바의 선택 상자는 왼쪽의 대상 목록으로 옮기고, 칸을 누르면 오른쪽에서 상세와 편집을 모은 패널이 밀려 들어오게 했어요.",
    },
    {
      t: "p",
      c: "같은 날 한 번 더 고친 건 표기였어요. ‘잔여’와 ‘여유’는 총 재고에서 판매를 빼면 나오는 숫자라 지우고, 마감은 칸의 배경색으로만 보여 주게 했어요. 구역 제목 ‘배정 (4)’는 열 제목의 ‘배정’과 헷갈린다는 말에 ‘상품 (4)’로 바꿨어요. 열 제목과 값 행은 같은 그리드를 쓰게 해서, 글자 크기나 자릿수가 바뀌어도 줄이 어긋나지 않게 했어요. 이틀 사이 세 번 고치면서 화면은 프런트 직원이 실제로 확인하는 것, 즉 ‘이번 주 이 객실이 몇 개 팔렸지, 이 상품에 몇 개 줬지’에 맞춰졌어요.",
    },
    { t: "h2", c: "같은 숫자가 세 번 나오면, 안 맞는다고 읽어요" },
    { t: "demo", wide: true, el: <QueueDemo /> },
    {
      t: "p",
      c: "수분양의 처리 현황은 수분양 담당자가 오늘 손댈 계약을 고르는 화면이에요. 처음에는 통계 줄 두 개와 ‘상태 롤업’ 탭이 있었는데, 숫자가 안 맞는다는 반응이 나왔어요. 실제 계약 39건을 하나씩 대조해 보니 숫자는 맞았어요. 롤업 탭의 7행은 전부 통계 줄 세 항목으로 설명됐고, 같은 수가 다른 이름으로 세 번 나오니 안 맞는다고 읽힌 거였어요. 그래서 탭을 없애고, 계약 하나가 거치는 단계를 납부 확인, 이용 준비, 권리 부여(숙박권 지급), 처리 완료 네 단계로 다시 짰어요. 그동안 단계에 없던 권리 부여를 추가하자, ‘대기 없음’에 섞여 있던 5건이 그 단계로 옮겨졌어요. ‘막힌 계약’은 ‘처리 대기 계약’으로, ‘대기 없음’은 ‘처리 완료’로 이름도 바꿨어요.",
    },
    { t: "h2", c: "단계를 넘기는 위자드보다, 한 장에 다 보이게" },
    {
      t: "p",
      c: "수분양자 등록, 숙박권 발행, 정산 명세 등록, 계약 상품 초안은 처음에 [다음]을 눌러 가는 단계별 위자드였어요. 문제는 10월에 권리 부여 위자드를 손보면서 먼저 보였어요. 앞 단계에서 고른 계약이 다음 단계에서 안 보이면, 지금 무엇에 숙박권을 주는지 확인하러 다시 돌아가야 했어요. 그때는 단계를 넷에서 셋으로 줄이고 계약과 그 맥락을 한 화면에 모았는데, 11월 16일에는 아예 위자드 네 개를 모두 카드가 세로로 이어지는 한 장으로 바꿨어요. 처음부터 끝까지 무엇을 넣어야 하는지 한눈에 보이고, 검사는 저장 직전에 한 번 하고, 막힌 칸은 그 칸이 있는 카드 안에서 알려 줘요.",
    },
    {
      t: "p",
      c: "예약과 결제 상세 창도 같은 방향으로 바꿨어요. 본문 옆에 요약 칸을 따로 두는 구성이라 본문이 400px 남짓밖에 안 됐고, 옵션표를 다 보려면 가로로 밀어야 했어요. 요약 칸을 없애 세로 한 줄로 배치하고, 옵션표의 수량 네 칸은 한 칸에 모아 아홉 칸을 여섯 칸으로 줄였어요.",
    },
    { t: "h2", c: "개발자 말을 운영자 말로" },
    {
      t: "p",
      c: "위자드를 바꾼 같은 날, 화면에 남아 있던 개발 용어도 지웠어요. 빌키, PG, 스냅샷, 원장, 서버, 503 같은 말이 운영자 화면에 그대로 나오고 있었어요. 같은 사람을 명의자, 당사자로 섞어 부르던 것도 수분양자 하나로 맞췄고요. 4개 언어 문구를 함께 고쳤고, 다른 메뉴로 안내하는 말은 그 메뉴의 실제 이름을 그대로 쓰게 했어요.",
    },
    { t: "demo", wide: true, el: <WordsDemo /> },
    { t: "h2", c: "검증 목록은 번호 그대로, 다음 날엔 같은 틀로" },
    {
      t: "p",
      c: "11월 17일에는 기획의 UX 검증 목록이 번호를 달고 들어왔어요. 저는 커밋 제목에 그 번호를 그대로 적고, 계약, 수분양자, 소유 현황, 숙박권과 정산, 명의 변경 다섯 묶음으로 나눠 같은 날 반영했어요. 그리고 같은 날 그중 다섯 건을 일부 되돌렸어요. 계약 진행 단계에 ‘해결 방법’ 열을 더하고 처리 이력에 시즌 칸을 붙인 것처럼, 하나하나는 친절해 보여도 칸이 늘어 표가 오히려 읽기 어려워진 것들이에요. 쉬운 말로 바꾼 사유 문구는 남기고 늘어난 칸만 지웠어요.",
    },
    {
      t: "p",
      c: "다음 날인 11월 18일에는 틀을 하나로 맞췄어요. ‘관리자 UI 규칙’이라는 커밋 77건으로, 부킹과 수분양 화면에 같은 관리자 화면 규칙을 적용했어요. 목록이라면 상자 하나 안에 필터, 건수, 검색, 보기 설정을 한 줄로 두고, 다른 메뉴로 가는 버튼은 화면 위쪽의 더보기 메뉴로 모으고, 비었을 때와 불러오지 못했을 때는 같은 빈 화면 컴포넌트로 구분해 보여 줘요. 화면마다 생김새가 다르면 운영자는 메뉴를 옮길 때마다 처음부터 다시 배워야 하니까요.",
    },
    { t: "p", c: "화면의 틀은 맞췄어요. 그런데 틀이 맞아도, 버튼이 왜 안 눌리는지 화면에 나오지 않는 곳은 남아 있었어요." },
    { t: "act", n: 3, title: "대리예약은 날짜부터 고르면 거의 매번 막혔어요", log: "그리고 권한이 없어 숨긴 버튼은 ‘기능이 없다’로 읽혔어요." },
    { t: "h2", c: "막히는 곳마다, 막힌 이유를" },
    {
      t: "p",
      c: "11월 20일부터 24일까지는 대리예약을 다시 짰어요. 대리예약은 계약마다 쓸 수 있는 숙박권과 시즌, 하루 객실 수와 한 달 박 수 한도가 달라서, 날짜부터 고르면 거의 매번 ‘예약 불가’가 나와요. 그래서 계약을 고르기 전에는 인원, 객실, 일정 칸을 숨기고, 계약을 고르면 한도와 남은 수를 먼저 계산해 견적까지 보여 줘요. 막혔을 때는 사유를 빗금으로 이어 붙인 한 줄 대신 ‘이 날짜 예약 불가’ 아래 사유마다 한 줄씩 나눴어요.",
    },
    {
      t: "p",
      c: "숙박권이 남았는데도 막히는 건 시즌이 겹친 경우가 많아서, 쓸 수 있는 시즌을 보여 주는 안내는 같은 날 세 번 바꿨어요. 글 상자로 시작해 겹침을 빨간 캡션으로 표시해 보고, 마지막에는 시설 예약 화면의 운영 시간표처럼 날짜 축 위에 시즌 막대를 그리고 겹친 구간에 빨간 띠를 둘렀어요. 운영자가 이미 다른 메뉴에서 보던 그림을 그대로 가져와서, 새로 배울 게 없게요.",
    },
    {
      t: "p",
      c: "권한 없는 버튼도 같은 주에 다시 정했어요. 11월 21일에는 누를 수 없는 버튼을 숨기기로 정했는데, 사흘 뒤 현장에서 권한 없는 계정으로 등록 창을 다 채운 직원이 ‘등록 버튼이 어디 갔지?’ 하고 멈췄어요. 숨긴 버튼은 ‘이 기능이 없다’로 읽혀요. 그날 바로 숨기던 것을 되돌리고, 버튼은 늘 보여 주되 누르면 ‘○○ 권한 없음’과 ‘관리자에게 ○○ 권한 요청’을 띄우게 바꿨어요. 부킹과 수분양 두 모듈을 한꺼번에요.",
    },
    { t: "p", c: "막힌 대리예약과 숨긴 버튼은 같은 문제였어요. 안 되는 이유가 화면에 없었어요. 그 이유를 어디에, 몇 번 말해야 하는지는 예약 계정 칸 하나를 여러 번 고치면서 정해졌어요." },
    { t: "act", n: 4, title: "잠긴 이유를 다음 할 일로 바꿨어요", log: "같은 막힘의 안내를 11월에 두 번, 12월 페르소나 리뷰에서 한 번 더 고쳤어요." },
    { t: "h2", c: "예약 한 건이 다섯 메뉴에 걸려 있어요" },
    {
      t: "p",
      c: "기획 가이드에 적힌 대리예약은 수분양자 목록에서 고객의 계약을 고르고 예약을 시작하는 흐름이에요. 직원이 대신 접수해도 계약 자격, 숙박권, 날짜별 한도, 객실 재고 검사는 고객이 직접 예약할 때와 똑같이 적용돼요. 그리고 예약 자격은 수분양자를 등록했다고 생기지 않아요. 수분양자 상세에서 회원을 연결하고 완납이 확인돼야 켜져요. 예약 한 건이 수분양자, 계약, 숙박권 관리, 이용 정책, 객실 재고까지 다섯 메뉴의 상태에 걸려 있는 셈이에요. 설계로는 당연한 연결이지만, 이 구조를 모르는 호텔 직원에게는 ‘이게 왜 안 되지?’라는 물음만 남아요.",
    },
    {
      t: "p",
      c: "예약 계정 칸이 그런 곳이었어요. 회원이 연결되지 않은 수분양자의 계약을 고르면 이 칸이 꺼져요. 11월 20일의 화면에는 ‘연결된 회원 없음’ 한마디뿐이었어요. 왜 없는지도, 어디서 연결하는지도 화면에 없었어요. 아래는 그 칸이 커밋마다 어떻게 바뀌었는지예요.",
    },
    { t: "demo", wide: true, el: <ProxyBookingDemo /> },
    { t: "h2", c: "세 군데에서 말하던 것을 한 군데로" },
    {
      t: "p",
      c: "같은 날 칸 아래에 사유 한 줄을 적고, 칸 옆에 그 수분양자의 화면을 여는 단추를 붙이고, 같은 내용을 토스트로도 띄웠어요. 다음 날 다시 보니 같은 문장이 화면 세 군데에 나오고 있었어요. 그래서 토스트와 칸 옆 단추, 칸 아래 빨간 줄을 지우고 등록 단추 바로 위의 안내 바 하나로 모았어요. 원인이 된 칸에는 빨간 테두리만 남겼어요. 막힘이 여러 개여도 바는 한 번에 하나만 보여 줘요. 위쪽 칸의 막힘부터 보여 주고, 그게 풀리면 다음 것으로 넘어가요.",
    },
    {
      t: "p",
      c: "안내 바의 단추는 그 수분양자의 화면을 새 탭으로 열어요. 예약 등록 창은 입력한 그대로 남아 있고, 다녀오면 같은 자리의 단추가 새로고침으로 바뀌어요. 아직 처리가 안 됐으면 미반영이라고 알려 주고, 됐으면 ‘반영 완료’를 띄운 뒤 이어서 입력하게 해요. 이 화면에서는 풀 수 없는 막힘이어도 처음부터 다시 입력하지 않아도 되게요.",
    },
    { t: "h2", c: "12월, 두 페르소나로 처음부터 다시" },
    {
      t: "p",
      c: "12월에는 범위를 넓혔어요. 고치는 화면 하나만 보지 않고, 부킹과 수분양 화면 전체를 두 사람이 일하는 순서대로 처음부터 다시 따라갔어요. 프런트 직원의 자리에서는 객실 목록과 요금과 재고 표를 봤어요. 수분양 담당자의 자리에서는 수분양자 등록, 숙박권 지급, 대리예약, 명의 변경을 봤어요. 화면마다 물은 것은 같았어요. 이 사람이 여기서 멈추는가, 멈춘다면 그 답이 화면에 있는가.",
    },
    {
      t: "p",
      c: "대리예약에서는 객실 칸이 걸렸어요. 안내 바에는 예약 계정이 왜 막혔는지가 나오지만, 그 아래 객실 칸이 왜 꺼져 있는지는 나오지 않았어요. 그래서 잠긴 객실 칸 아래에 무엇을 먼저 해야 열리는지 한 줄을 적었어요. 수분양자 선택, 계약 확인, 예약 계정 확인, 투숙 기간 선택 가운데 아직 안 된 가장 앞 단계 하나만 보여 줘요. 그 단계가 풀리면 문장도 다음 할 일로 바뀌어요. 앞의 대리예약 화면에서 ‘객실 칸의 이유’ 단추가 이 수정이에요.",
    },
    {
      t: "p",
      c: "객실 칸은 그렇게 찾은 열다섯 곳 가운데 하나예요. 12월 9일 커밋 하나에 부킹 화면 일곱 곳과 수분양 화면 여덟 곳이 함께 들어 있어요. 아래는 그 가운데 여덟 곳이에요.",
    },
    { t: "demo", wide: true, el: <PersonaWalkDemo /> },
    {
      t: "p",
      c: "열다섯 곳을 지금 다시 나눠 보면 네 가지예요. 안 되는 이유가 화면에 없던 곳, 숫자와 표기의 뜻이 적혀 있지 않던 곳, 지금 무엇을 걸러서 어떤 순서로 보고 있는지 안 보이던 곳, 남은 일이 한 번에 안 보이던 곳이에요. 요금 계산이나 예약 규칙은 바꾸지 않았어요. 열다섯 곳 모두 화면에 무엇을 적고 어떤 순서로 보여 주는지를 고쳤어요. 문구는 4개 언어로 함께 넣었어요. 매뉴얼을 따로 만드는 대신, 멈추는 곳마다 그 답이 화면에 나오게 한 거예요.",
    },
    { t: "h2", c: "두 달 동안 같은 순서를 되풀이했어요" },
    {
      t: "p",
      c: "수분양 모듈의 첫 커밋은 10월 27일이에요. 그 뒤로 한 일을 순서대로 놓으면 같은 순서가 되풀이돼요. 기획 문서대로 화면을 만들고, 쓰는 사람의 순서로 다시 따라가 보고, 막히는 곳을 고쳤어요. 요금과 재고 화면은 이틀 동안 세 번, 시즌 안내는 하루에 세 번 바꿨고, 대리예약의 같은 막힘을 알리는 안내는 커밋 네 번에 걸쳐 지금 모양이 됐어요.",
    },
    { t: "facts", items: [["수분양 모듈 제 커밋, 전체 1,066 중", "1,049"], ["어드민 부킹 모듈 제 커밋, 전체 959 중", "778"], ["부킹 관리자 제 커밋, 전체 123 중", "112"], ["‘관리자 UI 규칙’ 커밋, 11월 18일", "77"]] },
    {
      t: "p",
      c: "이 화면들이 현장의 문의를 얼마나 줄였는지는 제가 가진 기록으로는 확인할 수 없어요. 커밋에 남아 있는 건 고친 순서와 고친 이유예요. 그래서 이 글도 결과 숫자 대신, 어느 화면을 왜 다시 고쳤는지를 적었어요.",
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
        ["커밋 a64ff3c1b0 · 5818266e27 (11-20) → 00e339effd (11-21)", "대리예약 막힘 안내 · 빈 칸 → 사유와 이동 단추와 토스트 → 등록 단추 위 안내 바 하나"],
        ["커밋 be08388469 (2026-12-09)", "페르소나 UX 리뷰 반영 열다섯 곳 · 부킹 일곱 곳(판매 불가 사유 · 재고 범례 · 요금 표기 · 넘어온 필터 안내 등) · 수분양 여덟 곳(객실 잠김 원인 · 취소 거절 사유 · 숙박권 지급 사유 · 명의 변경 단계 표기 · 입력 필요 N건 등)"],
        ["커밋 9496a97e3c (11-16) · ‘관리자 UI 규칙’ 커밋 77건 (11-18)", "운영자 말로 문구 정리(4개 언어) · 목록 화면 틀 통일"],
        ["커밋 9a91be978f · 765c059420 · cf669d931b · 0e6ccb0949 → bdddb66ba3 (11-20 – 24)", "대리예약 계약 먼저 · 한도 미리 계산과 견적 · 막힘 사유 한 줄씩 · 시즌 안내 → 간트"],
        ["커밋 ea87414199 (2026-11-24)", "권한 없는 버튼 숨김 폐기 · 누르면 ‘○○ 권한 없음’ 안내 · 부킹과 수분양"],
        ["커밋 ff9f2de4ec · 99a1cc97e6 · 70edce7e41 · 4f8a690e5c · d9a82f7301 → 136523a0c3", "UX 검증 다섯 묶음 반영 · 과한 수정 5건 부분 되돌림"],
      ],
    },
  ],
};
