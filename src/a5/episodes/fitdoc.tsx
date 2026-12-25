// FitDoc (경력기술서 v3.1 "Ficdoc"). The editor style is quoted from fit-doc-client
// themes/LayoutTheme.js (commonEditorStyle, Google Fonts import dropped so the demo makes no external
// request) and screens/ReportDetailScreen.jsx (HTML_FORMAT → <WebView source={{ html }}>). The report
// content in the phones is fictional CKEditor 5 output.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const BASE = `body{margin:0;padding:16px;font:14px/1.6 -apple-system,'Apple SD Gothic Neo',sans-serif;color:#222}h2{font-size:17px;margin:0 0 8px}`;

const EDITOR_STYLE = `
p {word-wrap: break-word;}
figure { margin-inline-start: 0px; margin-inline-end: 0px; }
.image { margin: auto }
table .ck-table-resized{ max-width:100%; border: 1px solid #E0E0E0; }
table:not(.user-info) { width: 100%; }
.table{ margin:auto; }
.iframely-responsive { top: 0; left: 0; width: 100%; height: 0; position: relative; padding-bottom: 56.25%; }
.iframely-responsive>* { top: 0; left: 0; width: 100%; height: 100%; position: absolute; border: 0; }
.marker-yellow{ background-color:#FDFD77; color:inherit; }
.marker-green{ background-color:#62F962; color:inherit; }`;

const REPORT = `<h2>주간 운동 처방 (예시)</h2>
<p>이번 주는 <mark class="marker-yellow">하체 가동성</mark>을 먼저 회복하고, 근력 운동은 <mark class="marker-green">주 3회</mark>로 시작합니다.</p>
<figure class="table"><table class="ck-table-resized" style="width:520px"><colgroup><col style="width:30%"><col style="width:20%"><col style="width:20%"><col style="width:30%"></colgroup>
<tbody><tr><td>운동</td><td>세트</td><td>횟수</td><td>메모</td></tr>
<tr><td>힙 브릿지</td><td>3</td><td>15</td><td>허리 들리지 않게</td></tr>
<tr><td>스쿼트</td><td>3</td><td>12</td><td>무릎 정렬 확인</td></tr></tbody></table></figure>
<p>아래 영상으로 동작을 확인해 주세요.</p>
<figure class="media"><div class="iframely-responsive"><div style="background:#e9ecef;display:grid;place-items:center;color:#868e96;font-size:12px">영상 임베드</div></div></figure>
<p>다음 방문 때 가동 범위를 다시 측정합니다.</p>`;

