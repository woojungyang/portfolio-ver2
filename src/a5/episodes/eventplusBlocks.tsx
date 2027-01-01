// EventPlus: the event detail screens built from one folder of blocks (event-plus-customer, read only).
// EventplusBoard: which blocks each detail page renders, taken from the pages' JSX at the author's last commit 4db51050
//   (src/pages/admin/events/*/[id] and src/pages/company/events/*/[id]; a block inside a JSX comment is not counted).
//   Titles are the ContentDefaultWrap titles in src/components/events/event, a few shortened; stage numbers are
//   EventState (src/models/event.js) and CompanyEventStates (src/models/company.js).
// EventplusSettlement: one EventSettlement block seen by the two roles. Button labels, confirm texts and toasts are the
//   ones in EventSettlement.js at 4db51050; amounts and the account are made up, and the screen says so.
import { useEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./eventplusBlocks.module.css";

type Role = "admin" | "company";
type Block = { id: string; label: string };

const SHARED: Block[] = [
  { id: "EventBasic", label: "행사 기본 정보" },
  { id: "EventStageStaff", label: "인력 섭외 및 행사장 조성" },
  { id: "EventHandiWork", label: "제작물" },
  { id: "EventMarketing", label: "케이터링 및 홍보 마케팅" },
  { id: "EventAdditional", label: "추가 행사 정보" },
  { id: "EventReference", label: "참고 행사" },
  { id: "EventCustomer", label: "고객 정보" },
  { id: "EventSummary", label: "행사 요약" },
  { id: "EventMeetingInfo", label: "미팅 정보" },
  { id: "EventMeetingRequestInfo", label: "미팅 관련 요청 내용" },
  { id: "EventEstimateConsultation", label: "상세 견적 협의" },
  { id: "EventSettlement", label: "정산" },
];
const ADMIN_ONLY: Block[] = [
  { id: "EventEstimate", label: "매칭 전 견적서 요청 여부" },
  { id: "EventToAdminMessage", label: "이벤트 플러스에게 전달사항" },
  { id: "EventAdminAdditionalInfo", label: "추가 행사 정보 입력" },
  { id: "EventBidCompanies", label: "입찰 업체" },
  { id: "EventExpectationEstimate", label: "예산 견적 정보" },
  { id: "EventCompanyComment", label: "파트너사 미팅 전 코멘트" },
  { id: "EventCompanyMeetingInfo", label: "파트너사 미팅 정보" },
  { id: "EventCompanyInfo", label: "선정 파트너 정보" },
];
const COMPANY_ONLY: Block[] = [
  { id: "EventAdditionalManager", label: "매니저의 추가 행사 정보" },
  { id: "EventMyBid", label: "나의 입찰 내용" },
  { id: "EventBeforeMeetingMyComment", label: "미팅 전 나의 코멘트" },
];

type Stage = { name: string; path: string; state: string; n: number; blocks: string[] };
const BASE = ["EventAdditional", "EventBasic", "EventHandiWork", "EventStageStaff", "EventMarketing"];
const A_REQ = [...BASE, "EventReference", "EventEstimate", "EventToAdminMessage", "EventCustomer"];
const A_DEV = [...A_REQ, "EventAdminAdditionalInfo"];
const A_BID = [...BASE, "EventEstimate", "EventToAdminMessage", "EventAdminAdditionalInfo", "EventBidCompanies", "EventSummary", "EventExpectationEstimate", "EventCustomer"];
const A_MEET = [...A_BID, "EventReference", "EventMeetingInfo", "EventMeetingRequestInfo", "EventCompanyComment", "EventCompanyMeetingInfo"];
const A_CON = [...BASE, "EventEstimate", "EventToAdminMessage", "EventAdminAdditionalInfo", "EventExpectationEstimate", "EventSummary", "EventCompanyInfo", "EventEstimateConsultation", "EventBidCompanies", "EventCustomer"];
const ADMIN: Stage[] = [
  { name: "의뢰 접수", path: "confirmed-request", state: "ConfirmedRequest", n: 1, blocks: A_REQ },
  { name: "구체화 진행", path: "processing-developed-request", state: "ProcessingDevelopedRequest", n: 10, blocks: A_DEV },
  { name: "구체화 완료", path: "confirmed-developed-request", state: "ConfirmedDevelopedRequest", n: 11, blocks: A_DEV },
  { name: "입찰 진행", path: "processing-bid", state: "ProcessingBid", n: 20, blocks: [...A_BID, "EventReference"] },
  { name: "입찰 마감", path: "completed-bid", state: "CompletedBid", n: 21, blocks: A_BID },
  { name: "미팅 진행", path: "processing-meeting", state: "ProcessingMeeting", n: 30, blocks: A_MEET },
  { name: "계약 진행", path: "processing-contract", state: "ProcessingContract", n: 40, blocks: A_CON },
  { name: "매칭 완료", path: "completed-matching", state: "CompletedMatching", n: 50, blocks: A_CON },
  { name: "정산 진행", path: "processing-settlement", state: "ProcessingSettlement", n: 60, blocks: [...A_CON, "EventSettlement"] },
  { name: "정산 완료", path: "completed-settlement", state: "CompletedSettlement", n: 61, blocks: [...A_CON, "EventSettlement"] },
];
const C_BID = [...BASE, "EventAdditionalManager", "EventReference"];
const C_MEET = [...C_BID, "EventMyBid", "EventMeetingInfo", "EventMeetingRequestInfo", "EventBeforeMeetingMyComment", "EventSummary", "EventCustomer"];
const C_CON = [...C_MEET, "EventEstimateConsultation"];
const COMPANY: Stage[] = [
  { name: "입찰 요청", path: "processing-bid", state: "ProcessingBid", n: 1, blocks: C_BID },
  { name: "입찰 완료", path: "completed-bid", state: "Bid", n: 2, blocks: [...C_BID, "EventMyBid"] },
  { name: "선정 입찰", path: "selection-bid", state: "SelectionBid", n: 3, blocks: C_MEET },
  { name: "미팅 진행", path: "processing-meeting", state: "Meeting", n: 4, blocks: C_MEET },
  { name: "계약 진행", path: "processing-contract", state: "Contract", n: 5, blocks: C_CON },
  { name: "매칭 완료", path: "completed-matching", state: "Matching", n: 6, blocks: C_CON },
  { name: "정산 진행", path: "processing-settlement", state: "Settlement", n: 7, blocks: [...C_CON, "EventSettlement"] },
  { name: "정산 완료", path: "completed-settlement", state: "CompletedSettlement", n: 8, blocks: [...C_CON, "EventSettlement"] },
];
const LIST: Record<Role, Stage[]> = { admin: ADMIN, company: COMPANY };
const ENUM: Record<Role, string> = { admin: "EventState", company: "CompanyEventStates" };
const where = (r: Role, st: Stage) => `pages/${r}/events/${st.path}/[id]`;
const page = (r: Role, st: Stage) => `pageState = ${ENUM[r]}.${st.state}  (${st.n})`;
const count = (r: Role, st: Stage) => `이 화면이 쓰는 블록 ${st.blocks.length}개`;
const ALL_WHERE = (["admin", "company"] as Role[]).flatMap((r) => LIST[r].map((st) => where(r, st)));
const ALL_PAGE = (["admin", "company"] as Role[]).flatMap((r) => LIST[r].map((st) => page(r, st)));
const ALL_COUNT = (["admin", "company"] as Role[]).flatMap((r) => LIST[r].map((st) => count(r, st)));

const GROUPS: { key: string; title: string; blocks: Block[]; only?: Role }[] = [
  { key: "both", title: "두 역할이 같이 쓰는 블록", blocks: SHARED },
  { key: "admin", title: "관리자 화면만 쓰는 블록", blocks: ADMIN_ONLY, only: "admin" },
  { key: "company", title: "파트너사 화면만 쓰는 블록", blocks: COMPANY_ONLY, only: "company" },
];

export function EventplusBoard() {
  const [role, setRole] = useState<Role>("admin");
  const [at, setAt] = useState(0);
  const st = LIST[role][at];
  const on = new Set(st.blocks);
  const pickRole = (r: Role) => {
    if (r === role) return;
    const same = LIST[r].findIndex((x) => x.name === st.name);
    setRole(r);
    setAt(same < 0 ? 0 : same);
  };

  // plays by itself while on screen: five of the admin's stages, then the partner's, then back to the admin
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["의뢰 접수", 1700], ["입찰 진행", 1700], ["미팅 진행", 1700], ["계약 진행", 1900], ["정산 진행", 2100],
    ["파트너사", 1700], ["입찰 요청", 1700], ["선정 입찰", 1700], ["정산 진행", 2300],
    ["관리자", 1500],
  ], { first: 900 });

  let k = 0;
  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>단계마다 상세 화면이 고르는 블록</span>
        <div className={e.seg} role="group" aria-label="누구의 화면인지">
          <button type="button" aria-pressed={role === "admin"} onClick={() => pickRole("admin")}>관리자</button>
          <button type="button" aria-pressed={role === "company"} onClick={() => pickRole("company")}>파트너사</button>
        </div>
      </div>

      <div className={s.stages} role="group" aria-label="행사 단계">
        {(["admin", "company"] as Role[]).map((r) => (
          <div key={r} aria-hidden={r !== role || undefined} data-n={LIST[r].length}>
            {LIST[r].map((x, i) => (
              <button key={x.path} type="button" className={s.stage} aria-pressed={r === role && i === at} tabIndex={r === role ? undefined : -1} onClick={() => setAt(i)}>
                <b>{x.name}</b>
                <small>{x.n}</small>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div className={s.where} aria-live="polite">
        <code><Held show={where(role, st)} all={ALL_WHERE} /></code>
        <code className={s.state}><Held show={page(role, st)} all={ALL_PAGE} /></code>
      </div>

      <div className={s.groups}>
        <p className={s.total}><Held show={count(role, st)} all={ALL_COUNT} /></p>
        {GROUPS.map((g) => {
          const used = g.blocks.filter((b) => on.has(b.id)).length;
          return (
            <div key={g.key} className={s.group} data-off={(g.only && g.only !== role) || undefined}>
              <p>
                <span>{g.title}</span>
                <span>{g.blocks.length}개 가운데 {used}개</span>
              </p>
              <div className={s.tiles}>
                {g.blocks.map((b) => (
                  <span key={b.id} className={s.tile} data-on={on.has(b.id) || undefined} style={{ ["--i" as string]: k++ }} title={b.id}>
                    {b.label}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className={e.note}>
        재구성한 화면이에요. 블록 목록은 제 마지막 커밋에서 각 상세 화면이 그리는 블록 그대로예요. 블록 이름은 화면에 나오는 블록 제목이고, 제목이 겹치거나 긴 것은 구별되게 고쳤어요. 단계 옆 숫자는 그 화면이 확인하는 단계 번호예요.
      </p>
    </div>
  );
}

/* ---------- one settlement block, two roles ---------- */
type Inv = "pending" | "request" | "done";
type Ask = { text: string; ok: () => void };
const RUN = {
  company: "isAdmin = false  →  파트너사 단추 두 개를 그려요",
  companyAfter: "isAdmin = false, 요청한 뒤  →  단추 없이 상태만 그려요",
  admin: "isAdmin = true  →  관리자 단추 여섯 개를 그려요",
  adminDone: "eventState = EventState.CompletedSettlement  →  관리자 단추를 그리지 않아요",
  guard: "!settlement?.attachments?.length  →  toast('계약서를 먼저 첨부해주세요.')",
  attach: "isAdmin = false  →  ModalContract 로 계약서를 올려요",
  request: "isAdmin = false  →  companyEventSettlement.mutateAsync()",
  issue: "isAdmin = true  →  state 를 EventState.CompletedSettlement 로 PATCH",
  notice: "isAdmin = true  →  adminEventSettlementNotification.mutateAsync()",
  adminAttach: "isAdmin = true  →  adminResponsibleForSettlementAttachment.mutateAsync()",
  skip: "이 데모는 정산 정보 수정 창과 사업자 정보 창을 열지 않아요",
};
type RunKey = keyof typeof RUN;

export function EventplusSettlement() {
  const [role, setRole] = useState<Role>("company");
  const [inv, setInv] = useState<Inv>("pending");
  const [file, setFile] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [toast, setToast] = useState<{ t: string; n: number } | null>(null);
  const [run, setRun] = useState<RunKey>("company");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const say = (t: string) => {
    window.clearTimeout(timer.current);
    setToast((x) => ({ t, n: (x?.n ?? 0) + 1 }));
    timer.current = window.setTimeout(() => setToast(null), 1900);
  };
  const reset = () => {
    window.clearTimeout(timer.current);
    setRole("company"); setInv("pending"); setFile(false); setAsk(null); setToast(null); setRun("company");
  };
  const pickRole = (r: Role) => {
    setRole(r); setAsk(null);
    setRun(r === "admin" ? (inv === "done" ? "adminDone" : "admin") : inv === "pending" ? "company" : "companyAfter");
  };

  // the partner asks without a contract, attaches one, asks; the admin issues; the partner looks again
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["처음으로", 900], ["세금계산서 요청", 2100], ["계약서 첨부", 1500], ["세금계산서 요청", 1300], ["확인", 2300],
    ["관리자", 1700], ["세금 계산서 발급 완료", 1300], ["확인", 2500], ["파트너사", 2400],
  ], { first: 900 });

  const label = inv === "pending" ? "대기" : inv === "request" ? "세금계산서 요청" : role === "admin" ? "완료" : "세금계산서 발급 완료";
  const companyRow = role === "company" && inv === "pending";
  const adminRow = role === "admin" && inv !== "done";

  const requestInvoice = () => {
    if (!file) { say("계약서를 먼저 첨부해주세요."); setRun("guard"); return; }
    setAsk({ text: "세금계산서를 요청할까요?", ok: () => { setInv("request"); say("세금 계산서 요청 완료"); setRun("request"); } });
  };
  const issueInvoice = () =>
    setAsk({ text: "세금계산서 발급을 완료로 처리할까요?", ok: () => { setInv("done"); say("세금 계산서 발급 완료"); setRun("issue"); } });

  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>정산 블록 하나를 두 역할로</span>
        <div className={s.headTools}>
          <div className={e.seg} role="group" aria-label="누구로 볼지">
            <button type="button" aria-pressed={role === "company"} onClick={() => pickRole("company")}>파트너사</button>
            <button type="button" aria-pressed={role === "admin"} onClick={() => pickRole("admin")}>관리자</button>
          </div>
          <button type="button" className={e.btnGhost} onClick={reset}>처음으로</button>
        </div>
      </div>

      <div className={s.card} data-stage="">
        <div className={s.cardHead}>
          <b>정산</b>
          <span className={s.status} data-k={inv}><Held className={s.statusTag} show={label} all={["대기", "세금계산서 요청", "완료", "세금계산서 발급 완료"]} /></span>
        </div>
        <dl className={s.rows}>
          <div><dt>정산 견적</dt><dd>5,500,000원</dd></div>
          <div><dt>정산 금액</dt><dd>5,000,000원</dd></div>
          <div><dt>계좌 정보</dt><dd>가상은행 000-00-000000</dd></div>
          <div>
            <dt>계약서 파일</dt>
            <dd><span className={s.file} data-on={file || undefined} aria-hidden={!file || undefined}>계약서.pdf</span></dd>
          </div>
        </dl>
        <div className={s.acts}>
          <div aria-hidden={!companyRow || undefined}>
            <button type="button" className={s.btn} tabIndex={companyRow ? undefined : -1} onClick={() => { setFile(true); setRun("attach"); }}>계약서 첨부</button>
            <button type="button" className={s.btn} data-main="" tabIndex={companyRow ? undefined : -1} onClick={requestInvoice}>세금계산서 요청</button>
          </div>
          <div aria-hidden={!adminRow || undefined}>
            <button type="button" className={s.btn} tabIndex={adminRow ? undefined : -1} onClick={() => { setFile(true); say("계약서 첨부 완료"); setRun("adminAttach"); }}>계약서 첨부</button>
            <button type="button" className={s.btn} tabIndex={adminRow ? undefined : -1} onClick={() => setRun("skip")}>정산 정보 수정</button>
            <button type="button" className={s.btn} tabIndex={adminRow ? undefined : -1} onClick={() => setAsk({ text: "계약서 첨부 요청을 알림으로 보낼까요?", ok: () => { say("계약서 첨부 알림 요청 완료"); setRun("notice"); } })}>계약서 첨부 요청</button>
            <button type="button" className={s.btn} tabIndex={adminRow ? undefined : -1} onClick={() => setAsk({ text: "아래 정보로 정산 요청을 할까요?", ok: () => { say("정산정보 요청 알림 완료"); setRun("notice"); } })}>정산 요청 알림</button>
            <button type="button" className={s.btn} tabIndex={adminRow ? undefined : -1} onClick={() => setRun("skip")}>사업자 정보</button>
            <button type="button" className={s.btn} data-main="" tabIndex={adminRow ? undefined : -1} onClick={issueInvoice}>세금 계산서 발급 완료</button>
          </div>
        </div>

        {ask && (
          <div className={s.ask} role="dialog" aria-label="확인">
            <div className={s.askBox}>
              <p>{ask.text}</p>
              <div>
                <button type="button" className={s.btn} onClick={() => setAsk(null)}>취소</button>
                <button type="button" className={s.btn} data-main="" onClick={() => { const ok = ask.ok; setAsk(null); ok(); }}>확인</button>
              </div>
            </div>
          </div>
        )}
        {toast && <p key={toast.n} className={s.toast} role="status">{toast.t}</p>}
      </div>

      <div className={s.run} aria-live="polite"><Held show={RUN[run]} all={Object.values(RUN)} /></div>

      <p className={e.note}>
        재구성한 화면이에요. 금액과 계좌는 가상이에요. 단추 이름과 문구는 EventSettlement.js 그대로예요. 실제 화면에서는 계약서 첨부가 파일 창을 거치고, 관리자가 발급 완료를 누르면 정산 완료 목록으로 이동해요. 알림 단추 옆의 종 아이콘은 뺐어요.
      </p>
    </div>
  );
}
