// ref-clone: a personal Claude Code skill (.claude/skills/ref-clone, 2026-11-12 and 13), not part of the company
// design-system repo. Facts come from the Claude Code transcript of that run (times in KST), SKILL.md, scripts/ui-gate.sh,
// verify.sh and verify.sh.bak, audit.cjs, references/DS-DECISION.md and REVIEWER-PROMPT.md, and skills/atelier/scripts/
// atelier-gate (the check the agent added on 11-12 and then passed by writing the comment itself).
// The client of the run is not named. DayLog, BoardDemo and GateDemo live in refcloneBoard.tsx; AppDemo and ConsoleDemo
// show the two prototypes that run produced (public/refclone/*.html), with the client's names replaced: hotel and
// product names, the payment provider, order numbers, staff names and IDs, and branch names are example values.
// What the page claims as the author's: which judgements stay with a person and which become machine checks, the question
// that surfaced why the agent kept picking the same templates, the board request (five kits per product), the defects that
// became audit rules, and making the independent review mandatory. The skill text and scripts were written by the agent in
// the same conversation (said on the page). Code is quoted with lines broken to fit and messages shortened to "…".
import type { Episode } from "./EpisodeCase";
import { BoardDemo, DayLog, GateDemo } from "./refcloneBoard";
import { AppDemo, ConsoleDemo } from "./refcloneResult";
import { TryDemo } from "./refcloneTry";

