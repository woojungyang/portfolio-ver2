// ref-clone demos, one per act:
//   DayLog     act 1  the rounds of 2026-11-12 in which the agent set a new reference, and what I answered
//                     (Claude Code transcript of that run, KST; only spelling and spacing fixed in the quotes)
//   BoardDemo  act 2  the candidate board of 2026-11-13: five kits per product, one pick each, then the build
//   GateDemo   act 3  the three ways to end a turn and what the Stop hook says (scripts/verify.sh, ui-gate.sh)
// Kit names, screen counts and the ✓△✗ lines are the real board's. Previews are drawn from the board's one-line
// description of each kit, not the kits' own images. The client and the designers are not named.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Held, useAutoplay, type AutoStep } from "../case/motion";
import s from "./refcloneBoard.module.css";

type Mark = "y" | "p" | "n";
type Kit = { k: string; name: string; kind: string; shots: string; screens: string; cov: [Mark, string][]; feat: string };
export const BO: Kit[] = [
  { k: "A", name: "Effix", kind: "CRM Dashboard", shots: "이미지 5", screens: "제품 화면 3", feat: "3열 위젯 대시보드, 밀도 중간. 흰 바탕에 딥 틸 버튼.", cov: [["y", "홈: KPI 카드 + 할 일 + 최근 활동"], ["y", "탭 + 검색 + Export 테이블"], ["y", "사이드바, 모바일 레이아웃"], ["p", "결제 기록: 표는 직접 구성"], ["n", "마스터-디테일, 폼, 모달, 로그인"]] },
  { k: "B", name: "Vittori", kind: "Hotel Management", shots: "샷 2개", screens: "제품 화면 2", feat: "메뉴 그룹 구조가 가장 비슷함. 얇은 보더 카드, 네이비 단색.", cov: [["y", "호텔 KPI 4개"], ["y", "오늘 예약 테이블, 상태 배지"], ["y", "그룹 사이드바, 직원 화면"], ["p", "경고 칩: 알림 배지 참고용"], ["n", "마스터-디테일, 폼, 모달, 모바일"]] },
  { k: "C", name: "Innex", kind: "Hotel Guest Detail", shots: "이미지 7", screens: "제품 화면 2", feat: "목록 위로 흰 슬라이드 패널, 그 안을 2열로. 밀도 높음.", cov: [["y", "결제 상세 패널, 예약 정보"], ["y", "결제 이력 타임라인"], ["y", "청구 항목 표, 탭, 하단 CTA"], ["p", "왼쪽 목록은 일부만 보임"], ["n", "KPI, 필터 테이블, 모바일"]] },
  { k: "D", name: "Leads CRM", kind: "Sales Performance", shots: "이미지 6", screens: "제품 화면 2", feat: "KPI 띠 아래 전부 테이블. 다섯 중 가장 촘촘함.", cov: [["y", "9열 고밀도 테이블, 상태 배지"], ["y", "탭 필터 + 검색 + 추가 버튼"], ["y", "여러 행 선택 시 일괄 작업 바"], ["p", "프로필 패널이 기울어진 컷"], ["n", "폼, 모달, 모바일"]] },
  { k: "E", name: "Skytix", kind: "Airline Booking", shots: "이미지 9", screens: "정면 화면 4", feat: "행마다 카드인 목록. 웜그레이 바탕에 골드와 블랙.", cov: [["y", "홈: KPI 3개 + 차트 + 결제 내역"], ["y", "예약 목록: 필터 칩, 페이지네이션"], ["y", "왼쪽 필터 패널"], ["p", "결제 메뉴는 있고 상세는 없음"], ["n", "폼, 모달, 모바일"]] },
];
const APP: Kit[] = [
  { k: "F", name: "Railify", kind: "Train Booking App UI Kit", shots: "이미지 27", screens: "키트 265+ 화면", feat: "265개 넘는 화면이 한 시스템. 일관성이 가장 높음.", cov: [["y", "조회 폼, 정보 입력 폼"], ["y", "결제 수단, 요금 상세"], ["y", "PIN 키패드 → 도어 PIN"], ["y", "E-티켓 QR → 객실 키 카드"], ["p", "약관, 에러 화면은 부품만"]] },
  { k: "G", name: "Home Care", kind: "Booking App", shots: "이미지 6", screens: "정면 화면 4", feat: "둥근 흰 카드를 쌓은 구조, 밀도 낮음.", cov: [["y", "단계 표시 2/3"], ["y", "날짜 칩, 수량 스테퍼"], ["y", "하단 고정 합계 + CTA"], ["p", "예약 요약 카드"], ["n", "결제 시트, 완료, 키 카드"]] },
  { k: "H", name: "Checkout & Payment", kind: "Flow", shots: "샷 2개", screens: "정면 화면 5", feat: "얇은 구분선 리스트만 쓰는 미니멀 스타일.", cov: [["y", "결제 수단 라디오"], ["y", "요금 내역 표"], ["y", "완료 화면"], ["p", "정보 수정 행"], ["n", "키 카드, 약관, 조회 폼"]] },
  { k: "I", name: "Flexra", kind: "Class Booking UI Kit", shots: "이미지 6", screens: "정면 화면 12", feat: "블랙 바탕에 라임 포인트, 사진 카드가 많음.", cov: [["y", "QR 패스 → 객실 키 카드"], ["y", "옵션 카드 선택"], ["y", "예약 내역 탭"], ["p", "결제는 구독 버튼뿐"], ["n", "완료, 약관, 정보 입력 폼"]] },
  { k: "J", name: "Hotel & Resort", kind: "Reservation UI Kit", shots: "이미지 3", screens: "정면 화면 3", feat: "리조트 느낌은 가장 강하지만 화면이 3장뿐.", cov: [["y", "예약 요약 → 체크인 확인"], ["y", "요금 내역"], ["p", "호텔 상세 탭"], ["n", "폼, 결제 시트, 키 카드, 완료"]] },
];
const MARK: Record<Mark, string> = { y: "✓", p: "△", n: "✗" };
// read by the hero caption in heroes.tsx (the two names SKILL.md's post-mortem gives); this file shows ROUNDS instead
export const AGENT = ["Nexus CRM", "Meetalo", "Nexus CRM", "Meetalo", "Nexus CRM", "Meetalo"];
export const ROOMS = ["101호", "204호", "305호", "402호", "507호", "610호"];
export const LOOK: Record<string, { bg: string; ink: string; acc: string; card: string; r: number; line?: boolean; dense?: boolean; panel?: boolean; rows?: boolean }> = {
  S: { bg: "#ffffff", ink: "#6b7280", acc: "#9ca3af", card: "#eceef2", r: 2 },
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

/* ---------- act 1: the day's rounds (transcript, 2026-11-12, KST) ---------- */
type Round = { at: string; picks: string[]; note?: string; saidAt: string; said: string; agent?: string };
const ROUNDS: Round[] = [
  { at: "08:24", picks: ["Linear", "Stripe"], saidAt: "08:49", said: "지금 레퍼런스 그대로 따라간 거 맞아? … 시안 두 개라는데 다른 거 색상밖에 모르겠는데" },
  { at: "09:30", picks: ["Mews", "Cloudbeds"], saidAt: "09:46", said: "두 개 다 색감이랑 다 따온 거 맞아?? 레퍼런스에서 저걸 저렇게 쓴다고???" },
  { at: "09:51", picks: ["shadcn", "Linear", "Stripe"], saidAt: "10:15", said: "…지금 제대로 레퍼 따라간 거 맞아? 너 레퍼 검색은 한 거 맞아?" },
  { at: "10:35", picks: ["핀터레스트의 예약, 청구 표"], saidAt: "10:41", said: "레퍼런스는 멀쩡한데 니가 이상한 거야. 나는 베끼길 바랐던 거잖아" },
  { at: "11:44", picks: ["Kamra PMS"], saidAt: "11:55", said: "…버튼의 높이, 인풋의 삭제 스타일, 에러 이런 거 싹 다 긁어온 거 맞아?" },
  { at: "12:11", picks: ["갤러리의 객실 대시보드"], saidAt: "12:27", said: "누구 맘대로 제3의 따뜻한 방향으로 가래? 내가 그대로 가져오라고 한 것 같은데" },
  { at: "18:05", picks: ["Kamra PMS"], saidAt: "18:07", said: "야 키워드는 백오피스야. 근데 왜 수백 개의 백오피스가 있는데 왜 매번 레퍼런스가 똑같아?" },
  { at: "21:41", picks: ["shadcn", "Ant Design Pro", "TailAdmin"], saidAt: "21:49", said: "아니 지금 레퍼런스가 왜 매번 같아? 백오피스 종류가 그거밖에 없어?", agent: "로그인 없이 헤드리스로 바로 뜨는 것만 골라서 shadcn, AntPro, TailAdmin 같은 ‘범용 SaaS 템플릿’만 돌려 막았습니다." },
  { at: "22:36", picks: ["Meetalo", "앱 키트 하나"], note: "부품을 가장 많이 갖춘 화면이라 고름", saidAt: "22:49", said: "아니 스킬의 구멍을 메워야 할 것 같아. 지금 그럼 문제가 계속 반복되는 거잖아" },
  { at: "23:07", picks: ["Nexus CRM"], note: "ref-clone 첫 버전이 후보 68개를 점수로 줄 세워 고름", saidAt: "다음 날 08:24", said: "사이드바 필수, 안에 들어가는 컴포넌트들 모두 싹 다 다시 디자인해. 카드, 셀렉트, 테이블 싹 다" },
];
const timesBefore = (i: number, name: string) => ROUNDS.slice(0, i).filter((r) => r.picks.includes(name)).length;

export function DayLog() {
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  // the first three rounds are on the page from the start, so the box is never an empty frame
  const [n, setN] = useState(3);
  const done = n >= ROUNDS.length;
  // the newest round is scrolled into view inside the list box only; the page itself never moves
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: n <= 3 ? 0 : el.scrollHeight, behavior: calm ? "auto" : "smooth" });
  }, [n]);
  useAutoplay(root, Array.from({ length: ROUNDS.length - 3 }, (): AutoStep => ["다음 회차", 2300]), { loop: false, first: 2200 });

  return (
    <div className={s.board} ref={root}>
      <div className={s.logHead}>
        <p className={s.lead}>11월 12일, 에이전트가 레퍼런스를 새로 정한 회차와 그 시안을 보고 제가 한 말이에요. 이미 나왔던 이름에는 몇 번째인지 붙였어요.</p>
        <p className={s.logCount} aria-live="polite"><b key={n}>{n}</b> / {ROUNDS.length} 회차</p>
      </div>
      <ol className={s.log} ref={list} tabIndex={0} aria-label="회차별 레퍼런스와 답">
        {ROUNDS.slice(0, n).map((r, i) => (
          <li className={s.round} key={r.at} style={vars({ "--d": i < 3 ? i * 90 + "ms" : "0ms" })}>
            <span className={s.at}>{r.at}</span>
            <div className={s.roundBody}>
              <p className={s.picks}>
                {r.picks.map((p) => {
                  const k = timesBefore(i, p);
                  return <span className={s.chip} key={p} data-again={k ? "" : undefined}>{p}{k > 0 && <b>{k + 1}번째</b>}</span>;
                })}
                {r.note && <small>{r.note}</small>}
              </p>
              <p className={s.said}><span>{r.saidAt} 제 답</span>“{r.said}”</p>
              {r.agent && <p className={s.said} data-agent=""><span>{r.saidAt} 에이전트</span>“{r.agent}”</p>}
            </div>
          </li>
        ))}
      </ol>
      <div className={s.logFoot}>
        <button type="button" className={s.again} onClick={() => setN(done ? 3 : n + 1)}>{done ? "처음부터" : "다음 회차"}</button>
      </div>
      <p className={s.credit}>그날 대화 기록에서 에이전트가 레퍼런스를 새로 정한 회차만 골랐고, 시각은 한국 시각이에요. 말은 오타와 띄어쓰기만 고쳤고, 긴 말은 앞을 줄여 …로 표시했어요. 에이전트 말의 가운뎃점은 쉼표로 바꿨어요. 레퍼런스를 만든 디자이너와 고객사 이름은 뺐어요.</p>
    </div>
  );
}

