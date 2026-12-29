// FitDoc (경력기술서 v3.1 "Ficdoc"). The editor style is quoted from fit-doc-client
// themes/LayoutTheme.js (commonEditorStyle, Google Fonts import dropped so the demo makes no external
// request) and screens/ReportDetailScreen.jsx (HTML_FORMAT → <WebView source={{ html }}>). The report
// content in the phones is fictional CKEditor 5 output.
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";
import { useState } from "react";

const BASE = `body{margin:0;padding:16px;font:14px/1.6 -apple-system,'Apple SD Gothic Neo',sans-serif;color:#222}h2{font-size:17px;margin:0 0 8px}`;

const REPORT = `<h2>주간 운동 처방 (예시)</h2>
<p>이번 주는 <mark class="marker-yellow">하체 가동성</mark>을 먼저 회복하고, 근력 운동은 <mark class="marker-green">주 3회</mark>로 시작합니다.</p>
<figure class="table"><table class="ck-table-resized" style="width:520px"><colgroup><col style="width:30%"><col style="width:20%"><col style="width:20%"><col style="width:30%"></colgroup>
<tbody><tr><td>운동</td><td>세트</td><td>횟수</td><td>메모</td></tr>
<tr><td>힙 브릿지</td><td>3</td><td>15</td><td>허리 들리지 않게</td></tr>
<tr><td>스쿼트</td><td>3</td><td>12</td><td>무릎 정렬 확인</td></tr></tbody></table></figure>
<p>아래 영상으로 동작을 확인해 주세요.</p>
<figure class="media"><div class="iframely-responsive"><div style="background:#e9ecef;display:grid;place-items:center;color:#868e96;font-size:12px">영상 임베드</div></div></figure>
<p>다음 방문 때 가동 범위를 다시 측정합니다.</p>`;

// the same commonEditorStyle, split by the difference it fixes so each one can be switched on and off
const RULES: Record<string, string> = {
  "표 너비": "table .ck-table-resized{ max-width:100%; border: 1px solid #E0E0E0; }\ntable:not(.user-info) { width: 100%; }\n.table{ margin:auto; }",
  "형광펜": ".marker-yellow{ background-color:#FDFD77; color:inherit; }\n.marker-green{ background-color:#62F962; color:inherit; }",
  "figure 여백": "figure { margin-inline-start: 0px; margin-inline-end: 0px; }\np {word-wrap: break-word;}",
  "영상 임베드": ".iframely-responsive { top: 0; left: 0; width: 100%; height: 0; position: relative; padding-bottom: 56.25%; }\n.iframely-responsive>* { top: 0; left: 0; width: 100%; height: 100%; position: absolute; border: 0; }",
  "노치": "body{ padding-top: calc(16px + 30px); }  /* Safe Area, 데모용 값 */",
};

