// Hotel booking engine at Dowhat: customer booking web (Next 14) + admin (Vite, React 18).
// Source: commits exported from the company machine (2026-12-25): dowhat_booking_customer / _engine_user
// (same work on two remotes, 115 identical commits) and dowhat_booking_engine_admin.
// Quoted: 5f9f13b9 · de88ff58 · 37118497 · 6ac8e369 (payment popup), 430e7099 → 9e8fd7b5 (sparse upselling),
// e925a604 (Promise.all 403), daafad05 (request amplification), 03551adb, 2cbdf8c6, be4efdbe, b045a96f.
// The admin's booking-engine module (moved into the operations admin): 795315b631 · 629e90d1e5 · 6dec5f6c1b (SSE per tab),
// a0925d14be · 794dda36da · b64b28aa7b (failed reads shown as "none"), 4f0ace8cee · 97dea3fc27 · 444b920cb8 · 237875f3f6.
// Client hotels, chains, people, reservation ids and hosts are left out. Demo amounts are illustrative.
import { useEffect, useState } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

/* Demo 1: the payment window closes; the server confirms some seconds later. Who wins? */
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
function SparseDemo() {
  const [fixed, setFixed] = useState(false);
  const [refreshed, setRefreshed] = useState(false);
  useEffect(() => setRefreshed(false), [fixed]);
  // before: compressed → the late checkout lands in slot 0 (minibar's slot), then the draft is dropped on refresh
  const view = refreshed
    ? fixed
      ? [undefined, { id: 5 }]
      : []
    : fixed
      ? [undefined, { id: 5 }]
      : [{ id: 5 }];
  const room = 60000;
  const total = room + view.reduce((n, s) => n + (s ? OPTS.find((o) => o.id === s.id)!.price : 0), 0);
  return (
    <div className={d.sparse}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전 · flatMap</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 후 · 한 칸씩</button>
      </div>
      <p className={d.sparseArr}>
        고른 배열 <code>[ , {"{"} id: 5 {"}"}]</code> → 정리 후 <code>{JSON.stringify(view.map((s) => (s ? s.id : null)))}</code>
      </p>
      <ul className={d.sparseList}>
        {OPTS.map((o, i) => {
          const s = view[i];
          const shown = s ? OPTS.find((x) => x.id === s.id)! : null;
          return (
            <li key={o.id} data-on={!!s || undefined} data-wrong={!!s && s.id !== o.id ? "" : undefined}>
              <span>{o.name}</span>
              <b>{shown ? `✓ ${shown.name} ${shown.price.toLocaleString()}원` : "선택 안 함"}</b>
            </li>
          );
        })}
      </ul>
      <div className={d.sparseFoot}>
        <button type="button" className={d.pickGo} onClick={() => setRefreshed(true)} disabled={refreshed}>고객정보 화면에서 새로고침</button>
        <p>
          합계 <b>{total.toLocaleString()}원</b>
          {refreshed && !fixed && " · 업셀링이 빠지고 객실 요금만 남았어요"}
        </p>
      </div>
    </div>
  );
}

/* Demo 2: one SSE per tab vs one leader tab per hotel. Chrome allows 6 HTTP/1.1 connections per site. */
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

function EmptyOrFailedDemo() {
  const [fixed, setFixed] = useState(false);
  const [at, setAt] = useState(1);
  const res = RESPONSES[at];
  const none = "요금 코드가 있는 제휴사가 없습니다";
  const said = !fixed || res.key === "empty" ? none : res.key === "forbidden" ? "조회 권한이 없습니다" : "불러오지 못했습니다";
  const button = fixed && res.key === "error" ? "[다시 시도]" : "없음";
  const lie = !fixed && res.key !== "empty";
  return (
    <div className={d.fs}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 후 · b64b28aa7b</button>
      </div>
      <div className={d.fsPick} role="group" aria-label="서버 응답">
        <span>서버 응답</span>
        {RESPONSES.map((r, i) => (
          <button key={r.key} type="button" aria-pressed={at === i} onClick={() => setAt(i)}>{r.label}</button>
        ))}
      </div>
      <dl className={d.fsState} data-text="">
        <div><dt>서버의 실제 상태</dt><dd>{res.server}</dd></div>
        <div><dt>화면이 한 말</dt><dd data-lie={lie || undefined}>{said}</dd></div>
        <div><dt>화면에 있는 버튼</dt><dd>{button}</dd></div>
      </dl>
      <p className={d.fsOut} data-bad={lie || undefined}>
        {lie
          ? "제휴사가 없는 게 아니라 못 받아 온 건데, 화면은 ‘없다’고 말해요."
          : res.key === "forbidden"
            ? "다시 시도해도 풀리지 않는 실패라 버튼을 두지 않아요."
            : res.key === "error"
              ? "일시적인 실패만 다시 시도할 수 있어요."
              : "정말 없을 때만 ‘없습니다’라고 말해요."}
      </p>
    </div>
  );
}

