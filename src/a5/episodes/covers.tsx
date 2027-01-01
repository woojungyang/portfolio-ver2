// Cover pictures for the case list (/case). Each one is a small scene from the case's own facts, drawn in code, and a
// different scene of the same story from the case's hero: the two commands on a real app, the notice bar that points at the
// screen to go to, a day of rejected references, the file that made each address's head, the import pairs around common.ts,
// page 1's members picked from page 2, the click that reaches the card before the slider, two block folders becoming one,
// the same route in four repositories, a selector with a space that matches nothing, one [token] file taking each token's name.
// The newer covers run only while they are on screen (useRun). Reduced motion shows the final frame.
import { useEffect, useRef, useState } from "react";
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

/** Steps 0..steps-1 every ms while the cover is at least a quarter on screen, and stops while it is not. */
function useRun(ms: number, steps: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setI(steps - 1);
      return;
    }
    let t: ReturnType<typeof setInterval> | undefined;
    const stop = () => {
      if (t) clearInterval(t);
      t = undefined;
    };
    const start = () => {
      if (!t) t = setInterval(() => setI((x) => (x + 1) % steps), ms);
    };
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      start();
      return stop;
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.25 });
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [ms, steps]);
  return [i, ref] as const;
}

/* dowhat: the two commands put back on 9.17, run on a throwaway worktree of a real admin app on 12.16
   (DowhatCase.tsx act 3: /ds-make 45 min with every gate passed; the first /ds-fix stopped before editing, scan.mjs ended
   with 'ast-grep not found'; the second audited 12 locked files and fixed the 2 with violations, 0 lines outside the scope) */
const RUNS: [string, string, string, "ok" | "stop"][] = [
  ["/ds-make", "요구 한 줄로 새 화면", "게이트 모두 통과", "ok"],
  ["/ds-fix", "편집 전에 중단", "ast-grep not found", "stop"],
  ["/ds-fix", "파일 12개 중 2개 수정", "범위 밖 변경 0줄", "ok"],
];
function Dowhat() {
  const [i, ref] = useRun(1300, 7);
  return (
    <div ref={ref} className={k.term}>
      <p className={k.termHead}>실제 어드민 앱의 일회용 작업 트리</p>
      <ol>
        {RUNS.map(([cmd, res, sub, st], j) => (
          <li key={j} data-on={i >= j || undefined} data-st={st}>
            <code>{cmd}</code>
            <p>
              <b>{res}</b>
              <small>{sub}</small>
            </p>
          </li>
        ))}
      </ol>
      <p className={k.termFoot}>다시 배포한 명령 두 개, 지시문 210줄</p>
    </div>
  );
}

/* admin: the proxy booking form's notice bar, in its 12.9 wording (adminProxy.tsx step 3): it names the reason and the
   screen to open; after the visit the open button stays beside 새로고침, and the refresh turns it into 반영 완료 */
function Admin() {
  const [i, ref] = useRun(1300, 7);
  const back = i >= 2;
  const checking = i === 3;
  const done = i >= 4;
  return (
    <div ref={ref} className={k.dlg} data-done={done || undefined}>
      <p className={k.dlgHead}>예약 등록</p>
      <div className={k.dlgRows}>
        <div><span>계약</span><i>별장형, 1203호</i></div>
        <div>
          <span>예약 계정</span>
          <i className={k.swap} data-off={!done || undefined}>
            <span data-on={!done || undefined}>연결된 회원 없음</span>
            <span data-on={done || undefined}>수분양자 A (본인)</span>
          </i>
        </div>
      </div>
      <div className={`${k.bar} ${k.swap}`}>
        <div data-on={!done || undefined}>
          <em>!</em>
          <b>계정 미발급 (수분양자 상세에서 계정 발급 필요)</b>
          <p className={k.barBtns}>
            <span data-tap={i === 1 || undefined}>수분양자 상세 열기</span>
            <span data-on={back || undefined} data-tap={checking || undefined}>{checking ? "확인 중" : "새로고침"}</span>
          </p>
        </div>
        <div data-on={done || undefined} data-done="">
          <em>✓</em>
          <b>반영 완료</b>
        </div>
      </div>
      <div className={k.dlgFoot}>
        <span>취소</span>
        <span data-on={done || undefined}>등록</span>
      </div>
    </div>
  );
}

