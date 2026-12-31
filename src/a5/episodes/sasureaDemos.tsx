// 사수래: three figures read off the four role repositories (read-only).
//   ChatTimeline  liveChatting.js in the mentee and mentor apps, 2024-03-07 – 04-18: the user's commits per day, their
//                 subjects, and the group room name expression as it stood after each day (git log -p)
//   LayerDemo     what each hook layer adds to a request (useApiClient.js, useApiQuery.js, useHttpQuery.js,
//                 useMentoringQuery.js in sasureaMentee)
//   MatrixDemo    every file that exists in all four repos, compared by content hash (sasureaMatrix.ts is generated)
// Commit subjects are quoted without their "feature(@id) :" prefix. The api host is not shown.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./sasureaDemos.module.css";
import { Timeline, type TimelineDay } from "./timeline";
import { HOOKS, UTILITIES, COMPONENTS, type MatrixRow } from "./sasureaMatrix";

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* ------------------------------------------------------------------ the chat file, six weeks, two apps */

const OPT = "채팅 외부 서비스 옵션 설정 작업";
const PUB = "채팅 퍼블리싱이슈";
/* the group room name, as each app built it */
/* before 3/11 there was one room name for every chat */
const ONE_7 = `\${mentoringId}_멘티-\${mentee?.body?.name}/멘토-\${…mentor?.name}_멘토링`;
const ONE_TEE = `\${mentoringId}_멘티-\${sender?.name}/멘토-\${receiver?.mentor?.name}_멘토링`;
const ONE_TOR = `\${mentoringId}_멘티-\${receiver?.mentee?.name}/멘토-\${sender?.mentor?.nickname}_멘토링`;
const TEE_0 = `멘토-\${receiver?.mentor?.name}_그룹Contents_멘토링`;
const TEE_MSG = `멘토-\${receiver?.mentor?.name}/ \${receiver?.message}_그룹Contents_멘토링`;
const TEE_TITLE = `멘토-\${receiver?.mentor?.name}/ \${receiver?.title}_그룹Contents_멘토링`;
const TOR_0 = `멘토-\${sender?.mentor?.nickname}_그룹Contents_멘토링`;
const TOR_TITLE = `멘토-\${sender?.mentor?.nickname}_\${receiver?.title}_그룹Contents_멘토링`;
const NEW_1 = `\${…} 그룹 Contents  |  1:1 멘토링 (\${… ? '오프라인' : '온라인'})`;
const NEW_2 = `(\${…} 그룹 Contents | 1:1 멘토링) (\${… ? '오프라인' : '온라인'})`;

