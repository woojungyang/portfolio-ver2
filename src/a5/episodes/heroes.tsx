// The first screen of each case page. Every case draws the scene its title states, from the facts in its case report;
// the compositions follow the case-study heroes researched on 2026-12-31 and neighbouring cases never share one:
//   D  a very large line, a small row of facts, a picture the full width of the grid     dowhat, sasurea
//   C  the moving scene first, the title under it                                        admin, fitdoc
//   A  the title, and a large stage under it                                             refclone, onemove
//   E  the title laid on the picture itself                                              clinic, wooteek
//   B  the title, a card of facts beside it, a row of numbers under both                 together, eventplus
//   F  type only                                                                          biza
// Everything sits in the article's wide grid (1040px, equal margins). Only one thing moves at a time; every scene loops
// by itself, keeps one height through all its states (states share a grid cell or keep their room), moves with
// transform and opacity only, and rests on its last state with reduced motion. No date or time is written in a scene.
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BO, LOOK, ROOMS } from "./refcloneBoard";
import { HOOKS } from "./sasureaMatrix";
import h from "./heroes.module.css";

export type HeroProps = { no: string; company: string; name: string; period: string; title: string[]; cover?: () => JSX.Element };
const vars = (o: Record<string, string | number>) => o as CSSProperties;
const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** false while the hero is scrolled out of sight: its scene waits there */
const Live = createContext(true);

/** which state a looping scene is in: state i lasts ms[i]. With reduced motion it rests on `rest`. */
function useLoop(ms: number[], rest = ms.length - 1) {
  const live = useContext(Live);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still()) { setI(rest); return; }
    if (!live) return;
    const t = window.setTimeout(() => setI((i + 1) % ms.length), ms[i]);
    return () => window.clearTimeout(t);
  }, [i, ms, rest, live]);
  return i;
}

function Title({ p, className = "" }: { p: HeroProps; className?: string }) {
  return <h1 className={`${h.h1} ${className}`}>{p.title.map((t, i) => <span key={i}>{i > 0 ? " " : ""}{t}</span>)}</h1>;
}
function Meta({ p, className = "" }: { p: HeroProps; className?: string }) {
  return <p className={`${h.meta} ${className}`}><b>EP.{p.no}</b>{p.company}, {p.name}, {p.period}</p>;
}
/** several states of one text in one cell: only `at` shows, and the cell is as tall as the longest */
function Stack({ at, items }: { at: number; items: ReactNode[] }) {
  return <span className={h.stack}>{items.map((x, i) => <span key={i} data-on={i === at || undefined}>{x}</span>)}</span>;
}
const Check = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.6 9.6 3.6" /></svg>;

/* ---------- dowhat (D): what v5.0.0 removed, and the three files made again
   (CHANGELOG 5.0.0 and commits 8b51fc79, a5e98370, 4e85a139, 597c45cd by another developer; f0e70d39 mine:
   ds-fix.md 103 + ds-make.md 65 + ds-fix-owner.md 42 = 210 lines against 6,638 before the removal) ---------- */
