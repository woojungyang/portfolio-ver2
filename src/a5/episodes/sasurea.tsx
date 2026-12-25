// 사수래 (경력기술서 v3.1). Four role repositories (sasureaMentee · Mentor · Enterprise · Super), read-only.
// Sidebar labels are copied from each repo's src/locales/{ko,en}/translation.json (header.sidebar), route
// paths and counts from src/app/routes.js, hooks from src/hooks. The Super repo has no locale files; its
// menu is taken from the career description. Spelling and translation drift are shown exactly as in the repos.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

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
    menu: [["—", "대시보드", ""], ["—", "기업관리", ""], ["—", "알림", ""], ["—", "커뮤니티", ""], ["—", "설정", ""]],
    path: "/mentoringmanagement/reservationlist",
  },
];

function RoleDemo() {
  const [ri, setRi] = useState(0);
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const r = ROLES[ri];
  const hasEn = r.key !== "super";
  const parts = r.drift ? r.path.split(r.drift) : [r.path];
  return (
    <div className={e.demo}>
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
      <div className={d.roles} key={r.key + lang}>
        <nav className={d.roleNav}>
          <p>{r.repo}</p>
          <ul style={{ padding: 0, margin: 0 }}>
            {r.menu.map(([k, ko, en], i) => (
              <li key={k + ko} style={{ ["--i" as string]: i }} data-drift={(lang === "en" && k === "mentoring_manage") || undefined}>
                {lang === "en" && en ? en : ko}
              </li>
            ))}
          </ul>
        </nav>
        <div className={d.roleMain}>
          <h4>{r.label} 화면</h4>
          <p>역할마다 저장소가 따로 있었어요. 같은 기능도 네 번 만들어졌습니다.</p>
          <div className={d.roleCards}>
            <div style={{ ["--i" as string]: 0 }}>라우트<b>{r.routes}개</b></div>
            <div style={{ ["--i" as string]: 1 }}>제 커밋<b>{r.commits[0]}</b></div>
            <div style={{ ["--i" as string]: 2 }}>전체 커밋<b>{r.commits[1]}</b></div>
          </div>
          <p style={{ marginTop: 18, fontWeight: 600, color: "#191f28" }}>‘멘토링 관리’ 경로</p>
          <code className={d.path}>
            {r.drift ? <>{parts[0]}<mark>{r.drift}</mark>{parts[1]}<mark>{r.drift}</mark>{parts[2]}</> : r.path}
          </code>
          {lang === "en" && hasEn && (
            <p className={d.driftNote}>
              같은 키 <code>mentoring_manage</code> 가 {r.key === "enterprise" ? "여기선 ‘Mentoring management’, 멘티 · 멘토 저장소에선 ‘Mentoring mamt’" : "여기선 ‘Mentoring mamt’, 기업 저장소에선 ‘Mentoring management’"} 예요.
            </p>
          )}
          {r.key === "super" && <p className={d.driftNote}>슈퍼관리자 저장소에는 번역 파일이 없어, 메뉴는 경력기술서 기준으로 적었어요.</p>}
        </div>
      </div>
      <p className={e.note}>메뉴 문구 · 경로 · 커밋 수는 네 저장소에서 그대로 옮겼어요. 표시한 철자와 번역 차이도 저장소에 있는 그대로입니다.</p>
    </div>
  );
}