const DAYS: TimelineDay[] = [
  { d: "3/7", n: [4, 0], title: "멘티 앱에 먼저 붙였어요", body: "외부 채팅 서비스를 멘티 앱에 먼저 연결했어요. 방 이름과 사용자 이름을 만드는 식도 이날 멘티 앱 기준으로 썼어요.", msgs: [["채팅 외부 서비스 연동 진행중", OPT], null], vals: [ONE_7, null] },
  { d: "3/8", n: [5, 2], play: true, title: "파일을 멘토 앱으로 복사했어요", body: "멘티 앱의 파일을 그대로 가져온 뒤, 뒤집힌 sender 와 receiver 에 맞춰 경로를 다시 썼어요. 이날부터 같은 파일이 두 개예요.", msgs: [[OPT], ["CometChat 파일 추가 작업", OPT]], vals: [ONE_TEE, ONE_TOR], verdict: { same: true, text: "방 이름의 모양은 두 앱에서 같아요." } },
  { d: "3/11", n: [1, 1], play: true, title: "같은 분기를 같은 날 두 번 썼어요", body: "1:1 채팅과 그룹 채팅을 나누는 분기예요. 커밋 제목도 두 앱이 같아요.", msgs: [["그룹 채팅 작업"], ["그룹 채팅 작업"]], vals: [TEE_0, TOR_0], verdict: { same: true, text: "그룹 방 이름의 모양이 두 앱에서 같아요." } },
  { d: "3/12", n: [1, 0], title: "멘티 앱만 고쳤어요", body: "방 이름을 만드는 식은 건드리지 않았어요.", msgs: [["채팅 기획 추가 작업 진행중"], null], vals: [TEE_0, TOR_0], verdict: { same: true, text: "방 이름 식은 3월 11일 그대로예요." } },
  { d: "3/13", n: [1, 1], play: true, title: "그룹 방 이름이 멘티 앱에서만 바뀌었어요", body: "같은 날 두 앱을 고쳤는데, 그룹 방 이름에 값을 더 넣은 건 멘티 앱뿐이에요.", msgs: [["메신저 1:1, 그룹 분기처리 작업"], ["채팅 그룹,온/오프라인 분기처리 작업"]], vals: [TEE_MSG, TOR_0], verdict: { same: false, text: "멘티 앱의 방 이름에만 값이 하나 더 들어가요." } },
  { d: "3/18", n: [0, 1], play: true, title: "멘토 앱은 다른 값을 넣었어요", body: "닷새 뒤 멘토 앱의 그룹 방 이름에도 값을 넣었어요. 멘티 앱은 message, 멘토 앱은 title 이에요.", msgs: [null, ["채팅"]], vals: [TEE_MSG, TOR_TITLE], verdict: { same: false, text: "넣는 값도, 값 앞의 구분자도 달라요." } },
  { d: "3/19", n: [1, 0], play: true, title: "값만 맞췄어요", body: "멘티 앱의 message 를 title 로 바꿨어요. 구분자는 손대지 않아서 두 앱의 방 이름은 계속 달랐어요.", msgs: [["채팅"], null], vals: [TEE_TITLE, TOR_TITLE], verdict: { same: false, text: "값은 title 로 같아졌고, 구분자는 ‘/ ’ 와 ‘_’ 로 달라요." } },
  { d: "3/22", n: [1, 1], title: "같은 제목의 커밋이 하나씩", body: "예약 내역 모달을 두 앱에서 고쳤어요. 방 이름 식은 그대로 뒀어요.", msgs: [["채팅 예약 내역 모달 수정 작업 진행중"], ["채팅 예약 내역 모달 수정 작업 진행"]], vals: [TEE_TITLE, TOR_TITLE], verdict: { same: false, text: "두 앱의 방 이름이 달라진 지 9일째예요." } },
  { d: "3/28", n: [1, 1], title: "같은 제목의 커밋이 하나씩", body: "분기 때문에 바뀐 문구를 두 앱에서 고쳤어요. 방 이름 식은 그대로 뒀어요.", msgs: [["채팅 채팅 퍼블리싱 이슈, 분기처리로 인한 문구 수정 작업"], ["채팅 채팅 퍼블리싱 이슈, 분기처리로 인한 문구 수정 작업"]], vals: [TEE_TITLE, TOR_TITLE], verdict: { same: false, text: "두 앱의 방 이름이 달라진 지 15일째예요." } },
  { d: "4/12", gap: true, n: [3, 1], title: "두 주 뒤, 다시 두 앱을 같이", body: "채팅 창 크기와 스크롤을 두 앱에서 고쳤어요.", msgs: [["채팅,그룹Contents 채팅 스크롤 삭제, 그룹 Contents 앤드포인트 변경", "채팅 실시간 채팅문의 사이즈이슈, 조정 이슈 수정", "채팅 실시간 채팅문의 사이즈이슈"], ["채팅 채팅 카드 퍼블리싱, 채팅 사이즈 이슈 수정"]], vals: [TEE_TITLE, TOR_TITLE], verdict: { same: false, text: "두 앱의 방 이름이 달라진 지 30일째예요." } },
  { d: "4/16", n: [2, 2], play: true, title: "방 이름을 두 앱에서 새로 썼어요", body: "사용자 이름 뒤에 ‘멘토’, ‘멘티’를 붙였고, 같은 날 띄어쓰기를 넣으려고 한 번씩 더 고쳤어요. 방 이름도 두 앱에서 같은 형식으로 새로 썼어요.", msgs: [[PUB, "멘토링 히스토리 멘토링 히스토리 이슈 수정"], [PUB, "채팅 실시간 채팅 수정"]], vals: [NEW_1, NEW_1], verdict: { same: true, text: "3월 13일부터 34일 만에 방 이름의 모양이 같아졌어요." } },
  { d: "4/17", n: [3, 2], play: true, title: "괄호 위치를 두 앱에서 옮겼어요", body: "온라인, 오프라인 표기가 1:1 과 그룹 방 이름 모두에 붙도록 괄호 위치를 옮겼어요.", msgs: [[PUB, "모바일 채팅 퍼블리싱이슈"], [PUB, PUB + ", 불필요한 로그 제거"]], vals: [NEW_2, NEW_2], verdict: { same: true, text: "같은 수정을 같은 날 두 번 했어요." } },
  { d: "4/18", n: [2, 1], title: "마지막 날도 두 앱을 같이", body: "멘토 앱은 조건을 변수로 빼고, 그룹 방의 아이콘을 고르는 줄을 넣었어요.", msgs: [[PUB, "채팅 불필요한 코드 제거"], [PUB]], vals: [NEW_2, NEW_2], verdict: { same: true, text: "두 앱이 만드는 방 이름은 같은 문자열이에요." } },
];
const SUM = [0, 1].map((k) => DAYS.reduce((a, x) => a + x.n[k], 0));
const BOTH = DAYS.filter((x) => x.n.every((c) => c > 0)).length;