/* ---------- act 2: the board and the build ---------- */
const SCENES = ["후보 보드", "고른 키트로 만들기"];
const vars = (o: Record<string, string | number>) => o as CSSProperties;
const kitOf = (k: string) => [...BO, ...APP].find((x) => x.k === k) as Kit;

/* the same spec content drawn in one kit's colours and shapes */
function Mini({ k, app }: { k: string; app?: boolean }) {
  const L = LOOK[k];
  const st = vars({ "--bg": L.bg, "--ink": L.ink, "--acc": L.acc, "--card": L.card, "--r": L.r + "px" });
  if (app)
    return (
      <div className={s.miniApp} data-line={L.line || undefined} style={st} aria-hidden="true">
        <b>투숙객 정보</b>
        {["이름", "휴대폰", "차량 번호"].map((t) => <span key={t}>{t}</span>)}
        <i>다음</i>
      </div>
    );
  return (
    <div className={s.mini} data-line={L.line || undefined} data-rows={L.rows || undefined} style={st} aria-hidden="true">
      <i className={s.miniSide} />
      <div className={s.miniMain}>
        <b>오늘 체크인</b>
        {!L.dense && !L.rows && <div className={s.miniKpi}>{[12, 4, 2].map((x) => <span key={x}>{x}</span>)}</div>}
        {ROOMS.slice(0, L.dense ? 6 : 3).map((r, i) => <span className={s.miniRow} key={r}><em>{r}</em><em>{i % 2 ? "대기" : "완료"}</em></span>)}
      </div>
      {L.panel && <div className={s.miniPanel}><b>결제 상세</b>객실, 결제 이력</div>}
    </div>
  );
}

