// The first screen of each case page. There is no shared hero layout: every case has its own composition, built from
// the thing that case turns on. Neighbouring cases never share an arrangement.
//   dowhat     the title beside a wall of the library's component names; a search lands on the one that already exists
//   admin      a full field of the accent; three counters of the same 39 contracts fold into one thick bar
//   refclone   the title, and under it the board of five candidate kits; the two a person chose stay lit
//   clinic     centred: one message with the link in it, and the card a messenger builds, empty and then filled
//   together   one edit, a problem count that climbs beside the title, and the names of the files it reaches
// One picture and one change at a time: a first screen with several things moving at once reads as noise.
//   onemove    two halves, two screens: one line of the title over each, the same 0.5px line and its device pixels
//   wooteek    a shelf dragged across the whole width, and under it the distance read out against the 10px threshold
//   eventplus  the board of stage counts first, the title under it: the server's row changes, the sidebar's row does not
//   sasurea    four repositories as four rows of 41 files of the same name; 17 of them are really the same
//   fitdoc     a table saved at 520px leaving the phone, then held to the screen's width
//   biza       '100' > '20.0000' as the largest type on the page; the first characters decide it, then Decimal does
// Every scene loops by itself, keeps one height through all its states (states share a grid cell), moves with
// transform and opacity (the one exception, the table's width, is the subject of its scene), and rests on its last
// state with reduced motion.
import { createContext, memo, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DS_COMPONENTS } from "../case/dsComponents";
import { AGENT, BO, LOOK, ROOMS } from "./refcloneBoard";
import h from "./heroes.module.css";

export type HeroProps = { no: string; company: string; name: string; period: string; title: string[]; cover?: () => JSX.Element };
const vars = (o: Record<string, string | number>) => o as CSSProperties;
const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** false while the hero is scrolled out of sight: its scene waits there, so nothing renders for a picture nobody sees */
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

