// FitDoc (경력기술서 v3.1 "Ficdoc"). Every fact below comes from fit-doc-client, own commits only (git log %an):
// screens/ReportDetailScreen.jsx (HTML_FORMAT → <WebView source={{ html }}>, onShouldStartLoadWithRequest),
// themes/LayoutTheme.js (commonEditorStyle, commonJsScript), utilities/video.js (videoConvert).
// Member-info table vs editor table: d33a53c (12-26, `table { display:flex }`) → c217d7c (01-12, `.user-info`) →
// 23933d5 (01-16, `td:not(.label , .user-info, .content)`, `table:not(.user-info)`).
// Links: 47aa751 (01-27 14:22) → 708055d (01-27 18:19). Video: 917788f (01-30) · 31b08a6 (02-02) · 5568ed3 (02-17).
// Image rule: 958750f (01-02 11:09 `.image.image_resized img { width:'100%' }`) → 1686b58 (01-02 18:46 `figure img`, max-width)
// → 80cb447 (01-31 `img`, width twice) → 9789f5a (02-03 12:42) → 824edd6 (02-03 16:41 max-width:${MAX_WIDTH}). Markers: d9e1824 (02-02).
// `table .ck-table-resized` (from c217d7c to HEAD) matches nothing: CKEditor 5 adds ck-table-resized to the <table>
// itself (ckeditor5-table src/tablecolumnresize/converters.js, downcastTableResizedClass). The HTML samples are fictional.
import type { Episode } from "./EpisodeCase";
import { WebViewDemo } from "./fitdocDemo";
import { EditorDemo } from "./fitdocEditor";
import { VideoConvertDemo } from "./fitdocVideo";
import { Timeline, type TimelineDay } from "./timeline";

// fit-doc-client, commits that touched screens/ReportDetailScreen.jsx, screens/ExerciseDetailScreen.jsx and themes/LayoutTheme.js:
// 539ed72 d33a53c faf6c87 (12-26) · 80cb447 (01-31) · 824edd6 9789f5a 33ba1ed (02-03) · 836e1b0 (02-13) · 3772b18 (02-16) · 5568ed3 (02-17)
const EDITOR_DAYS: TimelineDay[] = [
  {
    d: "12/26", n: [3, 1, 0], title: "두 화면을 WebView 로 바꿨어요",
    body: "리포트와 운동 내용을 앱 컴포넌트로 그리던 코드를 지우고, 서버가 준 HTML 을 WebView 에 띄웠어요. 두 화면은 HTML 문서와 그 안의 style 을 각자 만들었어요.",
    msgs: [["웹뷰 추가", "테이블 추가", "콘솔제거"], ["웹뷰 추가"], null],
    vals: ["<style> 리포트 화면의 규칙 </style>", "<style> 운동 화면의 규칙 </style>", null],
    verdict: { same: false, text: "두 화면의 스타일은 서로 다른 문자열이에요." },
  },
  {
    d: "1/31", n: [1, 1, 1], title: "공용 스타일이 생겼지만, 사본도 남았어요", play: true,
    body: "영상 기능을 넣던 날, LayoutTheme.js 에 commonEditorStyle 40줄을 만들었어요. 두 화면은 아직 이 값을 가져오지 않고 각자의 사본을 썼어요.",
    msgs: [["리포트동영상 추가"], ["리포트동영상 추가"], ["리포트동영상 추가"]],
    vals: ["figure { margin-inline-start: 0px; … }  /* 사본 */", "figure { margin-inline-start: 0px; … }  /* 사본 */", "export const commonEditorStyle = `…`"],
    verdict: { same: false, text: "같은 규칙이 세 곳에 따로 있어요." },
  },
  {
    d: "2/3", n: [3, 3, 1], title: "두 화면이 사본을 지우고 공용 스타일을 넣었어요", play: true,
    body: "두 화면의 style 안에 있던 규칙을 지우고 commonEditorStyle 을 넣었어요. 형광펜 네 가지 색과 회원 정보 표의 칸 규칙도 공용 파일로 옮겼고, 공용 파일의 table 규칙은 table:not(.user-info) 로 바꿨어요.",
    msgs: [["웹뷰 수정", "노션 웹뷰 이슈 수정", "노션 이슈 수정"], ["웹뷰 수정", "노션 웹뷰 이슈 수정", "노션 이슈 수정"], ["웹뷰 수정"]],
    vals: [`\${commonEditorStyle}`, `\${commonEditorStyle}`, ".marker-green { … } .marker-blue { … }"],
    verdict: { same: true, text: "두 화면이 같은 스타일 문자열을 넣어요." },
  },
  {
    d: "2/13", n: [1, 1, 1], title: "스크롤 스크립트도 공용으로 옮겼어요", play: true,
    body: "스크롤 위치를 앱에 알리는 스크립트가 두 화면에 똑같이 적혀 있었어요. LayoutTheme.js 의 commonJsScript 하나로 옮겼어요.",
    msgs: [["코드 리펙토링"], ["코드 리펙토링"], ["코드 리펙토링"]],
    vals: [`\${commonJsScript}`, `\${commonJsScript}`, "export const commonJsScript = `…`"],
    verdict: { same: true, text: "스크립트도 한 곳에서 가져와요." },
  },
  {
    d: "2/16", n: [0, 0, 1], title: "공용 파일에 한 줄을 더했어요",
    body: "에디터 표를 가운데에 두는 규칙을 LayoutTheme.js 에만 넣었어요. 화면 파일은 고치지 않았지만, 리포트와 운동 상세의 표가 함께 가운데로 와요.",
    msgs: [null, null, ["에디터 수정"]],
    vals: [null, null, ".table { margin: auto; }"],
    verdict: { same: true, text: "한 번 고치면 두 화면에 같이 들어가요." },
  },
  {
    d: "2/17", n: [1, 1, 0], title: "영상 변환 코드를 함수 하나로 모았어요", play: true,
    body: "에디터의 oembed 태그를 유튜브 iframe 으로 바꾸는 코드도 두 화면에 따로 있었어요. utilities/video.js 의 videoConvert 로 옮기고, 두 화면은 이 함수를 불러요.",
    msgs: [["웹뷰 비디오 삽입 코드 수정"], ["웹뷰 비디오 삽입 코드 수정"], null],
    vals: ["videoConvert(match, body)", "videoConvert(match, body)", null],
    verdict: { same: true, text: "두 화면이 같은 함수로 영상을 바꿔요." },
  },
];

