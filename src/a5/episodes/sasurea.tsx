// 사수래 (경력기술서 v3.1, 301-344: 컨벤션 문서화와 온보딩). Four role repositories, read-only: sasureaMentee, sasureaMentor,
// sasureaEnterprise, sasureaSuper. Everything is read at the author's last commit in each repo (2024-04-18).
// People in the commit log are not named:
//   "훅 구조를 만든 개발자" wrote the hook layers (useHttpQuery, useApiQuery, useApiClient, queryString hooks) in the Mentee
//     repo; two author names, one email and the same commit tag, first commit 2023-03-29, last 2024-07-31.
//   "프론트엔드 개발자 한 명이 떠났고": last commit 2023-08-02. "새 개발자": first commit 2023-12-20 (the developer onboarded
//     while the author was on the project). Someone whose first commit came after the author's last one is not in the story.
// The author also copied the Mentee API hook files into Mentor (d2d4702) and Enterprise (9d231fa); act 1 says so.
// The convention document itself is not in any repository; act 4 says so and rebuilds two of its rules from the code.
// Counts are re-made with scratchpad/sasurea/{matrix,verify,verify2,copied}.cjs. Dates and commit ids stay in the evidence.
import type { Episode } from "./EpisodeCase";
import { CopyDemo, LayerDemo, MatrixDemo, RoleDemo } from "./sasureaDemos";