const DW_GONE: { dir: string; items: string[]; back: string[] }[] = [
  { dir: ".claude/commands", items: ["compose-page", "page-refactor", "dd", "ds-compose", "ds-fix", "ds-make"], back: ["ds-fix", "ds-make"] },
  { dir: ".claude/agents", items: ["page-compose", "page-refactor", "drawer-expert", "dialog-expert", "popover-expert", "layout-expert", "component-expert", "form-expert", "planner-agent", "scout-agent", "router-agent", "ds-refactor", "ds-usage-auditor", "ds-fix-group", "ds-fix-owner"], back: ["ds-fix-owner"] },
  { dir: "bin", items: ["dowhat-ds", "dd-gate", "dd-parse-spec", "dd-proposal-box", "dd-sync-agents", "dd-build-inventory", "dd-surface-scan", "dd-mandate-canonical", "dd-classify-pattern", "dd-ascii-from-frozen", "dd-build-router-index"], back: [] },
  { dir: "devtools export", items: ["./devtools", "./devtools/vite"], back: [] },
];
const DW_MS = [1900, 2600, 5000];
function Dowhat(p: HeroProps) {
  const step = useLoop(DW_MS);
  let n = 0;
  return (
    <div className={`${h.hero} ${h.dw}`} data-step={step}>
      <div className={h.wrap}>
        <Title p={p} className={h.dwH} />
        <div className={h.dwFacts}>
          <div>
            <Meta p={p} />
            <dl className={h.nums}>
              <div><dt>34개</dt><dd>v5.0.0 에서 지워진 것</dd></div>
              <div><dt>3개</dt><dd>다시 만든 것</dd></div>
              <div><dt>6,638줄 → 210줄</dt><dd>지시문</dd></div>
            </dl>
          </div>
          <p className={h.cap} aria-hidden="true">
            <Stack at={step === 2 ? 1 : 0} items={[
              "v5.0.0 에서 1차 도구의 명령 6개, 에이전트 15개, bin 스크립트 11개, devtools export 2개가 지워졌어요.",
              "다시 만든 건 /ds-fix, /ds-make 명령 두 개와 에이전트 ds-fix-owner 하나예요. 지시문은 6,638줄에서 210줄이 됐어요.",
            ]} />
          </p>
        </div>
        <div className={h.dwTree} aria-hidden="true">
          {DW_GONE.map((g) => (
            <div key={g.dir} className={h.dwDir}>
              <b>{g.dir}<em>{g.items.length}</em></b>
              <ul>
                {g.items.map((x) => {
                  const i = n++;
                  return <li key={x} data-back={g.back.includes(x) || undefined} style={vars({ "--i": i })}><span>{x}</span></li>;
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- admin (C): the 32 reasons that block a booking and where each is fixed
   (CREATE_REASON in commit 21b505aea9: 32 blocking, 22 fixed in another menu: contractList 10, stayGrant 8,
   ownerList 1, roomManagement 2, inventoryRate 1; a field in this drawer 4, refresh 2, nothing to fix 4.
   The bar as adminProxy draws it: the wording of be08388469, the move button kept beside refresh by 85d2850a78) ---------- */
const AD_GO: { mod: string; screens: [string, number][] }[] = [
  { mod: "수분양 관리", screens: [["계약 목록", 10], ["숙박권 지급", 8], ["수분양자 목록", 1]] },
  { mod: "부킹엔진", screens: [["객실 관리", 2], ["재고와 요금", 1]] },
];
const AD_STAY: [string, number][] = [["이 창의 칸", 4], ["새로고침", 2], ["고칠 곳 없음", 4]];
const AD_SCREENS = AD_GO.flatMap((g) => g.screens);
/** each of the 32 cells: the screen it goes to (0-4), or the kind it stays as (-1, -2, -3) */
const AD_CELLS: number[] = [
  ...AD_SCREENS.flatMap(([, n], d) => Array.from({ length: n }, () => d)),
  ...AD_STAY.flatMap(([, n], s) => Array.from({ length: n }, () => -1 - s)),
];
const AD_MS = [2600, 1000, 1000, 800, 800, 800, 3400, 4600];
function Admin(p: HeroProps) {
  const step = useLoop(AD_MS);
  const moved = (d: number) => d >= 0 && d < step;
  const sorted = step >= 6;
  let first = 0;
  return (
    <div className={`${h.hero} ${h.ad}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.adStage} aria-hidden="true">
          <div className={h.adWin} data-ui="">
            <header><b>예약 등록</b><span>✕</span></header>
            <div className={h.adBody}>
              <p className={h.adLabel}>등록을 막는 사유 <b>32</b></p>
              <div className={h.adCells}>
                {AD_CELLS.map((d, i) => <i key={i} data-d={d} data-out={moved(d) || undefined} data-kind={sorted && d < 0 ? -d : undefined} />)}
              </div>
              <p className={h.adKinds} data-on={sorted || undefined}>
                {AD_STAY.map(([k, n], s) => <span key={k} data-kind={s + 1}><i />{k} {n}</span>)}
              </p>
            </div>
            <div className={h.adBar} data-on={step === 7 || undefined}>
              <p>계정 미발급 (수분양자 상세에서 계정 발급 필요)</p>
              <span><em>수분양자 상세 열기</em><em>새로고침</em></span>
            </div>
            <footer><em>등록</em></footer>
          </div>
          <div className={h.adGo}>
            {AD_GO.map((g) => (
              <div key={g.mod} className={h.adMod}>
                <p>{g.mod}</p>
                {g.screens.map(([name, n]) => {
                  const d = first++;
                  return (
                    <div key={name} className={h.adScreen} data-on={moved(d) || undefined}>
                      <b>{name}</b>
                      <span>{Array.from({ length: n }, (_, k) => <i key={k} style={vars({ "--k": k })} />)}</span>
                      <em>{n}</em>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        <div className={h.under}>
          <div><Title p={p} /><Meta p={p} /></div>
          <p className={h.cap} aria-hidden="true">
            <Stack at={step === 0 ? 0 : step < 7 ? 1 : 2} items={[
              "대리예약을 넣는 예약 등록 창에서, 등록을 막는 사유는 32개예요.",
              "사유마다 고칠 화면을 따라가면 22개는 수분양 관리와 부킹엔진의 다른 화면에 있어요. 이 창에서 고칠 수 있는 칸은 4개예요.",
              "그래서 막히면 등록 단추 위의 안내 바가 사유를 한 번 말하고, 고칠 화면을 열어 줘요.",
            ]} />
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- refclone (A): the references the agent picked, each sent back, then the board a person picks from
   (the picks of every round in the run's transcript, as refcloneBoard's DayLog lists them; the board and the two
   kits chosen for the console, A and C, as in BoardDemo) ---------- */
const RC_PICKS: string[][] = [
  ["Linear", "Stripe"], ["Mews", "Cloudbeds"], ["shadcn", "Linear", "Stripe"], ["핀터레스트의 예약, 청구 표"], ["Kamra PMS"],
  ["갤러리의 객실 대시보드"], ["Kamra PMS"], ["shadcn", "Ant Design Pro", "TailAdmin"], ["Meetalo", "앱 키트 하나"], ["Nexus CRM"],
];
const RC_CHOSEN = ["A", "C"];
const RC_MS = [4600, 1400, 1900, 4200];
function Refclone(p: HeroProps) {
  const step = useLoop(RC_MS);
  return (
    <div className={`${h.hero} ${h.rc}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.rcHead}>
          <div><Title p={p} /><Meta p={p} /></div>
          <p className={h.cap} aria-hidden="true">
            <Stack at={step} items={[
              "레퍼런스 고르기까지 에이전트에게 맡긴 열 번을 모두 반려했어요. 에이전트는 로그인 없이 바로 열리는 것만 골랐다고 했어요.",
              "그래서 후보 다섯 개를 보드에 올리고, 키트는 제가 골랐어요.",
              "관리자 콘솔은 A 와 C 로 만들었어요.",
              "그렇게 만든 시안을 보고 ‘제일 잘 나온 것 같은데’라고 답했어요.",
            ]} />
          </p>
        </div>
        <div className={h.rcStage} aria-hidden="true">
          <div className={h.rcLog} data-on={step === 0 || undefined}>
            <p className={h.rcLabel}>에이전트가 고른 레퍼런스</p>
            <ol>
              {RC_PICKS.map((x, i) => (
                <li key={i} style={vars({ "--i": i })}>
                  <span>{x.join(", ")}</span>
                  <em>반려</em>
                </li>
              ))}
            </ol>
          </div>
          <div className={h.rcBoard} data-on={step > 0 || undefined}>
            <p className={h.rcLabel}>후보 보드에서 제가 고른 키트<span data-on={step === 3 || undefined}>통과</span></p>
            <div className={h.kits}>
              {BO.map((x) => {
                const L = LOOK[x.k];
                return (
                  <div key={x.k} className={h.kit} data-pick={RC_CHOSEN.includes(x.k) || undefined} style={vars({ "--bg": L.bg, "--ink": L.ink, "--acc": L.acc, "--card": L.card, "--r": L.r + "px" })}>
                    <div className={h.kitScreen}>
                      <i className={h.kitSide} />
                      <div className={h.kitMain}>
                        <b>오늘 체크인</b>
                        {!L.dense && !L.rows && <div className={h.kitKpi}>{[12, 4, 2].map((v) => <span key={v}>{v}</span>)}</div>}
                        {ROOMS.slice(0, L.dense ? 5 : 3).map((r, i) => <span className={h.kitRow} key={r}><em>{r}</em><em>{i % 2 ? "대기" : "완료"}</em></span>)}
                      </div>
                      {L.panel && <div className={h.kitPanel}><b>결제 상세</b><span>객실, 결제 이력</span></div>}
                    </div>
                    <p><b>{x.k}</b>{x.name}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- clinic (E): five addresses sent in one chat, one card for all of them, then one card each
   (routes and first-screen lines as in clinicDemos' ROUTES; the clinic name is the case's placeholder. Until the folder
   layouts of commits f4954c5 and ce0f774 only app/layout.tsx exported metadata) ---------- */
const CL_NAME = "성장클리닉";
const CL_SITE = { title: CL_NAME, desc: "성장 검사부터 상담까지, 우리 아이 성장 단계에 맞춘 진료", img: CL_NAME };
const CL_ROUTES = [
  { path: "", title: CL_NAME, desc: "우리 아이 미래를 키우는 성장 파트너", img: CL_NAME },
  { path: "/introduce", title: `병원 소개 | ${CL_NAME}`, desc: "작은 발걸음이 큰 꿈을 키우는 곳", img: "병원 소개" },
  { path: "/clinic", title: `진료 안내 | ${CL_NAME}`, desc: "아이 성장을 위한 맞춤 솔루션", img: "진료 안내" },
  { path: "/questionnaire", title: `저성장 셀프진단 | ${CL_NAME}`, desc: "우리 아이 키, 체크리스트로 점검해보세요.", img: "저성장 셀프진단" },
  { path: "/event", title: `소식&이벤트 | ${CL_NAME}`, desc: "새로운소식과 다양한 이벤트를 만나보세요", img: "소식&이벤트" },
];
const CL_MS = [900, 650, 650, 650, 650, 2800, 600, 600, 600, 600, 600, 4200];
function Clinic(p: HeroProps) {
  const step = useLoop(CL_MS);
  const sent = Math.min(step, 4);
  const split = step - 6; // cards up to this index show their own page
  return (
    <div className={`${h.hero} ${h.cl}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.clPic}>
          <div className={h.clText}>
            <Title p={p} />
            <Meta p={p} />
            <p className={h.cap} aria-hidden="true">
              <Stack at={step < 6 ? 0 : 1} items={[
                "주소는 다섯 개인데 카드는 한 장이었어요. head 를 만드는 파일이 app/layout.tsx 하나였어요.",
                "폴더마다 layout.tsx 가 head 를 만들자, 주소마다 카드가 달라졌어요.",
              ]} />
            </p>
          </div>
          <div className={h.clChat} data-ui="" aria-hidden="true">
            <header><i /><b>채팅</b></header>
            <ul>
              {CL_ROUTES.map((r, i) => {
                const own = i <= split;
                return (
                  <li key={r.path} data-on={i <= sent || undefined}>
                    <p className={h.clUrl}>https://병원-주소{r.path}</p>
                    <div className={h.clCard} data-own={own || undefined}>
                      <i className={h.clThumb}><Stack at={own ? 1 : 0} items={[CL_SITE.img, r.img]} /></i>
                      <div className={h.clLines}>
                        <b className={h.clT}><Stack at={own ? 1 : 0} items={[CL_SITE.title, r.title]} /></b>
                        <span className={h.clD}><Stack at={own ? 1 : 0} items={[CL_SITE.desc, r.desc]} /></span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- together (B): common.ts growing from 21 to 85 lines until it and memberReservation.ts import each other
   (commits 19bc0c0 21 lines, 97ebb99 30, 251a963 85, 22c3223 deleted, ce543f4 0 pairs; pair counts from the case's
   import graph of every commit on src/models. Import lines as the case quotes them, shortened with …) ---------- */
const TG_ROW: [string, number][] = [["정리 전", 0], ["스키마 하나로", 5], ["common.ts 21줄", 2], ["30줄", 1], ["85줄", 2], ["common.ts 삭제", 1], ["import 정리", 0]];
const TG_LINES = ["21", "30", "85"];
const TG_MS = [3000, 2800, 4600, 3000, 3600];
function Together(p: HeroProps) {
  const step = useLoop(TG_MS); // 0 21 lines, 1 30 lines, 2 85 lines, 3 deleted, 4 no pairs left
  const at = step + 2; // the cell of TG_ROW this state stands for
  const lines = Math.min(step, 2);
  return (
    <div className={`${h.hero} ${h.tg}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.bTop}>
          <div className={h.bText}>
            <Title p={p} />
            <Meta p={p} />
            <p className={h.cap} aria-hidden="true">
              <Stack at={step} items={[
                "요약 스키마 네 개를 common.ts 하나에 모으자, 서로를 import 하는 모델 파일이 다섯 쌍에서 두 쌍으로 줄었어요.",
                "결제 수단 스키마가 들어오면서 common.ts 가 처음으로 다른 모델 파일을 import 했어요.",
                "요일 enum 과 일정 스키마까지 받은 common.ts 가 memberReservation.ts 와 서로를 import 했어요.",
                "common.ts 를 지우고, 스키마마다 그 데이터를 정의하는 파일로 옮겼어요.",
                "옛 위치를 가리키던 import 한 줄과 세 파일 루프를 고치자 0쌍이 됐어요.",
              ]} />
            </p>
          </div>
          <div className={h.tgEd} data-ui="" aria-hidden="true">
            <header>
              <span className={h.tgTab} data-gone={step >= 3 || undefined}>common.ts</span>
              <em className={h.tgLines}><Stack at={lines} items={TG_LINES.map((x) => `${x}줄`)} /></em>
            </header>
            <pre className={h.tgCode} style={vars({ "--imp": step === 0 ? 0 : step === 1 ? 1 : 2 })}>
              <span className={h.tgImp} data-on={step >= 1 || undefined}>{"import { … } from './memberTransaction';"}</span>
              <span className={h.tgImp} data-on={step >= 2 || undefined} data-bad="">{"import { ReservationState } from './memberReservation';"}</span>
              <span className={h.tgBody}>
                <span>{"export const franchiseSummarySchema = …"}</span>
                <span>{"export const categoriesSummarySchema = …"}</span>
                <span>{"export const memberPassSummarySchema = …"}</span>
                <span>{"export const trainerSummarySchema = …"}</span>
                <span data-on={step >= 1 || undefined}>{"// 결제 수단 스키마"}</span>
                <span data-on={step >= 2 || undefined}>{"// 요일 enum, 일정 스키마 5개"}</span>
              </span>
            </pre>
            <div className={h.tgPair} data-on={step === 2 || undefined}>
              <b>⇄ memberReservation.ts</b>
              <code>{"import { franchiseSummarySchema, … } from './common';"}</code>
            </div>
          </div>
        </div>
        <div className={h.bRow} aria-hidden="true">
          <p>서로를 import 하는 모델 파일</p>
          <ol className={h.tgRow}>
            {TG_ROW.map(([k, v], i) => <li key={k} data-past={i < at || undefined} data-on={i === at || undefined}><b>{v}<small>쌍</small></b><span>{k}</span></li>)}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ---------- onemove (A, in two halves): the header checkbox pressed on page 2 puts page 1's members in the selection
   (the code before commits 646f271 and d369ad3 as onemoveSelect's Before runs it: the header made in
   useMemo(…, [isPageSelected]) still holds page 1's members, and the effect right after unchecks the header because no
   member of page 2 is selected; sample members as in onemoveSelect) ---------- */
const OM_PAGES: [string, string, string][][] = [
  [["김다온", "강남점", "10회권"], ["이한결", "강남점", "3개월권"], ["박소율", "역삼점", "20회권"], ["최윤후", "역삼점", "1개월권"]],
  [["정하린", "강남점", "10회권"], ["한서진", "역삼점", "6개월권"], ["오지안", "강남점", "20회권"], ["윤도경", "역삼점", "3개월권"]],
];
const OM_MS = [1700, 900, 2200, 4600];
function OmTable({ page, header, picked, count, tap }: { page: number; header: boolean; picked: boolean; count: number; tap?: boolean }) {
  return (
    <div className={h.omTable} data-ui="">
      <div className={h.omBar}>
        <span>선택한 회원 <b key={count}>{count}</b>명</span>
        <em data-on={count > 0 || undefined}>푸시 알림 보내기</em>
      </div>
      <div className={h.omHead}>
        <i className={h.box} data-on={header || undefined}><Check />{tap && <u className={h.tap} />}</i>
        <span>이름</span><span>지점</span><span>수강권</span>
      </div>
      {OM_PAGES[page].map(([n, b, pass], r) => (
        <div key={n} className={h.omRow} data-on={picked || undefined} style={vars({ "--r": r })}>
          <i className={h.box} data-on={picked || undefined}><Check /></i>
          <span>{n}</span><span>{b}</span><span>{pass}</span>
        </div>
      ))}
      <div className={h.omPages}><span data-on={page === 0 || undefined}>1</span><span data-on={page === 1 || undefined}>2</span></div>
    </div>
  );
}
function Onemove(p: HeroProps) {
  const step = useLoop(OM_MS);
  const chosen = step >= 2 ? 4 : 0;
  return (
    <div className={`${h.hero} ${h.om}`} data-step={step}>
      <div className={h.wrap}>
        <h1 className={`${h.h1} ${h.omH}`}>
          <span>{p.title[0]}</span>{" "}<span>{p.title[1]}</span>
        </h1>
        <div className={h.omHalves} aria-hidden="true">
          <div className={h.omHalf} data-on="">
            <OmTable page={1} header={false} picked={false} count={chosen} tap={step === 1} />
            <p className={h.cap}>2페이지에서 헤더 체크박스를 눌렀어요. 선택은 4명으로 늘었는데, 이 페이지에는 체크가 하나도 없어요.</p>
          </div>
          <div className={h.omHalf} data-on={step === 3 || undefined}>
            <OmTable page={0} header={false} picked={step === 3} count={chosen} />
            <p className={h.cap}>선택 목록에 들어간 건 1페이지 회원 네 명이에요. 이 목록이 그대로 푸시 알림과 수강권 부여 창으로 넘어가요.</p>
          </div>
        </div>
        <Meta p={p} className={h.omMeta} />
      </div>
    </div>
  );
}

/* ---------- wooteek (E): the shelf on the shop's main page, dragged 64px. Before commit 19b6d83 the release clicks the
   held card and its page opens; after it, past 10px the card ignores the click (products as in wooteekDrag, fictional;
   MARK IT is the main page's first slider) ---------- */
const WT_ITEMS: { name: string; price: string; hue: number; art: ReactNode }[] = [
  { name: "린넨 셔츠", price: "39,000원", hue: 350, art: <path d="M30 22 46 13q14 10 28 0l16 9 14 20-14 10-6-8v58H36V44l-6 8-14-10Z" /> },
  { name: "와이드 데님", price: "46,000원", hue: 215, art: <path d="M38 14h44l9 92H66l-6-60-6 60H29Z" /> },
  { name: "니트 베스트", price: "53,000원", hue: 95, art: <path d="M42 14h10q8 16 16 0h10l11 22-4 68H35l-4-68Z" /> },
  { name: "캔버스 토트", price: "60,000원", hue: 40, art: <><path d="M28 46h64l-6 58H34Z" /><path d="M45 46c0-40 30-40 30 0" fill="none" stroke="currentColor" strokeWidth="6" /></> },
  { name: "레더 로퍼", price: "67,000원", hue: 20, art: <path d="M16 80q4-22 28-20l22 11q28 2 38 15v8H16Z" /> },
  { name: "울 코트", price: "74,000원", hue: 250, art: <path d="M40 12h12l8 12 8-12h12l19 22-11 13-4-6 4 67H32l4-67-4 6-11-13Z" /> },
  { name: "코튼 캡", price: "81,000원", hue: 165, art: <><path d="M26 74q0-38 34-38t34 38Z" /><path d="M60 74h48q-4 12-22 12H60Z" /></> },
];
const WT_HELD = 2;
const WT_MS = [1300, 1000, 3200, 700, 1300, 1000, 3400, 700];
function Wooteek(p: HeroProps) {
  const step = useLoop(WT_MS, 6); // with reduced motion: after the fix, released, the click ignored
  const after = step >= 4;
  const k = step % 4; // 0 over the card, 1 pressed and dragged, 2 released, 3 back
  const far = k === 1 || k === 2;
  const held = WT_ITEMS[WT_HELD];
  return (
    <div className={`${h.hero} ${h.wt}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.wtPic} data-ui="">
          <nav className={h.wtNav} aria-hidden="true"><b>WOOTEEK</b><span>NEW</span><span>BEST</span><span>SALE</span></nav>
          <div className={h.wtText}>
            <div><Title p={p} /><Meta p={p} /></div>
            <div className={h.wtSide} aria-hidden="true">
              <p className={h.wtTabs}><span data-on={!after || undefined}>고치기 전</span><span data-on={after || undefined}>고친 뒤</span></p>
              <p className={h.cap}>
                <Stack at={(after ? 2 : 0) + (k === 2 ? 1 : 0)} items={[
                  "상품 줄의 카드를 잡고 64px 끌어요.",
                  "손을 떼자 브라우저가 같은 카드에 click 을 보내, 잡고 있던 상품의 상세 페이지가 열렸어요.",
                  "고친 뒤에는 카드가 누른 곳의 x 를 기억해요. 같은 줄을 다시 끌어요.",
                  "누른 곳에서 10px 넘게 움직였으니 뒤따라온 click 은 무시해요. 상세 페이지는 열리지 않아요.",
                ]} />
              </p>
            </div>
          </div>
          <div className={h.wtShelf} aria-hidden="true">
            <p className={h.wtSec}>MARK IT</p>
            <div className={h.wtView}>
              <div className={h.wtRow} data-far={far || undefined}>
                {WT_ITEMS.map((it, i) => (
                  <div key={it.name} className={h.wtItem} data-held={i === WT_HELD || undefined}>
                    <i style={vars({ "--h": it.hue })}><svg viewBox="0 0 120 120">{it.art}</svg></i>
                    <b>{it.name}</b><span>{it.price}</span>
                    {i === WT_HELD && <u className={h.wtCursor} data-down={k === 1 || undefined} />}
                  </div>
                ))}
              </div>
              <div className={h.wtPage} data-on={(!after && k === 2) || undefined}>
                <i style={vars({ "--h": held.hue })}><svg viewBox="0 0 120 120">{held.art}</svg></i>
                <div><code>/items/{WT_HELD + 1}</code><b>{held.name}</b><span>{held.price}</span><em>장바구니 담기</em></div>
              </div>
            </div>
            <div className={h.wtDist} data-over={(after && far) || undefined}>
              <b><Stack at={far ? 1 : 0} items={["0", "64"]} /><small>px</small></b>
              <span className={h.wtTrack}><i data-far={far || undefined} /><u><em>10px</em></u></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- eventplus (B): resetQueries('events') against the keys useHttpQuery builds, then the sidebar key that
   begins with its name (keys and calls as in eventplusCache; react-query 3.39.3 partialMatchKey compares from slot 0.
   The 32 calls by filter from blame of the current repository: 'event' 22, 'events' 8, 'reference' 1, 'references' 1) ---------- */
const EV_URL = "'/api/v1/admin/events'";
const EV_TALLY: [string, number][] = [["'event'", 22], ["'events'", 8], ["'reference'", 1], ["'references'", 1]];
const EV_MS = [1700, 3800, 1500, 4200];
function Eventplus(p: HeroProps) {
  const step = useLoop(EV_MS);
  const mar = step >= 2;
  const cmp = step === 1 || step === 3;
  const slot = (t: string, state?: "hit" | "miss" | "same") => <i data-s={state}>{t}</i>;
  return (
    <div className={`${h.hero} ${h.ev}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.bTop}>
          <div className={h.bText}>
            <Title p={p} />
            <Meta p={p} />
            <p className={h.cap} aria-hidden="true">
              <Stack at={step === 0 ? 0 : step === 1 ? 1 : 2} items={[
                "담당자를 배정한 뒤 부른 resetQueries('events') 는 0번 칸이 'events' 인 캐시를 찾아요.",
                "그런데 key 의 0번 칸은 언제나 URL 이었어요. 'events' 는 2번 칸에 있어서 찾은 캐시는 0개예요.",
                "사이드바 key 가 이름으로 시작하게 바뀐 뒤에는, refetchQueries(['adminEventCount']) 가 그 key 하나를 찾았어요.",
              ]} />
            </p>
          </div>
          <div className={h.evCard} data-ui="" aria-hidden="true">
            <p className={h.evCall}><code><Stack at={mar ? 1 : 0} items={["queryClient.resetQueries('events')", "queryClient.refetchQueries(['adminEventCount'])"]} /></code></p>
            <div className={h.evRow} data-filter="">
              <span>필터</span>
              <div className={h.evSlots}><Stack at={mar ? 1 : 0} items={[slot("'events'"), slot("'adminEventCount'")]} /></div>
            </div>
            <div className={h.evRow}>
              <span>의뢰 접수 목록</span>
              <div className={h.evSlots}>{slot(EV_URL, cmp ? "miss" : undefined)}{slot("{ params }")}{slot("'events'", step === 1 ? "same" : undefined)}</div>
            </div>
            <div className={h.evRow}>
              <span>사이드바 개수</span>
              <div className={h.evSlots}>
                <Stack at={mar ? 1 : 0} items={[
                  <>{slot(EV_URL, step === 1 ? "miss" : undefined)}{slot("{ params }")}</>,
                  <>{slot("'adminEventCount'", step === 3 ? "hit" : undefined)}{slot("state")}</>,
                ]} />
              </div>
            </div>
            <p className={h.evFound} data-on={cmp || undefined} data-hit={step === 3 || undefined}>
              찾은 캐시 <b><Stack at={step === 3 ? 1 : 0} items={["0", "1"]} /></b>개
            </p>
          </div>
        </div>
        <div className={h.bRow} aria-hidden="true">
          <p>지금 저장소의 resetQueries 호출 32곳, 필터별</p>
          <ol className={h.evTally}>
            {EV_TALLY.map(([f, n]) => <li key={f}><code>{f}</code><b>{n}<small>곳</small></b><span>찾은 캐시 0개</span></li>)}
          </ol>
        </div>
      </div>
    </div>
  );
}

/* ---------- sasurea (D): the 41 hooks of the same name in all four repositories, coloured by which copies are the same
   file, then sorted: 17 the same, 11 only the API address, 3 only quotes and blank lines, 10 the code (sasureaMatrix) ---------- */
const SA_REPOS = ["멘티", "멘토", "기업", "슈퍼관리자"];
const SA_ORDER = ["s", "r", "q", "c"] as const;
const SA_LABEL: Record<(typeof SA_ORDER)[number], string> = { s: "같음", r: "API 주소만 다름", q: "따옴표와 빈 줄만 다름", c: "코드가 다름" };
const SA_COLS = HOOKS.map(([name, g, why], i) => ({ name, g, why, i }));
const SA_SORTED = [...SA_COLS].sort((a, b) => SA_ORDER.indexOf(a.why) - SA_ORDER.indexOf(b.why) || a.i - b.i);
const SA_TO = new Map(SA_SORTED.map((c, k) => [c.i, k]));
const SA_N = Object.fromEntries(SA_ORDER.map((w) => [w, SA_COLS.filter((c) => c.why === w).length])) as Record<(typeof SA_ORDER)[number], number>;
const SA_MS = [2800, 1500, 5000];
function Sasurea(p: HeroProps) {
  const step = useLoop(SA_MS);
  let from = 1;
  return (
    <div className={`${h.hero} ${h.sa}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.saTop}>
          <div><Title p={p} /><Meta p={p} /></div>
          <p className={h.saBig} aria-hidden="true">
            <b><Stack at={step === 2 ? 1 : 0} items={[String(SA_COLS.length), String(SA_N.s)]} /></b>
            <span><Stack at={step === 2 ? 1 : 0} items={["이름이 같은 훅", "내용까지 같은 훅"]} /></span>
          </p>
        </div>
        <p className={h.saFacts} aria-hidden="true">
          {SA_ORDER.map((w) => <span key={w} data-w={w}>{SA_LABEL[w]} <b>{SA_N[w]}</b></span>)}
        </p>
        <div className={h.saGrid} aria-hidden="true">
          <div className={h.saRepos}>{SA_REPOS.map((r) => <span key={r}>{r}</span>)}</div>
          <div className={h.saCols} style={vars({ "--n": SA_COLS.length })}>
            {SA_COLS.map((c) => (
              <div key={c.name} style={vars({ "--d": (SA_TO.get(c.i) ?? c.i) - c.i, "--i": c.i })}>
                {c.g.split("").map((x, k) => <i key={k} data-g={x} />)}
              </div>
            ))}
          </div>
          <div className={h.saGroups} style={vars({ "--n": SA_COLS.length })}>
            {SA_ORDER.map((w) => {
              const start = from;
              from += SA_N[w];
              return <span key={w} style={{ gridColumn: `${start} / span ${SA_N[w]}` }}>{SA_LABEL[w]} {SA_N[w]}</span>;
            })}
          </div>
        </div>
        <p className={`${h.cap} ${h.saCap}`} aria-hidden="true">
          <Stack at={step} items={[
            "네 저장소의 src/hooks 에 모두 있는, 이름이 같은 파일 41개예요. 한 칸이 한 저장소의 복사본이에요.",
            "내용이 같은 복사본끼리 같은 색으로 칠했어요.",
            "내용까지 같은 파일은 17개였어요. 나머지 24개는 저장소마다 달라져 있었어요.",
          ]} />
        </p>
      </div>
    </div>
  );
}

/* ---------- fitdoc (C): the HTML the editor saves, drawn by the admin editor with its .ck-content stylesheet and by the
   member app's WebView with the HTML string only (data format as fitdocEditor writes it; rows from its ROWS; the editor
   draws each cell with 1px solid hsl(0, 0%, 75%)) ---------- */
const FD_ROWS = [["운동", "세트", "횟수", "메모"], ["힙 브릿지", "3", "15", "허리 들리지 않게"], ["스쿼트", "3", "12", "무릎 정렬 확인"]];
const FD_MS = [2800, 2800, 4200];
function FdTable() {
  return (
    <div className={h.fdTbl}>
      {FD_ROWS.map((r, i) => <div key={i}>{r.map((c) => <span key={c}>{c}</span>)}</div>)}
    </div>
  );
}
function Fitdoc(p: HeroProps) {
  const step = useLoop(FD_MS);
  const a = (t: string) => <mark>{t}</mark>;
  return (
    <div className={`${h.hero} ${h.fd}`} data-step={step}>
      <div className={h.wrap}>
        <div className={h.fdStage} aria-hidden="true">
          <div className={h.fdCode} data-on={step === 0 || undefined}>
            <p>에디터가 저장한 HTML</p>
            <pre>
              <span>&lt;figure {a('class="table"')}&gt;</span>
              <span>  &lt;table {a('class="ck-table-resized"')}&gt;</span>
              <span>    &lt;colgroup&gt;</span>
              <span>      &lt;col {a('style="width:25%;"')}&gt;</span>
              <span>      &lt;col {a('style="width:25%;"')}&gt;</span>
              <span>      …</span>
              <span>    &lt;/colgroup&gt;</span>
              <span>    &lt;tbody&gt;&lt;tr&gt;&lt;td&gt;운동&lt;/td&gt; …</span>
            </pre>
          </div>
          <div className={h.fdPane} data-k="ed" data-on={step === 1 || undefined}>
            <p><b>관리자 웹 에디터</b><span>.ck-content 스타일시트</span></p>
            <div className={h.fdDoc}><FdTable /></div>
          </div>
          <div className={h.fdPane} data-k="app" data-on={step === 2 || undefined}>
            <p><b>회원 앱 WebView</b><span>HTML 문자열만</span></p>
            <div className={h.fdDoc}><FdTable /></div>
          </div>
        </div>
        <div className={h.under}>
          <div><Title p={p} className={h.fdH} /><Meta p={p} /></div>
          <p className={h.cap} aria-hidden="true">
            <Stack at={step} items={[
              "에디터가 저장하는 건 HTML 과 클래스 이름, 열마다 적힌 인라인 값이에요.",
              "칸 테두리는 .ck-content 아래 규칙이에요. 관리자 웹은 이 스타일시트를 함께 불러와 칸마다 테두리를 그려요.",
              "회원 앱은 HTML 문자열만 받아서, 같은 표가 테두리 없이 글자만 늘어섰어요.",
            ]} />
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- biza (F): type only. The withdraw check compared the amount and the balance as strings
   (commits 7b47919 and 88c244b; Decimal in ca109bc by another developer); '1' and '2' decide it ---------- */
const BZ_OPERANDS: [string, string][] = [["보낼 수량", "'100'"], ["잔액", "'20.0000'"]];
const BZ_MS = [1900, 5200, 4800];
function Biza(p: HeroProps) {
  const step = useLoop(BZ_MS);
  const dec = step === 2 ? 1 : 0;
  const opd = ([k, v]: [string, string]) => <span className={h.bzOpd} data-k={k}><s>{v[0]}</s><u>{v[1]}</u><s>{v.slice(2)}</s></span>;
  return (
    <div className={`${h.hero} ${h.bz}`} data-step={step}>
      <div className={h.wrap}>
        <p className={h.bzExpr} aria-hidden="true">{opd(BZ_OPERANDS[0])}<i>&gt;</i>{opd(BZ_OPERANDS[1])}</p>
        <div className={h.bzText}>
          <div><Title p={p} /><Meta p={p} /></div>
          <div className={h.bzVerdict} aria-hidden="true">
            <code><Stack at={dec} items={["formValues.amount > balance", <>new Decimal(formValues.amount)<wbr />.comparedTo(balance) &gt; 0</>]} /></code>
            <strong data-ok={dec === 1 || undefined}><Stack at={dec} items={["false", "true"]} /></strong>
            <p className={h.cap}><Stack at={step} items={[
              "출금 화면은 보낼 수량과 잔액을 문자열 그대로 > 로 비교했어요.",
              "문자열은 앞 글자부터 비교해요. ‘1’ 이 ‘2’ 보다 앞이라 false 가 나오고, 잔액보다 많은 100 이 검사를 통과해요.",
              "Decimal 로 바꾼 비교는 두 값을 수로 읽어서 true 가 나와요.",
            ]} /></p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* a case without its own composition: the title beside its cover */
function Plain(p: HeroProps) {
  const Cover = p.cover;
  return (
    <div className={`${h.hero} ${h.plain}`}>
      <div className={`${h.wrap} ${h.plainIn}`}>
        <div><Title p={p} /><Meta p={p} /></div>
        {Cover && <div><Cover /></div>}
      </div>
    </div>
  );
}

const HEROES: Record<string, (p: HeroProps) => JSX.Element> = {
  dowhat: Dowhat, admin: Admin, refclone: Refclone, clinic: Clinic, together: Together, onemove: Onemove,
  wooteek: Wooteek, eventplus: Eventplus, sasurea: Sasurea, fitdoc: Fitdoc, biza: Biza,
};
export function Hero({ slug, ...p }: HeroProps & { slug: string }) {
  const C = HEROES[slug] ?? Plain;
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Live.Provider value={live}><div ref={ref}><C {...p} /></div></Live.Provider>;
}
