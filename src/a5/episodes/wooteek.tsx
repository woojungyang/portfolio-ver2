// WOOTEEK (personal project, github woojungyang/react-shopping-mall, develop branch; README + git log).
// Quoted from the repo: ItemCard.js drag fix (19b6d83), useQueryString / usePageQueryString, mocks/index.js
// + getItems.js (axios-mock-adapter, faker), ImageZoomSlider.js (magnifier), app/store.js + counterSlice.js
// (cart in localStorage, 755928d), CategoryContent.js promotion flag (d07b9f5), Toss payment-sdk (d1ab433).
// The cards and products in the demo are fictional.
import { useRef, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const CARDS = ["린넨 셔츠", "와이드 데님", "니트 베스트", "캔버스 토트", "레더 로퍼", "울 코트", "코튼 캡"];

function DragDemo() {
  const [fixed, setFixed] = useState(false);
  const [log, setLog] = useState<string>("카드 줄을 마우스나 손가락으로 끌어 넘겨 보세요.");
  const [x, setX] = useState(0);
  const [live, setLive] = useState(0);
  const [events, setEvents] = useState<string[]>([]);
  const [page, setPage] = useState<string | null>(null);
  const start = useRef<{ px: number; x: number } | null>(null);
  const moved = useRef(0);
  const downName = useRef<string | null>(null);
  const max = -(CARDS.length * 148 - 520);

  function down(ev: React.PointerEvent) {
    start.current = { px: ev.clientX, x };
    moved.current = 0;
    downName.current = (ev.target as HTMLElement).closest<HTMLElement>("[data-name]")?.dataset.name ?? null;
    setLive(0);
    setEvents(["pointerdown"]);
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }
  function move(ev: React.PointerEvent) {
    if (!start.current) return;
    const dx = ev.clientX - start.current.px;
    moved.current = Math.max(moved.current, Math.abs(dx));
    setLive(Math.round(moved.current));
    setX(Math.min(0, Math.max(max, start.current.x + dx)));
  }
  function up() {
    if (start.current) setEvents((v) => [...v, `pointermove · 최대 ${Math.round(moved.current)}px`, "pointerup"]);
    start.current = null;
  }
  function click(name: string) {
    const dragged = moved.current > 10;
    const n = Math.round(moved.current);
    if (fixed && dragged) {
      setLog(`${n}px 끌었어요 → 10px 를 넘었으니 드래그로 보고 이동하지 않음`);
      setEvents((v) => [...v, "click → isDragging 이라 무시"]);
    } else {
      setLog(dragged ? `${n}px 끌었을 뿐인데 → '${name}' 상세 페이지로 이동` : `${n}px · 클릭 → '${name}' 상세 페이지로 이동`);
      setEvents((v) => [...v, `click → navigation('/items/…')`]);
      setPage(name);
    }
  }

  const over = live > 10;
  return (
    <div className={e.demo}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <b style={{ color: "#fff", fontSize: 15 }}>메인 화면 · 추천 상품 슬라이더</b>
        <div className={e.seg} role="group" aria-label="버전">
          <button type="button" aria-pressed={!fixed} onClick={() => { setFixed(false); setPage(null); }}>수정 전</button>
          <button type="button" aria-pressed={fixed} onClick={() => { setFixed(true); setPage(null); }}>19b6d83 이후</button>
        </div>
      </div>
      <div className={d.shelf} style={{ position: "relative" }}>
        <div
          className={d.shelfTrack}
          style={{ transform: `translateX(${x}px)` }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClick={(ev) => {
            // with pointer capture the click lands on the track, so use the card pressed on pointerdown
            const name = (ev.target as HTMLElement).closest<HTMLElement>("[data-name]")?.dataset.name ?? downName.current;
            if (name) click(name);
          }}
        >
          {CARDS.map((n, i) => (
            <button type="button" key={n} className={d.shelfCard} data-name={n}>
              <i style={{ background: `hsl(${(i * 47) % 360} 30% 82%)` }} />
              <b>{n}</b>
              <span>{(39000 + i * 7000).toLocaleString()}원</span>
            </button>
          ))}
        </div>
        {page && (
          <div className={d.shelfPage} role="dialog" aria-label={`${page} 상세 페이지`}>
            <i style={{ background: `hsl(${(CARDS.indexOf(page) * 47) % 360} 30% 82%)` }} />
            <div>
              <small>/items/{CARDS.indexOf(page) + 1}</small>
              <b>{page}</b>
              <span>{(39000 + CARDS.indexOf(page) * 7000).toLocaleString()}원</span>
              <p>{fixed || live <= 10 ? "누른 카드의 상세 페이지예요." : "넘기려고 끌었을 뿐인데 상세 페이지가 열렸어요."}</p>
              <button type="button" className={e.btn} onClick={() => setPage(null)}>← 목록으로</button>
            </div>
          </div>
        )}
      </div>
      <div className={d.dragMeter}>
        <div className={d.dragBar} aria-hidden="true">
          <span style={{ width: `${Math.min(live / 60, 1) * 100}%` }} data-over={over || undefined} />
          <em style={{ left: `${(10 / 60) * 100}%` }}>10px</em>
        </div>
        <b data-over={over || undefined}>{live}px</b>
        <span>{over ? (fixed ? "드래그 (클릭 무시)" : "드래그인데 클릭도 실행돼요") : "클릭으로 봐요"}</span>
      </div>
      {events.length > 0 && (
        <ol className={d.dragEvents} aria-label="이벤트 순서">
          {events.map((ev, i) => <li key={i} data-bad={(!fixed && ev.startsWith("click") && live > 10) || undefined}>{ev}</li>)}
        </ol>
      )}
      <p className={d.shelfLog} data-bad={(!fixed && log.includes("끌었을 뿐인데")) || undefined}>{log}</p>
      <p className={e.note}>상품은 예시예요. ‘수정 전’은 끌어도 손을 떼는 순간 클릭이 일어나는 원래 동작, ‘이후’는 10px 넘게 움직였으면 클릭을 무시하는 실제 수정과 같은 규칙입니다. 막대는 누른 뒤 가장 멀리 움직인 거리예요.</p>
    </div>
  );
}

export const wooteek: Episode = {
  slug: "wooteek",
  company: "개인 프로젝트",
  name: "WOOTEEK",
  period: "2024.05.16 – 2024.09.16",
  title: ["클릭과 드래그를", "10px 로 나눈 이유"],
  crew: "1명 (기획 · 디자인 · 퍼블리싱 · 프론트엔드)",
  share: "100%",
  stack: ["React", "Redux Toolkit", "React Query", "Sass", "axios-mock-adapter", "faker", "Toss Payments", "react-slick"],
  intro: [
    "옆으로 넘기려고 끌었는데, 손을 떼는 순간 상품 페이지가 열렸어요.",
    "여러 브랜드를 한곳에서 파는 복합 쇼핑몰을 혼자 만든 프로젝트예요. 백엔드 없이 시작했고, 기획과 디자인부터 퍼블리싱과 프론트엔드까지 넉 달, 커밋 179개를 전부 제가 했습니다.",
    "쇼핑몰 메인에는 옆으로 넘기는 상품 줄이 많아요. 아래에서 직접 끌어 보세요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "끌기와 클릭이 같은 카드 위에 있었어요", log: "배포 열이틀 전인 9월 4일에 고친 버그예요. 브라우저가 무엇을 클릭으로 보는지부터 다시 봤어요." },
    { t: "demo", wide: true, el: <DragDemo /> },
    { t: "h2", c: "끌기도 결국 클릭이었어요" },
    {
      t: "p",
      c: (
        <>
          카드 위에서 마우스를 누르고, 옆으로 끌고, 같은 카드 위에서 떼면 브라우저는 그걸 <b>click</b> 으로 봐요. 누른 곳과 뗀 곳이 같은 요소면 그 사이에 얼마나
          움직였는지는 따지지 않거든요. react-slick 은 슬라이드를 옮겨 주지만 클릭까지 막아 주진 않아서, 카드의 <code>onClick</code> 이 그대로 실행됐어요.
        </>
      ),
    },
    {
      t: "code",
      title: "src/components/card/ItemCard.js",
      src: "커밋 19b6d83 · 2024-09-04 ‘이미지 슬라이더 클릭,드래그 이슈 수정’",
      lines: [
        { t: "const [isDragging, setIsDragging] = useState(false);", m: "add" },
        { t: "const startX = useRef(0);", m: "add" },
        { t: "" },
        { t: "function handleMouseDown(e) {", m: "add" },
        { t: "  startX.current = e.clientX;", m: "add" },
        { t: "  setIsDragging(false);", m: "add" },
        { t: "}", m: "add" },
        { t: "function handleMouseMove(e) {", m: "add" },
        { t: "  if (Math.abs(e.clientX - startX.current) > 10) setIsDragging(true);", m: "hit" },
        { t: "}", m: "add" },
        { t: "" },
        { t: "<div onMouseDown={handleMouseDown}" },
        { t: "     onClick={() => !isDragging && navigation(`/items/${item?.id}`)}>", m: "hit" },
      ],
      cap: "누른 위치를 기억해 두고, 10px 넘게 움직였으면 그 클릭은 드래그로 봐요. mousemove 는 window 에 걸어서 카드 밖으로 끌고 나가도 놓치지 않게 했어요. 같은 커밋에서 슬라이더에 draggable 과 swipeToSlide 도 켰습니다.",
    },
    { t: "h3", c: "왜 하필 10px 일까" },
    {
      t: "p",
      c: "손은 클릭할 때도 조금 떨려요. 0px 로 잡으면 진짜 클릭까지 드래그로 오해하고, 너무 크게 잡으면 살짝 끈 것을 클릭으로 봐요. 터치 기기들도 비슷한 이유로 몇 px 정도의 ‘움직여도 탭으로 보는 범위’를 둬요. 10px 은 그 사이의 값이에요.",
    },
    { t: "act", n: 2, title: "서버도 동료도 없이, 있는 것처럼 만들었어요", log: "가짜 서버, 주소에 둔 필터, 새로고침해도 남는 장바구니. 혼자라서 더 ‘여럿인 것처럼’ 짜야 했어요." },
    { t: "h2", c: "백엔드가 없으면, 가짜 서버를 진짜처럼" },
    {
      t: "p",
      c: "혼자 하는 프로젝트라 API 가 없었어요. 화면 안에 가짜 데이터를 박아 두면 나중에 서버를 붙일 때 전부 고쳐야 해요. 그래서 화면은 진짜 API 를 부르듯 axios 로 요청하고, 그 요청을 중간에서 가로채 답하는 가짜 서버를 만들었어요.",
    },
    {
      t: "code",
      title: "src/mocks/index.js · getItems.js (일부)",
      src: "8/7 ‘mocking 시작’ 이후 · 핸들러 30개",
      lines: [
        { t: "const mock = new MockAdapter(axios, { delayResponse: 1000 });", m: "hit" },
        { t: "[ require('./getItems').default, require('./postCartItems').default, … ]" },
        { t: "  .forEach((mocking) => mocking(mock));" },
        { t: "mock.onAny().reply(Axios.request);   // 나머지는 진짜 네트워크로", m: "hit" },
        { t: "" },
        { t: "// getItems.js" },
        { t: "mock.onGet(/^\\/api\\/v1\\/items$/).reply((config) => {" },
        { t: "  if (excludingSoldOut) data.data = data.data.filter((e) => !e.isSoldOut);" },
        { t: "  if (keyword) data.data = data.data.filter((e) => e.itemName.toLowerCase().includes(keyword));" },
        { t: "  if (sort === 'lowPrice') data.data = data.data.sort((a, b) => a.price - b.price);" },
        { t: "  data.total = data.data.length;" },
        { t: "  data.data = data.data.slice(offset, offset + limit);", m: "hit" },
        { t: "  return [200, data];" },
        { t: "});" },
      ],
      cap: "상품은 faker 로 100개에서 500개를 만들고, 가짜 서버가 품절 제외, 검색, 정렬, 페이지 나누기를 진짜 서버처럼 처리해요. 응답을 일부러 1초 늦춰서, 로딩 화면이 실제로 보이는 상태로 개발했어요.",
    },
    {
      t: "p",
      c: "화면 쪽 코드는 진짜 서버가 생겨도 바뀌지 않아요. 가짜 서버 파일 30개만 빼면 됩니다. 로딩, 빈 결과, 품절 같은 상태를 데이터로 만들어 볼 수 있었던 것도 이 덕분이에요.",
    },
    { t: "h2", c: "필터는 주소창에 두었어요" },
    {
      t: "p",
      c: "검색 결과와 마이페이지 주문 내역에는 필터와 페이지가 있어요. 이 값을 컴포넌트 state 에 두면 새로고침하거나 링크를 공유하는 순간 사라져요. 그래서 주소의 쿼리스트링을 state 처럼 읽고 쓰는 훅을 만들었어요.",
    },
    {
      t: "code",
      title: "src/hooks/queryString/useQueryString.js · usePageQueryString.js",
      src: "7/24 – 25",
      lines: [
        { t: "export default function useQueryString(key, defaultValue = '') {" },
        { t: "  const [searchParams] = useSearchParams();" },
        { t: "  function change(newValue) {" },
        { t: "    const next = new URLSearchParams(searchParams);" },
        { t: "    next.set(key, newValue);" },
        { t: "    navigate('?' + next.toString(), { replace: true });", m: "hit" },
        { t: "  }" },
        { t: "  return [searchParams.get(key) || defaultValue, change];" },
        { t: "}" },
        { t: "" },
        { t: "export default function usePageQueryString(key = 'page', perPage = 15) {" },
        { t: "  const [rowPage, changeRowPage] = useQueryString(key, 1);" },
        { t: "  const page = isNaN(parseInt(rowPage)) ? 1 : parseInt(rowPage);", m: "hit" },
        { t: "  const offset = (page - 1) * perPage;" },
        { t: "  return [{ page, perPage, offset }, changePage, getPageCount];" },
        { t: "}" },
      ],
      cap: "replace 로 바꿔서, 필터를 열 번 바꿔도 뒤로 가기가 열 번 쌓이지 않게 했어요. 주소에 page=abc 가 들어와도 1페이지로 읽어요.",
    },
    { t: "h3", c: "주소는 바뀌었는데 필터 라벨은 그대로였어요" },
    {
      t: "p",
      c: "8월 1일 커밋 7ca4ea2 의 메시지는 ‘마이페이지 필터와 query 가 일치하지 않는 이슈’예요. 주문 상태를 고르는 셀렉트 박스가 선택된 값을 props 로 받으면서, 화면에 보이는 라벨은 자기 state 에 따로 복사해 두고 있었어요.",
    },
    {
      t: "diff",
      title: "src/components/table/Table.js (셀렉트 박스)",
      labels: ["수정 전", "7ca4ea2 · 2024-08-01"],
      before: [
        { t: "const [option, setOption] = useState(", m: "del" },
        { t: "  !!selectedOption", m: "del" },
        { t: "    ? options.find((e) => e.id == selectedOption).label", m: "del" },
        { t: "    : options[0].label,", m: "del" },
        { t: ");", m: "del" },
        { t: "" },
        { t: "<p>{option}</p>" },
        { t: "onClick={() => { setOption(option.label); … }}", m: "del" },
      ],
      after: [
        { t: "const updateOption = useMemo(() => {", m: "add" },
        { t: "  return (", m: "add" },
        { t: "    options.find((e) => e.id == selectedOption).label", m: "add" },
        { t: "    || options[0].label", m: "add" },
        { t: "  );", m: "add" },
        { t: "}, [selectedOption]);", m: "add" },
        { t: "<p>{updateOption}</p>", m: "hit" },
        { t: "" },
      ],
      cap: "useState 의 초깃값은 처음 한 번만 읽혀요. 그 뒤로 props 가 바뀌어도 라벨은 그대로였어요.",
    },
    {
      t: "p",
      c: "주소의 쿼리스트링이 바뀌면 selectedOption 은 새 값으로 들어와요. 그런데 라벨은 첫 렌더링 때 복사한 state 를 보여 주니, 뒤로 가기를 누르거나 다른 곳에서 필터를 바꾸면 목록과 라벨이 서로 다른 상태를 가리켰어요. 수정 후에는 라벨을 저장하지 않고 props 에서 매번 계산해요. 같은 커밋에서 날짜 필터는 useEffect 로 props 를 state 에 다시 맞추는 방식을 썼는데, 이건 값을 두 곳에 두는 구조를 그대로 둔 채 맞추는 코드를 더한 거예요.",
    },
    {
      t: "p",
      c: "지금 보면 수정 후 코드에도 남은 게 있어요. find 가 아무것도 찾지 못하면 undefined 의 label 을 읽다가 에러가 나요. || 뒤의 기본값까지 가지 못해요. 옵셔널 체이닝(find(…)?.label)이 필요했어요.",
    },
    { t: "h2", c: "돋보기는 배경 위치 계산이었어요" },
    {
      t: "code",
      title: "src/components/slider/ImageZoomSlider.js",
      src: "7/17 ‘상세페이지 슬라이더 마우스 오버시 이미지 확대 돋보기’",
      lines: [
        { t: "const magnifierWidth = 100, magnifierHeight = 100, zoomLevel = 1.5;" },
        { t: "…" },
        { t: "backgroundSize: `${imageSize[0] * zoomLevel}px ${imageSize[1] * zoomLevel}px`,", m: "hit" },
        { t: "backgroundPositionX: `${-axisXY[0] * zoomLevel + magnifierWidth / 2}px`,", m: "hit" },
        { t: "backgroundPositionY: `${-axisXY[1] * zoomLevel + magnifierHeight / 2}px`,", m: "hit" },
      ],
      cap: "이미지를 한 장 더 띄우지 않고, 같은 이미지를 1.5배 크기의 배경으로 깐 100px 원을 커서 위에 올려요. 커서 좌표에 배율을 곱해 배경을 반대로 밀고, 원 반지름만큼 되돌리면 커서 바로 아래가 원 한가운데에 와요.",
    },
    { t: "h2", c: "장바구니는 새로고침해도 남아야 했어요" },
    {
      t: "p",
      c: "서버가 없으니 장바구니를 저장할 곳도 없었어요. 8월 26일 커밋 755928d 에서 Redux store 전체를 localStorage 에 저장하고, 앱을 열 때 다시 읽어 오게 했어요.",
    },
    {
      t: "code",
      title: "src/app/store.js",
      src: "커밋 755928d · 2024-08-26",
      lines: [
        { t: "const loadStateFromLocalStorage = () => {" },
        { t: "  const serializedState = localStorage.getItem('reduxState');" },
        { t: "  if (serializedState === null) return undefined;" },
        { t: "  return JSON.parse(serializedState);" },
        { t: "};" },
        { t: "" },
        { t: "const store = configureStore({" },
        { t: "  reducer: { counter: counterReducer }," },
        { t: "  preloadedState: loadStateFromLocalStorage(),", m: "hit" },
        { t: "});" },
        { t: "" },
        { t: "store.subscribe(() => {" },
        { t: "  saveStateToLocalStorage(store.getState());", m: "hit" },
        { t: "});" },
      ],
      cap: "읽기는 store 를 만들 때 한 번, 쓰기는 상태가 바뀔 때마다 해요. 저장된 값이 없으면 undefined 를 돌려줘서 리듀서의 초기 상태를 쓰게 했어요.",
    },
    {
      t: "p",
      c: "구조 자체는 Redux 문서의 방식과 같아요. 다만 store 전체를 통째로 저장해서, 나중에 장바구니가 아닌 상태가 store 에 들어오면 그것까지 localStorage 에 남아요. 저장할 slice 만 골라 저장하고, 데이터 모양이 바뀔 때를 대비해 버전 값을 함께 저장했어야 했어요. 저장 형식이 바뀐 뒤 이전 형식의 값을 그대로 읽으면 화면이 깨질 수 있거든요.",
    },
    { t: "p", c: "여기까지는 가짜 서버가 제 역할을 했어요. 문제는 가짜 서버에 맞춘 값이 화면 코드에 들어갔을 때 생겼어요." },
    { t: "act", n: 3, title: "같은 메시지로 네 번 커밋한 날", log: "가짜 서버의 1초 지연에 맞춘 2초 타이머. 흉내 낸 서버가 진짜 문제를 만들었어요." },
    { t: "h2", c: "카테고리 위치로 스크롤하기" },
    {
      t: "p",
      c: "카테고리 메뉴에서 하위 카테고리를 고르면 그 카테고리 위치로 스크롤하고, 가로로 긴 메뉴도 선택한 항목이 보이게 옮겨야 했어요. 9월 12일 ‘카테고리 메뉴 이동시 스크롤 이슈 수정’이라는 메시지로 커밋이 네 개 있어요. 모바일 카테고리 화면(CategoryContentMb.js)을 두 번은 260줄 가까이 다시 썼어요.",
    },
    {
      t: "code",
      title: "src/components/pages/category/CategoryContentMb.js",
      src: "마지막 커밋 df1bf1c 기준",
      lines: [
        { t: "useEffect(() => {" },
        { t: "  if (!!subCategory) {" },
        { t: "    setScrollLoading(true);" },
        { t: "    const timer = setTimeout(() => {", m: "hit" },
        { t: "      const element1 = document.getElementsByClassName('sub_category')[0];" },
        { t: "      window.scrollTo({ top: container.offsetTop, behavior: 'smooth' });" },
        { t: "      setScrollLoading(false);" },
        { t: "      subMenu.scrollLeft = element1.offsetLeft - element1.offsetWidth;" },
        { t: "    }, 2000);", m: "hit" },
        { t: "    return () => clearTimeout(timer);" },
        { t: "  }" },
        { t: "}, []);", m: "add" },
      ],
      cap: "마지막 커밋은 의존성을 [subCategory, smallCategory, sort] 에서 [] 로 바꿔, 처음 들어올 때만 스크롤하게 했어요.",
    },
    {
      t: "p",
      c: "해결은 2초를 기다린 뒤 스크롤하는 거였어요. 그동안 로딩 화면을 덮어 두고요. 가짜 서버의 응답 지연이 1초였으니, 2초면 상품 목록이 그려진 뒤라 위치를 계산할 수 있었어요. 목록이 그려지기 전에 스크롤하면 아직 높이가 없는 페이지에서 위치를 재게 돼요. 처음 두 커밋이 계속 어긋났던 것도 이 때문으로 보여요.",
    },
    {
      t: "p",
      c: "지금이라면 시간을 기다리지 않고 데이터가 그려진 시점을 기다려요. 목록 쿼리가 성공하고 다음 프레임에 스크롤하면, 서버가 0.3초 만에 답하든 3초 만에 답하든 같은 결과가 나와요. 2초 타이머는 가짜 서버의 1초 지연에 맞춘 값이라, 실제 서버가 2초보다 느리면 다시 어긋나요.",
    },
    { t: "act", n: 4, title: "배포한 뒤에 다시 읽은 넉 달", log: "9월 16일 배포. 지금 읽으면 보이는 것들과, 다르게 할 것들을 정리했어요." },
    { t: "h2", c: "그리고 지금 보면 고치고 싶은 것들" },
    {
      t: "causes",
      items: [
        <><b>장바구니 저장이 두 번 일어나요.</b> 새로고침해도 장바구니가 남도록 store 전체를 localStorage 에 저장했어요(755928d). 그런데 <code>store.subscribe</code> 가 바뀔 때마다 저장하는데, 리듀서 안에서도 <code>saveStateToLocalStorage</code> 를 또 불러요. 리듀서는 순수해야 하니 저장은 subscribe 한 곳에만 두고, 변경마다 찍히는 <code>console.log(state)</code> 도 지우겠어요. 슬라이스 이름이 <code>counterSlice</code> 인 채로 장바구니를 담고 있는 것도요.</>,
        <><b>화면 상태를 localStorage 로 넘겼어요.</b> 카테고리 대메뉴로 들어오면 프로모션을 보여 주고, 하위 메뉴로 들어오면 숨기려고 <code>localStorage.setItem('promotion', true)</code> 를 썼어요(d07b9f5, 10/2). 새로고침 문제는 풀렸지만, 탭을 두 개 열면 서로의 값을 덮어써요. 위의 필터처럼 주소에 두는 게 맞았어요.</>,
        <><b>마우스 이벤트만 봤어요.</b> 드래그 판정을 mousedown 과 mousemove 로 해서, 터치 기기에선 slick 의 스와이프 처리에 기대고 있어요. 지금이라면 Pointer Events 로 마우스와 터치, 펜을 한 번에 처리하겠어요. 위 데모가 그렇게 만들어져 있어요.</>,
      ],
    },
    {
      t: "p",
      c: (
        <>
          결제는 토스페이먼츠 결제위젯으로 시작했다가, 하루 만에 <code>payment-sdk</code> 의 <code>requestPayment('카드', …)</code> 로 바꿔 카드 결제만 열었어요(d1ab433). 가짜 서버로는
          승인 검증을 할 수 없으니, 테스트 키로 카드 흐름 하나만 끝까지 이어 두는 쪽을 택했어요.
        </>
      ),
    },
    { t: "quote", c: "혼자 만들어도 서버가 있는 것처럼, 사용자가 여러 명인 것처럼 만들어야 나중에 고칠 게 적다." },
    { t: "h2", c: "넉 달, 커밋 179개" },
    {
      t: "facts",
      items: [
        ["2024-05 – 06 · 헤더 · 슬라이더 · import 정렬", "11"],
        ["2024-07 · 메인 · 상세 · 로그인 · 장바구니 · 결제", "51"],
        ["2024-08 · 마이페이지 · 주문 · 가짜 서버", "60"],
        ["2024-09 · 카테고리 · 이벤트 · 좋아요 · 리뷰 · 배포", "56"],
      ],
    },
    {
      t: "steps",
      items: [
        ["화면을 먼저, 데이터는 나중에", "7월까지는 퍼블리싱, 8월 7일 ‘mocking 시작’부터 화면을 하나씩 가짜 서버에 연결했어요. 데스크톱과 모바일 화면은 컴포넌트를 따로 나눴어요(Content, ContentMb)."],
        ["9월, 카테고리와 이벤트", "카테고리 메뉴, 이벤트 배너, 공지사항 목록과 상세를 만들었어요. 스크롤 문제는 위에서 다뤘어요."],
        ["9월 16일 배포", "Firebase Hosting 으로 배포하고 README 를 썼어요. 10월 2일, 새로고침하면 카테고리 메뉴가 활성화되지 않던 문제를 하나 더 고쳤어요."],
      ],
    },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["브라우저가 무엇을 클릭으로 보는지", "드래그와 클릭의 경계는 라이브러리가 아니라 내가 정해야 했어요."],
        ["가짜 서버도 서버처럼", "응답 지연, 페이지 나누기, 품절까지 흉내 내야 화면의 모든 상태를 미리 볼 수 있어요."],
        ["상태의 주인은 하나", "주소와 state, localStorage 에 같은 값이 나뉘면 언젠가 어긋나요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["github · react-shopping-mall (develop) · README", "주요 기능 · 기술 스택 · Mock 데이터 사용"],
        ["git log", "커밋 179개 전부 본인 · 월별 9 · 2 · 51 · 60 · 56 · 1"],
        ["커밋 19b6d83 (2024-09-04)", "ItemCard 드래그 판정 10px · slick draggable"],
        ["src/mocks/index.js · getItems.js", "axios-mock-adapter 핸들러 30개 · delayResponse 1000 · faker"],
        ["src/hooks/queryString/*", "useQueryString · usePageQueryString · 7ca4ea2 (8/1)"],
        ["src/components/slider/ImageZoomSlider.js", "돋보기 100px · zoomLevel 1.5"],
        ["src/app/store.js · counterSlice.js · 커밋 755928d · d07b9f5 · d1ab433", "장바구니 localStorage · promotion 플래그 · 토스 카드 결제"],
        ["커밋 7ca4ea2 (8/1) · ca4fd41 – df1bf1c (9/12)", "셀렉트 박스 라벨 파생값 · 카테고리 스크롤 2초 타이머"],
      ],
    },
  ],
};