/* a kit's look on its own: type colour, three swatches, a button in its accent and corner */
function Swatch({ k }: { k: string }) {
  const L = LOOK[k];
  return (
    <span className={s.look} style={vars({ "--bg": L.bg, "--ink": L.ink, "--acc": L.acc, "--card": L.card, "--r": L.r + "px" })} aria-hidden="true">
      <b>Aa</b>
      <span><i /><i /><i /></span>
      <em>버튼</em>
    </span>
  );
}

export function BoardDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [scene, setScene] = useState(0);
  const dir = useRef(1);
  const go = (i: number) => { dir.current = i >= scene ? 1 : -1; setScene(i); };

  // the board
  const [tab, setTab] = useState<"bo" | "app">("bo");
  const [focus, setFocus] = useState({ bo: "A", app: "F" });
  const [pick, setPick] = useState<{ bo?: string; app?: string }>({});
  const hop = useRef(0);
  useEffect(() => () => window.clearTimeout(hop.current), []);
  const choose = (k: string) => {
    const next = { ...pick, [tab]: k };
    setPick(next);
    window.clearTimeout(hop.current);
    if (tab === "bo" && !next.app) hop.current = window.setTimeout(() => setTab("app"), 700);
  };
  const bo = pick.bo ?? "A";
  const app = pick.app ?? "F";

  // plays by itself once while on screen: look at two back-office kits, pick one per product, then build
  useAutoplay(root, [
    ['[data-c="C"]', 2200],
    ['[data-c="A"]', 1500],
    ["A 로 정하기", 2400],
    ["F 로 정하기", 2200],
    ["이 두 키트로 만들기", 3800],
  ], { loop: false, first: 2400 });
  const list = tab === "bo" ? BO : APP;
  const cur = kitOf(focus[tab]);
  const both = !!(pick.bo && pick.app);
  const foots = [
    "에이전트가 묻는 건 이것 하나예요. “백오피스 하나, 웹앱 하나 골라 주세요.”",
    `백오피스 ${bo}, 웹앱 ${app}. 실제로는 A 와 C(같은 스튜디오라 이어 붙임), F 를 골랐어요.`,
  ];

  return (
    <div className={s.board} ref={root}>
      <div className={s.steps} role="tablist" aria-label="장면">
        {SCENES.map((x, i) => (
          <button type="button" key={x} role="tab" aria-selected={scene === i} onClick={() => go(i)}>{x}</button>
        ))}
      </div>

      {/* both scenes are laid out in one cell and only the chosen one shows, so the demo keeps the height of the taller
          one and nothing below it moves while it plays */}
      <div className={s.sceneHold}>
        <div className={s.scene} key={(scene === 0 ? "on" : "off") + "s0"} data-dir={dir.current} role="tabpanel" aria-hidden={scene !== 0 || undefined}>
          <p className={s.lead}>백오피스 5개(A–E), 고객 웹앱 5개(F–J). 각각 하나씩 골라 주시면 그 키트를 기준으로 시작합니다. 이전에 썼던 키트 세 개는 뺐습니다.</p>
          <div className={s.boardBar}>
            <div className={s.kinds} role="tablist" aria-label="제품">
              <button type="button" role="tab" aria-selected={tab === "bo"} onClick={() => setTab("bo")}>백오피스, PC 1440{pick.bo && <b>{pick.bo}</b>}</button>
              <button type="button" role="tab" aria-selected={tab === "app"} onClick={() => setTab("app")}>고객 웹앱, 모바일 390{pick.app && <b>{pick.app}</b>}</button>
            </div>
            <ul className={s.legend}>
              <li data-m="y"><i>✓</i>화면에 그대로 있음</li>
              <li data-m="p"><i>△</i>비슷한 부품만</li>
              <li data-m="n"><i>✗</i>없음</li>
            </ul>
          </div>
          <ul className={s.cards} key={tab}>
            {list.map((c, i) => {
              const on = pick[tab] === c.k;
              const y = c.cov.filter((x) => x[0] === "y").length;
              return (
                <li key={c.k}>
                  <button type="button" className={s.card} data-c={c.k} style={vars({ "--i": i })} data-focus={focus[tab] === c.k || undefined} data-on={on || undefined} aria-pressed={focus[tab] === c.k} onClick={() => setFocus({ ...focus, [tab]: c.k })}>
                    <span className={s.pv} data-app={tab === "app" || undefined}><Mini k={c.k} app={tab === "app"} /></span>
                    <span className={s.cardTop}>
                      <span className={s.letter}>{c.k}</span>
                      <span className={s.cardName}><b>{c.name}</b><small>{c.kind}</small></span>
                    </span>
                    <span className={s.bar} aria-hidden="true">{c.cov.map(([m], j) => <i key={j} data-m={m} style={vars({ "--j": j })} />)}</span>
                    <span className={s.cardFoot}><span>{c.screens}</span><span>✓ {y}/{c.cov.length}</span></span>
                    {on && <span className={s.check} aria-label="고름">✓</span>}
                  </button>
                </li>
              );
            })}
          </ul>
          {/* all ten kits' notes are laid out in one cell and only the chosen one shows: the panel keeps the height of
              the longest, so the board does not move as kits and products are switched */}
          <div className={s.detailHold}>
            {[...BO, ...APP].map((c) => {
              const on = c.k === cur.k;
              return (
                <div className={s.detail} key={(on ? "on" : "off") + c.k} aria-hidden={!on || undefined}>
                  <ul className={s.cov}>
                    {c.cov.map(([m, txt], i) => <li key={txt} data-m={m} style={vars({ "--i": i })}><i>{MARK[m]}</i>{txt}</li>)}
                  </ul>
                  <div className={s.side}>
                    <h4>{c.k}. {c.name}<small>{c.shots}, {c.screens}</small></h4>
                    <p className={s.feat}>{c.feat}</p>
                    {on
                      ? <button type="button" className={s.pick} data-on={pick[tab] === c.k || undefined} onClick={() => choose(c.k)}>{pick[tab] === c.k ? "골랐어요" : `${c.k} 로 정하기`}</button>
                      : <span className={s.pick} />}
                  </div>
                </div>
              );
            })}
          </div>
          <div className={s.foot}>
            <p><Held show={foots[both ? 1 : 0]} all={foots} /></p>
            <button type="button" key={both ? "cta" : "wait"} className={s.cta} data-wait={!both || undefined} disabled={!both} aria-hidden={!both || undefined} onClick={() => go(1)}>이 두 키트로 만들기</button>
          </div>
        </div>

        <div className={s.scene} key={(scene === 1 ? "on" : "off") + "s1"} data-dir={dir.current} role="tabpanel" aria-hidden={scene !== 1 || undefined}>
          <p className={s.lead}>내용과 상태는 기획 캡처에서, 생김새는 고른 키트에서만 가져와요. 같은 내용이라도 고른 키트에 따라 결과가 달라져요.</p>
          <ol className={s.flow}>
            {[[bo, "백오피스, PC 1440"], [app, "고객 웹앱, 모바일 390"]].map(([k, where], r) => {
              const isApp = r === 1;
              return (
                <li key={k} style={vars({ "--row": r })}>
                  <span className={s.box} style={vars({ "--c": 0 })}>
                    <span className={s.boxCap}><b>기획 캡처</b><small>내용, 상태</small></span>
                    <span className={s.boxPv} data-app={isApp || undefined}><Mini k="S" app={isApp} /></span>
                  </span>
                  <span className={s.sign} style={vars({ "--c": 1 })} aria-hidden="true">+</span>
                  <span className={s.box} style={vars({ "--c": 1 })}>
                    <span className={s.boxCap}><b>키트 {k}</b><small>{kitOf(k).name} 의 생김새</small></span>
                    <span className={s.boxPv}><Swatch k={k} /></span>
                  </span>
                  <span className={s.sign} style={vars({ "--c": 2 })} aria-hidden="true">→</span>
                  <span className={s.box} data-out="" style={vars({ "--c": 2 })}>
                    <span className={s.boxCap}><b>결과</b><small>{where}</small></span>
                    <span className={s.boxPv} data-app={isApp || undefined} key={k}><Mini k={k} app={isApp} /></span>
                  </span>
                </li>
              );
            })}
          </ol>
          <button type="button" className={s.back} onClick={() => go(0)}>다른 키트로 다시 고르기</button>
        </div>
      </div>

      <p className={s.credit}>키트 이름과 화면 수, ✓△✗ 항목은 실제 보드 그대로예요. 그림은 원본 이미지 대신 보드에 적은 각 키트의 색과 구성을 단순하게 그린 거예요. 보드 문구에서 빼 둔 키트 이름과 고객사 이름, 디자이너 이름은 지웠어요.</p>
    </div>
  );
}