/* refclone: the ten rounds of 2026-11-12 in which the agent set a new reference (refcloneBoard.tsx ROUNDS), in order and
   every one answered with a rejection; a name already seen carries its count. Then the kits picked on the board
   ('백오피스에서 A, C, 고객용은 F') and the answer to what was built from them ('제일 잘 나온 것 같은데') */
const ROUNDS: string[][] = [
  ["Linear", "Stripe"],
  ["Mews", "Cloudbeds"],
  ["shadcn", "Linear", "Stripe"],
  ["핀터레스트의 예약, 청구 표"],
  ["Kamra PMS"],
  ["갤러리의 객실 대시보드"],
  ["Kamra PMS"],
  ["shadcn", "Ant Design Pro", "TailAdmin"],
  ["Meetalo", "앱 키트 하나"],
  ["Nexus CRM"],
];
const ROUND_TEXT = ROUNDS.map((r, j) =>
  r.map((p) => {
    const seen = ROUNDS.slice(0, j).filter((x) => x.includes(p)).length;
    return seen ? `${p} (${seen + 1}번째)` : p;
  }).join(", "),
);
function RefClone() {
  const [i, ref] = useRun(700, 17);
  const n = Math.min(i + 1, ROUNDS.length);
  return (
    <div ref={ref} className={k.day}>
      <div className={k.lane}>
        <p className={k.laneHead}><span>에이전트가 고른 레퍼런스</span><b>반려 {n}번</b></p>
        <div className={k.slots}>
          {ROUNDS.map((_, j) => <i key={j} data-on={j < n || undefined} data-now={j === n - 1 || undefined} />)}
        </div>
        <p className={k.laneNow}>{i < ROUNDS.length ? `${n}회차 ${ROUND_TEXT[n - 1]}` : "열 번 모두 반려"}</p>
      </div>
      <div className={k.lane}>
        <p className={k.laneHead}><span>후보 보드에서 제가 고른 뒤</span></p>
        <div className={k.slots} data-two="">
          <i data-kind="pick" data-on={i >= 10 || undefined} />
          <i data-kind="ok" data-on={i >= 11 || undefined} />
        </div>
        <div className={`${k.laneNow} ${k.swap}`}>
          <span data-on={i < 10 || undefined}>&nbsp;</span>
          <span data-on={(i >= 10 && i < 11) || undefined}>‘백오피스에서 A, C, 고객용은 F’</span>
          <span data-on={i >= 11 || undefined}>‘제일 잘 나온 것 같은데’</span>
        </div>
      </div>
    </div>
  );
}

/* clinic: the file under src/app that made each address's head. Until the morning of 9.17 every address took the root
   layout's; that day the home page got its own page.tsx (HomeClient split) and four folders a layout.tsx.
   app/event/[id] has no metadata file and still takes event/layout.tsx, the list's card (clinic.tsx act 4) */
