// Onemove: the member table's page checkbox. Repository: onemove-reservation-admin-client (read-only, own commits only).
// d369ad3 (2025-02-25) removed the stored checkbox state in src/app/franchises/members/page.tsx (useMemo instead of two states and
// two effects) and made the header checkbox in src/features/member/MemberTable.tsx pass its members (useMemo deps
// [isPageSelected] → [isPageSelected, members]); page.tsx +23 −30, MemberTable.tsx +3 −3. The four commits before it
// (646f271, 3c47753, b2f07e8, bec7681, 2025-02-24) changed only page.tsx: effect dependencies and when the list is emptied.
// No commit on any branch touches the two files after d369ad3; the other developer's 14 commits (2025-03) do not.
// What the modals show and send: ProgramMembersPushModal.tsx and MemberPassAssignmentModal.tsx at d369ad3 ("선택회원",
// "{첫 이름} 외 N명", members: selectedMembers.map((e) => e.id)). The demo runs the selection logic before and after
// (onemoveSelect.tsx; FixLog there is no longer shown). Act 1's demo opens the push modal on the two lists (onemovePush.tsx);
// act 3's demo steps through the turns of one press on page 2 as React 18.3.1 and 19 ran them for the code of bec7681
// (onemoveWrites.tsx). Quoted code is wrapped for a 390px column and cut where it shows "…".
// Project facts: 경력기술서 v3.1.
import type { Episode } from "./EpisodeCase";
import { SelectReplay } from "./onemoveSelect";
import { PushPreview } from "./onemovePush";
import { WriteOrder } from "./onemoveWrites";

