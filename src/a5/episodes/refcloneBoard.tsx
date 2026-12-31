// ref-clone, act 1 demo: the same afternoon in three scenes on one stage.
//   1. the agent picks the reference itself and keeps landing on the same two kits (SKILL.md post-mortem)
//   2. the candidate board the skill builds instead: five kits per product, the person picks one each
//   3. what the skill does with the pick, and the Stop-hook verdict (scripts/verify.sh, audit.cjs, ui-gate.sh)
// Kit names, screen counts and the ✓△✗ lines are the real board's. Previews are drawn from the board's one-line
// description of each kit, not the kits' own images. The number of rounds in scene 1 is illustrative.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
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
const SCENES = ["에이전트가 고르던 때", "후보 보드", "만들고 검사하기"];

const vars = (o: Record<string, string | number>) => o as CSSProperties;
const kitOf = (k: string) => [...BO, ...APP].find((x) => x.k === k) as Kit;

function useSeen(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return seen;
}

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
  const seen = useSeen(root);
  const [scene, setScene] = useState(0);
  const dir = useRef(1);
  const go = (i: number) => { dir.current = i >= scene ? 1 : -1; setScene(i); };

  // the step control's sliding marker
  const steps = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState({ l: 4, w: 0 });
  useLayoutEffect(() => {
    const el = steps.current;
    if (!el) return;
    const upd = () => { const b = el.querySelectorAll("button")[scene] as HTMLElement | undefined; if (b) setInd({ l: b.offsetLeft, w: b.offsetWidth }); };
    upd();
    const cur = el.querySelectorAll("button")[scene] as HTMLElement | undefined;
    if (cur && el.scrollWidth > el.clientWidth) el.scrollTo({ left: cur.offsetLeft - 4 });
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scene]);

  // scene 1: the first two rounds play by themselves once the demo is on screen
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN((x) => Math.max(x, 2)); return; }
    const a = window.setTimeout(() => setN((x) => Math.max(x, 1)), 350);
    const b = window.setTimeout(() => setN((x) => Math.max(x, 2)), 1350);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [seen]);

  // scene 2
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

  // scene 3
  const [t, setT] = useState<Try | null>(null);
  const bo = pick.bo ?? "A";
  const app = pick.app ?? "F";

  // plays by itself once while on screen: the rounds that kept returning the same two kits, one pick per product, then the three ways to end a turn
  useAutoplay(root, [
    ...Array.from({ length: Math.max(0, AGENT.length - 2) }, (): AutoStep => ["다시 골라 줘", 1300]),
    ["에이전트는 후보만 모아 오게 하기", 2800],
    ['[data-c="C"]', 2200],
    ['[data-c="A"]', 1500],
    ["A 로 정하기", 2400],
    ["F 로 정하기", 2200],
    ["이 두 키트로 만들기", 3800],
    ...TRIES.map((x): AutoStep => [x.label, 3400]),
  ], { loop: false, first: 3200 });
  const list = tab === "bo" ? BO : APP;
  const cur = kitOf(focus[tab]);
  const g = t ? GATE[t] : null;
  const kinds = Math.min(n, 2);
  const both = !!(pick.bo && pick.app);
  const foots = [
    "에이전트가 묻는 건 이것 하나예요. “백오피스 하나, 웹앱 하나 골라 주세요.”",
    `백오피스 ${bo}, 웹앱 ${app}. 실제로는 A 와 C(같은 스튜디오라 이어 붙임), F 를 골랐어요.`,
  ];

  return (
    <div className={s.board} ref={root} data-seen={seen || undefined}>
      <div className={s.steps} ref={steps} role="tablist" aria-label="장면">
        <span className={s.ind} style={{ left: ind.l, width: ind.w, opacity: ind.w ? 1 : 0 }} aria-hidden="true" />
        {SCENES.map((x, i) => (
          <button type="button" key={x} role="tab" aria-selected={scene === i} onClick={() => go(i)}>{x}</button>
        ))}
      </div>

      {scene === 0 && (
        <div className={s.scene} key="s0" data-dir={dir.current} role="tabpanel">
          <div className={s.agent}>
            <div className={s.piles}>
              {["Nexus CRM", "Meetalo"].map((kit, p) => {
                const cnt = AGENT.slice(0, n).filter((x) => x === kit).length;
                return (
                  <div className={s.pile} key={kit} data-empty={!cnt || undefined}>
                    <div className={s.stack}>
                      {Array.from({ length: cnt }, (_, j) => (
                        <div className={s.sheet} key={j} data-look={p ? "b" : "a"} data-top={j === cnt - 1 || undefined} style={vars({ "--c": cnt - 1 - j })} aria-hidden="true">
                          <span>{j * 2 + p + 1}차</span>
                          <i /><i /><i /><i />
                          <em>반려</em>
                        </div>
                      ))}
                    </div>
                    <p className={s.pileName}><b>{kit}</b><span key={cnt}>{cnt}번</span></p>
                  </div>
                );
              })}
            </div>
            <div className={s.say}>
              <p className={s.lead}>반려될 때마다 ‘다른 레퍼런스로 다시’라고 했어요. 에이전트가 가져온 시안을 키트별로 쌓으면 이래요.</p>
              <p className={s.tally} aria-live="polite">
                <b key={"n" + n}>{n}</b>번 시켰는데,<br />나온 키트는 <b key={"k" + kinds}>{kinds}</b>개였어요.
              </p>
              <p className={s.why}>반려 사유는 매번 같았어요. ‘AI 가 만든 티가 나요.’</p>
              <div className={s.acts}>
                <button type="button" className={s.again} disabled={n < 2 || n >= AGENT.length} onClick={() => setN(n + 1)}>{n >= AGENT.length ? "하루가 지났어요" : "다시 골라 줘"}</button>
                {/* the next step keeps its room before it appears, so the scene does not grow when it does */}
                <button type="button" key={n >= 3 ? "cta" : "wait"} className={s.cta} data-wait={n < 3 || undefined} disabled={n < 3} aria-hidden={n < 3 || undefined} onClick={() => go(1)}>에이전트는 후보만 모아 오게 하기</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {scene === 1 && (
        <div className={s.scene} key="s1" data-dir={dir.current} role="tabpanel">
          <p className={s.lead}>백오피스 5개(A–E), 고객 웹앱 5개(F–J). 각각 하나씩 골라 주시면 그 키트를 기준으로 시작합니다. 이전에 썼던 Nexus CRM, Meetalo 는 뺐습니다.</p>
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
            <button type="button" key={both ? "cta" : "wait"} className={s.cta} data-wait={!both || undefined} disabled={!both} aria-hidden={!both || undefined} onClick={() => go(2)}>이 두 키트로 만들기</button>
          </div>
        </div>
      )}

      {scene === 2 && (
        <div className={s.scene} key="s2" data-dir={dir.current} role="tabpanel">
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
          <button type="button" className={s.back} onClick={() => go(1)}>다른 키트로 다시 고르기</button>
          <h4 className={s.gateHead}>턴 끝내기</h4>
          <p className={s.lead}>‘다 했다’는 말 대신 검증 스크립트와 Stop 훅이 판단해요. 세 가지로 끝내 보세요.</p>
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
        </div>
      )}

      <p className={s.credit}>키트 이름과 화면 수, ✓△✗ 항목은 실제 보드 그대로예요. 그림은 원본 이미지 대신 보드에 적은 각 키트의 색과 구성을 단순하게 그린 거예요. 첫 장면의 회차 수는 예시예요. 고객사와 디자이너 이름은 뺐어요.</p>
    </div>
  );
}
