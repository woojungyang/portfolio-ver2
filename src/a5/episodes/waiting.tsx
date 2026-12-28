// Hotel guest web at Dowhat: remote waiting (online queue) for hotel guests.
// Source: the user's own commits exported from the company machine (2026-12-25, filtered by author email):
// 81 in the guest web repo, 48 of them with a Claude co-author line. Every commit quoted below is one of the 48.
// The dining reservation flow (table manager repo) is left out at the user's request
// (user: "다이닝은 내가 한 게 없어, 퍼블리셔도 따로").
// Quoted: 11cfcbeb (checkOutletClosed + KOR string), 6c2feb25 · bb627059 (value bugs, +1), 4f8dd1dc (ordinal),
// 101e7d77 → 608775fe → 5e658123 (special code sync), 8f559373 (GA params), 984c7d03…b0d78eb9.
// Hotel names, outlet codes, domains, keys and people are left out.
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

export const waiting: Episode = {
  slug: "waiting",
  company: "두왓",
  name: "호텔 고객 웹 · 온라인 줄서기",
  period: "2026.02 – 2026.09",
  title: ["‘운영하지 않습니다’ 자리에", "‘가능합니다’\u2060가 들어 있었다"],
  crew: "같은 기간 커밋한 사람 7명 (본인 포함)",
  share: "본인 커밋 81건 (같은 기간 저장소의 10%)",
  stack: ["React", "Vite", "zustand", "i18next", "Swiper", "Firebase Analytics (GA4)"],
  intro: [
    "호텔 투숙객이 휴대폰으로 쓰는 웹이에요. 2026년 2월부터 객실에서 레스토랑 대기를 거는 온라인 줄서기를 만들었어요. 호텔 고객사 한 곳을 위한 별도 저장소라, 디자인 시스템이나 운영 어드민과는 코드도 일하는 방식도 다른 프로젝트예요. 일곱 명이 함께 커밋하는 저장소이고, 같은 기간 제 커밋은 81건이에요. 이 글은 그 커밋에 남아 있는 것만 다뤄요.",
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
      c: "같은 커밋에 번역 파일 한 줄도 있어요. 닫힌 업장에 보여 줄 문구의 한국어 값이 ‘온라인 줄서기가 가능합니다”’였어요. 끝에 따옴표 하나까지 붙은 채로요. 키 이름은 ‘현재는_온라인_줄서기를_운영하지_않습니다’인데, 값은 정반대 뜻이었어요. 판단이 ‘닫힘’으로 맞게 나와도 화면은 ‘가능합니다’라고 말하는 상태였어요.",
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
    { t: "h3", c: "‘+1’ 이 맞는 자리도 있었어요" },
    {
      t: "p",
      c: "대기번호의 +1 은 지웠지만, 같은 카드에 남아야 하는 +1 도 있어요. ‘내 앞에 두 팀’이면 나는 세 번째예요. 앞 팀 수에 1을 더하고 ‘번째’를 붙이던 코드는 한국어에서는 맞았지만, 숫자 뒤에 번역어를 이어 붙이는 방식은 영어에 맞지 않았어요. 영어는 1st, 2nd, 3rd, 11th 처럼 숫자마다 접미사가 달라요.",
    },
    {
      t: "diff",
      title: "src/pages/main_page/components/remote_waiting/RemoteWaitingCard.jsx",
      labels: ["수정 전", "4f8dd1dc · 2026-03-06"],
      before: [
        { t: "(item.waiting_team_ahead ?? 0) + 1 + i18n.t('번째')", m: "del" },
        { t: "{item.waiting_number}{i18n.t('번')}", m: "del" },
      ],
      after: [
        { t: "formatWaitingOrder((item?.waiting_team_ahead ?? 0) + 1)", m: "add" },
        { t: "i18n.t('{{n}}번', { n: item?.waiting_number ?? 0 })", m: "add" },
      ],
      cap: "숫자와 단어를 문자열로 이어 붙이지 않고, 숫자를 받는 번역 문구와 서수 헬퍼로 바꿨어요. 같은 ‘몇 번’이라도 대기번호는 서버 값 그대로, 순서는 앞 팀 수 + 1 이에요.",
    },
    { t: "h3", c: "로그인하지 않은 손님은 분석에 잡히지 않았어요" },
    {
      t: "p",
      c: "9월에는 GA 이벤트를 고쳤어요(8f559373). 언어와 로그인 상태를 모든 이벤트에 공통으로 붙여야 했는데 두 군데가 빠져 있었어요. 하나는 호출 위치예요. 사용자 속성을 투숙객 인증이 끝난 팝업에서만 세팅해서, 인증 전 세션에는 로그인 상태도 언어도 붙지 않았어요. 인증하지 않은 손님이 어디서 이탈하는지는 아예 볼 수 없었던 거예요. 앱 진입 시 한 번, 첫 이벤트보다 먼저 세팅하게 옮겼어요.",
    },
    {
      t: "p",
      c: "다른 하나는 이름이에요. 설계서에는 파라미터 이름이 language 였는데, 이건 gtag 가 예약해 둔 필드라 커스텀 파라미터로 보내면 GA 가 자체 언어 값으로 흡수해 버려요. 그래서 ui_language 로 이름을 바꿔 보냈어요. 설계서대로 보냈는데 데이터가 안 보이는 경우였어요.",
    },
    { t: "h2", c: "AI 와 같이 했고, 숫자로 맞춘 날도 있었어요" },
    {
      t: "p",
      c: "이 저장소의 제 커밋 81건 중 48건에 Claude 공동 작성 표기가 있어요. 이 글에 인용한 커밋은 모두 그 48건 안에 있어요. 잘된 것만 있진 않아요. 2월 25일에는 바텀시트 하나를 같은 날 네 번 고쳤어요. z-index 를 99 에서 201 로, max-height 를 80vh → 70vh → 65vh 로. 화면을 보며 숫자를 맞춘 기록이에요. 원인을 찾기보다 맞을 때까지 값을 바꾼 거라, 지금이라면 쌓임 순서를 토큰 몇 단계로 정해 두고 거기서 고르겠어요.",
    },
    {
      t: "p",
      c: "커밋 본문도 달라졌어요. 초반 커밋은 제목 한 줄과 번호 목록이었는데, 7월 이후 커밋은 본문에 원인과 재현 조건이 적혀 있어요. 스페셜 코드 확인 조건(5e658123), GA 예약 필드(8f559373)처럼요.",
    },
    { t: "h2", c: "공통점" },
    {
      t: "causes",
      items: [
        <><b>서버와 화면이 같은 것을 다르게 불렀어요.</b> INFANT 와 BABY, 서버 번호와 화면의 +1, 응답의 result_data 한 겹, 설계서의 language 와 gtag 의 language.</>,
        <><b>조건을 덧붙이기만 하고 순서를 정하지 않았어요.</b> 운영 스위치와 자동 오픈 중 ‘무엇이 이기는가’가 코드 순서에 묻혀 있었어요.</>,
        <><b>‘보인다’를 ‘된다’로 착각했어요.</b> 닫힘 판단은 맞았지만 문구는 ‘가능합니다’였고, 이벤트는 나갔지만 인증 전 손님에게는 속성이 붙지 않았어요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: "서버 응답부터 타입으로 받겠어요. JavaScript 저장소라도 JSDoc 이나 zod 스키마 하나면 BABY_CHAIR, special_code_list 경로 같은 오타는 첫 실행에서 드러나요. 업장이 열렸는지 판단하는 규칙은 입력 조합 표를 기획과 먼저 맞추고 그 표를 테스트로 두겠어요. 번역 파일은 키와 값의 뜻이 반대인지까지는 못 잡더라도, ‘운영하지 않습니다’ 키에 ‘가능’이 들어가면 걸리는 간단한 검사 정도는 붙일 수 있어요.",
    },
    { t: "quote", c: "판단은 맞았는데 문구가 틀렸고, 번호는 나왔는데 하나가 밀려 있었다. 화면에 뭔가 보이는 것과 손님이 그걸 믿을 수 있는 건 다른 문제였다." },
    {
      t: "lessons",
      items: [
        ["‘무조건’은 닫힘 쪽에", "관리자가 끈 스위치를 이기는 조건이 있으면 안 돼요. 우선순위는 표로 먼저 정해요."],
        ["같은 숫자도 출처를 확인", "서버가 준 번호는 그대로, 화면이 계산한 순서는 계산식으로. 둘을 섞으면 +1 이 엉뚱한 곳에 붙어요."],
        ["고친 버그는 테스트로 남기기", "브랜치 사이에서 수정이 사라져도 테스트가 먼저 알려 줘요."],
      ],
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["회사 컴퓨터에서 추출한 본인 커밋 diff (2026-12-25)", "본인 커밋 81건(같은 기간 저장소 전체의 10%) · 그중 Claude 공동 작성 표기 48건"],
        ["커밋 11cfcbeb (2026-03-23)", "checkOutletClosed 규칙 순서 · 한국어 문구 값 오류"],
        ["커밋 6c2feb25 · bb627059 (2026-02-19, 03-04)", "INFANT_CHAIR · 부정 연산자 · 상태 라벨 맵 · 대기번호 +1"],
        ["커밋 101e7d77 → 608775fe → 5e658123", "스페셜 코드 동기화 · 비투숙객 진입 · 투숙객 가드와 반환값 전달"],
        ["커밋 4f8dd1dc · 8f559373", "영어 서수 · GA 공통 파라미터 호출 위치와 예약 필드"],
        ["커밋 984c7d03 · 33e0d2b3 · 528aaa89 · b0d78eb9", "같은 날 z-index · max-height 조정 네 번"],
      ],
    },
  ],
};
