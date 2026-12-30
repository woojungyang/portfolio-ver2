// ref-clone: a personal Claude Code skill (~/.claude/skills/ref-clone, 2026-11-12 – 13), not part of the
// company design-system repo. Quoted from SKILL.md (post-mortem, hard rules), scripts/ui-gate.sh (Stop hook),
// scripts/verify.sh, scripts/audit.cjs, references/DS-DECISION.md and REVIEWER-PROMPT.md.
// The client of the run it came from is not named. Candidate cards in the demo are placeholders.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

type Kit = { k: string; name: string; count: string; look: "dash" | "detail" | "table" | "rows" | "phone"; cov: [string, string][]; feat: string };
const BO: Kit[] = [
  { k: "A", name: "Effix — CRM Dashboard", count: "이미지 5 · 제품 화면 3", look: "dash", feat: "3열 위젯 대시보드, 밀도 중간. 흰 바탕에 딥 틸 버튼.", cov: [["y", "홈: KPI 카드 + 할 일 + 최근 활동"], ["y", "탭 + 검색 + Export 테이블"], ["y", "사이드바, 모바일 레이아웃"], ["p", "결제 기록: 표는 직접 구성"], ["n", "마스터-디테일, 폼, 모달, 로그인"]] },
  { k: "B", name: "Vittori — Hotel Management", count: "샷 2개 · 제품 화면 2", look: "table", feat: "메뉴 그룹 구조가 가장 비슷함. 얇은 보더 카드, 네이비 단색.", cov: [["y", "호텔 KPI 4개"], ["y", "오늘 예약 테이블, 상태 배지"], ["y", "그룹 사이드바, 직원 화면"], ["p", "경고 칩: 알림 배지 참고용"], ["n", "마스터-디테일, 폼, 모달, 모바일"]] },
  { k: "C", name: "Innex — Hotel Guest Detail", count: "이미지 7 · 제품 화면 2", look: "detail", feat: "목록 위로 흰 슬라이드 패널, 그 안을 2열로. 밀도 높음.", cov: [["y", "결제 상세 패널, 예약 정보"], ["y", "결제 이력 타임라인"], ["y", "청구 항목 표, 탭, 하단 CTA"], ["p", "왼쪽 목록은 일부만 보임"], ["n", "KPI, 필터 테이블, 모바일"]] },
  { k: "D", name: "Leads CRM — Sales Performance", count: "이미지 6 · 제품 화면 2", look: "table", feat: "KPI 띠 아래 전부 테이블. 다섯 중 가장 촘촘함.", cov: [["y", "9열 고밀도 테이블, 상태 배지"], ["y", "탭 필터 + 검색 + 추가 버튼"], ["y", "여러 행 선택 시 일괄 작업 바"], ["p", "프로필 패널이 기울어진 컷"], ["n", "폼, 모달, 모바일"]] },
  { k: "E", name: "Skytix — Airline Booking", count: "이미지 9 · 정면 화면 4", look: "rows", feat: "행마다 카드인 목록. 웜그레이 바탕에 골드와 블랙.", cov: [["y", "홈: KPI 3개 + 차트 + 결제 내역"], ["y", "예약 목록: 필터 칩, 페이지네이션"], ["y", "왼쪽 필터 패널"], ["p", "결제 메뉴는 있고 상세는 없음"], ["n", "폼, 모달, 모바일"]] },
];
const APP: Kit[] = [
  { k: "F", name: "Railify — Train Booking App UI Kit", count: "이미지 27 · 키트 265+ 화면", look: "phone", feat: "265개 넘는 화면이 한 시스템. 일관성이 가장 높음.", cov: [["y", "조회 폼, 정보 입력 폼"], ["y", "결제 수단, 요금 상세"], ["y", "PIN 키패드 → 도어 PIN"], ["y", "E-티켓 QR → 객실 키 카드"], ["p", "약관, 에러 화면은 부품만"]] },
  { k: "G", name: "Home Care Booking App", count: "이미지 6 · 정면 화면 4", look: "phone", feat: "둥근 흰 카드를 쌓은 구조, 밀도 낮음.", cov: [["y", "단계 표시 2/3"], ["y", "날짜 칩, 수량 스테퍼"], ["y", "하단 고정 합계 + CTA"], ["p", "예약 요약 카드"], ["n", "결제 시트, 완료, 키 카드"]] },
  { k: "H", name: "Checkout & Payment Flow", count: "샷 2개 · 정면 화면 5", look: "phone", feat: "얇은 구분선 리스트만 쓰는 미니멀 스타일.", cov: [["y", "결제 수단 라디오"], ["y", "요금 내역 표"], ["y", "완료 화면"], ["p", "정보 수정 행"], ["n", "키 카드, 약관, 조회 폼"]] },
  { k: "I", name: "Flexra — Class Booking UI Kit", count: "이미지 6 · 정면 화면 12", look: "phone", feat: "블랙 바탕에 라임 포인트, 사진 카드가 많음.", cov: [["y", "QR 패스 → 객실 키 카드"], ["y", "옵션 카드 선택"], ["y", "예약 내역 탭"], ["p", "결제는 구독 버튼뿐"], ["n", "완료, 약관, 정보 입력 폼"]] },
  { k: "J", name: "Hotel & Resort Reservation UI Kit", count: "이미지 3 · 정면 화면 3", look: "phone", feat: "리조트 느낌은 가장 강하지만 화면이 3장뿐.", cov: [["y", "예약 요약 → 체크인 확인"], ["y", "요금 내역"], ["p", "호텔 상세 탭"], ["n", "폼, 결제 시트, 키 카드, 완료"]] },
];
const MARK: Record<string, string> = { y: "✓", p: "△", n: "✗" };
/* what the agent kept returning before the board (SKILL.md post-mortem: Nexus / Meetalo); round order is illustrative */
const AGENT = ["Nexus CRM", "Meetalo", "Nexus CRM", "Meetalo", "Nexus CRM", "Meetalo"];

