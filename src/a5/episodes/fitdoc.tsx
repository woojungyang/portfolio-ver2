// FitDoc (경력기술서 v3.1 "Ficdoc"). The editor style is quoted from fit-doc-client
// themes/LayoutTheme.js (commonEditorStyle, Google Fonts import dropped so the demo makes no external
// request) and screens/ReportDetailScreen.jsx (HTML_FORMAT → <WebView source={{ html }}>). The report
// content in the phones is fictional CKEditor 5 output.
import type { Episode } from "./EpisodeCase";
import { WebViewDemo } from "./fitdocDemo";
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
    body: "리포트에 영상 임베드를 넣으면서 LayoutTheme.js 에 commonEditorStyle 40줄을 만들었어요. 두 화면은 아직 이 값을 가져오지 않고 각자의 사본을 썼어요.",
    msgs: [["리포트동영상 추가"], ["리포트동영상 추가"], ["리포트동영상 추가"]],
    vals: ["table .ck-table-resized { … }  /* 사본 */", "table .ck-table-resized { … }  /* 사본 */", "export const commonEditorStyle = `…`"],
    verdict: { same: false, text: "표와 영상 규칙이 세 곳에 따로 있어요." },
  },
  {
    d: "2/3", n: [3, 3, 1], title: "두 화면이 사본을 지우고 공용 스타일을 넣었어요", play: true,
    body: "두 화면의 style 안에 있던 규칙을 지우고 commonEditorStyle 을 넣었어요. 형광펜 네 가지 색도 공용 파일로 옮겼고, 회원 정보 표는 table:not(.user-info) 로 에디터 규칙에서 뺐어요.",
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
    "어드민에서는 멀쩡하던 표가, 회원 앱에서는 화면 밖으로 잘려 나갔어요.",
    "FitDoc 은 운동관리사(핏닥터)가 방문 진단을 하고 개인 맞춤 운동 처방전(운동 리포트)을 쓰면, 회원이 앱에서 그 리포트를 받아 보는 서비스예요. 리포트를 쓰는 웹 어드민과 회원용 React Native 앱의 프론트엔드를 제가 혼자 맡았어요.",
    "리포트는 회원이 이 앱을 여는 이유였어요. 그 리포트를 웹 어드민의 CKEditor 5 로 쓰고, 앱은 같은 HTML 을 WebView 로 띄웠어요. 그런데 같은 HTML 이 앱에서는 이렇게 보였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "에디터에서 쓴 리포트가 앱에서 깨졌어요", log: "같은 HTML 인데 어드민의 에디터에서는 멀쩡했고, 회원 앱에서는 다섯 군데가 달랐어요." },
    { t: "demo", wide: true, el: <WebViewDemo /> },
    { t: "h2", c: "에디터 안에서는 멀쩡했어요" },
    {
      t: "p",
      c: (
        <>
          CKEditor 5 는 편집 화면에 자기 스타일시트를 함께 불러와요. 그래서 어드민에서는 표도, 형광펜도, 영상도 다 제대로 보였어요. 하지만 앱으로
          넘어가는 건 <b>HTML 문자열뿐</b>이었어요. 클래스 이름은 남아 있는데 그 클래스를 꾸미던 CSS 는 따라오지 않았죠. 여기에 제가 앱에서 쓰던 CSS
          까지 겹치면서 충돌이 났어요.
        </>
      ),
    },
    {
      t: "causes",
      items: [
        "에디터가 만든 HTML 은 에디터의 스타일시트를 전제로 해요. WebView 에는 그 스타일시트가 없었어요.",
        "에디터에서 사용자가 늘린 표 너비가 인라인 px 로 저장돼, 좁은 휴대폰 화면을 넘어갔어요.",
        "iOS 노치 같은 플랫폼 UI 는 웹 화면에는 없는 변수였어요.",
      ],
    },
    { t: "act", n: 2, title: "에디터가 전제한 스타일이 HTML 에 없었어요", log: "CKEditor 가 무엇을 저장하고 무엇을 저장하지 않는지부터 확인했어요." },
    { t: "h2", c: "어드민의 Editor 화면 하나, 앱의 화면 둘" },
    { t: "p", c: "어드민에서는 리포트, 운동, 템플릿 세 목록이 Editor 화면 하나를 같이 썼어요. 주소도 /report-exercise/:path/:id 하나였어요. 이 화면의 CKEditor 5 가 만든 HTML 을 앱에서는 리포트 상세와 운동 상세 두 화면이 받아 띄웠어요. 그래서 에디터가 저장하는 HTML 의 모양을 두 앱 화면이 똑같이 처리해야 했어요." },
    {
      t: "code",
      title: "어드민 App.js · 리포트와 운동 라우트",
      src: "fit-doc-b2b-super",
      lines: [
        { t: "/report-exercise/report      <Report />" },
        { t: "/report-exercise/exercise    <Exercise />" },
        { t: "/report-exercise/template    <Template />" },
        { t: "/report-exercise/:path/:id   <Editor />", m: "hit" },
      ],
      cap: "2023년 8월 슈퍼 어드민 첫 커밋의 App.js 에 이전 어드민의 라우트가 주석으로 옮겨져 있어요. Route 태그는 경로와 화면 이름만 남겨 줄였어요. 세 목록에서 글을 열면 모두 같은 Editor 화면으로 가요.",
    },
    { t: "h2", c: "콘텐츠 스타일은 저장되지 않아요" },
    {
      t: "p",
      c: (
        <>
          CKEditor 5 는 ‘편집 화면 스타일’과 ‘콘텐츠 스타일’을 나눠서 다뤄요. 표 테두리, 형광펜 색, 영상 비율 같은 콘텐츠 스타일은 에디터가 화면에 붙여 줄 뿐,
          저장되는 HTML 안에는 들어가지 않아요. 그래서 공식 문서도 에디터 밖에서 콘텐츠를 보여 줄 땐 콘텐츠 스타일시트를 따로 가져다 쓰라고 안내해요. 반대로 사용자가
          표 열을 끌어 늘리면 그 너비는 <code>style="width:…"</code> 인라인으로 <b>저장돼요.</b> 꾸밈은 빠지고, 화면을 넘게 만드는 값만 남아요.
        </>
      ),
    },
    { t: "h2", c: "에디터가 만드는 클래스에만 적용되는 스타일" },
    { t: "p", c: "앱 화면 CSS 에 섞어 넣으면 앱 화면과 리포트가 서로의 규칙에 영향을 줘요. 그래서 에디터가 만드는 클래스에만 적용되는 스타일을 commonEditorStyle 이라는 문자열 하나로 따로 만들었어요. 1월 31일, 리포트에 영상 임베드가 들어오면서 처음 40줄로 시작했어요." },
    {
      t: "code",
      title: "themes/LayoutTheme.js · commonEditorStyle (일부)",
      src: "fit-doc-client",
      lines: [
        { t: "export const commonEditorStyle = `" },
        { t: "  figure {" },
        { t: "    margin-inline-start: 0px;" },
        { t: "    margin-inline-end: 0px;" },
        { t: "  }" },
        { t: "  table .ck-table-resized{", m: "hit" },
        { t: "    max-width:100%;", m: "hit" },
        { t: "    border: 1px solid #E0E0E0;" },
        { t: "  }" },
        { t: "  table:not(.user-info) { width: 100%; }" },
        { t: "  .iframely-responsive {" },
        { t: "    position: relative; height: 0; padding-bottom: 56.25%;" },
        { t: "  }" },
        { t: "  .marker-yellow{ background-color:#FDFD77; color:inherit; }" },
        { t: "  …`;" },
      ],
    },
    { t: "act", n: 3, title: "스타일을 넣자, 앱이라서 생기는 문제가 이어졌어요", log: "리포트 안의 링크는 브라우저와 다르게 움직였고, iOS 와 안드로이드도 서로 달랐어요." },
    { t: "h2", c: "링크를 누르면 돌아올 방법이 없었어요" },
    { t: "p", c: "리포트에는 링크도 있었어요. 브라우저라면 누르면 이동하고 뒤로 가면 돌아와요. 앱 안의 WebView 에서 그대로 이동하면 회원은 돌아올 방법이 없는 웹 페이지에 남아요. 게다가 안드로이드는 막힌 링크를 about:blank#blocked 로 바꿔 보냈고, iOS 와 안드로이드가 ‘사용자가 누른 이동’을 알려 주는 방식도 달랐어요." },
    { t: "act", n: 4, title: "스타일은 head 에 넣고, 이동은 앱이 먼저 받게 했어요", log: "스타일을 HTML 에 넣고, 링크 이동을 앱이 먼저 받고, 운동 상세 화면에도 같은 스타일을 썼어요." },
    { t: "h3", c: "1. 리포트를 띄울 때마다 스타일을 함께 넣어요" },
    { t: "p", c: "서버에서 받은 리포트 HTML 을 그대로 띄우지 않고, commonEditorStyle 을 head 에 넣은 HTML 문서로 감싸서 WebView 에 넘겨요. 리포트 상단의 회원 정보 표는 앱이 직접 그리는 표라 :not(.user-info) 로 에디터 규칙에서 뺐어요." },
    {
      t: "code",
      title: "screens/ReportDetailScreen.jsx",
      src: "fit-doc-client",
      lines: [
        { t: "const HTML_FORMAT = `<!DOCTYPE html>" },
        { t: "  <html lang=\"ko\"><head>" },
        { t: "    <style>" },
        { t: "    ${commonEditorStyle}", m: "hit" },
        { t: "    .user-info { display:flex; max-width:${MAX_WIDTH} … }" },
        { t: "    </style>" },
        { t: "  </head> …`;" },
        { t: "" },
        { t: "<WebView source={{ html: HTML_FORMAT }} … />" },
      ],
      cap: "서버가 준 리포트 HTML 은 이 문서의 body 에 들어가요. 스타일은 리포트를 띄울 때마다 앱이 붙여요.",
    },
    { t: "h3", c: "2. 링크 이동은 앱이 먼저 판단해요" },
    { t: "p", c: "onShouldStartLoadWithRequest 로 WebView 가 이동하기 전에 앱이 요청을 받아요. http 링크를 사용자가 눌렀으면 시스템 브라우저로 열고 WebView 는 그대로 둬요. 잘못된 링크면 토스트로 알려요." },
    {
      t: "code",
      title: "screens/ReportDetailScreen.jsx · onShouldStartLoadWithRequest",
      src: "fit-doc-client",
      lines: [
        { t: "onShouldStartLoadWithRequest={event => {" },
        { t: "  const wrongUrl = event.url.startsWith('about:blank#blocked');", m: "hit" },
        { t: "  const isExternalLink = Platform.OS === 'ios' ? event.navigationType === 'click' : true;", m: "hit" },
        { t: "  if ((Platform.OS == 'android' && wrongUrl) ||" },
        { t: "      (isExternalLink && event.url.slice(0, 4) !== 'http')) {" },
        { t: "    setToastContent('잘못된 링크입니다 관리자에게 문의해주세요.');" },
        { t: "    return false;" },
        { t: "  }" },
        { t: "  if (event.url.slice(0, 4) === 'http' && isExternalLink) {" },
        { t: "    Linking.openURL(event.url);   // 시스템 브라우저로", m: "add" },
        { t: "    return false;                 // WebView 는 그대로", m: "add" },
        { t: "  }" },
        { t: "  …" },
      ],
      cap: "iOS 는 사용자가 누른 이동만 navigationType 'click' 으로 알려 주고, 안드로이드는 그 구분이 없어서 플랫폼마다 조건이 달라요. 안드로이드는 막힌 링크를 about:blank#blocked 로 바꿔 보내서 따로 잡았어요.",
    },
    { t: "h3", c: "3. 두 화면이 한 파일의 스타일을 써요" },
    { t: "p", c: "운동 상세 화면도 에디터가 쓴 HTML 을 WebView 로 띄워요. 처음에는 리포트 화면과 운동 상세 화면이 스타일을 각자 갖고 있었고, 한쪽만 고치면 두 화면의 표와 영상이 다르게 보였어요. 아래는 두 화면이 갖고 있던 사본이 공용 파일로 옮겨 간 날들이에요." },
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
    { t: "p", c: "이렇게 해서 어드민 에디터에서 쓴 표, 형광펜, 영상이 앱에서도 같은 모양으로 보이게 됐어요. 앞의 WebView 데모에서 스위치를 모두 켠 화면이 이 상태예요. 다만 에디터에 기능이 하나 늘면 앱 쪽 스타일도 하나씩 따라 늘려야 하는 구조였어요." },
    { t: "h2", c: "에디터 플러그인과 앱 스타일 규칙의 짝" },
    {
      t: "p",
      c: "에디터에서 켠 기능마다 앱 쪽에 짝이 되는 규칙이 있어요. 표 열 너비 조절에는 ck-table-resized 규칙, 형광펜 네 색에는 marker-* 규칙, 영상 삽입에는 oembed 를 iframe 으로 바꾸는 videoConvert 가 짝이에요. 어드민의 에디터 설정과 앱의 commonEditorStyle 은 다른 저장소에 있고, 두 곳을 모두 제가 고쳤어요.",
    },
    {
      t: "p",
      c: "남은 약점은 이 짝을 확인하는 코드가 없다는 점이에요. 에디터에 플러그인을 하나 더 켜면, 앱 문자열에 규칙을 손으로 더하기 전까지 그 기능은 앱에서 꾸밈 없이 보여요. 다시 만든다면 에디터 설정에서 켠 플러그인 목록과 앱의 스타일 규칙을 맞대는 검사부터 둘 거예요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · fit-doc-client", "본인 커밋 315 (2022-10 – 2023-03)"],
        ["fit-doc-b2b-super 커밋 5a3a236 (2023-08-24) · App.js", "이전 어드민 라우트 주석 · /report-exercise/:path/:id → Editor"],
        ["경력기술서 v3.1 · FitDoc", "개요 · 기술적 난관 · 해결 과정"],
        ["fit-doc-client · themes/LayoutTheme.js", "commonEditorStyle (ck-table-resized · marker-* · iframely · figure)"],
        ["fit-doc-client · screens/ReportDetailScreen.jsx", "HTML_FORMAT 에 스타일 주입 → WebView"],
        ["커밋 80cb447 (2023-01-31) · 824edd6 (2023-02-03)", "commonEditorStyle 신설 · 웹뷰 수정"],
        ["git log · ReportDetailScreen.jsx · ExerciseDetailScreen.jsx · LayoutTheme.js (2022-12-26 – 2023-02-17)", "두 화면의 style 사본 → commonEditorStyle · commonJsScript · videoConvert"],
        ["ReportDetailScreen.jsx · useGetDeviceInfomation.js", "onShouldStartLoadWithRequest · viewport meta · IOSPADDINGBOTTOM"],
      ],
    },
  ],
};