export function ChatTimeline() {
  return (
    <Timeline
      lanes={["멘티 앱", "멘토 앱"]}
      days={DAYS}
      first={1}
      lead={<>채팅 파일 하나를 여섯 주 동안 멘티 앱에서 <b>{SUM[0]}번</b>, 멘토 앱에서 <b>{SUM[1]}번</b> 고쳤어요. 고친 날 {DAYS.length}일 가운데 <b>{BOTH}일</b>은 두 앱을 같은 날 고쳤어요.</>}
      note="세로로 이어진 날이 두 앱을 같은 날 고친 날이에요. 날짜와 커밋 수, 커밋 제목, 방 이름 식은 두 저장소의 기록에서 옮겼고 제 커밋만 셌어요. 방 이름 식을 고치지 않은 날에는 그날 남아 있던 식을 보여 줘요. 제목은 앞의 구분 표시를 떼고 같은 날 같은 제목은 한 번만 적었고, 3월 7일과 4월 16일부터의 식은 줄여 적었어요."
    />
  );
}

/* ------------------------------------------------------------------ what each hook layer adds */

type Way = "rule" | "http" | "raw";
const WAYS: { k: Way; label: string; call: string; end: string }[] = [
  { k: "rule", label: "useApiQuery + 모델 변환", call: "useMentoringQuery(42)", end: "화면은 훅 하나를 부르고 모델 인스턴스를 받아요." },
  { k: "http", label: "useHttpQuery 직접", call: "useHttpQuery('/api/v1/mentee/mentorings/42')", end: "호스트, 토큰, 언어 없이 요청이 나가요. 오류 문구와 모델 변환은 화면이 따로 써야 해요." },
  { k: "raw", label: "useQuery + axios 직접", call: "useQuery(['mentoring', 42], () => axios.get(…))", end: "일곱 가지를 화면마다 다시 써야 해요." },
];
const LAYERS: { name: string; does: string; on: Way[] }[] = [
  { name: "useMentoringQuery", does: "도메인 훅. 주소를 정하고 응답을 모델로 바꿔요.", on: ["rule"] },
  { name: "useApiQuery", does: "이 서비스의 API 규칙. 로그인한 클라이언트를 쓰고 언어를 붙여요.", on: ["rule"] },
  { name: "useHttpQuery", does: "범용 층. 캐시 키를 만들고 요청을 보내요.", on: ["rule", "http"] },
];
const GAINS: { what: ReactNode; from: string; on: Way[] }[] = [
  { what: "API 호스트와 로그인 토큰이 붙어요", from: "useApiClient", on: ["rule"] },
  { what: <>모든 요청에 <code>language</code> 가 붙어요</>, from: "useApiQuery", on: ["rule"] },
  { what: "401 이 오면 세션을 지워요", from: "useApiClient", on: ["rule"] },
  { what: "422 면 첫 번째 검증 문구가 오류 메시지가 돼요", from: "useApiClient", on: ["rule"] },
  { what: "응답 헤더의 승인 상태를 저장해요", from: "useApiClient", on: ["rule"] },
  { what: <>응답 본문이 <code>MentoringDetail</code> 인스턴스가 돼요</>, from: "useMentoringQuery", on: ["rule"] },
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
  useAutoplay(root, [["useHttpQuery 직접", 3800], ["useQuery + axios 직접", 3800], ["useApiQuery + 모델 변환", 4200]], { first: 2600 });
  const got = GAINS.filter((g) => g.on.includes(way)).length;
  const cur = WAYS.find((w) => w.k === way)!;
  return (
    <div className={`${e.demo} ${s.layer}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <b className={s.ask}>멘토링 상세를 조회하는 세 가지 방식</b>
        <div className={e.seg} role="group" aria-label="훅을 만드는 방식">
          {WAYS.map((w) => <button type="button" key={w.k} aria-pressed={way === w.k} onClick={() => setWay(w.k)}>{w.label}</button>)}
        </div>
      </div>
      <div className={s.cols}>
        <ol className={s.stack} key={way}>
          <li className={s.screen} style={vars({ "--i": 0 })}>
            <span>화면 컴포넌트</span>
            <code>{cur.call}</code>
          </li>
          {LAYERS.map((l, i) => {
            const on = l.on.includes(way);
            return (
              <li key={l.name} data-off={!on || undefined} style={vars({ "--i": i + 1 })}>
                <code>{l.name}</code>
                <span>{on ? l.does : "거치지 않아요."}</span>
              </li>
            );
          })}
          <li className={s.wire} style={vars({ "--i": LAYERS.length + 1 })}>
            <code>{WIRE[way][0]}</code>
            <code data-miss={way !== "rule" || undefined}>{WIRE[way][1]}</code>
          </li>
        </ol>
        <div className={s.gains}>
          <p className={s.tally}><b key={way}>{got}</b> / {GAINS.length}<span>이 방식으로 얻는 것</span></p>
          <ul>
            {GAINS.map((g, i) => {
              const on = g.on.includes(way);
              return (
                <li key={i} data-on={on || undefined} style={vars({ "--i": i })}>
                  <i aria-hidden="true">{on ? "✓" : "✗"}</i>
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

const REPOS = ["멘티", "멘토", "기업", "슈퍼관리자"];
const SETS: { k: string; label: string; unit: string; rows: MatrixRow[] }[] = [
  { k: "hooks", label: "훅", unit: "src/hooks", rows: HOOKS },
  { k: "utilities", label: "유틸", unit: "src/utilities", rows: UTILITIES },
  { k: "components", label: "컴포넌트", unit: "src/components", rows: COMPONENTS },
];
const CLUSTERS: { k: MatrixRow[2]; label: string }[] = [
  { k: "s", label: "바이트까지 같아요" },
  { k: "r", label: "API 주소의 역할 이름만 달라요" },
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
  w: "빈 줄과 띄어쓰기만 달라요.",
  r: "다른 곳은 API 주소에 든 역할 이름 한 군데예요. 역할마다 달라야 하는 차이예요.",
  c: "",
};
const NOTE: Record<string, string> = {
  "query/useApiQuery": "슈퍼관리자 저장소에만 language 를 붙이는 줄이 없어요. 이 저장소에는 번역 파일도 없어요.",
  "mutation/useApiMutation": "슈퍼관리자 저장소에는 language 를 붙이는 줄이 없고, 나머지 셋은 빈 줄만 달라요.",
  "httpClient/useApiClient": "슈퍼관리자 저장소만 승인 상태 헤더가 비었는지 확인하지 않고 저장해요.",
  "queryString/useQueryString": "기업 저장소에서만 키 여러 개를 한 번에 받도록 고쳤어요. 다른 세 저장소에는 옮기지 않았어요.",
  "pagination/useSmPagination": "두 묶음이 서로 다른 구현을 써요.",
};

export function MatrixDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState(0);
  const [pick, setPick] = useState<Record<string, string>>({ hooks: "query/useHttpQuery", utilities: "storage", components: "page/loading/Loading" });
  useAutoplay(root, [
    ['[data-f="query/useMentoringQuery"]', 3600],
    ['[data-f="query/useApiQuery"]', 3800],
    ['[data-f="queryString/useQueryString"]', 3800],
    ['[data-f="pagination/useSmPagination"]', 3200],
    ["유틸", 3000],
    ["컴포넌트", 3400],
    ["훅", 2600],
    ['[data-f="query/useHttpQuery"]', 2800],
  ], { first: 2400 });
  const set = SETS[tab];
  const same = set.rows.filter((x) => x[2] === "s").length;
  const cur = set.rows.find((x) => x[0] === pick[set.k]) ?? set.rows[0];
  return (
    <div className={`${e.demo} ${s.matrix}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <p className={s.count} key={set.k}>
          네 저장소에 모두 있는 {set.label} <b>{set.rows.length}개</b> 가운데 바이트까지 같은 건 <b>{same}개</b>
        </p>
        <div className={e.seg} role="group" aria-label="비교할 폴더">
          {SETS.map((x, i) => <button type="button" key={x.k} aria-pressed={tab === i} onClick={() => setTab(i)}>{x.label}</button>)}
        </div>
      </div>
      <p className={s.legend}>파일 하나가 막대 넷이에요. 왼쪽부터 멘티, 멘토, 기업, 슈퍼관리자 저장소이고, 색이 같은 막대는 내용이 같아요.</p>
      {/* the three folders are laid out in one cell: the frame keeps the height of the fullest */}
      <div className={s.hold}>
        {SETS.map((x, i) => {
          const on = i === tab;
          let j = 0;
          return (
            <div className={s.set} key={(on ? "on" : "off") + x.k} aria-hidden={!on || undefined}>
              {CLUSTERS.map((c) => {
                const rows = x.rows.filter((r) => r[2] === c.k || (c.k === "c" && r[2] === "w")).sort(byName);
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
      <div className={s.one} key={set.k + cur[0]}>
        <code>{set.unit}/{cur[0]}.js</code>
        <p>
          {shape(cur[1])} {NOTE[cur[0]] ?? WHY[cur[2]]}
        </p>
        <small>{REPOS.map((r, i) => `${r} ${cur[3 + i]}줄`).join(", ")}</small>
      </div>
      <p className={e.note}>네 저장소에 같은 경로로 있는 .js 파일을 내용 해시로 비교했어요.</p>
    </div>
  );
}
