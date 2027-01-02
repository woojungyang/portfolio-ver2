// Onemove: the 0.5px divider (경력기술서 v3.1, "디자이너는 0.5px을 원한다, 개발자는 괴롭다"), rewritten from the page of
// commit 1fef5c8 with its acts 3 and 4 (other bugs) left out. Code, read-only, own commits only:
// together-training-reservation-admin-client 1183da2 (2024-11-26, "border 0.5px shadow 로 변경 작업": all 19 border 0.5px
// classes in 13 files became box-shadow 0.5px, 24 in 14 files after it) and f67f83a (2025-01-09: every box-shadow 0.5px back
// to border 0.5px with the colours from before); onemove-reservation-admin-client 9c11e0e (2025-01-14, first commit: 20
// border 0.5px classes in 14 files, no box-shadow 0.5px, the same count at the last commit). No commit in either repository
// turns a 0.5px class into a 1px one (git log -G0.5px, every commit checked). The DevTools check, the inline-style and
// className attempts and the talk with the planner are in the career description only and are written as it says.
// Rendering facts measured in Chrome 159: a 0.5px border computes to 1px at device pixel ratio 1 and 0.5px at 2 (real ratio,
// --force-device-scale-factor); at ratio 1 a 0.5px box-shadow paints one device-pixel row at half strength, darker at 125%
// and 150%, full at 200%. Demos: onemoveHairline.tsx. Quoted code is wrapped for a 390px column.
import type { Episode } from "./EpisodeCase";
import { InspectLine, PixelLines } from "./onemoveHairline";

