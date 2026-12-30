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
    { t: "act", n: 2, title: "에디터가 전제한 스타일이 HTML 에 없었어요", log: "CKEditor 가 무엇을 저장하고 무엇을 저장하지 않는지부터 확인했어요." },
    { t: "h2", c: "콘텐츠 스타일은 저장되지 않아요" },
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
    { t: "h2", c: "에디터가 만드는 클래스만 겨냥한 스타일" },
    { t: "p", c: "앱 화면 CSS 에 섞어 넣으면 앱 화면과 리포트가 서로의 규칙에 영향을 줘요. 그래서 에디터가 만드는 클래스만 겨냥한 스타일을 commonEditorStyle 이라는 문자열 하나로 따로 만들었어요. 1월 31일, 리포트에 영상 임베드가 들어오면서 처음 40줄로 시작했어요." },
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
    { t: "act", n: 3, title: "스타일을 넣자, 앱이라서 생기는 문제가 이어졌어요", log: "리포트 안의 링크, 플랫폼마다 다른 동작, 시뮬레이터에서는 안 보이던 차이." },
    { t: "h2", c: "링크를 누르면 회원이 WebView 에 갇혔어요" },
    { t: "p", c: "리포트에는 링크도 있었어요. 브라우저라면 누르면 이동하고 뒤로 가면 돌아와요. 앱 안의 WebView 에서 그대로 이동하면 회원은 돌아올 방법이 없는 웹 페이지에 남아요. 게다가 안드로이드는 막힌 링크를 about:blank#blocked 로 바꿔 보냈고, iOS 와 안드로이드가 ‘사용자가 누른 이동’을 알려 주는 방식도 달랐어요." },
    { t: "h2", c: "시뮬레이터와 실제 기기가 달랐어요" },
    {
      t: "steps",
      items: [
        ["시뮬레이터와 실제 기기를 오갔어요.", "같은 코드가 시뮬레이터와 실제 기기에서 다르게 동작해, 양쪽 디버깅 도구로 원인을 좁혔습니다."],
        ["인앱 결제는 예외부터.", "react-native-iap 으로 회원권 결제를 붙이면서, 공식 문서대로 해도 생기는 예외를 하나씩 처리하고 반복 테스트했어요."],
        ["Safe Area 를 따로 맞췄어요.", "iOS 노치 같은 플랫폼 UI 를 고려해 레이아웃을 별도로 조정했습니다."],
      ],
    },
    { t: "act", n: 4, title: "스타일은 head 에 넣고, 이동은 앱이 먼저 받게 했어요", log: "스타일을 HTML 에 넣는 방식, 링크를 가로채는 방식, 같은 스타일을 쓰는 화면까지." },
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
    { t: "h3", c: "3. 운동 상세 화면도 같은 스타일로" },
    {
      t: "steps",
      items: [
        ["1/31, ‘리포트 동영상 추가’ (80cb447)", <>리포트에 영상 임베드가 들어오면서 <code>commonEditorStyle</code> 이 처음 생겼어요. LayoutTheme.js 에 40줄.</>],
        ["2/3, ‘웹뷰 수정’ (824edd6)", "ReportDetailScreen 219줄이 바뀐 커밋이에요. 표와 형광펜, figure 규칙이 더해지고, 운동 상세 화면도 같은 스타일을 쓰게 했어요."],
      ],
    },
    { t: "p", c: "이렇게 해서 어드민 에디터에서 쓴 표, 형광펜, 영상이 앱에서도 같은 모양으로 보이게 됐어요. 위 데모의 오른쪽 화면이 이 상태예요. 다만 에디터에 기능이 하나 늘면 앱 쪽 스타일도 하나씩 따라 늘려야 하는 구조였어요." },
    { t: "p", c: "어드민 쪽 에디터로 쓴 내용을 앱이 WebView 로 보여 주는 구조였어요. 시기는 달랐지만 양쪽을 다 만들었기 때문에, 웹에서 멀쩡한 표가 앱에서 깨지는 문제를 양쪽 코드를 다 보며 고칠 수 있었어요." },
    { t: "h2", c: "같은 달, 구독 결제" },
    { t: "p", c: "FitDoc 은 두 시기로 나뉘어요. 2022년 가을부터는 고객 앱을, 2023년 여름부터는 B2B 어드민 세 개를 만들었어요. 저장소 네 곳 모두 커밋의 거의 전부가 제 것이에요. 고객 앱 커밋은 2023년 1월에 가장 많고, 노션에 쌓인 QA 이슈를 하나씩 닫은 기록이에요. 그 끝에 2월 10일부터 14일까지 인앱 구독 결제 하나로 이어진 커밋 아홉 개가 있어요." },
    { t: "facts", items: [["고객 앱 · 2022-10 – 12", "132"], ["고객 앱 · 2023-01 – 03", "183"], ["슈퍼 어드민 · 2023-08 – 12", "127"], ["기업 · 의사 어드민 · 2023-10 – 12", "103"]] },
    { t: "h3", c: "iOS 에서 산 구독이 서버에 저장되지 않았어요" },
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
    { t: "h3", c: "결제 버튼을 누를 때마다 리스너가 하나씩 늘었어요" },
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
        ["ReportDetailScreen.jsx · useGetDeviceInfomation.js", "onShouldStartLoadWithRequest · viewport meta · IOSPADDINGBOTTOM"],
      ],
    },
  ],
};
