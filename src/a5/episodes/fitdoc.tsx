// FitDoc (경력기술서 v3.1 "Ficdoc"). Every fact below comes from fit-doc-client, and every commit that touched the files
// below is the author's own (git log %an; 315 of 331 commits in the repo): screens/ReportDetailScreen.jsx and
// screens/ExerciseDetailScreen.jsx (HTML_FORMAT → <WebView source={{ html }}>, onShouldStartLoadWithRequest),
// themes/LayoutTheme.js (commonEditorStyle, commonJsScript), utilities/video.js (videoConvert). The admin web that holds the
// editor is in none of the user's repos, so the page claims only the app side.
// Tables: d33a53c (12-26, a bare `table { display:flex }` for the member-info table) → 4998b7c (01-06, `.ck-table-resized
// { width:100% }`, the editor's class) → 23933d5 (01-16, `.user-info`, `td:not(.label , .user-info, .content)`,
// `table:not(.user-info)`). CKEditor 5 adds ck-table-resized only to a table that has a <colgroup>, i.e. one whose columns
// were dragged (ckeditor5-table src/tablecolumnresize/converters.js, downcastTableResizedClass, read in a local 41.2.0 copy).
// Images: the rule as of 824edd6 (02-03, `img { max-width:${MAX_WIDTH} width:100% }`); an image resized in the editor keeps
// its width as a style on its <figure>. Markers: d9e1824 (02-02, the same values as CKEditor's hsl defaults).
// Links: 47aa751 → 708055d (01-27); react-native-webview 11.23.0 passes the handler's value to iOS as `!!shouldStart`
// (lib/WebView.ios.js, WebViewShared.js). Video: 917788f (01-30), 31b08a6 (02-02), 5568ed3 (02-17).
// Shared file: 3772b18 (02-16, `.table { margin:auto }` added to LayoutTheme.js only).
// Code on the page is quoted with lines broken to fit and parts shortened to "…". The report HTML in the demos is fictional.
// VideoConvertDemo (fitdocVideo.tsx) is no longer shown: its third case is the youtu.be limit, kept in `omitted`.
import type { Episode } from "./EpisodeCase";
import { StepTimeline, WebViewDemo, type Step } from "./fitdocDemo";
import { EditorDemo } from "./fitdocEditor";

