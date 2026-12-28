// Dowhat new business, one write-up: the hotel booking engine (customer booking web, booking admin, its module in the
// operations admin) and the subdivided-sales module built in the same admin. Both shipped together from 2026.09 to 2026.12;
// the proxy booking in subdivided sales runs on the booking engine. The base system was hard and client hotels struggled
// to adapt, so the same screens were rebuilt several times (the user's account).
// Source: commits exported from the company machine (2026-12-25), the user's own commits.
// Booking: 795315b631 · 629e90d1e5 · 6dec5f6c1b (one SSE leader across tabs), 5f9f13b9 · 6ac8e369 (payment popup grace),
// b64b28aa7b (shared failed-read state). Subdivided sales: 66f0693d14, d4146bd44a, 9a1b678673, 53603051b6 · 5d0a99983f ·
// 3253e9d851 (backend requests), 4170f679fa (work queue), bc943dff27 · aad102a26d (wizards), 9a91be978f · 765c059420 ·
// cf669d931b · bdddb66ba3 (proxy booking), f87e45a531 · ea87414199 · 1e8aa83b84, UX/QA feedback commits.
// The product/client name, hotel names, contract and reservation ids, hosts, API codes and people are left out.
import { useEffect, useState } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

/* Demo 0: the work-queue counters before and after the redesign (real counts from the commit, 39 contracts) */
function QueueDemo() {
  const [after, setAfter] = useState(false);
  const before: [string, string, boolean?][] = [
    ["통계 줄 · 계약 상태", "등록 16 · 활성 23"],
    ["통계 줄 · 대기 단계", "납부 확인 대기 15 · 이용 준비 대기 1 · 대기 없음 23", true],
    ["상태 롤업 탭", "같은 39건을 7행으로 다시 나눔"],
  ];
  const now: [string, string, boolean?][] = [
    ["납부 확인", "15건"],
    ["이용 준비", "1건"],
    ["권리 부여", "5건", true],
    ["처리 완료", "18건"],
  ];
  const rows = after ? now : before;
  return (
    <div className={d.fs}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>재설계 전</button>
        <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>재설계 후 · 4단계</button>
      </div>
      <dl className={d.fsState}>
        {rows.map(([k, v, mark]) => (
          <div key={k}><dt>{k}</dt><dd data-lie={mark || undefined}>{v}</dd></div>
        ))}
      </dl>
      <p className={d.fsWhy}>
        {after
          ? "합계 39건이 네 단계에 한 번씩만 나와요. 권리 부여만 남은 계약 5건이 따로 보여요."
          : "같은 39건이 이름만 바꿔 세 번 나와요. ‘대기 없음 23’ 안에 권리 부여가 남은 계약 5건이 섞여 있었어요."}
      </p>
    </div>
  );
}

/* Demo 1: a mock screen that says "saved" without sending anything */
function FalseSaveDemo() {
  const [fixed, setFixed] = useState(false);
  const [server, setServer] = useState(4); // what the server really has
  const [shown, setShown] = useState(4); // what the list shows
  const [input, setInput] = useState(6);
  const [toast, setToast] = useState<string | null>(null);
  const [reqs, setReqs] = useState(0);
  const reset = (f: boolean) => {
    setFixed(f); setServer(4); setShown(4); setInput(6); setToast(null); setReqs(0);
  };
  const save = () => {
    if (fixed) return;
    setShown(input); // optimistic update on the mock fixture
    setToast("저장되었습니다"); // success toast regardless of a request
    window.setTimeout(() => setToast(null), 1800);
  };
  const reload = () => { setShown(server); setToast(null); };
  return (
    <div className={d.fs}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => reset(false)}>수정 전</button>
        <button type="button" aria-pressed={fixed} onClick={() => reset(true)}>수정 후 · f87e45a531</button>
      </div>
      <div className={d.fsGrid}>
        <div className={d.fsForm}>
          <label>
            <span>객실 한도</span>
            <input type="number" min={0} max={20} value={input} onChange={(e) => setInput(+e.target.value)} disabled={fixed} />
          </label>
          <button type="button" className={d.fsSave} onClick={save} disabled={fixed}>저장</button>
          {fixed && <p className={d.fsWhy}>서버 연결 전 화면이라 저장할 수 없어요.</p>}
          <button type="button" className={d.fsGhost} onClick={reload}>새로고침</button>
        </div>
        <dl className={d.fsState}>
          <div><dt>목록에 보이는 값</dt><dd data-lie={shown !== server || undefined}>{shown}실</dd></div>
          <div><dt>서버에 실제로 있는 값</dt><dd>{server}실</dd></div>
          <div><dt>보낸 저장 요청</dt><dd>{reqs}건</dd></div>
        </dl>
      </div>
      <p className={d.fsToast} data-on={toast ? "" : undefined} role="status">{toast ?? " "}</p>
    </div>
  );
}