export const sasurea: Episode = {
  slug: "sasurea",
  company: "허그소프트",
  name: "사수래",
  period: "2023.02.21 – 2024.04.18",
  title: ["같은 메뉴, 저장소 네 개,", "그리고 빠진 철자 하나"],
  crew: "퍼블리셔 1명, 프론트엔드 3명, 백엔드 1명",
  share: "35%",
  stack: ["React", "Redux", "react-query", "axios", "SCSS", "i18n", "CometChat", "ApexCharts"],
  intro: [
    "멘토와 멘티를 잇는 온라인 멘토링 플랫폼이에요. 멘티 · 멘토 · 기업 · 슈퍼관리자, 네 역할마다 화면과 관리 기능이 따로 있었고 저장소도 넷이었습니다. 1년 2개월 동안 네 저장소에 제가 남긴 커밋은 1,450건이에요.",
    "아래에서 역할을 바꿔 가며 ‘멘토링 관리’ 경로를 비교해 보세요. 영어로도 바꿔 보시고요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <RoleDemo /> },
    {
      t: "p",
      c: (
        <>
          멘토 저장소에서만 경로가 <code>mentoingmanagement</code> 예요. 영어 메뉴도 같은 키가 저장소마다 다른 문장을 가리킵니다. 누가 틀렸다기보다,{" "}
          <b>정한 약속이 어디에도 적혀 있지 않았던</b> 흔적이에요.
        </>
      ),
    },
    { t: "h2", c: "컨벤션은 있었어요. 문서가 없었을 뿐" },
    {
      t: "p",
      c: "투입 인원이 많고 담당 파트가 넓은 프로젝트였어요. 클라이언트가 퍼블리싱을 마쳐 넘겨주는 방식이었고, 초반 프론트엔드 회의에서 함수명 · 변수명 같은 기본 컨벤션을 정한 뒤 코드 리뷰로 지켰습니다.",
    },
    {
      t: "p",
      c: "그런데 수정을 거듭한 컨벤션을 문서로 남기지 않고 말로만 공유했어요. 시간이 지나 사람이 바뀌자, 새로 온 개발자는 기획도 모르는 상태에서 가이드 없이 적응해야 했습니다. 인수인계는 제 몫이었어요.",
    },
    {
      t: "causes",
      items: [
        "초기에 정한 컨벤션을 문서화하지 않아 새 인력에게 전할 방법이 없었어요.",
        "코드 리뷰로 지켜 왔지만, 바뀐 부분을 체계적으로 공유하지 못했어요.",
        "새 개발자가 구조와 기획을 이해하고 코드 스타일을 익히는 데 시간이 오래 걸렸어요.",
      ],
    },
    { t: "h2", c: "새로 온 사람이 가장 먼저 묻는 것" },
    {
      t: "p",
      c: "문서에 가장 먼저 적은 건 공통 커스텀 훅의 규칙이었어요. 새 개발자가 첫날 마주치는 질문이 늘 이거였거든요. 직접 풀어 보세요.",
    },
    {
      t: "quiz",
      file: "// 멘티가 멘토링 상세를 조회하는 훅을 새로 만든다면?",
      code: [
        { t: "src/hooks/" },
        { t: "  httpClient/   useApiClient · useRequestInterceptor · useResponseInterceptor" },
        { t: "  query/        useHttpQuery · useApiQuery · 도메인 훅 40개" },
        { t: "  mutation/     useHttpMutation · useApiMutation · 도메인 훅 21개" },
        { t: "src/models/     mentoring.js · mentor.js · mentee.js …" },
      ],
      q: "어떤 방식으로 만들어야 할까요?",
      options: ["useQuery + axios 직접", "useApiQuery + 모델 변환", "useHttpQuery 직접"],
      answer: 1,
      explain: [
        <>도메인 훅은 <code>useApiQuery</code> 위에 얹고, 응답은 <code>models/</code> 의 클래스로 바꿔서 돌려줘요. <code>useApiQuery</code> 가 인증 클라이언트 · 인터셉터 · 언어 파라미터를 대신 붙여 줍니다.</>,
        <><code>useHttpQuery</code> 는 그 아래의 범용 층이라 화면에서 직접 쓰지 않아요. 이 세 층을 모르면 같은 기능의 훅이 저장소마다 다르게 생깁니다.</>,
      ],
    },
    {
      t: "code",
      title: "src/hooks/query/useMentoringQuery.js",
      src: "sasureaMentee",
      lines: [
        { t: "import useApiQuery from './useApiQuery'" },
        { t: "import useHttpQueryResultBodyCasting from './useHttpQueryResultBodyCasting'" },
        { t: "import { MentoringDetail } from 'src/models/mentoring'" },
        { t: "" },
        { t: "export default function useMentoringQuery(id, params = {}, options = {}) {" },
        { t: "  const query = useApiQuery(`/api/v1/mentee/mentorings/${id}`, { params }, options)", m: "hit" },
        { t: "  return useHttpQueryResultBodyCasting(query, (body) => MentoringDetail.from(body))", m: "hit" },
        { t: "}" },
      ],
    },
    {
      t: "code",
      title: "src/hooks/query/useApiQuery.js (주석 제외)",
      src: "sasureaMentee",
      lines: [
        { t: "export default function useApiQuery(url, config = {}, options = {}) {" },
        { t: "  const client = useApiClient()" },
        { t: "  config.params = { ...config.params, language: loadData('language') || 'ko' }", m: "hit" },
        { t: "  …" },
        { t: "  useRequestInterceptor(client, onFulfilledRequest, onRejectedRequest)" },
        { t: "  useResponseInterceptor(client, onFulfilledResponse, onRejectedResponse)" },
        { t: "  options.queryFn = options.queryFn || makeApiQueryFunction(client)" },
        { t: "  return useHttpQuery(url, requestConfig, options, client)" },
        { t: "}" },
      ],
      cap: "모든 API 요청에 현재 언어가 붙어요. 화면 문구는 i18n, 서버 데이터는 이 파라미터로 한 · 영을 맞췄습니다.",
    },
    { t: "h2", c: "그래서 적었어요" },
    {
      t: "steps",
      items: [
        ["있던 약속부터 정리했어요.", "회의와 코드 리뷰로만 전해지던 컨벤션을 모아 문서로 옮기기 시작했습니다."],
        ["훅 · 상태 · 컴포넌트 규칙을 썼어요.", "공통 커스텀 훅, 상태 관리 방식, 컴포넌트 구조 규칙을 문서로 작성했어요."],
        ["팀장님 검토를 거쳤어요.", "초안을 검토받은 뒤 온보딩 자료로 썼습니다."],
        ["문서로 온보딩했어요.", "새 개발자에게 문서를 기준으로 설명해, 코드 스타일을 빨리 익히도록 도왔어요."],
      ],
    },
    {
      t: "p",
      c: "그 밖에 역할별 라우팅과 페이지 구조를 나누고, 반복되는 입력 폼을 공통 컴포넌트로 추상화했어요. 한 · 영 i18n, CometChat 실시간 채팅, ApexCharts 대시보드도 만들었습니다.",
    },
    { t: "quote", c: "협업 전에 컨벤션을 정하는 건 결혼식의 성혼선언문과 같다. 약속은 적혀 있을 때 힘을 갖는다." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["약속은 문서화될 때 힘을 갖는다", "서로 다른 사람이 한 팀으로 일하려면 명확한 약속이 필요하고, 그 약속은 적혀 있어야 사람이 바뀌어도 남아요."],
        ["컨벤션은 온보딩 가이드", "컨벤션은 코드 모양을 맞추는 일이 아니라 협업과 온보딩을 위한 안내서예요. 처음부터 적고, 바뀔 때마다 고쳐야 합니다."],
        ["저장소가 나뉘면 약속도 네 번", "같은 기능을 네 저장소에서 만들면 작은 차이가 그대로 쌓여요. 공통 규칙은 한 곳에 있어야 했습니다."],
      ],
    },
    { t: "h2", c: "커밋 1,450개를 저장소 네 곳에 나눠 쓰면" },
    { t: "p", c: "사수래는 1년 넘게 이어졌어요. 네 저장소를 합치면 제 커밋이 1,450개예요. 분기별로 묶으면 일이 몰린 때가 보입니다." },
    { t: "facts", items: [["2023-03 – 06 · 첫 구축", "439"], ["2023-07 – 09 · 기능 확장", "492"], ["2023-10 – 12", "221"], ["2024-01 – 04 · 개편", "298"]] },
    { t: "steps", items: [
      ["대시보드 (네 앱 모두)", "가장 많이 나오는 단어예요. 멘티 109 · 엔터프라이즈 85 · 슈퍼 71 · 멘토 70. 역할마다 첫 화면이 달랐어요."],
      ["실시간 채팅 · 알림", "멘티 · 멘토 앱에 ‘채팅’ 156, 네 앱에 ‘알림’ 120. 멘토링이 채팅으로 이뤄지는 서비스였어요."],
      ["다국어", "멘토 · 엔터프라이즈 앱에 ‘번역’ 51, ‘미번역’ 16. 위에서 본 en 라벨 drift 가 여기서 나왔어요."],
      ["돈의 흐름", "멘토 정산 39, 엔터프라이즈 크레딧 · 결제, 슈퍼 크레딧 · 환불 29 · 거래. 같은 크레딧을 네 앱이 서로 다른 관점에서 보여 줬어요."],
      ["운영 기능", "공지사항, 1:1 문의, 기업 관리, 차트, 이용자 정보."],
    ] },
    { t: "p", c: "같은 단어가 네 저장소에 고르게 흩어져 있다는 게 이 글의 출발점이에요. 대시보드 · 알림 · 크레딧이 네 번씩 만들어지는 구조라, 컨벤션이 말로만 있으면 네 개가 조금씩 달라졌습니다." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 저장소 네 곳","본인 커밋 1,450 (mentee 316 · mentor 399 · enterprise 394 · super 341) · 월별 합산 · 메시지로 영역 분류"],
        ["경력기술서 v3.1 · 사수래", "개요 · 주요업무 · 기술적 난관 (컨벤션 문서화 · 온보딩)"],
        ["4개 저장소 · src/locales/*/translation.json", "사이드바 문구 · mentoring_manage 번역 차이"],
        ["4개 저장소 · src/app/routes.js", "라우트 60 · 31 · 83 · 55개, mentoingmanagement 경로"],
        ["sasureaMentee · src/hooks", "useHttpQuery → useApiQuery → 도메인 훅 구조"],
        ["4개 저장소 · git shortlog", "제 커밋 316 · 399 · 394 · 341 (전체 992 · 935 · 781 · 870)"],
      ],
    },
  ],
  omitted: ["컨벤션 문서 원본은 로컬에 없음 (.github/COMMIT_CONVENTION.md 는 다른 사람이 쓴 템플릿이라 근거로 쓰지 않음)"],
};
