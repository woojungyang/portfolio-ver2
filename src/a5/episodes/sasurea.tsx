// 사수래 (경력기술서 v3.1). Four role repositories (sasureaMentee · Mentor · Enterprise · Super), read-only.
// Sidebar labels are copied from each repo's src/locales/{ko,en}/translation.json (header.sidebar), route
// paths and counts from src/app/routes.js, hooks from src/hooks. The Super repo has no locale files; its
// menu is taken from the career description. Spelling and translation drift are shown exactly as in the repos.
import { useRef, useState } from "react";
import { useAutoplay } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";
import { ChatTimeline, LayerDemo, MatrixDemo } from "./sasureaDemos";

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
          <p>{x.label} 계정으로 로그인한 화면이에요. 역할마다 저장소가 따로 있었고, 공통 기능도 저장소마다 따로 있었어요. 주소창의 경로를 역할끼리 비교해 보세요.</p>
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
    <div className={e.demo} ref={root} data-stage="">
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
    "네 저장소 중 멘토 앱의 주소에만 mentoing 이라는 철자가 있었어요. 나머지 세 저장소는 mentoring 이었어요.",
    "사수래는 멘토와 멘티를 잇는 온라인 멘토링 플랫폼이에요. 멘티, 멘토, 기업, 슈퍼관리자 네 역할마다 화면과 관리 기능이 따로 있었고 저장소도 넷이었어요. 1년 2개월 동안 네 저장소에 제가 남긴 커밋은 1,450건이에요.",
    "철자 하나는 작은 일이었어요. 문제는 그런 차이를 막을 약속이 어디에도 적혀 있지 않았다는 거였어요. 사람이 바뀌자 그게 문제가 됐고, 인수인계를 맡은 제가 약속을 문서로 적었어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "네 저장소에 네 개의 ‘멘토링 관리’가 있었어요", log: "역할을 바꿔 가며 ‘멘토링 관리’ 경로와 영어 메뉴를 비교해 보세요." },
    { t: "demo", wide: true, el: <RoleDemo /> },
    {
      t: "p",
      c: (
        <>
          멘토 저장소에서만 경로가 <code>mentoingmanagement</code> 예요. 영어 메뉴도 같은 키가 저장소마다 다른 문장을 가리켜요. 누가 틀렸다기보다,{" "}
          <b>정한 약속이 어디에도 적혀 있지 않았던</b> 흔적이에요.
        </>
      ),
    },
    { t: "act", n: 2, title: "약속은 말로만 전해졌고, 사람이 바뀌었어요", log: "회의와 코드 리뷰로 지키던 컨벤션이었는데, 새로 온 개발자에게 건넬 문서가 없었어요." },
    { t: "h2", c: "컨벤션은 있었고, 문서가 없었어요" },
    {
      t: "p",
      c: "투입 인원이 많고 담당 파트가 넓은 프로젝트였어요. 클라이언트가 퍼블리싱을 마쳐 넘겨주는 방식이었고, 초반 프론트엔드 회의에서 함수명과 변수명 같은 기본 컨벤션을 정한 뒤 코드 리뷰로 지켰어요.",
    },
    {
      t: "p",
      c: "그런데 수정을 거듭한 컨벤션을 문서로 남기지 않고 말로만 공유했어요. 시간이 지나 사람이 바뀌자, 새로 온 개발자는 기획도 모르는 상태에서 가이드 없이 적응해야 했어요. 인수인계는 제 몫이었어요.",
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
    { t: "p", c: "가장 자주 받은 질문은 API 를 부르는 훅을 어떻게 만드느냐였어요. 공통 훅이 세 겹이라, 어느 층에서 시작해야 할지부터 헷갈렸어요." },
    {
      t: "code",
      title: "멘티 저장소의 훅 폴더",
      src: "sasureaMentee",
      lines: [
        { t: "src/hooks/" },
        { t: "  httpClient/   useApiClient, useRequestInterceptor, useResponseInterceptor" },
        { t: "  query/        useHttpQuery, useApiQuery, 도메인 훅 40개", m: "hit" },
        { t: "  mutation/     useHttpMutation, useApiMutation, 도메인 훅 21개" },
        { t: "src/models/     mentoring.js, mentor.js, mentee.js …" },
      ],
    },
    {
      t: "p",
      c: (
        <>
          멘토링 상세를 조회하는 훅 하나를 새로 만든다면 <code>useQuery</code> 와 axios 를 직접 쓸 수도 있고, <code>useHttpQuery</code> 나{" "}
          <code>useApiQuery</code> 를 부를 수도 있어요. 팀은 <code>useApiQuery</code> 를 부르고 응답을 모델로 바꾸는 방법을 썼는데, 그 사실이 어디에도 적혀 있지
          않았어요.
        </>
      ),
    },
    { t: "act", n: 3, title: "약속이 없으니, 같은 수정을 두 번씩 했어요", log: "2024년 개편 때 멘티 앱과 멘토 앱의 채팅 파일은 여섯 주 동안 커밋이 짝을 지어 나왔어요." },
    { t: "p", c: "공통 코드는 패키지로 나뉘어 있지 않고 저장소마다 복사돼 있었어요. 어떤 값을 어디서 만들지 정한 약속이 없으니, 같은 기능을 앱마다 따로 고쳐야 했어요. 실시간 채팅 파일이 가장 잘 보이는 예예요." },
    { t: "facts", items: [["2023-03 – 06 · 첫 구축", "439"], ["2023-07 – 09 · 기능 확장", "492"], ["2023-10 – 12", "221"], ["2024-01 – 04 · 개편", "298"]] },
    { t: "h3", c: "1. 복사한 순간부터 두 파일이었어요" },
    {
      t: "p",
      c: "채팅은 외부 채팅 서비스(CometChat)를 붙였어요. 멘토링 하나마다 채팅방을 하나 만들고, 방 이름과 사용자 이름은 각 앱이 직접 만들어서 넘겨요. 3월 8일, 멘티 앱에서 먼저 만든 liveChatting.js 를 멘토 앱으로 가져온 커밋이 이렇게 생겼어요.",
    },
    {
      t: "diff",
      title: "멘토 앱 · src/page/main/mentoringApplication/liveChatting.js",
      labels: ["복사해 온 그대로", "같은 날 고친 뒤"],
      before: [
        { t: "const groupName = `${mentoringId}_멘티-${sender?.name}", m: "del" },
        { t: "  /멘토-${receiver?.mentor?.name}_멘토링`", m: "del" },
        { t: "user.setName(sender?.name)", m: "del" },
      ],
      after: [
        { t: "const groupName = `${mentoringId}_멘티-${receiver?.mentee?.name}", m: "add" },
        { t: "  /멘토-${sender?.mentor?.nickname}_멘토링`", m: "add" },
        { t: "user.setName(sender?.mentor?.nickname)", m: "add" },
      ],
      cap: "멘티 앱에서는 내가 sender, 멘토가 receiver 예요. 멘토 앱으로 오면 둘이 뒤집혀서, 같은 문자열을 만들려면 경로를 전부 바꿔 써야 해요.",
    },
    {
      t: "p",
      c: "같은 채팅방을 가리키는 이름인데, 한쪽은 receiver?.mentor?.name, 다른 쪽은 sender?.mentor?.nickname 으로 멘토를 읽어요. 이름(name)과 닉네임(nickname)은 다른 필드예요. 이 시점부터 두 앱은 같은 방에 다른 이름을 붙일 수 있었어요.",
    },
    { t: "h3", c: "2. 그 뒤로 커밋이 짝을 지어 나왔어요" },
    { t: "demo", wide: true, el: <ChatTimeline /> },
    {
      t: "p",
      c: "그룹 방 이름을 만드는 식은 3월 13일부터 4월 16일까지 34일 동안 두 앱에서 달랐어요. 3월 19일에 넣는 값은 title 로 맞췄지만, 값 앞의 구분자는 한쪽이 ‘/ ’, 다른 쪽이 ‘_’ 인 채로 남았어요.",
    },
    {
      t: "diff",
      title: "liveChatting.js 의 방 이름 (2024-04-18 기준)",
      labels: ["멘토 앱", "멘티 앱"],
      before: [
        { t: "isGroupMentoring", m: "hit" },
        { t: "  ? `${isEnterpriseTarget" },
        { t: "      ? receiver?.mentee?.enterprise?.name", m: "hit" },
        { t: "      : '사수래'} 그룹 Contents`" },
        { t: "  : '1:1 멘토링'" },
        { t: "} (${… ? '오프라인' : '온라인'})" },
      ],
      after: [
        { t: "receiver?.type == MentoringType.Group", m: "hit" },
        { t: "  ? `${receiver?.target == UserRole.Enterprise" },
        { t: "      ? sender?.mentee?.enterprise?.name", m: "hit" },
        { t: "      : '사수래'} 그룹 Contents`" },
        { t: "  : '1:1 멘토링'" },
        { t: "} (${… ? '오프라인' : '온라인'})" },
      ],
      cap: "결과 문자열은 같아졌지만, 조건과 경로는 여전히 따로 쓰여 있어요.",
    },
    {
      t: "p",
      c: "여섯 주 끝에 두 앱이 같은 문자열을 만들게 됐어요. 하지만 같은 값을 다른 식으로 계산하고 있어서, 한쪽만 고치면 다시 어긋나요. 방 이름이 달랐던 동안 화면에 어떤 이름이 보였는지는 커밋에 남아 있지 않아요.",
    },
    { t: "h3", c: "3. 한 저장소 안에서도 숫자가 두 곳에 있었어요" },
    {
      t: "p",
      c: "4월 3일 멘토 앱 커밋의 메시지는 ‘예약내역 모달, 입장 토스트 동시 출력 이슈 수정’이에요. 대시보드의 확정 예약 표는 행을 누르면 예약 상세 모달이 열리고, 행 끝의 ‘입장’ 버튼을 누르면 화상 멘토링에 들어가요. 시작 10분 전이 아니면 입장 대신 안내 토스트가 떠요. 그런데 버튼은 행 안에 있으니, 버튼 클릭이 행까지 올라가서 토스트와 상세 모달이 한꺼번에 떴어요.",
    },
    {
      t: "diff",
      title: "src/page/main/dashboard/list/table/confirmTable.js",
      labels: ["수정 전", "수정 뒤 (2024-04-03)"],
      before: [
        { t: "<CTableRow onClick={() => onClickMentoring?.(mentoring)}>", m: "del" },
        { t: "  <CTableDataCell>{순번}</CTableDataCell>" },
        { t: "  <CTableDataCell>{멘티 이름}</CTableDataCell>" },
        { t: "  …" },
        { t: "  <CTableDataCell>" },
        { t: "    <button onClick={() => onClickEnterMentoring(mentoring)}>입장</button>" },
        { t: "  </CTableDataCell>" },
        { t: "</CTableRow>" },
      ],
      after: [
        { t: "<CTableRow>", m: "add" },
        { t: "  <CTableDataCell onClick={() => onClickMentoring?.(mentoring)}>{순번}</CTableDataCell>", m: "add" },
        { t: "  <CTableDataCell onClick={() => onClickMentoring?.(mentoring)}>{멘티 이름}</CTableDataCell>", m: "add" },
        { t: "  …셀마다 같은 onClick…", m: "hit" },
        { t: "  <CTableDataCell>" },
        { t: "    <button onClick={() => onClickEnterMentoring(mentoring)}>입장</button>" },
        { t: "  </CTableDataCell>" },
        { t: "</CTableRow>" },
      ],
      cap: "행의 onClick 을 지우고, 버튼이 있는 마지막 칸을 뺀 모든 칸에 같은 onClick 을 붙였어요. 그룹 표에도 같은 수정을 했어요.",
    },
    {
      t: "code",
      title: "같은 커밋의 다른 줄",
      src: "confirmation/list.js",
      lines: [
        { t: "'입장 가능한 시간이 아닙니다! 멘토링 시작 5분 전부터 입장 가능합니다!',", m: "del" },
        { t: "'입장 가능한 시간이 아닙니다! 멘토링 시작 10분 전부터 입장 가능합니다!',", m: "add" },
        { t: "" },
        { t: "// 실제 판정은 다른 곳에서" },
        { t: "if (Mentoring.canEnter(mentoring.startedAt, 10)) {", m: "hit" },
      ],
      cap: "안내 문구의 숫자와 판단 함수의 숫자가 따로 있어요.",
    },
    { t: "p", c: "이 커밋에서 예약 모달의 문구가 ‘5분 전’에서 ‘10분 전’으로 바뀌었어요. 입장 가능 여부는 canEnter(startedAt, 10) 이 판단하고, 안내 문구의 10 은 문자열 안에 따로 적혀 있어요. 멘토와 멘티 저장소에서 ‘분 전부터 입장’이라는 문장을 찾으면 파일 여덟 개가 나와요. 입장 시간이 다시 바뀌면 판단의 숫자와 여덟 개 파일의 문장을 모두 찾아 고쳐야 했어요." },
    { t: "act", n: 4, title: "말로 지키던 약속을 문서로 옮겼어요", log: "있던 컨벤션을 모으고, 훅과 상태와 컴포넌트 규칙을 쓰고, 검토를 받아 온보딩 자료로 썼어요." },
    { t: "h2", c: "저장소를 합치는 대신 문서부터" },
    { t: "p", c: "저장소를 하나로 합치거나 공통 코드를 패키지로 빼는 방법도 있었어요. 하지만 네 저장소는 이미 배포해 운영 중이었고 저장소마다 담당자가 달랐어요. 새 개발자는 이미 와 있었어요. 그래서 바로 할 수 있는 문서부터 썼어요." },
    { t: "p", c: "회의와 코드 리뷰로만 전해지던 컨벤션을 모아 공통 훅, 상태 관리, 컴포넌트 구조 세 주제로 적었어요. 팀장님 검토를 거친 뒤 온보딩 자료로 썼고, 새로 온 개발자에게는 이 문서를 기준으로 구조와 규칙을 설명했어요." },
    { t: "p", c: "문서 원본은 지금 제게 없어요. 문서가 설명하던 코드는 저장소에 남아 있어서, 아래의 훅 규칙과 상태 규칙은 그 코드를 다시 읽고 적었어요. 컴포넌트 구조는 코드만으로 규칙을 되짚기 어려워서 적지 않았어요." },
    { t: "h2", c: "도메인 훅은 useApiQuery 위에 만들어요" },
    { t: "p", c: "화면은 도메인 훅만 부르고, 도메인 훅은 useApiQuery 로 요청한 뒤 응답을 모델의 from() 으로 바꿔 돌려줘요. 화면에서 useHttpQuery 나 axios 를 직접 부르지 않아요. 세 방식이 얻는 것을 나란히 놓으면 이유가 보여요." },
    { t: "demo", wide: true, el: <LayerDemo /> },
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
      cap: "모든 API 요청에 현재 언어가 붙어요. 화면 문구는 i18n, 서버 데이터는 이 파라미터로 한국어와 영어를 맞췄어요.",
    },
    { t: "h2", c: "승인 상태는 한 곳에서 받고 한 곳에서 읽어요" },
    {
      t: "p",
      c: (
        <>
          멘티 앱은 계정의 승인 상태에 따라 열 수 있는 화면이 달라요. 이 상태를 화면마다 따로 조회하지 않아요. 서버가 응답 헤더 <code>approval-status</code> 에 실어 보내면,
          모든 API 요청이 지나가는 공통 클라이언트가 그 값을 Redux 와 브라우저 저장소에 넣어요.
        </>
      ),
    },
    {
      t: "code",
      title: "src/hooks/httpClient/useApiClient.js (응답 처리 부분)",
      src: "sasureaMentee",
      lines: [
        { t: "client.interceptors.response.use(" },
        { t: "  (response) => {" },
        { t: "    if (response.headers['approval-status'] != null) {", m: "hit" },
        { t: "      const approvalStatus = response.headers['approval-status']" },
        { t: "      dispatch(setApprovalStatus(approvalStatus))", m: "hit" },
        { t: "      saveApprovalStatus(approvalStatus)", m: "hit" },
        { t: "    }" },
        { t: "    return response" },
        { t: "  }," },
        { t: "  (error) => {" },
        { t: "    const { response } = error" },
        { t: "    switch (response?.status) {" },
        { t: "      case 401:" },
        { t: "        dispatch(setSession(null))" },
        { t: "        dispatch(setApprovalStatus(null))" },
        { t: "        …" },
      ],
      cap: "401 이 오면 세션과 승인 상태를 같이 지워요.",
    },
    {
      t: "p",
      c: "라우트 가드는 세션과 이 값만 읽어요. 대기, 거절, 차단 상태면 로그인 화면으로 돌려보내요. Provisional 상태면 /free 로 시작하는 화면만 열고, 그 밖의 상태면 /free 화면을 막아요.",
    },
    {
      t: "code",
      title: "src/components/layout/authGuard.js (줄임)",
      src: "sasureaMentee",
      lines: [
        { t: "switch (parseInt(approvalStatus)) {" },
        { t: "  case ApprovalStatus.ProvisionalPending:" },
        { t: "  case ApprovalStatus.ProvisionalRefused:" },
        { t: "  case ApprovalStatus.FormalPending:" },
        { t: "  case ApprovalStatus.FormalRefused:" },
        { t: "  case ApprovalStatus.Blocked:" },
        { t: "    … redirect('/login')", m: "hit" },
        { t: "  default:" },
        { t: "    const isProvisionalUrl = pathname.match(/^\\/free/) !== null" },
        { t: "    if (isProvisional && !isProvisionalUrl) redirect('/freedashboard')", m: "hit" },
        { t: "    else if (!isProvisional && isProvisionalUrl) redirect('/dashboard')", m: "hit" },
        { t: "    else setShowPage(true)" },
        { t: "}" },
      ],
      cap: "화면 컴포넌트는 승인 상태를 묻지 않아요. 상태가 바뀌면 다음 API 응답에서 값이 바뀌고, 가드가 화면을 옮겨요.",
    },
    {
      t: "p",
      c: "그 밖에 역할별 라우팅과 페이지 구조를 나누고, 반복되는 입력 폼을 공통 컴포넌트로 추상화했어요. 한국어와 영어 i18n, CometChat 실시간 채팅, ApexCharts 대시보드도 만들었어요.",
    },
    { t: "h2", c: "문서로 막지 못한 것" },
    { t: "p", c: "복사된 파일이 저장소마다 달라지는 건 문서로 막지 못했어요. 이 글을 쓰며 네 저장소에 모두 있는 파일을 내용 해시로 비교했어요. 훅은 41개 가운데 17개만 바이트까지 같았고, 화면마다 고치는 컴포넌트는 40개 가운데 3개만 같았어요." },
    { t: "demo", wide: true, el: <MatrixDemo /> },
    { t: "p", c: "같지 않은 훅 24개가 모두 실수는 아니에요. 9개는 API 주소에 든 역할 이름만 달라서, 역할마다 달라야 하는 차이예요. 나머지 15개는 코드가 달라요. 그중 useApiQuery 는 슈퍼관리자 저장소에만 언어를 붙이는 줄이 없어요." },
    {
      t: "diff",
      title: "src/hooks/query/useApiQuery.js",
      labels: ["멘티, 멘토, 기업 저장소 (75줄)", "슈퍼관리자 저장소 (73줄)"],
      before: [
        { t: "import { loadData } from 'src/utilities/storage'", m: "del" },
        { t: "…" },
        { t: "config.params = { ...config.params,", m: "del" },
        { t: "  language: loadData('language') || 'ko' }", m: "del" },
      ],
      after: [
        { t: "// 두 줄이 없어요" },
        { t: "…" },
        { t: "// 슈퍼관리자는 다국어가 없어서" },
        { t: "// 언어 파라미터도 붙이지 않아요" },
      ],
      cap: "세 저장소의 useApiQuery 는 바이트까지 같고, 슈퍼관리자 저장소만 두 줄이 빠졌어요.",
    },
    { t: "p", c: "슈퍼관리자 저장소에는 번역 파일이 없으니 이 차이는 설명이 돼요. 하지만 useQueryString 은 기업 저장소에서만 52줄이고 나머지 세 저장소는 39줄이에요. 39줄과 52줄 가운데 어느 쪽이 기준인지 적어 둔 곳은 어디에도 없었어요. 이런 차이를 잡아내는 건 문서가 아니라 공통 패키지나 비교 스크립트가 할 일이에요." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 저장소 네 곳", "본인 커밋 1,450 (mentee 316 · mentor 399 · enterprise 394 · super 341)"],
        ["liveChatting.js 이력 · 멘티 앱과 멘토 앱 (2024-03-07 – 04-18)", "제 커밋 25개와 13개 · b47f4b7 · d187b87 · 311f9ba · f8a822f · 9356e35 · 099f86d · ace4a67 · 9dd659f · a2ca0a5 · 4492aac · 7492dac · 0639009 · f9f9b3e"],
        ["경력기술서 v3.1 · 사수래", "개요 · 주요업무 · 기술적 난관 (컨벤션 문서화 · 온보딩)"],
        ["4개 저장소 · src/locales/*/translation.json", "사이드바 문구 · mentoring_manage 번역 차이"],
        ["4개 저장소 · src/app/routes.js", "라우트 60 · 31 · 83 · 55개, mentoingmanagement 경로"],
        ["sasureaMentee · src/hooks", "useHttpQuery → useApiQuery → 도메인 훅 구조"],
        ["sasureaMentee · useApiClient.js · authGuard.js", "approval-status 헤더 저장 · 승인 상태별 화면 이동"],
        ["4개 저장소 · src/hooks · utilities · components 해시 비교", "네 곳에 모두 있는 파일 41 · 14 · 40개 중 동일 17 · 9 · 3개 · 다른 훅 24개 중 API 주소만 다른 것 9개 · useApiQuery diff"],
        ["4개 저장소 · git shortlog", "제 커밋 316 · 399 · 394 · 341 (전체 992 · 935 · 781 · 870)"],
        ["멘토 앱 커밋 2fe9cca · 멘토, 멘티 저장소 grep", "확정 예약 표 클릭 이벤트 · 입장 안내 문구 8개 파일 · canEnter(startedAt, 10)"],
      ],
    },
  ],
  omitted: ["컨벤션 문서 원본은 로컬에 없음 (.github/COMMIT_CONVENTION.md 는 다른 사람이 쓴 템플릿이라 근거로 쓰지 않음)"],
};