export const onemove: Episode = {
  slug: "onemove",
  company: "아멕스지 코리아",
  name: "Onemove",
  period: "2025.01.24 – 2025.02.28",
  title: ["레티나에선 0.5px,", "윈도우 모니터에선 1px"],
  crew: "프론트엔드 2명, 백엔드 1명",
  share: "40%",
  stack: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "react-big-calendar"],
  about: "Onemove 는 운동센터의 지점 운영과 수업, 회원을 관리하는 백오피스예요. 먼저 만든 같이운동 어드민의 구조를 옮겨 와 다른 브랜드의 디자인 가이드에 맞춰 구축했고, 구분선 코드도 같이운동 어드민에서 정리한 그대로 가져왔어요. 그래서 이 글의 코드는 같이운동 어드민 저장소에서 인용했어요.",
  intro: [
    "코드에는 구분선 두께를 0.5px 로 적었는데, 크롬 개발자 도구의 Computed 탭에는 1px 이 찍혀 있었어요.",
    "box-shadow 로 흉내 낸 0.5px 은 화면을 확대하면 선이 진하게 드러나서 되돌렸고, 기획자와 정한 대로 구분선은 일반 모니터에서 기존 색의 1px 선으로 그려져요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "코드에는 0.5px, 개발자 도구에는 1px", log: "Tailwind 로 border-b-[0.5px] 를 넣고 끝난 줄 알았어요." },
    {
      t: "p",
      c: "기획서에는 섹션을 나누는 구분선이 모두 0.5px 로 지정되어 있었어요. 회원 상세 화면, 수강권 목록, 모달의 하단처럼 선이 들어가는 곳마다 Tailwind 의 임의 값 클래스로 두께와 색을 적었어요.",
    },
    {
      t: "code",
      title: "members/[memberId]/page.tsx",
      lines: [
        { t: "<Column className=\"w-full pt-[15px]" },
        { t: "  pb-[30px] border-b-[0.5px]", m: "hit" },
        { t: "  border-b-[#ACACAC] mb-[30px]\">" },
      ],
      cap: "같이운동 어드민의 회원 상세 화면에 있던 구분선이에요. 수강권 목록과 모달의 선도 같은 0.5px 클래스로 적었어요.",
    },
    {
      t: "p",
      c: "화면에 선이 보였으니 적용된 줄 알았어요. 그런데 크롬 개발자 도구로 그 요소를 골라 보니, Computed 탭의 border-bottom-width 는 1px 이었어요.",
    },
    {
      t: "p",
      c: "처음에는 다른 규칙이 덮어쓴 줄 알았어요. 선언을 인라인 스타일로 옮겨 보고, className 의 우선순위도 조정해 봤어요. Computed 탭의 숫자는 그대로 1px 이었어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <InspectLine />,
      cap: "선언을 className 으로 넣어도, 인라인 style 로 넣어도 일반 모니터 칸의 값은 1px 이에요.",
    },
    {
      t: "p",
      c: "우선순위에서 밀린 선언이라면 Styles 탭에서 취소선이 그어져 보여요. 0.5px 선언은 취소선 없이 적용돼 있었고, 계산된 값만 1px 이었어요. 숫자를 바꾼 것은 CSS 우선순위가 아니라 브라우저였어요.",
    },

    { t: "act", n: 2, title: "브라우저는 선 두께를 기기 픽셀 단위로 맞춰요", log: "같은 0.5px 이 레티나 화면에서는 0.5px, 일반 모니터에서는 1px 이 돼요." },
    {
      t: "p",
      c: "CSS 의 1px 은 화면의 점 하나와 같지 않아요. 화면의 점 하나를 기기 픽셀이라고 하고, CSS 1px 에 기기 픽셀이 몇 개 들어가는지는 devicePixelRatio 라는 값이 정해요. 윈도우 PC 에 흔한 일반 모니터는 이 값이 1 이라 1px 에 기기 픽셀 하나가, 맥북 같은 레티나 화면은 2 라서 1px 에 기기 픽셀 두 개가 들어가요.",
    },
    {
      t: "p",
      c: "브라우저는 border 두께를 기기 픽셀 단위로 맞추고, 0 보다 큰 두께는 적어도 기기 픽셀 한 줄을 칠해요. 레티나 화면에서 0.5px 은 기기 픽셀 한 줄이라 그대로 그려져요. 일반 모니터에서는 반 줄이라서 한 줄로 올라가고, 한 줄은 곧 1px 이에요. 앞 데모의 Computed 탭에서 두 칸의 값이 다른 이유예요.",
    },
    {
      t: "p",
      c: "그래서 코드만 보고는 이 선이 몇 px 로 그려질지 말할 수 없었어요. 같은 코드가 레티나 화면에서는 기획서대로 0.5px 로, 일반 모니터에서는 1px 로 그려졌어요. 일반 모니터에서 border 로 0.5px 선을 그리는 방법은 없었어요.",
    },

    { t: "act", n: 3, title: "box-shadow 로 흉내 낸 0.5px 은 확대하면 드러났어요", log: "구분선을 box-shadow 로 바꿨다가, 다시 border 로 되돌렸어요." },
    {
      t: "p",
      c: "border 에는 기기 픽셀 한 줄이라는 하한이 있으니, 두께를 따로 맞추지 않는 box-shadow 로 선을 흉내 내 봤어요. 요소 아래로 0.5px 만 내린 box-shadow 는 요소 밖으로 0.5px 만큼만 나와서 선처럼 보여요. 같이운동 어드민에서 커밋 하나로 구분선 열아홉 곳을 모두 이렇게 바꿨어요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["border 0.5px", "box-shadow 0.5px"],
      before: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px]" },
        { t: "  pb-[30px] border-b-[0.5px]", m: "del" },
        { t: "  border-b-[#ACACAC] mb-[30px]\">", m: "del" },
      ],
      after: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px]" },
        { t: "  pb-[30px] mb-[30px]" },
        { t: "  shadow-[0_0.5px_0_#ACACAC]\">", m: "add" },
      ],
      cap: "같이운동 어드민 저장소의 커밋이에요. 같은 커밋에서 수강권 목록과 모달의 구분선도 box-shadow 로 바꿨어요.",
    },
    {
      t: "p",
      c: "box-shadow 는 border 와 달리 기기 픽셀 단위로 올라가지 않아요. 일반 모니터에서 0.5px 내린 box-shadow 는 기기 픽셀 한 줄의 절반만 덮고, 브라우저는 그 줄을 선 색과 배경색을 반씩 섞은 색으로 칠해요. 그래서 border 로 그린 선보다 옅고 얇아 보여요.",
    },
    {
      t: "p",
      c: "확대하면 달라졌어요. 브라우저 배율을 올리면 box-shadow 가 덮는 비율이 커져서 선이 점점 진해지고, 200% 에서는 border 로 그린 선과 같은 진하기가 돼요. 배율에 따라 구분선의 진하기가 바뀌어서, 확대한 화면에서는 기획서가 의도한 얇은 선으로 보이지 않았어요.",
    },
    {
      t: "demo",
      wide: true,
      el: <PixelLines />,
      cap: "배율을 바꿀 때마다 둘째 줄의 색이 진해지는 것을 보세요. 첫째 줄과 셋째 줄은 배율이 바뀌어도 색이 그대로예요.",
    },
    {
      t: "p",
      c: "일반 모니터에서 box-shadow 가 칠한 것도 결국 옅은 색의 1px 선이었어요. 데모의 셋째 줄은 1px border 에 그 옅은 색을 직접 준 선이에요. 100% 에서는 box-shadow 와 같아 보이고, 배율을 올려도 색이 바뀌지 않아요.",
    },
    {
      t: "p",
      c: "box-shadow 는 지우고 border 로 되돌렸어요. 되돌린 커밋 뒤로 저장소에 box-shadow 0.5px 은 한 곳도 남지 않았어요.",
    },

    { t: "act", n: 4, title: "1px 로 가고, 색은 그대로 두기로 했어요", log: "기획자에게 한계와 대안을 함께 가져갔어요." },
    {
      t: "p",
      c: "기획자에게 두 가지를 설명했어요. 일반 모니터에서는 0.5px border 가 1px 로 그려진다는 것, 그리고 box-shadow 로 흉내 내면 확대할 때 선이 드러난다는 것이에요. 그다음 1px 로 가되 색으로 보완하는 안을 제안했어요.",
    },
    {
      t: "p",
      c: "기획자는 1px 로 가고, 색은 기존 색을 유지하기로 정했어요. 구분선은 box-shadow 로 바꾸기 전의 클래스와 색으로 돌아갔어요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["box-shadow 0.5px", "border 0.5px"],
      before: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px]" },
        { t: "  pb-[30px] mb-[30px]" },
        { t: "  shadow-[0_0.5px_0_#ACACAC]\">", m: "del" },
      ],
      after: [
        { t: "// members/[memberId]/page.tsx" },
        { t: "<Column className=\"w-full pt-[15px]" },
        { t: "  pb-[30px] mb-[30px]" },
        { t: "  border-b-[0.5px] border-b-[#ACACAC]\">", m: "add" },
      ],
      cap: "같이운동 어드민 저장소의 커밋이에요. 선 색은 box-shadow 로 바꾸기 전과 같은 #ACACAC 예요.",
    },
    {
      t: "p",
      c: "되돌린 코드의 두께는 0.5px 그대로예요. 0.5px 을 1px 클래스로 바꾼 커밋은 두 저장소 어디에도 없어요. 일반 모니터에서 브라우저가 이 선을 1px 로 그리기 때문에, 기획자가 정한 기존 색의 1px 선이 이 코드로 화면에 나와요. 레티나 화면에서는 같은 코드가 0.5px 로 그려져요.",
    },
    {
      t: "p",
      c: "Onemove 저장소의 첫 커밋에도 같은 파일들에 이 0.5px 클래스가 그대로 들어 있어요. Onemove 에서 바뀐 것은 일부 선의 색을 프로젝트의 회색 토큰으로 바꾼 정도예요.",
    },
    { t: "h2", c: "배운 점" },
    {
      t: "lessons",
      items: [
        ["대체안의 한계 확인", "디자인 요구를 기술적으로 그대로 구현할 수 없을 때는, 대체안을 직접 써 보고 그 한계까지 확인한 뒤 기획자에게 가져가야 결정이 빨리 나요."],
        ["‘적용했다’와 ‘적용됐다’의 차이", "코드에 적은 값이 화면에서도 그 값인지는 렌더링 결과를 개발자 도구로 확인해야 알 수 있어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1, Onemove", "기획서의 0.5px 구분선, 개발자 도구에서 확인한 1px, 인라인 스타일과 className 우선순위 조정, drop-shadow 대안 폐기, 1px 과 색 보완 제안, 기획자의 결정(1px, 기존 색 유지), 배운 점. 프로젝트 개요, 기간, 투입 인원, 기여도, 스택"],
        ["같이운동 어드민 저장소, 커밋 1183da2 (2024-11-26)", "메시지 ‘border 0.5px shadow 로 변경 작업’. border 0.5px 클래스 19곳(13개 파일)을 모두 Tailwind shadow 클래스, 곧 box-shadow 0.5px 로 교체"],
        ["같이운동 어드민 저장소, 커밋 f67f83a (2025-01-09)", "box-shadow 0.5px 를 모두 border 0.5px 로 되돌림. 되돌린 뒤 box-shadow 0.5px 0곳, border 0.5px 19곳(14개 파일). 선 색은 교체 전과 같음"],
        ["Onemove 저장소, 첫 커밋 9c11e0e (2025-01-14)", "border 0.5px 클래스 20곳(14개 파일), box-shadow 0.5px 0곳. 마지막 커밋까지 개수 같음. 뒤 커밋에서 선 색만 gray-400, gray-500, gray-700 토큰으로 바꿈"],
        ["git log -G0.5px, 두 저장소", "0.5px 클래스를 1px 클래스로 바꾼 커밋 없음. 위 커밋은 모두 본인 커밋"],
        ["Chrome 159 측정", "border 0.5px 의 Computed 값은 기기 픽셀 비율 1 에서 1px, 2 에서 0.5px(--force-device-scale-factor). 비율 1 에서 box-shadow 0.5px 는 기기 픽셀 한 줄을 반 진하기로 칠하고 125%, 150% 에서 더 진해지며 200% 에서 border 와 같아짐"],
        ["이 페이지의 데모", "Computed 값과 확대한 픽셀은 보고 있는 브라우저가 직접 계산하고 그린 결과를 읽음. 선 색 #676879 와 클래스는 저장소에서, 회원 상세 문구와 제안 줄의 옅은 색은 데모용"],
      ],
    },
  ],
  omitted: [
    "경력기술서의 ‘drop-shadow’: 저장소에는 Tailwind shadow 클래스(box-shadow)로 남아 있어 본문은 box-shadow 로 씀",
    "개발자 도구 확인, 인라인 스타일과 className 시도, 기획자와 나눈 이야기: 저장소에 남지 않음. 경력기술서 문장 그대로만 씀",
    "box-shadow 를 쓰던 사이 새 화면에 더해진 box-shadow 0.5px(되돌린 커밋에서 16곳을 border 로 되돌리고 1곳 삭제): 주제는 같고 개수만 다름",
    "box-shadow 로 바꿀 때 위쪽 선에 x 방향 값(0.5px_0_0)을 쓴 줄과 색 코드가 깨진 줄: 선 이야기와 따로인 본인 실수라 뺌",
    "기준판의 대체안 ‘1px 을 scaleY(0.5) 로 줄이기’: 저장소와 경력기술서에 없음",
    "기준판의 재구성 대화 블록: 실제 대사가 없어 뺌. 결정 내용은 경력기술서 문장으로 씀",
    "기준판의 3막과 4막(전체 선택 체크박스, 전화번호 검색, 끝나지 않는 로딩, 수강권 시간대, 순환 import, 수강권 중복 등록): 다른 주제",
    "초기 코드를 옮긴 날짜, 오픈까지 남은 기간: 본문에 날짜를 쓰지 않음",
  ],
};
