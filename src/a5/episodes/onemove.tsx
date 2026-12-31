// Onemove — the 0.5px border story (경력기술서 v3.1). Code: together-training-reservation-admin-client
// commit 1183da2 (2024-11-26, "border 0.5px shadow 로 변경 작업", 14 files). The demo measures the line on
// the reader's own screen: computed border width, device pixel ratio, and the drawn result.
import { useEffect, useRef, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const WAYS: { key: string; label: string; style: React.CSSProperties; code: string; pseudo?: boolean }[] = [
  { key: "border", label: "border 0.5px", style: { borderBottom: "0.5px solid #191f28" }, code: "border-b-[0.5px]" },
  { key: "shadow", label: "shadow 0.5px", style: { boxShadow: "0 0.5px 0 #191f28" }, code: "shadow-[0_0.5px_0_#ACACAC]" },
  { key: "scale", label: "1px 을 반으로 축소", style: {}, code: "::after { height:1px; transform:scaleY(.5) }", pseudo: true },
  { key: "light", label: "1px + 옅은 색", style: { borderBottom: "1px solid #b0b8c1" }, code: "border-b border-[#B0B8C1]" },
];

function HairlineDemo() {
  const [dpr, setDpr] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [way, setWay] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [measured, setMeasured] = useState<string[]>([]);
  useEffect(() => {
    const read = () => {
      const r = window.devicePixelRatio || 1;
      setDpr(r);
      setMeasured(
        refs.current.map((el, i) => {
          if (!el) return "";
          if (WAYS[i].key === "shadow") return "두께 개념 없음 (그림자)";
          if (WAYS[i].pseudo) return `0.5px → 기기 픽셀 ${Math.max(0.5 * r, 0.5)}개 분량`;
          const w = parseFloat(getComputedStyle(el).borderBottomWidth);
          return `계산값 ${w}px, 기기 픽셀 ${Math.round(w * r * 100) / 100}개`;
        }),
      );
    };
    read();
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    mq.addEventListener?.("change", read);
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("resize", read);
      mq.removeEventListener?.("change", read);
    };
  }, []);
  // autoplay: at 1x the four lines look alike, so the zoom runs once by itself to show where they differ
  const rows = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  useEffect(() => {
    const el = rows.current;
    if (!el || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => {
      if (!es.some((x) => x.isIntersecting)) return;
      io.disconnect();
      timers.current.push(window.setTimeout(() => setZoom(4), 900), window.setTimeout(() => setZoom(8), 2500));
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={e.demoLight} onPointerDownCapture={stop} onKeyDownCapture={stop}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>지금 이 화면에서 그려지는 선, 기기 픽셀 비율 {dpr}</span>
        <div className={e.seg} role="group" aria-label="확대">
          {[1, 4, 8].map((z) => (
            <button key={z} type="button" aria-pressed={zoom === z} onClick={() => setZoom(z)}>{z}배 확대</button>
          ))}
        </div>
      </div>
      <div className={d.omScreen}>
        <div className={d.omHead}>
          <b>수업 관리</b>
          <div className={e.seg} role="group" aria-label="구분선 방식">
            {WAYS.map((w, i) => (
              <button key={w.key} type="button" aria-pressed={way === i} onClick={() => setWay(i)}>{w.label}</button>
            ))}
          </div>
        </div>
        <div className={d.omRows}>
          {[["오전 필라테스", "강남점", "10:00", "8 / 10"], ["그룹 PT", "강남점", "12:30", "5 / 6"], ["저녁 요가", "역삼점", "19:00", "12 / 15"], ["스트레칭", "역삼점", "20:30", "3 / 10"]].map((row) => (
            <div key={row[0]} className={`${d.omRow} ${WAYS[way].pseudo ? d.hairScale : ""}`} style={WAYS[way].style}>
              {row.map((c) => <span key={c}>{c}</span>)}
            </div>
          ))}
        </div>
      </div>
      <div className={d.hairRows} ref={rows}>
        {WAYS.map((w, i) => (
          <div key={w.key} className={d.hairRow}>
            <div className={d.hairLabel}>
              <b>{w.label}</b>
              <code>{w.code}</code>
            </div>
            <div className={d.hairStage}>
              <div className={d.hairZoom} style={{ scale: String(zoom) }}>
                <div ref={(el) => { refs.current[i] = el; }} className={`${d.hairLine} ${w.pseudo ? d.hairScale : ""}`} style={w.style} />
              </div>
            </div>
            <span className={d.hairMeasure}>{measured[i]}</span>
          </div>
        ))}
      </div>
      <p className={e.note}>
        이 페이지가 브라우저의 계산값과 기기 픽셀 비율을 직접 읽어 표시해요. 비율 1 화면에서 0.5px 테두리는 기기 픽셀 1개(=1px)로 올림되어 그려지고, 2 이상인
        레티나 화면에서는 기기 픽셀 1개가 곧 0.5px 이라 그대로 그려집니다. 확대는 CSS 변형이라 계산값은 그대로이고 모양만 키워 보여 줘요.
      </p>
    </div>
  );
}

export const onemove: Episode = {
  slug: "onemove",
  company: "아멕스지 코리아",
  name: "Onemove",
  period: "2025.01.24 – 2025.02.28",
  title: ["레티나에선 0.5px,", "윈도우 모니터에선 1px"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "react-big-calendar"],
  intro: [
    "개발자 도구의 Computed 탭에는 1px 이 찍혀 있었어요. 코드에는 분명 0.5px 이라고 적었는데요.",
    "Onemove 는 운동센터의 지점 운영과 수업, 회원을 관리하는 백오피스예요. 먼저 만든 같이운동 어드민과 같은 구조를, 다른 브랜드의 디자인 가이드에 맞춰 다시 구축했어요. 1월 14일에 초기 코드를 옮겼고, 오픈까지 남은 시간은 한 달 남짓이었어요.",
    "그 한 달 동안 같은 문제가 모양을 바꿔 계속 나왔어요. 코드에 적은 값과 화면에 그려진 값이 달랐어요. 처음은 선 하나였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "기획서의 선은 전부 0.5px 이었어요", log: "Tailwind 로 border-b-[0.5px] 를 넣고, 끝난 줄 알았어요." },
    { t: "p", c: "아래 네 줄은 그 선을 만들려고 실제로 쓰거나 검토한 방법이에요. 지금 보고 있는 화면에서 어떻게 그려지는지 먼저 보세요." },
    { t: "demo", wide: true, el: <HairlineDemo /> },
    { t: "h2", c: "값은 들어갔는데, 숫자가 바뀌어 있었어요" },
    {
      t: "p",
      c: (
        <>
          크롬 개발자 도구의 Computed 탭을 열어 보니 테두리가 1px 로 계산돼 있었어요. 처음엔 다른 클래스가 덮어쓴 줄 알고 인라인 스타일로 바꿨고, className
          순서도 바꿔 봤어요. 결과는 그대로였어요. 우선순위 문제였다면 0.5px 이 아예 적용되지 않았어야 해요. 그런데 값은 적용됐고, <b>숫자만 1px 로 바뀌어</b>{" "}
          있었어요. 이 숫자를 바꾼 건 제 코드가 아니라 브라우저였어요.
        </>
      ),
    },
    { t: "act", n: 2, title: "반 픽셀을 흉내 내는 방법은 모두 ‘옅은 1px’이었어요", log: "원인을 찾고, 대체안 세 가지를 하나씩 시험한 뒤 기획자에게 가져갔어요." },
    { t: "h2", c: "브라우저는 테두리를 기기 픽셀 단위로 그려요" },
    {
      t: "p",
      c: (
        <>
          CSS 의 1px 은 화면의 물리적인 점 하나가 아니에요. 기기 픽셀 비율(devicePixelRatio)이 1인 일반 모니터에서는 1px = 점 1개, 레티나처럼 2인 화면에서는 1px =
          점 2개입니다. 그리고 브라우저는 테두리 두께를 <b>기기 픽셀 단위로 맞춰</b> 그려요. 0보다 크고 점 1개보다 얇은 테두리는 점 1개로 올림합니다.
        </>
      ),
    },
    {
      t: "lessons",
      items: [
        ["비율 1 (일반 모니터)", <>0.5px = 점 0.5개 → <b>점 1개로 올림</b>. 화면에는 1px 과 똑같이 그려져요. 개발자 도구에도 1px 로 찍힙니다.</>],
        ["비율 2 (레티나, 대부분의 휴대폰)", <>0.5px = 점 1개 → <b>그대로</b>. 디자이너의 맥북에서는 시안대로 보였을 거예요.</>],
        ["비율 1.25, 1.5 (윈도우 배율)", <>0.5px = 점 0.625개, 0.75개 → 역시 점 1개로 올림. 같은 0.5px 이 화면마다 다른 두께가 돼요.</>],
      ],
    },
    {
      t: "p",
      c: "그러니까 ‘0.5px 이 안 된다’는 말은 반만 맞아요. 레티나에서는 되고, 일반 모니터에서는 물리적으로 불가능했습니다. 관리자 화면은 일반 모니터에서도 쓰이는 화면이었어요.",
    },
    { t: "h2", c: "대체안 1. 그림자로 그리기" },
    { t: "p", c: "같은 구조의 같이운동에서 이미 한 번 시도한 방법이었어요. 구분선을 전부 0.5px 그림자로 바꾼 커밋이 남아 있어요." },
    {
      t: "diff",
      title: "",
      labels: ["border 0.5px", "shadow 0.5px"],
      before: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px] pb-[30px]" },
        { t: "  border-b-[0.5px] border-b-[#ACACAC] mb-[30px]\">", m: "del" },
      ],
      after: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px] pb-[30px]" },
        { t: "  mb-[30px] shadow-[0_0.5px_0_#ACACAC]\">", m: "add" },
      ],
      cap: "같이운동 커밋 1183da2 (2024-11-26, 14개 파일).",
    },
    {
      t: "p",
      c: (
        <>
          그림자는 테두리와 달리 기기 픽셀로 올림되지 않아요. 대신 점 하나를 반만 덮는 선은 <b>안티앨리어싱</b>으로 처리돼서, 점 1개 두께에 색이 절반쯤 옅어진 선으로
          그려집니다. 얼핏 얇아 보이는 이유예요. 하지만 화면을 확대하면 그 ‘옅은 1px’이 선명한 선이 아니라 흐린 색으로 보였고, 브라우저와 배율마다 번지는 정도가 달랐어요.
        </>
      ),
    },
    { t: "h2", c: "대체안 2. 1px 을 반으로 줄이기" },
    {
      t: "p",
      c: (
        <>
          흔히 쓰는 다른 방법, 1px 선을 <code>transform: scaleY(0.5)</code> 로 반 줄이는 것도 결과는 같아요. 비율 1 화면에서 점 반 개는 결국 안티앨리어싱으로 옅게
          칠해진 점 1개예요. 여기서 하나를 알게 됐어요. <b>일반 모니터에서 ‘0.5px 처럼 보이는’ 모든 방법은, 결국 ‘옅은 색의 1px’이다.</b>
        </>
      ),
    },
    { t: "h2", c: "대체안 3. 1px 로 그리고 색을 직접 정하기" },
    {
      t: "p",
      c: "앞의 두 방법은 브라우저가 대신 색을 옅게 만들고, 그 정도를 우리가 정할 수 없어요. 같은 효과가 필요하다면 1px 로 그리고 색을 직접 고르는 편이 모든 화면에서 똑같이 보여요. 코드도 그대로 읽혀요. 세 방법의 결과를 확대 화면과 함께 들고 기획자에게 갔어요.",
    },
    {
      t: "chat",
      title: "기획 확인",
      who: ["나", "기획"],
      recon: true,
      bubbles: [
        { me: true, text: "0.5px 테두리는 일반 모니터에서 브라우저가 1px 로 올려서 그립니다. 그림자로 흉내 내 봤는데, 확대하면 선이 번져 보여서 의도와 달라져요." },
        { me: true, text: "1px 로 가고, 얇아 보이게 하고 싶으시면 선 색을 옅게 조정하는 건 어떨까요?" },
        { text: "그럼 1px 로 가고, 색은 기존 색을 유지할게요." },
      ],
    },
    {
      t: "p",
      c: (
        <>
          결정은 <b>1px, 기존 색 유지</b>였어요. 제가 제안한 옅은 색은 채택되지 않았어요. 어떤 선을 쓸지는 디자인이 정할 일이고, 제가 준비할 건 선택지와 각각의 한계였어요.
          “안 됩니다”가 아니라 “이렇게 해 봤고, 여기서 막혔고, 그래서 이 안이 있습니다”라고 가져가니 결정은 한 번에 났어요.
        </>
      ),
    },
    { t: "p", c: "이때부터 습관이 하나 생겼어요. 코드에 적은 값을 믿지 않고, 화면에서 실제로 어떻게 계산됐는지 확인하는 거요. 2월에는 이 습관이 매일 필요했어요." },
    { t: "act", n: 3, title: "오픈 직전, ‘가끔’ 틀리는 화면이 이어졌어요", log: "2월 한 달에만 제 커밋이 150개예요. 그중 상당수가 재현이 잘 안 되는 버그였어요." },
    { t: "p", c: "이 저장소 커밋 중 159개가 제 것이에요. 1월 14일 첫 커밋(9c11e0e)이 3만 줄짜리 초기 코드였고, 1월에는 코드 이전과 퍼블리싱을 했어요. 2월 커밋은 거의 전부 오픈 전에 고친 기록이에요." },
    { t: "facts", items: [["2025-01 · 코드 이전 · 퍼블리싱", "9"], ["2025-02 · 오픈 직전 수정", "150"]] },
    { t: "h2", c: "커밋 메시지에 남은 증상" },
    {
      t: "causes",
      items: [
        <><b>전체 선택 체크박스가 가끔 틀렸어요.</b> 회원 표의 ‘이 페이지 전체 선택’과 ‘모든 회원 선택’이 실제 선택과 다르게 찍혔어요. 커밋 메시지에도 ‘간헐적으로’라고 적었어요.</>,
        <><b>전화번호 검색이 가끔 다음 단계로 넘어갔어요.</b> 회원 등록 첫 단계에서 번호를 검색하고 ‘다음’을 누르면, 결과를 보기 전에 다음 단계로 가는 일이 있었어요.</>,
        <><b>지난 날짜로 수업을 추가하면 로딩이 끝나지 않았어요.</b> 서버가 거절했는데 화면은 계속 저장 중이었어요.</>,
        <><b>오전 수업에 오후 수강권이 예약됐어요.</b> 반대로 오전권을 가진 회원은 예약이 막혔어요.</>,
        <><b>결제 모델 파일 두 개가 서로를 import 했어요.</b> 같이운동에서 한 번 겪었던 순환 import 와 같은 모양이었어요.</>,
      ],
    },
    {
      t: "p",
      c: "‘가끔’이 붙은 버그는 재현부터 어려웠어요. 체크박스는 첫 수정(646f271, 2월 24일)으로 잡히지 않아서 다음 날 다시 고쳤어요. 증상은 제각각이었지만 고친 방법은 네 가지로 모였어요. 적어 둔 상태와 실제 상태가 갈라진 곳을 찾아서, 상태를 한 곳에만 두는 방향이었어요.",
    },
    { t: "act", n: 4, title: "따로 적어 둔 상태를 지우고, 계산하게 했어요", log: "버그마다 고친 방법과 diff 예요. 마지막 주 결제 화면에서 같은 방법을 한 번 더 썼어요." },
    { t: "h3", c: "1. 저장하지 말고 계산하기 (전체 선택 체크박스)" },
    {
      t: "p",
      c: "수정 전에는 체크 여부를 state 두 개로 따로 들고, useEffect 두 개가 선택 목록을 보고 다시 덮어썼어요. 클릭 핸들러까지 합치면 같은 값을 세 곳에서 바꿨어요. 페이지를 넘기거나 필터를 바꾸면 현재 페이지 회원 목록이 먼저 바뀌는데, effect 의 의존성 배열에 isPageSelected 까지 들어 있어서 실행 순서에 따라 결과가 달라졌어요. 그래서 ‘가끔’이었어요.",
    },
    {
      t: "diff",
      title: "src/app/franchises/members/page.tsx",
      labels: ["수정 전", "d369ad3 · 2025-02-25"],
      before: [
        { t: "const [isPageSelected, setIsPageSelected] = useState(false);", m: "del" },
        { t: "const [isAllSelected, setIsAllSelected] = useState(false);", m: "del" },
        { t: "" },
        { t: "useEffect(() => {" },
        { t: "  if (selectedMembers.length > 0 &&" },
        { t: "      selectedMembers.length == allMemberIds.length) {" },
        { t: "    setIsAllSelected(true);", m: "del" },
        { t: "    setIsPageSelected(true);", m: "del" },
        { t: "  } else setIsAllSelected(false);" },
        { t: "}, [selectedMembers]);" },
        { t: "" },
        { t: "onPageSelected={(checked) => {" },
        { t: "  setIsPageSelected(checked);", m: "del" },
        { t: "  …" },
      ],
      after: [
        { t: "const checkedPage = useMemo(() => {", m: "add" },
        { t: "  if (!selectedMembers.length) return false;", m: "add" },
        { t: "  return selectedMembers.filter((e) =>", m: "add" },
        { t: "    currentPageMemberIds.includes(e.id)).length", m: "add" },
        { t: "    == currentPageMemberIds.length;", m: "add" },
        { t: "}, [selectedMembers, currentPageMemberIds]);", m: "add" },
        { t: "" },
        { t: "const allMemberSelected = useMemo(() => …", m: "add" },
        { t: "  , [selectedMembers, allMemberIds]);", m: "add" },
        { t: "" },
        { t: "isPageSelected={checkedPage}", m: "hit" },
        { t: "isAllSelected={allMemberSelected}", m: "hit" },
      ],
      cap: "체크 여부를 저장하지 않고, 선택 목록에서 매번 계산해요. 체크박스가 틀릴 수 있는 길이 없어집니다.",
    },
    { t: "p", c: "첫 시도(646f271)는 effect 를 주석 처리하고 핸들러를 고치는 방향이었어요. 다음 날 state 두 개를 아예 지우고 useMemo 두 개로 바꿨어요. 체크 여부를 저장하지 않으니 선택 목록과 어긋날 수가 없어요. 필터가 바뀌면 선택을 비우는 setSelectedMembers([]) 도 이때 넣었어요." },
    { t: "h3", c: "2. 클릭의 결과는 클릭 안에서 (전화번호 검색)" },
    {
      t: "p",
      c: "수정 전에는 ‘다음’ 버튼이 플래그만 켜고, 실제 분기는 useEffect 가 쿼리 상태를 보고 했어요. 분기가 isFetched 와 직전 결과에 기대고 있어서, 번호를 고쳐 다시 누르면 새 결과 대신 이전 상태로 분기될 수 있었어요. 사용자의 클릭 한 번에 대한 응답이니, 그 클릭 안에서 한 번 조회하고 결과를 보고 바로 분기하게 바꿨어요.",
    },
    {
      t: "diff",
      title: "src/features/member/MemberRegistrationModal.tsx",
      labels: ["수정 전", "a42ea77 · 2025-02-12"],
      before: [
        { t: "const franchiseMembersQuery = useFranchiseMembersQuery(" },
        { t: "  { params: { search: username } }," },
        { t: "  { enabled: existingUsername });", m: "del" },
        { t: "useEffect(() => {" },
        { t: "  if (franchiseMembersQuery.isFetched &&", m: "del" },
        { t: "      searchedMember.length == 0 &&" },
        { t: "      Member.usernameCheck(username)) {" },
        { t: "    setStage(2);" },
        { t: "  }" },
        { t: "}, [franchiseMembersQuery, searchedMember, existingUsername]);" },
        { t: "" },
        { t: "else if (stage == 1) setExistingUsername(true);", m: "del" },
      ],
      after: [
        { t: "async function requestSearchMember() {", m: "add" },
        { t: "  const { data } = await client.get('/api/v1/members', {", m: "add" },
        { t: "    params: { search: username }," },
        { t: "  });" },
        { t: "  if (data.data.length) setSearchedMember(data.data);", m: "hit" },
        { t: "  else setStage(2);", m: "hit" },
        { t: "}" },
        { t: "" },
        { t: "else if (stage == 1) requestSearchMember();", m: "add" },
      ],
      cap: "‘다음’을 누르면 그 자리에서 한 번 조회하고, 결과를 보고 바로 분기해요.",
    },
    { t: "p", c: "같은 커밋에서 문자열 franchiseId 와 숫자 id 를 == 로 비교하던 곳도 Number() 로 맞췄어요." },
    { t: "h3", c: "3. 켠 것은 실패 쪽에서도 끄기 (끝나지 않는 로딩)" },
    { t: "p", c: "저장 중 표시(flag)를 켜고 요청했는데, 서버가 지난 날짜를 거절하면 catch 로 빠지면서 flag 를 끄지 않았어요. 성공 경로만 정리하고 실패 경로를 빠뜨린 거예요. catch 에서도 flag 를 끄고, 서버의 오류 메시지를 토스트로 보여 주게 했어요." },
    {
      t: "code",
      title: "src/features/schedule/GroupScheduleAddModal.tsx",
      src: "커밋 1d98ee0 · 2025-02-11",
      lines: [
        { t: "} catch (error) {" },
        { t: "  setFlag(false);", m: "add" },
        { t: "  if (isAxiosError(error)) toast({ description: error.message });" },
        { t: "}" },
        { t: "console.log({ flag });", m: "del" },
      ],
      cap: "초록 줄이 추가한 줄이에요. 실패했을 때도 저장 중 표시를 끄고, 서버가 보낸 사유를 그대로 보여 줘요.",
    },
    { t: "p", c: "같은 커밋에서 회원권 수정 모달도 정리했어요. 파일 안에 열 번 넘게 흩어져 있던 title == '정보 수정' 비교를 modificationState 하나로 모았어요. 시작일을 종료일 뒤로 고르면 토스트로 막고, 수정 모드에서 시작일을 바꾸면 종료일까지 같이 밀리던 동작은 끊었어요." },
    { t: "h3", c: "4. 복사한 분기는 끝까지 바꾸기 (수강권 시간대)" },
    { t: "p", c: "수강권에는 종일, 오전, 오후 같은 이용 시간대가 있어요. 오전 구간에 시작하는 수업이면 오전권을 허용해야 하는데, 첫 번째 분기가 오후권을 돌려주고 있었어요. 바로 아래 분기와 줄이 똑같았어요. 복사한 뒤 한쪽을 바꾸지 않은 거예요. 첫 분기를 오전권으로 고쳤어요." },
    {
      t: "code",
      title: "예약 회원 추가 모달 (일정 상세)",
      src: "커밋 7e3bedd · 2025-02-13 ‘예약불가한 경우 조건식 오류 수정’",
      lines: [
        { t: "const availablePassTime = useMemo(() => {" },
        { t: "  const startHour = Number(formatDateTime(scheduleInformation.startedAt, 'HH'));" },
        { t: "  if (startHour >= morningTimeLimit[0] && morningTimeLimit[1] >= startHour)" },
        { t: "    return [PassTimeType.AllDay, PassTimeType.Afternoon];", m: "del" },
        { t: "    return [PassTimeType.AllDay, PassTimeType.Morning];", m: "add" },
        { t: "  else if (startHour >= afternoonTimeLimit[0] && afternoonTimeLimit[1] >= startHour)" },
        { t: "    return [PassTimeType.AllDay, PassTimeType.Afternoon];", m: "hit" },
        { t: "  else return [PassTimeType.AllDay];" },
        { t: "}, [scheduleInformation, morningTimeLimit, afternoonTimeLimit]);" },
      ],
      cap: "수업 시작 시각이 오전 구간이면 종일권과 오전권, 오후 구간이면 종일권과 오후권만 예약할 수 있어요.",
    },
    { t: "p", c: "같은 커밋에서 ‘전체 카테고리 수강권’ 판단도 바꿨어요. 수강권의 카테고리 수를 지점 전체 카테고리 수와 비교하려고 목록을 따로 조회하던 것을, 서버가 내려주는 ‘전체’ 카테고리로 확인하게 했어요. 조회가 하나 줄었어요." },
    { t: "p", c: "순환 import 는 2월 4일(2f0d21e)에 정리했어요. 두 파일이 서로 가져가던 결제 enum 을 memberTransaction.ts 한쪽으로 옮겨 import 방향을 하나로 만들고, 매출 리포트 스키마 안에 인라인으로 적혀 있던 결제 수단 스키마는 transactionMethodTypeSchema 로 뽑았어요." },
    { t: "h2", c: "마지막 주, 결제 화면에서 한 번 더" },
    { t: "p", c: "2월 27일, 수강권 등록 모달에서 결제 정보를 채우고 등록 버튼을 빠르게 두 번 누르면 수강권이 두 번 등록된다는 걸 찾았어요. 돈과 연결된 데이터라 중복이 가장 곤란한 곳이었어요. 요청 중에는 클릭을 무시하고, 요청이 끝나면 성공과 실패 양쪽에서 표시를 끄게 했어요. 3번에서 빠뜨렸던 실패 쪽 줄까지 처음부터 넣었어요." },
    {
      t: "diff",
      title: "수강권 등록 모달 · 결제 단계",
      labels: ["수정 전", "5665d2b · 2025-02-27"],
      before: [
        { t: "onClick={() => {" },
        { t: "  if (isBeforeDateTime(now(), paymentDateTime)) toast(…);" },
        { t: "  else if (!removeEmptyPaymentMethods.length) toast(…);" },
        { t: "  else if (paymentBalance > 0) toast(…);" },
        { t: "  else {" },
        { t: "    if (!!selectedMembers) requestMembersPassMutation();" },
        { t: "    else requestMemberPassMutation();" },
        { t: "  }" },
        { t: "}}" },
      ],
      after: [
        { t: "onClick={() => {" },
        { t: "  if (flag) return;", m: "hit" },
        { t: "  …같은 검사…" },
        { t: "  else {" },
        { t: "    setFlag(true);", m: "add" },
        { t: "    if (!!selectedMembers) requestMembersPassMutation();" },
        { t: "    else requestMemberPassMutation();" },
        { t: "  }" },
        { t: "}}" },
      ],
      cap: "요청이 끝나면 성공과 실패 양쪽에서 setFlag(false) 를 불러요. 3번에서 실패 경로에 빠졌던 바로 그 줄이에요.",
    },
    { t: "p", c: "이 저장소에서 제가 남긴 마지막 fix 커밋이에요. 선은 화면의 계산값을 확인해서, 버그는 적어 둔 상태를 지우고 한 곳에서 계산하게 해서 풀었어요. 둘 다 출발점은 같았어요. 코드에 적은 값이 화면에서도 정말 그 값인지 확인하는 것이었어요." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · onemove admin", "본인 커밋 159개 · 2025-01 9 · 2025-02 150"],
        ["커밋 646f271 · d369ad3 · a42ea77 · 1d98ee0 · 2f0d21e · 7e3bedd · 5665d2b", "전체 선택 파생값 · 회원 검색 분기 · 저장 실패 시 flag · 순환 import 정리"],
        ["경력기술서 v3.1 · Onemove", "문제 · 원인 · 해결 · 결정 내용"],
        ["같이운동 저장소 · 커밋 1183da2 (2024-11-26)", "border 0.5px → shadow 0.5px 교체 시도 (14개 파일)"],
        ["이 페이지의 데모", "보고 있는 화면의 계산값 · 기기 픽셀 비율을 실시간으로 읽음"],
      ],
    },
  ],
};