const HEADS: [string, string, boolean?][] = [
  ["/", "page.tsx"],
  ["/introduce", "introduce/layout.tsx"],
  ["/clinic", "clinic/layout.tsx"],
  ["/questionnaire", "questionnaire/layout.tsx"],
  ["/event", "event/layout.tsx"],
  ["/event/[id]", "event/layout.tsx", true],
];
function Clinic() {
  const [i, ref] = useRun(800, 12);
  const after = i >= 3;
  return (
    <div ref={ref} className={k.heads}>
      <div className={k.headsTop}>
        <span>head 를 만든 파일 (src/app)</span>
        <b className={k.swap}>
          <span data-on={!after || undefined}>나누기 전</span>
          <span data-on={after || undefined}>나눈 뒤</span>
        </b>
      </div>
      <ul>
        {HEADS.map(([path, file, inherit], j) => {
          const on = i >= 3 + j;
          return (
            <li key={path} data-on={on || undefined}>
              <code>{path}</code>
              <span className={k.swap}>
                <code data-on={!on || undefined}>layout.tsx (루트)</code>
                <code data-on={on || undefined}>{file}{inherit && <em>목록 카드</em>}</code>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* together: model files that import each other, commit by commit (togetherCycles.tsx STATES, 2024-12-11 to 12-16).
   The pairs fell to 2 when common.ts came in and went back to 2 when it reached 85 lines and took the reservation enum */
const PAIRS: [string, number, string][] = [
  ["처음", 0, "지점 타입이 다섯 파일에 따로, 쌍 없음"],
  ["합침", 5, "합친 스키마를 고치던 파일에 둠"],
  ["21줄", 2, "스키마 네 개를 common.ts 로"],
  ["30줄", 1, "common.ts 가 모델 파일을 import"],
  ["85줄", 2, "common.ts ⇄ memberReservation.ts"],
  ["삭제", 1, "스키마를 주인 파일로 옮김"],
  ["끝", 0, "남은 import 를 고쳐 0"],
];
function Together() {
  const [i, ref] = useRun(1100, 11);
  const at = Math.min(i, PAIRS.length - 1);
  return (
    <div ref={ref} className={k.pairs}>
      <p className={k.pairsTop}>
        <span>서로를 import 하는 모델 파일</span>
        <b key={at}>{PAIRS[at][1]}쌍</b>
      </p>
      <div className={k.chart}>
        {PAIRS.map(([label, n], j) => (
          <div key={j} data-on={j <= at || undefined} data-now={j === at || undefined} data-common={(j >= 2 && j <= 4) || undefined}>
            <i style={{ height: `${4 + n * 17}px` }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className={`${k.pairsNote} ${k.swap}`}>
        {PAIRS.map(([, , note], j) => <span key={j} data-on={j === at || undefined}>{note}</span>)}
      </div>
    </div>
  );
}

/* onemove: the member table before d369ad3 (the names are the demo's made-up ones). The header box is switched on and
   off on page 1, the page moves to 2, and the header box there runs the handler made while page 1 was shown:
   page 1's four members go into the selection that the push modal receives, isPageSelected turns true, and not one
   page 2 row is checked (onemove.tsx act 3) */
const PAGE1 = [["김다온", "강남점"], ["이한결", "강남점"], ["박소율", "역삼점"], ["최윤후", "역삼점"]];
const PAGE2 = [["정하린", "강남점"], ["한서진", "역삼점"], ["오지안", "강남점"], ["윤도경", "역삼점"]];
function Onemove() {
  const [i, ref] = useRun(1150, 9);
  const page = i >= 3 ? 2 : 1;
  const picked = i === 1 || i >= 4;
  const rows = page === 1 ? PAGE1 : PAGE2;
  const rowOn = i === 1;
  const wrong = i >= 4;
  return (
    <div ref={ref} className={k.mt}>
      <div className={k.mtCard}>
        <div className={k.mtTop}>
          <b>전체 회원 8명</b>
          <span className={k.pager}>
            <i data-on={page === 1 || undefined}>1</i>
            <i data-on={page === 2 || undefined} data-tap={i === 3 || undefined}>2</i>
          </span>
        </div>
        <div className={k.mtHead}>
          <i className={k.cb} data-on={i === 1 || i >= 4 || undefined} data-tap={i === 1 || i === 2 || i === 4 || undefined} />
          <span>이름</span>
          <span>지점</span>
        </div>
        {rows.map(([name, branch]) => (
          <div key={name} className={k.mtRow}>
            <i className={k.cb} data-on={rowOn || undefined} />
            <span>{name}</span>
            <span>{branch}</span>
          </div>
        ))}
        <div className={k.mtSel} data-wrong={wrong || undefined}>
          <p>
            <b>선택 {picked ? 4 : 0}명</b>
            <span data-on={picked || undefined}>푸시 알림 보내기</span>
          </p>
          <small data-on={picked || undefined}>김다온, 이한결, 박소율, 최윤후</small>
        </div>
      </div>
      <div className={`${k.mtCap} ${k.swap}`}>
        <span data-on={i < 3 || undefined}>1페이지에서 전체 선택을 켰다 껐어요</span>
        <span data-on={i === 3 || undefined}>2페이지로 넘겼어요</span>
        <span data-on={i >= 4 || undefined}>2페이지에서 눌렀는데 1페이지 회원이 선택됐어요</span>
      </div>
    </div>
  );
}

/* wooteek: where the click goes after a drag that ends on the same card. It starts on the ItemCard div, whose onClick
   navigates, and only then reaches .slick-list, where react-slick's clickHandler calls stopPropagation (bubble phase).
   From 9.4 the card checks the drag itself: past 10px, !isDragging is false and the click does nothing */
function Wooteek() {
  const [i, ref] = useRun(1250, 8);
  const fixed = i >= 4;
  const at = fixed ? 2 : i >= 2 ? 0 : 2;
  return (
    <div ref={ref} className={k.bub}>
      <p className={k.bubTop}>
        <span>끌었다가 같은 카드 위에서 손을 뗐을 때</span>
        <b className={k.swap}>
          <span data-on={!fixed || undefined}>고치기 전</span>
          <span data-on={fixed || undefined}>고친 뒤</span>
        </b>
      </p>
      <div className={k.layers}>
        <div data-d="0" data-hit={(!fixed && i >= 2) || undefined}>
          <code>.slick-list</code>
          <span className={k.swap}>
            <small data-on={(fixed || i < 2) || undefined}><code>clickHandler</code></small>
            <small data-on={(!fixed && i >= 2) || undefined}><code>stopPropagation()</code>, 이미 이동한 뒤</small>
          </span>
        </div>
        <div data-d="1">
          <code>.slick-track</code>
        </div>
        <div data-d="2" data-hit={(!fixed && i === 1) || undefined} data-ok={(fixed && i >= 5) || undefined}>
          <code>ItemCard</code>
          <span className={k.swap}>
            <small data-on={(i === 0 || (fixed && i < 5)) || undefined}><code>onClick</code></small>
            <small data-on={(!fixed && i >= 1) || undefined}><code>navigation(`/items/3`)</code></small>
            <small data-on={(fixed && i >= 5) || undefined}>10px 넘게 움직였으니 무시</small>
          </span>
        </div>
        <i className={k.dot} data-at={at} data-show={(i >= 1 && !(fixed && i < 5)) || undefined} />
      </div>
      <p className={k.bubCap}>click 은 안쪽 카드에서 바깥 .slick-list 로 올라가요</p>
    </div>
  );
}

/* eventplus: the event detail blocks in the customer app (eventplus.tsx). Just before 698c9e6f components/admin/events
   held 25 files and components/company/events 18, with 16 same-name pairs of which 11 differed; at the author's last
   commit 4db51050 one folder, components/events/event, holds 27 files and the 18 stage detail pages import it */
const EP_ROWS: [string, number][] = [["components/admin/events", 25], ["components/company/events", 18]];
const EP_CAP = ["관리자 앱은 파트너사 앱의 블록을 복사해서 시작했어요", "이름이 같은 16쌍 가운데 11쌍은 내용이 달랐어요", "역할 차이는 블록 안의 isAdmin 으로 나눠요"];
function EventPlus() {
  const [i, ref] = useRun(1300, 7);
  const bad = i >= 1 && i < 3;
  const one = i >= 3;
  const cap = one ? 2 : bad ? 1 : 0;
  return (
    <div ref={ref} className={k.tally}>
      <div className={k.tallyNums}>
        <p>
          <span>블록 폴더</span>
          <b className={k.swap}><span data-on={!one || undefined}>2개</span><span data-on={one || undefined}>1개</span></b>
        </p>
        <p>
          <span>공용 폴더를 쓰는 상세{" "}화면</span>
          <b className={k.swap}><span data-on={!one || undefined}>0개</span><span data-on={one || undefined}>18개</span></b>
        </p>
      </div>
      {EP_ROWS.map(([path, count]) => (
        <div key={path} className={k.tallyRow} data-off={one || undefined}>
          <code>{path}</code>
          <small>{count}</small>
          <span>{Array.from({ length: count }, (_, j) => <i key={j} data-on={!one || undefined} data-bad={(bad && j < 11) || undefined} />)}</span>
        </div>
      ))}
      <div className={k.tallyRow} data-new="" data-off={!one || undefined}>
        <code>components/events/event</code>
        <small>27</small>
        <span>{Array.from({ length: 27 }, (_, j) => <i key={j} data-on={one || undefined} style={{ ["--j" as string]: j }} />)}</span>
      </div>
      <p className={k.tallyCap}>
        <span className={k.swap}>
          {EP_CAP.map((t, j) => <span key={t} data-on={cap === j || undefined}>{t}</span>)}
        </span>
      </p>
    </div>
  );
}

/* sasurea: the same menu's route in four repositories (sasurea.tsx ROLES); the mentor repository lost a letter and the
   super admin one has no /dashboard */
const ROUTES: [string, string][] = [
  ["sasureaMentee", "/dashboard/mentoringmanagement/…"],
  ["sasureaMentor", "/dashboard/mentoingmanagement/…"],
  ["sasureaEnterprise", "/dashboard/mentoringmanagement/…"],
  ["sasureaSuper", "/mentoringmanagement/…"],
];
function Sasurea() {
  const i = useTick(1400, 4);
  return (
    <div className={k.paths}>
      {ROUTES.map(([repo, path], j) => (
        <div key={repo} data-on={i === j || undefined}>
          <span>{repo}</span>
          <code>{path.includes("mentoing") ? <>/dashboard/mento<mark>‸</mark>ingmanagement/…</> : path}</code>
        </div>
      ))}
    </div>
  );
}

/* fitdoc: CKEditor puts ck-table-resized on the <table> itself. 1.6 `.ck-table-resized{width:100%}` matched it;
   1.12 `table .ck-table-resized{…}` looks inside the table instead and matches nothing, to the app's last commit */
const DOM = ['<table class="ck-table-resized">', "  <tbody>", "    <tr><td>…</td></tr>", "    <tr><td>…</td></tr>", "  </tbody>", "</table>"];
function FitDoc() {
  const [i, ref] = useRun(850, 10);
  const late = i >= 3;
  const scan = late && i <= 5 ? i - 2 : -1;
  const zero = i >= 6;
  return (
    <div ref={ref} className={k.sel}>
      <div className={k.selRule}>
        <span className={k.swap}>
          <code data-on={!late || undefined}>.ck-table-resized {"{ width:100% }"}</code>
          <code data-on={late || undefined}>table .ck-table-resized {"{ … }"}</code>
        </span>
        <span className={k.swap}>
          <small data-on={!late || undefined}>처음 버전</small>
          <small data-on={late || undefined}>바꾼 버전</small>
        </span>
      </div>
      <ol className={k.dom}>
        {DOM.map((l, j) => <li key={j} data-hit={(!late && j === 0) || undefined} data-scan={j === scan || undefined}>{l}</li>)}
      </ol>
      <p className={k.selCount} data-zero={zero || undefined}>
        <span>걸린 요소</span>
        <b className={k.swap}>
          <span data-on={!late || undefined}>1개</span>
          <span data-on={(late && !zero) || undefined}>찾는 중</span>
          <span data-on={zero || undefined}>0개</span>
        </b>
      </p>
    </div>
  );
}

/* biza: one file, pages/token/[token]/index.js, draws every token; the name in the address changes and router.query.token
   with it, through the tokens in the order they came (three at the merge, BizAutoPolygon in 46ab292, BIZAMHK in 6cea41f) */
const BZ_TOKENS = ["BizAuto", "polygon", "Observer", "BizAutoPolygon", "BIZAMHK"];
function Biza() {
  const [i, ref] = useRun(1500, BZ_TOKENS.length);
  return (
    <div ref={ref} className={k.num}>
      <p>주소</p>
      <b>
        /token/
        <span className={k.swap}>
          {BZ_TOKENS.map((t, j) => <mark key={t} data-on={i === j || undefined}>{t}</mark>)}
        </span>
      </b>
      <p>화면을 그리는 파일</p>
      <b className={k.numFile}>pages/token/<mark data-on="">[token]</mark>/index.js</b>
      <div className={k.numRow} data-on="">
        <span>router.query.token</span>
        <strong className={k.swap}>
          {BZ_TOKENS.map((t, j) => <span key={t} data-on={i === j || undefined}>&apos;{t}&apos;</span>)}
        </strong>
      </div>
      <div className={k.numRow} data-on={i >= 3 || undefined}>
        <span className={k.numKo}>새 화면 파일</span>
        <strong>0개</strong>
      </div>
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

export const COVERS: Record<string, () => JSX.Element> = {
  dowhat: Dowhat,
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