function GraceDemo() {
  const [confirmAt, setConfirmAt] = useState(4);
  const [fixed, setFixed] = useState(false);
  const grace = fixed ? 30 : 1.5;
  const cancelled = confirmAt > grace;
  return (
    <div className={d.grace}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전 · 1.5초</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 후 · 30초</button>
      </div>
      <div className={d.graceTrack} aria-hidden="true">
        <span className={d.graceClose}>결제창 닫힘</span>
        <i className={d.graceWin} style={{ width: `${(Math.min(grace, 40) / 40) * 100}%` }} />
        <b className={d.graceSrv} style={{ left: `${(confirmAt / 40) * 100}%` }} data-late={cancelled || undefined}>서버 확정</b>
      </div>
      <label className={d.graceRange}>
        <span>서버 확정이 늦게 온 시간: <b>{confirmAt}초</b></span>
        <input type="range" min={1} max={40} value={confirmAt} onChange={(e) => setConfirmAt(+e.target.value)} />
      </label>
      <p className={d.graceOut} data-bad={cancelled || undefined}>
        {cancelled
          ? `화면: 「사용자 취소」 · 서버: 예약 확정 → 고객은 예약이 안 된 줄 알아요`
          : `화면: 예약 완료 · 서버: 예약 확정`}
      </p>
    </div>
  );
}

/* Demo 2: pick only the second option, then refresh. flatMap compresses the hole. */
const OPTS = [
  { id: 6, name: "미니바 세트", price: 20000 },
  { id: 5, name: "레이트 체크아웃", price: 30000 },
];
function TabsDemo() {
  const [tabs, setTabs] = useState(5);
  const [fixed, setFixed] = useState(false);
  const sse = fixed ? 1 : tabs;
  const used = Math.min(sse, 6);
  const free = 6 - used;
  return (
    <div className={d.fs}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>탭마다 SSE</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>리더 탭 하나만 · 6dec5f6c1b</button>
      </div>
      <label className={d.graceRange}>
        <span>열어 둔 어드민 탭: <b>{tabs}개</b></span>
        <input type="range" min={1} max={8} value={tabs} onChange={(e) => setTabs(+e.target.value)} />
      </label>
      <ol className={d.slots} aria-label="같은 사이트에 열 수 있는 연결 6개">
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} data-sse={i < used || undefined}>{i < used ? "알림 SSE" : "비어 있음"}</li>
        ))}
      </ol>
      <p className={d.fsOut} data-bad={free === 0 || undefined}>
        {free === 0
          ? "연결 6개를 알림 스트림이 다 쥐고 있어요. 예약 목록 요청은 pending 으로 기다려요."
          : `API 요청에 쓸 수 있는 연결 ${free}개${fixed && tabs > 1 ? ` · 나머지 ${tabs - 1}개 탭은 BroadcastChannel 로 신호를 받아요` : ""}`}
      </p>
    </div>
  );
}

/* Demo 3: one empty-looking screen, three different answers from the server */
const RESPONSES = [
  { key: "empty", label: "200 · 빈 목록", server: "제휴사 0곳" },
  { key: "forbidden", label: "403 · 권한 없음", server: "이 계정은 조회할 수 없음" },
  { key: "error", label: "500 · 실패", server: "서버 오류" },
] as const;