export const fitdoc: Episode = {
  slug: "fitdoc",
  company: "허그소프트",
  name: "FitDoc",
  period: "2022.10.17 – 2023.03.02 · 2023.10.11 – 2023.12.12",
  title: ["에디터는 표를 저장했고,", "CSS 는 저장하지 않았다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["React", "React Native", "react-native-webview", "인앱 결제", "CKEditor 5", "react-query", "FullCalendar"],
  intro: [
    "관리자 웹의 에디터에서는 칸마다 테두리가 있던 표가, 회원 앱에서는 테두리 없이 글자만 늘어서 나왔어요.",
    "FitDoc 은 운동관리사(핏닥터)가 방문 진단을 하고 개인 맞춤 운동 처방전(운동 리포트)을 쓰면, 회원이 앱에서 그 리포트를 받아 보는 서비스예요. 저는 회원용 React Native 앱의 프론트엔드를 혼자 맡았고, 2023년에는 웹 어드민 3종(슈퍼, 기업, 의사)도 만들었어요.",
    "핏닥터는 리포트를 별도의 관리자 웹에서 CKEditor 5 로 썼고, 회원 앱은 그 HTML 을 받아 WebView 로 띄웠어요. 같은 HTML 이 앱에서는 이렇게 보였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "에디터에서 쓴 리포트가 앱에서 다르게 보였어요", log: "같은 HTML 인데 관리자 웹의 에디터에서는 멀쩡했고, 회원 앱에서는 다섯 군데가 달랐어요." },
    { t: "demo", wide: true, el: <WebViewDemo /> },
    { t: "h2", c: "에디터 안에서는 멀쩡했던 이유" },
    {
      t: "p",
      c: (
        <>
          CKEditor 5 는 편집 화면에 자기 스타일시트를 함께 불러와요. 그래서 관리자 웹에서는 표 테두리와 형광펜 색이 제대로 보였어요. 하지만 앱으로 넘어가는 건{" "}
          <b>HTML 문자열뿐</b>이었어요. 클래스 이름은 남아 있는데, 그 클래스를 꾸미던 CSS 는 따라오지 않았어요. 여기에 앱이 회원 정보 표를 그리려고 쓴 CSS 가
          에디터의 표에도 걸렸어요.
        </>
      ),
    },
    {
      t: "causes",
      items: [
        "에디터가 만든 HTML 은 에디터의 콘텐츠 스타일시트를 전제로 해요. WebView 에는 그 스타일시트가 없었어요.",
        "앱이 회원 정보 표에 쓴 table 규칙이 에디터가 만든 표에도 걸렸어요.",
        "영상은 oembed 라는 태그에 주소만 담겨 저장돼요. 브라우저는 이 태그를 그리지 않아요.",
      ],
    },

    { t: "act", n: 2, title: "에디터는 클래스 이름만 저장했어요", log: "CKEditor 가 무엇을 저장하는지 확인했고, 앱의 CSS 가 그 HTML 에 어떻게 걸리는지도 봤어요." },
    { t: "h2", c: "저장되는 것과 저장되지 않는 것" },
    {
      t: "p",
      c: "CKEditor 5 는 ‘편집 화면 스타일’과 ‘콘텐츠 스타일’을 나눠서 다뤄요. 표 테두리나 형광펜 색 같은 콘텐츠 스타일은 에디터가 편집 화면에 붙여 줄 뿐, 저장되는 HTML 에는 들어가지 않아요. 공식 문서도 에디터 밖에서 콘텐츠를 보여 줄 때는 콘텐츠 스타일시트를 따로 가져다 쓰라고 안내해요. HTML 에 남는 건 클래스 이름과 사용자가 직접 바꾼 값이에요. 그래서 앱은 에디터 기능마다 짝이 되는 규칙을 하나씩 넣어야 했어요.",
    },
    { t: "demo", wide: true, el: <EditorDemo /> },
    {
      t: "p",
      c: "짝 가운데 형광펜이 가장 단순했어요. 2월 2일에 에디터의 기본 색 네 가지를 같은 값으로 옮겼고, 초록 형광펜의 #62F962 는 CKEditor 의 hsl(120, 93%, 68%) 와 같은 색이에요. 표와 사진은 한 번에 끝나지 않았어요.",
    },
    { t: "h2", c: "table 선택자에 준 display:flex" },
    {
      t: "p",
      c: "12월 26일, 리포트 맨 위에 회원 정보 표를 앱이 HTML 로 그려 넣었어요. 이름과 생년월일부터 단체명까지 일곱 줄이에요. 이 표를 꾸미려고 table 선택자에 display:flex 를 줬는데, 같은 문서에 들어간 에디터의 표도 table 이라 같은 규칙을 받았어요. 에디터의 표는 표 레이아웃 대신 flex 상자로 그려졌어요. WebView 데모에서 ‘처음’ 화면의 표가 이 상태예요.",
    },
    {
      t: "code",
      title: "screens/ReportDetailScreen.jsx · style",
      src: "12월 26일 → 1월 16일",
      lines: [
        { t: "table{", m: "del" },
        { t: ".user-info{", m: "add" },
        { t: "  display:flex;" },
        { t: "  font-size:14px;" },
        { t: "}" },
        { t: "table, th,", m: "add" },
        { t: "td:not(.label , .user-info, .content) {", m: "add" },
        { t: "  border: 1px solid #F2F2F2;", m: "add" },
        { t: "  border-collapse: collapse;", m: "add" },
        { t: "}", m: "add" },
        { t: "table:not(.user-info) {", m: "add" },
        { t: "  width: 100%;", m: "add" },
        { t: "}", m: "add" },
      ],
      cap: "12월 26일의 table 규칙을 1월 12일에 user-info 클래스로 옮겼어요. 1월 16일에는 에디터 표의 칸에 테두리를 주고, 회원 정보 표가 아닌 표를 화면 너비에 맞추는 규칙을 더했어요.",
    },
    { t: "p", c: "회원 정보 표의 칸에는 label 과 content 클래스가 붙어 있어서, td:not(…) 는 에디터 표의 칸에만 테두리를 줘요. WebView 데모의 ‘표’ 스위치가 이 변화예요." },
    { t: "h2", c: "네 번 바뀐 사진 규칙" },
    {
      t: "p",
      c: "에디터는 사진을 원래 크기로 저장하고, 화면 너비에 맞추는 max-width:100% 는 콘텐츠 스타일시트에 둬요. 앱에는 이 규칙이 없어서 화면보다 넓은 사진이 화면 밖으로 넘어갔어요. 앱의 사진 규칙은 1월 2일에 처음 적은 뒤 2월 3일까지 네 번 바뀌었어요.",
    },
    {
      t: "code",
      title: "screens/ReportDetailScreen.jsx · style",
      src: "1월 2일 → 2월 3일",
      lines: [
        { t: "/* 1월 2일 11:09 */" },
        { t: ".image.image_resized img {" },
        { t: "  width: '100%';", m: "bad" },
        { t: "}" },
        { t: "/* 1월 2일 18:46 */" },
        { t: "figure img {" },
        { t: "  width: '100%';", m: "bad" },
        { t: "  max-width: ${DISPLAYWIDTH - 60}px;" },
        { t: "  object-fit: contain;" },
        { t: "}" },
        { t: "/* 1월 31일 */" },
        { t: "img {" },
        { t: "  width: 100%;", m: "bad" },
        { t: "  width: ${DISPLAYWIDTH - 60}px;" },
        { t: "  object-fit: contain;" },
        { t: "}" },
        { t: "/* 2월 3일 12:42 */" },
        { t: "img {" },
        { t: "  width: 100%;" },
        { t: "  object-fit: contain;" },
        { t: "}" },
        { t: "/* 2월 3일 16:41 */" },
        { t: "img {" },
        { t: "  max-width: ${MAX_WIDTH}", m: "hit" },
        { t: "  width: 100%;", m: "hit" },
        { t: "  object-fit: contain;" },
        { t: "}" },
      ],
      cap: "빨간 줄은 브라우저가 쓰지 않은 선언이에요. layouts.padding * 3 은 60 으로 줄여 적었고, MAX_WIDTH 는 끝의 세미콜론까지 든 문자열이라 그 줄에는 ; 가 없어요.",
    },
    {
      t: "p",
      c: "1월 2일 오전의 규칙은 크기를 줄인 사진(image_resized)에만 걸렸어요. 게다가 따옴표로 감싼 '100%' 는 CSS 값이 아니라서, 브라우저는 이 선언을 버려요. 같은 날 저녁에 규칙을 모든 사진으로 넓히고 max-width 를 더하자 사진이 화면 안으로 들어왔어요. width 는 이때도 따옴표 때문에 쓰이지 않았어요.",
    },
    {
      t: "p",
      c: "1월 31일에 따옴표를 뺐지만 width 를 두 번 적어서, 뒤의 고정 너비가 앞의 100% 를 덮었어요. 그래서 작은 사진도 화면 너비만큼 늘어났어요. 2월 3일 낮에 고정 너비를 지우고, 같은 날 오후에 max-width 와 width:100% 로 정리했어요. 에디터 데모의 ‘사진’ 줄이 이 마지막 규칙이에요.",
    },

    { t: "act", n: 3, title: "링크와 영상은 CSS 로 해결되지 않았어요", log: "리포트 안의 링크와 유튜브 영상은 앱이 코드로 처리해야 했어요." },
    { t: "h2", c: "링크 이동을 앱이 먼저 받는 함수" },
    {
      t: "p",
      c: "WebView 안에서 링크를 누르면 WebView 가 그 페이지로 넘어가요. 리포트는 서버 주소가 아니라 앱이 만든 HTML 문자열이고, 리포트 화면에는 WebView 의 이전 페이지로 돌아가는 코드가 없었어요. 링크를 누른 회원은 화면을 닫았다가 다시 열어야 리포트를 볼 수 있었어요. 1월 27일 오후에 onShouldStartLoadWithRequest 를 넣어, WebView 가 이동하기 전에 앱이 요청을 먼저 받게 했어요. 같은 날 저녁에 한 번 더 고쳤어요.",
    },
    {
      t: "diff",
      title: "screens/ReportDetailScreen.jsx · onShouldStartLoadWithRequest",
      labels: ["1월 27일 14:22", "같은 날 18:19"],
      before: [
        { t: "event => {" },
        { t: "  if (event.url.startsWith(" },
        { t: "      'about:blank#blocked')) {" },
        { t: "    setToastContent('잘못된 링크…');" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  if (event.url.startsWith('http')) {" },
        { t: "    Linking.openURL(event.url);" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "}" },
      ],
      after: [
        { t: "event => {" },
        { t: "  const wrongUrl = event.url.startsWith(" },
        { t: "    'about:blank#blocked');" },
        { t: "  const isExternalLink =", m: "hit" },
        { t: "    Platform.OS === 'ios'", m: "hit" },
        { t: "      ? event.navigationType === 'click'", m: "hit" },
        { t: "      : true;", m: "hit" },
        { t: "  if (" },
        { t: "    (Platform.OS == 'android'" },
        { t: "      && wrongUrl) ||" },
        { t: "    (isExternalLink" },
        { t: "      && event.url.slice(0, 4) !== 'http')" },
        { t: "  ) {" },
        { t: "    setToastContent('잘못된 링크…');" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  if (event.url.slice(0, 4) === 'http'" },
        { t: "      && isExternalLink) {" },
        { t: "    Linking.canOpenURL(event.url)" },
        { t: "      .then(… Linking.openURL(event.url));" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  return true;", m: "add" },
        { t: "}" },
      ],
      cap: "토스트 문구와 canOpenURL 의 then, catch 블록은 줄여 적었고, 긴 조건은 줄을 나눠 적었어요.",
    },
    {
      t: "p",
      c: "저녁 버전은 플랫폼을 나눠요. iOS 는 이동마다 navigationType 을 알려 주고, 회원이 링크를 누른 이동은 'click' 이에요. 그래서 iOS 에서는 click 일 때만 바깥으로 보내요. 안드로이드는 이 값을 주지 않아서, 안드로이드 쪽 조건은 모든 이동을 회원이 누른 이동으로 봐요. http 주소는 Linking 으로 시스템 브라우저에 넘기고, http 가 아닌 주소와 안드로이드가 막은 이동(about:blank#blocked)은 ‘잘못된 링크입니다 관리자에게 문의해주세요.’ 토스트로 알려요.",
    },
    {
      t: "p",
      c: "오후 버전은 두 경우가 아니면 아무 값도 돌려주지 않았어요. 저녁 버전은 마지막에 return true 를 둬서, 앱이 판단할 필요가 없는 요청은 WebView 가 그대로 열어요. iOS 는 iframe 을 불러올 때도 이 함수를 부르는데, 이때 navigationType 은 click 이 아니에요. 사흘 뒤 리포트에 들어온 유튜브 iframe 이 시스템 브라우저로 넘어가지 않고 리포트 안에서 열리는 것도 이 조건 덕분이에요.",
    },
    { t: "h2", c: "oembed 를 iframe 으로 바꾸는 함수" },
    {
      t: "p",
      c: "에디터에 유튜브 주소를 넣으면 CKEditor 는 영상을 저장하지 않고 oembed 태그에 주소만 남겨요. 1월 30일, 리포트를 받으면 oembed 태그를 찾아 iframe 으로 바꾸는 코드를 넣었어요. 그런데 유튜브는 watch 페이지를 다른 사이트의 iframe 안에 띄우지 않고, iframe 에 넣을 주소로 /embed/ 를 따로 줘요. 2월 2일에 watch 주소를 /embed/ 주소로 바꾸는 줄을 더했고, 2월 17일에 두 화면에 있던 이 코드를 utilities/video.js 의 videoConvert 하나로 모았어요.",
    },
    { t: "demo", wide: true, el: <VideoConvertDemo /> },
    {
      t: "p",
      c: "데모의 세 번째 주소처럼, 이 함수는 youtu.be 짧은 주소를 바꾸지 못해요. 조건이 ‘youtube’ 라는 글자를 찾는데, youtu.be 에는 그 글자가 없어요. 유튜브의 공유 버튼이 주는 주소가 youtu.be 형식이라, 핏닥터가 공유 버튼으로 주소를 복사해 넣으면 영상 칸이 비어요.",
    },

    { t: "act", n: 4, title: "리포트를 감싸는 문서를 두 화면이 같이 쓰게 했어요", log: "앱이 만든 HTML 문서에 스타일을 넣어 리포트를 감싸고, 운동 상세 화면도 같은 코드를 쓰게 했어요." },
    { t: "h2", c: "리포트를 감싸는 HTML 문서" },
    {
      t: "p",
      c: "앱은 서버가 준 리포트 HTML 을 그대로 띄우지 않아요. 앱이 만든 HTML 문서의 body 에 넣고, head 의 style 에 규칙을 넣어 WebView 에 넘겨요. 규칙은 처음에 리포트 화면 안에 적었어요. 1월 31일에 LayoutTheme.js 에 commonEditorStyle 이라는 문자열을 만들었고, 2월 3일부터 리포트 화면이 이 문자열을 넣어요. 에디터가 만드는 figure, 표, 형광펜 규칙과 회원 정보 표의 칸 규칙이 이 문자열에 같이 들어 있어요.",
    },
    {
      t: "code",
      title: "screens/ReportDetailScreen.jsx · HTML_FORMAT",
      src: "fit-doc-client",
      lines: [
        { t: "const HTML_FORMAT = `<!DOCTYPE html>" },
        { t: "<html lang=\"ko\">" },
        { t: "<head>" },
        { t: "  <style>" },
        { t: "    ${commonEditorStyle}", m: "hit" },
        { t: "    .user-info { display:flex; … }" },
        { t: "  </style>" },
        { t: "</head>" },
        { t: "<body>" },
        { t: "  <table class='user-info'> … </table>" },
        { t: "  <div style=\"max-width:${MAX_WIDTH}\">" },
        { t: "    ${reportContent?.body}", m: "hit" },
        { t: "  </div>" },
        { t: "  <script>${commonJsScript}</script>" },
        { t: "</body>" },
        { t: "</html>`;" },
        { t: "" },
        { t: "<WebView source={{ html: HTML_FORMAT }} />" },
      ],
      cap: "서버가 준 리포트 HTML 은 가운데 div 에 들어가요. 스타일과 스크립트는 리포트를 띄울 때마다 앱이 붙이고, 그 위의 회원 정보 표는 앱이 직접 그려요.",
    },
    { t: "h2", c: "두 화면이 같이 쓰는 코드" },
    {
      t: "p",
      c: "운동 상세 화면도 에디터가 쓴 HTML 을 WebView 로 띄워요. WebView 로 바꾼 12월 26일부터 리포트의 스크롤은 WebView 안에서 일어나요. 그래서 ‘맨 위로’ 버튼을 띄울 스크롤 위치는 WebView 안의 스크립트가 postMessage 로 앱에 보내고, 버튼을 누르면 앱이 injectJavaScript 로 WebView 를 맨 위로 올려요. 스타일과 이 스크립트, 영상 변환 코드가 처음에는 두 화면에 따로 있었어요. 아래는 그 사본이 공용 파일로 옮겨 간 날들이에요.",
    },
    {
      t: "demo",
      wide: true,
      el: (
        <Timeline
          lanes={["리포트 화면", "운동 상세 화면", "LayoutTheme.js"]}
          days={EDITOR_DAYS}
          note="세 파일을 고친 커밋만 셌어요. 제목은 앞의 브랜치 표시를 떼고 적었고, 코드는 줄여 적었어요."
        />
      ),
    },
    { t: "p", c: "이렇게 해서 관리자 웹의 에디터에서 쓴 표와 사진이 앱 화면 안에 들어오고, 형광펜 색과 영상도 보이게 됐어요. 앞의 WebView 데모에서 스위치를 모두 켠 화면이 이 상태예요." },

    { t: "h2", c: "한 번도 적용되지 않은 규칙" },
    {
      t: "p",
      c: "에디터 데모의 ‘앱에 넣은 규칙’ 줄처럼, 에디터에서 켠 기능마다 앱 쪽에 짝이 되는 규칙이 있어요. 에디터 설정은 관리자 웹 쪽에 있고, 제가 쓴 건 앱 저장소의 이 규칙들이에요.",
    },
    {
      t: "p",
      c: "남은 약점은 이 짝이 실제로 걸리는지 확인하는 코드가 없다는 점이에요. 사진 규칙의 따옴표 친 '100%' 는 한 달 가까이 어떤 사진에도 쓰이지 않다가 1월 31일에 고쳐졌어요. commonEditorStyle 의 table .ck-table-resized 는 끝까지 남았어요. CKEditor 는 ck-table-resized 클래스를 table 요소에 직접 붙여요. 그런데 이 선택자는 가운데 공백 때문에 table 안에 있는 다른 요소를 찾아서, 맞는 요소가 하나도 없어요. 1월 12일 전에는 .ck-table-resized 로 바르게 적혀 있었고, 그날 앞에 table 을 붙이면서 공백이 들어갔어요. 표는 다른 두 규칙 덕분에 제대로 보였기 때문에, 이 규칙은 앱 저장소의 마지막 커밋까지 남았어요.",
    },
    {
      t: "code",
      title: "themes/LayoutTheme.js · commonEditorStyle",
      src: "fit-doc-client",
      lines: [
        { t: "table .ck-table-resized{", m: "bad" },
        { t: "  max-width:100%;" },
        { t: "  border: 1px solid #E0E0E0;" },
        { t: "}" },
        { t: "" },
        { t: "<!-- CKEditor 가 저장한 HTML -->" },
        { t: "<table class=\"ck-table-resized\">", m: "hit" },
      ],
      cap: "공백이 있는 선택자는 table 안쪽에서 .ck-table-resized 를 찾아요. 이 클래스는 table 자신에게 붙어 있어요.",
    },
    {
      t: "p",
      c: "다시 만든다면 리포트 HTML 몇 개를 실제로 띄워서, commonEditorStyle 의 규칙마다 걸리는 요소가 몇 개인지 세는 검사부터 둘 거예요. 이 검사는 걸리는 요소가 0개인 규칙으로 table .ck-table-resized 를 바로 보여 줘요. 같은 자리에서 브라우저가 읽어 들인 규칙을 원문과 맞춰 보면, 버려진 '100%' 같은 선언도 나와요. 리포트에 나온 클래스 가운데 규칙이 없는 것도 같은 검사로 찾을 수 있어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · fit-doc-client", "본인 커밋 315 (2022-10 – 2023-03)"],
        ["경력기술서 v3.1 · FitDoc", "개요 · 기술적 난관 · 해결 과정"],
        ["fit-doc-client · screens/ReportDetailScreen.jsx", "HTML_FORMAT → WebView · onShouldStartLoadWithRequest"],
        ["fit-doc-client · themes/LayoutTheme.js", "commonEditorStyle · commonJsScript"],
        ["fit-doc-client · utilities/video.js", "videoConvert (oembed → iframe, watch → embed)"],
        ["커밋 d33a53c (2022-12-26) · c217d7c (2023-01-12) · 23933d5 (2023-01-16)", "table { display:flex } → .user-info · td:not(…) · table:not(.user-info)"],
        ["커밋 958750f · 1686b58 (2023-01-02) · 80cb447 (2023-01-31) · 9789f5a · 824edd6 (2023-02-03)", "사진 규칙의 다섯 버전"],
        ["커밋 d9e1824 (2023-02-02)", ".marker-* 네 색 (CKEditor 기본값과 같은 값)"],
        ["ckeditor5-highlight · ckeditor5-table · ckeditor5-image · theme", "콘텐츠 스타일 값 (형광펜 색, 표 테두리, 사진 max-width)"],
        ["커밋 47aa751 · 708055d (2023-01-27)", "링크 이동 처리 오후 버전 · 저녁 버전"],
        ["커밋 917788f (2023-01-30) · 31b08a6 (2023-02-02) · 5568ed3 (2023-02-17)", "oembed → iframe · /watch?v= → /embed/ · videoConvert"],
        ["git log · ReportDetailScreen.jsx · ExerciseDetailScreen.jsx · LayoutTheme.js (2022-12-26 – 2023-02-17)", "두 화면의 사본 → commonEditorStyle · commonJsScript · videoConvert"],
        ["ckeditor5-table · tablecolumnresize/converters.js", "ck-table-resized 클래스는 table 요소에 붙음"],
      ],
    },
  ],
};