function Thumb({ look }: { look: Kit["look"] }) {
  return <div className={d.rbThumb} data-look={look} aria-hidden="true"><i /><i /><i /><i /></div>;
}
function AgentPanel() {
  const [n, setN] = useState(2);
  return (
    <div className={d.rbAgent} data-ui="">
      <p className={d.pbHead}>시안 작업 기록</p>
      <ol className={d.rbLog}>
        {AGENT.slice(0, n).map((r, i) => (
          <li key={i}>
            <span>{i + 1}차</span>
            <div><b>에이전트: “{r}”{r.endsWith("CRM") ? "을" : "를"} 레퍼런스로 시안을 만들었어요.</b><em>반려 · AI 가 만든 티가 나요</em></div>
          </li>
        ))}
      </ol>
      <button type="button" className={d.pbSubmit} disabled={n >= AGENT.length} onClick={() => setN(n + 1)}>{n >= AGENT.length ? "하루가 지났어요" : "다시 골라 줘"}</button>
    </div>
  );
}
function BoardPanel() {
  const [tab, setTab] = useState<"bo" | "app">("bo");
  const [pick, setPick] = useState<{ bo?: string; app?: string }>({});
  const [open, setOpen] = useState<string | null>("A");
  const [stage, setStage] = useState<"pick" | "build">("pick");
  const list = tab === "bo" ? BO : APP;
  if (stage === "build" && pick.bo && pick.app) return <BuildPanel bo={pick.bo} app={pick.app} back={() => setStage("pick")} />;
  return (
    <div className={d.rbBoard} data-ui="">
      <p className={d.pbHead}>셀프 체크인 · 레퍼런스 후보</p>
      <p className={d.rbNote}>백오피스 5개(A–E), 고객 웹앱 5개(F–J). 각각 하나씩 골라 주시면 그 키트를 기준으로 시작합니다. 이전에 썼던 Nexus CRM, Meetalo 는 뺐습니다. ✓ 화면에 그대로 있음 · △ 비슷한 부품만 · ✗ 없음</p>
      <div className={d.rbTabs} role="tablist">
        <button type="button" role="tab" aria-selected={tab === "bo"} onClick={() => { setTab("bo"); setOpen("A"); }}>백오피스 · PC 1440 {pick.bo && <b>{pick.bo}</b>}</button>
        <button type="button" role="tab" aria-selected={tab === "app"} onClick={() => { setTab("app"); setOpen("F"); }}>고객 웹앱 · 모바일 390 {pick.app && <b>{pick.app}</b>}</button>
      </div>
      <ul className={d.rbCards}>
        {list.map((c) => {
          const on = pick[tab] === c.k;
          const y = c.cov.filter((x) => x[0] === "y").length;
          return (
            <li key={c.k} data-on={on || undefined} data-open={open === c.k || undefined}>
              <button type="button" className={d.rbRow} onClick={() => setOpen(open === c.k ? null : c.k)} aria-expanded={open === c.k}>
                <span className={d.rbLetter}>{c.k}</span>
                <Thumb look={c.look} />
                <span className={d.rbMeta}><b>{c.name}</b><small>{c.count} · ✓ {y}/{c.cov.length}</small></span>
              </button>
              {open === c.k && (
                <div className={d.rbBody}>
                  <ul>{c.cov.map(([m, t]) => <li key={t} data-m={m}><i>{MARK[m]}</i>{t}</li>)}</ul>
                  <p>{c.feat}</p>
                  <button type="button" className={d.rbPick} onClick={() => setPick({ ...pick, [tab]: c.k })}>{on ? "골랐어요" : `${c.k} 로 정하기`}</button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className={d.rbFoot}>
        {pick.bo && pick.app
          ? `백오피스 ${pick.bo}, 웹앱 ${pick.app}. 실제로는 A 와 C(같은 스튜디오라 이어 붙임), F 를 골랐어요.`
          : "에이전트가 묻는 건 이것 하나예요. “백오피스 하나, 웹앱 하나 골라 주세요.”"}
      </p>
      {pick.bo && pick.app && (
        <button type="button" className={d.rbPick} onClick={() => setStage("build")}>이 두 키트로 만들기 →</button>
      )}
    </div>
  );
}
/* what happens after the pick: SKILL.md steps 3-5, verify.sh, audit.cjs and the ui-gate.sh Stop hook. The run itself is illustrative. */
type Try = "claim" | "verify" | "edit";
const TRIES: { k: Try; label: string }[] = [
  { k: "claim", label: "검증 없이 ‘다 했습니다’" },
  { k: "verify", label: "verify.sh 돌리고 끝내기" },
  { k: "edit", label: "검증 뒤 CSS 한 줄 고치고 끝내기" },
];
const GATE: Record<Try, { ok: boolean; lines: [string, string][] }> = {
  claim: { ok: false, lines: [["$", "Stop 훅 실행"], ["✗", "verify/score.json 이 없어요"], ["→", "턴을 끝낼 수 없어요. verify.sh 부터 돌려야 해요."]] },
  verify: {
    ok: true,
    lines: [
      ["$", "verify.sh"],
      ["✓", "Playwright 로 1440px, 390px 실제 뷰포트에서 렌더"],
      ["✓", "화면마다 레퍼런스와 렌더를 나란히 붙인 비교 이미지"],
      ["✓", "audit: doctype 1개, 끝이 </html>"],
      ["✓", "audit: hover 는 (hover: hover) 안에만"],
      ["✓", "audit: 네이티브 select 없음, 입력 글자 16px 이상"],
      ["✓", "audit: 터치 영역, 체크박스 왼쪽 끝, 그리드 아랫줄 정렬"],
      ["✓", "score.json 기록 (generator: ref-clone/verify.sh)"],
      ["$", "Stop 훅 실행"],
      ["✓", "만든 주체, 이미지 해시, 빌드 파일 해시 일치"],
      ["→", "턴을 끝내도 돼요."],
    ],
  },
  edit: { ok: false, lines: [["$", "Stop 훅 실행"], ["✓", "score.json 은 verify.sh 가 만든 것"], ["✗", "검증 뒤에 css 가 바뀌었어요 (빌드 파일 해시 불일치)"], ["→", "다시 verify.sh 를 돌려야 끝낼 수 있어요."]] },
};
/* the same spec content (check-in list / guest form) drawn in each kit's look, simplified from the board's "성격" lines */
const LOOK: Record<string, { bg: string; ink: string; acc: string; card: string; r: number; line?: boolean; dense?: boolean; panel?: boolean; rows?: boolean }> = {
  A: { bg: "#ffffff", ink: "#1b2a2f", acc: "#0f5c63", card: "#f3f6f6", r: 8 },
  B: { bg: "#f7f8fb", ink: "#1b2340", acc: "#1b2a5e", card: "#ffffff", r: 4, line: true },
  C: { bg: "#eef0f3", ink: "#1d2230", acc: "#2f6df6", card: "#ffffff", r: 6, panel: true, dense: true },
  D: { bg: "#ffffff", ink: "#15171c", acc: "#5b5bd6", card: "#f4f4f7", r: 4, dense: true },
  E: { bg: "#f1eee9", ink: "#141414", acc: "#b8913a", card: "#ffffff", r: 10, rows: true },
  F: { bg: "#ffffff", ink: "#111827", acc: "#2563eb", card: "#f3f4f6", r: 10 },
  G: { bg: "#f4f5f7", ink: "#1f2937", acc: "#16a34a", card: "#ffffff", r: 18 },
  H: { bg: "#ffffff", ink: "#111111", acc: "#111111", card: "#ffffff", r: 0, line: true },
  I: { bg: "#0d0d0d", ink: "#f5f5f5", acc: "#c6f432", card: "#1c1c1c", r: 14 },
  J: { bg: "#f6f1ea", ink: "#2b2118", acc: "#8a5a2b", card: "#ffffff", r: 12 },
};
function Preview({ k, app }: { k: string; app?: boolean }) {
  const L = LOOK[k];
  const cell = { background: L.card, borderRadius: L.r, border: L.line ? `1px solid ${L.ink}22` : "0" };
  if (app)
    return (
      <div className={d.rbPrev} data-app="" style={{ background: L.bg, color: L.ink }} aria-label={`${k} 생김새로 그린 체크인 정보 입력 화면`}>
        <b style={{ fontSize: 9 }}>투숙객 정보</b>
        {["이름", "휴대폰", "차량 번호"].map((t) => (
          <span key={t} style={{ ...cell, display: "block", padding: "4px 6px", fontSize: 7, borderBottom: L.line ? `1px solid ${L.ink}55` : undefined, borderRadius: L.line ? 0 : L.r }}>{t}</span>
        ))}
        <i style={{ background: L.acc, borderRadius: L.r, color: L.bg, fontSize: 7, fontStyle: "normal", textAlign: "center", padding: "4px 0", marginTop: "auto" }}>다음</i>
      </div>
    );
  return (
    <div className={d.rbPrev} style={{ background: L.bg, color: L.ink }} aria-label={`${k} 생김새로 그린 체크인 목록 화면`}>
      <div style={{ display: "flex", gap: 4 }}>
        <i style={{ width: 22, alignSelf: "stretch", background: L.acc, borderRadius: L.r / 2 }} />
        <div style={{ flex: 1, display: "grid", gap: L.dense ? 2 : 4 }}>
          <b style={{ fontSize: 8 }}>오늘 체크인</b>
          {!L.dense && !L.rows && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 3 }}>
              {[12, 4, 2].map((n, i) => <span key={i} style={{ ...cell, padding: 3, fontSize: 8, fontWeight: 700 }}>{n}</span>)}
            </div>
          )}
          {Array.from({ length: L.dense ? 6 : 3 }, (_, i) => (
            <span key={i} style={{ ...(L.rows ? cell : { borderBottom: `1px solid ${L.ink}1f` }), display: "flex", justifyContent: "space-between", padding: L.rows ? "4px 5px" : "2px 0", fontSize: 6.5 }}>
              <em style={{ fontStyle: "normal" }}>{["101호", "204호", "305호", "402호", "507호", "610호"][i]}</em>
              <em style={{ fontStyle: "normal", color: L.acc, fontWeight: 700 }}>{i % 2 ? "대기" : "완료"}</em>
            </span>
          ))}
        </div>
        {L.panel && <div style={{ ...cell, width: "42%", padding: 4, fontSize: 6.5, boxShadow: "-4px 0 10px rgba(0,0,0,.08)" }}><b>결제 상세</b><br />객실, 결제 이력</div>}
      </div>
    </div>
  );
}
function BuildPanel({ bo, app, back }: { bo: string; app: string; back: () => void }) {
  const [t, setT] = useState<Try | null>(null);
  const kit = (k: string) => [...BO, ...APP].find((x) => x.k === k) as Kit;
  const g = t ? GATE[t] : null;
  return (
    <div className={d.rbBoard} data-ui="">
      <p className={d.pbHead}>고른 뒤 · 키트 {bo}, {app} 기준으로 만들기</p>
      <ol className={d.rbFlow}>
        {[[bo, "백오피스 PC 1440"], [app, "고객 웹앱 모바일 390"]].map(([k, where]) => (
          <li key={k}>
            <span className={d.rbFlowBox}><small>요구 화면</small><b>내용, 상태</b></span>
            <span aria-hidden="true">+</span>
            <span className={d.rbFlowBox}><Thumb look={kit(k).look} /><b>{k} 생김새</b></span>
            <span aria-hidden="true">→</span>
            <span className={d.rbFlowBox} data-out=""><small>{where}</small><Preview k={k} app={k === app} /></span>
          </li>
        ))}
      </ol>
      <p className={d.rbNote}>같은 내용이라도 고른 키트에 따라 결과가 달라져요. 다시 골라서 비교해 보세요(색과 구성은 보드의 성격 설명을 단순하게 그린 거예요). 내용과 상태는 기획 캡처에서, 생김새는 고른 키트에서만 가져와요. 두 키트를 섞지 않아요. 그다음은 ‘다 했다’는 말 대신 검증 스크립트와 Stop 훅이 판단해요. 아래에서 턴을 끝내 보세요.</p>
      <div className={d.rbTries} role="group" aria-label="턴 끝내기 시도">
        {TRIES.map((x) => (
          <button type="button" key={x.k} aria-pressed={t === x.k} onClick={() => setT(x.k)}>{x.label}</button>
        ))}
      </div>
      {g && (
        <ol className={d.rbGate} key={t} data-ok={g.ok || undefined} aria-live="polite">
          {g.lines.map(([m, txt], i) => (
            <li key={i} data-m={m} style={{ animationDelay: `${i * 90}ms` }}><i>{m}</i>{txt}</li>
          ))}
        </ol>
      )}
      <button type="button" className={d.rbBack} onClick={back}>← 다시 고르기</button>
    </div>
  );
}
function PickDemo() {
  return (
    <div className={d.fs}>
      <p className={d.pbHint}>왼쪽은 에이전트가 레퍼런스까지 고르던 때, 오른쪽은 실제로 만든 후보 보드예요. 후보를 열어 ✓△✗ 를 보고 하나씩 골라 보세요.</p>
      <div className={d.rbGrid}>
        <section>
          <p className={d.pbTag}>이전 · 에이전트가 고름</p>
          <AgentPanel />
          <p className={d.pbNote} data-bad="">고를 때마다 같은 두 키트로 돌아갔고, 결과는 매번 반려됐어요.</p>
        </section>
        <section>
          <p className={d.pbTag} data-after="">이후 · 보드에서 사람이 고름</p>
          <BoardPanel />
        </section>
      </div>
      <p className={d.rbCredit}>키트 이름과 화면 수, ✓△✗ 항목은 실제 보드 그대로예요. 썸네일은 원본 이미지 대신 각 키트의 구성을 단순하게 그린 거예요. 고객사와 디자이너 이름은 뺐어요.</p>
    </div>
  );
}

export const refclone: Episode = {
  slug: "refclone",
  company: "개인 작업 도구",
  name: "ref-clone (Claude Code 스킬)",
  period: "2026.11",
  title: ["에이전트에게 시안을 맡기면", "늘 같은 두 개가 나왔다"],
  crew: "1명 (스킬 설계 · 스크립트 · 검증 도구)",
  share: "100%",
  stack: ["Claude Code 스킬", "Stop 훅", "Playwright", "bash", "Node", "공개 디자인 시스템 11종 소스"],
  intro: [
    "‘AI 가 만든 티가 나요.’ 호텔 셀프 체크인 화면 시안이 이 한 줄로 하루 종일 반려됐어요.",
    "디자인 시스템의 /ds-make 는 이미 있는 기준 패턴(목록, 분할 목록, 탭)을 복제해서 화면을 만들어요. 그날 만들 화면은 관리 콘솔과 투숙객용 앱이었는데, 시스템에 비슷한 패턴이 하나도 없었어요. 그래서 레퍼런스 찾기부터 에이전트에게 맡겼어요.",
    "이 글은 그 하루를 어떻게 빠져나왔는지, 그리고 그 방법을 제 작업용 스킬 ref-clone 으로 굳힌 기록이에요. 회사 저장소가 아니라 제 작업 과정에 붙인 도구예요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "에이전트는 늘 같은 두 시안으로 돌아갔어요", log: "레퍼런스를 고르는 일까지 에이전트에게 맡겼을 때예요." },
    { t: "h2", c: "다시 골라 달라고 해도 같은 키트였어요" },
    {
      t: "p",
      c: "반려될 때마다 ‘다른 레퍼런스로 다시’라고 했어요. 에이전트는 매번 새로 고른다고 답했지만, 결과를 보면 Nexus CRM 과 Meetalo 두 키트를 번갈아 가져오고 있었어요. 모델이 가장 흔하게 본 모양을 고르니, 몇 번을 다시 해도 결과가 비슷했어요. 화면을 고칠수록 ‘AI 티’라는 반려 사유는 그대로 남았어요.",
    },
    {
      t: "p",
      c: "그래서 순서를 바꿨어요. 에이전트가 고르지 않고, 후보만 모아 오게 했어요. 아래 데모 왼쪽이 이전 방식, 오른쪽이 실제로 만든 후보 보드예요. 키트를 두 개 고른 다음 ‘이 두 키트로 만들기’를 누르면, 그 뒤에 스킬이 무엇을 하는지 이어서 볼 수 있어요.",
    },
    { t: "demo", wide: true, el: <PickDemo /> },
    { t: "act", n: 2, title: "고르는 일만 사람에게 돌려줬어요", log: "후보를 모으고, 보드로 보여 주고, 고른 키트 하나만 그대로 따라 그리기까지." },
    { t: "h2", c: "1. 요구 화면부터 번호를 매겼어요" },
    {
      t: "p",
      c: "키트를 비교하려면 무엇과 비교할지가 먼저 있어야 했어요. 기획 캡처를 모두 열어 화면과 상태를 기획서 번호 그대로(예: 1.4.2) 적었어요. 빈 상태, 입력 중, 오류, 로딩, 바텀시트, 토스트, 실패, 빈 목록까지요. 이 목록이 후보 보드의 ✓△✗ 기준이 되고, 마지막에는 빠진 상태가 없는지 대조하는 체크리스트가 돼요.",
    },
    { t: "h2", c: "2. 키트는 사업 분야가 아니라 제품 종류로 찾았어요" },
    {
      t: "p",
      c: "‘호텔’로 찾으면 호텔 사진이 큰 랜딩 페이지만 나와요. 필요한 건 표와 필터가 있는 관리 화면, 폼과 결제가 있는 앱 화면이었어요. 그래서 ‘관리자 대시보드 키트’, ‘예약 앱 키트’, ‘체크인 앱’처럼 제품 종류로 검색했어요. 검색 스크립트가 후보 이미지 40장 정도를 모으면, 별도 에이전트가 그걸 다 열어 보고 다섯 개로 줄였어요. 이미지 40장을 메인 대화에 올리지 않으려고 나눈 거예요.",
    },
    {
      t: "code",
      title: "find-kits.sh 호출 (SKILL.md 2단계)",
      src: "~/.claude/skills/ref-clone · 2026-11-13",
      lines: [
        { t: "PER_QUERY=10 PARALLEL=3 find-kits.sh refs-bo \\" },
        { t: "  \"admin dashboard ui kit\" \"saas admin panel\" \"booking management dashboard\"", m: "hit" },
        { t: "PER_QUERY=10 PARALLEL=2 find-kits.sh refs-app \\" },
        { t: "  \"booking app ui kit\" \"check in app\" \"payment checkout app\"", m: "hit" },
        { t: "" },
        { t: "# PARALLEL 은 3 이하. 10 이상이면 모든 샷에 사람 확인 페이지가 돌아와 후보가 0개가 돼요.", m: "add" },
        { t: "# 후보가 적으면 확인 페이지가 저장된 샷을 지우고 60초 뒤 PARALLEL=1 로 다시.", m: "add" },
      ],
      cap: "처음엔 병렬을 크게 걸었다가 후보 0개를 받았어요. 아래 두 줄은 그 뒤에 넣은 거예요.",
    },
    { t: "h2", c: "3. 보드 한 장, 질문 하나" },
    {
      t: "p",
      c: "제품마다 시각적으로 서로 다른 후보 다섯 개를 한 장에 모았어요. 후보마다 실제 화면 3–4장, 화면 수, 1번 목록 대비 ✓/△/✗, 성격 두 줄(골격, 밀도, 색, 대표 부품)을 붙였어요. 목업 사진이 아니라 정면으로 그린 실제 화면 수로 판단했어요. 앞 라운드에서 썼던 키트는 뺐어요. 같은 키트가 또 나오면 사람은 바로 알아채거든요. 에이전트가 묻는 건 하나뿐이에요. “백오피스 하나, 앱 하나 골라 주세요.”",
    },
    { t: "h2", c: "4. 고른 키트 하나를 그대로 따라 그렸어요" },
    {
      t: "steps",
      items: [
        ["화면 짝 맞추기", "요구 화면마다 키트에서 가장 가까운 화면을 짝지어요. 긴 키트 시트는 잘라서 목록 파일로 색인했어요."],
        ["내용은 기획, 생김새는 키트", "기획 캡처에서는 문구와 상태만 가져오고, 레이아웃과 부품 모양은 키트에서만 가져와요. 두 키트를 섞지 않아요. 같은 스튜디오의 A 와 C 는 이어 붙여도 어긋나지 않아서 콘솔에 함께 썼어요."],
        ["색은 픽셀에서", "색 값은 짐작하지 않고 Playwright 로 키트 이미지의 픽셀을 읽어 토큰으로 만들었어요. :root 밖에는 hex 를 쓰지 않아요."],
        ["키트에 없는 화면은 표시", "키트가 그리지 않은 화면은 그 키트의 토큰으로 만들고, ‘derived’ 목록에 따로 적어 보고해요."],
      ],
    },
    { t: "h2", c: "5. 키트에 없는 결정은 디자인 시스템 11종의 소스로" },
    {
      t: "p",
      c: "버튼 높이, 셀렉트, 표, 필터처럼 키트 이미지만으로는 정할 수 없는 값이 있었어요. 여기를 감으로 정하면 다시 ‘AI 티’가 나요. Ant, Carbon, Atlassian, Primer, Polaris, Fluent, Radix, Mantine, Chakra 등 11종의 npm 패키지를 받아 실제 값을 파일과 줄 번호까지 읽고, 결정을 문서 하나에 한 번만 내렸어요. 그 뒤로 ‘왜 이 값이냐’는 질문에 결정 번호로 답할 수 있었어요.",
    },
    {
      t: "facts",
      items: [
        ["D1 컨트롤 높이 (Ant, Radix, Chakra, Carbon)", "24 / 32 / 40 / 48"],
        ["D6 표 (Ant, Carbon, Polaris)", "행 40 / 48 / 56, 본문만 스크롤"],
        ["D8 필터 (Polaris IndexFilters, Primer, Atlassian)", "적용 칩 + 점선 ‘필터 추가’"],
        ["D5 셀렉트 (Ant, Atlassian, Primer, Carbon)", "옵션 32px, 6.5줄 뒤 스크롤, 네이티브 금지"],
      ],
    },
    {
      t: "p",
      c: "폼 규칙도 따로 문서로 만들었어요. 라벨은 필드 위, 메시지는 한 줄(도움말 또는 오류), 오류는 첫 blur 뒤부터, 필수 값이 다 차기 전엔 제출 버튼 비활성, 모바일 입력은 16px 이상이라 iOS 가 확대하지 않게. 지우기 버튼은 필드 안에만 두고, 누를 때 키보드가 내려가지 않게 pointerdown 에서 기본 동작을 막아요.",
    },
    { t: "act", n: 3, title: "키트를 골랐는데도, 결함은 사용자가 찾아냈어요", log: "‘AI 티’ 반려는 멈췄어요. 대신 정렬과 구조 결함이 하나씩 나왔어요." },
    { t: "h2", c: "통과라고 보고한 화면에서 나온 것들" },
    {
      t: "causes",
      items: [
        <><b>페이지가 통째로 두 번 들어갔어요.</b> 스크립트로 HTML 을 자르고 붙이다 rfind() 가 -1 을 돌려줬고, 문서 전체가 복제된 채로 배포됐어요. id 가 겹쳐서 ‘모두 동의 → 다음’ 흐름이 깨졌어요.</>,
        <><b>사용자가 눈으로 결함을 하나씩 짚었어요.</b> 열마다 다른 아랫줄 높이, 아래 행보다 들여 쓴 ‘모두 동의’, 필드 밖으로 나간 × 버튼. 제가 ‘확인했다’고 보고한 화면이었어요.</>,
        <><b>“바뀐 게 없는데?”</b> 고친 걸 모아서 한 번에 올리려고 들고 있는 동안, 사용자는 같은 주소를 다시 열어 보고 아무것도 안 했다고 읽었어요.</>,
        <><b>‘통일’이라고 했는데 한 곳만 고쳤어요.</b> 같은 요소가 다른 화면에 그대로 남아 있었어요.</>,
      ],
    },
    {
      t: "p",
      c: "네 가지 모두 원인이 같았어요. 완료 판단을 에이전트의 말에 맡겼다는 거예요. 그래서 판단을 말이 아니라 측정으로 바꾸고, 측정을 통과하지 않으면 턴을 끝낼 수 없게 했어요.",
    },
    { t: "h2", c: "6. 측정은 스크립트만 해요" },
    {
      t: "steps",
      items: [
        ["verify.sh", "Playwright 로 실제 뷰포트(1440, 390)에서 렌더하고, 화면마다 키트와 렌더를 나란히 붙인 비교 이미지를 만들어요. 페이지 에러, 콘솔 에러, doctype 이 둘 이상인 문서는 바로 실패예요. 이어서 DOM 스타일을 재요. Chrome 의 --window-size 는 500px 아래로 줄지 않아 390px 화면이 잘려 나왔고, 그 뒤로 Playwright 뷰포트로 바꿨어요."],
        ["audit.cjs", "사용자가 짚었던 결함을 규칙으로 옮겼어요. 중복 id, (hover: hover) 밖의 hover, 네이티브 select, 16px 미만 입력, 터치 영역, 필드 안 아이콘이 섞였는지, 쌓인 체크박스의 왼쪽 끝, 그리드 아랫줄, 가로 넘침."],
        ["터치 흐름", "iPhone 13 프로필에서 page.tap 과 실제 타이핑으로 정상 경로와 모든 오류 경로를 끝까지 걸어요. 입력 중에 포커스가 유지되는지도 봐요."],
        ["정렬은 숫자로", "형제 열의 아랫줄이 같은지, 체크박스 왼쪽 끝이 같은지, 완료 화면 중앙이 ±8px 안인지 재서 PASS/FAIL 목록으로 남겨요."],
      ],
    },
    { t: "h2", c: "7. ‘다 했습니다’는 Stop 훅이 막아요" },
    {
      t: "p",
      c: "점수 파일은 verify.sh 만 쓸 수 있어요. Claude Code 의 Stop 훅이 턴이 끝나기 전에 그 파일을 열어 보고, 조건이 하나라도 안 맞으면 턴을 되돌려요. 위 데모의 ‘턴 끝내기’ 세 버튼이 이 판정이에요.",
    },
    {
      t: "code",
      title: "scripts/ui-gate.sh (Stop 훅, 요약)",
      src: "~/.claude/skills/ref-clone · 2026-11-12",
      lines: [
        { t: "[ -f \"$STATE/active\" ] || exit 0            # ref-clone 작업 중일 때만 동작" },
        { t: "S=\"$BUILD/verify/score.json\"" },
        { t: "[ -f \"$S\" ] || block \"no verify/score.json\"" },
        { t: "if d.get('generator') != 'ref-clone/verify.sh': why('손으로 쓴 점수 파일')", m: "hit" },
        { t: "if not d.get('pass'): why('실패한 화면 목록…')" },
        { t: "레퍼런스 이미지, 렌더 이미지의 sha256 이 검증 때와 다르면 why(…)", m: "hit" },
        { t: "검증 뒤에 html, css, js 가 바뀌었으면 why('다시 verify.sh')", m: "hit" },
        { t: "if [ \"$n\" -gt 3 ]; then … 통과시키고, 실패 목록을 사용자에게 보고", m: "add" },
      ],
      cap: "점수 파일을 만든 주체, 이미지 해시, 빌드 파일 해시를 모두 확인해요. 고친 뒤 다시 검증하지 않으면 끝낼 수 없어요.",
    },
    { t: "h2", c: "8. 올리기 전에, 제 판단을 모르는 검수자에게" },
    {
      t: "p",
      c: "스크립트는 정해 둔 규칙만 잡아요. ‘키트와 밀도가 다르다’ 같은 건 사람의 눈이 필요했어요. 그래서 새 화면이나 큰 수정을 올리기 전에는, 제 대화를 보지 못한 새 에이전트를 제품마다 하나씩 띄워 파일만 줘요. 지시문은 ‘칭찬하지 말고 결함만, 근거와 함께’예요. 렌더와 키트 화면을 나란히 놓고 골격, 밀도, 간격, 글자 크기, 모서리, 색, 부품 모양을 비교해서 표로 내요. high, medium 항목을 전부 고치고 다시 렌더한 뒤에야 올려요.",
    },
    {
      t: "p",
      c: "남은 두 실패도 규칙이 됐어요. 확인을 마친 수정은 모으지 않고 그때그때 같은 주소에 올려요. 사용자가 ‘통일’, ‘정돈’처럼 규칙을 말하면, 두 제품의 같은 요소 전부에 적용하고 스킬 문서에도 한 줄 추가해요.",
    },
    { t: "act", n: 4, title: "하루 종일 반려됐던 작업이, 몇 시간 만에 통과했어요", log: "바꾼 건 에이전트가 아니라 일을 나누는 방식이었어요." },
    { t: "h2", c: "무엇이 결과를 바꿨나" },
    {
      t: "p",
      c: "방식을 바꾼 뒤 같은 작업이 몇 시간 만에 그날 가장 좋은 결과로 끝났어요. 스킬 문서 첫머리에 그 이유를 영향이 큰 순서로 적어 두었어요. 사람이 보드에서 고른 것, 키트 하나를 그대로 따른 것, 규칙을 소스에서 가져온 것, 완료를 측정으로 판단한 것, 작은 수정을 바로 올린 것이에요. 에이전트가 판단할 일을 줄이고, 사람은 무엇을 닮을지만 고르게 하니 반려가 멈췄어요.",
    },
    {
      t: "p",
      c: "그날 전과 후를 나란히 놓으면 이래요.",
    },
    {
      t: "causes",
      items: [
        <><b>레퍼런스.</b> 에이전트가 골랐고 매번 같은 두 키트였어요. 지금은 제품마다 후보 다섯 개를 보드로 보여 주고 사람이 하나를 골라요.</>,
        <><b>값의 근거.</b> 버튼 높이나 표 행 높이를 감으로 정했어요. 지금은 디자인 시스템 11종 소스의 파일과 줄을 읽고 내린 결정 번호가 있어요.</>,
        <><b>완료 판단.</b> 에이전트의 ‘확인했습니다’였어요. 지금은 verify.sh 가 쓴 점수 파일을 Stop 훅이 확인하고, 안 맞으면 턴이 끝나지 않아요.</>,
        <><b>검수.</b> 만든 에이전트가 스스로 봤어요. 지금은 대화를 보지 못한 검수 에이전트가 키트와 렌더를 나란히 놓고 결함 표를 내요.</>,
        <><b>배포.</b> 고친 걸 모아서 한 번에 올렸어요. 지금은 확인을 마친 수정마다 같은 주소에 바로 올려요.</>,
      ],
    },
    {
      t: "p",
      c: "남은 한계도 있어요. 훅은 세 번 막은 뒤에는 통과시켜요. 무한 반복을 막으려는 타협이라, 그때는 완료라고 말하지 말고 실패 목록을 보고하라는 지시에 기대요. 이 스킬은 지금 기준 패턴이 없는 새 화면을 만들 때 /ds-make 앞 단계로 쓰고 있어요.",
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["~/.claude/skills/ref-clone/SKILL.md (2026-11-13)", "사후 분석 다섯 항목, 단계 0–7, 규칙 목록, 실패에서 나온 규칙"],
        ["scripts/ui-gate.sh, verify.sh, audit.cjs, find-kits.sh", "Stop 훅 판정, 실제 뷰포트 렌더와 비교 이미지, 일관성 점검, 키트 검색"],
        ["references/DS-DECISION.md, FORM-RULES.md, ds-notes/ (11종)", "컨트롤 높이, 표, 필터, 셀렉트 결정과 근거 시스템"],
        ["references/REVIEWER-PROMPT.md", "독립 검수 에이전트 지시문"],
      ],
    },
  ],
};