/* ---------- act 3: ending a turn behind the Stop hook ---------- */
type Try = "claim" | "verify" | "edit";
const TRIES: { k: Try; label: string }[] = [
  { k: "claim", label: "검증 없이 ‘다 했습니다’" },
  { k: "verify", label: "verify.sh 돌리고 끝내기" },
  { k: "edit", label: "검증 뒤 CSS 한 줄 고치고 끝내기" },
];
const GATE: Record<Try, { ok: boolean; lines: [string, string][] }> = {
  claim: { ok: false, lines: [["$", "Stop 훅 (ui-gate.sh)"], ["✗", "verify/score.json 이 없어요"], ["→", "턴을 끝낼 수 없어요. verify.sh 부터 돌려야 해요."]] },
  verify: {
    ok: true,
    lines: [
      ["$", "verify.sh build pairs.txt"],
      ["✓", "Playwright 로 화면마다 실제 뷰포트 렌더 (1440, 390)"],
      ["✓", "키트 이미지와 렌더를 나란히 붙인 비교 이미지"],
      ["✓", "style-check: DOM 에서 잰 스타일이 키트와 맞음"],
      ["✓", "페이지 에러 0개, 파일마다 <!doctype> 1개"],
      ["✓", "score.json 기록 (generator, 이미지와 빌드 파일 sha256)"],
      ["$", "Stop 훅 (ui-gate.sh)"],
      ["✓", "만든 스크립트, 이미지 해시, 빌드 파일 해시 일치"],
      ["→", "턴을 끝내도 돼요."],
    ],
  },
  edit: { ok: false, lines: [["$", "Stop 훅 (ui-gate.sh)"], ["✓", "score.json 은 verify.sh 가 만든 것"], ["✗", "검증 뒤에 css 가 바뀌었어요 (빌드 파일 해시 불일치)"], ["→", "다시 verify.sh 를 돌려야 끝낼 수 있어요."]] },
};

