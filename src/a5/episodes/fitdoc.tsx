// FitDoc (경력기술서 v3.1 "Ficdoc"). Every fact below comes from fit-doc-client, own commits only (git log %an, 314 of 330):
// screens/ReportDetailScreen.jsx (HTML_FORMAT → <WebView source={{ html }}>, onShouldStartLoadWithRequest),
// themes/LayoutTheme.js (commonEditorStyle, commonJsScript), utilities/video.js (videoConvert).
// The admin web that holds the editor is in none of the user's repos, so the page claims only the app side.
// Member-info table vs editor table: d33a53c (12-26, `table { display:flex }`) → 4998b7c (01-06, `.ck-table-resized { width:100% }`)
// → c217d7c (01-12, `.user-info`, `table .ck-table-resized`) → 23933d5 (01-16, `td:not(.label , .user-info, .content)`, `table:not(.user-info)`).
// Image rule: 958750f (01-02 11:09 `.image.image_resized img { width:'100%' }`) → 1686b58 (01-02 18:46 `figure img`, max-width)
// → 80cb447 (01-31 `img`, width twice, max-width dropped) → 9789f5a (02-03 12:42) → 824edd6 (02-03 16:41 max-width:${MAX_WIDTH}).
// Markers: d9e1824 (02-02, the same values as CKEditor's hsl defaults). Links: 47aa751 (01-27 14:22) → 708055d (01-27 18:19);
// react-native-webview 11.23.0 passes the handler's value to iOS as `!!shouldStart` (lib/WebView.ios.js), and iOS asks for every
// frame (apple/RNCWebView.m decidePolicyForNavigationAction, isTopFrame). Video: 917788f (01-30) · 31b08a6 (02-02) · 5568ed3 (02-17).
// CKEditor script in both WebViews: faf7b2a (02-08, cdn ckeditor5 36.0.1 classic). CKEditor content styles are all written under
// `.ck-content` (ckeditor5-table/theme/table.css, ckeditor5-highlight/theme/highlight.css, ckeditor5-image/theme/image.css) and
// the editable gets `ck-content` (ckeditor5-ui editableuiview.js); no fit-doc-client commit ever wrote `ck-content`.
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
    body: "영상 기능을 넣던 날, LayoutTheme.js 에 commonEditorStyle 을 만들었어요. 두 화면은 아직 이 값을 가져오지 않고 각자의 사본을 썼어요.",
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
  title: ["에디터는 클래스 이름을 저장했고,", "스타일시트는 저장하지 않았다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["React", "React Native", "react-native-webview", "인앱 결제", "CKEditor 5", "react-query", "FullCalendar"],
  intro: [
    "관리자 웹의 에디터에서는 칸마다 테두리가 있던 표가, 회원 앱에서는 테두리 없이 글자만 늘어서 나왔어요.",
    "FitDoc 은 운동관리사(핏닥터)가 방문 진단을 하고 개인 맞춤 운동 처방전(운동 리포트)을 쓰면, 회원이 앱에서 그 리포트를 받아 보는 서비스예요. 핏닥터는 관리자 웹에서 CKEditor 5 로 리포트를 썼고, 회원 앱은 그 HTML 을 받아 WebView 로 띄웠어요. 저는 회원용 React Native 앱의 프론트엔드를 맡았고, 이 글의 코드는 모두 회원 앱 저장소에서 가져왔어요.",
    "같은 리포트 HTML 이 회원 앱에서는 이렇게 보였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "앱에서는 다섯 군데가 달랐어요", log: "12월 26일에 리포트 화면을 WebView 로 바꿨어요. 같은 HTML 인데 앱에서는 표, 사진, 형광펜, 여백, 영상이 에디터와 달랐어요." },
    { t: "demo", wide: true, el: <WebViewDemo /> },
    { t: "h2", c: "에디터 안에서는 멀쩡했던 이유" },
    {
      t: "p",
      c: (
        <>
          에디터의 편집 영역에는 ck-content 클래스가 붙어 있어요. CKEditor 5 는 표 테두리, 형광펜 색, 사진 너비 같은 규칙을 모두 .ck-content 아래에 적어 두고,
          편집 화면에 이 콘텐츠 스타일시트를 함께 불러와요. 그래서 관리자 웹에서는 표와 형광펜이 제대로 보였어요. 회원 앱이 받는 건 <b>HTML 문자열뿐</b>이에요.
          클래스 이름은 HTML 에 그대로 있지만, 그 이름을 꾸미는 스타일시트는 관리자 웹에만 있어요.
        </>
      ),
    },
    {
      t: "causes",
      items: [
        "에디터가 만든 HTML 은 콘텐츠 스타일시트가 있어야 제대로 보여요. WebView 에는 그 스타일시트가 없었어요.",
        "앱이 회원 정보 표에 쓴 table 규칙이 에디터가 만든 표에도 걸렸어요.",
        "영상은 oembed 태그에 주소만 담겨 저장돼요. 브라우저는 이 태그를 그리지 않아요.",
      ],
    },
    { t: "p", c: "세 원인 가운데 둘은 에디터가 HTML 에 무엇을 남기는지에서 나와요. 그래서 앱은 에디터 기능마다, HTML 에 남지 않는 규칙과 동작을 직접 넣어야 했어요." },

    { t: "act", n: 2, title: "에디터 기능마다 앱에 규칙을 하나씩 넣었어요", log: "형광펜 규칙은 한 번에 끝났고, 사진 규칙은 한 달 사이에 다섯 번 적었어요." },
    { t: "h2", c: "저장되는 것과 저장되지 않는 것" },
    {
      t: "p",
      c: "아래 에디터에서 기능을 하나 쓸 때마다 오른쪽 HTML 이 바뀌어요. 굵게 표시한 class, style, url 값이 서식을 담은 전부예요. 그 아래 세 칸에는 HTML 에 남지 않는 것과, 그래서 앱이 넣은 규칙을 적었어요.",
    },
    { t: "demo", wide: true, el: <EditorDemo /> },
    {
      t: "p",
      c: "형광펜은 규칙 하나로 끝났어요. 2월 2일에 에디터의 기본 색 네 가지를 같은 값으로 옮겼고, 초록 형광펜의 #62F962 는 CKEditor 의 hsl(120, 93%, 68%) 와 같은 색이에요. 표와 사진은 한 번에 끝나지 않았어요.",
    },
    { t: "h2", c: "table 선택자에 준 display:flex" },
    {
      t: "p",
      c: "12월 26일, 리포트 맨 위에 회원 정보 표를 앱이 HTML 로 그려 넣었어요. 이름과 생년월일부터 단체명까지 일곱 줄이에요. 이 표를 꾸미려고 table 선택자에 display:flex 를 줬는데, 같은 문서에 들어간 에디터의 표도 table 이라 같은 규칙을 받았어요. WebView 데모의 ‘처음’ 화면에서 표가 화면 너비를 채우지 못하고 좁게 그려진 게 이 규칙 때문이에요.",
    },
    {
      t: "code",
      title: "ReportDetailScreen.jsx",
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
      cap: "12월 26일의 table 규칙을 1월 12일에 user-info 클래스로 옮겼고, 1월 16일에 아래 두 규칙을 더했어요. 회원 정보 표의 나머지 선언은 줄여 적었어요.",
    },
    { t: "p", c: "회원 정보 표의 칸에는 label 과 content 클래스가 붙어 있어서, td:not(…) 는 에디터 표의 칸에만 테두리를 줘요. table:not(.user-info) 는 회원 정보 표가 아닌 표를 화면 너비에 맞춰요. WebView 데모의 ‘표’ 스위치가 이 변화예요." },
    { t: "h2", c: "다섯 번 적은 사진 규칙" },
    {
      t: "p",
      c: "에디터는 사진을 원래 크기로 저장하고, 화면 너비를 넘지 않게 하는 max-width:100% 는 콘텐츠 스타일시트에 둬요. 앱에는 이 규칙이 없어서 화면보다 넓은 사진이 화면 밖으로 넘어갔어요. 사진 규칙은 1월 2일에 처음 적은 뒤 2월 3일까지 네 번 바뀌었어요.",
    },
    {
      t: "code",
      title: "ReportDetailScreen.jsx",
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
      c: "1월 2일 오전의 규칙은 어떤 사진에도 쓰이지 않았어요. 선택자는 크기를 줄인 사진(image_resized)만 골랐고, 따옴표로 감싼 '100%' 는 CSS 값이 아니라서 브라우저가 이 선언을 버려요. 같은 날 저녁에 선택자를 figure 안의 모든 사진으로 넓히고 max-width 를 더하자, 넓은 사진이 화면 안으로 들어왔어요. width 는 이때도 따옴표 때문에 버려졌어요.",
    },
    {
      t: "p",
      c: "1월 31일에 따옴표를 뺐지만, max-width 를 지우고 width 를 두 번 적었어요. 뒤의 고정 너비가 앞의 100% 를 덮어서, 에디터에서 크기를 줄인 사진도 앱에서는 기기 너비로 계산한 같은 너비로 그려졌어요. 2월 3일 낮에 고정 너비를 지워 사진이 자기를 감싼 figure 의 너비를 따르게 했고, 같은 날 오후에 max-width 를 다시 넣었어요. 에디터 데모의 ‘사진’ 줄이 이 마지막 규칙이에요.",
    },
    { t: "p", c: "표와 사진, 형광펜, 여백은 이렇게 규칙을 더해 맞췄어요. 남은 두 가지는 규칙으로 맞출 수 없었어요." },

    { t: "act", n: 3, title: "링크와 영상은 CSS 로 해결되지 않았어요", log: "링크를 누르면 리포트 대신 그 페이지가 열렸고, 영상은 주소만 든 태그였어요. 둘 다 앱이 코드로 처리했어요." },
    { t: "h2", c: "링크 이동을 앱이 먼저 받는 함수" },
    {
      t: "p",
      c: "WebView 안에서 링크를 누르면 WebView 가 그 페이지로 넘어가요. 리포트는 서버 주소가 아니라 앱이 만든 HTML 문자열이고, 리포트 화면에는 WebView 안에서 이전 페이지로 돌아가는 코드가 없어서, 링크를 누른 회원이 리포트를 다시 보려면 화면을 나갔다가 다시 들어와야 했어요. 1월 27일 오후에 onShouldStartLoadWithRequest 를 넣어, WebView 가 이동하기 전에 앱이 요청을 먼저 받게 했어요. 같은 날 저녁에 한 번 더 고쳤어요.",
    },
    {
      t: "diff",
      title: "ReportDetailScreen.jsx, onShouldStartLoadWithRequest",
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
        { t: "      .then(…);" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  return true;", m: "add" },
        { t: "}" },
      ],
      cap: "토스트 문구와 canOpenURL 의 then, catch 블록은 줄여 적었고, 긴 조건은 줄을 나눠 적었어요. then 안에서 Linking.openURL 을 불러요.",
    },
    {
      t: "p",
      c: "저녁 버전은 플랫폼을 나눠요. iOS 는 이동마다 navigationType 을 알려 주고, 회원이 링크를 누른 이동은 'click' 이에요. 그래서 iOS 에서는 click 일 때만 바깥으로 보내요. 안드로이드는 이 값을 주지 않아서, 안드로이드 쪽 조건은 모든 이동을 회원이 누른 이동으로 봐요. http 주소는 Linking 으로 시스템 브라우저에 넘기고, http 가 아닌 주소와 안드로이드가 막은 이동(about:blank#blocked)은 ‘잘못된 링크입니다 관리자에게 문의해주세요.’ 토스트로 알려요.",
    },
    {
      t: "p",
      c: "오후 버전은 두 경우가 아니면 아무 값도 돌려주지 않았어요. react-native-webview 는 iOS 에서 이 값을 !!shouldStart 로 바꿔 넘기기 때문에, 값이 없으면 그 이동을 막아요. 저녁 버전은 마지막에 return true 를 둬서, 앱이 판단할 필요가 없는 요청은 WebView 가 그대로 열어요. iOS 는 iframe 을 불러올 때도 이 함수를 부르는데, 이때 navigationType 은 click 이 아니에요. 사흘 뒤 리포트에 들어온 유튜브 iframe 이 리포트 안에서 열리는 것도 이 조건 덕분이에요.",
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
    { t: "p", c: "여기까지 만든 스타일과 스크립트, 영상 변환 코드는 운동 상세 화면에도 똑같이 필요했어요." },

    { t: "act", n: 4, title: "리포트를 감싸는 문서를 두 화면이 같이 쓰게 했어요", log: "스타일과 스크립트, 영상 변환 코드를 공용 파일로 옮겨, 리포트와 운동 상세 화면이 같은 코드로 HTML 을 감싸요." },
    { t: "h2", c: "앱이 만든 HTML 문서" },
    {
      t: "p",
      c: "앱은 서버가 준 리포트 HTML 을 그대로 띄우지 않아요. 앱이 만든 HTML 문서의 body 에 넣고, head 의 style 에 규칙을 넣어 WebView 에 넘겨요. 규칙은 처음에 리포트 화면 안에 적었어요. 1월 31일에 LayoutTheme.js 에 commonEditorStyle 이라는 문자열을 만들었고, 2월 3일부터 리포트 화면이 이 문자열을 넣어요.",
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
        { t: "<WebView" },
        { t: "  source={{ html: HTML_FORMAT }} />" },
      ],
      cap: "서버가 준 리포트 HTML 은 가운데 div 에 들어가요. 회원 정보 표와 스크립트 태그는 줄여 적었고, WebView 줄은 나눠 적었어요.",
    },
    { t: "h2", c: "두 화면이 같이 쓰는 코드" },
    {
      t: "p",
      c: "운동 상세 화면도 에디터가 쓴 HTML 을 WebView 로 띄워요. 스타일뿐 아니라, ‘맨 위로’ 버튼에 쓰려고 WebView 안의 스크롤 위치를 앱에 보내는 스크립트와 영상 변환 코드도 처음에는 두 화면에 따로 있었어요. 아래는 그 사본이 공용 파일로 옮겨 간 날들이에요.",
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
      c: "남은 약점은 앱의 규칙이 실제로 걸리는지 확인하는 코드가 없다는 점이에요. 따옴표 친 '100%' 는 한 달 가까이 어떤 사진에도 쓰이지 않다가 1월 31일에 고쳐졌어요. commonEditorStyle 의 table .ck-table-resized 는 앱 저장소의 마지막 커밋까지 남았어요.",
    },
    {
      t: "code",
      title: "LayoutTheme.js",
      src: "commonEditorStyle",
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
      c: "CKEditor 는 ck-table-resized 클래스를 table 요소에 직접 붙여요. 가운데 공백이 있는 선택자는 table 안쪽에서 이 클래스를 찾기 때문에, 맞는 요소가 하나도 없어요. 1월 6일에 처음 넣은 .ck-table-resized 는 표에 바르게 걸렸는데, 1월 12일에 앞에 table 을 붙이면서 공백이 들어갔어요. 나흘 뒤부터는 table:not(.user-info) 와 td:not(…) 가 표의 너비와 테두리를 그렸고, 이 규칙은 그 뒤로도 어떤 요소에도 걸리지 않은 채 남았어요.",
    },
    {
      t: "p",
      c: "2월 8일에는 두 화면의 WebView 에 CKEditor 스크립트를 불러오는 줄을 넣었어요. 에디터의 콘텐츠 규칙은 모두 .ck-content 아래에 적혀 있는데, 리포트를 감싼 div 에는 이 클래스가 없어요. 그래서 이 스크립트를 불러온 뒤에도 리포트의 표와 사진은 앱이 직접 쓴 규칙으로 그려졌어요.",
    },
    {
      t: "p",
      c: "다시 만든다면 스타일시트를 같이 넘길 거예요. 리포트를 class=\"ck-content\" 인 div 로 감싸고 에디터의 콘텐츠 스타일시트를 넣으면, 형광펜 색과 표 테두리, 사진 너비는 에디터와 같은 규칙으로 그려져요. 앱이 직접 쓸 규칙은 회원 정보 표와 기기 너비처럼 에디터가 모르는 것만 남아요. 그 규칙들은 리포트 HTML 몇 개를 실제로 띄워, 규칙마다 걸리는 요소가 몇 개인지 세는 검사로 확인할 거예요. 이 검사는 걸리는 요소가 0개인 table .ck-table-resized 를 바로 보여 줘요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · fit-doc-client", "본인 커밋 314 (2022-10 – 2023-03, 전체 330)"],
        ["경력기술서 v3.1 · FitDoc", "개요 · 기술적 난관 · 해결 과정"],
        ["fit-doc-client · screens/ReportDetailScreen.jsx", "HTML_FORMAT → WebView · onShouldStartLoadWithRequest"],
        ["fit-doc-client · themes/LayoutTheme.js", "commonEditorStyle · commonJsScript"],
        ["fit-doc-client · utilities/video.js", "videoConvert (oembed → iframe, watch → embed)"],
        ["커밋 d33a53c (2022-12-26) · 4998b7c (2023-01-06) · c217d7c (2023-01-12) · 23933d5 (2023-01-16)", "table { display:flex } → .ck-table-resized → .user-info · table .ck-table-resized → td:not(…) · table:not(.user-info)"],
        ["커밋 958750f · 1686b58 (2023-01-02) · 80cb447 (2023-01-31) · 9789f5a · 824edd6 (2023-02-03)", "사진 규칙의 다섯 버전"],
        ["커밋 d9e1824 (2023-02-02)", ".marker-* 네 색 (CKEditor 기본값과 같은 값)"],
        ["커밋 47aa751 · 708055d (2023-01-27)", "링크 이동 처리 오후 버전 · 저녁 버전"],
        ["react-native-webview 11.23.0 · lib/WebView.ios.js · apple/RNCWebView.m", "startLoadWithResult(!!shouldStart) · iframe 요청도 같은 함수를 거침"],
        ["커밋 917788f (2023-01-30) · 31b08a6 (2023-02-02) · 5568ed3 (2023-02-17)", "oembed → iframe · /watch?v= → /embed/ · videoConvert"],
        ["git log · ReportDetailScreen.jsx · ExerciseDetailScreen.jsx · LayoutTheme.js (2022-12-26 – 2023-02-17)", "두 화면의 사본 → commonEditorStyle · commonJsScript · videoConvert"],
        ["커밋 faf7b2a (2023-02-08)", "두 화면에 CKEditor 5 36.0.1 스크립트 추가 (리포트를 감싼 div 에 ck-content 없음)"],
        ["ckeditor5-highlight · ckeditor5-table · ckeditor5-image · theme", "콘텐츠 스타일 값과 .ck-content 범위 (형광펜 색, 표 테두리, 사진 max-width)"],
        ["ckeditor5-ui · editableui/editableuiview.js", "편집 영역에 ck-content 클래스"],
        ["ckeditor5-table · tablecolumnresize/converters.js", "ck-table-resized 클래스는 table 요소에 붙음"],
      ],
    },
  ],
};
