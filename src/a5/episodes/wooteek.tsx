// WOOTEEK (personal project, github woojungyang/react-shopping-mall, develop branch). One topic: the drag that opened
// the product page. Quoted from the repo: ItemCard.js before and after 19b6d83 (2024-09-04; no ItemCard change after
// abd679b on 9/7, which only added showRank and changed the sold-out badge), LikeHeart.js stopPropagation (added in ac7b328,
// 2024-08-11; final code quoted), MainContent.js sliders, mocks/getOverview.js card counts, firebase.json and the
// 9/16 deploy commit 041b45c. react-slick is the 0.30.2 of yarn.lock: utils/innerSliderUtils.js swipeMove
// (swipeLength > 10) and inner-slider.js (clickable, clickHandler on .slick-list). Long lines are wrapped for a 390px
// screen and the captions say so. The cards and products in the demo are fictional.
import type { Episode } from "./EpisodeCase";
import { DragDemo } from "./wooteekDrag";

export const wooteek: Episode = {
  slug: "wooteek",
  company: "개인 프로젝트",
  name: "WOOTEEK",
  period: "2024.05.16 – 2024.09.16",
  title: ["넘기려고 끌었을 뿐인데", "상품 페이지가 열렸다"],
  crew: "1명 (기획, 디자인, 퍼블리싱, 프론트엔드)",
  share: "100%",
  stack: ["React", "Redux Toolkit", "React Query", "Sass", "axios-mock-adapter", "faker", "Toss Payments", "react-slick"],
  intro: [
    "상품 줄을 옆으로 넘기려고 끌었는데, 손을 떼는 순간 그 상품의 상세 페이지가 열렸어요. 2024년 9월 4일, 배포를 열이틀 앞두고 고친 버그예요.",
    "원인은 판정이 아니라 막는 위치였어요. 슬라이더 라이브러리 react-slick 은 10px 넘게 끌리면 그 클릭을 막으려고 했어요. 그런데 막는 코드가 실행됐을 때는 카드가 이미 페이지를 옮긴 뒤였어요. 그래서 카드가 같은 10px 로 직접 판정하게 고쳤어요.",
    "WOOTEEK 은 혼자 만든 쇼핑몰 개인 프로젝트예요. 저장소의 커밋 179개가 모두 제 커밋이에요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "끌어서 넘기면 상품 페이지가 열렸어요", log: "9월 4일 전까지 데스크톱 메인 화면의 상품 슬라이더에서 생기던 일이에요." },
    {
      t: "p",
      c: "데스크톱 메인 화면에는 상품 카드를 옆으로 넘기는 슬라이더가 세 개 있어요. MARK IT, CLEARANCE, FOR U 예요. 셋 다 react-slick 으로 만들었고, 카드는 모두 ItemCard 컴포넌트예요. 카드를 누르면 onClick 이 상품 상세 주소로 이동해요.",
    },
    {
      t: "code",
      title: "src/components/card/ItemCard.js",
      src: "9월 4일 수정 전 (일부)",
      lines: [
        { t: "<div" },
        { t: "  className={…}" },
        { t: "  style={style}" },
        { t: "  onClick={() =>", m: "hit" },
        { t: "    navigation(`/items/${item?.id}`)}", m: "hit" },
        { t: ">" },
      ],
      cap: "className 은 줄이고, 긴 줄은 나눠 적었어요. 카드는 div 이고, 누르면 onClick 에서 바로 페이지를 옮겨요.",
    },
    {
      t: "p",
      c: "아래는 그 슬라이더를 다시 만든 화면이에요. 커서가 카드를 누르고 64px 끈 뒤 손을 떼요. 수정 전과 수정 뒤를 번갈아 재생하고, 카드 줄을 직접 누르면 재생이 멈춰서 손으로 끌어 볼 수 있어요.",
    },
    { t: "demo", wide: true, el: <DragDemo /> },
    {
      t: "p",
      c: (
        <>
          카드를 누른 채 끌면 react-slick 이 트랙을 커서와 같은 거리만큼 옮겨요. 그래서 손을 뗄 때도 커서는 처음 누른 카드 위에 있어요. 브라우저는 같은 요소 위에서 누르고 뗐으면,
          그 사이에 얼마나 움직였는지와 상관없이 그 요소에 <b>click</b> 을 보내요. 그 click 을 받은 카드의 <code>onClick</code> 이 상세 페이지로 이동했어요.
        </>
      ),
    },
    { t: "p", c: "그런데 react-slick 에는 이 click 을 막는 코드가 이미 있어요." },

    { t: "act", n: 2, title: "슬라이더도 그 클릭을 막으려고 했어요", log: "react-slick 은 10px 넘게 끌리면 다음 click 을 막아요. 막는 코드가 카드보다 바깥에 있었어요." },
    {
      t: "p",
      c: "react-slick 은 끈 거리가 10px 을 넘으면 그 동작을 swiping 으로 보고 clickable 을 false 로 둬요. 그다음 들어오는 click 은 clickHandler 가 stopPropagation 과 preventDefault 로 멈춰요. 끌기와 클릭을 나누는 판정이 라이브러리 안에 이미 있었어요.",
    },
    {
      t: "code",
      title: "react-slick 0.30.2 (일부)",
      src: "yarn.lock 에 고정된 버전",
      lines: [
        { t: "// utils/innerSliderUtils.js, swipeMove" },
        { t: "if (touchObject.swipeLength > 10) {", m: "hit" },
        { t: "  state[\"swiping\"] = true;" },
        { t: "  safePreventDefault(e);" },
        { t: "}" },
        { t: "" },
        { t: "// inner-slider.js, swipeMove" },
        { t: "if (state[\"swiping\"]) {" },
        { t: "  _this.clickable = false;", m: "hit" },
        { t: "}" },
        { t: "" },
        { t: "// inner-slider.js, clickHandler" },
        { t: "if (_this.clickable === false) {" },
        { t: "  e.stopPropagation();", m: "hit" },
        { t: "  e.preventDefault();" },
        { t: "}" },
        { t: "_this.clickable = true;" },
        { t: "" },
        { t: "// inner-slider.js, .slick-list 의 props" },
        { t: "className: \"slick-list\"," },
        { t: "onClick: _this.clickHandler,", m: "bad" },
      ],
      cap: "두 파일에서 필요한 줄만 모았고, 파일과 함수 이름 주석은 제가 달았어요. clickHandler 는 .slick-list 의 onClick 에 붙어 있어요.",
    },
    {
      t: "p",
      c: "문제는 clickHandler 를 붙인 곳이에요. click 은 실제로 누른 요소에서 시작해서 바깥 요소로 올라가요. 카드는 .slick-list 안에서 .slick-track 과 .slick-slide 를 거쳐 들어 있어서, 카드의 onClick 이 먼저 실행되고 clickHandler 는 그다음에 실행돼요. 데모의 'click 이 올라가는 순서'가 이 차례를 보여 줘요. clickHandler 가 stopPropagation 을 부를 때는 navigation 이 이미 끝난 뒤라, 멈출 것이 남아 있지 않아요.",
    },
    {
      t: "p",
      c: "같은 카드 안의 하트 버튼은 반대로 돼 있었어요. 8월 11일 커밋에서 하트의 클릭 처리기 첫 줄에 stopPropagation 을 넣었어요. 하트는 카드보다 안쪽이라, 하트에서 멈춘 click 은 카드까지 올라가지 않아요.",
    },
    {
      t: "code",
      title: "src/components/card/LikeHeart.js",
      src: "8월 11일 커밋에서 첫 줄 추가, 최종 코드",
      lines: [
        { t: "function LikeItem(event) {" },
        { t: "  event.stopPropagation();", m: "hit" },
        { t: "  if (!userToken) navigation(\"/login\");" },
        { t: "  else {" },
        { t: "    setHeart(!heart);" },
        { t: "    onClick?.();" },
        { t: "  }" },
        { t: "}" },
        { t: "" },
        { t: "<div style={{ position: \"absolute\", … }}" },
        { t: "     onClick={LikeItem}>" },
      ],
      cap: "style 은 줄였어요. 이 div 는 ItemCard 의 div 안에 있어서, 여기서 멈춘 click 은 카드의 onClick 을 실행하지 않아요.",
    },
    {
      t: "p",
      c: "안쪽에서 멈추면 카드의 onClick 이 실행되지 않고, 바깥에서 멈추면 이미 실행된 뒤예요. 막는 코드는 카드의 onClick 보다 먼저 실행되는 곳에 있어야 했어요. 9월 4일에 고른 곳은 카드 안이었어요.",
    },

    { t: "act", n: 3, title: "카드가 직접 10px 을 재게 했어요", log: "누른 위치를 기억해 두고, 10px 넘게 움직였으면 그 click 은 무시해요." },
    {
      t: "p",
      c: "9월 4일 커밋에서 ItemCard 가 직접 끌기를 판정하게 했어요. mousedown 때의 x 좌표를 startX 에 기억하고, 그 뒤 10px 넘게 움직이면 isDragging 을 켜요. onClick 은 isDragging 이 꺼져 있을 때만 상세 페이지로 이동해요.",
    },
    {
      t: "code",
      title: "src/components/card/ItemCard.js",
      src: "9월 4일 수정 (일부)",
      lines: [
        { t: "const [isDragging, setIsDragging] =", m: "add" },
        { t: "  useState(false);", m: "add" },
        { t: "const startX = useRef(0);", m: "add" },
        { t: "" },
        { t: "function handleMouseDown(e) {", m: "add" },
        { t: "  startX.current = e.clientX;", m: "add" },
        { t: "  setIsDragging(false);", m: "add" },
        { t: "}", m: "add" },
        { t: "function handleMouseMove(e) {", m: "add" },
        { t: "  if (Math.abs(e.clientX", m: "hit" },
        { t: "      - startX.current) > 10) {", m: "hit" },
        { t: "    setIsDragging(true);", m: "add" },
        { t: "  }", m: "add" },
        { t: "}", m: "add" },
        { t: "function handleMouseUp() {", m: "add" },
        { t: "  if (!isDragging) {", m: "add" },
        { t: "    setTimeout(() =>", m: "add" },
        { t: "      setIsDragging(false), 100);", m: "add" },
        { t: "  }", m: "add" },
        { t: "  startX.current = 0;", m: "add" },
        { t: "}", m: "add" },
        { t: "" },
        { t: "useEffect(() => {", m: "add" },
        { t: "  window.addEventListener(", m: "add" },
        { t: "    \"mousemove\", handleMouseMove);", m: "add" },
        { t: "  window.addEventListener(", m: "add" },
        { t: "    \"mouseup\", handleMouseUp);", m: "add" },
        { t: "  return () => { … };", m: "add" },
        { t: "}, [isDragging]);", m: "add" },
        { t: "" },
        { t: "<div" },
        { t: "  onMouseDown={handleMouseDown}", m: "add" },
        { t: "  onClick={() => !isDragging &&", m: "hit" },
        { t: "    navigation(`/items/${item?.id}`)}" },
        { t: ">" },
      ],
      cap: "줄인 곳은 …로 적고, 긴 줄은 나눠 적었어요. mousemove 와 mouseup 은 window 에 걸어서, 카드 밖으로 끌고 나가도 거리를 재요.",
    },
    {
      t: "p",
      c: "10px 은 react-slick 이 swiping 으로 보는 기준과 같은 숫자예요. 둘 다 10px 을 넘을 때부터 끌기로 봐서, 슬라이더가 막으려고 하는 끌기와 카드가 무시하는 끌기가 같아요. 10px 까지는 둘 다 클릭으로 보니, 누르는 동안 손이 조금 흔들려도 상세 페이지는 열려요.",
    },

    { t: "act", n: 4, title: "9월 16일에 배포했고, 판정은 카드마다 남았어요", log: "끌기로는 더 이상 상세 페이지가 열리지 않아요. 대신 처리기가 카드 수만큼 늘었어요." },
    {
      t: "p",
      c: "9월 16일에 Firebase Hosting 으로 배포했어요. 판정 코드는 배포 뒤로 저장소의 마지막 커밋인 10월 2일까지 그대로예요. 남은 약점은 판정이 카드마다 있다는 거예요.",
    },
    {
      t: "p",
      c: "ItemCard 하나가 window 에 mousemove 와 mouseup 처리기를 하나씩 걸어요. 이 프로젝트는 서버 없이 faker 로 상품을 만드는데, 그 데이터로 그린 데스크톱 메인 화면에는 ItemCard 가 42장에서 52장 있어요. 무한 슬라이더가 복제하는 카드는 빼고 센 수예요. mousemove 이벤트가 한 번 올 때마다 handleMouseMove 가 그 수만큼 실행돼요.",
    },
    {
      t: "p",
      c: "누르지 않고 커서만 움직여도 그래요. handleMouseUp 이 startX 를 0 으로 되돌려 놓아서, 커서가 화면 왼쪽 끝 10px 안에 있지 않으면 조건이 참이 돼요. 그러면 카드마다 setIsDragging(true) 를 불러요.",
    },
    {
      t: "code",
      title: "src/components/card/ItemCard.js",
      src: "9월 4일 코드 (두 곳)",
      lines: [
        { t: "// handleMouseUp, 손을 뗄 때" },
        { t: "startX.current = 0;", m: "hit" },
        { t: "" },
        { t: "// handleMouseMove, 누르지 않아도 실행" },
        { t: "if (Math.abs(e.clientX", m: "hit" },
        { t: "    - startX.current) > 10) {", m: "hit" },
        { t: "  setIsDragging(true);" },
        { t: "}" },
      ],
      cap: "9월 4일 코드에서 두 곳만 모았고, 함수 이름 주석은 제가 달았어요. 다음에 누를 때 handleMouseDown 이 false 로 되돌리니 동작은 맞지만, 같은 값을 다시 넣는 호출이 카드 수만큼 반복돼요.",
    },
    {
      t: "p",
      c: (
        <>
          처리기를 줄이려면 막는 코드가 카드 바깥에 있으면서도 카드보다 먼저 실행돼야 해요. click 은 안쪽에서 바깥으로 올라가기 전에, 바깥에서 안쪽으로 내려오는 capture
          단계를 먼저 거쳐요. 슬라이더를 감싼 요소에 <code>onClickCapture</code> 를 두면 카드의 onClick 보다 먼저 실행돼서, 판정과 막기를 슬라이더마다 한 번만 두고 그 안의
          카드를 모두 막을 수 있어요. 이 저장소에는 그렇게 바꾼 커밋이 없어요. 9월 4일의 수정은 판정을 카드 안에 새로 넣어서 버그를 없앴고, 처리기를 카드 수만큼 남겼어요.
        </>
      ),
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["github, react-shopping-mall (develop)", "커밋 179개, 작성자 전부 본인, 2024-05-16 첫 커밋부터 2024-10-02 마지막 커밋까지"],
        ["커밋 ac7b328 (2024-08-11)", "LikeHeart 의 event.stopPropagation()"],
        ["커밋 19b6d83 (2024-09-04)", "ItemCard 의 10px 판정과 window 의 mousemove, mouseup 처리기"],
        ["커밋 abd679b (2024-09-07)", "ItemCard 의 마지막 수정, showRank 일 때 하트를 숨기고 품절 표시를 바꿈"],
        ["커밋 041b45c (2024-09-16)", "deploy, firebase.json 의 hosting 설정과 Firebase Hosting 배포 workflow 추가"],
        ["react-slick 0.30.2 (yarn.lock)", "innerSliderUtils.js 의 swipeLength > 10, inner-slider.js 의 clickable 과 .slick-list 의 onClick"],
        ["src/components/pages/main/MainContent.js", "ItemCard 를 담은 react-slick 슬라이더 3개"],
        ["src/mocks/getOverview.js", "메인 화면 상품 수, bestItems 5에서 10, mdChoice 8, clearances 5에서 10, recommendedItems 16, brands 4곳에 2장씩"],
      ],
    },
  ],
};
