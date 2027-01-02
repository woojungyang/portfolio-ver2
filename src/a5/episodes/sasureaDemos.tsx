// 사수래: four figures read off the four role repositories (read-only), at the author's last commit in each (2024-04-18).
//   RoleDemo    one repository per role: sidebar labels from src/locales/{ko,en}/translation.json (header.sidebar), the
//               'mentoring management' route from src/app/routes.js, route and commit counts (git log --all --no-merges).
//               The Super repo has no locale files; its menu is the one in the career description.
//   CopyDemo    one change, four copies: three changes to the shared hooks and which repo each reached.
//               typo: Super d4b0b1c (2023-12-06, mine). lang: Mentee 52f6a41, Mentor 99076a7, Enterprise 497865f
//               (2023-12-22, mine, with the blank lines each copy got). ko: Enterprise f6304bb (mine, 2024-01-03 12:25), then
//               Mentee 51a69bd (12:36) and Mentor fc7b71b (13:52) by the new developer. Lines are as at that commit.
//   LayerDemo   what each hook layer adds to a request (useApiClient.js, useApiQuery.js, useHttpQuery.js,
//               useMentoringQuery.js in sasureaMentee; the layers were built by another developer)
//   MatrixDemo  every file that exists in all four repos, compared by content (sasureaMatrix.ts; re-counted with
//               scratchpad/sasurea/matrix.cjs: hooks 41, 17 same, 11 address only, 3 quotes only, 10 code)
// Dates and commit ids stay in these comments; the page shows what changed, not when. The API host is not shown.
import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { tap, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import d from "./demos.module.css";
import s from "./sasureaDemos.module.css";
import { HOOKS, UTILITIES, COMPONENTS, type MatrixRow } from "./sasureaMatrix";

const vars = (o: Record<string, string | number>) => o as CSSProperties;
const REPOS = ["멘티", "멘토", "기업", "슈퍼관리자"];

/**
 * The first step of each loop: a press back to the demo's first state. On the first round that state is already showing,
 * so nothing is pressed and the reader gets the step's time to read it; on later rounds the press is shown like any other.
 * (useAutoplay starts its first press within 400ms, which would take the first state away before it could be read.)
 * A reader's press inside the demo calls off a shown press that has not landed yet.
 */
function useBackPress(root: { current: HTMLElement | null }) {
  const undo = useRef<() => void>(() => {});
  const back = (sel: string) => () => {
    const b = root.current?.querySelector<HTMLButtonElement>(sel);
    if (b && !b.disabled && b.getAttribute("aria-pressed") !== "true") undo.current = tap(b, () => b.click());
  };
  const heard = (ev: PointerEvent) => { if (ev.isTrusted) undo.current(); };
  return { back, heard };
}

/* ------------------------------------------------------------------ one repository per role */

type Role = {
  key: string;
  label: string;
  repo: string;
  routes: number;
  commits: [number, number];
  menu: [string, string, string][]; // key, ko, en
  path: string;
  drift?: string;
};

const ROLES: Role[] = [
  {
    key: "mentee", label: "멘티", repo: "sasureaMentee", routes: 60, commits: [316, 992],
    menu: [["mentoring_manage", "멘토링 관리", "Mentoring mamt"], ["mentor_list", "멘토 리스트", "Mentor list"], ["group_contents", "그룹 Contents", "Group contents"], ["chatting", "채팅", "Chatting"], ["community", "커뮤니티", "Community"], ["settings", "설정", "Settings"]],
    path: "/dashboard/mentoringmanagement/mentoringconfirm",
  },
  {
    key: "mentor", label: "멘토", repo: "sasureaMentor", routes: 31, commits: [399, 935],
    menu: [["mentoring_manage", "멘토링 관리", "Mentoring mamt"], ["calculate", "정산", "Settlement"], ["mentor_profile", "멘토 프로필", "Mentor profile"], ["community", "커뮤니티", "Community"], ["settings", "설정", "Settings"]],
    path: "/dashboard/mentoingmanagement/mentoingconfirm",
    drift: "mentoing",
  },
  {
    key: "enterprise", label: "기업", repo: "sasureaEnterprise", routes: 83, commits: [394, 781],
    menu: [["mentoring_manage", "멘토링 관리", "Mentoring management"], ["mentee_manage", "멘티 관리", "Mentee mamt"], ["mentor_manage", "멘토 관리", "Mentor mamt"], ["credit_manage", "크레딧 관리", "Credit mamt"], ["transaction", "거래", "Transaction"], ["settings", "설정", "Settings"]],
    path: "/dashboard/mentoringmanagement/mentoringmanagementlist",
  },
  {
    key: "super", label: "슈퍼관리자", repo: "sasureaSuper", routes: 55, commits: [341, 870],
    menu: [["-", "대시보드", ""], ["-", "기업관리", ""], ["-", "알림", ""], ["-", "커뮤니티", ""], ["-", "설정", ""]],
    path: "/mentoringmanagement/reservationlist",
  },
];

/* the longest menu: the menu column keeps room for it under every role */
const LONGEST_MENU = ROLES.reduce((a, x) => (x.menu.length > a.menu.length ? x : a), ROLES[0]).menu;

export function RoleDemo() {
  const [ri, setRi] = useState(0);
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const r = ROLES[ri];
  const hasEn = r.key !== "super";
  const url = (x: Role) => {
    const p = x.drift ? x.path.split(x.drift) : [x.path];
    return <><small>{x.repo}</small>{x.drift ? <>{p[0]}<mark>{x.drift}</mark>{p[1]}<mark>{x.drift}</mark>{p[2]}</> : x.path}</>;
  };
  const screen = (x: Role, l: "ko" | "en") => {
    const en = l === "en" && x.key !== "super";
    return (
      <>
        <nav className={d.roleNav}>
          <p>{x.repo}</p>
          <div className={d.hold}>
            <ul aria-hidden="true" style={{ padding: 0, margin: 0, visibility: "hidden" }}>{LONGEST_MENU.map(([k, ko]) => <li key={k + ko}>{ko}</li>)}</ul>
            <ul style={{ padding: 0, margin: 0 }}>
              {x.menu.map(([k, ko, enText], i) => (
                <li key={k + ko} style={vars({ "--i": i })} data-drift={(l === "en" && k === "mentoring_manage") || undefined}>
                  {l === "en" && enText ? enText : ko}
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className={d.roleMain}>
          <h4>{en ? x.menu[0][2] : x.menu[0][1]}</h4>
          <p>{x.label} 저장소의 사이드바와 ‘멘토링 관리’ 경로예요. 주소창의 경로를 역할끼리 비교해 보세요.</p>
          <div className={d.roleCards}>
            <div style={vars({ "--i": 0 })}>라우트<b>{x.routes}개</b></div>
            <div style={vars({ "--i": 1 })}>제 커밋<b>{x.commits[0]}</b></div>
            <div style={vars({ "--i": 2 })}>전체 커밋<b>{x.commits[1]}</b></div>
          </div>
          {en && (
            <p className={d.driftNote}>
              같은 키 <code>mentoring_manage</code> 가 {x.key === "enterprise" ? "여기선 ‘Mentoring management’, 멘티와 멘토 저장소에선 ‘Mentoring mamt’" : "여기선 ‘Mentoring mamt’, 기업 저장소에선 ‘Mentoring management’"} 예요.
            </p>
          )}
          {x.key === "super" && <p className={d.driftNote}>슈퍼관리자 저장소에는 번역 파일이 없어서, 메뉴는 경력기술서에 적은 이름으로 옮겼어요.</p>}
        </div>
      </>
    );
  };
  // every other role and language is laid out under the shown one, hidden, so the browser frame keeps the height of the
  // tallest and nothing under the demo moves while it plays
  const others = ROLES.flatMap((x) => (["ko", "en"] as const).filter((l) => (l === "ko" || x.key !== "super") && !(x === r && l === lang)).map((l) => [x, l] as const));
  const root = useRef<HTMLDivElement>(null);
  const { back, heard } = useBackPress(root);
  // the four roles in turn, with the language switched once on the way (EN is never pressed while the Super repo shows)
  // (data-role, not data-r: the page's reveal marks blocks with data-r and hides them until they scroll in)
  useAutoplay(root, [[back('[data-role="mentee"]'), 2600], ["멘토", 2800], ["EN", 2600], ["기업", 2800], ["KO", 2400], ["슈퍼관리자", 2800]]);
  return (
    <div className={`${e.demo} ${s.role}`} ref={root} data-stage="" onPointerDownCapture={heard}>
      <div className={e.demoHead}>
        <div className={e.seg} role="group" aria-label="역할">
          {ROLES.map((x, i) => (
            <button key={x.key} type="button" data-role={x.key} aria-pressed={ri === i} onClick={() => setRi(i)}>{x.label}</button>
          ))}
        </div>
        <div className={e.seg} role="group" aria-label="언어">
          <button type="button" aria-pressed={lang === "ko"} onClick={() => setLang("ko")}>KO</button>
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")} disabled={!hasEn} style={!hasEn ? { opacity: 0.35 } : undefined}>EN</button>
        </div>
      </div>
      <div className={d.bw} data-stage="">
        <div className={d.bwBar} aria-hidden="true">
          <i /><i /><i />
          <span className={d.bwUrl}>
            <span className={d.hold}>
              {ROLES.filter((x) => x !== r).map((x) => <span key={x.key} style={{ visibility: "hidden" }}>{url(x)}</span>)}
              <span key={"on" + r.key} className={d.tx}>{url(r)}</span>
            </span>
          </span>
        </div>
        <div className={d.hold}>
          {others.map(([x, l]) => (
            <div className={d.roles} key={"room-" + x.key + l} aria-hidden="true" style={{ visibility: "hidden" }}>{screen(x, l)}</div>
          ))}
          <div className={d.roles} key={r.key + lang} data-stage="" style={{ alignSelf: "stretch" }}>{screen(r, lang)}</div>
        </div>
      </div>
      <p className={e.note}>메뉴 문구와 경로, 커밋 수는 네 저장소에서 그대로 옮겼어요. 표시한 철자와 번역 차이도 저장소에 있는 그대로예요.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ one change, four copies */

type CopyLine = { t: string; m?: "del" | "add" | "blank" };
type Who = "mine" | "newdev" | "kept" | "none";
const WHO: Record<Who, string> = { mine: "제 커밋", newdev: "새 개발자", kept: "안 바뀜", none: "줄 없음" };
const TYPO_KEPT: CopyLine[] = [{ t: "const useHisotry = (key, …" }, { t: "return [history, updateHsitory]" }];
const CHANGES: { k: string; what: string; file: string; cards: { lines: CopyLine[]; who: Who }[]; end: ReactNode }[] = [
  {
    k: "ko", what: "‘ko’ 기본값", file: "query/useApiQuery.js",
    cards: [
      { lines: [{ t: "loadData('language')", m: "del" }, { t: "loadData('language') || 'ko'", m: "add" }], who: "newdev" },
      { lines: [{ t: "loadData('language')", m: "del" }, { t: "loadData('language') || 'ko'", m: "add" }], who: "newdev" },
      { lines: [{ t: "loadData('language')", m: "del" }, { t: "loadData('language') || 'ko'", m: "add" }], who: "mine" },
      { lines: [{ t: "// language 를 붙이지 않아요" }], who: "none" },
    ],
    end: <>제가 기업 저장소에 넣은 한 줄을 새 개발자가 멘티와 멘토 저장소에 하나씩 옮겨 넣었어요.</>,
  },
  {
    k: "lang", what: "언어 파라미터", file: "mutation/useApiMutation.js",
    cards: [
      { lines: [{ t: "const client = useApiClient()" }, { t: "config.params = { …language }", m: "add" }, { t: "const {" }], who: "mine" },
      { lines: [{ t: "const client = useApiClient()" }, { t: "", m: "blank" }, { t: "config.params = { …language }", m: "add" }, { t: "const {" }], who: "mine" },
      { lines: [{ t: "const client = useApiClient()" }, { t: "", m: "blank" }, { t: "config.params = { …language }", m: "add" }, { t: "", m: "blank" }, { t: "const {" }], who: "mine" },
      { lines: [{ t: "const client = useApiClient()" }, { t: "", m: "blank" }, { t: "const {" }], who: "none" },
    ],
    end: <>제가 세 저장소에 같은 줄을 하나씩 넣었어요. 줄은 같은데, 앞뒤 빈 줄이 저장소마다 달라요.</>,
  },
  {
    k: "typo", what: "함수 이름 오타", file: "history/useHistory.js",
    cards: [
      { lines: TYPO_KEPT, who: "kept" },
      { lines: TYPO_KEPT, who: "kept" },
      { lines: TYPO_KEPT, who: "kept" },
      { lines: [{ t: "const useHisotry = (key, …", m: "del" }, { t: "const useHistory = (key, …", m: "add" }, { t: "return [history, updateHsitory]", m: "del" }, { t: "return [history, updateHistory]", m: "add" }], who: "mine" },
    ],
    end: <>제가 슈퍼관리자 저장소에서만 고쳤어요. 나머지 세 저장소에는 <code>useHisotry</code> 가 그대로 남았어요.</>,
  },
];

export function CopyDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const { back, heard } = useBackPress(root);
  useAutoplay(root, [[back('[data-c="ko"]'), 4600], ['[data-c="lang"]', 4800], ['[data-c="typo"]', 4600]]);
  return (
    <div className={`${e.demo} ${s.copy}`} ref={root} data-stage="" onPointerDownCapture={heard}>
      <div className={e.demoHead}>
        <div className={s.changes} role="group" aria-label="수정">
          {CHANGES.map((c, i) => (
            <button type="button" key={c.k} data-c={c.k} aria-pressed={at === i} onClick={() => setAt(i)}>{c.what}</button>
          ))}
        </div>
      </div>
      {/* the three changes are laid out in one cell: the frame keeps the height of the tallest */}
      <div className={s.hold}>
        {CHANGES.map((c, i) => {
          const on = i === at;
          return (
            <div className={s.copySet} key={(on ? "on" : "off") + c.k} aria-hidden={!on || undefined}>
              <p className={s.copyFile}><code>src/hooks/{c.file}</code></p>
              <ol className={s.copies}>
                {c.cards.map((card, j) => (
                  <li key={j} data-who={card.who} style={vars({ "--i": j })}>
                    <p>
                      <b>{REPOS[j]}</b>
                      <span className={s.who}>{WHO[card.who]}</span>
                    </p>
                    <pre>
                      {card.lines.map((l, n) => (
                        <code key={n} data-m={l.m}>{l.m === "blank" ? "빈 줄" : l.t}</code>
                      ))}
                    </pre>
                  </li>
                ))}
              </ol>
              <p className={s.copyEnd}>{c.end}</p>
            </div>
          );
        })}
      </div>
      <p className={e.note}>누가 넣었는지는 네 저장소의 커밋 기록에서, 코드 줄은 제가 마지막으로 커밋한 버전의 파일에서 옮겼어요. 긴 줄은 줄여 적었어요.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ what each hook layer adds */

type Way = "rule" | "http" | "raw";
const WAYS: { k: Way; label: string; call: string; end: string }[] = [
  { k: "rule", label: "useApiQuery + 모델 변환", call: "useMentoringQuery(42)", end: "화면은 훅 하나를 부르고 모델 인스턴스를 받아요." },
  { k: "http", label: "useHttpQuery 직접", call: "useHttpQuery('/api/v1/mentee/mentorings/42')", end: "호스트, 토큰, 언어 없이 요청이 나가요. 오류 문구와 모델 변환은 화면이 따로 써야 해요." },
  { k: "raw", label: "useQuery + axios 직접", call: "useQuery(['mentoring', 42], () => axios.get(…))", end: "일곱 가지를 화면마다 다시 써야 해요." },
];
// does: the layer's job, shown on wide screens. tag: the same in two words, shown on phones where each layer is one line
const LAYERS: { name: string; does: string; tag: string; on: Way[] }[] = [
  { name: "useMentoringQuery", does: "도메인 훅. 주소를 정하고 응답을 모델로 바꿔요.", tag: "도메인 훅", on: ["rule"] },
  { name: "useApiQuery", does: "이 서비스의 API 규칙. 로그인한 클라이언트를 쓰고 언어를 붙여요.", tag: "API 규칙", on: ["rule"] },
  { name: "useHttpQuery", does: "범용 층. 캐시 키를 만들고 요청을 보내요.", tag: "범용 층", on: ["rule", "http"] },
];
// each line is short enough to stay on one line in a phone-width demo
const GAINS: { what: ReactNode; from: string; on: Way[] }[] = [
  { what: "API 호스트와 로그인 토큰이 붙어요", from: "useApiClient", on: ["rule"] },
  { what: <>모든 요청에 <code>language</code> 가 붙어요</>, from: "useApiQuery", on: ["rule"] },
  { what: "401 이 오면 세션을 지워요", from: "useApiClient", on: ["rule"] },
  { what: "422 면 첫 검증 문구가 오류 메시지가 돼요", from: "useApiClient", on: ["rule"] },
  { what: "응답 헤더의 승인 상태를 저장해요", from: "useApiClient", on: ["rule"] },
  { what: <>응답이 <code>MentoringDetail</code> 객체가 돼요</>, from: "useMentoringQuery", on: ["rule"] },
  { what: <>캐시 키가 <code>[url, config]</code> 로 정해져요</>, from: "useHttpQuery", on: ["rule", "http"] },
];
const WIRE: Record<Way, [string, string]> = {
  rule: ["GET {API 호스트}/api/v1/mentee/mentorings/42?language=ko", "Authorization: Bearer ••••••"],
  http: ["GET /api/v1/mentee/mentorings/42", "Authorization 헤더 없음"],
  raw: ["GET /api/v1/mentee/mentorings/42", "Authorization 헤더 없음"],
};

export function LayerDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [way, setWay] = useState<Way>("rule");
  const { back, heard } = useBackPress(root);
  useAutoplay(root, [[back('[data-w="rule"]'), 4200], ['[data-w="http"]', 3800], ['[data-w="raw"]', 3800]]);
  const got = GAINS.filter((g) => g.on.includes(way)).length;
  const cur = WAYS.find((w) => w.k === way)!;
  return (
    <div className={`${e.demo} ${s.layer}`} ref={root} data-stage="" onPointerDownCapture={heard}>
      <div className={e.demoHead}>
        <b className={s.ask}>멘토링 상세를 조회하는 세 가지 방식</b>
        <div className={e.seg} role="group" aria-label="훅을 만드는 방식">
          {WAYS.map((w) => <button type="button" key={w.k} data-w={w.k} aria-pressed={way === w.k} onClick={() => setWay(w.k)}>{w.label}</button>)}
        </div>
      </div>
      <div className={s.cols}>
        <ol className={s.stack} key={way}>
          {/* every way's call and request are laid out in one cell, the inactive ones hidden, so the boxes keep one height
              while the ways switch (on a phone the columns stack and these boxes would otherwise change the demo height) */}
          <li className={s.screen} style={vars({ "--i": 0 })}>
            <span>화면 컴포넌트</span>
            <div className={s.hold}>
              {WAYS.filter((w) => w.k !== way).map((w) => <code key={w.k} aria-hidden="true">{w.call}</code>)}
              <code>{cur.call}</code>
            </div>
          </li>
          {LAYERS.map((l, i) => {
            const on = l.on.includes(way);
            return (
              <li key={l.name} data-off={!on || undefined} style={vars({ "--i": i + 1 })}>
                <code>{l.name}</code>
                <span className={s.does}>{on ? l.does : "거치지 않아요."}</span>
                <span className={s.tag}>{on ? l.tag : "거치지 않음"}</span>
              </li>
            );
          })}
          <li className={s.wire} style={vars({ "--i": LAYERS.length + 1 })}>
            <div className={s.hold}>
              {WAYS.filter((w) => w.k !== way).map((w) => (
                <div className={s.wireSet} key={w.k} aria-hidden="true">
                  <code>{WIRE[w.k][0]}</code>
                  <code data-miss={w.k !== "rule" || undefined}>{WIRE[w.k][1]}</code>
                </div>
              ))}
              <div className={s.wireSet}>
                <code>{WIRE[way][0]}</code>
                <code data-miss={way !== "rule" || undefined}>{WIRE[way][1]}</code>
              </div>
            </div>
          </li>
        </ol>
        <div className={s.gains}>
          <p className={s.tally}><b key={way}>{got}</b> / {GAINS.length}<span>이 방식으로 얻는 것</span></p>
          <ul>
            {GAINS.map((g, i) => {
              const on = g.on.includes(way);
              return (
                <li key={i} data-on={on || undefined}>
                  <i aria-hidden="true" key={way + i} style={vars({ "--i": i })}>{on ? "✓" : "✗"}</i>
                  <span>{g.what}</span>
                  <small>{g.from}</small>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p className={s.end}>
        <span className={s.endHold}>
          {WAYS.map((w) => <span key={(w.k === way ? "on" : "off") + w.k} aria-hidden={w.k !== way || undefined}>{w.end}</span>)}
        </span>
      </p>
      <p className={e.note}>층마다 하는 일은 멘티 저장소의 훅 파일에서 옮겼어요. 아래 두 방식의 호출 코드와 42 는 예시이고, API 호스트는 적지 않았어요.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ the same files in four repositories */

const SETS: { k: string; label: string; unit: string; rows: MatrixRow[] }[] = [
  { k: "hooks", label: "훅", unit: "src/hooks", rows: HOOKS },
  { k: "utilities", label: "유틸", unit: "src/utilities", rows: UTILITIES },
  { k: "components", label: "컴포넌트", unit: "src/components", rows: COMPONENTS },
];
const CLUSTERS: { k: MatrixRow[2]; label: string }[] = [
  { k: "s", label: "바이트까지 같아요" },
  { k: "r", label: "API 주소만 달라요" },
  { k: "q", label: "따옴표와 빈 줄만 달라요" },
  { k: "c", label: "코드가 달라요" },
];
const byName = (a: MatrixRow, b: MatrixRow) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]);
const wa = (n: string) => (n === "기업" ? "과" : "와");
const join = (a: string[]) => (a.length === 2 ? `${a[0]}${wa(a[0])} ${a[1]}` : a.join(", "));
/* "AABC" → which repositories hold the same copy */
function shape(pat: string) {
  const g: Record<string, string[]> = {};
  pat.split("").forEach((c, i) => (g[c] = [...(g[c] || []), REPOS[i]]));
  const groups = Object.values(g);
  if (groups.length === 1) return "네 저장소의 파일이 바이트까지 같아요.";
  if (groups.length === 4) return "네 저장소의 파일이 모두 달라요.";
  const multi = groups.filter((x) => x.length > 1).map((x) => `${join(x)} 저장소가 같아요.`);
  const single = groups.filter((x) => x.length === 1).map((x) => x[0]);
  const rest = !single.length ? [] : single.length === 1 ? [`${single[0]} 저장소만 달라요.`] : [`${join(single)} 저장소는 각각 달라요.`];
  return [...multi, ...rest].join(" ");
}
const WHY: Record<MatrixRow[2], string> = {
  s: "",
  r: "다른 곳은 API 주소 한 군데예요. 역할마다 주소가 다르니 달라야 하는 차이예요.",
  q: "따옴표와 빈 줄만 달라요. 네 저장소의 prettier 설정은 작은따옴표였어요.",
  c: "",
};
// each note was checked against a line diff of the four copies (scratchpad/sasurea/fdiff.cjs)
const NOTE: Record<string, string> = {
  "history/useHistory": "멘티와 멘토, 기업 저장소의 함수 이름은 useHisotry 예요. 제가 슈퍼관리자 저장소에서만 고쳤어요. 기업 저장소에는 주석 한 줄이 더 있어요.",
  "history/useCheckedMentoringActionHisotry": "브라우저에 저장하는 키 앞에 멘티는 mentee., 기업은 enterprise. 가 붙어요. 파일 이름의 Hisotry 오타는 네 곳이 같아요.",
  "query/useApiQuery": "슈퍼관리자 저장소에만 language 를 붙이는 줄이 없어요. 이 저장소에는 번역 파일도 없어요.",
  "mutation/useApiMutation": "세 저장소는 language 줄 앞뒤의 빈 줄만 달라요. 제가 같은 줄을 세 번 넣으며 생긴 차이예요. 슈퍼관리자 저장소에는 그 줄이 없어요.",
  "query/useApiInfiniteQuery": "멘티 저장소에만 쓰지 않는 import 한 줄이 있어요. 제 커밋에서 남은 줄이에요.",
  "httpClient/useApiClient": "슈퍼관리자 저장소만 승인 상태 헤더가 비었는지 확인하지 않고 저장해요.",
  "queryString/useQueryString": "훅 구조를 만든 개발자가 기업 저장소에서만 키 여러 개를 한 번에 받도록 고쳤어요. 다른 세 저장소에는 옮기지 않았어요.",
  "pagination/useSmPagination": "멘티와 멘토, 기업과 슈퍼관리자가 서로 다른 구현을 써요. 이름은 훅이지만 페이지 버튼을 그려서 돌려줘요.",
  "mutation/useLoginMutation": "멘티 저장소는 import 줄에 큰따옴표를 썼어요. 네 저장소의 prettier 설정은 작은따옴표였어요.",
  "mutation/useCreateVerificationsMutation": "멘티와 멘토는 import 줄에 큰따옴표를 써요. 슈퍼관리자는 이름 없는 화살표 함수로 내보내요.",
  "image/useFiles": "멘토, 기업, 슈퍼관리자 저장소에만 imageSize 를 넣는 줄이 있어요. 기업 저장소는 이미지 파일만 받고, 슈퍼관리자 저장소는 그 조건을 주석으로 남겼어요.",
};
const noteOf = (row: MatrixRow) => `${shape(row[1])} ${NOTE[row[0]] ?? WHY[row[2]]}`.trim();
/* the longest explanation of any file holds the room under the tiles, so the frame keeps one height while files are picked */
const LONGEST = [...HOOKS, ...UTILITIES, ...COMPONENTS].reduce((a, r) => (noteOf(r).length > noteOf(a).length ? r : a), HOOKS[0]);
const LONGEST_PATH = SETS.flatMap((x) => x.rows.map((r) => `${x.unit}/${r[0]}.js`)).reduce((a, p) => (p.length > a.length ? p : a), "");

export function MatrixDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  const [pick, setPick] = useState<Record<string, string>>({ hooks: "query/useHttpQuery", utilities: "storage", components: "page/loading/Loading" });
  const { back, heard } = useBackPress(root);
  useAutoplay(root, [
    [back('[data-f="query/useHttpQuery"]'), 2800],
    ['[data-f="query/useMentoringQuery"]', 3400],
    ['[data-f="mutation/useLoginMutation"]', 3400],
    ['[data-f="history/useHistory"]', 4200],
    ['[data-f="mutation/useApiMutation"]', 4200],
    ['[data-f="queryString/useQueryString"]', 3800],
    ['[data-t="utilities"]', 2800],
    ['[data-t="components"]', 3200],
    ['[data-t="hooks"]', 2400],
  ]);
  const set = SETS[tab];
  const same = set.rows.filter((x) => x[2] === "s").length;
  const cur = set.rows.find((x) => x[0] === pick[set.k]) ?? set.rows[0];
  return (
    <div className={`${e.demo} ${s.matrix}`} ref={root} data-stage="" onPointerDownCapture={heard}>
      <div className={e.demoHead}>
        <p className={s.count} key={set.k}>
          네 저장소에 모두 있는 {set.label} <b>{set.rows.length}개</b> 가운데 바이트까지 같은 건 <b>{same}개</b>
        </p>
        <div className={e.seg} role="group" aria-label="비교할 폴더">
          {SETS.map((x, i) => <button type="button" key={x.k} data-t={x.k} aria-pressed={tab === i} onClick={() => setTab(i)}>{x.label}</button>)}
        </div>
      </div>
      <p className={s.legend}>칸은 왼쪽부터 멘티, 멘토, 기업, 슈퍼관리자 파일이고, 색이 같으면 내용이 같아요.</p>
      {/* the three folders are laid out in one cell: the frame keeps the height of the fullest */}
      <div className={s.hold}>
        {SETS.map((x, i) => {
          const on = i === tab;
          let j = 0;
          return (
            <div className={s.set} key={(on ? "on" : "off") + x.k} aria-hidden={!on || undefined}>
              {CLUSTERS.map((c) => {
                const rows = x.rows.filter((r) => r[2] === c.k).sort(byName);
                if (!rows.length) return null;
                return (
                  <div className={s.cluster} key={c.k} style={vars({ "--n": rows.length })}>
                    <p><b>{rows.length}</b>{c.label}</p>
                    <ul className={s.tiles}>
                      {rows.map((row) => (
                        <li key={row[0]}>
                          <button type="button" className={s.tile} data-f={on ? row[0] : undefined} data-k={row[2]} aria-pressed={on && cur[0] === row[0]} aria-label={`${row[0]}, ${shape(row[1])}`} tabIndex={on ? 0 : -1} style={vars({ "--j": j++ })} onClick={() => setPick({ ...pick, [x.k]: row[0] })}>
                            {row[1].split("").map((g, k) => <i key={k} data-g={g} />)}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className={s.oneHold}>
        <div className={s.one} aria-hidden="true">
          <code>{LONGEST_PATH}</code>
          <p>{noteOf(LONGEST)}</p>
          <small>멘티 000줄, 멘토 000줄, 기업 000줄, 슈퍼관리자 000줄</small>
        </div>
        <div className={s.one} key={set.k + cur[0]}>
          <code>{set.unit}/{cur[0]}.js</code>
          <p>{noteOf(cur)}</p>
          <small>{REPOS.map((r, i) => `${r} ${cur[3 + i]}줄`).join(", ")}</small>
        </div>
      </div>
      <p className={e.note}>제가 마지막으로 커밋한 버전에서, 네 저장소에 같은 경로로 있는 .js 파일을 내용으로 비교했어요. 줄 수는 편집기에 보이는 줄 수예요.</p>
    </div>
  );
}