function doc(styled: boolean, safe: boolean) {
  const notch = safe ? "body{padding-top:calc(16px + 30px)}" : "";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${BASE}${styled ? EDITOR_STYLE : ""}${notch}</style></head><body>${REPORT}</body></html>`;
}

function WebViewDemo() {
  const [styled, setStyled] = useState(false);
  const [safe, setSafe] = useState(false);
  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>어드민에서 쓴 리포트를 앱 WebView 에 띄우면</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <div className={e.seg} role="group" aria-label="에디터 전용 스타일">
            <button type="button" aria-pressed={!styled} onClick={() => setStyled(false)}>앱 기본 CSS만</button>
            <button type="button" aria-pressed={styled} onClick={() => setStyled(true)}>+ 에디터 전용 스타일</button>
          </div>
          <div className={e.seg} role="group" aria-label="Safe Area">
            <button type="button" aria-pressed={!safe} onClick={() => setSafe(false)}>노치 무시</button>
            <button type="button" aria-pressed={safe} onClick={() => setSafe(true)}>Safe Area</button>
          </div>
        </div>
      </div>
      <div className={d.phones}>
        <div>
          <div className={d.phone}>
            <div className={d.screen} style={{ overflow: "hidden" }}>
              <iframe title="WebView 미리보기" sandbox="" srcDoc={doc(styled, safe)} style={{ height: "100%" }} />
              <span className={d.island} aria-hidden="true" />
            </div>
          </div>
          <p className={d.phoneCap}>회원 앱 · 운동 리포트 (WebView)</p>
        </div>
        <ul className={d.diffList}>
          <li data-on={styled || undefined}>
            <b>표 너비</b>
            <span>{styled ? "max-width:100% 로 화면 안에 맞춰져요." : "에디터에서 늘린 520px 너비 그대로라, 표가 화면 밖으로 잘려요."}</span>
          </li>
          <li data-on={styled || undefined}>
            <b>형광펜</b>
            <span>{styled ? ".marker-* 색을 앱 쪽에서 다시 정의했어요." : "CKEditor 의 .marker-* 클래스 스타일이 WebView 에는 없어서 색이 사라져요."}</span>
          </li>
          <li data-on={styled || undefined}>
            <b>figure 여백</b>
            <span>{styled ? "좌우 여백을 0으로 덮었어요." : "브라우저 기본값(좌우 40px)이 들어가 본문과 줄이 안 맞아요."}</span>
          </li>
          <li data-on={styled || undefined}>
            <b>영상 임베드</b>
            <span>{styled ? "16:9 비율 박스로 고정돼요." : "비율 박스 스타일(.iframely-responsive)이 없어 영상 크기가 제멋대로예요."}</span>
          </li>
          <li data-on={safe || undefined}>
            <b>노치</b>
            <span>{safe ? "상단을 Safe Area 만큼 비워 제목이 가려지지 않아요." : "제목이 노치(다이내믹 아일랜드) 아래로 들어가요."}</span>
          </li>
        </ul>
      </div>
      <p className={e.note}>리포트 내용은 예시이고, 스타일은 실제 앱 코드(commonEditorStyle)를 그대로 넣었습니다. 노치 여백 값은 데모용이에요.</p>
    </div>
  );
}

export const fitdoc: Episode = {
  slug: "fitdoc",
  company: "허그소프트",
  name: "FitDoc",
  period: "2022.10.17 – 2023.03.02 · 2023.10.11 – 2023.12.12",
  title: ["웹에선 멀쩡한 표가", "앱에선 화면 밖으로 나갔다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["React", "React Native", "react-native-webview", "인앱 결제", "CKEditor 5", "react-query", "FullCalendar"],
  intro: [
    "운동관리사(핏닥터)가 방문 진단을 하고 개인 맞춤 운동 처방전(운동 리포트)을 쓰면, 회원은 앱에서 그 리포트를 받아 보는 서비스예요. 회원용 React Native 앱과 웹 어드민 3종(슈퍼 · 기업 · 의사)을 프론트엔드 한 명, 제가 맡았습니다.",
    "리포트는 웹 어드민의 CKEditor 5 로 썼어요. 그런데 같은 HTML 을 앱 WebView 에 그대로 띄우면 이렇게 보였습니다. 오른쪽 목록을 보며 스타일을 켜 보세요.",
  ],
  blocks: [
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
    { t: "h2", c: "에디터 콘텐츠 전용 스타일을 따로 만들었어요" },
    {
      t: "p",
      c: "앱 화면 CSS 와 섞지 않고, 에디터가 만드는 클래스만 겨냥한 스타일을 하나의 문자열로 분리했습니다. 리포트를 띄울 때마다 이걸 HTML 머리에 넣어요.",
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
          CKEditor 5 는 ‘편집 화면 스타일’과 ‘콘텐츠 스타일’을 나눠서 다뤄요. 표 테두리 · 형광펜 색 · 영상 비율 같은 콘텐츠 스타일은 에디터가 화면에 붙여 줄 뿐,
          저장되는 HTML 안에는 들어가지 않아요. 그래서 공식 문서도 에디터 밖에서 콘텐츠를 보여 줄 땐 콘텐츠 스타일시트를 따로 가져다 쓰라고 안내합니다. 반대로 사용자가
          표 열을 끌어 늘리면 그 너비는 <code>style="width:…"</code> 인라인으로 <b>저장돼요.</b> 꾸밈은 빠지고, 화면을 넘게 만드는 값만 남은 셈이에요.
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
        ["1/31 · ‘리포트 동영상 추가’ (80cb447)", <>리포트에 영상 임베드가 들어오면서 <code>commonEditorStyle</code> 이 처음 생겼어요. LayoutTheme.js 에 40줄.</>],
        ["2/3 · ‘웹뷰 수정’ (824edd6)", "ReportDetailScreen 219줄이 바뀐 커밋이에요. 표 · 형광펜 · figure 규칙이 더해지고, 운동 상세 화면도 같은 스타일을 쓰게 했어요."],
      ],
    },
    {
      t: "p",
      c: "에디터에 기능 하나(영상)가 늘 때마다 앱 쪽 스타일도 하나씩 따라 늘었어요. 이게 이 방식의 한계이기도 합니다.",
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "causes",
      items: [
        <><b>손으로 고른 클래스 대신 공식 콘텐츠 스타일시트.</b> 지금은 눈에 띈 클래스(표 · 형광펜 · 영상 · figure)만 다시 정의했어요. 에디터에 기능이 늘면 앱이 또 깨져요. CKEditor 가 제공하는 콘텐츠 스타일 전체를 가져오고, 앱에 맞게 덮어쓸 것만 따로 두겠어요.</>,
        <><b>viewport 한 줄.</b> 다시 읽어 보니 <code>{'<meta name="viewport" content=width=device-width, initial-scale=0.5, …>'}</code> 에 따옴표가 빠져 있어요. 따옴표 없는 속성값은 공백에서 끝나서, 실제로 적용되는 건 <code>width=device-width,</code> 까지예요. 의도했던 0.5 배율은 처음부터 적용되지 않았을 가능성이 커요. 화면이 맞아 보였던 건 그 덕분이었을지도 모르고요.</>,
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
    { t: "h2", c: "앱 하나와 어드민 셋, 커밋 532개" },
    { t: "p", c: "FitDoc 은 두 시기로 나뉘어요. 2022년 가을부터는 고객 앱을, 2023년 여름부터는 B2B 어드민 세 개를 만들었어요. 저장소 네 곳 모두 커밋의 거의 전부가 제 것이에요." },
    { t: "facts", items: [["고객 앱 · 2022-10 – 2023-03", "302"], ["슈퍼 어드민 · 2023-08 – 12", "127"], ["기업 어드민 · 2023-10 – 12", "72"], ["의사 어드민 · 2023-10 – 11", "31"]] },
    { t: "steps", items: [
      ["고객 앱: 구독 · 인앱 결제", "‘구독’ 20, ‘inapp’ 브랜치 49. 앱 결제 흐름을 따로 브랜치에서 다듬었어요."],
      ["고객 앱: 안드로이드 · 웹뷰 · 빌드", "‘안드로이드’ 15, ‘빌드’ 13, ‘웹뷰’ 7. 이 글의 WebView 이야기가 여기서 나왔어요."],
      ["QA 는 노션으로", "‘노션’ 36. 노션에 쌓인 이슈를 하나씩 커밋으로 닫았어요."],
      ["슈퍼 어드민", "리뷰 관리 27, 예약 관리 25, 결제 관리, 기업 관리, 로그인."],
      ["기업 · 의사 어드민", "대시보드 · 캘린더 · 예약 목록, 기업 어드민은 토스페이먼츠 결제. 세 어드민 모두 HashRouter 로 바꾼 커밋이 있어요."],
    ] },
    { t: "p", c: "어드민 쪽 에디터로 쓴 내용을 앱이 WebView 로 보여 주는 구조였어요. 시기는 달랐지만 양쪽을 다 만들어 봤기 때문에, ‘웹에서 멀쩡한 게 앱에서 깨지는’ 문제를 양쪽 코드를 다 보며 고칠 수 있었습니다." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 앱 + 어드민 세 곳","본인 커밋 client 302/316 · super 127/128 · enterprise 72/73 · doctor 31/32 · 메시지로 영역 분류"],
        ["경력기술서 v3.1 · Ficdoc", "개요 · 기술적 난관 · 해결 과정"],
        ["fit-doc-client · themes/LayoutTheme.js", "commonEditorStyle (ck-table-resized · marker-* · iframely · figure)"],
        ["fit-doc-client · screens/ReportDetailScreen.jsx", "HTML_FORMAT 에 스타일 주입 → WebView"],
        ["fit-doc-client · SubscribePayment.jsx", "react-native-iap 회원권 결제"],
        ["커밋 80cb447 (2023-01-31) · 824edd6 (2023-02-03)", "commonEditorStyle 신설 · 웹뷰 수정"],
        ["ReportDetailScreen.jsx · useGetDeviceInfomation.js", "onShouldStartLoadWithRequest · viewport meta · IOSPADDINGBOTTOM"],
      ],
    },
  ],
};