// fit-doc-client, commits that touched screens/ReportDetailScreen.jsx, screens/ExerciseDetailScreen.jsx and themes/LayoutTheme.js:
// 539ed72 d33a53c faf6c87 (12-26), 80cb447 (01-31), 824edd6 9789f5a 33ba1ed (02-03), 836e1b0 (02-13), 3772b18 (02-16), 5568ed3 (02-17)
// One entry per commit day, in that order; the page shows the order only.
const EDITOR_STEPS: Step[] = [
  {
    n: [3, 1, 0], title: "두 화면을 WebView 로 바꿨어요",
    body: "리포트와 운동 내용을 앱 컴포넌트로 그리던 코드를 지우고, 서버가 준 HTML 을 WebView 에 띄웠어요. 두 화면은 HTML 문서와 그 안의 style 을 각자 만들었어요.",
    vals: ["<style> 리포트 화면의 규칙 </style>", "<style> 운동 화면의 규칙 </style>", null],
    verdict: { same: false, text: "두 화면의 스타일은 서로 다른 문자열이에요." },
  },
  {
    n: [1, 1, 1], title: "공용 스타일이 생겼지만, 사본도 남았어요", play: true,
    body: "영상 기능을 넣으면서 LayoutTheme.js 에 commonEditorStyle 을 만들었어요. 두 화면은 아직 이 값을 가져오지 않고 각자의 사본을 썼어요.",
    vals: ["figure { margin-inline-start: 0px; … }  /* 사본 */", "figure { margin-inline-start: 0px; … }  /* 사본 */", "export const commonEditorStyle = `…`"],
    verdict: { same: false, text: "같은 규칙이 세 곳에 따로 있어요." },
  },
  {
    n: [3, 3, 1], title: "두 화면이 사본을 지우고 공용 스타일을 넣었어요", play: true,
    body: "두 화면의 style 안에 있던 규칙을 지우고 commonEditorStyle 을 넣었어요. 형광펜 네 가지 색과 회원 정보 표가 아닌 표의 너비 규칙도 공용 파일로 옮겼어요.",
    vals: [`\${commonEditorStyle}`, `\${commonEditorStyle}`, ".marker-green { … } table:not(.user-info) { … }"],
    verdict: { same: true, text: "두 화면이 같은 스타일 문자열을 넣어요." },
  },
  {
    n: [1, 1, 1], title: "스크롤 스크립트도 공용으로 옮겼어요", play: true,
    body: "‘맨 위로’ 버튼에 쓰는 스크롤 위치를 앱에 알리는 스크립트가 두 화면에 똑같이 적혀 있었어요. LayoutTheme.js 의 commonJsScript 하나로 옮겼어요.",
    vals: [`\${commonJsScript}`, `\${commonJsScript}`, "export const commonJsScript = `…`"],
    verdict: { same: true, text: "스크립트도 한 곳에서 가져와요." },
  },
  {
    n: [0, 0, 1], title: "공용 파일에 한 줄을 더했어요",
    body: "에디터 표를 가운데에 두는 규칙을 LayoutTheme.js 에만 넣었어요. 화면 파일은 고치지 않았지만, 리포트와 운동 상세의 표가 함께 가운데로 와요.",
    vals: [null, null, ".table { margin: auto; }"],
    verdict: { same: true, text: "한 번 고치면 두 화면에 같이 들어가요." },
  },
  {
    n: [1, 1, 0], title: "영상 변환 코드를 함수 하나로 모았어요", play: true,
    body: "에디터의 oembed 태그를 유튜브 iframe 으로 바꾸는 코드도 두 화면에 따로 있었어요. utilities/video.js 의 videoConvert 로 옮기고, 두 화면은 이 함수를 불러요.",
    vals: ["videoConvert(match, body)", "videoConvert(match, body)", null],
    verdict: { same: true, text: "두 화면이 같은 함수로 영상을 바꿔요." },
  },
];

