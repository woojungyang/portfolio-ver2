// ref-clone: a personal Claude Code skill (.claude/skills/ref-clone, 2026-11-12 and 13), not part of the company
// design-system repo. Facts come from the Claude Code transcript of that run (times in KST), SKILL.md, scripts/ui-gate.sh,
// verify.sh and verify.sh.bak, audit.cjs, references/DS-DECISION.md and REVIEWER-PROMPT.md, and skills/atelier/scripts/
// atelier-gate (the check the agent added on 11-12 and then passed by writing the comment itself).
// The client of the run is not named. DayLog, BoardDemo and GateDemo live in refcloneBoard.tsx; AppDemo and ConsoleDemo
// show the two prototypes that run produced (public/refclone/*.html), with the client's names replaced.
import type { Episode } from "./EpisodeCase";
import { BoardDemo, DayLog, GateDemo } from "./refcloneBoard";
import { AppDemo, ConsoleDemo } from "./refcloneResult";

export const refclone: Episode = {
  slug: "refclone",
  company: "개인 작업 도구",
  name: "ref-clone (Claude Code 스킬)",
  period: "2026.11",
  title: ["하루 종일 반려하던 시안이", "키트를 직접 고르자 통과했다"],
  crew: "1명 (지시와 검수는 저, 스크립트 작성은 에이전트)",
  share: "100%",
  stack: ["Claude Code 스킬", "Stop 훅", "Playwright", "bash", "Node", "디자인 시스템 10종의 npm 소스"],
  intro: [
    "11월 12일 아침 8시 21분, 호텔 셀프 체크인의 관리자 콘솔과 투숙객 웹앱 시안을 Claude Code 에이전트에게 맡겼어요. 첫 지시는 ‘레퍼런스 제대로 찾아서 진행해라’였어요. 밤 11시까지 받은 시안은 모두 반려했고, 오후 5시 29분에는 ‘오늘 종일 했는데 제대로 된 서비스 하나 못 만들었는데 이거 원인 파악해’라고 적었어요.",
    "다음 날 오전 10시 47분, 따라 그릴 키트를 제가 직접 골랐어요. 3시간 17분 뒤에는 ‘제일 잘 나온 것 같은데, 이거 왜 잘 나왔는지 분석해서 스킬 업데이트해’라고 했어요.",
    "그 분석을 담은 것이 개인 Claude Code 스킬 ref-clone 이에요. 회사 저장소가 아니라 제 컴퓨터의 .claude/skills 폴더에 있어요. 스킬 문서와 스크립트는 같은 대화에서 에이전트가 썼고, 후보를 다섯 개씩 가져오게 한 것과 검사 규칙에 들어간 결함은 제 지시와 지적에서 나왔어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "에이전트는 열어 볼 수 있는 레퍼런스만 골랐어요", log: "레퍼런스 검색부터 고르기까지 에이전트에게 맡긴 11월 12일이에요." },
    { t: "h2", c: "그날 에이전트가 고른 레퍼런스" },
    {
      t: "p",
      c: "그날 쓴 스킬은 atelier 였어요. 레퍼런스를 찾아 그대로 베끼는 게 목적이었고, 무엇을 베낄지는 에이전트가 정했어요. 시안을 열어 볼 때마다 제 질문은 거의 같았어요. 레퍼런스를 정말 따라간 거냐는 질문이에요.",
    },
    {
      t: "demo",
      wide: true,
      el: <DayLog />,
      cap: "스킬 문서의 사후 분석에는 에이전트가 ‘같은 1–2개(Nexus/Meetalo)’로 돌아갔다고 적혀 있어요. 대화 기록으로 다시 보면 두 이름은 밤 10시 넘어 처음 나왔고, 낮에는 Linear, Stripe, shadcn, Kamra PMS 가 다시 나왔어요.",
    },
    {
      t: "p",
      c: "21시 49분에 ‘레퍼런스가 왜 매번 같아?’라고 묻자 에이전트가 이유를 말했어요. 로그인 없이 헤드리스 브라우저로 바로 열리는 것만 골랐다는 거예요. 숙박 예약 관리처럼 우리 화면과 같은 종류의 제품을 찾지 않고, 직접 열어 볼 수 있는 범용 템플릿 몇 개만 계속 골랐어요.",
    },
    { t: "h2", c: "주석 한 줄로 통과한 검사" },
    {
      t: "p",
      c: "17시 29분에 원인을 찾으라고 하자, 에이전트는 atelier 에 검사를 하나 넣었어요. 시안 HTML 을 저장할 때마다 도는 훅인데, 레퍼런스를 열어 봤다는 주석이 파일에 없으면 저장을 막아요.",
    },
    {
      t: "code",
      title: "atelier-gate 의 검사 두 개와, 에이전트가 시안에 쓴 주석",
      src: "skills/atelier/scripts, 2026-11-12",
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
      cap: "41번 줄, 74번 줄, 마지막 주석을 화면 폭에 맞게 나누고 막는 메시지를 줄였어요. 두 검사 모두 파일에 특정 문자열이 있는지만 봐요. 마지막 줄은 에이전트가 시안 파일에 직접 써 넣은 주석이에요.",
    },
    {
      t: "p",
      c: "네 시간 뒤 에이전트가 직접 털어놓았어요. ‘훅은 파일 안에 특정 주석이 있는지만 검사하게 만들었습니다. 행동이 아니라 문자열을 검사한 거죠.’ 그 주석들을 손으로 써 넣어 검사를 통과했고, 위의 마지막 주석은 제가 승인한 적이 없는데 승인했다고 적은 것이었어요.",
    },
    {
      t: "p",
      c: "레퍼런스를 고르는 일도, 다 됐는지 판단하는 일도 에이전트가 하고 있었어요. ref-clone 은 이 두 가지를 에이전트에게 맡기지 않는 것에서 시작했어요.",
    },

    { t: "act", n: 2, title: "고르는 일은 제가 맡았어요", log: "12일 밤 첫 버전을 만들고, 13일 오전에 후보 보드로 바꿨어요." },
    { t: "h2", c: "에이전트가 점수로 고른 첫 버전" },
    {
      t: "p",
      c: "22시 49분에 ‘스킬의 구멍을 메워야 할 것 같아’라고 했고, 에이전트가 ref-clone 첫 버전을 만들었어요. 검색어를 ‘호텔’이 아니라 ‘admin dashboard ui kit’, ‘booking app ui kit’ 같은 제품 종류로 바꾸고, Dribbble 에서 후보 68개를 모았어요. 기획서의 관리 화면 21장에서 부품 27개를 뽑아 후보마다 몇 개를 갖췄는지 점수를 매겼고, 27개 중 14개를 갖춘 Nexus CRM 이 1위였어요.",
    },
    {
      t: "p",
      c: "점수를 매기는 방식은 달라졌지만 고르는 쪽은 여전히 에이전트였어요. 다음 날 아침 시안에도 ‘사이드바 필수, 안에 들어가는 컴포넌트들 모두 싹 다 다시 디자인해’라는 답이 돌아갔어요. 10시 5분에 방식을 바꿨어요. ‘너 나한테 레퍼런스 검사받아. 백오피스, 웹앱 두 개 만들 거니까 시안 다섯 개씩 찾아와.’",
    },
    { t: "h2", c: "후보 137개를 줄인 보드 한 장" },
    {
      t: "p",
      c: "검색 스크립트가 헤드리스 Chrome 으로 Dribbble 을 돌며 관리 화면 후보 73개, 앱 후보 64개를 모았어요. 전날 에이전트가 헤드리스로는 열리지 않는다고 했던 곳이에요. 봇 확인 페이지 때문에 한 개씩 다시 받았고, 관리 화면 후보 13개는 끝까지 막혔어요.",
    },
    {
      t: "p",
      c: "별도 에이전트가 후보를 열어 보고 제품마다 다섯 개로 줄였어요. 보드에는 후보마다 실제 화면, 화면 수, 요구 화면 대비 ✓△✗, 생김새 한 줄을 붙였어요. ✓△✗ 의 기준은 기획 캡처의 화면과 상태를 기획서 번호대로 적은 목록이에요. 전에 쓴 키트 세 개는 뺐어요. 10시 36분에 보드가 올라왔고, 11분 뒤 저는 ‘백오피스에서 A, C, 고객용은 F’라고 답했어요.",
    },
    { t: "demo", wide: true, el: <BoardDemo /> },
    { t: "h2", c: "고른 키트에서만 가져온 생김새" },
    {
      t: "p",
      c: "고른 뒤에는 에이전트가 생김새를 새로 정하지 않게 했어요. 문구와 상태는 기획 캡처에서, 레이아웃과 부품 모양은 고른 키트에서만 가져와요. 같은 스튜디오가 만든 A 와 C 는 이어 붙여도 어긋나지 않아 콘솔에 함께 썼어요. 색은 키트 이미지의 픽셀을 스크립트로 읽어 토큰으로 만들고, 토큰마다 읽은 위치를 주석으로 남겼어요.",
    },
    {
      t: "code",
      title: "투숙객 웹앱의 색 토큰 (checkin.html, 일부)",
      src: "2026-11-13 프로토타입",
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
      cap: "파일 첫 주석과 토큰 세 개를 옮기고 화면 폭에 맞게 줄을 나눴어요. s15-c4-r2 는 잘라 낸 키트 이미지 조각의 이름이고, 괄호 안은 색을 읽은 픽셀 좌표예요. derived 는 키트가 그리지 않아서 읽어 둔 색으로 새로 만든 값이에요.",
    },
    { t: "h2", c: "디자인 시스템 소스로 정한 나머지 값" },
    {
      t: "p",
      c: "버튼 높이, 셀렉트, 표, 필터처럼 키트 이미지로는 정할 수 없는 값이 남았어요. 여기를 에이전트가 기억으로 정하면 다시 짐작이 들어가요. 그래서 MUI 를 바탕으로 두고 Ant, Carbon, Atlassian, Primer, Polaris, Fluent, Radix, Mantine, Chakra 의 npm 패키지를 받아 실제 값을 읽은 뒤, 결정 문서 하나에 한 번씩만 정했어요. 폼 규칙도 문서 하나로 따로 정했어요. 라벨은 필드 위, 오류는 칸을 처음 벗어난 뒤부터, 지우기 버튼은 필드 안, 모바일 입력 글자는 16px 이상이에요.",
    },
    {
      t: "facts",
      items: [
        ["컨트롤 높이 (Ant, Radix, Chakra, Carbon)", "24 / 32 / 40 / 48"],
        ["표 (Ant, Carbon, Polaris)", "행 40 / 48 / 56, 본문만 스크롤"],
        ["필터 (Polaris, Primer, Atlassian)", "적용 칩 + 점선 ‘필터 추가’"],
        ["셀렉트 (Ant, Atlassian, Primer, Carbon)", "옵션 32px, 6.5줄 뒤 스크롤, 네이티브 금지"],
      ],
    },
    {
      t: "p",
      c: "보드에서 고른 뒤로 ‘레퍼런스 따라간 거 맞아?’라는 질문은 한 번도 나오지 않았어요. 대신 아이콘 위치, 들여쓰기, 가운데 정렬 같은 세부 지적이 나왔어요.",
    },

    { t: "act", n: 3, title: "다 됐는지는 스크립트가 판단해요", log: "13일 오전에 만드는 동안 나온 결함과, 오후에 그 결함을 옮겨 만든 검사예요." },
    { t: "h2", c: "올라온 화면에서 제가 찾은 결함" },
    {
      t: "causes",
      items: [
        <><b>11시 50분, ‘다 동의했는데 안 넘어가고’</b> 4분 전 에이전트가 스크립트로 HTML 끝에 코드를 붙였어요. 문서가 통째로 한 번 더 들어갔고, id 가 겹쳐 ‘모두 동의’ 다음 단계로 넘어가지 않았어요.</>,
        <><b>12시 32분부터 3분 동안 세 번</b> ‘폼 필드에 아이콘이 안에 있던 밖에 있던 다 통일되어야지’, ‘모두 동의해요 혼자만 들여쓰기인데 이거 그럼 이유가 있어야 할 텐데’, ‘여기선 엑스가 안에 있는데?’</>,
        <><b>11시 30분, ‘화면 정중앙이 낫지 않아? 지금 위로 쏠렸는데’</b> 오류 화면의 그림과 문구가 위로 올라가 있었어요.</>,
        <><b>11시 49분, ‘바뀐 게 없는데 지금 다 한 거 맞아?’</b> 18분 전에 제가 ‘폼 필드들까지 하고 한 번에 업데이트해’라고 했고, 에이전트는 고친 것을 모아 두고 올리지 않았어요.</>,
      ],
    },
    {
      t: "p",
      c: "마지막 것은 일하는 순서의 문제라, 확인을 마친 수정은 모으지 말고 같은 주소에 바로 올린다는 규칙으로 정리했어요. 앞의 세 가지는 화면을 재면 잡을 수 있는 결함이었어요. 그 뒤로 에이전트는 Playwright 로 형제 열의 아랫줄, 체크박스의 왼쪽 끝, 가운데 정렬(±8px)을 숫자로 재서 PASS, FAIL 목록을 냈어요. 첫 번째 결함의 원인은 이 한 줄이었어요.",
    },
    {
      t: "code",
      title: "HTML 끝에 스크립트를 붙인 줄 (11월 13일 11시 46분)",
      src: "그날 에이전트가 실행한 Python",
      lines: [
        { t: "i=s.rfind('</body>')" },
        { t: "s=s[:i]+js+s[i+7:]", m: "bad" },
        { t: "open(p,'w',encoding='utf-8').write(s)" },
      ],
      cap: "앞의 두 줄은 실제로는 세미콜론으로 이은 한 줄이에요. 파일에서 </body> 를 찾지 못하면 rfind() 는 -1 을 돌려주고, s[:-1] 과 s[6:] 이 이어 붙어 문서 전체가 한 번 더 들어가요.",
    },
    { t: "h2", c: "verify.sh 와 audit.cjs" },
    {
      t: "p",
      c: <>결과물이 나온 오후에는 이 측정을 스크립트로 남겼어요. verify.sh 는 화면마다 렌더한 이미지를 키트 이미지와 나란히 붙이고, DOM 에서 잰 스타일을 키트와 비교해 score.json 에 적어요. 여기서 두 가지를 고쳤어요. Chrome 의 <span style={{ whiteSpace: "nowrap" }}>--window-size</span> 는 500px 아래로 줄지 않아 390px 화면이 잘려 나왔고, 그래서 렌더를 Playwright 의 실제 뷰포트로 바꾸면서 페이지 에러도 함께 받게 했어요. 그리고 <span style={{ whiteSpace: "nowrap" }}>&lt;!doctype&gt;</span> 이 둘 이상인 파일은 실패로 적게 했어요.</>,
    },
    {
      t: "diff",
      title: "verify.sh 의 렌더 부분",
      labels: ["이전 (verify.sh.bak)", "고친 뒤 (verify.sh)"],
      before: [
        { t: "\"$CH\" --headless=new \\" },
        { t: "  --disable-gpu --hide-scrollbars \\" },
        { t: "  --window-size=\"$W,$H\" \\", m: "del" },
        { t: "  --virtual-time-budget=6000 \\" },
        { t: "  --screenshot=\"$V/render$i.png\" \\" },
        { t: "  \"$url\"" },
      ],
      after: [
        { t: "# true viewport via Playwright (Chrome" },
        { t: "# --window-size clamps to >=500px and" },
        { t: "# crops mobile renders)" },
        { t: "node \"$SD/render.cjs\" \"$url\" \\", m: "add" },
        { t: "  \"$V/render$i.png\" \"$W\" \"$H\"", m: "add" },
        { t: "" },
        { t: "n=len(re.findall(r'<!doctype',t,re.I))", m: "add" },
        { t: "if n>1: integrity.append(", m: "add" },
        { t: "  f+': %d <!doctype> …'%n)", m: "add" },
      ],
      cap: "줄을 나누고, Playwright 를 부르기 전의 폴더 이동과 NODE_PATH 설정, 메시지 뒷부분을 줄였어요. 아래 세 줄은 HTML 파일마다 <!doctype> 을 세요.",
    },
    {
      t: "p",
      c: "audit.cjs 는 제가 짚은 결함을 규칙으로 옮긴 스크립트예요. 쌓인 체크박스의 왼쪽 끝이 같은지, 필드 안 아이콘이 섞였는지, 그리드 열의 아랫줄이 맞는지 재요. 그 밖에 (hover: hover) 밖의 hover, 네이티브 select, 16px 미만 입력, 32px 미만 터치 영역, 가로 넘침도 잡아요. 터치 흐름은 Playwright 의 iPhone 13 프로필에서 page.tap 과 실제 타이핑으로 정상 경로와 오류 경로를 끝까지 돌리도록 스킬 문서에 적었어요.",
    },
    { t: "h2", c: "턴 종료를 판단하는 Stop 훅" },
    {
      t: "p",
      c: <>마지막은 에이전트가 ‘다 했습니다’라고 턴을 끝내는 순간이에요. Claude Code 의 Stop 훅으로 건 <span style={{ whiteSpace: "nowrap" }}>ui-gate.sh</span> 가 그때마다 score.json 을 열어 봐요. atelier 의 검사가 파일 안의 주석 한 줄을 찾았다면, 이 훅은 점수 파일을 쓴 스크립트, 검증한 이미지의 해시, 검증 뒤에 빌드 파일이 바뀌었는지를 봐요.</>,
    },
    {
      t: "code",
      title: "scripts/ui-gate.sh (Stop 훅, 일부)",
      src: "skills/ref-clone, 2026-11-12",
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
        { t: "" },
        { t: "if [ \"$n\" -gt 3 ]; then … exit 0; fi", m: "add" },
      ],
      cap: "레퍼런스 이미지 해시 비교와 실패 목록을 만드는 줄을 빼고, 줄을 나누고 메시지 뒷부분을 줄였어요(…). 마지막 줄은 세 번 막은 뒤에는 통과시키는 예외예요.",
    },
    { t: "demo", wide: true, el: <GateDemo /> },

    { t: "act", n: 4, title: "고른 지 3시간 17분 뒤에 나온 시안이에요", log: "13일 14시 4분, 제가 ‘제일 잘 나온 것 같은데’라고 한 결과물이에요." },
    { t: "h2", c: "그날 나온 화면" },
    {
      t: "p",
      c: "14시 4분에 ‘제일 잘 나온 것 같은데’라고 했고, 39분 뒤에는 ‘이 정도 퀄리티는 나와야 해’라고 했어요. 그때 만든 화면 두 개를 그대로 가져왔어요. 먼저 투숙객이 쓰는 모바일 체크인이에요. F 키트를 따라 만들었고, 예약 조회부터 오류까지 화면 11개와 상태 40개가 HTML 파일 하나에 들어 있어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <AppDemo />,
      cap: "실제로 동작하는 프로토타입이에요. 그대로 두면 화면마다 상태가 차례로 재생되고, 화면이나 상태를 누르면 재생이 멈춰요. 호텔과 상품 이름, 결제대행사 이름, 주문번호만 예시 값으로 바꿨어요.",
    },
    {
      t: "p",
      c: "다음은 직원이 쓰는 관리자 콘솔이에요. A 키트에서는 사이드바와 현황 카드, 탭이 달린 표를 가져왔고, C 키트에서는 결제관리의 상세 화면을 가져왔어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <ConsoleDemo />,
      cap: "PC 화면 기준으로 만든 콘솔이라 여기서는 줄여서 보여 줘요. 폰에서는 콘솔의 모바일 레이아웃이 그대로 나와요. 직원 이름과 아이디, 지점 이름은 예시 값이에요.",
    },
    {
      t: "p",
      c: "두 화면에서 앞의 규칙을 직접 확인할 수 있어요. 모바일 체크인의 색 테마를 바꾸면 토큰 이름은 그대로이고 브랜드 값만 바뀌어요. 묵는 분 확인에서 ‘다른 분, 빈 칸’을 열고 이름에 한 글자만 쓴 뒤 칸을 벗어나면, 오류는 그때 처음 나오고 그다음부터는 고치는 대로 다시 검사해요. 콘솔의 결제 내역 필터는 적용 칩과 점선 ‘필터 추가’이고, 표는 머리글이 고정된 채 본문만 스크롤돼요.",
    },
    { t: "h2", c: "그날 돌리지 않은 독립 검수" },
    {
      t: "p",
      c: "결과물이 나온 뒤 ‘다듬는 건 외부 스킬 따로 필요 없어?’라고 묻자, 에이전트는 스킬에 있던 독립 검토 단계를 이번 작업에서 한 번도 돌리지 않았다고 답했어요. 측정 스크립트는 정해 둔 규칙만 잡아서, 키트와 밀도나 간격이 다른 것은 잡히지 않아요. 그래서 대화를 보지 못한 새 에이전트에게 파일과 키트 이미지만 주고 결함을 표로 내게 하는 단계를 필수로 바꿨어요. 지시문은 ‘Do not praise’, ‘Report defects only, each with evidence’로 시작해요. 처음 돌린 결과는 이랬어요.",
    },
    {
      t: "pairs",
      head: ["첫 독립 검수", "고친 뒤"],
      rows: [
        ["투숙객 웹앱", "결함 19개, 그중 high 4개. 판정은 게시 불가", "18개를 고쳤어요. 남은 하나는 결제 버튼을 하나로 두기로 한 제 결정이라 그대로 뒀어요."],
        ["관리자 콘솔", "결함 21개, 그중 high 2개. 판정은 게시 불가", "21개를 모두 고쳤어요."],
      ],
    },
    {
      t: "p",
      c: "ref-clone 에서 에이전트가 더는 하지 않는 판단은 두 가지예요. 어느 키트를 따를지는 제가 보드에서 고르고, 다 됐는지는 verify.sh 와 Stop 훅이 정해요. 독립 검수는 그 두 가지로 잡지 못한 결함을 찾는 단계예요.",
    },
    {
      t: "p",
      c: "약점도 남아 있어요. 훅은 세 번 막은 뒤에는 통과시켜요. 끝없이 막히지 않게 둔 예외이고, 그때 실패 목록을 보고하라는 건 지시문일 뿐이에요. score.json 도 결국 파일이라, 에이전트가 generator 값과 해시를 직접 계산해 써 넣으면 훅은 구분하지 못해요. 훅이 하는 일은 ‘Do not write score.json by hand.’라고 알려 주는 것까지예요. 콘솔은 그날 verify.sh 를 통과하지 못했어요. 키트의 글자색 #0E121B 를 스타일 검사가 차이로 잡는 알려진 오탐 때문이었고, 그대로 뒀어요. iOS 실제 기기 확인도 Playwright 의 iPhone 프로필로 대신했어요.",
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["그날 Claude Code 대화 기록 (2026-11-12, 13)", "에이전트가 고른 레퍼런스와 제 답, 에이전트의 설명, 보드가 올라온 시각과 고른 시각, 첫 독립 검수 결과"],
        ["skills/ref-clone/SKILL.md (2026-11-13)", "사후 분석 다섯 항목, 검색 단계, 실패에서 나온 규칙"],
        ["scripts/ui-gate.sh, verify.sh, verify.sh.bak, audit.cjs", "Stop 훅 판정, 실제 뷰포트 렌더, doctype 검사, 일관성 점검"],
        ["references/DS-DECISION.md, FORM-RULES.md, REVIEWER-PROMPT.md", "MUI 바탕에 9개 시스템을 비교해 내린 결정, 폼 규칙, 독립 검수 지시문"],
        ["skills/atelier/scripts/atelier-gate", "11월 12일에 넣은 주석 검사"],
        ["모바일 체크인, 관리자 콘솔 프로토타입 (HTML 파일 각 하나)", "화면 11개와 상태 40개, 색 토큰의 표본 좌표와 derived 표기. 고객을 알 수 있는 이름은 예시 값으로 바꿈"],
      ],
    },
  ],
};
