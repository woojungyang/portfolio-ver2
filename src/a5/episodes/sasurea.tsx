// 사수래 (경력기술서 v3.1). Four role repositories (sasureaMentee, Mentor, Enterprise, Super), read-only.
// Sidebar labels are copied from each repo's src/locales/{ko,en}/translation.json (header.sidebar), route
// paths and counts from src/app/routes.js, hooks from src/hooks at HEAD (2024-04-18, the user's last commit in each repo).
// The Super repo has no locale files; its menu is taken from the career description. Spelling and translation drift are
// shown exactly as in the repos. People in the commit log are not named: "훅 구조를 만든 개발자" is the author of the
// hook layers (2023-03-29 to 2023-06-15), "새 개발자" are three later authors (first commits 2023-06-21, 2023-12-20, 2024-04-19).
import { useRef, useState } from "react";
import { useAutoplay } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";
import s from "./sasureaDemos.module.css";
import { CopyDemo, LayerDemo, MatrixDemo } from "./sasureaDemos";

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

/* the longest menu (the menu column keeps room for it under every role) */
const LONGEST_MENU = ROLES.reduce((a, x) => (x.menu.length > a.menu.length ? x : a), ROLES[0]).menu;

function RoleDemo() {
  const [ri, setRi] = useState(0);
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const r = ROLES[ri];
  const hasEn = r.key !== "super";
  // the address and the screen of one role in one language. Every other role and language is laid out under the shown one,
  // hidden, so the browser frame keeps the height of the tallest and nothing under the demo moves while it plays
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
                <li key={k + ko} style={{ ["--i" as string]: i }} data-drift={(l === "en" && k === "mentoring_manage") || undefined}>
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
            <div style={{ ["--i" as string]: 0 }}>라우트<b>{x.routes}개</b></div>
            <div style={{ ["--i" as string]: 1 }}>제 커밋<b>{x.commits[0]}</b></div>
            <div style={{ ["--i" as string]: 2 }}>전체 커밋<b>{x.commits[1]}</b></div>
          </div>
          {en && (
            <p className={d.driftNote}>
              같은 키 <code>mentoring_manage</code> 가 {x.key === "enterprise" ? "여기선 ‘Mentoring management’, 멘티와 멘토 저장소에선 ‘Mentoring mamt’" : "여기선 ‘Mentoring mamt’, 기업 저장소에선 ‘Mentoring management’"} 예요.
            </p>
          )}
          {x.key === "super" && <p className={d.driftNote}>슈퍼관리자 저장소에는 번역 파일이 없어, 메뉴는 경력기술서 기준으로 적었어요.</p>}
        </div>
      </>
    );
  };
  const others = ROLES.flatMap((x) => (["ko", "en"] as const).filter((l) => (l === "ko" || x.key !== "super") && !(x === r && l === lang)).map((l) => [x, l] as const));
  // plays by itself while on screen: the four roles in turn, with the language switched once on the way
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [["멘토", 2800], ["EN", 2600], ["기업", 2800], ["KO", 2400], ["슈퍼관리자", 2800], ["멘티", 2600]]);
  return (
    <div className={`${e.demo} ${s.role}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <div className={e.seg} role="group" aria-label="역할">
          {ROLES.map((x, i) => (
            <button key={x.key} type="button" aria-pressed={ri === i} onClick={() => setRi(i)}>{x.label}</button>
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

export const sasurea: Episode = {
  slug: "sasurea",
  company: "허그소프트",
  name: "사수래",
  period: "2023.02.21 – 2024.04.18",
  title: ["네 저장소의 ‘같은’ 훅 41개,", "정말 같은 건 17개"],
  crew: "퍼블리셔 1명, 프론트엔드 3명, 백엔드 1명",
  share: "35%",
  stack: ["React", "Redux", "react-query", "axios", "SCSS", "i18n", "CometChat", "ApexCharts"],
  intro: [
    "2024년 4월 18일, 제가 마지막 커밋을 남긴 날 네 저장소의 src/hooks 에 같은 이름으로 있던 파일은 41개였어요. 그중 내용까지 바이트 단위로 같은 파일은 17개였어요.",
    "사수래는 멘토와 멘티를 잇는 온라인 멘토링 플랫폼이에요. 멘티, 멘토, 기업, 슈퍼관리자 네 역할마다 저장소가 따로 있었고, 공통 훅은 저장소마다 한 벌씩 복사돼 있었어요. 1년 2개월 동안 네 저장소에 남긴 제 커밋은 1,450건이에요.",
    "팀의 코드 컨벤션은 문서 없이 회의와 코드 리뷰로만 전해졌어요. 사람이 바뀌자 인수인계를 맡은 제가 그 규칙을 문서로 옮겼어요. 문서는 새로 온 사람에게 규칙을 알려 줬지만, 이미 복사된 파일을 같게 만들지는 못했어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "역할마다 저장소가 하나씩 있었어요", log: "역할을 바꿔 가며 ‘멘토링 관리’ 경로와 영어 메뉴를 비교해 보세요." },
    { t: "demo", wide: true, el: <RoleDemo /> },
    {
      t: "p",
      c: (
        <>
          멘토 저장소의 경로만 <code>mentoingmanagement</code> 예요. 번역 키 <code>mentoring_manage</code> 도 멘티와 멘토 저장소에서는 ‘Mentoring mamt’, 기업
          저장소에서는 ‘Mentoring management’ 를 가리켜요. 같은 메뉴의 경로와 문구가 저장소마다 따로 정해졌어요.
        </>
      ),
    },
    {
      t: "p",
      c: "화면만 넷이 아니었어요. 2023년 5월 16일과 17일, 훅 구조를 만든 개발자가 멘티 저장소의 공통 모듈을 나머지 세 저장소로 옮겼어요. 커밋 제목은 ‘멘티 리파지토리의 유틸리티성 모듈 마이그레이션’이에요. 그 뒤로 공통 훅은 패키지 하나가 아니라 저장소마다 한 벌씩 있었고, 한 곳을 고치면 나머지 세 곳은 사람이 옮겨야 같아졌어요.",
    },
    { t: "act", n: 2, title: "규칙은 회의와 리뷰로만 전해졌어요", log: "규칙을 정한 사람이 떠나고 새 사람이 들어온 날짜가 커밋에 남아 있어요." },
    {
      t: "p",
      c: "초반 프론트엔드 회의에서 함수명과 변수명 같은 기본 컨벤션을 정했고, 코드 리뷰로 지켰어요. 규칙은 프로젝트를 하며 여러 번 바뀌었지만 문서로 남지 않았어요. 네 저장소에 있는 마크다운 파일은 첫날 올라온 템플릿 문서뿐이에요.",
    },
    {
      t: "code",
      title: "커밋 기록으로 본 사람의 변화",
      src: "저장소 네 곳",
      lines: [
        { t: "2023-03-29  훅 구조를 만든 개발자 첫 커밋" },
        { t: "2023-03-30  제 첫 커밋" },
        { t: "2023-05-16  공통 모듈을 세 저장소로 복사" },
        { t: "2023-06-15  훅 구조를 만든 개발자 마지막 커밋", m: "hit" },
        { t: "2023-06-21  새 개발자 첫 커밋", m: "hit" },
        { t: "2023-12-20  새 개발자 첫 커밋" },
        { t: "2024-04-18  제 마지막 커밋" },
        { t: "2024-04-19  새 개발자 첫 커밋", m: "hit" },
      ],
      cap: "네 저장소의 커밋을 작성자별로 모아 첫 커밋과 마지막 커밋 날짜만 남겼어요. 새 개발자 세 줄은 서로 다른 사람이에요.",
    },
    {
      t: "p",
      c: "훅 구조를 만든 개발자는 공통 모듈을 옮기고 한 달 뒤에 마지막 커밋을 남겼어요. 엿새 뒤 새 개발자가 첫 커밋을 했고, 12월에 한 명, 제가 떠난 다음 날 또 한 명이 왔어요. 새로 온 개발자는 기획도 모르는 상태에서 가이드 없이 코드를 익혀야 했고, 인수인계는 제가 맡았어요.",
    },
    {
      t: "p",
      c: (
        <>
          새로 온 개발자가 멘토링 상세를 조회하는 훅 하나를 만든다고 해 볼게요. <code>useQuery</code> 와 axios 를 직접 쓸 수도, <code>useHttpQuery</code> 나{" "}
          <code>useApiQuery</code> 를 부를 수도 있어요. 팀이 쓰던 방법은 <code>useApiQuery</code> 를 부르고 응답을 모델로 바꾸는 것이었는데, 그 사실은 코드를 읽어야만
          알 수 있었어요.
        </>
      ),
    },
    { t: "act", n: 3, title: "같은 수정을 저장소마다 손으로 옮겼어요", log: "한 수정이 네 저장소에 어떻게 들어갔는지 커밋 세 건으로 봐요." },
    {
      t: "p",
      c: "공통 훅을 한 곳에서 고치면 나머지 세 곳에도 같은 수정을 해야 했어요. 수정이 안 들어간 저장소를 알려 주는 도구는 없었어요. 제 커밋에도 그 모습이 그대로 남아 있어요.",
    },
    { t: "demo", wide: true, el: <CopyDemo /> },
    {
      t: "p",
      c: "제가 고친 오타는 한 저장소에만 들어갔고, 제가 세 번 넣은 같은 줄은 세 저장소에서 모양이 달라졌어요. 규칙을 아는 사람이 직접 옮겨도 복사본은 조금씩 달라졌어요.",
    },
    {
      t: "p",
      c: (
        <>
          설정 파일에 적힌 규칙도 있었어요. 네 저장소의 prettier 설정은 작은따옴표였어요. 하지만 lint 설정에서 prettier 검사가 꺼져 있어서, 멘티 저장소의{" "}
          <code>useLoginMutation</code> 처럼 import 줄을 큰따옴표로 써도 경고가 나오지 않았어요.
        </>
      ),
    },
    {
      t: "code",
      title: ".prettierrc.js 와 .eslintrc.js (줄임)",
      src: "네 저장소 같음",
      lines: [
        { t: "// .prettierrc.js" },
        { t: "semi: false," },
        { t: "singleQuote: true,", m: "hit" },
        { t: "" },
        { t: "// .eslintrc.js" },
        { t: "rules: {" },
        { t: "  'prettier/prettier': 'off',", m: "bad" },
      ],
      cap: "작은따옴표 규칙은 설정 파일에 있었지만, 그 규칙을 검사하는 lint 규칙은 꺼져 있었어요.",
    },
    { t: "act", n: 4, title: "말로 전하던 규칙을 문서로 옮겼어요", log: "공통 훅, 상태 관리, 컴포넌트 구조를 문서로 쓰고, 팀장님 검토를 거쳐 온보딩 자료로 썼어요." },
    {
      t: "p",
      c: "있던 컨벤션을 모아 공통 커스텀 훅, 상태 관리 방식, 컴포넌트 구조 규칙을 문서로 썼어요. 초안은 팀장님 검토를 거쳐 온보딩 자료가 됐고, 새로 온 개발자에게는 이 문서를 기준으로 구조와 규칙을 설명했어요.",
    },
    {
      t: "p",
      c: "문서 원본은 저장소에 없고, 쓴 날짜도 남아 있지 않아요. 문서가 설명하던 코드는 저장소에 남아 있어서, 아래 두 규칙은 그 코드를 다시 읽고 적었어요. 컴포넌트 구조는 코드만으로 규칙을 되짚기 어려워 적지 않았어요.",
    },
    { t: "h2", c: "훅 규칙" },
    {
      t: "p",
      c: (
        <>
          화면은 도메인 훅만 불러요. 도메인 훅은 <code>useApiQuery</code> 로 요청하고, 응답을 모델의 <code>from()</code> 으로 바꿔 돌려줘요. 화면에서{" "}
          <code>useHttpQuery</code> 나 axios 를 직접 부르지 않아요. 앞의 세 방식이 얻는 것을 나란히 놓으면 이유가 보여요.
        </>
      ),
    },
    { t: "demo", wide: true, el: <LayerDemo /> },
    {
      t: "code",
      title: "src/hooks/query/useMentoringQuery.js (주석 제외)",
      src: "sasureaMentee",
      lines: [
        { t: "import useApiQuery from './useApiQuery'" },
        { t: "import useHttpQueryResultBodyCasting" },
        { t: "  from './useHttpQueryResultBodyCasting'" },
        { t: "import { MentoringDetail }" },
        { t: "  from 'src/models/mentoring'" },
        { t: "" },
        { t: "export default function useMentoringQuery(" },
        { t: "  id, params = {}, options = {}) {" },
        { t: "  const query = useApiQuery(", m: "hit" },
        { t: "    `/api/v1/mentee/mentorings/${id}`,", m: "hit" },
        { t: "    { params }, options)", m: "hit" },
        { t: "  return useHttpQueryResultBodyCasting(", m: "hit" },
        { t: "    query,", m: "hit" },
        { t: "    (body) => MentoringDetail.from(body))", m: "hit" },
        { t: "}" },
      ],
      cap: "도메인 훅 하나가 주소와 모델만 정해요. 긴 줄은 나눠 적었어요.",
    },
    { t: "h2", c: "상태 규칙" },
    {
      t: "p",
      c: (
        <>
          멘티 앱은 계정의 승인 상태에 따라 열 수 있는 화면이 달라요. 화면마다 이 상태를 조회하지 않아요. 서버가 응답 헤더 <code>approval-status</code> 로 보내면,
          모든 API 요청이 지나는 공통 클라이언트가 그 값을 Redux 와 브라우저 저장소에 넣어요.
        </>
      ),
    },
    {
      t: "code",
      title: "useApiClient.js 의 응답 인터셉터 (줄임)",
      src: "sasureaMentee",
      lines: [
        { t: "(response) => {" },
        { t: "  if (response.headers['approval-status']", m: "hit" },
        { t: "      != null) {", m: "hit" },
        { t: "    const approvalStatus =" },
        { t: "      response.headers['approval-status']" },
        { t: "    dispatch(setApprovalStatus(approvalStatus))", m: "hit" },
        { t: "    saveApprovalStatus(approvalStatus)", m: "hit" },
        { t: "  }" },
        { t: "  return response" },
        { t: "}," },
        { t: "(error) => {" },
        { t: "  const { response } = error" },
        { t: "  switch (response?.status) {" },
        { t: "    case 401:" },
        { t: "      dispatch(setSession(null))" },
        { t: "      dispatch(setApprovalStatus(null))" },
        { t: "      …" },
      ],
      cap: "client.interceptors.response.use 에 넘기는 두 함수예요. 401 이 오면 세션과 승인 상태를 같이 지워요. 들여쓰기를 줄이고 긴 줄은 나눠 적었어요.",
    },
    {
      t: "p",
      c: (
        <>
          라우트 가드는 세션과 이 값만 읽어요. 대기, 거절, 차단 상태면 로그인 화면으로 보내고, <code>isProvisional</code> 이면 /free 로 시작하는 화면만 열어요. 화면
          컴포넌트는 승인 상태를 묻지 않아요. 상태가 바뀌면 다음 API 응답에서 값이 바뀌고, 가드가 화면을 옮겨요.
        </>
      ),
    },
    { t: "h2", c: "마지막 날의 네 저장소" },
    {
      t: "p",
      c: "문서는 사람이 읽는 것이라, 이미 복사된 파일이 서로 같은지는 알려 주지 않았어요. 이 글을 쓰며, 제가 마지막 커밋을 남긴 2024년 4월 18일의 네 저장소를 파일 내용으로 비교했어요.",
    },
    { t: "demo", wide: true, el: <MatrixDemo /> },
    {
      t: "p",
      c: (
        <>
          같지 않은 훅 24개 가운데 11개는 API 주소만 달라요. 역할마다 주소가 다르니 달라야 하는 차이예요. 3개는 따옴표와 빈 줄만 달라요. 나머지 10개는 코드가 다르고,
          이유는 제각각이에요. 슈퍼관리자 저장소의 <code>useApiQuery</code> 에 언어 줄이 없는 건 번역 파일이 없어서예요. 기업 저장소에서만 키 여러 개를 받도록 고친{" "}
          <code>useQueryString</code> 은 어느 쪽이 기준인지 적힌 곳이 없었어요.
        </>
      ),
    },
    {
      t: "p",
      c: "문서는 새로 온 사람이 규칙을 익히는 데 썼어요. 하지만 네 벌의 복사본이 같은지 확인하는 일은 문서가 할 수 있는 일이 아니었어요. 그건 공통 패키지나, 네 저장소의 같은 파일을 비교하는 스크립트가 할 일이에요. 사수래에는 둘 다 없었고, 저도 만들지 못했어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log, 저장소 네 곳 (모든 브랜치, merge 제외)", "제 커밋 1,450 (멘티 316, 멘토 399, 기업 394, 슈퍼관리자 341), 전체 3,578 (992, 935, 781, 870)"],
        ["경력기술서 v3.1, 사수래", "주요업무와 기술적 난관: 컨벤션 문서화, 팀장 검토, 온보딩과 인수인계"],
        ["작성자별 첫 커밋과 마지막 커밋", "훅 구조를 만든 개발자는 2023-03-29 부터 2023-06-15 까지, 저는 2023-03-30 부터 2024-04-18 까지. 새 개발자 세 명의 첫 커밋은 2023-06-21, 2023-12-20, 2024-04-19"],
        ["공통 모듈 복사", "f64b709 (멘토, 2023-05-16), f68e321 (기업, 2023-05-17), 203efcb (슈퍼관리자, 2023-05-17)"],
        ["오타 수정, 슈퍼관리자 저장소만", "d4b0b1c (2023-12-06)"],
        ["언어 파라미터", "useApiQuery 6d4d9a2, 22c873d, a8b42bf (2023-12-21), useApiMutation 52f6a41, 99076a7, 497865f (2023-12-22)"],
        ["‘ko’ 기본값 (2024-01-03)", "51a69bd, fc7b71b (다른 개발자), f6304bb (제 커밋)"],
        [".prettierrc.js, .eslintrc.js", "singleQuote: true, 'prettier/prettier': 'off' (네 저장소 같음)"],
        ["src/locales/*/translation.json, src/app/routes.js", "사이드바 문구, mentoring_manage 번역 차이, 라우트 60, 31, 83, 55개, mentoingmanagement 경로"],
        ["src/hooks, utilities, components 비교 (2024-04-18)", "네 곳에 모두 있는 파일 41, 14, 40개 중 같은 파일 17, 9, 3개. 다른 훅 24개는 API 주소만 11, 따옴표와 빈 줄만 3, 코드 10"],
        ["sasureaMentee useMentoringQuery.js, useApiClient.js, authGuard.js", "도메인 훅 구조, 승인 상태 헤더 저장, 상태별 화면 이동"],
      ],
    },
  ],
  omitted: [
    "컨벤션 문서 원본: 저장소에 없음. 저장소의 .md 는 2023-02-21 에 올라온 템플릿 문서이고, .github/COMMIT_CONVENTION.md 도 템플릿이라 근거로 쓰지 않음",
    "‘새 개발자가 가장 자주 물은 것은 API 훅’: 경력기술서와 저장소에 근거가 없어 뺌",
    "‘저장소를 합치지 않은 이유(운영 중, 담당자가 다름)’: 근거가 없어 뺌",
    "채팅 파일 6주 이력, 확정 예약 표 클릭 수정, 입장 안내 문구: 주제(컨벤션 문서화)와 다른 이야기라 뺌",
  ],
};