/* Demo 4: the amount field that dropped the dot and the sign */
const AMOUNTS = ["1000.5", "-1000", "30000"];

function AmountDemo() {
  const [fixed, setFixed] = useState(false);
  const [typed, setTyped] = useState(AMOUNTS[0]);
  const n = Number(typed);
  const kept = fixed ? typed : Number(typed.replace(/[^0-9]/g, "")).toLocaleString("ko-KR");
  const error = n < 0 ? "환불 금액은 음수일 수 없습니다" : !Number.isInteger(n) ? "원 단위 정수만 입력 가능" : null;
  const changed = !fixed && Number(typed.replace(/[^0-9]/g, "")) !== n;
  const enabled = fixed ? !error : true;
  return (
    <div className={d.fs}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 후 · 97dea3fc27 · 237875f3f6</button>
      </div>
      <div className={d.fsPick} role="group" aria-label="부분 환불 금액에 입력한 값">
        <span>입력한 값</span>
        {AMOUNTS.map((x) => (
          <button key={x} type="button" aria-pressed={typed === x} onClick={() => setTyped(x)}>{x}</button>
        ))}
      </div>
      <dl className={d.fsState} data-text="">
        <div><dt>칸에 남은 값</dt><dd data-lie={changed || undefined}>{kept}</dd></div>
        <div><dt>칸 아래 안내</dt><dd>{fixed && error ? error : "없음"}</dd></div>
        <div><dt>환불 실행 버튼</dt><dd data-lie={(changed && enabled) || undefined}>{enabled ? "켜짐" : "꺼짐"}</dd></div>
      </dl>
      <p className={d.fsOut} data-bad={changed || undefined}>
        {changed
          ? "넣은 값과 다른 금액이 칸에 남았고, 버튼은 눌러도 되는 상태예요."
          : fixed && error
            ? "입력은 그대로 두고, 검사가 이유를 말하며 막아요."
            : "정수 금액은 전과 똑같이 동작해요."}
      </p>
    </div>
  );
}