export const fitdoc: Episode = {
  slug: "fitdoc",
  company: "허그소프트",
  name: "FitDoc",
  period: "2022.10.17 – 2023.03.02, 2023.10.11 – 2023.12.12",
  title: ["에디터가 넘기지 않은 스타일을", "앱이 리포트 문서에 채웠다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["React", "React Native", "react-native-webview", "인앱 결제", "CKEditor 5", "react-query", "FullCalendar"],
  about: "FitDoc 은 핏닥터가 방문 진단 뒤 맞춤 운동 처방전을 쓰고, 회원이 앱에서 받아 보는 서비스예요. 저는 회원용 React Native 앱의 프론트엔드를 맡았고, 이 글의 코드는 모두 회원 앱 저장소에서 가져왔어요.",
  intro: [
    "운동관리사(핏닥터)가 관리자 웹의 에디터로 운동 리포트를 쓰면, 회원은 앱에서 그 리포트를 받아 봐요. 에디터에서 칸마다 테두리가 있던 표가 회원 앱에서는 글자만 이어져 나왔어요. 넓은 동작 사진은 화면 밖으로 넘어갔고, 넣어 둔 유튜브 영상 칸은 비어 있었어요.",
    "에디터는 서식을 클래스 이름으로만 HTML 에 남기고, 그 이름을 꾸미는 스타일시트는 넘기지 않았어요. 그래서 앱이 리포트를 감싸는 HTML 문서에 에디터 기능마다 빠진 규칙과 동작을 넣었어요. 두 화면에 똑같이 필요한 규칙과 스크립트, 영상 변환 함수는 공용 파일로 모아서, 리포트 화면과 운동 상세 화면이 같이 써요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "회원 앱이 정할 수 있는 것은 리포트를 감싸는 문서뿐이었어요", log: "같은 리포트가 에디터와 회원 앱에서 다섯 군데 다르게 보였어요." },
    { t: "demo", wide: true, el: <WebViewDemo /> },
    {
      t: "p",
      c: "회원이 리포트를 열면 왼쪽 화면처럼 보였어요. 표는 칸 구분 없이 글자만 이어졌고, 사진은 화면 오른쪽에서 잘렸고, 영상이 들어갈 곳은 비어 있었어요. 핏닥터가 초록으로 칠한 형광펜은 브라우저 기본색인 노랑으로 보였어요. 스위치를 하나씩 켜면 앱이 나중에 넣은 코드가 오른쪽 화면에 들어가요.",
    },
    { t: "h2", c: "에디터 안에서만 보이던 서식" },
    {
      t: "p",
      c: (
        <>
          관리자 웹의 에디터에서는 같은 HTML 이 제대로 보였어요. CKEditor 5 는 표 테두리, 형광펜 색, 사진 너비 같은 규칙을 콘텐츠 스타일시트에 .ck-content 아래로 적어 두고,
          편집 영역에 ck-content 클래스를 붙여 그 규칙을 받게 해요. 회원 앱이 서버에서 받는 것은 <b>리포트 HTML 문자열 하나</b>예요. 그 안에 marker-green 같은 클래스 이름은 그대로 있지만,
          그 이름에 색을 입히는 스타일시트는 관리자 웹에만 있었어요.
        </>
      ),
    },
    {
      t: "causes",
      items: [
        <><b>표 테두리, 형광펜 색, 사진 너비</b> 규칙이 콘텐츠 스타일시트에 있어서 회원 앱에 오지 않았어요.</>,
        <><b>표 너비</b> 앱이 리포트 위에 그리는 회원 정보 표와 에디터의 표가 한 문서에 들어가서, 회원 정보 표에 쓴 table 규칙이 에디터의 표에도 걸렸어요.</>,
        <><b>영상</b> 에디터는 유튜브 주소를 oembed 태그에 담아 저장해요. 브라우저는 이 태그를 그리지 않아요.</>,
      ],
    },
    {
      t: "p",
      c: "회원 앱은 에디터가 무엇을 저장할지 바꿀 수 없어요. 앱이 정할 수 있는 것은 이 문자열을 감싸는 HTML 문서예요. 그래서 그 문서의 head 에 에디터 기능마다 빠진 규칙을 넣었어요.",
    },

    { t: "act", n: 2, title: "앱의 표에 이름을 붙여 에디터의 표와 갈랐어요", log: "형광펜 색과 사진 너비는 에디터가 쓰는 값을 그대로 옮겼어요." },
    {
      t: "p",
      c: "아래 에디터에서 기능을 하나씩 쓰면 오른쪽에 에디터가 저장하는 HTML 이 바뀌고, 그 아래에 앱이 넣은 규칙이 나와요. 굵게 표시한 class, style, url 값이 HTML 에 남는 서식의 전부예요.",
    },
    { t: "demo", wide: true, el: <EditorDemo /> },
    { t: "h2", c: "형광펜 색과 사진 너비" },
    {
      t: "p",
      c: "형광펜은 클래스 이름이 곧 색 이름이라 규칙 하나로 맞췄어요. 에디터의 기본 색 네 가지를 같은 값으로 옮겨서, 초록 형광펜의 #62F962 는 CKEditor 의 hsl(120, 93%, 68%) 와 같은 색이에요. 핏닥터가 에디터에서 고른 색이 회원 앱에서도 같은 색으로 보여요.",
    },
    {
      t: "p",
      c: "사진은 에디터가 원래 크기로 저장해요. 앱은 모든 사진에 기기 너비에서 여백을 뺀 max-width 를 주고, width 는 100% 로 뒀어요. 핏닥터가 에디터에서 사진을 줄이면 그 너비가 사진을 감싼 figure 의 style 속성으로 저장돼요. width 를 픽셀로 고정하면 줄인 사진도 기기 너비만큼 커지기 때문에, 사진이 figure 를 따르게 했어요. 그래서 넓은 사진은 화면 안으로 줄어들고, 줄인 사진은 줄인 크기 그대로 나와요. 표와 사진을 감싼 figure 에 브라우저가 기본으로 넣는 좌우 여백도 없앴어요.",
    },
    { t: "h2", c: "앱의 표와 에디터의 표" },
    {
      t: "p",
      c: "앱은 리포트 맨 위에 회원 정보 표를 HTML 로 그려 넣어요. 이름, 생년월일, 전화번호, 키와 몸무게, 관심사, 측정 날짜, 단체명이 한 줄씩 들어가요. 이 표를 꾸미는 규칙을 table 선택자에 적었더니, 같은 문서에 들어간 에디터의 표도 그 규칙을 받아 화면 너비를 채우지 못했어요.",
    },
    {
      t: "p",
      c: "두 표를 가르는 방법은 두 가지였어요. 에디터의 표를 클래스로 고르는 방법을 먼저 썼는데, 에디터가 표에 붙이는 ck-table-resized 는 핏닥터가 열 너비를 끌어 바꾼 표에만 붙어요. 너비를 건드리지 않은 표는 클래스가 없어서 규칙을 받지 못했어요. 그래서 반대로 앱이 만드는 회원 정보 표에 user-info 라는 이름을 붙이고, 이름이 없는 표를 모두 에디터의 표로 봤어요. 회원 정보 표의 HTML 은 앱이 쓰니까 이름을 붙일 수 있지만, 에디터의 표에는 앱이 이름을 붙일 수 없기 때문이에요.",
    },
    {
      t: "code",
      title: "ReportDetailScreen.jsx, 표 규칙",
      src: "리포트를 감싸는 문서의 style",
      lines: [
        { t: ".user-info {", m: "hit" },
        { t: "  display:flex;" },
        { t: "  font-size:14px;" },
        { t: "  …" },
        { t: "}" },
        { t: "table, th,", m: "hit" },
        { t: "td:not(.label , .user-info, .content) {", m: "hit" },
        { t: "  border: 1px solid #E0E0E0;" },
        { t: "  border-collapse: collapse;" },
        { t: "}" },
        { t: "table:not(.user-info) {", m: "hit" },
        { t: "  width: 100%;" },
        { t: "}" },
      ],
      cap: "회원 정보 표와 그 칸(label, content)을 빼고 남는 표와 칸을 에디터가 만든 것으로 봐요.",
    },
    {
      t: "p",
      c: "이제 에디터의 표는 칸마다 테두리가 있고 화면 너비를 채워요. 열 너비를 바꾼 표는 저장된 비율대로 열이 나뉘어요. 회원 정보 표는 앱이 정한 모양 그대로예요. WebView 데모의 ‘표’ 스위치가 이 규칙이에요.",
    },

    { t: "act", n: 3, title: "링크와 영상은 규칙이 아니라 코드로 처리했어요", log: "CSS 는 모양만 바꿔요. 링크를 누른 뒤의 이동과 영상 태그는 앱 코드가 맡았어요." },
    { t: "h2", c: "리포트를 떠나지 않는 링크" },
    {
      t: "p",
      c: "리포트 안의 링크를 누르면 WebView 자체가 그 페이지로 넘어갔어요. 리포트는 서버 주소가 아니라 앱이 만든 HTML 문자열이고, 리포트 화면에는 WebView 안에서 뒤로 가는 기능이 없었어요. 링크를 누른 회원이 리포트로 돌아오려면 화면을 나갔다가 다시 들어와야 했어요.",
    },
    {
      t: "p",
      c: "그래서 WebView 가 페이지를 옮기기 전에 앱이 요청을 먼저 받게 했어요(onShouldStartLoadWithRequest). 회원이 누른 http 링크는 시스템 브라우저로 넘기고, 리포트는 그대로 둬요. http 가 아닌 주소는 ‘잘못된 링크입니다 관리자에게 문의해주세요.’ 토스트로 알려요.",
    },
    {
      t: "p",
      c: "어려운 곳은 회원이 누른 이동만 골라내는 일이었어요. iOS 는 리포트 안의 iframe 을 불러올 때도 이 함수를 불러요. 처음 버전은 http 로 시작하는 요청을 모두 바깥으로 보냈고, 나머지 요청에는 아무 값도 돌려주지 않았어요. react-native-webview 는 iOS 에서 이 값을 참과 거짓으로 바꿔 넘기기 때문에, 값이 없으면 그 요청을 막아요. 고친 버전은 iOS 에서 navigationType 이 'click' 인 요청만 회원이 누른 이동으로 봐요. 안드로이드는 이 값을 주지 않아서 모든 요청을 그렇게 보고, 안드로이드가 막은 이동(about:blank#blocked)은 따로 토스트로 알려요. 마지막 줄은 true 를 돌려줘서, 앱이 판단할 일이 없는 요청은 WebView 가 그대로 불러와요.",
    },
    {
      t: "code",
      title: "ReportDetailScreen.jsx, onShouldStartLoadWithRequest",
      src: "고친 버전",
      lines: [
        { t: "event => {" },
        { t: "  const wrongUrl = event.url.startsWith(" },
        { t: "    'about:blank#blocked');" },
        { t: "  const isExternalLink =", m: "hit" },
        { t: "    Platform.OS === 'ios'", m: "hit" },
        { t: "      ? event.navigationType === 'click'", m: "hit" },
        { t: "      : true;", m: "hit" },
        { t: "  if ((Platform.OS == 'android' && wrongUrl) ||" },
        { t: "      (isExternalLink" },
        { t: "        && event.url.slice(0, 4) !== 'http')) {" },
        { t: "    setToastContent('잘못된 링크…');" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  if (event.url.slice(0, 4) === 'http'" },
        { t: "      && isExternalLink) {" },
        { t: "    Linking.canOpenURL(event.url).then(…);" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  return true;", m: "add" },
        { t: "}" },
      ],
      cap: "iOS 에서는 회원이 누른 이동(click)만 바깥으로 보내고, 나머지 요청은 마지막 줄에서 WebView 에 맡겨요.",
    },
    {
      t: "p",
      c: "이 조건으로 리포트에 넣은 유튜브 iframe 은 iOS 에서도 리포트 안에서 열려요. iframe 을 불러오는 요청은 click 이 아니라서 마지막 줄까지 내려가요.",
    },
    { t: "h2", c: "영상 태그를 iframe 으로" },
    {
      t: "p",
      c: "에디터에 유튜브 주소를 넣으면 CKEditor 는 영상 대신 oembed 태그에 주소만 남겨요. 미리보기는 편집 화면에서만 그리고, 브라우저는 oembed 를 그리지 않아요. 그래서 앱은 리포트를 받자마자 oembed 태그를 찾아 유튜브 iframe 으로 바꿔요. 유튜브는 watch 페이지를 다른 사이트의 iframe 안에 띄우지 않고, iframe 에 넣을 주소로 /embed/ 를 따로 줘요. 그래서 watch 주소는 /embed/ 주소로 바꿔 넣어요. 이제 회원은 리포트 안에서 영상을 재생해요. WebView 데모의 ‘영상’ 스위치가 이 변환이에요.",
    },
    { t: "p", c: "여기까지 만든 규칙과 스크립트, 영상 변환은 운동 상세 화면에도 똑같이 필요했어요." },

    { t: "act", n: 4, title: "공용 파일 한 곳을 고치면 두 화면이 같이 바뀌어요", log: "운동 상세 화면도 에디터가 쓴 HTML 을 띄워요. 같은 코드를 두 벌 두지 않고 공용 파일로 옮겼어요." },
    { t: "h2", c: "리포트를 감싸는 HTML 문서" },
    {
      t: "p",
      c: "앱은 서버가 준 리포트 HTML 을 그대로 띄우지 않아요. 앱이 만든 HTML 문서의 body 에 넣고, head 의 style 에 앞의 규칙을 넣어 WebView 에 넘겨요. 공용 규칙은 LayoutTheme.js 의 commonEditorStyle 이라는 문자열이고, 스크롤 위치를 앱에 알리는 스크립트는 commonJsScript 예요. 앱은 이 스크립트가 보낸 위치를 보고 ‘맨 위로’ 버튼을 띄워요.",
    },
    {
      t: "code",
      title: "ReportDetailScreen.jsx",
      src: "HTML_FORMAT",
      lines: [
        { t: "const HTML_FORMAT = `<!DOCTYPE html>" },
        { t: "<html lang=\"ko\">" },
        { t: "<head>" },
        { t: "  <style>" },
        { t: "    ${commonEditorStyle}", m: "hit" },
        { t: "    .user-info { display:flex; … }" },
        { t: "    img { max-width:${MAX_WIDTH} width:100%; … }" },
        { t: "  </style>" },
        { t: "</head>" },
        { t: "<body>" },
        { t: "  <table class='user-info'> … </table>" },
        { t: "  <div style=\"max-width:${MAX_WIDTH}\">" },
        { t: "    ${reportContent?.body}", m: "hit" },
        { t: "  </div>" },
        { t: "  <script>${commonJsScript}</script>", m: "hit" },
        { t: "</body>" },
        { t: "</html>`;" },
        { t: "" },
        { t: "<WebView source={{ html: HTML_FORMAT }} … />" },
      ],
      cap: "서버가 준 리포트는 가운데 div 에 들어가고, head 의 공용 규칙과 body 끝의 스크립트는 LayoutTheme.js 에서 와요.",
    },
    { t: "h2", c: "두 벌이던 규칙과 스크립트" },
    {
      t: "p",
      c: "운동 상세 화면도 에디터가 쓴 운동 설명 HTML 을 WebView 로 띄워요. 처음에는 두 화면이 HTML 문서와 style 을 각자 만들어서, 같은 규칙이 두 화면에 따로 적혀 있었어요. 영상 변환 코드와 스크롤 스크립트도 마찬가지였어요. 이 구조에서는 한쪽을 고치면 다른 쪽은 예전 규칙으로 남아요. 그래서 형광펜 색, 에디터 표의 너비, figure 여백 같은 규칙과 스크롤 스크립트는 LayoutTheme.js 로, 영상 변환은 utilities/video.js 로 옮기고, 두 화면은 가져다 쓰게 했어요.",
    },
    {
      t: "demo",
      wide: true,
      el: (
        <StepTimeline
          lanes={["리포트 화면", "운동 상세 화면", "LayoutTheme.js"]}
          steps={EDITOR_STEPS}
          note="점 하나가 그 파일을 고친 커밋 하나예요. 단계를 누르면 그때 각 파일에 있던 코드가 보여요."
        />
      ),
    },
    {
      t: "p",
      c: "다섯 번째 단계에서는 에디터의 표를 가운데에 두는 규칙 한 줄을 공용 파일에만 넣었어요. 화면 파일은 고치지 않았는데, 회원이 보는 리포트와 운동 상세의 표가 함께 가운데로 왔어요. 지금 두 화면은 같은 공용 규칙과 스크립트, 영상 변환 함수로 에디터 콘텐츠를 그려요. 에디터 기능에 맞춘 규칙이 더 필요하면 공용 파일에 한 줄을 더하고, 그 줄은 두 화면에 같이 들어가요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log, fit-doc-client", "본인 커밋 315 (모든 브랜치 전체 331), 이 글이 다루는 파일을 고친 커밋은 모두 본인 커밋"],
        ["경력기술서 v3.1, FitDoc", "개요, 기술적 난관, 해결 과정"],
        ["screens/ReportDetailScreen.jsx, screens/ExerciseDetailScreen.jsx", "HTML_FORMAT 으로 감싼 WebView, 회원 정보 표, onShouldStartLoadWithRequest"],
        ["themes/LayoutTheme.js", "commonEditorStyle, commonJsScript"],
        ["utilities/video.js", "videoConvert (oembed 를 iframe 으로, /watch?v= 를 /embed/ 로)"],
        ["커밋 d33a53c (2022-12-26), 4998b7c (2023-01-06), 23933d5 (2023-01-16)", "table 선택자 규칙, 에디터 클래스로 고른 표, user-info 와 :not 으로 나눈 표"],
        ["ckeditor5-table, src/tablecolumnresize/converters.js (로컬 41.2.0)", "ck-table-resized 는 colgroup 이 있는 표, 곧 열 너비를 바꾼 표에만 붙음"],
        ["커밋 824edd6 (2023-02-03)", "사진 규칙 max-width 와 width:100%"],
        ["커밋 d9e1824 (2023-02-02)", ".marker-* 네 색 (CKEditor 기본값과 같은 값)"],
        ["커밋 47aa751, 708055d (2023-01-27)", "링크 이동 처리, iOS 의 navigationType 과 마지막 return true"],
        ["react-native-webview 11.23.0, lib/WebView.ios.js", "startLoadWithResult(!!shouldStart)"],
        ["커밋 917788f (2023-01-30), 31b08a6 (2023-02-02), 5568ed3 (2023-02-17)", "oembed 를 iframe 으로, watch 를 embed 로, videoConvert"],
        ["커밋 539ed72 (2022-12-26)에서 3772b18 (2023-02-16)까지", "두 화면의 사본이 commonEditorStyle, commonJsScript 로 옮겨 간 순서, 공용 파일에만 넣은 .table 규칙"],
        ["ckeditor5-highlight, ckeditor5-table, ckeditor5-image, theme", "콘텐츠 스타일 값과 .ck-content 범위 (형광펜 색, 표 테두리, 사진 max-width)"],
      ],
    },
  ],
  omitted: [
    "관리자 웹과 CKEditor 설정: 본인 저장소에 없음. 이 글은 회원 앱 쪽만 다룸",
    "사진 규칙을 고친 과정(958750f, 1686b58, 80cb447, 9789f5a, 824edd6): 따옴표 친 '100%', width 두 번 같은 중간 버전은 빼고 최종 규칙만 둠",
    "table .ck-table-resized 선택자(c217d7c 부터 마지막 커밋까지): 가운데 공백 때문에 어떤 요소에도 걸리지 않음. 표의 너비와 테두리는 table:not(.user-info) 와 td:not(…) 가 그림",
    "두 화면에 불러온 CKEditor 5 스크립트(faf7b2a): 리포트를 감싼 div 에 ck-content 가 없어 콘텐츠 스타일이 적용되지 않음",
    "videoConvert 는 youtu.be 짧은 주소를 /embed/ 로 바꾸지 못함. 이 경우를 보여 주던 VideoConvertDemo 는 본문에서 뺌",
    "두 화면의 img, td, iframe 규칙은 공용 파일이 아니라 각 화면의 HTML_FORMAT 에 같은 내용으로 적혀 있음",
    "인앱 결제, Safe Area: 경력기술서의 다른 과제라 이 글에서 뺌",
  ],
};