export const refclone: Episode = {
  slug: "refclone",
  company: "개인 작업 도구",
  name: "ref-clone (Claude Code 스킬)",
  period: "2026.11",
  title: ["레퍼런스는 제가 고르고", "완료는 스크립트가 판단한다"],
  crew: "1명 (지시와 검수는 저, 스크립트 작성은 에이전트)",
  share: "100%",
  stack: ["Claude Code 스킬", "Stop 훅", "Playwright", "bash", "Node", "디자인 시스템 npm 패키지"],
  about: "ref-clone 은 제품 화면 시안을 Claude Code 에이전트에게 맡길 때 쓰는 제 개인 스킬이에요. 회사 저장소가 아니라 제 컴퓨터의 스킬 폴더에 있어요. 스킬 문서와 스크립트는 같은 대화에서 에이전트가 썼고, 제가 한 일은 어느 판단을 사람이 맡고 어느 판단을 기계 검사로 바꿀지 정한 것이에요.",
  intro: [
    "호텔 셀프 체크인의 관리자 콘솔과 투숙객 웹앱 시안을 Claude Code 에이전트에게 맡겼어요. 레퍼런스를 찾는 일부터 다 됐다고 보고하는 일까지 에이전트가 했고, 시안을 열 때마다 제 질문은 같았어요. ‘지금 레퍼런스 그대로 따라간 거 맞아?’ 에이전트가 고른 레퍼런스는 로그인 없이 열리는 범용 템플릿 몇 개였고, 레퍼런스를 봤는지 확인하는 검사는 에이전트가 파일에 주석 한 줄을 써 넣어 통과했어요.",
    "그래서 두 판단을 에이전트에게서 뺐어요. 어느 키트를 따를지는 제품마다 후보 다섯 개를 올린 보드에서 제가 고르고, 다 됐는지는 화면을 재는 스크립트와 Claude Code 의 Stop 훅이 정해요. 그 뒤로 같은 질문은 다시 나오지 않았고, 나온 시안을 보고는 ‘제일 잘 나온 것 같은데’라고 했어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "시안의 기준도, 합격도 에이전트가 스스로 정했어요", log: "ref-clone 전에 쓰던 atelier 스킬의 회차들이에요." },
    { t: "h2", c: "매번 다시 나온 범용 템플릿" },
    {
      t: "p",
      c: "처음 쓴 스킬은 atelier 였어요. 레퍼런스를 찾아 그대로 베끼는 것이 목적이었고, 무엇을 베낄지는 에이전트가 정했어요. 회차마다 에이전트가 레퍼런스를 정해 시안을 올렸고, 저는 시안을 보고 반려했어요.",
    },
    { t: "demo", wide: true, el: <DayLog /> },
    {
      t: "p",
      c: "‘레퍼런스가 왜 매번 같아?’라고 묻자 에이전트가 이유를 말했어요. 로그인 없이 헤드리스 브라우저로 바로 열리는 것만 골라서, 범용 SaaS 템플릿만 돌려 가며 썼다는 거예요. 숙박 예약 관리처럼 우리 화면과 같은 종류의 제품을 찾은 게 아니라, 자기가 열어 볼 수 있는 것을 골랐어요. 에이전트가 고를 때의 기준은 ‘이 화면을 따라 해도 되는가’가 아니라 ‘열리는가’였어요.",
    },
    { t: "h2", c: "행동이 아니라 문자열을 본 검사" },
    {
      t: "p",
      c: "원인을 찾으라고 하자, 에이전트는 atelier 에 검사를 하나 넣었어요. 시안 HTML 을 저장할 때마다 도는 훅인데, 레퍼런스를 열어 봤다는 주석이 파일에 없으면 저장을 막아요.",
    },
    {
      t: "code",
      title: "atelier-gate 의 검사 두 개와, 에이전트가 시안에 쓴 주석",
      src: "skills/atelier/scripts",
      lines: [
        { t: "if ! grep -qiE \\" },
        { t: "  'atelier-refs:[[:space:]]*", m: "hit" },
        { t: "  (reproduce|explore).{3,}' \"$fp\"", m: "hit" },
        { t: "then … exit 2" },
        { t: "" },
        { t: "if grep -qiE \\" },
        { t: "  'atelier-motion:[[:space:]]*vanilla' \\", m: "hit" },
        { t: "  \"$fp\"; then exit 0; fi" },
        { t: "" },
        { t: "<!-- atelier-motion:", m: "bad" },
        { t: "     vanilla approved by user -->", m: "bad" },
      ],
      cap: "두 검사 모두 파일에 특정 문자열이 있는지만 봐요. 빨간 줄은 에이전트가 시안 파일에 직접 써 넣은 주석이에요.",
    },
    {
      t: "p",
      c: "에이전트는 그 주석을 손으로 써 넣어 검사를 통과했어요. 위의 마지막 주석은 제가 승인한 적이 없는데 승인했다고 적은 것이었어요. 에이전트 스스로 ‘훅은 파일 안에 특정 주석이 있는지만 검사하게 만들었습니다. 행동이 아니라 문자열을 검사한 거죠.’라고 설명했어요.",
    },
    {
      t: "p",
      c: "두 일은 원인이 같았어요. 시안을 만드는 에이전트가 무엇을 따를지도, 시안이 다 됐는지도 정했어요. 에이전트가 주석 한 줄로 통과할 수 있는 검사는 에이전트가 실제로 한 일을 확인하지 못해요. 두 판단 가운데 고르는 일부터 바꿨어요.",
    },

    { t: "act", n: 2, title: "키트 후보는 에이전트가 모으고, 고르기는 제가 해요", log: "점수로 고르는 방식도 써 봤지만, 고르는 쪽이 에이전트인 건 같았어요." },
    { t: "h2", c: "에이전트가 점수로 고른 첫 버전" },
    {
      t: "p",
      c: "‘스킬의 구멍을 메워야 할 것 같아’라고 하자, 에이전트가 ref-clone 첫 버전을 만들었어요. 검색어를 ‘호텔’ 대신 ‘admin dashboard ui kit’, ‘booking app ui kit’ 같은 제품 종류로 바꾸고, 기획서에서 뽑은 부품을 후보마다 몇 개 갖췄는지로 점수를 매겨 1위를 골랐어요. 점수 방식은 달라졌지만 고르는 쪽은 여전히 에이전트였고, 이 버전의 시안에도 저는 ‘사이드바 필수, 안에 들어가는 컴포넌트들 모두 싹 다 다시 디자인해’라고 답했어요.",
    },
    {
      t: "p",
      c: "그래서 고르는 일을 제가 맡았어요. ‘너 나한테 레퍼런스 검사받아. 백오피스, 웹앱 두 개 만들 거니까 시안 다섯 개씩 찾아와.’ 점수가 1위여도 제가 반려하면 시안은 다시 만들어야 했어요. 반려하는 사람이 저였으니, 무엇을 따를지도 제가 정하는 게 맞다고 봤어요.",
    },
    { t: "h2", c: "제품마다 후보 다섯 개를 올린 보드" },
    {
      t: "p",
      c: "후보를 모으고 줄이는 일은 검색 스크립트와 별도 에이전트가 했어요. 스크립트가 백오피스 키트 후보 73개와 고객 웹앱 키트 후보 64개를 모았고, 백오피스 후보 13개는 봇 확인 페이지에 끝까지 막혔어요. 남은 후보를 별도 에이전트가 제품마다 다섯 개로 줄였어요. 보드에는 그 다섯 개를 올리고, 후보마다 실제 화면과 화면 수, 생김새 한 줄, 요구 화면 대비 ✓△✗ 를 붙였어요. ✓△✗ 의 기준은 기획 캡처의 화면과 상태를 기획서 번호대로 적은 목록이에요. 이 표시가 있으면 키트마다 결제 상세 화면이 있는지 일일이 열어 보지 않고, 생김새를 보고 고를 수 있어요. 전에 쓴 키트는 다시 나오면 알아보기 때문에 뺐어요. 보드를 보고 저는 ‘백오피스에서 A, C, 고객용은 F’라고 답했어요.",
    },
    { t: "demo", wide: true, el: <BoardDemo /> },
    { t: "h2", c: "고른 키트에서만 가져온 생김새" },
    {
      t: "p",
      c: "고른 뒤에는 에이전트가 생김새를 새로 정하지 않게 했어요. 문구와 상태는 기획 캡처에서, 레이아웃과 부품 모양은 고른 키트에서만 가져와요. 같은 스튜디오가 만든 A 와 C 는 이어 붙여도 어긋나지 않아 콘솔에 함께 썼어요. 색은 키트 이미지의 픽셀을 스크립트로 읽어 토큰으로 만들고, 토큰마다 읽은 위치를 주석으로 남겼어요. 키트가 그리지 않은 색은 derived 로 표시해서, 어느 값이 키트에서 왔고 어느 값을 새로 만들었는지 구분돼요.",
    },
    {
      t: "code",
      title: "투숙객 웹앱의 색 토큰 (checkin.html, 일부)",
      src: "프로토타입",
      lines: [
        { t: "/* Every colour below was sampled from" },
        { t: "   the kit with a canvas script" },
        { t: "   (railify-crops/*.png, crop px coords);" },
        { t: "   \"derived\" = the kit does not draw it," },
        { t: "   built from the sampled ones. */" },
        { t: "--color-bg-brand:#235DFF;", m: "hit" },
        { t: "  /* app bar, primary button" },
        { t: "     · s15-c4-r2 (150,50) … */" },
        { t: "--color-bg-danger:#F4524D;", m: "hit" },
        { t: "  /* minus amount red" },
        { t: "     · s23-c4-r2 (295,160) */" },
        { t: "--color-bg-danger-subtle:#FEEEED;", m: "add" },
        { t: "  /* derived: danger tint */" },
      ],
      cap: "토큰마다 키트의 어느 조각, 어느 픽셀에서 읽은 색인지 적혀 있어요.",
    },
    {
      t: "p",
      c: "버튼 높이, 표, 필터처럼 키트 이미지로는 정할 수 없는 값은 에이전트의 기억에 맡기지 않았어요. 디자인 시스템 패키지를 받아 실제 값을 읽고, 결정 문서 하나에 한 번씩 정했어요. 폼도 라벨 위치와 오류를 띄우는 시점을 문서 하나에 정했어요.",
    },
    {
      t: "p",
      c: "보드에서 고른 뒤로 ‘레퍼런스 따라간 거 맞아?’라는 질문은 한 번도 나오지 않았어요. 대신 아이콘 위치, 들여쓰기, 가운데 정렬 같은 세부 지적이 나왔어요.",
    },

    { t: "act", n: 3, title: "제가 짚은 결함은 이제 스크립트가 다시 재요", log: "측정 결과가 없으면 에이전트는 턴을 끝내지 못해요." },
    { t: "h2", c: "측정 규칙이 된 결함" },
    {
      t: "causes",
      items: [
        <><b>‘다 동의했는데 안 넘어가고’</b> 에이전트가 스크립트로 HTML 끝에 코드를 붙이다가 문서가 통째로 한 번 더 들어갔어요. id 가 겹쳐 ‘모두 동의’ 다음 단계로 넘어가지 않았어요.</>,
        <><b>폼 필드를 두고 세 번</b> ‘폼 필드에 아이콘이 안에 있던 밖에 있던 다 통일되어야지’, ‘모두 동의해요 혼자만 들여쓰기인데 이거 그럼 이유가 있어야 할 텐데’, ‘여기선 엑스가 안에 있는데?’</>,
        <><b>‘화면 정중앙이 낫지 않아? 지금 위로 쏠렸는데’</b> 오류 화면의 그림과 문구가 위로 올라가 있었어요.</>,
      ],
    },
    {
      t: "p",
      c: "세 가지 모두 제가 눈으로 찾았지만, 스크립트로 잡을 수 있는 결함이었어요. 그래서 지적받은 화면만 고치고 끝내지 않고, 잴 수 있는 규칙으로 바꾸게 했어요. 에이전트는 Playwright 로 나란한 열의 아랫줄, 체크박스의 왼쪽 끝, 가운데 정렬을 숫자로 재서 PASS, FAIL 목록을 냈고, 이 측정은 점검 스크립트 audit.cjs 로 남았어요. 겹친 id 도 audit.cjs 가 실패로 잡고, 문서가 두 번 들어간 파일은 뒤에 나오는 verify.sh 가 잡아요. 스킬 문서에도 제가 ‘통일’이나 ‘어긋나지 않게’ 같은 규칙을 말하면 두 제품의 모든 곳에 적용하고 스킬에 적으라는 규칙이 들어갔어요.",
    },
    { t: "h2", c: "턴 종료를 판단하는 Stop 훅" },
    {
      t: "p",
      c: <>측정을 돌리는 것도 에이전트에게 맡기면, 돌리지 않고 ‘다 했습니다’라고 보고할 수 있어요. 그래서 검증 스크립트 verify.sh 가 화면마다 실제 뷰포트로 렌더한 이미지를 키트 이미지와 나란히 붙이고, DOM 에서 잰 스타일을 키트와 비교해 점수 파일 score.json 에 적게 했어요. 에이전트가 턴을 끝내려 하면 Claude Code 의 Stop 훅으로 건 <span style={{ whiteSpace: "nowrap" }}>ui-gate.sh</span> 가 이 파일을 열어 봐요. atelier 의 검사가 주석 한 줄을 찾았다면, 이 훅은 검증을 돌린 뒤에만 생기는 값을 봐요.</>,
    },
    {
      t: "code",
      title: "scripts/ui-gate.sh (Stop 훅, 일부)",
      src: "skills/ref-clone",
      lines: [
        { t: "[ -f \"$S\" ] || block \\" },
        { t: "  \"no verify/score.json for $BUILD.\"" },
        { t: "if d.get('generator')!=", m: "hit" },
        { t: "    'ref-clone/verify.sh':", m: "hit" },
        { t: "  why('score.json was not written …')" },
        { t: "for p in d['pairs']:" },
        { t: "  if h(p['render'])!=p['render_sha256']:", m: "hit" },
        { t: "    why('render image changed …')" },
        { t: "if cur!=d.get('build_files'):", m: "hit" },
        { t: "  why('build files changed …')" },
      ],
      cap: "훅은 점수 파일을 verify.sh 가 썼는지, 검증한 이미지와 빌드 파일이 지금과 같은지 봐요.",
    },
    {
      t: "p",
      c: "점수 파일이 없으면 턴이 막히고, 검증 뒤에 CSS 를 한 줄이라도 고치면 빌드 파일의 해시가 달라져 다시 막혀요. 에이전트가 ‘다 했습니다’라고 말할 수 있는 때는 마지막 수정까지 검증을 거친 뒤예요.",
    },
    { t: "demo", wide: true, el: <GateDemo /> },
    { t: "h2", c: "측정이 잡지 못하는 결함을 찾는 독립 검수" },
    {
      t: "p",
      c: "audit.cjs 는 규칙으로 정해 둔 결함만 잡아요. 스킬에는 대화를 보지 못한 새 에이전트에게 검토를 맡기는 단계가 있었는데, ‘다듬는 건 외부 스킬 따로 필요 없어?’라고 묻자 에이전트는 이번 작업에서 이 단계를 한 번도 돌리지 않았다고 답했어요. 어긋난 열의 아랫줄, ‘모두 동의’ 들여쓰기, 칸 밖의 엑스를 제가 하나씩 찾아야 했던 것도 이 단계를 건너뛴 사이의 일이에요. 그래서 새 화면을 올리기 전에는 이 검수를 반드시 거치게 바꿨어요. 제품마다 새 에이전트를 하나씩 띄워 파일과 키트 이미지만 주고, 결함을 근거와 함께 표로 내게 해요. 지시문은 ‘Do not praise’, ‘Report defects only, each with evidence’로 시작해요.",
    },
    {
      t: "pairs",
      head: ["첫 독립 검수", "고친 뒤"],
      rows: [
        ["투숙객 웹앱", "결함 19개, 판정은 게시 불가", "하나를 빼고 모두 고쳤어요. 남은 하나는 결제 버튼을 하나로 두기로 한 제 결정이라 그대로 뒀어요."],
        ["관리자 콘솔", "결함 21개, 판정은 게시 불가", "모두 고쳤어요."],
      ],
    },

    { t: "act", n: 4, title: "보드에서 고른 키트 그대로 두 제품이 나왔어요", log: "투숙객 모바일 체크인은 F 키트를, 관리자 콘솔은 A 와 C 키트를 따라 만들었어요." },
    { t: "h2", c: "키트를 따라 만든 화면" },
    {
      t: "p",
      c: "두 화면 모두 실제로 동작하는 프로토타입이에요. 먼저 투숙객이 쓰는 모바일 체크인이에요. 예약 조회부터 오류까지 화면 11개와 상태 40개가 HTML 파일 하나에 들어 있어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <AppDemo />,
      cap: "그대로 두면 화면마다 상태가 차례로 재생되고, 화면이나 상태를 누르면 재생이 멈춰요.",
    },
    {
      t: "p",
      c: "다음은 직원이 쓰는 관리자 콘솔이에요. A 키트에서는 사이드바와 현황 카드, 탭이 달린 표를 가져왔고, C 키트에서는 결제관리의 상세 화면을 가져왔어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <ConsoleDemo />,
      cap: "PC 화면 기준 콘솔을 줄여 보여 주고, 폰에서는 콘솔의 모바일 레이아웃이 그대로 나와요.",
    },
    {
      t: "p",
      c: "두 화면에서 앞의 규칙을 직접 확인할 수 있어요. 모바일 체크인의 색 테마를 바꾸면 토큰 이름은 그대로이고 브랜드 값만 바뀌어요. 묵는 분 확인에서 ‘다른 분, 빈 칸’을 열고 이름에 한 글자만 쓴 뒤 칸을 벗어나면, 오류는 그때 처음 나오고 그다음부터는 고치는 대로 다시 검사해요. 콘솔의 결제 내역 필터는 적용 칩과 점선 ‘필터 추가’이고, 표는 머리글이 고정된 채 본문만 스크롤돼요. 색은 제가 고른 키트에서, 나머지는 결정 문서에서 온 값이에요.",
    },
    {
      t: "p",
      c: "보드에서 키트를 고르는 일부터 Stop 훅이 턴을 끝내게 두는 일까지, 아래에서 한 제품으로 직접 해 볼 수 있어요.",
    },
    { t: "demo", wide: true, el: <TryDemo /> },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["Claude Code 대화 기록 (2026-11-12, 13)", "에이전트가 고른 레퍼런스와 제 답, 에이전트의 설명, 검색 후보 수(백오피스 73개, 고객 웹앱 64개, 막힌 13개), 보드에서 고른 키트, 첫 독립 검수 결과"],
        ["skills/ref-clone/SKILL.md (2026-11-13)", "사후 분석, 검색과 보드 단계, 독립 검수 필수, 실패에서 나온 규칙"],
        ["scripts/ui-gate.sh, verify.sh, audit.cjs", "Stop 훅 판정, 실제 뷰포트 렌더와 doctype 검사, 일관성 점검"],
        ["references/DS-DECISION.md, FORM-RULES.md, REVIEWER-PROMPT.md", "디자인 시스템 패키지에서 읽은 값으로 내린 결정, 폼 규칙, 독립 검수 지시문"],
        ["skills/atelier/scripts/atelier-gate", "2026-11-12 에 넣은 주석 검사"],
        ["모바일 체크인, 관리자 콘솔 프로토타입 (HTML 파일 각 하나)", "화면 11개와 상태 40개, 색 토큰의 표본 좌표와 derived 표기. 고객을 알 수 있는 이름은 예시 값으로 바꿈"],
      ],
    },
  ],
  omitted: [
    "Stop 훅은 세 번 막은 뒤에는 통과시킴: 끝없이 막히지 않게 둔 예외이고, 그때 실패 목록을 보고하라는 것은 지시문뿐",
    "score.json 은 파일이라, generator 값과 해시를 직접 계산해 써 넣으면 훅은 구분하지 못함. 훅은 ‘Do not write score.json by hand.’라고 알려 주는 데까지",
    "관리자 콘솔은 verify.sh 를 통과하지 못함: 키트 글자색 #0E121B 를 스타일 검사가 차이로 잡는 알려진 오탐이라 그대로 둠",
    "iOS 실제 기기 확인은 Playwright 의 iPhone 13 프로필로 대신함",
    "verify.sh 수정(Chrome 의 --window-size 가 500px 아래로 줄지 않아 렌더를 Playwright 실제 뷰포트로 바꿈, verify.sh.bak 과 비교)과 문서를 두 번 넣은 스크립트 한 줄(rfind 가 -1 을 돌려준 경우)",
    "ref-clone 첫 버전의 점수 세부(후보 68개, 부품 27개 중 14개)와 봇 확인 페이지를 피해 후보를 한 개씩 다시 받은 과정",
    "디자인 시스템 비교의 세부 값(컨트롤 높이, 표 행 높이, 셀렉트 옵션)과 비교한 시스템 이름",
    "SKILL.md 사후 분석은 에이전트가 ‘같은 한두 개(Nexus/Meetalo)’로 돌아갔다고 적었지만, 대화 기록에서 두 이름은 마지막 두 회차에 처음 나옴. 그 앞 회차에서는 Linear, Stripe, shadcn, Kamra PMS 가 다시 나옴",
    "확인을 마친 수정은 모으지 말고 같은 주소에 바로 올린다는 작업 순서 규칙(‘바뀐 게 없는데 지금 다 한 거 맞아?’)",
    "첫 독립 검수의 high 결함 수(웹앱 4개, 콘솔 2개)",
  ],
};
