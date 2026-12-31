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
    "FitDoc 은 운동관리사(핏닥터)가 방문 진단을 하고 개인 맞춤 운동 처방전(운동 리포트)을 쓰면, 회원이 앱에서 그 리포트를 받아 보는 서비스예요. 회원용 React Native 앱과 웹 어드민 3종(슈퍼, 기업, 의사)의 프론트엔드를 제가 혼자 맡았어요.",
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
    { t: "act", n: 3, title: "스타일을 넣자, 앱이라서 생기는 문제가 이어졌어요", log: "리포트 안의 링크, 플랫폼마다 다른 동작, 시뮬레이터에서는 안 보이던 차이가 차례로 나왔어요." },
    { t: "h2", c: "링크를 누르면 돌아올 방법이 없었어요" },
    { t: "p", c: "리포트에는 링크도 있었어요. 브라우저라면 누르면 이동하고 뒤로 가면 돌아와요. 앱 안의 WebView 에서 그대로 이동하면 회원은 돌아올 방법이 없는 웹 페이지에 남아요. 게다가 안드로이드는 막힌 링크를 about:blank#blocked 로 바꿔 보냈고, iOS 와 안드로이드가 ‘사용자가 누른 이동’을 알려 주는 방식도 달랐어요." },
    { t: "h2", c: "시뮬레이터와 실제 기기가 달랐어요" },
    {
      t: "steps",
      items: [
        ["시뮬레이터와 실제 기기를 오갔어요.", "같은 코드가 시뮬레이터와 실제 기기에서 다르게 동작해, 양쪽 디버깅 도구로 원인을 좁혔어요."],
        ["인앱 결제는 예외부터 처리했어요.", "react-native-iap 으로 회원권 결제를 붙이면서, 공식 문서대로 해도 생기는 예외를 하나씩 처리하고 반복 테스트했어요."],
        ["Safe Area 를 따로 맞췄어요.", "iOS 노치 같은 플랫폼 UI 를 고려해 레이아웃을 따로 조정했어요."],
      ],
    },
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
    { t: "h2", c: "같은 달, 구독 결제" },
    { t: "p", c: "FitDoc 은 두 시기로 나뉘어요. 2022년 가을부터는 고객 앱을, 2023년 여름부터는 B2B 어드민 세 개를 만들었어요. 저장소 네 곳 모두 커밋의 거의 전부가 제 것이에요. 고객 앱 커밋은 2023년 1월에 가장 많고, 노션에 쌓인 QA 이슈를 하나씩 닫은 기록이에요. 그 끝에 2월 10일부터 14일까지 인앱 구독 결제 하나로 이어진 제 커밋 아홉 개가 있어요. 14일에는 다른 개발자도 같은 결제 파일을 두 번 고쳤어요." },
    { t: "facts", items: [["고객 앱 · 2022-10 – 12", "132"], ["고객 앱 · 2023-01 – 03", "183"], ["슈퍼 어드민 · 2023-08 – 12", "127"], ["기업 · 의사 어드민 · 2023-10 – 12", "103"]] },
    { t: "h3", c: "iOS 에서 산 구독이 서버에 저장되지 않았어요" },
    {
      t: "diff",
      title: "components/screens/subscribepayment/SubscribePayment.jsx",
      labels: ["수정 전", "수정 뒤 (2023-02-13)"],
      before: [
        { t: "if (receipt) {" },
        { t: "  if (Platform.OS == 'android') {", m: "del" },
        { t: "    mutate({ body: {", m: "del" },
        { t: "      membershipId: 1,", m: "del" },
        { t: "      platform: 2,", m: "del" },
        { t: "      token: purchase.purchaseToken,", m: "del" },
        { t: "    } });", m: "del" },
        { t: "  }", m: "del" },
        { t: "}" },
      ],
      after: [
        { t: "if (receipt && checkPurchases.length > 0) {" },
        { t: "  mutate({ body: {" },
        { t: "    membershipId: 1," },
        { t: "    platform: Platform.OS == 'ios' ? PLATFORM_IOS : PLATFORM_ANDROID,", m: "add" },
        { t: "    token: Platform.OS == 'ios'", m: "add" },
        { t: "      ? purchase.originalTransactionIdentifierIOS || purchase.transactionId", m: "hit" },
        { t: "      : purchase.purchaseToken,", m: "add" },
        { t: "  } });" },
        { t: "}" },
      ],
      cap: "플랫폼 번호 2 를 PLATFORM_ANDROID 상수로 바꾸고, iOS 에서는 거래 식별자를 토큰으로 보내요.",
    },
    {
      t: "p",
      c: "결제 자체는 앱 스토어가 처리하고, 앱은 결제가 끝나면 그 증거를 서버에 보내 회원의 구독 상태를 바꿔요. 수정 전 코드는 이 저장 요청을 안드로이드에서만 보냈어요. iOS 에서는 스토어 결제는 끝났는데 서버는 모르는 상태가 됐어요. 두 플랫폼이 넘겨주는 값의 이름도 달라서, 안드로이드는 purchaseToken, iOS 는 originalTransactionIdentifierIOS 나 transactionId 를 써야 했어요.",
    },
    { t: "h3", c: "결제 버튼을 누를 때마다 리스너가 하나씩 늘었어요" },
    {
      t: "diff",
      title: "components/screens/subscribepayment/SubscribePayment.jsx",
      labels: ["수정 전", "수정 뒤 (2023-02-14)"],
      before: [
        { t: "async function requestSubscriptionPurchase(sub) {" },
        { t: "  const result = await RNIap.requestPurchase(sub);" },
        { t: "  if (result) {" },
        { t: "    purchaseUpdateSubscription =", m: "del" },
        { t: "      await RNIap.purchaseUpdatedListener(async purchase => {", m: "del" },
        { t: "        … mutate(…)" },
        { t: "        await RNIap.finishTransaction(purchase);" },
        { t: "      });" },
        { t: "  }" },
        { t: "}" },
      ],
      after: [
        { t: "useEffect(() => {", m: "add" },
        { t: "  const init = await RNIap.initConnection();" },
        { t: "  purchaseUpdateSubscription = RNIap.purchaseUpdatedListener(…);", m: "add" },
        { t: "  purchaseErrorSubscription = RNIap.purchaseErrorListener(…);", m: "add" },
        { t: "  return () => {" },
        { t: "    purchaseUpdateSubscription?.remove();", m: "hit" },
        { t: "    purchaseErrorSubscription?.remove();", m: "hit" },
        { t: "    RNIap.endConnection();" },
        { t: "  };" },
        { t: "}, []);" },
      ],
      cap: "리스너는 화면이 열릴 때 한 번 등록하고, 닫힐 때 지워요. 바꾼 뒤 코드는 요약이고, 실제 코드는 플랫폼별 분기가 더 있어요.",
    },
    {
      t: "p",
      c: "처음 코드는 결제 버튼을 누르는 함수 안에서 purchaseUpdatedListener 를 등록했어요. 이 리스너는 지우기 전까지 남아요. 결제를 취소하고 다시 누르면 리스너가 두 개가 되고, 다음 결제 한 번에 저장 요청이 두 번 갈 수 있어요. 2월 14일에만 커밋이 다섯 개인데, 리스너를 함수 안팎으로 옮기고 주석 처리했다가 되살리는 과정이 diff 에 그대로 남아 있어요. 마지막 커밋에서 등록은 useEffect 로, 해제는 cleanup 의 remove() 와 endConnection() 으로 정리됐어요.",
    },
    {
      t: "p",
      c: "같은 날 구독 기간 표시의 날짜 형식 'YYY.MM.DD' 를 'YYYY.MM.DD' 로 고친 줄도 있어요. 결제 성공 모달을 주석으로 막고 회원 정보를 다시 불러오는 쪽으로 바꿨다가, 다음 커밋에서 되돌린 흔적도 있어요.",
    },
    { t: "h2", c: "리포트와 구독은 같은 종류의 문제였어요" },
    {
      t: "p",
      c: "리포트는 에디터 안에서는 멀쩡했고, 구독은 스토어에서는 결제가 끝나 있었어요. 두 경우 모두 한쪽에서 완성된 것이 다른 쪽으로 넘어가면서 일부가 빠졌어요. 리포트는 스타일이 저장되는 HTML 에 없었고, 구독은 iOS 의 저장 요청이 없었어요. 두 번 다 앱 쪽 코드에서 채웠어요. 리포트에서는 앱이 스타일을 head 에 넣었고, 구독에서는 앱이 플랫폼에 맞는 식별자를 서버로 보냈어요.",
    },
    {
      t: "p",
      c: "남은 약점도 같아요. 에디터에 기능이 늘면 앱의 스타일 문자열을 손으로 맞춰야 하고, 플랫폼 분기도 코드에 직접 적혀 있어요. 둘 다 사람이 기억해서 맞추는 구조였어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 앱 + 어드민 세 곳", "본인 커밋 client 315 · super 127 · enterprise 72 · doctor 31"],
        ["고객 앱 커밋 45c8551 – 2652afc (2023-02-10 – 14)", "구독 결제 저장 플랫폼 분기 · purchaseUpdatedListener 등록 위치"],
        ["경력기술서 v3.1 · FitDoc", "개요 · 기술적 난관 · 해결 과정"],
        ["fit-doc-client · themes/LayoutTheme.js", "commonEditorStyle (ck-table-resized · marker-* · iframely · figure)"],
        ["fit-doc-client · screens/ReportDetailScreen.jsx", "HTML_FORMAT 에 스타일 주입 → WebView"],
        ["fit-doc-client · SubscribePayment.jsx", "react-native-iap 회원권 결제"],
        ["커밋 80cb447 (2023-01-31) · 824edd6 (2023-02-03)", "commonEditorStyle 신설 · 웹뷰 수정"],
        ["git log · ReportDetailScreen.jsx · ExerciseDetailScreen.jsx · LayoutTheme.js (2022-12-26 – 2023-02-17)", "두 화면의 style 사본 → commonEditorStyle · commonJsScript · videoConvert"],
        ["ReportDetailScreen.jsx · useGetDeviceInfomation.js", "onShouldStartLoadWithRequest · viewport meta · IOSPADDINGBOTTOM"],
      ],
    },
  ],
};