export function GateDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [t, setT] = useState<Try | null>(null);
  const g = t ? GATE[t] : null;
  useAutoplay(root, TRIES.map((x): AutoStep => [x.label, 3400]), { loop: false, first: 1800 });
  return (
    <div className={s.board} ref={root}>
      <p className={s.lead}>에이전트가 턴을 끝내려 할 때마다 Stop 훅이 먼저 돌아요. 세 가지로 끝내 보세요.</p>
      <div className={s.tries} role="group" aria-label="턴 끝내기 시도">
        {TRIES.map((x) => (
          <button type="button" key={x.k} aria-pressed={t === x.k} onClick={() => setT(x.k)}>{x.label}</button>
        ))}
      </div>
      {/* the three verdicts are laid out in one cell: the terminal keeps the height of the longest from the start */}
      <div className={s.gateHold} data-ok={g?.ok || undefined} data-idle={!g || undefined}>
        {TRIES.map((x) => {
          const on = x.k === t;
          return (
            <ol className={s.gate} key={(on ? "on" : "off") + x.k} aria-hidden={!on || undefined} aria-live={on ? "polite" : undefined}>
              {GATE[x.k].lines.map(([m, txt], i) => <li key={i} data-m={m} style={vars({ "--i": i })}><i>{m}</i>{txt}</li>)}
            </ol>
          );
        })}
        {!g && <p className={s.gateIdle} aria-hidden="true"><i>$</i><span /></p>}
      </div>
      <p className={s.credit}>실제 출력 그대로가 아니라, verify.sh 와 ui-gate.sh 가 확인하는 항목을 한국어로 줄여 옮긴 거예요.</p>
    </div>
  );
}
