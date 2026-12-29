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
          return `계산값 ${w}px · 기기 픽셀 ${Math.round(w * r * 100) / 100}개`;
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
  return (
    <div className={e.demoLight}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>지금 이 화면에서 그려지는 선 · 기기 픽셀 비율 {dpr}</span>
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
      <div className={d.hairRows}>
        {WAYS.map((w, i) => (
          <div key={w.key} className={d.hairRow}>
            <div className={d.hairLabel}>
              <b>{w.label}</b>
              <code>{w.code}</code>
            </div>
            <div className={d.hairStage}>
              <div className={d.hairZoom} style={{ transform: `scale(${zoom})` }}>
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
    "Onemove 는 운동센터의 지점 운영과 수업, 회원을 관리하는 백오피스예요. 먼저 만든 같이운동 어드민과 같은 구조를, 다른 브랜드와 디자인 가이드에 맞춰 한 달 남짓 만에 다시 구축했습니다.",
    "구조는 이미 한 번 만들어 본 것이라, 일정에서 걱정한 건 기능이었어요. 그런데 첫 주에 발목을 잡은 건 기능이 아니라 선 하나였어요. 기획서의 섹션 구분선이 전부 0.5px 이었거든요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "기획서의 선은 전부 0.5px 이었어요", log: "코드에는 0.5px 을 적었고, 화면에는 1px 이 그려졌어요. 이 한 달은 그 차이에서 시작해요." },
    { t: "p", c: "아래 네 줄은 그 선을 만들려고 실제로 쓰거나 검토한 방법들이에요. 지금 보고 계신 화면에서 어떻게 그려지는지 먼저 보세요." },
    { t: "demo", wide: true, el: <HairlineDemo /> },
    { t: "h2", c: "“적용했다”와 “적용됐다”는 달랐어요" },
    {
      t: "p",
      c: (
        <>
          Tailwind 로 <code>border-b-[0.5px]</code> 를 넣고 끝난 줄 알았어요. 그런데 크롬 개발자 도구의 Computed 탭을 보니 테두리가 1px 로 계산돼 있었습니다.
          인라인 스타일로 바꿔도, className 우선순위를 조정해도 그대로였어요. 우선순위 문제라면 값이 아예 안 먹어야 하는데, 값은 먹었고 숫자만 바뀌어 있었죠.
        </>
      ),
    },
    { t: "p", c: "누가 이 숫자를 바꿨을까요. 범인은 제 코드가 아니라 브라우저였어요." },
    { t: "act", n: 2, title: "브라우저는 반 픽셀을 그리지 않았어요", log: "원인을 찾고, 흉내 낼 방법을 하나씩 시험했어요. 그리고 기획자에게 무엇을 들고 갈지 정했어요." },
    { t: "h2", c: "CSS 픽셀과 기기 픽셀" },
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
    { t: "h2", c: "그럼 반 픽셀처럼 ‘보이게’ 하면 되지 않을까" },
    {
      t: "p",
      c: "먼저 그림자로 흉내 내 봤어요. 같은 구조인 같이운동 코드에 그 시도가 남아 있습니다. 구분선을 전부 0.5px 그림자로 바꾼 커밋이에요.",
    },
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
    {
      t: "p",
      c: (
        <>
          흔히 쓰는 다른 방법, 1px 선을 <code>transform: scaleY(0.5)</code> 로 반 줄이는 것도 결과는 같아요. 비율 1 화면에서 점 반 개는 결국 안티앨리어싱으로 옅게
          칠해진 점 1개예요. 여기서 하나를 알게 됐어요. <b>일반 모니터에서 ‘0.5px 처럼 보이는’ 모든 방법은, 결국 ‘옅은 색의 1px’이다.</b>
        </>
      ),
    },
    { t: "h2", c: "그렇다면 색을 직접 고르는 게 정직하다" },
    {
      t: "p",
      c: "흉내 내는 기법은 브라우저가 대신 색을 옅게 만들고, 그 정도를 우리가 통제하지 못해요. 같은 효과를 원한다면 1px 로 그리고 색을 직접 정하는 편이 모든 화면에서 똑같이 보이고, 코드도 읽기 쉬워요. 이 근거를 들고 기획자에게 갔습니다.",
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
          결정은 <b>1px + 기존 색 유지</b>였어요. 제가 제안한 ‘옅은 색’은 채택되지 않았지만, 그건 디자인의 선택이고 저는 그 선택지를 정확히 보여 준 걸로 충분했어요.
          “안 됩니다”가 아니라 “이렇게 해 봤고, 여기서 막혔고, 그래서 이 안이 있습니다”로 가져갔어요.
        </>
      ),
    },
    { t: "quote", c: "디자인 요구와 기술 한계가 부딪히면, 대체안의 한계까지 확인한 뒤에 가져가야 결정이 빨리 난다." },
    { t: "p", c: "선 이야기는 이렇게 하루 만에 끝났어요. 그런데 남은 한 달 동안, 같은 질문이 모양을 바꿔 계속 돌아왔어요. 코드에 적어 둔 값이, 화면에서 정말 그 값인가." },
    { t: "act", n: 3, title: "오픈까지 한 달, 화면이 코드와 다르게 움직였어요", log: "‘가끔’ 틀리는 체크박스, ‘가끔’ 넘어가는 검색, 끝나지 않는 로딩. 커밋 메시지마다 같은 실수가 다른 얼굴로 남아 있어요." },
    { t: "p", c: "이 저장소 커밋 159개가 제 것이고, 9개가 1월, 150개가 2월이에요. 같이운동과 같은 회사의 다음 프로젝트였고, 첫 커밋(9c11e0e, 1/14)이 3만 줄짜리 초기 코드였어요. 그 뒤로는 오픈까지 매일 고친 기록입니다. 그중 diff 다섯 개를 순서대로 다시 읽어 볼게요." },
    { t: "facts", items: [["2025-01 · 코드 이전 · 퍼블리싱", "9"], ["2025-02 · 오픈 직전 수정", "150"]] },
    { t: "h3", c: "1. 전체 선택 체크박스가 가끔 틀렸어요" },
    { t: "p", c: "회원 관리 표에는 ‘이 페이지 전체 선택’과 ‘모든 회원 선택’ 체크박스가 있어요. 커밋 메시지에도 ‘간헐적으로’라고 적었을 만큼, 재현이 잘 안 되는 버그였어요. 원인은 체크 여부를 state 로 따로 들고, useEffect 로 선택 목록과 맞추고 있었다는 데 있었어요." },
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
    {
      t: "p",
      c: "수정 전에는 같은 값을 세 곳에서 바꿨어요. 클릭 핸들러가 setIsPageSelected 를 부르고, 두 개의 useEffect 가 선택 목록을 보고 다시 덮어썼어요. 페이지를 넘기거나 필터를 바꾸면 currentPageMemberIds 가 먼저 바뀌는데, 첫 번째 effect 의 의존성 배열에는 isPageSelected 까지 들어 있어서 실행 순서에 따라 결과가 달라졌어요. ‘간헐적’이었던 이유가 이거였어요.",
    },
    {
      t: "p",
      c: "하루 전 커밋(646f271)에서는 effect 를 주석 처리하고 핸들러 쪽을 고치는 방향으로 먼저 시도했어요. 그다음 날 state 두 개를 지우고 useMemo 두 개로 바꿨어요. 필터가 바뀌면 선택을 비우는 setSelectedMembers([]) 도 이때 들어갔어요.",
    },
    { t: "h3", c: "2. 전화번호 검색이 가끔 다음 단계로 넘어갔어요" },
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
    {
      t: "p",
      c: "‘다음’ 버튼은 플래그만 켜고, 실제 분기는 useEffect 가 쿼리 상태를 보고 했어요. 왜 가끔이었는지는 커밋에 남아 있지 않아요. 분기가 isFetched 와 직전 결과에 기대고 있어서, 번호를 고쳐 다시 누를 때 새 결과보다 이전 상태로 분기될 여지가 있었다고 봐요. 사용자의 클릭 한 번에 대한 응답이라면, 캐시된 쿼리보다 그 클릭 안에서 끝나는 요청이 맞았어요. 같은 커밋에서 문자열 franchiseId 와 숫자 id 를 == 로 비교하던 곳도 Number() 로 맞췄어요.",
    },
    { t: "h3", c: "3. 지난 날짜를 고르면 로딩이 끝나지 않았어요" },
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
      cap: "저장 중 표시(flag)를 켜고 요청했는데, 서버가 지난 날짜를 거절하면 catch 로 빠지면서 flag 를 끄지 않았어요. 성공 경로만 정리하고 실패 경로를 잊은 경우예요.",
    },
    {
      t: "p",
      c: "같은 커밋에서 회원권 수정 모달도 고쳤어요. title == '정보 수정' 비교가 파일 안에 열 번 넘게 흩어져 있던 걸 modificationState 하나로 모았고, 시작일을 종료일 뒤로 고르면 토스트로 막도록 했어요. 수정 모드에서 시작일을 바꾸면 종료일까지 같이 밀리던 동작도 이때 끊었어요. 기간을 자유롭게 고치는 게 수정 모달의 목적이었으니까요.",
    },
    { t: "h3", c: "4. 두 모델 파일이 서로를 불렀어요" },
    {
      t: "p",
      c: "2월 4일 커밋 2f0d21e 의 메시지는 ‘TransactionType 관심사 재분리’예요. transaction.ts 는 memberTransaction.ts 에서 결제 수단 enum 을 가져오고, memberTransaction.ts 는 transaction.ts 에서 TransactionPart 와 TransactionType 을 가져오고 있었어요. 같이운동에서 겪었던 순환 import 와 같은 모양이에요. 두 enum 을 memberTransaction.ts 로 옮겨 방향을 한쪽으로 만들고, 매출 리포트 스키마 안에 인라인으로 적혀 있던 결제 수단 스키마를 transactionMethodTypeSchema 로 뽑았어요.",
    },
    { t: "h3", c: "5. 오전 수업에 오후 수강권이 예약됐어요" },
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
    {
      t: "p",
      c: "수강권에는 종일, 오전, 오후 같은 이용 시간대가 있어요. 오전 구간에 해당하는 수업이면 오전권을 허용해야 하는데, 첫 번째 분기가 오후권을 돌려주고 있었어요. 두 번째 분기의 줄과 똑같은 걸 보면, 위아래로 복사한 뒤 한쪽을 바꾸지 않은 실수로 보여요. 그 결과 오전 수업에는 오후권 회원이 예약되고, 오전권 회원은 막혔어요.",
    },
    {
      t: "p",
      c: "같은 커밋에서 카테고리 조건도 바꿨어요. 수정 전에는 ‘수강권의 카테고리 수가 지점 전체 카테고리 수와 같으면 전체 카테고리용 수강권’으로 판단하려고, 지점의 카테고리 목록을 따로 조회했어요. 수정 후에는 서버가 내려주는 ‘전체’ 카테고리를 이름으로 확인해요. 조회가 하나 줄었지만, 이번엔 판단이 ‘전체’라는 문자열에 기대게 됐어요. 지금 보면 시간 구간도 시(HH)만 비교해서, 오전 구간이 12시까지면 12시 50분에 시작하는 수업도 오전으로 판단돼요.",
    },
    {
      t: "p",
      c: "다섯 개를 나란히 놓으면 같은 모양이 보여요. 체크 여부를 선택 목록과 따로 들고 있었고, 검색 결과를 플래그와 따로 들고 있었고, 저장 중 표시를 켜 놓고 실패 쪽에서는 끄지 않았어요. 적어 둔 상태와 실제 상태가 두 갈래로 갈라진 자리마다 버그가 났어요. 그리고 마지막 주인 2월 27일, 이 실수가 한 번 더 찾아왔어요. 이번에는 돈이 걸린 화면이었어요.",
    },
    { t: "act", n: 4, title: "마지막 커밋은 더블 클릭이었어요", log: "한 달 동안 배운 걸 이번에는 처음부터 적용했어요. 그리고 지금이라면 어떻게 할지도 정리했어요." },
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
    {
      t: "p",
      c: "이 저장소에서 제가 남긴 마지막 fix 커밋이에요. 결제 정보를 채우고 등록 버튼을 빠르게 두 번 누르면 수강권이 두 번 등록됐어요. 돈과 연결된 데이터라 중복이 가장 곤란한 곳이에요. 이번에는 3번의 교훈대로 성공과 실패 양쪽에서 flag 를 껐어요.",
    },
    {
      t: "p",
      c: "지금이라면 flag state 를 따로 두지 않고 mutation 의 isPending 으로 버튼을 disabled 로 만들겠어요. 요청 상태는 이미 react-query 가 들고 있으니, 같은 사실을 두 곳에 두지 않는 거예요. 1번과 2번에서 나온 교훈과 같아요. 서버 쪽에서도 같은 요청이 두 번 오면 한 번만 처리하도록 막아 두는 게 맞고요.",
    },
    { t: "h2", c: "한 달 동안 반복된 네 가지" },
    {
      t: "causes",
      items: [
        <><b>같은 사실을 두 곳에 저장했어요.</b> 선택 목록과 체크 여부, 쿼리 결과와 ‘검색했음’ 플래그. 하나에서 계산할 수 있는 값을 따로 들고 있으면, 맞추는 코드가 생기고 그 코드가 틀려요.</>,
        <><b>클릭의 결과를 effect 에서 처리했어요.</b> 클릭 → 플래그 → effect → 분기. 중간 단계가 늘수록 실행 순서를 예측하기 어려워져요. 이벤트 핸들러에서 끝낼 수 있는 일은 핸들러에서 끝내는 게 맞았어요.</>,
        <><b>실패 경로를 덜 봤어요.</b> 저장 중 표시처럼 켠 것은 성공과 실패 양쪽에서 꺼야 해요. 지금이라면 finally 에 둡니다.</>,
        <><b>복사한 줄을 끝까지 바꾸지 않았어요.</b> 오전 분기가 오후권을 돌려준 건 바로 아래 줄을 복사한 흔적이에요. 분기마다 다른 값이 나와야 하는 곳은 표로 두면 복사할 일이 없어요. 시간대와 허용 수강권을 짝지은 객체 하나면 충분했어요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: (
        <>
          구분선 두께와 색을 화면마다 <code>border-b-[0.5px] border-b-[#ACACAC]</code> 처럼 직접 쓰지 않고, <code>border-divider</code> 같은 토큰 하나로 묶겠어요. 이번처럼
          ‘두께를 바꾼다’, ‘색을 바꾼다’가 결정될 때 14개 파일을 고치는 대신 한 줄만 바꾸면 됩니다. 그리고 디자이너와는 처음부터 ‘이 선은 어떤 화면에서 보는가’를
          같이 정하겠어요. 두께는 숫자가 아니라 보는 화면에 따라 정해지는 값이었으니까요.
        </>
      ),
    },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["렌더링 결과를 도구로 확인한다", "코드에 값을 넣은 것과 화면에 그렇게 그려진 것은 달라요. Computed 값과 기기 픽셀 비율까지 확인하는 습관이 생겼어요."],
        ["흉내 내는 기법의 실체를 안다", "비율 1 화면에서 반 픽셀 기법은 모두 ‘옅은 1px’이에요. 그걸 알면 통제할 수 있는 값(색)으로 바로 갈 수 있어요."],
        ["대체안은 한계까지 시험하고 가져간다", "‘해 봤고, 여기서 막혔고, 그래서 이 안’. 이 순서로 말하면 결정이 빨라요."],
      ],
    },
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