/** a number that travels to `to` in `ms` (ease-out), for a distance that is read out while something moves */
function useTween(to: number, ms: number) {
  const [v, setV] = useState(to);
  const at = useRef(to);
  useEffect(() => {
    if (still() || ms <= 0) { at.current = to; setV(to); return; }
    const a = at.current, t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      at.current = a + (to - a) * (1 - Math.pow(1 - k, 3));
      setV(at.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return v;
}

/** how many columns a list has at this width (the scene needs it to know which row an item is on) */
function useCols(wide: number, narrow: number) {
  const [n, setN] = useState(wide);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const on = () => setN(mq.matches ? narrow : wide);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [wide, narrow]);
  return n;
}

function Title({ p, className = "" }: { p: HeroProps; className?: string }) {
  return <h1 className={`${h.h1} ${className}`}><span>{p.title[0]}</span>{" "}<span>{p.title[1]}</span></h1>;
}
function Meta({ p, className = "" }: { p: HeroProps; className?: string }) {
  return <p className={`${h.meta} ${className}`}><b>EP.{p.no}</b>{p.company}, {p.name}, {p.period}</p>;
}
/** several states of one text in one cell: only `at` shows, and the cell is as tall as the longest */
function Stack({ at, items }: { at: number; items: ReactNode[] }) {
  return <span className={h.stack}>{items.map((x, i) => <span key={i} data-on={i === at || undefined}>{x}</span>)}</span>;
}

/* ---------- dowhat: the library's own index, and a search that lands on what is already there ---------- */
const NAMES = Array.from(new Set(DS_COMPONENTS.map((c) => c.name)));
const FINDS: [string, string][] = [
  ["빈 목록 안내", "EmptyState"],
  ["표 + 정렬 + 페이지", "DataTable"],
  ["날짜 고르기", "DatePicker"],
  ["저장했다고 알리기", "Toast"],
  ["파일 올리는 창", "DialogUpload"],
];
/** the wall is its own component, so the search typing next to it does not render its two hundred names again on every key */
const Wall = memo(function Wall({ hit, row, cols }: { hit: string; row: number; cols: number }) {
  return (
    <div className={h.indexField} aria-hidden="true">
      <ul style={vars({ "--row": row, "--cols": cols })}>
        {NAMES.map((v) => <li key={v}><span data-hit={v === hit || undefined}>{`<${v} />`}</span></li>)}
      </ul>
    </div>
  );
});
function Index(p: HeroProps) {
  const live = useContext(Live);
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [q, hit] = FINDS[i];
  useEffect(() => {
    if (still()) { setN(q.length); return; }
    if (!live) return;
    const done = n >= q.length;
    const t = window.setTimeout(() => { if (!done) setN(n + 1); else { setN(0); setI((i + 1) % FINDS.length); } }, done ? 3800 : n === 0 ? 900 : 90);
    return () => window.clearTimeout(t);
  }, [n, i, q.length, live]);
  const found = n >= q.length;
  const cols = useCols(3, 2);
  // the wall travels to the found name and stays there until the next one is found. Its row is kept away from both
  // ends, so the wall always fills the field from top to bottom
  const [at, setAt] = useState(FINDS[0][1]);
  useEffect(() => { if (found) setAt(hit); }, [found, hit]);
  const rows = Math.ceil(NAMES.length / cols);
  const row = Math.min(Math.max(Math.floor(Math.max(0, NAMES.indexOf(at)) / cols), 8), Math.max(8, rows - 9));
  return (
    <div className={`${h.hero} ${h.index}`}>
      <Wall hit={found ? hit : ""} row={row} cols={cols} />
      <div className={h.indexIn}>
        <Title p={p} />
        <Meta p={p} />
        <div className={h.find} aria-hidden="true">
          <span>찾기</span>
          <b>{q.slice(0, n)}<i /></b>
          <em data-on={found || undefined}><code>{`<${at} />`}</code>이미 있어요</em>
        </div>
      </div>
    </div>
  );
}

/* ---------- admin: the same 39 contracts counted in three places, then once (counts from commit 4170f679fa) ---------- */
const Q_BEFORE: { k: string; parts: [string, number][] }[] = [
  { k: "계약 상태", parts: [["등록", 16], ["활성", 23]] },
  { k: "대기 단계", parts: [["납부 확인 대기", 15], ["이용 준비 대기", 1], ["대기 없음", 23]] },
  { k: "상태 롤업 탭", parts: [["7행", 39]] },
];
const Q_AFTER: [string, number, boolean?][] = [["납부 확인", 15], ["이용 준비", 1], ["권리 부여", 5, true], ["처리 완료", 18]];
const Q_MS = [4200, 5200];
function Bars(p: HeroProps) {
  const after = useLoop(Q_MS) === 1;
  const seg = (n: string, v: number, hot?: boolean) => (
    <i key={n} style={{ flexGrow: v }} data-hot={hot || undefined} data-size={v < 3 ? "xs" : v < 8 ? "s" : undefined}><b>{n}</b><em>{v}</em></i>
  );
  return (
    <div className={`${h.hero} ${h.bars}`} data-after={after || undefined}>
      <div className={h.barsIn}>
        <Title p={p} />
        <Meta p={p} />
        <div className={h.barsPic} aria-hidden="true">
          <div className={h.barsBefore}>
            {Q_BEFORE.map(({ k, parts }) => (
              <div key={k} className={h.barRow}><span>{k}</span><div className={h.bar}>{parts.map(([n, v]) => seg(n, v))}</div><strong>= 39</strong></div>
            ))}
          </div>
          <div className={h.barsAfter}>
            <div className={h.barRow}><span>처리 현황</span><div className={h.bar}>{Q_AFTER.map(([n, v, hot]) => seg(n, v, hot))}</div><strong>= 39</strong></div>
          </div>
        </div>
        <p className={h.barsCap} aria-hidden="true">
          <Stack at={after ? 1 : 0} items={[
            "같은 39건을 세 곳에서 다른 이름으로 셌어요. ‘대기 없음’ 23건에는 숙박권을 아직 못 준 5건이 섞여 있었어요.",
            "네 단계에 한 번씩만 세요. 섞여 있던 5건은 ‘권리 부여’ 단계에서 오늘 할 일로 보여요.",
          ]} />
        </p>
      </div>
    </div>
  );
}

/* ---------- refclone: the two references the agent kept choosing, over the board of five a person chooses from ---------- */
const SHEET_MS = [4200, 5000];
const PICKED = ["A", "C"]; // what was really chosen for the back office (refcloneBoard)
function Sheet(p: HeroProps) {
  const chosen = useLoop(SHEET_MS) === 1;
  return (
    <div className={`${h.hero} ${h.sheet}`} data-chosen={chosen || undefined}>
      <div className={h.sheetIn}>
        <Title p={p} />
        <Meta p={p} />
        <p className={h.sheetCap} aria-hidden="true">
          <Stack at={chosen ? 1 : 0} items={[`레퍼런스 고르기까지 맡기면 ${AGENT[0]} 과 ${AGENT[1]} 가 번갈아 나왔어요.`, "그래서 후보 다섯 개를 보드에 올리고 사람이 고르게 했어요. 콘솔은 A 와 C 로 만들었어요."]} />
        </p>
      </div>
      <div className={h.sheetTop} aria-hidden="true">
        <div className={h.kits}>
          {BO.map((x) => {
            const L = LOOK[x.k];
            return (
              <div key={x.k} className={h.kit} data-pick={PICKED.includes(x.k) || undefined} style={vars({ "--bg": L.bg, "--ink": L.ink, "--acc": L.acc, "--card": L.card, "--r": L.r + "px" })}>
                <div className={h.kitScreen}>
                  <i className={h.kitSide} />
                  <div className={h.kitMain}>
                    <b>오늘 체크인</b>
                    {!L.dense && !L.rows && <div className={h.kitKpi}>{[12, 4, 2].map((v) => <span key={v}>{v}</span>)}</div>}
                    {ROOMS.slice(0, L.dense ? 6 : 3).map((r, i) => <span className={h.kitRow} key={r}><em>{r}</em><em>{i % 2 ? "대기" : "완료"}</em></span>)}
                  </div>
                  {L.panel && <div className={h.kitPanel}><b>결제 상세</b><span>객실, 결제 이력</span></div>}
                </div>
                <p><b>{x.k}</b>{x.name}<span>{x.kind}</span></p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------- clinic: one message with the link in it. The card a messenger builds is empty, then filled ---------- */
const SHARE_MS = [3800, 4800];
function Share(p: HeroProps) {
  const on = useLoop(SHARE_MS) === 1;
  const at = on ? 1 : 0;
  return (
    <div className={`${h.hero} ${h.share}`} data-on={on || undefined}>
      <div className={h.shareIn}>
        <Title p={p} />
        <Meta p={p} />
        <div className={h.thread} aria-hidden="true">
          <p className={h.bubble}>여기 성장클리닉 괜찮대요</p>
          <div className={h.link}>
            <div className={h.linkImg}>
              <em>이미지 없음</em>
              <div><b>성장클리닉</b><span>우리 아이 키 성장 상담</span></div>
            </div>
            <div className={h.linkBody}>
              <b><Stack at={at} items={["https://병원-주소 (예시)", "성장클리닉 | 우리 아이 키 성장 상담"]} /></b>
              <span><Stack at={at} items={["제목과 설명을 읽지 못해 주소만 보여요", "성장 검사부터 상담까지, 성장 단계에 맞춘 진료"]} /></span>
            </div>
          </div>
        </div>
        <p className={h.shareCap} aria-hidden="true">
          <Stack at={at} items={["메신저가 처음 받은 HTML 에는 제목도 이미지도 없었어요.", "서버에서 메타데이터를 만들어 보내면, 같은 링크에 카드가 생겨요."]} />
        </p>
      </div>
    </div>
  );
}

/* ---------- together: one field added in member.ts, and the type errors reach files that are not about members ---------- */
const SPREAD_FILES = ["memberPass.ts", "memberReservation.ts", "programSchedule.ts", "reservationHistory.ts", "trainer.ts", "pass.ts", "program.ts"];
const SPREAD_MS = [1800, 1100, ...SPREAD_FILES.map(() => 520), 2600, 4200];
function Spread(p: HeroProps) {
  const step = useLoop(SPREAD_MS);
  const typed = step >= 1;
  const fixed = step === SPREAD_MS.length - 1;
  const shown = fixed ? 0 : Math.max(0, Math.min(SPREAD_FILES.length, step - 1));
  return (
    <div className={`${h.hero} ${h.spread}`} data-fixed={fixed || undefined}>
      <div className={h.spreadIn}>
        <div className={h.spreadHead}>
          <Title p={p} />
          <Meta p={p} />
        </div>
        <div className={h.spreadPic} aria-hidden="true">
          <p className={h.count}><span>문제</span><b key={shown}>{shown}</b></p>
          <div className={h.edit}>
            <p><i />member.ts</p>
            <pre>
              <span>{"export const franchiseSummarySchema = z.object({"}</span>
              <span>{"  id: z.number(),"}</span>
              <span>{"  name: z.string(),"}</span>
              <span data-new="" data-on={typed || undefined}>{"  region: z.string(),"}</span>
              <span>{"});"}</span>
            </pre>
            <p className={h.editCap}>
              <Stack at={fixed ? 2 : typed ? 1 : 0} items={["회원 파일에 있던 지점 요약에 필드 하나를 추가해요.", "필드 하나를 추가했을 뿐이에요.", "지점 요약을 지점 파일로 옮긴 뒤에는 같은 수정에 문제가 0개예요."]} />
            </p>
          </div>
          <ul className={h.files}>
            {SPREAD_FILES.map((f, i) => <li key={f} data-on={i < shown || undefined}>{f}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- onemove: the same border-b-[0.5px] on two screens; each half is one screen, under one line of the title ---------- */
const HALVES: { dpr: number; rows: number; cols: number; lit: number; who: string; cap: string }[] = [
  { dpr: 2, rows: 8, cols: 24, lit: 4, who: "기기 픽셀 비율 2", cap: "기기 픽셀 1개가 곧 0.5px 이라, 적은 대로 그려져요." },
  { dpr: 1, rows: 4, cols: 12, lit: 2, who: "기기 픽셀 비율 1", cap: "0.5px 은 기기 픽셀 1개로 올림돼, 1px 로 그려져요." },
];
const HALVES_MS = [2200, 4600];
function Halves(p: HeroProps) {
  const lit = useLoop(HALVES_MS) === 1;
  return (
    <div className={`${h.hero} ${h.halves}`} data-lit={lit || undefined}>
      <Title p={p} className={h.halvesH} />
      {HALVES.map((x) => (
        <div key={x.dpr} className={h.half} data-dpr={x.dpr} aria-hidden="true">
          <i className={h.hair} />
          <div className={h.px} style={vars({ "--cols": x.cols })}>
            {Array.from({ length: x.rows * x.cols }, (_, i) => <i key={i} data-on={Math.floor(i / x.cols) === x.lit || undefined} style={vars({ "--c": i % x.cols })} />)}
          </div>
          <p className={h.halfCap}><b>{x.who}</b>{x.cap}</p>
        </div>
      ))}
      <Meta p={p} className={h.halvesMeta} />
    </div>
  );
}

/* ---------- wooteek: a shelf dragged 120px. Before 19b6d83 the release counted as a click; after it, past 10px it does not ---------- */
const SHELF = ["린넨 셔츠", "와이드 데님", "니트 베스트", "캔버스 토트", "레더 로퍼", "코튼 캡", "울 가디건", "스웨이드 백", "코듀로이 팬츠"];
const HELD = 2; // the card the pointer holds
const DRAG_MS = [1600, 1250, 3000, 1600, 1250, 3400];
const DRAG_SAYS = [
  "고치기 전이에요. 상품 줄을 끌어서 넘겨요.",
  "mousedown, mousemove 120px",
  "mouseup 뒤에 click 이 따라와, 잡고 있던 상품의 상세 화면으로 넘어갔어요.",
  "고친 뒤예요. 같은 줄을 다시 끌어요.",
  "mousedown, mousemove 120px",
  "누른 곳에서 10px 넘게 움직였으니, 뒤따라온 click 은 무시해요.",
];
function Drag(p: HeroProps) {
  const step = useLoop(DRAG_MS);
  const far = step === 1 || step === 2 || step === 4 || step === 5;
  const px = useTween(far ? 120 : 0, step === 1 || step === 4 ? 1000 : 520);
  const down = step === 1 || step === 4;
  const after = step >= 3;
  return (
    <div className={`${h.hero} ${h.drag}`} data-after={after || undefined}>
      <div className={h.dragHead}>
        <Title p={p} />
        <Meta p={p} />
      </div>
      <div className={h.shelf} aria-hidden="true">
        <div className={h.shelfRow} style={{ transform: `translate3d(${-px}px, 0, 0)` }}>
          {SHELF.map((n, i) => (
            <div key={n} className={h.item} data-hit={(step === 2 && i === HELD) || undefined}>
              <i style={{ background: `hsl(${(i * 47 + 18) % 360} 20% 84%)` }}><b>{n}</b>{i === HELD && <u data-down={down || undefined} />}</i>
            </div>
          ))}
        </div>
      </div>
      <div className={h.dist} aria-hidden="true" data-over={(after && px > 10) || undefined}>
        <b>{Math.round(px)}<small>px</small></b>
        <span><Stack at={step} items={DRAG_SAYS} /></span>
      </div>
    </div>
  );
}

/* ---------- eventplus: one event moves a stage. The server's counts change at once; the sidebar's stay until a reload
   (stages and counts as in the cache demo). The board comes first and the title sits under it ---------- */
const EV_STAGES: [string, number, number?][] = [["의뢰 접수", 3], ["구체화 진행", 2, 1], ["입찰 진행", 4, 5], ["미팅 진행", 1], ["계약 진행", 2], ["매칭 완료", 5], ["정산 진행", 1]];
const EV_SAYS = [
  "행사 하나를 ‘구체화 진행’에서 ‘입찰 진행’으로 넘겨요.",
  "서버의 단계별 개수는 바로 바뀌어요.",
  "상세 화면의 refetch 는 상세 key 하나만 다시 가져와요. 그래서 사이드바의 두 숫자가 서버와 달라요.",
  "새로고침으로 레이아웃이 다시 마운트돼야 사이드바 숫자가 맞았어요.",
];
const EV_MS = [1900, 1700, 4800, 3200];
function Gap(p: HeroProps) {
  const step = useLoop(EV_MS);
  const moved = step >= 1;
  const synced = step === 3;
  const row = (shown: (v: number, after?: number) => number, off?: (after?: number) => boolean) =>
    EV_STAGES.map(([n, v, after]) => {
      const x = shown(v, after);
      return <b key={n} className={h.cell} data-off={off?.(after) || undefined}><em key={x}>{x}</em></b>;
    });
  return (
    <div className={`${h.hero} ${h.gap}`} data-step={step}>
      <div className={h.gapIn}>
        <div className={h.board} aria-hidden="true">
          <span />
          {EV_STAGES.map(([n]) => <span key={n} className={h.stage}>{n}</span>)}
          <span className={h.lane}><i className={h.chip}><span>기업 송년회</span></i></span>
          <span className={h.rowName}>서버</span>
          {row((v, after) => (moved && after !== undefined ? after : v))}
          <span className={h.rowName}>사이드바</span>
          {row((v, after) => (synced && after !== undefined ? after : v), (after) => moved && !synced && after !== undefined)}
        </div>
        <div className={h.gapText}>
          <div><Title p={p} /><Meta p={p} /></div>
          <p className={h.gapSay} aria-hidden="true"><Stack at={step} items={EV_SAYS} /></p>
        </div>
      </div>
    </div>
  );
}

/* ---------- sasurea: files of the same name in four repositories (hash compare): 41 in src/hooks, 17 of them identical ---------- */
const REPOS = ["mentee", "mentor", "enterprise", "super"];
const SAME = 17, ALL = 41;
const MATRIX_MS = [2800, 5000];
function Matrix(p: HeroProps) {
  const split = useLoop(MATRIX_MS) === 1;
  const at = split ? 1 : 0;
  return (
    <div className={`${h.hero} ${h.matrix}`} data-split={split || undefined}>
      <div className={h.matrixIn}>
        <Title p={p} />
        <Meta p={p} />
        <div className={h.grid} aria-hidden="true">
          <div className={h.gridHead}>{REPOS.map((r) => <span key={r}>{r}</span>)}</div>
          <div className={h.gridFiles}>
            {Array.from({ length: ALL }, (_, i) => (
              <div key={i} data-diff={i >= SAME || undefined} style={vars({ "--i": i })}><i /><i /><i /><i /></div>
            ))}
          </div>
        </div>
        <p className={h.tally} aria-hidden="true">
          <b><Stack at={at} items={[ALL, SAME]} /></b>
          <span><Stack at={at} items={["네 저장소의 src/hooks 에 모두 있는, 이름이 같은 파일이에요.", "그중 내용까지 같은 파일이에요. 나머지 24개는 저장소마다 달라져 있었어요."]} /></span>
        </p>
      </div>
    </div>
  );
}

/* ---------- fitdoc: the editor saved the table at 520px; the app's WebView had no rule to hold it to the screen ---------- */
const TABLE = [["운동", "세트", "횟수", "메모"], ["힙 브릿지", "3", "15", "허리 고정"], ["스쿼트", "3", "12", "무릎 정렬"], ["런지", "2", "10", "보폭 유지"]];
const OVER_MS = [3800, 4600];
function Overflow(p: HeroProps) {
  const fixed = useLoop(OVER_MS) === 1;
  return (
    <div className={`${h.hero} ${h.over}`} data-fixed={fixed || undefined}>
      <div className={h.overIn}>
        <div className={h.overText}>
          <Title p={p} />
          <Meta p={p} />
          <p className={h.overRule} aria-hidden="true">
            <Stack at={fixed ? 1 : 0} items={[
              <>에디터가 저장한 값<code>{"style=\"width:520px\""}</code></>,
              <>앱에 넣은 규칙<code>{".table { max-width: 100% }"}</code></>,
            ]} />
          </p>
        </div>
        <div className={h.device} aria-hidden="true">
          <i className={h.island} />
          <div className={h.deviceScreen}>
            <b>주간 운동 처방</b>
            <p>이번 주는 <mark>하체 가동성</mark>을 먼저 회복합니다.</p>
            {/* the table's width is what the story is about, so it is the one thing here that changes size */}
            <div className={h.tbl}>
              {TABLE.map((r, i) => <div key={i}>{r.map((c) => <span key={c}>{c}</span>)}</div>)}
            </div>
            <p>표 아래의 영상으로 동작을 확인해 주세요.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- biza: the withdraw check compared the amount and the balance as strings (values as in the compare demo).
   The comparison is the largest type on the page; '1' and '2' decide it ---------- */
const OPERANDS: [string, string][] = [["보낼 수량", "'100'"], ["잔액", "'20.0000'"]];
const DIGITS_MS = [1900, 5200, 4600];
const DIGITS_SAYS = [
  "출금 화면은 보낼 수량과 잔액을 문자열 그대로 > 로 비교했어요.",
  "문자열은 앞 글자부터 비교해요. ‘1’ 이 ‘2’ 보다 앞이라 false 가 나오고, 잔액보다 많은 100 이 검사를 통과해요.",
  "5월 22일에 Decimal 비교로 바뀐 뒤에는 수로 읽어서 true 가 나와요.",
];
function Digits(p: HeroProps) {
  const step = useLoop(DIGITS_MS);
  const dec = step === 2 ? 1 : 0;
  const opd = ([k, v]: [string, string]) => <span className={h.opd} data-k={k}><s>{v[0]}</s><u>{v[1]}</u><s>{v.slice(2)}</s></span>;
  return (
    <div className={`${h.hero} ${h.digits}`} data-step={step}>
      <div className={h.digitsIn}>
        <p className={h.expr} aria-hidden="true">{opd(OPERANDS[0])}<i>&gt;</i>{opd(OPERANDS[1])}</p>
        <div className={h.digitsText}>
          <div><Title p={p} /><Meta p={p} /></div>
          <div className={h.verdict} aria-hidden="true">
            <code><Stack at={dec} items={["amount > balance", "new Decimal(amount).comparedTo(balance) > 0"]} /></code>
            <strong data-ok={dec === 1 || undefined}><Stack at={dec} items={["false", "true"]} /></strong>
            <p><Stack at={step} items={DIGITS_SAYS} /></p>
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
      <div className={h.plainIn}>
        <div><Title p={p} /><Meta p={p} /></div>
        {Cover && <div className={h.plainArt}><Cover /></div>}
      </div>
    </div>
  );
}

const HEROES: Record<string, (p: HeroProps) => JSX.Element> = {
  dowhat: Index, admin: Bars, refclone: Sheet, clinic: Share, together: Spread, onemove: Halves,
  wooteek: Drag, eventplus: Gap, sasurea: Matrix, fitdoc: Overflow, biza: Digits,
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
