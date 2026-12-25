// Hotel operations admin at Dowhat (the app the design system was built for):
// subdivided-sales (분양형 호텔 수분양 관리) module + booking-engine module.
// Source: commits exported from the company machine (2026-12-25), the user's own commits in that repo.
// Quoted: f87e45a531 (false save, 3 layers), ec9dd4adf0 → 7802a92b89 (stay-grant assignee regression),
// 4fc489062f (409 refetch, 24 writes), 08716baaad (E_COM_003), 20e645586b (operation_id),
// 6dec5f6c1b (SSE leader election), 7629415e13 · ceaaa418f2 · e2294ce921 · 2ad4832283 (perf),
// e447806059 → 8ddb6d012c (picker regression).
// The product/client name, hotel names, contract ids, hosts and people are left out.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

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

export const admin: Episode = {
  slug: "admin",
  company: "두왓",
  name: "호텔 운영 어드민 (수분양 관리 · 부킹엔진 모듈)",
  period: "2026.05 – 2026.12",
  title: ["저장 요청은 0건인데", "‘저장되었습니다’\u2060가 떴다"],
  crew: "같은 기간 23명이 커밋한 저장소",
  share: "수분양 모듈 98% · 부킹엔진 모듈 81%",
  stack: ["React", "TypeScript", "TanStack Query", "모노레포 모듈", "사내 디자인 시스템", "SSE", "Web Locks", "Vitest"],
  intro: [
    "디자인 시스템 편에서 ‘호텔 운영 어드민이 함께 쓰는 패키지’라고 적은 그 어드민이에요. 모노레포 안에 모듈이 여럿 있고, 저는 그중 두 개를 거의 혼자 맡았어요. 분양형 호텔의 객실 주인(수분양자), 계약, 숙박권, 대리예약, 수익 정산을 다루는 수분양 관리 모듈(같은 기간 커밋 1,066건 중 1,049건)과, 요금·재고·쿠폰·예약을 다루는 부킹엔진 모듈(959건 중 778건)이에요. 부킹엔진 편의 고객 예약 웹·관리자는 따로 떨어진 저장소이고, 이 모듈은 부킹엔진 관리 화면을 운영 어드민 안으로 다시 옮겨 온 쪽이에요. 디자인 시스템 패키지를 설치해 쓰는 건 이 어드민이에요.",
    "11월 12일, 수분양 20개 화면을 하나씩 열어 실제로 저장해 보는 전수 QA 를 했어요. 그중 8개 화면이 같은 모양으로 거짓말을 하고 있었어요. 저장을 눌러 보세요. 그리고 새로고침을 눌러 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <FalseSaveDemo /> },
    { t: "h2", c: "저장 요청 0건, ‘저장되었습니다’ 1개" },
    {
      t: "p",
      c: "서버 API 가 아직 없는 화면은 목(mock) 데이터로 먼저 만들었어요. 기획과 디자인 검토를 미루지 않으려고요. 문제는 그 화면들이 진짜처럼 굴었다는 거예요. 저장을 누르면 목 데이터에 값을 바로 반영하고(낙관적 업데이트), 성공 토스트를 띄웠어요. 요청은 한 건도 나가지 않았어요. 운영자가 객실 한도를 고치고 ‘저장되었습니다’를 본 뒤 화면을 나가면, 입력은 그대로 사라져요.",
    },
    {
      t: "code",
      title: "커밋 메시지 · fix(subdivided-sales): 거짓 저장 8화면 차단",
      src: "커밋 f87e45a531 · 2026-11-12 · 테스트 426 → 439",
      lines: [
        { t: "세 층을 다 끊었다 — 토스트만 지우면 목록 반영이 남아 착각이 그대로고," , m: "hit" },
        { t: "버튼만 두면 눌리는데 아무 일도 안 일어나는 더 나쁜 상태가 된다.", m: "hit" },
        { t: "  1층 쓰기 버튼 잠금 + 사유 상주", m: "add" },
        { t: "  2층 목 픽스처 낙관적 반영 제거", m: "add" },
        { t: "  3층 목 쓰기 함수가 실패 반환(마지막 안전망)", m: "add" },
        { t: "MOCK_MODE.<key> 를 false 로 내리면 자동으로 풀린다(되돌릴 코드 0)." },
      ],
      cap: "토스트 하나만 지우는 게 가장 빠른 수정이었어요. 그러면 목록이 바뀌는 착각은 남아요.",
    },
    {
      t: "p",
      c: "세 층을 다 끊은 이유가 있어요. 토스트만 지우면 목록이 바뀌니 여전히 저장된 줄 알아요. 버튼을 그냥 두면 눌러도 아무 일이 안 일어나서 더 헷갈려요. 그래서 버튼은 잠그고 이유를 늘 보이게 했고, 목 데이터 반영을 없앴고, 마지막으로 목 쓰기 함수 자체가 실패를 돌려주게 했어요. 그리고 화면마다 있는 MOCK_MODE 값을 false 로 바꾸면 세 층이 한꺼번에 풀려요. 서버가 붙는 날 지울 코드가 없어요.",
    },
    {
      t: "p",
      c: "같은 커밋에 반대 방향의 실수도 있었어요. 계약 변경 미리보기 응답을 9개 키로 받아 쓰고 있었는데, 실제 응답은 14개 키였어요. 서버는 진행할 수 있는지(can_prepare), 막는 이유 코드, 다음에 할 일까지 이미 주고 있었고, 화면은 그걸 안 읽고 ‘서버가 아직 적용할 수 없다고 알려 왔습니다’라는 뭉뚱그린 문장만 보여 줬어요. 거짓 저장은 없는 걸 있다고 한 것이고, 이건 있는 걸 안 본 거예요. 둘 다 서버 응답을 확인하지 않고 화면을 먼저 만든 데서 나왔어요.",
    },
    { t: "h2", c: "숙박권 발행이 모든 계약에서 막혔어요" },
    {
      t: "p",
      c: "같은 날 먼저 넣은 커밋(ec9dd4adf0)이 숙박권 발행을 막았어요. 발행 첫 단계에서 담당자(assignee)를 자동으로 채우게 했는데, 서버 규칙은 정책의 이용 범위에 따라 정반대였어요.",
    },
    {
      t: "code",
      title: "커밋 메시지 · fix(subdivided-sales): 숙박권 발행 차단 회귀 수리",
      src: "커밋 7802a92b89 · 2026-11-12 · 테스트 419 → 426",
      lines: [
        { t: "서버 요구가 정책의 이용 범위에 달렸는데 코드가 한쪽만 가정했다 —", m: "hit" },
        { t: "  개인 범위: assignee 필수(없으면 is_ready=false)" },
        { t: "  공동 범위: assignee 금지(보내면 SHARED_SCOPE_ASSIGNEE_NOT_ALLOWED)" },
        { t: "둘 다 서버 실측이고 0단계에선 정책이 안 골라져 FE 가 범위를 알 수 없다." },
        { t: "→ assignee 없이 먼저 조회하고, 서버가 ASSIGNEE_REQUIRED 를 말하고", m: "add" },
        { t: "  당사자가 정확히 1명일 때만 싣는다.", m: "add" },
      ],
      cap: "프런트가 알 수 없는 걸 추측해서 채우지 않고, 서버에 먼저 물어보고 서버가 요구할 때만 채우게 바꿨어요.",
    },
    {
      t: "p",
      c: "자동 배정은 친절해 보였어요. 당사자가 한 명이면 그 사람이 담당자일 테니까요. 그런데 첫 단계에서는 정책이 아직 정해지지 않아서, 프런트는 이 계약이 개인 범위인지 공동 범위인지 알 수 없어요. 모르는 상태에서 한쪽을 가정하니 당사자 1명인 계약, 그러니까 사실상 전부가 막혔어요. 수리하면서 실측으로 확인한 차단 코드 2개를 비어 있던 차단 사유 목록에 넣었고, 모르는 코드는 서버 설명을 그대로 보여 주게 남겼어요.",
    },
    { t: "h2", c: "409 하나를 세 가지로 읽어야 했어요" },
    {
      t: "p",
      c: "수분양 관리는 계약, 명의 변경, 정산처럼 동시에 여러 사람이 만지면 안 되는 데이터가 많아요. 서버는 버전 번호로 충돌을 막고(낙관적 잠금), 충돌이면 409 를 돌려줘요. 409 를 받았을 때 화면이 할 일은 생각보다 여러 가지였어요.",
    },
    {
      t: "steps",
      items: [
        ["다시 읽기 · 4fc489062f", "부킹엔진 모듈의 저장 중 24곳이 409 뒤에 상세를 다시 읽지 않았어요. 드로워가 옛 버전을 쥐고 있으니 몇 번을 눌러도 같은 409 였고, 화면은 ‘다시 시도하라’고 했어요. 수분양 모듈에 이미 있던 409 판정과 재조회 훅을 떼어 와 22곳에 붙였어요. 나머지 2곳은 이미 실패 뒤 재조회가 있었어요. 커밋 본문의 표현대로 ‘구조는 발명하지 않았다’, 이미 증명된 걸 옮겼어요."],
        ["이유 구분하기 · 08716baaad", "사유 없는 409 를 전부 ‘다른 사용자가 먼저 저장했거나’로 보여 줬더니, 같은 회원을 다시 연결하는 중복도 동시 수정처럼 보였어요. 코드로 나눠 E_COM_003 은 중복, E_COM_005 는 동시 변경으로 바꿨어요. 그런데 서버는 숙박권 잔여 초과나 정산 대조 차단도 E_COM_003 으로 보냈어요. 그래서 다시 기본 문구는 중립으로 되돌리고, 중복이 확인된 화면에서만 ‘중복’이라고 말하게 좁혔어요."],
        ["결과 확인하기 · 20e645586b", "계정 발급이 500 이나 409 로 끝나면 실제로 발급됐는지 알 수 없어요. 409 만 보고 ‘발급 완료’로 표시하지 않고, 같은 작업 ID(operation_id)로 결과를 다시 조회해 실제 상태를 보여 줘요. 응답이 유실돼 다시 보낼 때도 새 작업 ID 를 만들지 않고 처음 입력 그대로 보내요."],
      ],
    },
    {
      t: "p",
      c: "셋 다 ‘에러 코드 = 문구 하나’로는 안 되는 경우예요. 같은 409 라도 다시 읽어야 할 때, 이유를 말해야 할 때, 결과를 확인해야 할 때가 달라요. 지금이라면 처음부터 쓰기 요청 하나마다 ‘충돌이면 무엇을 다시 읽는가, 어떤 코드면 무슨 말을 하는가, 응답이 없으면 무엇으로 확인하는가’를 표로 적고 시작하겠어요.",
    },
    { t: "h2", c: "탭을 여섯 개 열면 예약 목록이 멈췄어요" },
    {
      t: "p",
      c: "부킹엔진 모듈에는 실시간 알림이 있어요. 서버가 SSE(Server-Sent Events)로 새 예약이나 변경을 밀어 줘요. 호텔 직원은 어드민을 탭 여러 개로 열어 두고 일해요. 그런데 탭마다 SSE 연결을 하나씩 열고 있었고, Chrome 은 HTTP/1.1 에서 한 사이트에 연결을 6개까지만 열어요. 알림 스트림이 6개를 다 쥐면, 예약 목록 같은 일반 API 요청은 pending 으로 멈춰요.",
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
    { t: "h2", c: "느린 화면을 고쳤더니, 사람이 사라졌어요" },
    {
      t: "p",
      c: "12월에는 조회 속도를 손봤어요. 숫자는 전부 커밋 본문에 적힌 실측이에요.",
    },
    {
      t: "causes",
      items: [
        <><b>드로워를 다시 열 때마다 명의자 27명을 다시 조회했어요 (7629415e13).</b> 한 명에 서버가 4초쯤 걸리는 조회를 매번 했어요. 5분 재사용(staleTime)을 넣었고, 첫 열기 25.9초, 다시 열기 0.2초가 됐어요.</>,
        <><b>계약 492건을 5쪽으로 차례로 받는 데 9.3초 (ceaaa418f2).</b> 1쪽을 받아 전체 쪽 수를 안 뒤 나머지를 최대 4개씩 병렬로 받게 했어요. 공용 HTTP 패키지는 건드리지 않고 모듈 안에 두었어요.</>,
        <><b>표의 행마다 상세를 따로 조회했어요 (e2294ce921).</b> 처리 이력의 예약번호와 수혜자 회원을 행별 조회에서 한 번의 목록 조회로 바꿨어요. 메모와 이력이 20건에서 잘리던 것도 이때 찾았어요.</>,
        <><b>안 보는 탭도 계속 받고 있었어요 (2ad4832283).</b> 숨은 탭에서는 참조 데이터 조회를 멈추고 돌아올 때 한 번만 받게 했어요.</>,
      ],
    },
    {
      t: "p",
      c: "그리고 이틀 뒤 회귀가 났어요. 선택창을 전량 조회에서 검색형으로 바꾼 커밋(e447806059)이 ‘계약이 1건 이상인 수분양자’만 후보로 남기게 했어요. 서버는 결과를 주는데 화면은 ‘검색 결과 없음’이었고, 계약 추가와 명의 변경에서 계약이 아직 없는 사람이 사라졌어요. 계약을 추가하려는 사람은 당연히 계약이 없는데요. 같은 날 계약 없는 사람도 후보에 남기는 옵션을 넣어 바로잡았어요(8ddb6d012c). 빨라진 것만 재고, 후보가 그대로인지는 재지 않았던 거예요.",
    },
    { t: "h2", c: "디자인 시스템을 실제로 쓴 곳" },
    {
      t: "p",
      c: "이 어드민이 디자인 시스템의 첫 사용처예요. 위에서 인용한 커밋들 대부분에 ‘DS 규격 40건’, ‘DS 규격 위반 11건’ 같은 줄이 같이 있어요. 표 셀 안에 section 을 넣어 문서 개요가 행 수만큼 쪼개진 것, 막는 이유를 회색 읽기 줄로 그린 것을 경고 Callout 으로 바꾼 것 같은 것들이에요. 디자인 시스템 편의 /ds-fix 와 /ds-make 가 이 저장소에서 돌았어요.",
    },
    {
      t: "p",
      c: "잘된 것만 있진 않아요. 이 저장소의 제 커밋 3,273건 중 3,091건에 Claude 공동 작성 표기가 있어요. 그 속도로 만들다 보니 되돌림도 많았어요. UX 지적을 반영하다 5군데를 지나치게 바꿔 되돌렸고(136523a0c3), 커밋 하나에 다른 작업의 파일 삭제가 섞여 들어가, 화면 두 곳이 없는 export 를 가져다 쓰게 된 적도 있어요(d3e9e32f23). 대리예약 입력 칸은 열흘도 안 되는 사이에 직접 만든 칸에서 공용 칸으로, 다시 원래 칸으로 돌아갔어요. 그래서 완료의 기준을 ‘테스트 수와 게이트 통과’로 커밋마다 적었어요. 419 → 426 → 439 처럼요.",
    },
    { t: "h2", c: "공통점" },
    {
      t: "causes",
      items: [
        <><b>서버를 확인하기 전에 화면이 먼저 결론을 냈어요.</b> 요청 없이 ‘저장됨’, 범위를 모른 채 담당자 자동 배정, 409 만 보고 ‘발급 완료’.</>,
        <><b>서버가 준 정보를 다 읽지 않았어요.</b> 14개 키 중 9개만, 409 의 코드를 문구 하나로, 차단 사유를 회색 글씨로.</>,
        <><b>한 사람의 화면에서는 안 보이는 조건이었어요.</b> 탭 여섯 개, 계약 없는 수분양자, 동시에 저장하는 두 번째 직원.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: "목 화면은 처음부터 ‘저장할 수 없음’ 상태로 만들겠어요. 목 데이터는 읽기만 흉내 내고, 쓰기는 언제나 실패를 돌려주는 게 기본값이에요. 쓰기 요청은 409·중복·응답 유실 때의 동작을 화면보다 먼저 정하고, 성능을 고칠 때는 속도와 함께 ‘결과가 그대로인가’를 같은 테스트로 재겠어요. 실시간 연결은 탭이 여러 개라는 걸 기본 가정으로 두겠어요.",
    },
    { t: "quote", c: "가장 빠른 수정은 토스트 하나를 지우는 거였다. 그러면 착각은 남는다. 화면이 서버보다 먼저 ‘됐다’고 말하지 않게 하는 게 이 모듈에서 한 일의 절반이었다." },
    {
      t: "lessons",
      items: [
        ["‘됐다’는 서버가 말하게", "요청이 없거나 결과를 모르면 성공이라고 쓰지 않아요."],
        ["모르면 추측 말고 물어보기", "프런트가 알 수 없는 조건은 서버에 먼저 묻고, 서버가 요구할 때만 채워요."],
        ["빨라졌는지와 같은지는 따로", "최적화 뒤에는 결과가 그대로인지도 재요."],
      ],
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["회사 컴퓨터에서 추출한 본인 커밋 diff (2026-12-25)", "저장소 본인 3,273건(전체의 30%) · 수분양 모듈 1,049/1,066 · 부킹엔진 모듈 778/959 · Claude 표기 3,091건"],
        ["커밋 f87e45a531 (2026-11-12)", "거짓 저장 8화면 · 세 층 차단 · MOCK_MODE · 응답 9키 → 14키 · 테스트 426 → 439"],
        ["커밋 ec9dd4adf0 → 7802a92b89 (2026-11-12)", "담당자 자동 배정 회귀 · 개인/공동 범위 · 테스트 419 → 426"],
        ["커밋 4fc489062f · 08716baaad · 20e645586b", "409 재조회 24곳 중 22곳 · E_COM_003/005 · operation_id 결과 재조회"],
        ["커밋 795315b631 · 629e90d1e5 · 6dec5f6c1b", "실시간 알림 도입 · 실서버 연결 · 탭별 SSE → 리더 선출"],
        ["커밋 7629415e13 · ceaaa418f2 · e2294ce921 · 2ad4832283", "25.9초 → 0.2초 · 492건 9.3초 순차 → 병렬 · 행별 조회 제거 · 숨은 탭"],
        ["커밋 e447806059 → 8ddb6d012c (2026-12-17)", "검색형 선택창 회귀 · 계약 없는 수분양자 누락"],
        ["커밋 136523a0c3 · d3e9e32f23", "UX 과잉 수정 되돌림 · 섞여 들어간 삭제분"],
      ],
    },
  ],
};