export const onemove: Episode = {
  slug: "onemove",
  company: "아멕스지 코리아",
  name: "Onemove",
  period: "2025.01.24 – 2025.02.28",
  title: ["체크 표시와 알림 대상을", "한 목록에서 계산했다"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "react-big-calendar"],
  intro: [
    "회원 관리 화면에서 2페이지를 보며 표 머리글의 체크박스를 누르면, 2페이지 행에는 체크가 들어가지 않고 1페이지 회원이 선택 목록에 들어갔어요. ‘푸시 알림 보내기’와 ‘수강권 부여’ 단추는 그 목록을 그대로 모달로 넘겼어요.",
    "원인은 둘이었어요. 페이지가 바뀌어도 새로 만들어지지 않던 헤더 체크박스의 클릭 핸들러, 그리고 선택 목록과 따로 저장해 두고 effect 로 맞추던 체크 상태예요. 체크 상태를 저장하지 않고 선택 목록에서 계산하게 바꾸고, 헤더 체크박스가 지금 그리는 회원을 넘기게 했어요. 그 뒤로 이 두 파일은 다시 바뀌지 않았어요.",
    "Onemove 는 운동센터의 지점 운영과 수업, 회원을 관리하는 백오피스예요. 같은 회사에서 먼저 만든 같이운동 어드민의 구조를 다른 브랜드의 디자인 가이드에 맞춰 구축했어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "선택 목록이 곧 알림을 받을 명단이에요", log: "표 위 단추 세 개가 같은 배열을 모달에 넘기고, 모달은 그 배열로 보내요." },
    {
      t: "p",
      c: "회원 관리 화면은 회원을 한 페이지에 몇 명씩 표로 보여 주고, 행마다 체크박스를 둬요. 표 머리글의 체크박스는 지금 페이지의 회원을 한 번에 고르고, 표 위의 ‘전체 선택’은 모든 페이지의 회원을 골라요. 이 글에서는 앞의 것을 헤더 체크박스라고 부를게요.",
    },
    {
      t: "p",
      c: "고른 회원은 selectedMembers 배열 하나에 모여요. 표 위의 ‘수강권 부여’, ‘수강권 연장/차감’, ‘푸시 알림 보내기’ 단추는 이 배열이 비어 있지 않을 때만 눌리고, 이 배열을 그대로 모달에 넘겨요.",
    },
    {
      t: "code",
      title: "src/features/program/ProgramMembersPushModal.tsx",
      lines: [
        { t: "<p>선택회원</p>" },
        { t: "<p>" },
        { t: "  {selectedMembers[0].name}", m: "hit" },
        { t: "  {selectedMembers.length > 1 &&", m: "hit" },
        { t: "    ` 외 ${selectedMembers?.length - 1}명`}", m: "hit" },
        { t: "</p>" },
        { t: "…" },
        { t: "data: {" },
        { t: "  franchise," },
        { t: "  members: selectedMembers.map((e) => e.id),", m: "bad" },
        { t: "  ...inputValues," },
        { t: "}," },
        { t: "…" },
        { t: "toast({ description:" },
        { t: "  '푸시알림이 일괄 발송되었습니다.' });" },
      ],
      cap: "모달은 첫 회원 이름과 인원수만 보여 주고, 알림은 선택 목록의 id 전부로 보내요.",
    },
    {
      t: "p",
      c: "모달을 열면 직원이 보내기 전에 명단을 확인할 수 있는 곳은 ‘선택회원’ 칸의 한 줄뿐이에요. 첫 회원 이름 뒤에 나머지 인원수가 ‘외 3명’처럼 붙어요. 보내기를 누르면 요청의 members 에는 선택 목록에 든 회원 id 가 전부 들어가요. 아래 데모는 2페이지를 보며 헤더 체크박스를 한 번 누른 뒤의 선택 목록으로 이 모달을 열어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <PushPreview />,
      cap: "코드를 바꿔도 ‘외 3명’은 그대로이고, 첫 이름과 members 만 바뀌어요. 회원 이름과 id 는 데모용이에요.",
    },
    {
      t: "p",
      c: "수정 전 코드에서는 1페이지 회원 네 명이, 수정 뒤 코드에서는 2페이지 회원 네 명이 선택 목록에 들어 있어요. 두 경우 모두 ‘외 3명’이라 인원수로는 구별되지 않고, 한 줄에서 다른 곳은 첫 이름뿐이에요. 직원이 그 이름을 보고 지금 페이지에 없는 회원이라는 걸 알아봐야 명단이 틀렸다는 걸 알 수 있어요. 수강권 부여 모달도 명단을 첫 이름과 ‘외 N명’으로 보여 줘요.",
    },
    {
      t: "p",
      c: "그래서 이 버그를 체크박스가 잘못 그려지는 문제가 아니라, 알림을 받을 명단이 틀리는 문제로 봤어요. 체크 표시만 맞추면 화면은 맞아 보여도 명단은 그대로 틀릴 수 있어요. 기준은 선택 목록이어야 하고, 체크 표시는 그 목록에서 나와야 했어요.",
    },

    { t: "act", n: 2, title: "헤더 체크박스는 페이지를 넘겨도 옛 핸들러를 불렀어요", log: "useMemo 의존성 배열에 isPageSelected 하나만 있었어요." },
    {
      t: "p",
      c: "선택 목록이 1페이지 회원으로 채워지는 원인은 표 컴포넌트에 있었어요. 헤더 체크박스는 표의 열 정의 안에 들어 있고, 열 정의는 useMemo 로 만들어요.",
    },
    {
      t: "code",
      title: "수정 전 src/features/member/MemberTable.tsx",
      lines: [
        { t: "const columns = useMemo(" },
        { t: "  () => [" },
        { t: "    { label: <Checkbox" },
        { t: "        checked={isPageSelected}" },
        { t: "        onClick={() =>", m: "hit" },
        { t: "          onPageSelected(", m: "hit" },
        { t: "            !isPageSelected)} /> },", m: "hit" },
        { t: "    { label: '지점' }," },
        { t: "    …" },
        { t: "  ]," },
        { t: "  [isPageSelected],", m: "bad" },
        { t: ");" },
      ],
      cap: "열 정의는 isPageSelected 가 바뀔 때만 다시 만들어지고, 헤더 체크박스의 onClick 도 그때만 새로 생겨요.",
    },
    {
      t: "p",
      c: "onClick 이 부르는 onPageSelected 는 page.tsx 가 렌더링할 때마다 새로 만드는 함수이고, 그 렌더링의 회원 목록으로 선택 목록을 채워요. 1페이지에서 헤더 체크박스를 켰다 끄고 2페이지로 넘기면 isPageSelected 는 넘기기 전과 같은 false 예요. 열 정의는 다시 만들어지지 않고, 헤더 체크박스는 1페이지를 그리던 렌더링의 onPageSelected 를 계속 불러요.",
    },
    {
      t: "p",
      c: "직원에게는 이렇게 보여요. 2페이지에서 헤더 체크박스를 누르면 2페이지 행은 하나도 체크되지 않는데, 표 위 단추들은 눌리는 상태로 바뀌어요. 선택 목록에 1페이지 회원이 들어갔기 때문이에요. 한 번 더 누르면 2페이지 회원이 모두 체크되지만, 선택 목록에는 1페이지 회원까지 남아 있어서 모달의 인원수는 두 페이지를 합친 수가 돼요.",
    },
    {
      t: "demo",
      wide: true,
      el: <SelectReplay />,
      cap: "‘헤더 체크박스가 쓰는 members’ 줄이 화면의 페이지와 어긋나는 순간을 보세요. 회원 이름은 데모용이에요.",
    },
    {
      t: "p",
      c: "처음 화면을 열 때도 같은 일이 생겨요. 목록을 받아 오는 동안 회원 목록은 빈 배열이고, 이때 만들어진 onClick 은 목록이 도착한 뒤에도 바뀌지 않아요. 그래서 첫 클릭은 빈 목록을 더하고, 두 번째 클릭부터 회원이 선택돼요. 같은 순서로 눌러도 직전에 체크 상태가 바뀌었는지에 따라 결과가 갈렸던 이유예요.",
    },
    {
      t: "p",
      c: "원인이 표 컴포넌트에 있다는 건, page.tsx 에서 onPageSelected 를 아무리 고쳐도 헤더 체크박스가 그 새 함수를 부르지 않는다는 뜻이에요. 고칠 곳은 핸들러를 만드는 page.tsx 만이 아니라, 핸들러를 useMemo 안에 넣어 두는 표 쪽이기도 했어요.",
    },

    { t: "act", n: 3, title: "한 값을 핸들러와 effect 가 번갈아 썼어요", log: "핸들러가 켠 체크를 effect 가 선택 목록 기준으로 다시 덮었어요." },
    {
      t: "p",
      c: "page.tsx 에도 원인이 하나 더 있었어요. 헤더 체크박스의 체크 여부 isPageSelected 를 state 로 따로 저장하고, 세 곳에서 바꿨어요.",
    },
    {
      t: "code",
      title: "수정 전 src/app/franchises/members/page.tsx",
      lines: [
        { t: "useEffect(() => {" },
        { t: "  if (!!selectedMembers.length && …)" },
        { t: "    setIsPageSelected(true);", m: "hit" },
        { t: "  else setIsPageSelected(false);", m: "hit" },
        { t: "}, [currentPageMemberIds," },
        { t: "    isPageSelected, selectedMembers]);", m: "bad" },
        { t: "" },
        { t: "useEffect(() => {" },
        { t: "  if (selectedMembers.length > 0 &&" },
        { t: "      selectedMembers.length ==" },
        { t: "        allMemberIds.length) {" },
        { t: "    setIsAllSelected(true);" },
        { t: "    setIsPageSelected(true);", m: "hit" },
        { t: "  } else setIsAllSelected(false);" },
        { t: "}, [selectedMembers]);" },
        { t: "" },
        { t: "onPageSelected={(checked: boolean) => {" },
        { t: "  setIsPageSelected(checked);", m: "hit" },
        { t: "  …" },
        { t: "}}" },
      ],
      cap: "표시한 줄이 모두 같은 isPageSelected 를 바꾸고, 첫 effect 는 그 값이 바뀔 때마다 다시 돌아요.",
    },
    {
      t: "p",
      c: "2페이지에서 헤더 체크박스를 누르면 이 값은 클릭 한 번에 true 가 됐다가 다시 false 가 돼요. 클릭 핸들러가 먼저 true 를 쓰면서 선택 목록에 1페이지 회원 네 명을 넣고, React 는 그 값으로 한 번 렌더링해요. 렌더링이 끝나면 effect 가 선언한 순서대로 돌아요. 첫 effect 는 의존성 배열에 든 isPageSelected 와 selectedMembers 가 바뀌어서 다시 돌고, 선택 목록으로 계산한 false 를 써요. 그 false 로 한 번 더 렌더링한 결과가 직원이 보는 화면이에요.",
    },
    {
      t: "demo",
      wide: true,
      el: <WriteOrder />,
      cap: "클릭 한 번에 이어지는 차례를 한 칸씩 나눠 보여 줘요. ‘값’ 칸과 ‘화면’ 칸이 어긋나는 차례를 보세요. 전체 회원 8명은 데모용 숫자예요.",
    },
    {
      t: "p",
      c: "헤더 체크박스에 남는 체크는 마지막에 쓴 쪽이 정해요. 이 클릭에서는 첫 effect 가 나중에 썼고, 선택 목록에 1페이지 회원만 있으니 2페이지 기준으로 false 는 맞게 계산한 값이에요. 그래서 직원은 꺼진 헤더 체크박스와 눌리는 단추를 같이 보게 돼요. 둘째 effect 는 이번에 돌기만 하고 쓰지는 않았어요. 선택 목록의 인원이 전체 회원 수와 같을 때만 true 를 쓰기 때문이에요. 데모를 ‘수정 뒤 코드’로 바꾸면 이 값을 쓰는 곳이 모두 사라지고, 렌더링할 때 선택 목록으로 계산하는 한 줄만 남아요.",
    },
    {
      t: "p",
      c: "처음에는 effect 쪽을 고쳤어요. 의존성 배열에서 isPageSelected 를 빼거나, 목록을 다시 받을 때 선택 목록을 비우는 식이었어요. 값을 쓰는 곳이 둘인 채로 effect 가 도는 시점만 바꾸면 어느 쪽이 나중에 쓰느냐만 달라져 증상이 옮겨 갔고, 옛 핸들러가 1페이지 회원을 넣는 원인은 page.tsx 밖에 있었어요.",
    },
    {
      t: "p",
      c: "값 하나를 두 곳이 쓰는 구조를 그대로 두면, 어느 시점에 맞추든 다른 한쪽이 다시 덮어쓸 수 있어요. 고칠 것은 effect 가 도는 시점이 아니라 체크 여부를 저장한다는 사실이었어요.",
    },

    { t: "act", n: 4, title: "체크 여부는 저장하지 않고 선택 목록에서 계산해요", log: "저장한 값이 없으니 덮어쓸 값도 없어요." },
    {
      t: "p",
      c: "체크 여부는 선택 목록과 지금 페이지의 회원 id 만 있으면 언제든 계산할 수 있는 값이에요. 그래서 isPageSelected 와 isAllSelected state 를 지우고, 렌더링마다 useMemo 로 계산하게 했어요. 그 값을 맞추던 effect 두 개도 할 일이 없어져서 같이 지웠어요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["수정 전", "수정 뒤"],
      before: [
        { t: "// page.tsx" },
        { t: "const [isPageSelected,", m: "del" },
        { t: "  setIsPageSelected] = useState(false);", m: "del" },
        { t: "const [isAllSelected,", m: "del" },
        { t: "  setIsAllSelected] = useState(false);", m: "del" },
        { t: "useEffect(() => { … }, [", m: "del" },
        { t: "  currentPageMemberIds,", m: "del" },
        { t: "  isPageSelected, selectedMembers]);", m: "del" },
        { t: "useEffect(() => { … },", m: "del" },
        { t: "  [selectedMembers]);", m: "del" },
        { t: "" },
        { t: "// MemberTable.tsx" },
        { t: "onClick={() =>" },
        { t: "  onPageSelected(!isPageSelected)}", m: "del" },
        { t: "…" },
        { t: "[isPageSelected],", m: "del" },
      ],
      after: [
        { t: "// page.tsx" },
        { t: "const checkedPage = useMemo(() => {", m: "add" },
        { t: "  if (!selectedMembers.length)", m: "add" },
        { t: "    return false;", m: "add" },
        { t: "  else", m: "add" },
        { t: "    return selectedMembers", m: "add" },
        { t: "      .filter((e) => currentPageMemberIds", m: "add" },
        { t: "        .includes(e.id)).length", m: "add" },
        { t: "      == currentPageMemberIds.length;", m: "add" },
        { t: "}, [selectedMembers,", m: "add" },
        { t: "    currentPageMemberIds]);", m: "add" },
        { t: "" },
        { t: "// MemberTable.tsx" },
        { t: "onClick={() =>" },
        { t: "  onPageSelected(!isPageSelected,", m: "add" },
        { t: "    members)}", m: "add" },
        { t: "…" },
        { t: "[isPageSelected, members],", m: "hit" },
      ],
      cap: "체크 여부는 선택 목록에서 계산하고, 헤더 체크박스는 자기가 그리는 members 를 넘겨요.",
    },
    {
      t: "p",
      c: "헤더 체크박스 쪽은 두 가지를 바꿨어요. onClick 이 지금 그리는 members 를 onPageSelected 에 인자로 넘기고, 의존성 배열에도 members 를 넣었어요. 인자로 넘기면 선택 목록을 채우는 회원은 헤더 체크박스가 화면에 그리고 있는 회원이 돼요. 의존성에 넣으면 페이지를 넘길 때 onClick 도 새로 만들어져요.",
    },
    {
      t: "p",
      c: "이제 헤더 체크박스와 ‘전체 선택’ 체크박스는 렌더링마다 선택 목록에서 계산되니, 선택 목록과 다를 수 없어요. 직원이 2페이지에서 헤더 체크박스를 누르면 선택 목록에 2페이지 회원이 들어가고, 2페이지 행이 모두 체크돼요. 모달이 받는 명단도 직원이 화면에서 고른 그 회원들이에요. 앞의 ‘회원 관리’ 데모를 ‘수정 뒤 코드’로 바꾸면 ‘헤더 체크박스가 쓰는 members’ 줄이 화면의 페이지를 따라가요.",
    },
    {
      t: "p",
      c: "두 파일에서 26줄을 더하고 33줄을 지운 수정이에요. 이 뒤로 두 파일을 바꾼 커밋은 저장소의 어느 브랜치에도 없고, 다른 개발자가 이어서 남긴 커밋 열네 개도 이 두 파일은 건드리지 않았어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["커밋 d369ad3 (2025-02-25)", "체크 여부 state 두 개와 effect 두 개 삭제, useMemo 계산, 헤더 체크박스의 members 전달. page.tsx +23 −30, MemberTable.tsx +3 −3"],
        ["커밋 646f271, 3c47753, b2f07e8, bec7681 (2025-02-24)", "page.tsx 만 수정. effect 의존성 변경과 되돌림, 목록 조회 뒤 선택 목록을 비우는 effect 추가와 삭제"],
        ["ProgramMembersPushModal.tsx, MemberPassAssignmentModal.tsx (d369ad3 시점)", "‘선택회원’ 칸의 첫 회원 이름과 ‘외 N명’, 요청의 members: selectedMembers.map((e) => e.id)"],
        ["MemberTableActionGroup.tsx", "단추 세 개가 selectedMembers 가 비어 있지 않을 때만 눌리고, 같은 배열을 모달 세 개에 넘김"],
        ["git log --all, 두 파일", "d369ad3 뒤로 변경 없음. 다른 개발자의 커밋 14개(2025-03)도 두 파일은 바꾸지 않음"],
        ["경력기술서 v3.1, Onemove", "프로젝트 개요, 기간, 투입 인원, 기여도, 스택"],
        ["클릭 한 번의 차례", "bec7681(d369ad3 직전) 시점 page.tsx 와 MemberTable.tsx 의 선택 로직을 React 18.3.1(저장소에 설치된 버전)과 React 19 에서 실행하고, setter 와 effect 에 기록을 붙여 isPageSelected 를 쓰는 순서를 확인. 두 버전의 순서가 같음"],
        ["이 페이지의 데모", "수정 전과 수정 뒤의 선택 로직을 옮겨 실행. 푸시 알림 모달의 문구와 요청 모양은 ProgramMembersPushModal.tsx 그대로. 회원 이름과 id, 전체 회원 수는 데모용"],
      ],
    },
  ],
  omitted: [
    "앞선 네 커밋의 순서와 줄 수(FixLog 데모): 버린 선택지로 두 문장만 남기고, 데모는 본문에서 뺌(onemoveSelect.tsx 에 그대로 있음)",
    "매출 리포트 표의 헤더 체크박스(useMemo(…, [allChecked]))와 일정 상세의 예약 회원, 공석 알림 신청 회원 목록: 같은 방식이 남은 다른 화면이라 이 편의 주제 밖",
    "수정 뒤 onPageSelected 가 중복 확인 없이 지금 페이지 회원을 붙이는 점: 한 명을 해제하고 헤더 체크박스를 다시 누르면 같은 회원이 두 번 들어감",
    "선택 체크박스를 고친 커밋 수(회원 관리 여섯 개, 일정 상세와 매출 리포트 다섯 개)",
    "경력기술서의 0.5px 보더 이야기: border 0.5px 를 그림자로 바꾼 커밋(1183da2, 2024-11-26)과 border 로 되돌린 커밋(f67f83a, 2025-01-09)이 모두 같이운동 저장소에 있고 Onemove 기간 전이라 뺌",
    "오픈 날짜와 ‘오픈 직전’: 저장소와 경력기술서에 날짜가 없음",
    "실제로 잘못된 명단으로 알림이 나간 일이 있었는지: 저장소로 확인 안 됨",
    "전화번호 검색, 지난 날짜 무한 로딩, 수강권 시간대 분기, 결제 순환 import, 수강권 이중 등록 수정: 사실이지만 이 편의 주제와 달라 뺌",
  ],
};