export const admin: Episode = {
  slug: "admin",
  company: "두왓",
  name: "호텔 신사업 · 부킹엔진과 수분양 관리",
  period: "2026.09 – 2026.12",
  title: ["고객이 따라올 때까지", "같은 화면을 다시 뜯었어요"],
  crew: "어드민 23명 · 예약 웹과 관리자 4–5명",
  share: "수분양 98% · 부킹 모듈 81% · 관리자 91% · 예약 웹 56%",
  stack: ["React", "TypeScript", "Next.js", "TanStack Query", "SSE", "Web Locks"],
  intro: [
    "두왓의 신사업으로 호텔에 두 가지를 함께 들였어요. 하나는 호텔이 자기 홈페이지에 붙여 쓰는 부킹엔진이에요. 고객이 객실을 고르고 결제하는 예약 웹과, 호텔이 요금, 재고, 패키지를 관리하는 관리자 화면이 있어요. 다른 하나는 분양형 호텔의 수분양 관리예요. 객실마다 주인(수분양자)이 따로 있어서, 호텔은 그 주인들의 계약, 숙박권, 대신 잡아 주는 예약, 수익 정산까지 관리해야 해요. 두 관리 화면은 같은 운영 어드민 안에 들어가고, 수분양의 대리예약은 부킹엔진의 예약 흐름 위에서 돌아가요. 그래서 9월부터 12월까지 둘을 한 덩어리로 같이 만들었어요.",
    "바탕이 되는 시스템부터 어려웠어요. 계약 하나에 소유 관계, 숙박권 지급 기준, 시즌, 정산이 줄줄이 엮여 있고, 예약 하나에도 요금, 재고, 옵션, 결제 방식이 얽혀 있어요. 이걸 실제 고객사에 들이기 시작하자 운영자들이 화면을 따라오지 못했고, 저는 같은 화면을 여러 번 다시 뜯었어요. 이 글은 그 과정에서 기획, 디자인, 백엔드와 같이 정한 것들, 그리고 운영자가 ‘지금 뭘 해야 하지’에서 멈추지 않게 화면을 바꿔 간 기록이에요.",
  ],
  blocks: [
    { t: "h2", c: "두 관리 화면을 하나의 어드민으로" },
    {
      t: "p",
      c: "9월에는 부킹엔진의 관리자 화면 22개를 운영 어드민 안의 모듈로 옮기는 일부터 했어요. 따로 떨어진 관리자 사이트를 디자인 시스템을 쓰는 어드민의 한 메뉴로 다시 만드는 일이에요. 그 모듈 커밋 959건 중 778건이 제 커밋이에요. 10월 말에는 같은 어드민에 수분양 모듈을 새로 세웠어요. 수분양 모듈의 첫 커밋에는 코드보다 기획 입력이 먼저 들어 있어요. 기획 문서의 메뉴 구조도를 기준으로 화면을 나누고, 상세 화면의 탭 순서도 구조도와 하나씩 맞췄어요. 진행하면서 기획과 협의해 명의 변경, 예약 현황, 자료 이관, 운영사 관리 메뉴를 새로 만들었고, 아직 서버가 없는 메뉴는 이름 앞에 ‘[예정]’을 붙여 어디까지 준비됐는지 보이게 했어요.",
    },
    {
      t: "p",
      c: "기획 문서에 없는 건 서버에 직접 물어봤어요. 관리자 화면에서 쓰는 등록, 승인, 거절 흐름을 개발 서버에서 실제로 돌려 보고, 결과가 문서와 다르거나 코드의 뜻이 불분명한 곳을 번호를 붙여 백엔드에 요청서로 보냈어요. 납부 상태와 당사자 역할 코드가 무슨 뜻인지, 상품 승인을 거절하면 어떤 상태가 되는지, 시즌 이름은 어디서 오는지 같은 것들이에요. 11월 첫 주에만 수분양 요청이 21번까지 쌓였고, 답이 오면 화면과 함께 모듈 문서를 다시 만들어 팀이 같은 내용을 보게 했어요.",
    },
    { t: "h2", c: "탭을 여러 개 열어 두고 일하는 직원들" },
    {
      t: "p",
      c: "옮기면서 실제로 일하는 모습에 맞춰야 하는 것도 있었어요. 부킹엔진 관리자에는 새 예약이나 변경을 서버가 바로 밀어 주는 실시간 알림(SSE)이 있었고, 이걸 어드민으로 함께 옮겼어요. 그런데 호텔 직원은 어드민을 탭 여러 개로 열어 두고 일해요. 탭마다 알림 연결을 하나씩 열면, 브라우저가 한 사이트에 열어 주는 연결 6개를 알림이 다 차지해서 예약 목록 같은 일반 조회가 멈춰요.",
    },
    { t: "demo", wide: true, el: <TabsDemo /> },
    {
      t: "p",
      c: "그래서 탭끼리 누가 연결을 쥘지 정하게 했어요. Web Locks로 호텔마다 락 하나를 두고, 락을 쥔 탭 하나만 실제로 연결을 열어요. 나머지 탭은 BroadcastChannel로 그 탭이 받은 알림을 나눠 받고, 연결을 쥔 탭이 닫히면 다음 탭이 이어받아요. 탭이 숨겨지면 연결을 끊었다가, 다시 보이면 연결하면서 그사이 놓친 알림을 채워요. 이 기능을 지원하지 않는 브라우저는 예전처럼 각자 연결해요.",
    },
    { t: "h2", c: "같은 숫자가 세 번 나오면, 안 맞는다고 읽어요" },
    { t: "demo", wide: true, el: <QueueDemo /> },
    {
      t: "p",
      c: "수분양의 처리 현황은 운영자가 아침에 가장 먼저 여는 화면이에요. 처음 화면에는 통계 줄 두 개와 ‘상태 롤업’ 탭이 있었는데, 숫자가 안 맞는다는 반응이 나왔어요. 실제 계약 39건을 하나씩 대조해 보니 숫자는 틀리지 않았어요. 롤업 탭의 7행은 전부 통계 줄 세 항목으로 설명됐고, 같은 수가 다른 이름으로 세 번 나오니 안 맞는다고 읽힌 거였어요.",
    },
    {
      t: "p",
      c: "그래서 탭을 없애고, 계약 하나가 거치는 단계를 네 개로 다시 짰어요. 이 과정에서 진짜 빠진 것도 찾았어요. 숙박권을 주는 ‘권리 부여’ 단계가 대기 목록에 없어서, 권리 부여만 남은 계약 5건이 ‘대기 없음’에 섞여 있었어요. 용어도 바꿨어요. ‘막힌 계약’은 ‘처리 대기 계약’으로, ‘대기 없음’은 ‘처리 완료’로요. 건수를 아직 못 받아 왔을 때는 0건이라고 쓰지 않고 그 항목을 아예 보여 주지 않게 했어요.",
    },
    { t: "h2", c: "단계를 나눈 위자드를 한 장으로" },
    {
      t: "p",
      c: "수분양자 등록, 숙박권 발행, 정산 명세 등록, 계약 상품 초안은 처음에 단계별 위자드였어요. 수분양자 등록이라면 명의자, 소유 관계, 계약 순서로 [다음]을 눌러 가는 식이에요. 권리 부여 위자드는 이미 10월에 네 단계를 세 단계로 줄이면서, 계약을 고르는 단계와 그 계약의 맥락을 한 화면에 모았어요. 앞 단계에서 고른 계약이 다음 단계에서 안 보이면, 운영자는 지금 무엇에 숙박권을 주는지 다시 확인하러 돌아가야 했기 때문이에요.",
    },
    {
      t: "p",
      c: "그래도 단계를 오가며 길을 잃는 일이 이어져서, 11월에는 위자드 네 개를 모두 어드민 공통 드로어 모양에 맞춰 카드가 세로로 이어지는 한 장으로 바꿨어요. 무엇을 입력해야 하는지 처음부터 끝까지 한눈에 보이게요. 단계마다 [다음]에서 하던 검사는 저장 직전 한 번으로 모았고, 막힌 칸은 그 칸이 있는 카드 안에 ‘저장 막힘’으로 보여 줘요. 칸끼리의 순서는 화면이 대신 지켜요. 호실을 고르기 전에는 계약 상품 칸을 숨기고, 호실을 바꾸면 그 호실에 맞지 않는 상품 선택은 비워요.",
    },
    { t: "h2", c: "예약은 계약 먼저, 결제는 서버가 확정할 때까지" },
    {
      t: "p",
      c: "대리예약은 관리자가 객실 주인 대신 예약을 잡아 주는 화면이에요. 계약마다 쓸 수 있는 숙박권과 시즌, 별장형 상품의 하루 객실 수와 한 달 박 수 한도가 달라서, 날짜부터 고르면 거의 매번 ‘예약 불가’를 만나요. 그래서 계약을 고르기 전에는 인원, 객실, 일정 칸을 숨기고 ‘계약을 먼저 골라 주세요’ 한 줄만 보여 줘요. 계약을 고르면 한도와 잔여를 등록 전에 먼저 판정하고 견적까지 보여 줘서, 저장을 눌러서야 막히는 일이 없게 했어요.",
    },
    {
      t: "p",
      c: "막혔을 때 보여 주는 문구도 다시 썼어요. 처음에는 사유를 빗금으로 이어 붙인 한 줄이었는데, 제목을 ‘이 날짜 예약 불가’로 두고 사유마다 한 줄씩 나눴어요. 숙박권이 남아 있는데도 막히는 경우는 대부분 시즌이 겹친 탓이라서, 쓸 수 있는 시즌을 보여 주는 안내는 같은 날 세 번 바꿨어요. 객실 칸 위의 글 상자로 시작해, 겹침을 빨간 캡션으로 표시해 보고, 마지막에는 시설 예약 화면의 운영 시간표처럼 날짜 축 위에 시즌 막대를 그리고 겹친 구간에 빨간 띠를 둘렀어요. 운영자가 이미 다른 메뉴에서 보던 표기를 그대로 써서 따로 배우지 않아도 되게요.",
    },
    {
      t: "p",
      c: "고객이 쓰는 예약 웹에서는 결제가 끝나는 순간을 다시 정했어요. 결제는 팝업 창에서 하고, 부모 창은 팝업이 닫혔는지와 서버의 결제 상태를 함께 봐요. 12월 실제 운영 환경 테스트에서 후불로 예약하고 카드 등록 창을 닫았더니, 서버는 예약을 확정했는데 화면은 ‘사용자 취소’로 끝났어요. 창이 닫히고 1.5초 안에 서버 확정이 오지 않으면 취소로 판단하고 있었는데, 서버 확정은 몇 초에서 몇십 초 늦게 올 수 있었어요. 아래에서 서버 확정이 얼마나 늦게 오는지 바꿔 보세요.",
    },
    { t: "demo", wide: true, el: <GraceDemo /> },
    {
      t: "p",
      c: "기다리는 시간은 30초로 늘리고, 한 번 기다렸다 판단하는 대신 1초마다 상태를 보다가 30초가 지나도록 결제 전일 때만 취소로 확정하게 바꿨어요. 이건 안전망이고, 실제 해법은 같은 날 함께 넣었어요. 결제창의 복귀 페이지가 부모 창에 ‘성공’을 직접 알리고, 부모 창은 그 신호를 받았으면 창이 닫혀도 취소로 보지 않아요. 몇 초 기다리면 될 거라고 짐작하는 대신, 결과는 보내는 쪽이 알려 주게 했어요.",
    },
    { t: "h2", c: "안 되는 일은, 왜 안 되는지 말하는 화면" },
    {
      t: "p",
      c: "서버가 아직 없는 수분양 화면은 기획과 디자인 검토를 미루지 않으려고 가짜 데이터로 먼저 만들었어요. 11월에 20개 화면을 하나씩 열어 실제로 저장해 보는 전수 점검을 하다가, 그중 8개가 서버에 요청을 보내지 않으면서 ‘저장되었습니다’를 띄우는 걸 찾았어요. 검토용으로 편하게 만든 동작이 운영자에게는 저장된 것처럼 보이는 거였어요. 아래에서 저장을 누르고, 새로고침을 눌러 보세요.",
    },
    { t: "demo", wide: true, el: <FalseSaveDemo /> },
    {
      t: "p",
      c: "문구만 지우면 목록 값은 여전히 바뀌어 보이고, 버튼만 남기면 눌러도 아무 일이 없어서 더 헷갈려요. 그래서 버튼을 잠그고 이유를 옆에 늘 보이게 했고, 가짜 데이터에 값이 들어가는 동작과 저장 함수까지 막았어요. 서버가 붙는 날에는 화면마다 설정값 하나만 바꾸면 한꺼번에 풀려요. 부킹 모듈에서는 반대 방향을 정리했어요. 조회가 실패했는데 ‘제휴사가 없습니다’나 0건, 꺼진 스위치로 보이던 화면들을 모아, 권한이 없으면 ‘조회 권한이 없습니다’, 그 밖의 실패면 ‘불러오지 못했습니다’와 [다시 시도]를 보여 주는 공용 부품을 만들고 20여 곳에 붙였어요.",
    },
    {
      t: "p",
      c: "권한 없는 버튼도 같은 질문이었어요. 처음에는 누를 수 없는 버튼은 숨기는 편이 깔끔하다고 봤는데, 사흘 뒤 현장에서 ‘등록 창을 다 채웠는데 등록 버튼이 어디 갔지?’라는 말이 나왔어요. 숨긴 버튼은 ‘이 기능이 없다’로 읽히고, 실제 이유인 ‘권한이 없다’는 전해지지 않았어요. 그래서 버튼은 항상 보여 주고, 누르면 어떤 권한이 없는지와 관리자에게 요청하라는 안내를 띄우게 바꿨어요. 수분양자 상세의 ‘동일인 후보’ 표시는 반대로 뺐어요. 이름과 가린 연락처만으로는 같은 사람인지 알 수 없어서, 화면이 추측해 보여 주는 대신 직원이 확인하고 합치는 메뉴로 옮겼어요.",
    },
    { t: "h2", c: "피드백은 번호째로 받아서 번호째로 닫았어요" },
    {
      t: "p",
      c: "11월 중순부터 기획의 버그 리포트, UX 검증 목록, QA 테스트 케이스가 번호를 달고 들어왔어요. 저는 커밋 제목에 그 번호를 그대로 적고, 화면 단위로 묶어서 반영했어요. 예를 들어 수분양의 UX 검증 반영은 계약, 수분양자, 소유 현황, 숙박권과 정산, 명의 변경 다섯 묶음으로 나눠 같은 날 올렸어요. 저장할 때 비어 있는 필수 칸과 형식 오류를 그 칸 바로 아래에 보여 주고, 추가 창을 닫으면 보던 상세로 돌아가게 하는 것 같은 수정들이에요. ‘조회 전용’으로 정해 뒀던 예약 취소처럼 요구가 바뀐 건, 예전 메모를 지우지 않고 새 요구 번호로 갱신해서 왜 바뀌었는지 남겼어요.",
    },
    {
      t: "lessons",
      items: [
        ["화면보다 구조를 먼저", "기획의 메뉴 구조도와 서버 응답을 먼저 맞추고, 빈 곳은 번호 붙인 요청서로 물어요."],
        ["일하는 모습에 맞추기", "탭을 여러 개 열어 두는 직원, 날짜부터 고르는 관리자처럼 실제 쓰는 방식에서 출발해요."],
        ["순서는 화면이 지키게", "먼저 골라야 할 것 전에는 다음 칸을 보여 주지 않아요."],
        ["안 되면 이유를", "숨기거나 추측하지 않고, 왜 안 되는지와 다음에 할 일을 말해요."],
      ],
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["회사 컴퓨터에서 추출한 본인 커밋 diff (2026-12-25)", "수분양 모듈 1,049/1,066 · 어드민 부킹 모듈 778/959 · 부킹 관리자 112/123 · 예약 웹 137/246"],
        ["커밋 66f0693d14 · d4146bd44a · 9a1b678673", "수분양 첫 커밋 ‘스캐폴드 + 기획 입력’ · 메뉴 구조도 기준 상세 탭 · 메뉴 4개 신설"],
        ["커밋 53603051b6 · 5d0a99983f · 3253e9d851 (2026-11-05)", "백엔드 요청 11~21 · 실서버 쓰기 흐름 시험"],
        ["커밋 795315b631 · 629e90d1e5 · 6dec5f6c1b", "실시간 알림 이관 · 실서버 연결 · 탭별 연결 → 리더 탭 하나"],
        ["커밋 4170f679fa (2026-11-09)", "처리 현황 4단계 재설계 · 실데이터 39건 대조 · 권리 부여 단계 추가"],
        ["커밋 bc943dff27 · aad102a26d", "권리 부여 4단계 → 3단계 · 등록 위자드 → 한 장"],
        ["커밋 9a91be978f · 765c059420 · cf669d931b · 0e6ccb0949 → d93ad33bd2 → bdddb66ba3", "대리예약 계약 먼저 · 사전 판정 · 막힘 안내 · 시즌 간트"],
        ["커밋 5f9f13b9 · 6ac8e369 (2026-12-11)", "결제창 닫힘 대기 1.5초 → 30초 · 복귀 페이지의 성공 신호"],
        ["커밋 f87e45a531 · b64b28aa7b · ea87414199 · 1e8aa83b84", "거짓 저장 8화면 차단 · 공용 실패 상태 부품 · 권한 없는 버튼 항상 표시 · 동일인 후보 표시 제거"],
        ["커밋 ff9f2de4ec · 99a1cc97e6 · 70edce7e41 · 4f8a690e5c · d9a82f7301 · 31da6ec153", "UX 검증 다섯 묶음 · 기획 버그 리포트 반영"],
      ],
    },
  ],
};
