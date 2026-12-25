// Hotel guest web at Dowhat: remote waiting (online queue) + new dining reservation flow.
// Source: commits exported from the company machine (2026-12-25). Only the commits that carry the
// user's Claude co-author line are used (48 in the guest web repo, 45 in the dining/table repo);
// numbered-message commits in the same repos are treated as someone else's and left out.
// Quoted: 11cfcbeb (checkOutletClosed + KOR string), 6c2feb25 · bb627059 (value bugs, +1),
// 101e7d77 → 608775fe → 5e658123 (special code sync), ec3208f2 → 5215eeda (reservation number),
// 34528914 (default date), 441f9527 (payment return), 984c7d03…b0d78eb9 (z-index/max-height).
// Hotel, outlet, PG domains, keys and people are left out.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

/* Demo 1: the same outlet, judged by the old and the new rule order */
function oldClosed(op: boolean, auto: boolean, before: boolean) {
  if (op) return false; // 1. is_operating ON → 무조건 열림
  if (!auto) return true; // 2. 자동오픈 설정 없음 → 닫힘
  return before; // 3. 자동오픈 → 오픈시간 전이면 닫힘
}
function newClosed(op: boolean, auto: boolean, before: boolean) {
  if (!op) return true; // 1. is_operating OFF → 무조건 닫힘
  if (auto && before) return true; // 2. 자동오픈 + 오픈시간 전 → 닫힘
  return false; // 3. 열림
}
function OutletDemo() {
  const [op, setOp] = useState(true);
  const [auto, setAuto] = useState(true);
  const [before, setBefore] = useState(true);
  const a = oldClosed(op, auto, before);
  const b = newClosed(op, auto, before);
  const Row = ({ label, v, set }: { label: string; v: boolean; set: (x: boolean) => void }) => (
    <label className={d.qRow}>
      <span>{label}</span>
      <button type="button" role="switch" aria-checked={v} className={d.qSw} onClick={() => set(!v)}>
        <i />
      </button>
    </label>
  );
  return (
    <div className={d.queue}>
      <div className={d.qCtl}>
        <Row label="관리자 화면의 운영 스위치" v={op} set={setOp} />
        <Row label="자동 오픈 시간 설정" v={auto} set={setAuto} />
        <Row label="지금이 오픈 시간 전" v={before} set={setBefore} />
      </div>
      <div className={d.qOut}>
        <div data-diff={a !== b || undefined}>
          <small>수정 전 순서</small>
          <b data-closed={a || undefined}>{a ? "대기 불가" : "대기 가능"}</b>
        </div>
        <div>
          <small>수정 후 · 11cfcbeb</small>
          <b data-closed={b || undefined}>{b ? "대기 불가" : "대기 가능"}</b>
        </div>
      </div>
      <p className={d.qNote}>{a !== b ? "같은 업장인데 두 규칙의 답이 달라요." : "이 조합에서는 두 규칙의 답이 같아요."}</p>
    </div>
  );
}

/* Demo 2: default date is today, but today is not bookable */
const DAYS = [
  { d: 24, w: "목", ok: false },
  { d: 25, w: "금", ok: true },
  { d: 26, w: "토", ok: true },
  { d: 27, w: "일", ok: false },
  { d: 28, w: "월", ok: true },
];
function DateDemo() {
  const [fixed, setFixed] = useState(false);
  const sel = fixed ? 25 : 24;
  return (
    <div className={d.queue}>
      <div className={d.graceTabs} role="group" aria-label="버전">
        <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>수정 전 · 오늘</button>
        <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>수정 후 · 첫 예약 가능일</button>
      </div>
      <ul className={d.qCal}>
        {DAYS.map((x) => (
          <li key={x.d} data-off={!x.ok || undefined} data-sel={x.d === sel || undefined}>
            <small>{x.w}</small>
            <span>{x.d}</span>
          </li>
        ))}
      </ul>
      <p className={d.qNote}>
        {fixed
          ? "기본 선택은 예약 가능한 날 중에서만 골라요. 원이 검정으로 보여요."
          : "오늘(24일)은 당일 예약이 안 되는 날이에요. selected 와 disabled 가 같이 붙어 검정 원이 반투명 회색이 됐어요."}
      </p>
    </div>
  );
}