export const booking: Episode = {
  slug: "booking",
  company: "두왓",
  name: "호텔 부킹엔진 (예약 웹 · 관리자 · 어드민 모듈)",
  period: "2026.09 – 2026.12",
  title: ["결제창이 닫히고 1.5초,", "예약은 됐는데 화면은 취소였다"],
  crew: "예약 웹 · 관리자 저장소 4–5명 · 어드민은 23명이 커밋한 저장소",
  share: "관리자 91% · 예약 웹 56% · 어드민 모듈 81%",
  stack: ["Next.js 14", "React 18", "TypeScript", "react-query 5", "zustand", "Vite", "i18next", "Vitest", "Playwright", "SSE", "Web Locks"],
  intro: [
    "호텔이 자기 홈페이지에 붙여 쓰는 예약 시스템이에요. 고객이 객실과 옵션을 고르고 결제하는 예약 웹, 호텔이 요금과 재고, 패키지, 쿠폰을 관리하는 관리자 화면 두 개를 10월 중순부터 12월 말까지 맡았어요. 관리자 쪽은 같은 기간 저장소 커밋 123건 중 112건, 예약 웹은 246건 중 137건이 제 커밋이에요. 그 전 9월부터는 같은 관리 화면을 운영 어드민 안의 모듈로 옮기는 일도 했고, 그 이야기도 이 글 뒷부분에 함께 썼어요.",
    "12월 11일, 실제 운영 환경에서 예약 테스트를 했어요. 후불로 예약하고 카드 등록 창을 닫았더니, 서버는 예약을 확정했는데 화면은 ‘사용자 취소’로 끝났어요. 숫자 하나가 문제였어요. 아래에서 서버 확정이 얼마나 늦게 오는지 바꿔 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <GraceDemo /> },
    { t: "h2", c: "결제창이 닫힌 걸 ‘취소’로 볼 때까지 1.5초" },
    {
      t: "p",
      c: "결제는 팝업 창에서 해요. 부모 창은 팝업이 닫혔는지와 서버의 결제 상태를 함께 봐요. 창이 닫혔는데 상태가 아직 결제 전(CREATED, PREPARING, PREPARED)이면 고객이 결제를 포기한 걸로 판단해요. 문제는 판단을 내리기 전 기다리는 시간이 1.5초였다는 거예요. 카드 등록이나 결제를 마치고 창이 닫혀도, 서버의 확정은 몇 초에서 몇십 초 늦게 올 수 있어요. 그 사이에 화면이 먼저 ‘취소’를 확정해 버렸어요.",
    },
    {
      t: "code",
      title: "src/features/payment/lib/use-checkout-popup-payment.ts",
      src: "커밋 5f9f13b9 · 2026-12-11 ‘결제창이 닫혀도 30초간 서버 확정을 기다린 뒤에만 취소로 판단’",
      lines: [
        { t: "const NO_PAYMENT_RESULT_TIMEOUT_MS = 40_000;" },
        { t: "const POPUP_CLOSE_GRACE_MS = 1_500;", m: "del" },
        { t: "const POPUP_CLOSE_GRACE_MS = 30_000;", m: "add" },
        { t: "const POPUP_CLOSE_CHECK_INTERVAL_MS = 1_000;", m: "add" },
        { t: "" },
        { t: "graceTimerRef.current = window.setTimeout(() => { … finishCancel() }, GRACE);", m: "del" },
        { t: "graceTimerRef.current = window.setInterval(() => {", m: "add" },
        { t: "  const stillPrePayment = status === null || PRE_PAYMENT_STATUSES.has(status);", m: "add" },
        { t: "  if (!stillPrePayment) { clearInterval(…); return; }   // 결제 진입 → polling 결과에 맡김", m: "hit" },
        { t: "  if (Date.now() - closedAt >= POPUP_CLOSE_GRACE_MS) finishCancel();", m: "add" },
        { t: "}, POPUP_CLOSE_CHECK_INTERVAL_MS);", m: "add" },
      ],
      cap: "한 번 기다렸다가 판단하던 타이머를, 1초마다 상태를 보다가 30초가 지나도록 결제 전일 때만 취소로 확정하는 방식으로 바꿨어요.",
    },
    {
      t: "p",
      c: "같은 날 앞선 커밋(6ac8e369)에서는 다른 길도 열었어요. 결제창의 복귀 페이지가 결제 id 만 받아도 부모 창에 postMessage 로 ‘성공’을 알리고, 부모 창은 그 신호를 받았으면 창이 닫혀도 취소로 보지 않아요. 기다리는 시간을 늘리는 건 안전망이고, 진짜 해법은 결제창이 직접 결과를 알려 주는 쪽이에요.",
    },
    { t: "h3", c: "그리고 그 수정이 다음 버그를 만들었어요" },
    {
      t: "diff",
      title: "src/page-modules/reservation/lib/use-reservation-submit.ts",
      labels: ["37118497 · 후불이면 결제창을 띄우지 않음", "de88ff58 · 몇 시간 뒤"],
      before: [
        { t: "// 후불을 고르면 지금 결제하지 않으므로(현장 수납)" },
        { t: "// 결제창을 띄우지 않는다." },
        { t: "expectsPayment:" },
        { t: "  totalPayableAmount > 0 && paymentType !== 'POSTPAID',", m: "del" },
      ],
      after: [
        { t: "// 후불이어도 금액이 있으면 서버가 카드 등록(빌키) 창을 요구한다." },
        { t: "// 클릭 순간에 창을 미리 열어 두지 않으면 응답 뒤에 여는 창은" },
        { t: "// 브라우저가 팝업으로 막는다." },
        { t: "expectsPayment: totalPayableAmount > 0,", m: "add" },
      ],
      cap: "‘후불이면 결제창이 필요 없다’는 가정이 틀렸어요. 후불도 카드 등록 창은 필요했어요.",
    },
    {
      t: "p",
      c: "브라우저는 사용자가 클릭한 바로 그 순간에 연 창만 허용해요. 클릭 → 서버 요청 → 응답을 받은 뒤 window.open 을 부르면, 이미 클릭의 ‘사용자 활성화’가 지나서 팝업 차단에 걸려요. 그래서 이 코드는 원래 클릭 순간에 빈 결제창을 먼저 열어 두고, 응답이 오면 그 창의 주소를 바꾸는 방식이었어요. 후불이면 창을 미리 열지 않게 바꾸자, 서버가 카드 등록 창을 요구한 경우에 첫 클릭은 실패하고 두 번째 클릭에야 열렸어요. 같은 날 결제 흐름 커밋이 네 개 이어졌고, 하나를 고치면 바로 옆의 가정이 깨졌어요.",
    },
    { t: "h2", c: "두 번째 옵션만 골랐더니 첫 번째 칸에 붙었어요" },
    {
      t: "p",
      c: "객실마다 선택형 부가 상품(업셀링)이 있어요. 고객이 고른 상태는 배열에 담고, 화면은 배열의 인덱스를 상품 목록의 인덱스로 써요. 그런데 두 번째 옵션만 고르면 배열은 [빈칸, 선택] 이 돼요. 직접 해 보세요.",
    },
    { t: "demo", wide: true, el: <SparseDemo /> },
    {
      t: "diff",
      title: "src/page-modules/reservation/ui/ReservationDetailPage.tsx",
      labels: ["430e7099 · 10월 28일", "9e8fd7b5 · 다음 날"],
      before: [
        { t: "const nextUpselling = room.selectedUpselling" },
        { t: "  .flatMap((selection) => {", m: "del" },
        { t: "    const current = currentById.get(…);" },
        { t: "    if (!current) return [];" },
        { t: "    return [{ upselling: current, count, date }];" },
        { t: "  });" },
      ],
      after: [
        { t: "// optionalList 순서로 한 칸씩 재구성 —" },
        { t: "// 압축(flatMap)하면 선택이 다른 상품 칸으로 밀린다." },
        { t: "selectedUpselling: reconcileSelectedUpselling(", m: "add" },
        { t: "  room.selectedUpselling," },
        { t: "  detail.upselling.optionalList," },
        { t: ")," },
      ],
      cap: "앞 커밋이 만든 회귀예요. 재현: 옵션 두 개 중 두 번째만 고르고 새로고침하면 90,000원이 60,000원으로 줄었어요.",
    },
    {
      t: "p",
      c: "flatMap 은 빈칸을 건너뛰고 결과를 앞으로 당겨요. [빈칸, 레이트 체크아웃] 이 [레이트 체크아웃] 이 되니, 화면은 0번 칸, 즉 미니바 세트 자리에 레이트 체크아웃을 붙였어요. 이름이 어긋났고, 같은 상품이 두 칸에 생기자 세션에 저장해 둔 예약 초안이 중복으로 버려졌어요. 그래서 새로고침하면 업셀링이 빠지고 객실 요금만 남았어요.",
    },
    {
      t: "code",
      title: "src/page-modules/reservation/lib/reconcile-selected-upselling.ts",
      src: "커밋 9e8fd7b5 · 테스트 4개 함께 추가",
      lines: [
        { t: "const previousById = new Map<number, SelectedUpselling>();" },
        { t: "// sparse 배열(빈칸)은 forEach 가 건너뛴다. 중복이면 수량이 있는 쪽을 우선한다.", m: "hit" },
        { t: "selected.forEach((selection) => { … previousById.set(id, selection) });" },
        { t: "" },
        { t: "return optionalList.map((current) => {", m: "add" },
        { t: "  const previous = previousById.get(current.upsellingId);", m: "add" },
        { t: "  …허용되지 않은 날짜는 버리고, 날짜가 없으면 수량 0", m: "add" },
        { t: "});", m: "add" },
      ],
      cap: "고른 배열을 기준으로 줄이지 않고, 상품 목록을 기준으로 한 칸씩 다시 만들어요. 짝은 인덱스가 아니라 상품 id 로 찾아요.",
    },
    {
      t: "p",
      c: "근본 원인은 인덱스를 정체성으로 쓴 설계예요. 지금이라면 선택 상태를 배열이 아니라 상품 id 를 키로 하는 객체(Record<upsellingId, 선택>)로 두겠어요. 그러면 빈칸이라는 상태 자체가 생기지 않아요. 수정은 배열 모양을 유지해야 하는 화면이 많아서 정리 함수 하나로 막았고, 그 대신 ‘두 번째만 고른 경우’, ‘같은 상품이 두 번’, ‘허용되지 않은 날짜’, ‘응답에서 사라진 상품’을 테스트로 고정했어요.",
    },
    { t: "h2", c: "쓰지도 않는 응답의 403 이 화면을 통째로 비웠어요" },
    {
      t: "p",
      c: "관리자 쪽 이야기예요. 서버가 지점 사용자에게 알림 정책 읽기 권한을 열어 줬는데, 지점 계정으로 들어가면 제목만 남고 화면이 비어 있었어요.",
    },
    {
      t: "diff",
      title: "src/pages/setting/Notification/Notification.tsx",
      labels: ["수정 전", "e925a604 · 2026-10-30"],
      before: [
        { t: "const [ev, et, sd, rc] = await Promise.all([" },
        { t: "  fetchAdminRecipients(),", m: "del" },
        { t: "  fetchNotificationEvents()," },
        { t: "  fetchNotificationEventTypes()," },
        { t: "  fetchNotificationSender()," },
        { t: "]);" },
        { t: "setEvents(ev); setEventTypes(et); setSender(sd); setRecipients(rc);", m: "del" },
      ],
      after: [
        { t: "// Promise.all 로 묶으면 그 하나가 나머지까지 끌고 내려가 화면이 통째로 빈다.", m: "hit" },
        { t: "const [ev, et, sd] = await Promise.all([" },
        { t: "  fetchNotificationEvents().catch(() => null),", m: "add" },
        { t: "  fetchNotificationEventTypes().catch(() => null),", m: "add" },
        { t: "  fetchNotificationSender().catch(() => null),", m: "add" },
        { t: "]);" },
        { t: "if (ev) setEvents(ev); if (et) setEventTypes(et); if (sd) setSender(sd);", m: "add" },
      ],
      cap: "관리자 수신 이메일 섹션은 이미 {false && …} 로 숨겨져 있었어요. 보이지도 않는 섹션의 조회가 지점 계정에서 403 을 냈어요.",
    },
    {
      t: "p",
      c: "Promise.all 은 하나라도 실패하면 전체가 reject 돼요. 네 조회 중 하나가 403 이면 나머지 셋의 결과도 버려지고, setState 는 한 줄도 실행되지 않아요. 같은 의도라면 Promise.allSettled 로 결과를 하나씩 받는 게 더 정확해요. 이 수정은 각 조회에 .catch 를 붙여 실패를 null 로 바꾸는 방식이었는데, 그러면 ‘권한이 없어서 없음’과 ‘네트워크 오류라서 없음’이 구분되지 않아요. 지금이라면 allSettled 로 받아 403 은 그 섹션만 숨기고, 다른 실패는 섹션 자리에 다시 시도 버튼을 두겠어요.",
    },
    { t: "h2", c: "조회 흐름 한 번에 요청 30건, 고친 뒤 5건" },
    {
      t: "p",
      c: "12월 8일, 예약 사이트의 API 호출을 정리했어요(daafad05). 재고, 상세, 견적, 결제묶음 조회가 실패하면 횟수 제한 없이 다시 시도하고 있었어요. 서버가 403 이나 429 로 막아도 요청은 계속 나갔어요. 막는 이유가 ‘너무 많이 보내서’인데, 막히면 더 보내는 구조였어요. 카드와 목록, 헤더 링크의 prefetch 까지 켜져 있어서, 운영 환경에서 상품 조회 흐름 한 번에 요청이 30건 나갔어요.",
    },
    {
      t: "steps",
      items: [
        ["재시도는 3회까지, 403 · 429 는 즉시 실패", "차단 응답에는 다시 시도하지 않고 안내 팝업을 한 번만 띄워요. 로그아웃이나 자동 이동은 하지 않아요."],
        ["차단으로 실패한 쿼리는 탭 복귀 재조회도 생략", "창으로 돌아올 때마다 다시 조회하는 react-query 기본 동작이 차단을 다시 두드리지 않게 했어요."],
        ["prefetch 를 끄고, 바뀌지 않는 데이터는 다시 받지 않기", "호텔, 체인, 통화 정보는 로그인 전후 응답이 같다는 걸 개발 서버에서 확인하고 로그인과 지점 전환 때 다시 받지 않게 했어요."],
        ["빠져 있던 갱신 계기는 추가", "줄이기만 하지 않았어요. 결제 성공과 지연, 취소, 멤버십 가입, 쿠폰 사용 뒤에는 갱신이 필요한데 빠져 있었어요. 마이페이지 쿼리 키 오타도 이때 찾았어요."],
      ],
    },
    {
      t: "p",
      c: "허그소프트 시절 BIZA 에서는 429 를 받으면 페이지를 새로고침했어요. 새로고침이 요청을 처음부터 다시 보내니 429 를 더 부르는 구조였죠. 4년 뒤 같은 숫자를 다시 만났을 때는, 차단 응답을 ‘다시 하지 말라는 신호’로 다루는 쪽으로 정리할 수 있었어요.",
    },
    { t: "h2", c: "관리자 화면을 운영 어드민 안으로 옮겼어요" },
    {
      t: "p",
      c: "9월부터는 이 관리자 화면을 운영 어드민 안의 부킹엔진 모듈로 옮기는 일을 같이 했어요. 원본 관리자의 22개 화면을, 디자인 시스템을 설치해 쓰는 어드민의 모듈로 다시 만드는 일이에요. 같은 기간 그 모듈 커밋 959건 중 778건이 제 커밋이에요. 옮기고 나니 원래 저장소에서는 없던 문제가 셋 나왔어요.",
    },
    { t: "h2", c: "탭을 여섯 개 열면 예약 목록이 멈췄어요" },
    {
      t: "p",
      c: "첫 번째는 실시간 알림이에요. 원본 관리자에 있던 실시간 알림을 어드민 모듈로 함께 옮겼어요. 서버가 SSE(Server-Sent Events)로 새 예약이나 변경을 밀어 줘요. 호텔 직원은 어드민을 탭 여러 개로 열어 두고 일해요. 그런데 탭마다 SSE 연결을 하나씩 열고 있었고, Chrome 은 HTTP/1.1 에서 한 사이트에 연결을 6개까지만 열어요. 알림 스트림이 6개를 다 쥐면, 예약 목록 같은 일반 API 요청은 pending 으로 멈춰요.",
    },
    { t: "demo", wide: true, el: <TabsDemo /> },
    {
      t: "code",
      title: "packages/modules/booking-engine/…/realtime/notificationStreamLeader.ts",
      src: "커밋 6dec5f6c1b · 2026-11-17 · 테스트 244줄 함께 추가",
      lines: [
        { t: "// 방식: Web Locks(`navigator.locks`) 로 호텔별 락 1개 —", m: "hit" },
        { t: "//   락을 쥔 탭(리더)만 startStream 으로 실제 SSE 를 연다." },
        { t: "//   나머지 탭(팔로워)은 락 대기열에 서서 BroadcastChannel 로 리더의 신호를 받아 쓴다." },
        { t: "// 폴백: Web Locks 또는 BroadcastChannel 이 없으면 리더 선출 없이 바로 startStream(기존 동작)." },
        { t: "" },
        { t: "export function startStreamLeadership({ … }) {", m: "add" },
        { t: "  channel.postMessage({ type: 'signal', signal: s });   // 리더 → 팔로워", m: "add" },
        { t: "  channel.postMessage({ type: 'hello' });               // 새 탭 합류 → 갭필", m: "add" },
      ],
      cap: "브라우저 탭끼리 ‘누가 연결을 쥘지’를 정해요. 리더 탭이 닫히거나 숨겨지면 대기열의 다음 탭이 락을 이어받아요.",
    },
    {
      t: "p",
      c: "같은 커밋에서 탭이 숨겨지면 스트림을 끊고, 다시 보이면 다시 연결하면서 놓친 알림을 채우게(갭필) 했어요. 리더 선출을 지원하지 않는 브라우저는 예전처럼 직접 연결해요. 이 문제는 9월에 실시간 알림을 넣고(795315b631), 10월에 실서버에 붙인 뒤(629e90d1e5), 11월에야 원인을 찾았어요. 개발할 때는 탭을 한두 개만 열어서 드러나지 않았던 걸로 보여요. 서버를 HTTP/2 로 바꾸면 이 한도 자체가 사라지지만, 그건 프런트가 정할 수 있는 일이 아니라 프런트 안에서 해결했어요.",
    },
    { t: "h2", c: "실패한 조회가 ‘없습니다’라고 말했어요" },
    {
      t: "p",
      c: "앞의 403 은 화면을 통째로 비웠어요. 어드민 모듈의 403 은 반대로, 화면을 멀쩡하게 채운 채 틀린 말을 했어요. 11월 18일, 이 모듈을 개발 서버에서 테스트 케이스대로 눌러 보던 중이었어요. 요금형 제휴사 실적 탭에 ‘요금 코드가 있는 제휴사가 없습니다’가 떠 있었어요. 제휴사가 없는 게 아니었어요. 목록 조회가 403 으로 실패한 상태였어요.",
    },
    {
      t: "diff",
      title: "제휴사 실적 비교 화면 · 빈 상태 분기",
      labels: ["수정 전", "수정 후 · a0925d14be"],
      before: [
        { t: "if (rows.length === 0)", m: "del" },
        { t: "  return <EmptyState kind=\"empty-data\" … />;", m: "del" },
      ],
      after: [
        { t: "if (listStatus.isError)", m: "add" },
        { t: "  return <EmptyState kind=\"error\" onRetry={listStatus.onRetry} />;", m: "add" },
        { t: "if (rows.length === 0 && !listStatus.isLoading)", m: "add" },
        { t: "  return <EmptyState kind=\"empty-data\" … />;" },
      ],
      cap: "행이 0개면 무조건 ‘없음’이었어요. 실패했거나 아직 받는 중이어도 행은 0개예요.",
    },
    {
      t: "p",
      c: "빈 배열에는 뜻이 세 가지 있어요. 정말 없거나, 아직 못 받았거나, 받다가 실패했거나. 화면은 셋을 구분하지 않고 전부 ‘없음’이라고 말했어요. 한번 눈에 들어오니 같은 모양이 화면마다 보였어요.",
    },
    {
      t: "causes",
      items: [
        <><b>제휴사 판매실적 표는 0 / 0 / 0 / 0 이었어요.</b> 서버가 준 숫자가 아니라, 빈 목록을 화면이 합산해서 만든 0 이었어요.</>,
        <><b>프로모션 사용 내역은 ‘0건’이었어요.</b> 서버는 ‘아직 연결되지 않음’이라는 상태와 함께 건수를 비워서 줬는데, 화면이 빈 값을 0 으로 바꿨어요.</>,
        <><b>호텔 기능 설정은 스위치 네 개가 전부 OFF 였어요 (794dda36da).</b> 조회가 실패해 값이 없었을 뿐인데, 꺼 둔 것처럼 보였어요.</>,
        <><b>알림 정책은 끝나지 않는 로딩이었어요 (794dda36da).</b> 앞선 조회가 실패하자 뒤따르는 조회가 시작도 못 한 채 ‘불러오는 중’으로 남았어요.</>,
      ],
    },
    {
      t: "p",
      c: "하나씩 고치다가 같은 날 공용 부품으로 묶었어요. 실패를 두 갈래로만 나눠요. 403 이면 ‘조회 권한이 없습니다’를 보여 주고 버튼은 두지 않아요. 다시 시도해도 풀리지 않는 실패니까요. 그 밖의 실패는 ‘불러오지 못했습니다’와 [다시 시도]예요. 아래에서 서버 응답을 바꿔 가며 눌러 보세요.",
    },
    { t: "demo", el: <EmptyOrFailedDemo />, cap: "수정 전에는 세 응답 모두 같은 문장이 떠요." },
    {
      t: "code",
      title: "QueryFailedState.tsx",
      src: "커밋 b64b28aa7b · 2026-11-18 · 목록 상태 14종, 실패 화면 20여 곳 전환",
      lines: [
        { t: "export function QueryFailedState({ error, onRetry, size = 'sm' }: QueryFailedStateProps) {" },
        { t: "  const { t } = useTranslation('booking-engine');" },
        { t: "  if (isQueryForbidden(error)) {", m: "hit" },
        { t: "    return <EmptyState kind=\"forbidden\" size={size} title={t('title.load_forbidden')} … />;", m: "hit" },
        { t: "  }" },
        { t: "  return <EmptyState kind=\"error\" size={size} {...(onRetry ? { onRetry } : null)} />;" },
        { t: "}" },
      ],
      cap: "권한 없음에는 onRetry 를 넘겨도 버튼을 그리지 않아요.",
    },

    { t: "h2", c: "1000.5 를 넣었더니 10,005 원이 됐어요" },
    {
      t: "p",
      c: "예약 관리의 금액 칸에서도 화면이 넣은 값과 다른 말을 했어요. 부분 환불 금액에 1000.5 를 넣으면 칸이 소수점을 지워서 10,005 가 됐고, 실행 버튼이 켜졌어요. -1000 은 부호가 지워져 1,000 이 됐어요. 디자인 시스템의 숫자 입력 칸은 받지 않는 글자를 지우는 게 기본 동작이었어요. 친절하려던 동작이, 넣은 값을 말없이 다른 값으로 바꾸고 있었어요.",
    },
    { t: "demo", el: <AmountDemo />, cap: "안내 문구는 커밋에 적힌 그대로예요." },
    {
      t: "p",
      c: "고친 방법은 칸을 덜 똑똑하게 만드는 거였어요. 소수점과 부호를 그대로 받게 하고(allowDecimal, allowNegative), 받은 값을 검사가 막아요. 음수 요청은 다른 차단 훅이 막고 있어서 서버까지 가지는 않았다고 커밋에 적혀 있어요. 그래도 화면에는 1,000 이 찍혀 있었어요. 같은 동작이 일괄 요금 입력(1.5 가 15 로)과 옵션 취소 수량에서도 나와서 세 번을 따로 고쳤어요.",
    },
    { t: "h2", c: "그 밖에 커밋 본문에 원인을 적어 둔 것들" },
    {
      t: "causes",
      items: [
        <><b>다국어 입력이 타이핑하자마자 지워졌어요 (2cbdf8c6).</b> 언어 배열이 렌더마다 새로 만들어져 입력 컴포넌트의 effect 가 매번 바깥 값으로 덮어썼어요. 같은 파일의 다른 map 들처럼 useMemo 로 참조를 고정했어요. Onemove 의 체크박스, WOOTEEK 의 필터 라벨과 같은 계열의 버그예요.</>,
        <><b>셀 편집 창이 닫힐 때 한 번 작아졌다 사라졌어요 (03551adb).</b> 닫기를 누르면 부모가 선택 상태를 비워, 사라지는 애니메이션이 돌기 전에 내용이 먼저 기본값으로 바뀌었어요. 열려 있을 때의 props 를 기억해 닫히는 동안 유지했어요. 40ms 간격으로 크기를 재서 닫기 직후 높이가 403 에서 223 으로 줄던 것이 488 로 유지되는 걸 확인했어요.</>,
        <><b>운영 배포가 헬스체크에서 멈췄어요 (be4efdbe).</b> 로드밸런서의 헬스체크는 Host 헤더에 컨테이너의 IP 와 포트를 보내는데, 공개 호스트만 허용하는 middleware 가 이를 421 로 막아 새 컨테이너가 끝내 정상 판정을 받지 못했어요. 헬스체크 요청만 호스트 검사 전에 빈 200 으로 답하게 하고 회귀 테스트를 붙였어요.</>,
        <><b>토요일인 공휴일이 파란색이었어요 (f20ff93b → b045a96f).</b> 토요일 규칙의 CSS 명시도가 공휴일보다 높았어요. 고친 김에, 해마다 손으로 갱신해야 하는 공휴일 표를 음력 변환 계산으로 바꿨어요. 설, 부처님 오신 날, 추석과 대체공휴일은 계산하고, 선거일과 임시공휴일만 수동으로 두고, 2026–2027 공식 데이터와 전수 일치 테스트를 붙였어요.</>,
      ],
    },
    { t: "h2", c: "커밋 249건 중 244건은 AI 와 같이 썼어요" },
    {
      t: "p",
      c: "이 두 저장소의 제 커밋에는 거의 전부 Claude 공동 작성 표기가 있어요. 관리자 112건 중 110건, 예약 웹 137건 중 134건이에요. 그렇다고 맡겨 둔 건 아니에요. 위에서 인용한 커밋 본문처럼 증상, 원인, 재현 조건, 수정 전후 수치를 적게 했고, 수정마다 테스트나 실측을 붙였어요. 90,000원이 60,000원이 되던 재현, 403 에서 223 으로 줄던 높이, 30건에서 5건으로 줄어든 요청 수가 그 기록이에요. 디자인 시스템에서 얻은 결론과 같아요. AI 의 ‘다 했습니다’ 대신 수치와 테스트를 완료의 근거로 삼았어요.",
    },
    { t: "h2", c: "공통점" },
    {
      t: "causes",
      items: [
        <><b>‘보통은 이렇다’는 가정이 경계에서 깨졌어요.</b> 서버 확정은 보통 1.5초 안에 온다, 후불은 결제창이 필요 없다, 고객은 보통 첫 번째 옵션부터 고른다. 버그는 전부 그 ‘보통’ 바깥에서 났어요.</>,
        <><b>여러 개를 한 덩어리로 다뤘어요.</b> Promise.all 로 묶은 조회, flatMap 으로 압축한 선택. 하나의 실패나 빈칸이 나머지 전체에 번졌어요.</>,
        <><b>실패했을 때의 동작을 정하지 않았어요.</b> 무제한 재시도, 팝업 차단, 권한 없는 조회. 성공 경로는 다 동작했고, 실패 경로만 아무도 설계하지 않았어요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: "결제는 팝업 대신 결제사의 리다이렉트 방식과 서버 웹훅을 기준으로 두겠어요. 화면이 창의 열림과 닫힘으로 결과를 추측하지 않고, 서버가 확정한 상태만 읽게요. 팝업을 유지해야 한다면 postMessage 를 1차 신호로, 상태 polling 을 2차로, 기다림은 마지막 안전망으로 순서를 문서에 적겠어요.",
    },
    {
      t: "p",
      c: "선택 상태는 처음부터 id 를 키로 하는 객체로, 여러 조회는 allSettled 로, 재시도 정책은 API 클라이언트 한 곳에서 응답 코드별로 정하겠어요. 세 가지 모두 ‘실패하면 어떻게 되는가’를 화면을 만들기 전에 정하는 일이에요.",
    },
    { t: "quote", c: "성공 경로는 누구나 만든다. 결제창이 닫히는 순간, 두 번째만 고르는 손님, 403 하나가 무엇을 하는지 정하는 게 일이었다." },
    {
      t: "lessons",
      items: [
        ["시간에 기대지 말고 신호에", "몇 초 기다리면 될 거라는 판단은 운영 환경에서 깨져요. 결과는 보내는 쪽이 알려 주게 해요."],
        ["인덱스는 정체성이 아니에요", "배열의 자리로 짝을 맞추면 빈칸 하나에 전부 밀려요. 짝은 id 로 찾아요."],
        ["‘없음’과 ‘모름’을 나누기", "빈 목록, 권한 없음, 실패, 받는 중은 서로 다른 화면이에요. 지운 글자도 말을 해요."],
        ["실패도 설계 대상", "재시도 횟수, 차단 응답, 부분 실패를 성공 경로만큼 먼저 정해요."],
      ],
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["회사 컴퓨터에서 추출한 본인 커밋 diff (2026-12-25)", "예약 웹 137건(다른 원격과 115건 동일) · 관리자 112건 · 같은 기간 저장소 전체 대비 56% · 91%"],
        ["커밋 5f9f13b9 · 6ac8e369 · 37118497 · de88ff58 (2026-12-11)", "결제창 닫힘 대기 1.5초→30초 · postMessage 복귀 신호 · 후불 결제창과 팝업 차단"],
        ["커밋 430e7099 → 9e8fd7b5 (2026-10-28 – 29)", "flatMap 압축 회귀 · reconcileSelectedUpselling · 테스트 4개 · 90,000 → 60,000 재현"],
        ["관리자 커밋 e925a604 (2026-10-30)", "Promise.all 403 · 지점 알림 정책 빈 화면 · nav dataScope 정정"],
        ["커밋 daafad05 (2026-12-08)", "재시도 3회 · 403/429 즉시 실패 · prefetch 끔 · 상품 조회 흐름 요청 30 → 5"],
        ["커밋 2cbdf8c6 · 03551adb · be4efdbe · f20ff93b · b045a96f", "다국어 입력 참조 · 닫힘 깜빡임 실측 · 헬스체크 421 · 공휴일 계산"],
        ["커밋 795315b631 · 629e90d1e5 · 6dec5f6c1b", "실시간 알림 도입 · 실서버 연결 · 탭별 SSE → 리더 선출"],
        ["커밋 a0925d14be · 794dda36da · b64b28aa7b (2026-11-17 ~ 18)", "조회 실패를 ‘없음’·OFF·무한 로딩으로 보이던 화면 · 공용 실패 상태 부품 · 목록 상태 14종"],
        ["커밋 4f0ace8cee · 97dea3fc27 · 444b920cb8 · 237875f3f6", "1.5 → 15 · 1000.5 → 10,005 · -1000 → 1,000 · 소수·음수는 받아서 검사로 차단"],
        ["커밋 136523a0c3 · d3e9e32f23", "UX 과잉 수정 되돌림 · 섞여 들어간 삭제분"],
        ["커밋 본문의 Co-Authored-By 표기", "관리자 110/112 · 예약 웹 134/137"],
      ],
    },
  ],
};