export const sasurea: Episode = {
  slug: "sasurea",
  company: "허그소프트",
  name: "사수래",
  period: "2023.02.21 – 2024.04.18",
  title: ["네 저장소의 ‘같은’ 훅 41개,", "정말 같은 건 17개"],
  crew: "퍼블리셔 1명, 프론트엔드 3명, 백엔드 1명",
  share: "35%",
  stack: ["React", "Redux", "react-query", "axios", "SCSS", "i18n", "CometChat", "ApexCharts"],
  about: "사수래는 멘토와 멘티를 잇는 온라인 멘토링 플랫폼이에요. 멘티, 멘토, 기업, 슈퍼관리자 네 역할마다 앱과 저장소가 따로 있었고, 저는 네 앱 모두에서 대시보드, 알림, 공지사항, 설정 화면을 맡았어요.",
  intro: [
    "제가 기업 저장소의 공통 훅에 언어 기본값 ‘ko’ 한 줄을 넣자, 새 개발자가 같은 줄을 멘티와 멘토 저장소의 같은 파일에 하나씩 옮겨 넣었어요. 공통 훅은 역할마다 나뉜 네 저장소에 한 벌씩 복사돼 있었고, 어느 복사본을 같이 고쳐야 하는지는 코드를 읽어 본 사람만 알았어요.",
    "저는 말로만 전하던 훅, 상태 관리, 컴포넌트 구조 규칙을 문서로 옮겨 새 개발자에게 설명했어요. 그래도 이 글을 쓰며 제가 마지막으로 커밋한 버전을 비교해 보니, 네 저장소에 같은 이름으로 있는 훅 41개 가운데 내용까지 같은 건 17개였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "역할마다 저장소가 하나씩 있었어요", log: "역할을 바꿔 가며 ‘멘토링 관리’ 경로와 영어 메뉴를 비교해 보세요." },
    {
      t: "demo",
      wide: true,
      el: <RoleDemo />,
      cap: "역할마다 저장소와 사이드바가 하나씩 있어요. 멘토 저장소의 경로 철자와 기업 저장소의 영어 메뉴 이름이 나머지 저장소와 달라요.",
    },
    {
      t: "p",
      c: (
        <>
          멘토 저장소만 경로가 <code>mentoingmanagement</code> 예요. 번역 키 <code>mentoring_manage</code> 도 멘티와 멘토 저장소에서는 ‘Mentoring mamt’ 이고, 기업
          저장소에서는 ‘Mentoring management’ 예요. 같은 메뉴의 경로와 영어 이름을 저장소마다 따로 정했어요.
        </>
      ),
    },
    {
      t: "p",
      c: "공통 코드도 저장소마다 따로 있었어요. 저도 멘토와 기업 저장소에 API 훅을 처음 둘 때 멘티 저장소의 훅 파일 네 개를 그대로 복사했어요. 뒤이어 훅 구조를 만든 개발자가 멘티 저장소의 공통 모듈을 나머지 세 저장소로 옮겼고, 그 커밋 제목은 ‘멘티 리파지토리의 유틸리티성 모듈 마이그레이션’이에요. 공통 훅은 패키지 하나로 묶이지 않고 저장소마다 한 벌씩 남았어요. 한 곳을 고치면 나머지 세 곳은 누군가 손으로 옮겨야 같아졌어요.",
    },
    { t: "act", n: 2, title: "규칙은 회의와 리뷰로만 전해졌어요", log: "프론트엔드 개발자가 바뀌었고, 새 개발자는 규칙을 코드에서 찾아야 했어요." },
    {
      t: "p",
      c: "초반 프론트엔드 회의에서 함수명과 변수명 같은 기본 컨벤션을 정했고, 코드 리뷰로 지켰어요. 규칙은 프로젝트를 하며 여러 번 바뀌었지만 문서로 남지 않았어요. 네 저장소에 있는 마크다운 파일은 프로젝트를 만들 때 올라온 템플릿 문서와 제목 한 줄짜리 README 뿐이에요.",
    },
    {
      t: "p",
      c: "그러다 프론트엔드 개발자 한 명이 프로젝트를 떠났고, 이어서 새 개발자가 들어왔어요. 새 개발자는 기획도 모르는 상태에서 가이드 없이 코드를 익혀야 했고, 인수인계는 제가 맡았어요.",
    },
    {
      t: "p",
      c: (
        <>
          멘토링 상세를 조회하는 훅을 새로 만든다고 해 볼게요. <code>useQuery</code> 와 axios 를 직접 쓸 수도, <code>useHttpQuery</code> 나 <code>useApiQuery</code> 를 부를
          수도 있어요. 팀이 쓰던 방법은 <code>useApiQuery</code> 로 요청하고 응답을 모델로 바꾸는 것이었는데, 그 사실은 기존 훅 파일을 열어 봐야 알 수 있었어요.
        </>
      ),
    },
    { t: "act", n: 3, title: "같은 수정을 저장소마다 손으로 옮겼어요", log: "공통 훅 수정 세 건이 네 저장소에 어떻게 들어갔는지 봐요." },
    {
      t: "p",
      c: "공통 훅을 한 저장소에서 고치면 나머지 세 저장소에도 같은 수정을 넣어야 했어요. 수정이 빠진 저장소를 알려 주는 도구는 없었어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <CopyDemo />,
      cap: "공통 훅 수정 세 건을 네 저장소의 같은 파일에서 나란히 놓았어요. 카드마다 그 저장소에 누가 수정을 넣었는지 적혀 있어요.",
    },
    {
      t: "p",
      c: "규칙을 아는 사람이 직접 옮겨도 복사본은 조금씩 달라졌어요. 제가 세 저장소에 넣은 같은 줄도 앞뒤 빈 줄이 저장소마다 다르고, 제가 고친 함수 이름 오타는 슈퍼관리자 저장소에만 들어갔어요.",
    },
    {
      t: "p",
      c: (
        <>
          설정 파일에 적힌 규칙도 있었어요. 네 저장소의 prettier 설정은 작은따옴표였지만, lint 설정에서 prettier 검사가 꺼져 있었어요. 그래서 멘티 저장소의{" "}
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
      c: "있던 컨벤션을 모아 공통 커스텀 훅, 상태 관리 방식, 컴포넌트 구조 규칙을 문서로 썼어요. 초안은 팀장님 검토를 거쳐 온보딩 자료가 됐고, 새 개발자에게는 이 문서를 기준으로 구조와 규칙을 설명했어요.",
    },
    {
      t: "p",
      c: "문서 원본은 저장소에 없어요. 문서가 설명하던 코드는 저장소에 남아 있어서, 아래 두 규칙은 그 코드를 다시 읽고 적었어요. 컴포넌트는 네 저장소의 복사본이 서로 많이 달라서, 코드만으로 규칙을 되짚기 어려워 적지 않았어요.",
    },
    { t: "h2", c: "훅 규칙" },
    {
      t: "p",
      c: (
        <>
          화면은 도메인 훅만 불러요. 도메인 훅은 <code>useApiQuery</code> 로 요청하고, 응답을 모델의 <code>from()</code> 으로 바꿔 돌려줘요. 화면에서{" "}
          <code>useHttpQuery</code> 나 axios 를 직접 부르지 않아요. 세 방식이 얻는 것을 나란히 놓으면 이 규칙을 둔 이유가 보여요.
        </>
      ),
    },
    {
      t: "demo",
      wide: true,
      el: <LayerDemo />,
      cap: "멘토링 상세를 조회하는 세 방식이 거치는 층과, 각 층에서 얻는 것이에요. 팀 규칙대로 도메인 훅을 부르면 일곱 가지를 모두 얻어요.",
    },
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
    {
      t: "p",
      c: "이 구조는 훅 구조를 만든 개발자가 짰고, 저는 문서에 이 구조를 옮겨 적었어요. 새 개발자가 만든 그룹 콘텐츠의 멘토링 목록 훅도 같은 모양이에요. useApiQuery 로 요청하고, 응답 목록을 Mentoring 모델로 바꿔요.",
    },
    { t: "h2", c: "상태 규칙" },
    {
      t: "p",
      c: (
        <>
          서버에서 받아 오는 데이터는 react-query 로 다루고, Redux 에는 세션과 승인 상태처럼 여러 화면이 함께 보는 값만 둬요. 멘티 앱은 계정의 승인 상태에 따라 열 수
          있는 화면이 달라요. 이 상태를 화면마다 조회하지 않아요. 서버가 응답 헤더 <code>approval-status</code> 로 보내면, 모든 API 요청이 지나는 공통 클라이언트가 그
          값을 Redux 와 브라우저 저장소에 넣어요.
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
      c: "라우트 가드는 Redux 의 세션과 승인 상태를 읽어요. 대기, 거절, 차단 상태면 로그인 화면으로 보내고, 체험 기업 소속의 임시 승인 상태면 /free 로 시작하는 화면만 열어요. 화면 컴포넌트는 승인 상태를 묻지 않아요. 상태가 바뀌면 다음 API 응답에서 값이 바뀌고, 가드가 그 값에 맞는 화면으로 보내요.",
    },
    { t: "h2", c: "네 저장소 비교" },
    {
      t: "p",
      c: "문서는 사람이 읽는 것이라, 이미 복사된 파일이 서로 같은지는 알려 주지 않았어요. 이 글을 쓰며 제가 마지막으로 커밋한 버전의 네 저장소를 파일 내용으로 비교했어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <MatrixDemo />,
      cap: "네 저장소에 같은 경로로 있는 파일을 내용으로 비교했어요. 타일 하나가 파일 하나이고, 타일을 누르면 복사본이 왜 다른지 아래에 나와요.",
    },
    {
      t: "p",
      c: (
        <>
          같지 않은 훅 가운데 절반 가까이는 API 주소만 달라요. 역할마다 주소가 다르니 달라야 하는 차이예요. 코드가 다른 훅은 이유가 제각각이에요. 슈퍼관리자 저장소의{" "}
          <code>useApiQuery</code> 에는 언어를 붙이는 줄이 없는데, 이 저장소에는 번역 파일도 없어요. <code>useQueryString</code> 은 훅 구조를 만든 개발자가 기업
          저장소에서만 키 여러 개를 받도록 고쳤고, 나머지 세 저장소에는 옮기지 않았어요. 어느 쪽이 기준인지는 어디에도 적혀 있지 않았어요.
        </>
      ),
    },
    {
      t: "p",
      c: "문서로 새 개발자에게 규칙을 전할 수는 있었어요. 하지만 네 벌의 복사본이 같은지 확인하는 일은 문서로 할 수 없었어요. 그건 공통 패키지나, 네 저장소의 같은 파일을 비교하는 스크립트가 할 일이었고, 사수래에는 둘 다 없었어요.",
    },
    {
      t: "p",
      c: "이 일로 컨벤션은 코드 모양을 맞추는 규칙이 아니라 협업과 온보딩을 위한 가이드라는 걸 배웠어요. 처음부터 문서로 남겨야 하고, 규칙이 바뀔 때마다 문서도 함께 고쳐야 해요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, 사수래", "주요업무와 기술적 난관: 컨벤션 문서화, 팀장 검토, 온보딩과 인수인계, 배운 점"],
        ["git log, 저장소 네 곳 (모든 브랜치, merge 제외)", "제 커밋 1,450 (멘티 316, 멘토 399, 기업 394, 슈퍼관리자 341), 전체 3,578 (992, 935, 781, 870)"],
        ["작성자별 첫 커밋과 마지막 커밋", "저는 2023-03-30 부터 2024-04-18 까지. 훅 구조를 만든 개발자는 2023-03-29 부터 2024-07-31 까지(작성자 이름 두 개, 같은 이메일과 커밋 태그). 떠난 프론트엔드 개발자의 마지막 커밋 2023-08-02, 새 개발자의 첫 커밋 2023-12-20"],
        ["멘토 d2d4702 (2023-04-11), 기업 9d231fa (2023-04-18)", "제 커밋. useHttpQuery, useApiQuery, useHttpMutation, useApiMutation 이 멘티 저장소 9ea951c 의 파일과 같음"],
        ["멘토 f64b709 (2023-05-16), 기업 f68e321, 슈퍼관리자 203efcb (2023-05-17)", "훅 구조를 만든 개발자가 멘티 저장소의 공통 모듈을 세 저장소로 옮김"],
        ["‘ko’ 기본값 (2024-01-03)", "기업 f6304bb 12:25 (제 커밋), 멘티 51a69bd 12:36, 멘토 fc7b71b 13:52 (새 개발자)"],
        ["언어 파라미터 (제 커밋)", "useApiQuery 6d4d9a2, 22c873d, a8b42bf (2023-12-21), useApiMutation 52f6a41, 99076a7, 497865f (2023-12-22)"],
        ["오타 수정, 슈퍼관리자 저장소만", "d4b0b1c (2023-12-06, 제 커밋)"],
        [".prettierrc.js, .eslintrc.js", "singleQuote: true, 'prettier/prettier': 'off' (네 저장소 같음)"],
        ["저장소의 .md 파일", "2023-02-21 에 올라온 템플릿 문서(.github, CHANGELOG, migration)와 제목 한 줄 README"],
        ["src/locales/*/translation.json, src/app/routes.js", "사이드바 문구, mentoring_manage 번역 차이, 라우트 60, 31, 83, 55개, mentoingmanagement 경로"],
        ["src/hooks, utilities, components 비교 (2024-04-18)", "네 곳에 모두 있는 파일 41, 14, 40개 중 같은 파일 17, 9, 3개. 다른 훅 24개는 API 주소만 11, 따옴표와 빈 줄만 3, 코드 10"],
        ["기업 저장소 useQueryString.js, 5dd286b (2023-08-03)", "훅 구조를 만든 개발자가 키 여러 개를 받도록 고침, 다른 세 저장소는 그대로"],
        ["sasureaMentee useMentoringQuery.js, useApiClient.js, authGuard.js, src/slices", "도메인 훅 구조, 승인 상태 헤더 저장, 상태별 화면 이동, Redux 에는 app, authentication, mentoring 세 slice"],
        ["sasureaMentee useMentoringsGroupQuery.js, 1557232 (2024-04-08)", "새 개발자가 만든 훅, useApiQuery 와 Mentoring.fromArray"],
      ],
    },
  ],
  omitted: [
    "컨벤션 문서 원본: 저장소에 없음. 저장소의 .md 는 템플릿 문서와 제목 한 줄 README 라 근거로 쓰지 않음",
    "공통 입력 컴포넌트를 네 앱의 폼에 옮긴 작업: 본인 작업이지만 이 편의 주제와 다른 이야기라 뺌",
    "제가 떠난 뒤 첫 커밋을 남긴 개발자: 인수인계 대상이었는지 근거가 없어 뺌",
    "‘새 개발자가 가장 자주 물은 것’, ‘저장소를 합치지 않은 이유’: 경력기술서와 저장소에 근거가 없어 뺌",
  ],
};