export const waiting: Episode = {
  slug: "waiting",
  company: "두왓",
  name: "호텔 고객 웹 (온라인 줄서기 · 다이닝 예약)",
  period: "2026.02 – 2026.12",
  title: ["‘운영하지 않습니다’ 자리에", "‘가능합니다’\u2060가 들어 있었다"],
  crew: "같은 기간 커밋한 사람 4명 (본인 포함)",
  share: "이 글에 쓴 본인 커밋 93건",
  stack: ["React", "Vite", "zustand", "i18next", "react-datepicker", "Swiper", "GA4"],
  intro: [
    "호텔 투숙객이 휴대폰으로 쓰는 웹이에요. 2월부터는 객실에서 레스토랑 대기를 거는 온라인 줄서기를, 3월부터는 레스토랑 예약 흐름을 새로 만들었어요. 두 저장소에는 다른 분의 커밋도 섞여 있어서, 이 글은 제 커밋 93건(줄서기 48 · 다이닝 45)만 다뤄요.",
    "줄서기는 기능이 단순해 보여요. 업장 목록을 보고, 열려 있으면 대기를 걸고, 내 순서를 봐요. 그런데 ‘열려 있다’를 판단하는 규칙 하나가 순서를 잘못 타고 있었어요. 아래 스위치를 바꿔 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <OutletDemo /> },
    { t: "h2", c: "‘열려 있나’를 묻는 조건 세 개, 순서가 문제였어요" },
    {
      t: "p",
      c: "업장이 대기를 받는지는 세 가지로 정해져요. 관리자가 켜고 끄는 운영 스위치(is_operating), 자동 오픈 시간 설정, 그리고 지금이 오픈 시간 전인지. 원래 함수는 운영 스위치가 켜져 있으면 다른 걸 보지 않고 ‘열림’을 돌려줬어요. 예를 들어 자동 오픈을 9시로 걸어 둔 업장도 스위치만 켜져 있으면 7시에 대기를 받았어요. 반대로 스위치가 꺼져 있어도 자동 오픈이 설정돼 있으면 시간이 지나 열렸어요. 이건 원래 주석에 적힌 의도였는데, 이 커밋에서 ‘꺼져 있으면 무조건 닫힘’으로 정리했어요.",
    },
    {
      t: "code",
      title: "src/pages/remote_waiting_page/store/remoteWaitingStore.js · checkOutletClosed",
      src: "커밋 11cfcbeb · 2026-03-23 ‘is_operating==0 무조건 닫힘’",
      lines: [
        { t: "// 1. is_operating ON → 무조건 열림", m: "del" },
        { t: "if (outlet.is_operating == 1) return false;", m: "del" },
        { t: "// 2. 수동오픈(자동오픈 시간 설정 없음) → 닫힘", m: "del" },
        { t: "if (!outlet.today_is_active || !outlet.today_open_time) return true;", m: "del" },
        { t: "return isBeforeOpenTime(outlet);", m: "del" },
        { t: "" },
        { t: "// 1. is_operating OFF → 무조건 닫힘", m: "hit" },
        { t: "if (outlet.is_operating == 0) return true;", m: "add" },
        { t: "// 2. is_operating ON + 자동오픈 설정 → 오픈시간 전이면 닫힘", m: "add" },
        { t: "if (isBeforeOpenTime(outlet)) return true;", m: "add" },
        { t: "// 3. is_operating ON → 열림", m: "add" },
        { t: "return false;", m: "add" },
      ],
      cap: "‘무조건’이 붙는 규칙은 ‘닫힘’ 쪽이어야 해요. 관리자가 끈 스위치보다 강한 조건이 있으면 안 되니까요.",
    },
    {
      t: "p",
      c: "같은 커밋에 번역 파일 한 줄도 있어요. 닫힌 업장에 보여 줄 문구의 한국어 값이 ‘온라인 줄서기가 가능합니다”’였어요. 끝에 따옴표 하나까지 붙은 채로요. 키 이름은 ‘현재는_온라인_줄서기를_운영하지_않습니다’인데, 값은 정반대 뜻이었어요. 판정이 ‘닫힘’으로 맞게 나와도 화면은 ‘가능합니다’라고 말하는 상태였어요.",
    },
    {
      t: "diff",
      title: "src/lang/KOR/translation.json",
      labels: ["수정 전", "11cfcbeb"],
      before: [
        { t: "\"현재는_온라인_줄서기를_운영하지_않습니다\":" },
        { t: "  \"온라인 줄서기가 가능합니다\\\"\"", m: "del" },
      ],
      after: [
        { t: "\"현재는_온라인_줄서기를_운영하지_않습니다\":" },
        { t: "  \"현재는 온라인 대기를 운영하지 않습니다\"", m: "add" },
      ],
      cap: "바로 위 줄의 ‘이후부터 온라인 줄서기가 가능합니다’를 복사해 붙이다 생긴 걸로 보여요.",
    },
    {
      t: "p",
      c: "이 함수는 그 전에도 고쳐졌어요. 2월 19일 커밋(6c2feb25)에서 업장 목록의 ‘닫힘’ 조건에 !restaurant.is_operating 을 더했고, 3월 23일에야 함수 안의 규칙 순서를 바로잡았어요. 조건을 하나씩 덧붙이는 동안 우선순위는 아무도 적어 두지 않았어요. 지금이라면 세 입력의 조합 8가지를 표로 먼저 정하고, 그 표를 그대로 테스트로 만들겠어요. 위 데모가 그 표예요.",
    },
    { t: "h2", c: "1번 손님에게 ‘2번’이라고 보여 줬어요" },
    {
      t: "p",
      c: "줄서기 초반 커밋에는 값 하나가 어긋난 버그가 몰려 있어요. 2월 19일 한 커밋(6c2feb25)에서 고친 것만 이래요.",
    },
    {
      t: "causes",
      items: [
        <><b>아기 의자 인원을 세지 못했어요.</b> 서버는 INFANT_CHAIR 로 주는데 화면은 BABY_CHAIR 로 찾았어요. 총인원 계산에서 아기 의자가 빠졌고, 대기 등록 요청에도 BABY 가 실려 갔어요. 둘 다 INFANT 로 바꿨어요.</>,
        <><b>등록 완료 창이 대기 중인지 거꾸로 판단했어요.</b> isWaiting 앞의 ! 하나가 빠져 있었어요.</>,
        <><b>카드의 상태 표시가 연산자 우선순위에 걸렸어요.</b> 상태별 라벨은 STATUS_LABEL 맵으로 모으고, 같은 파일의 우선순위 버그도 함께 고쳤어요.</>,
      ],
    },
    {
      t: "diff",
      title: "src/pages/remote_waiting_page/components/WaitingCard.jsx",
      labels: ["수정 전", "bb627059 · 2026-03-04"],
      before: [{ t: "i18n.t('{{n}}번', { n: (item.waiting_number ?? 0) + 1 })", m: "del" }],
      after: [{ t: "i18n.t('{{n}}번', { n: item.waiting_number ?? 0 })", m: "add" }],
      cap: "서버가 주는 대기번호에 화면이 1을 더하고 있었어요. 손님에게는 실제보다 한 칸 뒤 번호가 보였어요.",
    },
    {
      t: "p",
      c: "아기 의자와 대기번호는 서버와 화면이 같은 값을 다르게 부른 경우예요. INFANT 와 BABY, 0부터 세는지 1부터 세는지. 서버 응답 타입이 정해져 있었다면 BABY_CHAIR 는 그 자리에서 에러가 났을 거예요. 이 저장소는 JavaScript 라서 오타가 아무 말 없이 0명이 됐어요.",
    },
    { t: "h2", c: "같은 수정을 넉 달 뒤에 한 번 더 했어요" },
    {
      t: "p",
      c: "투숙객마다 ‘스페셜 코드’가 있어요. 이 코드에 따라 줄서기 목록에 보이는 업장이 달라져요. 문제는 체크인 뒤에 호텔이 코드를 바꾸면, 화면이 처음 받아 둔 코드로 계속 목록을 조회했다는 거예요.",
    },
    {
      t: "steps",
      items: [
        ["4월 1일 · 101e7d77", "목록에 들어올 때 동기화를 건너뛰던 skipSync 를 없앴어요. 응답 경로도 틀려 있었어요. res.special_code_list 가 아니라 res.result_data.special_code_list 였어요. 서버 코드와 내 코드가 다르면 투숙객 정보를 다시 받아 갱신해요."],
        ["7월 27일 · 608775fe", "비투숙객도 줄서기를 쓸 수 있게 했어요. 객실 정보 없이도 목록에 들어올 수 있게 된 거예요."],
        ["8월 25일 · 5e658123", "목록 조회 앞에서 동기화를 다시 붙였어요. 이번엔 투숙객일 때만 돌리고, 동기화가 돌려준 최신 코드를 목록 조회에 직접 넘겨요."],
      ],
    },
    {
      t: "code",
      title: "remoteWaitingStore.js · syncSpecialCode",
      src: "커밋 5e658123 · 2026-08-25",
      lines: [
        { t: "// 투숙객일 때만 조회한다. 목록은 비투숙객도 진입 가능하므로 가드가 필요하다.", m: "hit" },
        { t: "if (!isCustomer) return localCodes;", m: "add" },
        { t: "…서버 코드와 로컬 코드를 정렬해 비교, 다르면 투숙객 정보 재조회" },
        { t: "// 목록 조회에 그대로 넘길 '최종 스페셜코드'를 반환한다. (스토어 재조회에 의존하지 않음)", m: "hit" },
        { t: "" },
        { t: "fetchStoreList: async () => {" },
        { t: "  const specialCodeList = await syncSpecialCode();", m: "add" },
        { t: "  const res = await RemoteWaitingApi.getStoreList({ specialCodeList });" },
      ],
      cap: "4월 버전은 동기화 뒤에 스토어를 다시 읽어 코드를 꺼냈어요. 8월 버전은 함수가 돌려준 값을 바로 써요.",
    },
    {
      t: "p",
      c: "두 커밋의 diff 는 같은 원본 파일(index 6acf5b7e)에서 출발해요. 4월 수정이 8월에 작업한 브랜치에는 들어가 있지 않았던 걸로 보여요. 그 사이 7월에 비투숙객 진입이 생겨서, 같은 동기화를 다시 붙일 때는 ‘투숙객이 아니면 건너뛴다’는 조건이 새로 필요했어요. 한 번 고친 버그가 브랜치 사이에서 사라진 거라, 지금이라면 4월에 이 동기화를 테스트로 남겼을 거예요. 그랬다면 8월 브랜치에서 테스트가 먼저 실패했을 거예요.",
    },
    { t: "h2", c: "완료 화면의 예약번호는 고객이 모르는 번호였어요" },
    {
      t: "p",
      c: "다이닝 쪽 이야기예요. 4월에 레스토랑 예약 흐름을 새로 만들었어요(8e6e4083, 80개 파일). QA 대응 커밋에서 완료 화면의 예약번호를 하루 사이에 두 번 고쳤어요.",
    },
    {
      t: "diff",
      title: "Step4ReservationInfo.jsx · 예약 생성 응답",
      labels: ["ec3208f2 · 4월 16일", "5215eeda · 4월 17일"],
      before: [
        { t: "reservationNum: res.result_data.reservation_num || '',", m: "del" },
        { t: "reservationNum: res.result_data.reservation_id || '',", m: "add" },
        { t: "// 값이 오는 필드로 바꿨다 — 하지만 이건" },
      ],
      after: [
        { t: "// sendReservation 의 reservation_id 는 내부 ID", m: "hit" },
        { t: "// → info API 에서 실제 예약번호를 가져온다" },
        { t: "const resvInfo = res.result_data.direct_booking_reservation_info;", m: "add" },
        { t: "resvInfo?.reservation_num || resvInfo?.reservation_id || …", m: "add" },
      ],
      cap: "예약 생성 응답에는 reservation_num 이 없었던 걸로 보여요. 값이 있는 reservation_id 로 바꿨더니 화면은 채워졌지만, 그건 고객이 조회에 쓰는 번호가 아니었어요.",
    },
    {
      t: "p",
      c: "첫 수정은 ‘빈 칸을 채운다’에서 멈췄어요. 이름이 비슷하고 값이 들어 있으니 맞는 줄 알았어요. 그런데 내부 ID 라면 고객이 예약 조회 창에 넣을 번호가 아니에요. 받아 적은 번호로 예약을 못 찾는 상황이 될 수 있었어요. 다음 날 예약 조회 API 를 따로 불러 진짜 예약번호를 받아 오게 바꿨어요. 화면에 값이 보이는지가 아니라, 그 값으로 다음 행동(예약 조회)이 되는지를 확인했어야 했어요.",
    },
    { t: "h3", c: "오늘을 기본으로 골랐는데, 오늘은 예약이 안 되는 날이었어요" },
    { t: "demo", el: <DateDemo /> },
    {
      t: "p",
      c: "날짜 단계의 기본값은 ‘운영 시작일과 오늘 중 늦은 날’이었어요(aa824245). 그런데 당일 예약을 막아 둔 상품이면 그날은 비활성이에요. react-datepicker 는 selected 와 disabled 를 둘 다 적용해서, 검정 선택 원에 opacity 0.5 가 겹쳐 회색으로 보였어요(34528914). 기본값을 정할 때도 ‘예약 가능일 목록 안에서만’ 고르게 getDefaultBookingDate 로 묶었어요. 선택된 값은 항상 선택 가능한 값이어야 한다는 걸, 기본값을 정하는 코드도 지켜야 했어요.",
    },
    { t: "h3", c: "결제하고 돌아오니 첫 화면이었어요" },
    {
      t: "p",
      c: "12월에는 다이닝 결제 복귀를 고쳤어요(441f9527). 결제창에서 돌아오는 주소가 예약 흐름의 첫 화면이라, 결제 승인과 예약 생성 단계를 거치지 않고 저장해 둔 결제 정보가 지워졌어요. 복귀 주소에 ?step=4 까지 남기고, 공용 레이아웃이 쿼리를 지우지 않게 했어요. 성공이면 승인 → 예약 생성 → 완료로, 실패면 토스트를 띄우고 4단계에 머물러요. 그 사이에는 전체 로딩을 보여 줘요. 부킹엔진 결제창 이야기와 같은 결론이에요. 결제는 ‘돌아온 뒤 무엇을 하는가’까지가 한 흐름이에요.",
    },
    { t: "h2", c: "AI 와 같이 했고, 숫자로 맞춘 날도 있었어요" },
    {
      t: "p",
      c: "이 글의 커밋 93건은 모두 Claude 공동 작성 표기가 있어요. 잘된 것만 있진 않아요. 2월 25일에는 바텀시트 하나를 같은 날 네 번 고쳤어요. z-index 를 99 에서 201 로, max-height 를 80vh → 70vh → 65vh 로. 화면을 보며 숫자를 맞춘 기록이에요. 예약 조회 창에는 CSS 스코프 문제를 피하려고 인라인 스타일을 통째로 넣었고(5215eeda), 모바일 갤러리는 display:none 을 인라인으로 걸었어요(ecb61dd4). 그때는 QA 마감이 먼저였어요.",
    },
    {
      t: "p",
      c: "이 저장소들에서 배운 게 부킹엔진으로 이어졌어요. 7월 이후 커밋은 본문에 원인과 재현 조건이 적혀 있어요. 캘린더 회색 원(34528914), 스페셜 코드 가드(5e658123)처럼요. 10월에 시작한 부킹엔진에서는 거기에 수치와 테스트를 붙였어요.",
    },
    { t: "h2", c: "공통점" },
    {
      t: "causes",
      items: [
        <><b>서버와 화면이 같은 것을 다르게 불렀어요.</b> INFANT 와 BABY, 0부터와 1부터, reservation_id 와 reservation_num, 응답의 result_data 한 겹.</>,
        <><b>조건을 덧붙이기만 하고 순서를 정하지 않았어요.</b> 운영 스위치와 자동 오픈, 기본 날짜와 예약 가능일. ‘무엇이 이기는가’가 코드 순서에 묻혀 있었어요.</>,
        <><b>‘보인다’를 ‘된다’로 착각했어요.</b> 예약번호 칸은 채워졌고, 닫힘 판정은 맞았지만 문구는 ‘가능합니다’였어요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: "서버 응답부터 타입으로 받겠어요. JavaScript 저장소라도 JSDoc 이나 zod 스키마 하나면 BABY_CHAIR, special_code_list 경로 같은 오타는 첫 실행에서 드러나요. 업장 열림 판정은 입력 조합 표를 기획과 먼저 맞추고 그 표를 테스트로 두겠어요. 번역 파일은 키와 값의 뜻이 반대인지까지는 못 잡더라도, ‘운영하지 않습니다’ 키에 ‘가능’이 들어가면 걸리는 간단한 검사 정도는 붙일 수 있어요.",
    },
    { t: "quote", c: "판정은 맞았는데 문구가 틀렸고, 칸은 채웠는데 번호가 틀렸다. 화면에 뭔가 보이는 것과 고객이 그걸로 다음 일을 할 수 있는 건 다른 문제였다." },
    {
      t: "lessons",
      items: [
        ["‘무조건’은 닫힘 쪽에", "관리자가 끈 스위치를 이기는 조건이 있으면 안 돼요. 우선순위는 표로 먼저 정해요."],
        ["값이 아니라 쓰임을 확인", "예약번호는 화면에 보이는 게 아니라 조회가 돼야 맞는 거예요."],
        ["고친 버그는 테스트로 남기기", "브랜치 사이에서 수정이 사라져도 테스트가 먼저 알려 줘요."],
      ],
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["회사 컴퓨터에서 추출한 커밋 (2026-12-25)", "Claude 공동 작성 표기가 있는 본인 커밋만: 고객 웹 48건 · 다이닝 45건"],
        ["커밋 11cfcbeb (2026-03-23)", "checkOutletClosed 규칙 순서 · 한국어 문구 값 오류"],
        ["커밋 6c2feb25 · bb627059 (2026-02-19, 03-04)", "INFANT_CHAIR · 부정 연산자 · 상태 라벨 맵 · 대기번호 +1"],
        ["커밋 101e7d77 → 608775fe → 5e658123", "스페셜 코드 동기화 · 비투숙객 진입 · 투숙객 가드와 반환값 전달"],
        ["커밋 ec3208f2 → 5215eeda (2026-04-16 – 17)", "reservation_id 는 내부 ID · 예약 조회 API 로 예약번호"],
        ["커밋 aa824245 · 34528914 · 441f9527", "기본 날짜 · selected+disabled 회색 원 · 결제 복귀 ?step=4"],
        ["커밋 984c7d03 · 33e0d2b3 · 528aaa89 · b0d78eb9 · ecb61dd4", "같은 날 숫자 조정 네 번 · 인라인 우회"],
      ],
    },
  ],
};