function doc(on: string[]) {
  const css = on.map((k) => RULES[k]).join("\n");
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${BASE}${css}</style></head><body>${REPORT}</body></html>`;
}

const DIFFS: [string, string, string][] = [
  ["표 너비", "에디터에서 늘린 520px 그대로라 화면 밖으로 잘려요", "max-width:100% 로 화면 안에 맞춰져요"],
  ["형광펜", ".marker-* 스타일이 없어 초록 형광펜도 브라우저 기본 노랑으로 보여요", ".marker-* 색을 앱 쪽에서 다시 정의했어요"],
  ["figure 여백", "브라우저 기본값(좌우 40px)이 들어가 줄이 안 맞아요", "좌우 여백을 0으로 덮었어요"],
  ["영상 임베드", "비율 박스 스타일이 없어 크기가 제멋대로예요", "16:9 비율 박스로 고정돼요"],
  ["노치", "제목이 다이내믹 아일랜드 아래로 들어가요", "상단을 Safe Area 만큼 비워요"],
];
function Phone({ on, label }: { on: string[]; label: string }) {
  return (
    <div className={d.phone}>
      <div className={d.screen} style={{ overflow: "hidden" }}>
        <iframe title={label} sandbox="" srcDoc={doc(on)} style={{ height: "100%" }} />
        <span className={d.island} aria-hidden="true" />
      </div>
    </div>
  );
}

function WebViewDemo() {
  const [on, setOn] = useState<string[]>(DIFFS.map(([k]) => k));
  const toggle = (k: string) => setOn((v) => (v.includes(k) ? v.filter((x) => x !== k) : DIFFS.map(([x]) => x).filter((x) => x === k || v.includes(x))));
  return (
    <div className={d.fs}>
      <p className={d.pbHint}>같은 리포트 HTML 을 회원 앱 WebView 두 대에 띄웠어요. 아래 다섯 줄을 눌러 오른쪽 화면의 스타일을 하나씩 끄고 켜 보세요.</p>
      <div className={d.pbGrid}>
        <section>
          <p className={d.pbTag}>처음 · 앱 기본 CSS만</p>
          <Phone on={[]} label="처음 WebView" />
        </section>
        <section>
          <p className={d.pbTag} data-after="">고친 뒤 · 켠 규칙 {on.length}/5</p>
          <Phone on={on} label="고친 WebView" />
        </section>
      </div>
      <ul className={d.fdDiffs}>
        {DIFFS.map(([k, bad, good]) => (
          <li key={k}>
            <button type="button" className={d.fdToggle} aria-pressed={on.includes(k)} onClick={() => toggle(k)}>
              <b>{k}</b>
              <span data-bad="">{bad}</span>
              <span data-off={!on.includes(k) || undefined}>{on.includes(k) ? good : "꺼져 있어요. 오른쪽도 왼쪽처럼 보여요"}</span>
            </button>
          </li>
        ))}
      </ul>
      <pre className={d.fdCode} aria-label="오른쪽 화면에 들어간 스타일">
        {on.length ? `/* commonEditorStyle 중 켠 규칙 */\n${on.map((k) => RULES[k]).join("\n")}` : "/* 켠 규칙이 없어요. 앱 기본 CSS만 */"}
      </pre>
      <p className={d.rbCredit}>리포트 내용은 예시이고, 오른쪽 스타일은 실제 앱 코드(commonEditorStyle)를 그대로 넣었어요. 노치 여백 값은 데모용이에요.</p>
    </div>
  );
}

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
    "운동관리사(핏닥터)가 방문 진단을 하고 개인 맞춤 운동 처방전(운동 리포트)을 쓰면, 회원은 앱에서 그 리포트를 받아 보는 서비스예요. 회원용 React Native 앱과 웹 어드민 3종(슈퍼, 기업, 의사)의 프론트엔드를 제가 혼자 맡았습니다.",
    "리포트는 웹 어드민의 CKEditor 5 로 썼어요. 그런데 같은 HTML 을 앱 WebView 에 그대로 띄우면 이렇게 보였습니다.",
  ],
  blocks: [
    { t: "act", n: 1, title: "에디터에서 쓴 리포트가 앱에서 깨졌어요", log: "어드민과 앱은 같은 HTML 을 받았는데, 보이는 화면은 달랐어요." },
    { t: "demo", wide: true, el: <WebViewDemo /> },
    { t: "h2", c: "에디터 안에서는 멀쩡했어요" },
    {
      t: "p",
      c: (
        <>
          CKEditor 5 는 편집 화면에 자기 스타일시트를 함께 불러옵니다. 그래서 어드민에서는 표도, 형광펜도, 영상도 다 제대로 보였어요. 하지만 앱으로
          넘어가는 건 <b>HTML 문자열뿐</b>이었습니다. 클래스 이름은 남아 있는데 그 클래스를 꾸미던 CSS 는 따라오지 않았죠. 여기에 제가 앱에서 쓰던 CSS
          까지 겹치면서 충돌이 났습니다.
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
    { t: "act", n: 2, title: "에디터가 전제한 스타일을 앱으로 가져갔어요", log: "에디터 콘텐츠 전용 스타일, 링크를 가로채는 WebView, 시뮬레이터와 실제 기기를 오간 디버깅." },
    { t: "h2", c: "에디터 콘텐츠 전용 스타일을 따로 만들었어요" },
    {
      t: "p",
      c: "앱 화면 CSS 와 섞지 않고, 에디터가 만드는 클래스만 겨냥한 스타일을 하나의 문자열로 분리했습니다. 리포트를 띄울 때마다 이걸 HTML 의 head 에 넣어요.",
    },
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
      cap: "user-info(리포트 상단 회원 정보 표)는 앱이 직접 그리는 표라 :not(.user-info) 로 에디터 규칙에서 뺐어요.",
    },
    { t: "h2", c: "앱은 디버깅부터 달랐어요" },
    {
      t: "steps",
      items: [
        ["시뮬레이터와 실제 기기를 오갔어요.", "같은 코드가 시뮬레이터와 실제 기기에서 다르게 동작해, 양쪽 디버깅 도구로 원인을 좁혔습니다."],
        ["인앱 결제는 예외부터.", "react-native-iap 으로 회원권 결제를 붙이면서, 공식 문서대로 해도 생기는 예외를 하나씩 처리하고 반복 테스트했어요."],
        ["Safe Area 를 따로 맞췄어요.", "iOS 노치 같은 플랫폼 UI 를 고려해 레이아웃을 별도로 조정했습니다."],
      ],
    },
    { t: "h3", c: "왜 CSS 는 따라오지 않았을까" },
    {
      t: "p",
      c: (
        <>
          CKEditor 5 는 ‘편집 화면 스타일’과 ‘콘텐츠 스타일’을 나눠서 다뤄요. 표 테두리, 형광펜 색, 영상 비율 같은 콘텐츠 스타일은 에디터가 화면에 붙여 줄 뿐,
          저장되는 HTML 안에는 들어가지 않아요. 그래서 공식 문서도 에디터 밖에서 콘텐츠를 보여 줄 땐 콘텐츠 스타일시트를 따로 가져다 쓰라고 안내합니다. 반대로 사용자가
          표 열을 끌어 늘리면 그 너비는 <code>style="width:…"</code> 인라인으로 <b>저장돼요.</b> 꾸밈은 빠지고, 화면을 넘게 만드는 값만 남아요.
        </>
      ),
    },
    { t: "h2", c: "WebView 는 작은 브라우저가 아니었어요" },
    {
      t: "p",
      c: "리포트 안에는 링크도 있었어요. 브라우저라면 누르면 그냥 이동하지만, 앱 안의 WebView 에서 그대로 이동하면 회원은 뒤로 갈 방법이 없는 웹 페이지에 갇혀요. 그래서 이동 요청을 앱이 먼저 받아서 직접 판단하게 했습니다.",
    },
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
    { t: "h2", c: "일주일 사이의 커밋 두 개" },
    {
      t: "steps",
      items: [
        ["1/31, ‘리포트 동영상 추가’ (80cb447)", <>리포트에 영상 임베드가 들어오면서 <code>commonEditorStyle</code> 이 처음 생겼어요. LayoutTheme.js 에 40줄.</>],
        ["2/3, ‘웹뷰 수정’ (824edd6)", "ReportDetailScreen 219줄이 바뀐 커밋이에요. 표와 형광펜, figure 규칙이 더해지고, 운동 상세 화면도 같은 스타일을 쓰게 했어요."],
      ],
    },
    {
      t: "p",
      c: "에디터에 기능 하나(영상)가 늘 때마다 앱 쪽 스타일도 하나씩 따라 늘었어요. 이게 이 방식의 한계이기도 합니다.",
    },
    { t: "p", c: "리포트 화면은 이렇게 정리됐어요. 그런데 고객 앱 커밋 기록의 끝에는, 화면이 아니라 결제 문제가 남아 있었어요." },
    { t: "act", n: 3, title: "스토어는 결제했는데, 서버는 몰랐어요", log: "iOS 에서 산 구독은 서버에 없었고, 결제 버튼을 누를 때마다 리스너가 하나씩 늘었어요." },
    { t: "h2", c: "닷새 동안 ‘구독 이슈’ 커밋이 아홉 개였어요" },
    { t: "p", c: "FitDoc 은 두 시기로 나뉘어요. 2022년 가을부터는 고객 앱을, 2023년 여름부터는 B2B 어드민 세 개를 만들었어요. 저장소 네 곳 모두 커밋의 거의 전부가 제 것이에요. 고객 앱 커밋은 2023년 1월에 가장 많고, 노션에 쌓인 QA 이슈를 하나씩 닫은 기록이에요. 그 끝에 2월 10일부터 14일까지 인앱 구독 결제 하나로 이어진 커밋 아홉 개가 있어요." },
    { t: "facts", items: [["고객 앱 · 2022-10 – 12", "132"], ["고객 앱 · 2023-01 – 03", "183"], ["슈퍼 어드민 · 2023-08 – 12", "127"], ["기업 · 의사 어드민 · 2023-10 – 12", "103"]] },
    { t: "h3", c: "1. iOS 에서 산 구독이 서버에 저장되지 않았어요" },
    {
      t: "diff",
      title: "components/screens/subscribepayment/SubscribePayment.jsx",
      labels: ["수정 전", "71eddb5 · 2023-02-13"],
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
    { t: "h3", c: "2. 결제 버튼을 누를 때마다 리스너가 하나씩 늘었어요" },
    {
      t: "diff",
      title: "components/screens/subscribepayment/SubscribePayment.jsx",
      labels: ["수정 전 (bdf3b44)", "2652afc · 2023-02-14"],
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
      cap: "리스너는 화면이 열릴 때 한 번 등록하고, 닫힐 때 지워요. 오른쪽은 요약이고, 실제 코드는 플랫폼별 분기가 더 있어요.",
    },
    {
      t: "p",
      c: "처음 코드는 결제 버튼을 누르는 함수 안에서 purchaseUpdatedListener 를 등록했어요. 이 리스너는 지우기 전까지 남아요. 결제를 취소하고 다시 누르면 리스너가 두 개가 되고, 다음 결제 한 번에 저장 요청이 두 번 갈 수 있어요. 2월 14일에만 커밋이 다섯 개인데, 리스너를 함수 안팎으로 옮기고 주석 처리했다가 되살리는 과정이 diff 에 그대로 남아 있어요. 마지막 커밋에서 등록은 useEffect 로, 해제는 cleanup 의 remove() 와 endConnection() 으로 정리됐어요.",
    },
    {
      t: "p",
      c: "같은 날 구독 기간 표시의 날짜 형식 'YYY.MM.DD' 를 'YYYY.MM.DD' 로 고친 줄도 있어요. 결제 성공 모달을 주석으로 막고 회원 정보를 다시 불러오는 쪽으로 바꿨다가, 다음 커밋에서 되돌린 흔적도 있어요.",
    },
    { t: "h3", c: "지금 다시 읽으면 남아 있는 것" },
    {
      t: "causes",
      items: [
        <><b>안드로이드에서는 저장 요청이 두 번 갈 수 있어요.</b> 마지막 코드에서 requestPurchase 의 결과로 한 번, 화면이 열릴 때 등록한 purchaseUpdatedListener 에서 또 한 번 mutate 를 불러요. 서버가 같은 토큰을 한 번만 처리하는지에 기대고 있는 구조예요.</>,
        <><b>iOS 는 거래를 끝내지 않아요.</b> finishTransaction 을 안드로이드에서만 부르고, iOS 는 화면이 열릴 때 clearTransactionIOS 로 남은 거래를 지워요. 결제를 끝내는 시점이 서버 저장 결과와 연결되어 있지 않아요.</>,
        <><b>지금이라면 결제 처리를 한 곳에 모아요.</b> 스토어 결과를 받는 곳은 리스너 하나, 서버 저장은 같은 토큰을 두 번 보내도 한 번만 반영되게, finishTransaction 은 저장이 성공한 뒤에 부르는 순서로요.</>,
      ],
    },
    { t: "act", n: 4, title: "어드민 셋, 그리고 다시 읽은 제 코드", log: "같은 예약을 세 어드민이 다르게 불렀고, 지금 읽으면 고칠 곳이 보여요." },
    { t: "h2", c: "같은 예약 상태를 어드민 셋이 다르게 불렀어요" },
    {
      t: "p",
      c: "2023년 하반기에 만든 B2B 어드민 세 개는 같은 예약 데이터를 슈퍼 관리자, 기업, 의사의 관점에서 보여 줘요. 세 저장소 모두 src/models/reservation.js 에 같은 구조로 상태 이름을 돌려주는 함수가 있어요. 11월 23일, 두 저장소에 용어를 바꾸는 커밋이 각각 있어요.",
    },
    {
      t: "diff",
      title: "src/models/reservation.js · 2023-11-23",
      labels: ["슈퍼 어드민 f754a1a", "기업 어드민 e8f99f1"],
      before: [
        { t: "case ReservationState.CompletionPriced:" },
        { t: "  return '예약완료';", m: "del" },
        { t: "  return '금액확정';", m: "hit" },
      ],
      after: [
        { t: "Complete: {" },
        { t: "  name: '예약완료',", m: "del" },
        { t: "  name: '진행완료',", m: "hit" },
      ],
      cap: "같은 날 같은 상태를 한쪽은 ‘금액확정’, 다른 쪽은 ‘진행완료’로 바꿨어요.",
    },
    {
      t: "p",
      c: "지금 세 저장소를 나란히 놓으면, 서비스가 끝나고 금액까지 확정된 예약을 슈퍼 어드민은 ‘금액확정’이라고 부르고 기업 어드민은 ‘진행완료’라고 불러요. 상태를 10 단위로 묶는 다른 함수에서는 슈퍼 어드민이 여전히 ‘예약완료’를 돌려줘요. 화면마다 정해진 용어가 있었다면 의도한 차이일 수 있어요. 하지만 같은 운영팀이 두 어드민을 함께 보면서 같은 예약을 다른 이름으로 읽게 되는 건 맞아요. 사수래에서 본 저장소 사이의 어긋남이 여기서도 났어요.",
    },
    { t: "h3", c: "그리고 지금 다시 읽으면 보이는 switch 두 개" },
    {
      t: "code",
      title: "fit-doc-b2b-super · src/models/reservation.js",
      src: "커밋 832301f5 (2023-09-06) · 6dd3b427 (2023-09-03), 지금도 그대로",
      lines: [
        { t: "export function getReservationModalTitle(state) {" },
        { t: "  switch (state) {" },
        { t: "    case state.includes('Application'):", m: "hit" },
        { t: "      return '예약신청';" },
        { t: "    case state.includes('Confirm'):", m: "hit" },
        { t: "      return '예약확정';" },
        { t: "    …" },
        { t: "  }" },
        { t: "}" },
        { t: "" },
        { t: "export function getServiceArea(area) {" },
        { t: "  switch (area) {" },
        { t: "    case ReviewServiceArea.Neck || 'neck':", m: "hit" },
        { t: "      return '목';" },
      ],
      cap: "둘 다 제가 쓴 코드예요. 린트 경고를 끄는 주석(default-case)도 함께 남아 있어요.",
    },
    {
      t: "p",
      c: "switch 는 괄호 안의 값과 각 case 의 값을 === 로 비교해요. 첫 번째 함수의 case 는 state.includes(…) 의 결과, 즉 true 나 false 예요. 문자열 state 가 true 와 같을 리 없으니 어느 case 에도 들어가지 않고 undefined 를 돌려줘요. 이렇게 쓰려면 switch (true) 로 시작해야 했어요. 다행히 이 함수는 저장소 어디에서도 쓰이지 않아요.",
    },
    {
      t: "p",
      c: "두 번째 함수의 ReviewServiceArea.Neck || 'neck' 은 case 에 들어가기 전에 먼저 계산돼요. Neck 의 값이 1 이라서 결과는 1 이고, 문자열 'neck' 은 비교 대상에 들어가지도 않아요. 숫자와 문자열을 둘 다 받으려면 case 를 두 줄로 나눠야 했어요. 두 버그 모두 타입 검사가 있었다면 첫 번째는 바로 잡혔을 거예요. 이 저장소는 자바스크립트였어요.",
    },
    { t: "p", c: "어드민 쪽 에디터로 쓴 내용을 앱이 WebView 로 보여 주는 구조였어요. 시기는 달랐지만 양쪽을 다 만들었기 때문에, 웹에서 멀쩡한 표가 앱에서 깨지는 문제를 양쪽 코드를 다 보며 고칠 수 있었어요." },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "causes",
      items: [
        <><b>손으로 고른 클래스 대신 공식 콘텐츠 스타일시트.</b> 지금은 눈에 띈 클래스(표, 형광펜, 영상, figure)만 다시 정의했어요. 에디터에 기능이 늘면 앱이 또 깨져요. CKEditor 가 제공하는 콘텐츠 스타일 전체를 가져오고, 앱에 맞게 덮어쓸 것만 따로 두겠어요.</>,
        <><b>viewport 한 줄.</b> 다시 읽어 보니 <code>{'<meta name="viewport" content=width=device-width, initial-scale=0.5, …>'}</code> 에 따옴표가 빠져 있어요. 따옴표 없는 속성값은 공백에서 끝나서, 실제로 적용되는 건 <code>width=device-width,</code> 까지예요. 의도했던 0.5 배율은 처음부터 적용되지 않았을 가능성이 커요. 화면이 맞아 보였던 것도 이 때문일 수 있어요.</>,
        <><b>Safe Area 는 기기 값으로.</b> 헤더는 SafeAreaView 로 감쌌지만, 하단 여백은 iOS 고정값(IOSPADDINGBOTTOM)이었어요. <code>useSafeAreaInsets</code> 를 쓰려던 흔적이 주석으로 남아 있어요. 기기마다 다른 값을 받아 쓰는 쪽으로 마무리하겠어요.</>,
      ],
    },
    { t: "quote", c: "같은 HTML 이라도, 그것을 꾸미던 CSS 가 함께 가지 않으면 다른 화면이 된다." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["콘텐츠 스타일과 화면 스타일의 경계", "남이 만든 HTML 을 띄울 땐, 그 HTML 이 전제하는 스타일을 따로 가져가야 해요."],
        ["앱 디버깅 감각", "시뮬레이터와 실제 기기를 오가며, 앱 특유의 문제를 추적하는 법을 익혔습니다."],
        ["플랫폼 UI 가 사용자 경험을 바꾼다", "노치 하나로 제목이 가려지는 걸 보며, 플랫폼별 레이아웃 조정의 무게를 알게 됐어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 앱 + 어드민 세 곳", "본인 커밋 client 315 · super 127 · enterprise 72 · doctor 31"],
        ["고객 앱 커밋 45c8551 – 2652afc (2023-02-10 – 14)", "구독 결제 저장 플랫폼 분기 · purchaseUpdatedListener 등록 위치"],
        ["어드민 커밋 f754a1a · e8f99f1 · 832301f5 · 6dd3b427", "예약 상태 용어 · switch 비교 방식"],
        ["경력기술서 v3.1 · FitDoc", "개요 · 기술적 난관 · 해결 과정"],
        ["fit-doc-client · themes/LayoutTheme.js", "commonEditorStyle (ck-table-resized · marker-* · iframely · figure)"],
        ["fit-doc-client · screens/ReportDetailScreen.jsx", "HTML_FORMAT 에 스타일 주입 → WebView"],
        ["fit-doc-client · SubscribePayment.jsx", "react-native-iap 회원권 결제"],
        ["커밋 80cb447 (2023-01-31) · 824edd6 (2023-02-03)", "commonEditorStyle 신설 · 웹뷰 수정"],
        ["ReportDetailScreen.jsx · useGetDeviceInfomation.js", "onShouldStartLoadWithRequest · viewport meta · IOSPADDINGBOTTOM"],
      ],
    },
  ],
};
