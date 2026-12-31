// 병원 브랜드 반응형 웹사이트 (경력기술서 v3.1). Only what the repositories confirm is told here:
// 첫 번째 병원 저장소 src/lib/getGenerateMetaTag.ts, src/model/metadata.ts, src/app/layout.tsx (fallback,
// next/font/local), src/app/*/layout.tsx (server metadata) + page.tsx ('use client'), sitemap.xml/robots.txt
// route handlers, HomeClient hero <Image priority>. The same helper exists in the second clinic's repo.
// Clinic names in the demo are placeholders; no doctor, address, booking link or domain appears.
import { useEffect, useRef, useState } from "react";
import { Held, tap, useAutoplay } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

type Mode = "csr" | "server";

const TITLE = "성장클리닉 | 우리 아이 키 성장 상담";
/* the title the demo types by itself (an example value, like the first one) */
const TITLE2 = "성장클리닉 | 겨울방학 성장 검사 안내";
const DESC = "성장 검사부터 상담까지, 우리 아이 성장 단계에 맞춘 진료를 안내합니다.";
const NO_TITLE = "(제목 없음)", NO_BODY = "페이지 내용을 읽지 못했어요.", ONLY_URL = "https://병원-주소 (예시)", NO_CARD = "제목과 설명을 읽지 못해 주소만 보여요";
/* what the line next to the save button can say (the countdown at its longest) */
const SAVE_SAYS = ["서버에서 메타데이터를 만들 때만 의미가 있어요", "revalidate: 60 · 캐시가 낡을 때까지 60초 (빨리 감기)", "배포 없이 반영됨", "저장 → 60초가 지난 뒤 첫 요청이 갱신을 시작"];

function CrawlerDemo() {
  const [mode, setMode] = useState<Mode>("csr");
  const [draft, setDraft] = useState("성장클리닉 | 우리 아이 키 성장 상담");
  const [live, setLive] = useState("성장클리닉 | 우리 아이 키 성장 상담");
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => {
      if (left === 1) setLive(draft);
      setLeft(left - 1);
    }, 60);
    return () => clearTimeout(t);
  }, [left, draft]);

  const server = mode === "server";
  const html = server
    ? [
        { t: "<html lang=\"ko\">" },
        { t: "<head>" },
        { t: `  <title>${live}</title>`, m: 1 },
        { t: "  <meta name=\"description\" content=\"성장 검사부터 상담까지…\">", m: 1 },
        { t: "  <meta property=\"og:image\" content=\"…\" width=\"1200\" height=\"630\">", m: 1 },
        { t: "  <meta property=\"og:locale\" content=\"ko_KR\">", m: 1 },
        { t: "  <link rel=\"preload\" as=\"image\" href=\"/assets/main-mo.png\">", m: 1 },
        { t: "</head>" },
        { t: "<body>" },
        { t: "  <main> 진료 안내, 성장, 성조숙증, 소아비만 … </main>", m: 1 },
      ]
    : [
        { t: "<html lang=\"ko\">" },
        { t: "<head>" },
        { t: "  <title></title>", e: 1 },
        { t: "  <script src=\"/static/js/main.js\"></script>" },
        { t: "</head>" },
        { t: "<body>" },
        { t: "  <div id=\"root\"></div>", e: 1 },
        { t: "  <!-- 내용은 JS 가 실행된 뒤에야 생김 -->" },
      ];

  // plays by itself while on screen: the server response, a title edited and saved (the result changes once the cache window has passed), then back.
  // The edited title is an example value, like the first one.
  const root = useRef<HTMLDivElement>(null);
  // the title is typed, not swapped: what the two titles share stays, the rest is written a letter at a time
  const typing = useRef(0);
  useEffect(() => () => window.clearInterval(typing.current), []);
  const type = (to: string) => {
    window.clearInterval(typing.current);
    let n = 0;
    while (n < to.length && to[n] === TITLE[n]) n++;
    setDraft(to.slice(0, n));
    typing.current = window.setInterval(() => { n++; setDraft(to.slice(0, n)); if (n >= to.length) window.clearInterval(typing.current); }, 70);
  };
  useAutoplay(root, [
    ["서버에서 메타데이터 생성", 3400],
    [() => { tap(root.current?.querySelector("input"), () => type(TITLE2)); }, 2100],
    ["저장", 6200],
    ["클라이언트에서만 그림", 500],
    [() => { setDraft(TITLE); setLive(TITLE); }, 2800],
  ]);
  return (
    <div className={e.demo} ref={root} onPointerDownCapture={() => window.clearInterval(typing.current)}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>검색 크롤러가 처음 받는 HTML</span>
        <div className={e.seg} role="group" aria-label="렌더링 방식">
          <button type="button" aria-pressed={!server} onClick={() => setMode("csr")}>클라이언트에서만 그림</button>
          <button type="button" aria-pressed={server} onClick={() => setMode("server")}>서버에서 메타데이터 생성</button>
        </div>
      </div>
      <div className={d.crawl}>
        <div className={d.crawlLeft}>
          <pre aria-label="HTML 응답" key={mode}>
            {html.map((l, i) => (
              <div key={i + l.t} style={{ ["--i" as string]: i }} data-m={("m" in l && l.m) || undefined} data-empty={("e" in l && l.e) || undefined}>{l.t}</div>
            ))}
          </pre>
          <ul className={d.crawlRead} key={"r" + mode} aria-label="크롤러가 읽은 것">
            {["제목", "설명", "대표 이미지", "본문"].map((x, i) => (
              <li key={x} style={{ ["--i" as string]: i }} data-ok={server || undefined}><b>{server ? "✓" : "✗"}</b>{x}</li>
            ))}
          </ul>
          <div className={d.serp} data-dim={!server || undefined}>
            <small>관리 화면에서 제목 수정</small>
            <input
              value={draft}
              onChange={(ev) => setDraft(ev.target.value)}
              disabled={!server}
              aria-label="페이지 제목"
              style={{ width: "100%", marginTop: 8, height: 38, padding: "0 10px", border: "1px solid #d1d6db", borderRadius: 8, font: "inherit", fontSize: 14 }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
              <button type="button" className={e.btn} style={{ height: 34 }} disabled={!server || left > 0 || draft === live} onClick={() => setLeft(60)}>
                저장
              </button>
              <span style={{ fontSize: 12.5, color: "#6b7684" }}>
                <Held show={!server ? SAVE_SAYS[0] : left > 0 ? `revalidate: 60 · 캐시가 낡을 때까지 ${left}초 (빨리 감기)` : draft === live ? SAVE_SAYS[2] : SAVE_SAYS[3]} all={SAVE_SAYS} />
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <div className={d.serp} data-empty={!server || undefined} data-play="" key={"s" + mode}>
            <small>검색 결과 미리보기</small>
            <h5 key={live}><Held show={server ? live : NO_TITLE} all={[NO_TITLE, TITLE, TITLE2]} /></h5>
            <p><Held show={server ? DESC : NO_BODY} all={[DESC, NO_BODY]} /></p>
          </div>
          <div className={d.serp}>
            <small>카카오톡에 링크를 붙였을 때 (og 태그만 읽어요)</small>
            <div className={d.kakao} data-empty={!server || undefined} data-play="" key={"k" + mode}>
              <div className={d.kakaoImg}>{server ? "og:image 1200 × 630" : "이미지 없음"}</div>
              <div className={d.kakaoBody}>
                <b key={live}><Held show={server ? live : ONLY_URL} all={[ONLY_URL, TITLE, TITLE2]} /></b>
                <span><Held show={server ? DESC : NO_CARD} all={[DESC, NO_CARD]} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className={e.note}>병원 이름과 문구는 예시예요. 제목 수정 칸은 실제 구조(관리 화면 → 메타태그 API → generateMetadata, 60초 캐시)를 흉내 낸 거예요.</p>
    </div>
  );
}

/* src/lib/getGenerateMetaTag.ts (and the same lines in src/app/layout.tsx): f4954c5 (9/17 09:52) and 73fd0cc (9/17 10:12).
   ogTitle is og_title from the meta-tag API, z.string().nullable(), so an empty field arrives as null. The titles are examples. */
const OG = "겨울방학 성장 검사 안내";
const OG_SAYS: Record<string, string> = {
  "0e": "OG 제목 칸이 비면 값은 null 이에요. title 은 ?? '' 때문에 빈 문자열이 되고, 이미지 설명은 null 뒤에 문자열이 붙어 ‘null대표 이미지’가 돼요.",
  "0f": "값이 있으면 두 줄 다 채워져요. 그래서 OG 제목을 비워 둔 페이지에서만 드러나는 버그였어요.",
  "1e": "비어 있으면 페이지 제목으로 대신해요. 이미지 설명도 페이지 제목 뒤에 ‘대표 이미지’를 붙여요.",
  "1f": "+ 가 ?? 보다 먼저 계산돼요. 그래서 OG 제목이 있으면 이미지 설명은 OG 제목 그대로이고, ‘대표 이미지’가 붙지 않아요.",
};
const q = (s: string) => `'${s}'`;

function OgDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState(false);
  const [filled, setFilled] = useState(false);
  useAutoplay(root, [["OG 제목 입력", 3400], ["10:12 수정 뒤", 3800], ["OG 제목 비움", 3600], ["9월 17일 09:52", 3000]], { first: 3000 });
  const og = filled ? OG : null;
  const title = fixed ? og ?? TITLE : og ?? "";
  const alt = fixed ? og ?? TITLE + "대표 이미지" : `${og}대표 이미지`;
  const bad = !fixed && !filled;
  const key = `${fixed ? 1 : 0}${filled ? "f" : "e"}`;
  const lines: { t: string; m?: 1; e?: 1 }[] = [
    { t: "openGraph: {" },
    { t: `  title: ${q(title)},`, ...(bad ? { e: 1 as const } : { m: 1 as const }) },
    { t: "  images: [{" },
    { t: "    url: …, width: 1200, height: 630," },
    { t: `    alt: ${q(alt)},`, ...(bad ? { e: 1 as const } : { m: 1 as const }) },
    { t: "  }]," },
    { t: "}," },
  ];
  return (
    <div className={e.demo} ref={root}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>메타데이터 헬퍼가 돌려준 OG 값</span>
        <div className={e.seg} role="group" aria-label="커밋">
          <button type="button" aria-pressed={!fixed} onClick={() => setFixed(false)}>9월 17일 09:52</button>
          <button type="button" aria-pressed={fixed} onClick={() => setFixed(true)}>10:12 수정 뒤</button>
        </div>
      </div>
      <div className={d.crawl}>
        <div className={d.crawlLeft}>
          <pre aria-label="openGraph 값" key={key}>
            {lines.map((l, i) => (
              <div key={i + l.t} style={{ ["--i" as string]: i }} data-m={l.m} data-empty={l.e}>{l.t}</div>
            ))}
          </pre>
        </div>
        <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <div className={d.serp}>
            <small>관리 화면 · 메타태그</small>
            <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: "8px 12px", marginTop: 10, fontSize: 14, alignItems: "center" }}>
              <span style={{ color: "#6b7684" }}>제목</span>
              <b style={{ fontWeight: 600 }}>{TITLE}</b>
              <span style={{ color: "#6b7684" }}>OG 제목</span>
              <b style={{ fontWeight: 600, color: filled ? undefined : "#b0b8c1" }}><Held show={filled ? OG : "(비워 둠)"} all={[OG, "(비워 둠)"]} /></b>
            </div>
            <div className={e.seg} role="group" aria-label="OG 제목" style={{ marginTop: 12 }}>
              <button type="button" aria-pressed={!filled} onClick={() => setFilled(false)}>OG 제목 비움</button>
              <button type="button" aria-pressed={filled} onClick={() => setFilled(true)}>OG 제목 입력</button>
            </div>
          </div>
          <p className={e.note} style={{ margin: 0 }}>
            <Held show={OG_SAYS[key]} all={Object.values(OG_SAYS)} />
          </p>
        </div>
      </div>
      <p className={e.note}>제목과 OG 제목은 예시예요. 왼쪽은 헬퍼의 return 문에서 openGraph 부분만 옮겼어요.</p>
    </div>
  );
}

export const clinic: Episode = {
  slug: "clinic",
  company: "스타닥",
  name: "병원 브랜드 웹사이트",
  period: "2025.05 – 2025.09",
  title: ["카톡으로 보낸 병원 링크,", "미리보기가 비어 있었다"],
  crew: "프론트엔드 1명 (본인), 디자이너 · 마케터 협업",
  share: "100%",
  stack: ["Next.js 15 App Router", "TypeScript", "Tailwind CSS 4", "zod 4", "react-query 5", "next/image", "next/font"],
  intro: [
    "클라이언트에서만 그리는 방식 그대로였다면, 카카오톡에 붙인 병원 링크는 제목도 이미지도 없는 빈 카드로 보였을 거예요.",
    "병원 마케팅 회사에서, 병원마다 검색 유입과 예약을 목표로 하는 반응형 웹사이트를 혼자 설계하고 만들었어요. 성장클리닉과 탈모 클리닉, 두 곳이에요.",
    "어드민만 만들던 제가 처음으로 로그인하지 않은 사람과 검색 크롤러가 볼 화면을 짰어요. 사람들이 이 사이트를 처음 보는 곳은 화면이 아니라 검색 결과와 공유 카드였어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "첫 HTML 이 비어 있으면, 링크는 빈 카드가 돼요", log: "검색 크롤러와 메신저가 처음 받는 HTML 을 렌더링 방식별로 바꿔 보세요." },
    { t: "demo", wide: true, el: <CrawlerDemo /> },
    {
      t: "p",
      c: (
        <>
          그동안 해 온 어드민은 로그인한 사람만 보는 화면이라 검색 노출을 신경 쓸 일이 없었어요. 클라이언트 렌더링에 익숙한 방식 그대로 짜면, 서버가 처음 보내는
          HTML 에는 제목도 내용도 비어 있어요. 주 고객층인 학부모와 40대에서 60대는 대부분 휴대폰으로, 그것도 검색이나 메신저로 공유된 링크로 들어왔어요.
        </>
      ),
    },
    { t: "h2", c: "‘구글은 자바스크립트도 실행한다던데?’" },
    {
      t: "p",
      c: (
        <>
          맞아요. 구글은 페이지를 받은 뒤 나중에 자바스크립트를 실행해 다시 읽어요. 하지만 그건 ‘언젠가’이고, 첫 HTML 에 있는 정보가 가장 빨리, 확실하게
          읽혀요. 더 큰 문제는 링크 미리보기였어요. 카카오톡이나 슬랙에 링크를 붙이면 보이는 제목과 설명, 이미지 카드는, 그 서비스가 <b>첫 HTML 의 OG 태그만</b>{" "}
          읽어서 만들어요. 자바스크립트를 실행하지 않아요. 링크로 들어오는 고객이 많은 병원 사이트라서, 미리보기가 비면 안 됐어요.
        </>
      ),
    },
    { t: "act", n: 2, title: "검색에 나올 부분은 서버에서, 눌러 쓰는 부분은 브라우저에서 그렸어요", log: "라우트마다 렌더링을 나눴어요. 브라우저에 둔 스크롤 화면은 8월에 두 번 다시 짰어요." },
    { t: "h2", c: "화면마다 렌더링 방식을 나눴어요" },
    {
      t: "p",
      c: (
        <>
          검색과 미리보기에 나와야 하는 건 <b>메타데이터</b>였고, 사용자가 직접 누르는 건 <b>셀프진단 같은 인터랙션</b>이었어요. App Router 에서는 레이아웃과 페이지를
          따로 둘 수 있어서, 라우트마다 서버 레이아웃이 메타데이터를 만들고 상호작용이 많은 본문은 클라이언트 컴포넌트로 뒀어요.
        </>
      ),
    },
    {
      t: "code",
      title: "app/questionnaire, 저성장 셀프진단",
      src: "레이아웃은 서버, 본문은 클라이언트",
      lines: [
        { t: "// layout.tsx (서버)" },
        { t: "export async function generateMetadata(): Promise<Metadata> {", m: "hit" },
        { t: "  return await getGenerateMetaTag('questionnaire');", m: "hit" },
        { t: "}" },
        { t: "" },
        { t: "// page.tsx" },
        { t: "'use client';" },
        { t: "// 체크리스트 단계, 선택 상태는 브라우저에서 (152줄)" },
      ],
    },
    { t: "h2", c: "휴대폰에서 첫 화면을 빨리" },
    {
      t: "p",
      c: "시안은 사진이 큰 이미지 위주였어요. 첫 화면에서 가장 큰 요소(LCP)가 메인 이미지라, 이걸 늦게 받으면 체감 속도가 느려져요. 메인 이미지는 우선 로드하고, PC 와 모바일 이미지를 따로 뒀어요.",
    },
    {
      t: "code",
      title: "src/components/HomeClient.tsx",
      src: "첫 번째 병원 저장소",
      lines: [
        { t: "<Image" },
        { t: "  fill" },
        { t: "  priority", m: "hit" },
        { t: "  sizes=\"100vw\"" },
        { t: "  src={mobile ? '/assets/main-mo.png' : '/assets/main-pc.png'}", m: "hit" },
        { t: "  className=\"object-cover\"" },
        { t: "/>" },
      ],
      cap: "priority 는 이 이미지를 지연 로딩에서 빼고 미리 받게 해요. 폰트는 next/font/local 로 Pretendard 를 셀프호스팅하고 display: swap 을 걸었어요.",
    },
    { t: "h2", c: "브라우저에 둔 화면이 휴대폰에서 끊겼어요" },
    { t: "p", c: "시안에는 스크롤에 반응하는 구간이 많았어요. 펼쳐지는 배너, 스크롤 위치를 따라 켜지는 탭 같은 것들이에요. 8월에 만든 이 부분이 휴대폰에서 끊기기 시작했어요." },
    { t: "h3", c: "1. 스크롤할 때마다 페이지 전체가 다시 그려졌어요" },
    {
      t: "p",
      c: "메인 중간에 스크롤을 내리면 둥근 배너가 화면 폭까지 넓어지는 구간이 있어요. 처음에는 진행률을 React state 에 넣었어요. 스크롤 프레임마다 setProgress 가 불리고, 그때마다 메인 페이지 컴포넌트 전체가 다시 렌더링됐어요. 커밋 메시지에는 ‘무한스크롤 이슈’라고 적혀 있지만, diff 를 보면 이 스크롤 애니메이션 이야기예요.",
    },
    {
      t: "diff",
      title: "src/app/page.tsx → src/components/ScrollSection.tsx",
      labels: ["수정 전 (page.tsx)", "수정 뒤 (2025-08-21)"],
      before: [
        { t: "const [progress, setProgress] = useState(0);", m: "del" },
        { t: "const widthPct = 60 + progress * 40;" },
        { t: "" },
        { t: "function compute() {" },
        { t: "  const raw = (vh - rect.top) / (vh + h);" },
        { t: "  const ratio = Math.max(0, Math.min(1, raw * gain));" },
        { t: "  if (!locked) {" },
        { t: "    setProgress(ratio);", m: "del" },
        { t: "    if (ratio >= 1) setLocked(true);" },
        { t: "  }" },
        { t: "}" },
        { t: "" },
        { t: "style={{ width: `${widthPct}%` }}", m: "del" },
      ],
      after: [
        { t: "const update = () => {" },
        { t: "  const progress = Math.min(Math.max(" },
        { t: "    (vh - rect.top) / (vh * 0.8), 0), 1);" },
        { t: "  banner.style.setProperty('--p', progress.toFixed(2));", m: "hit" },
        { t: "  setLocked(Number(progress.toFixed(2)) == 1);" },
        { t: "};" },
        { t: "" },
        { t: "width: 'calc(70% + 30% * var(--p))',", m: "add" },
        { t: "borderRadius: 'calc(999px * (1 - var(--p)))',", m: "add" },
        { t: "transform: 'scale(calc(1.06 - 0.06 * var(--p)))'", m: "add" },
      ],
      cap: "진행률을 state 대신 CSS 변수 하나로 넘겨요. 폭과 모서리, 이미지 배율과 글자 투명도가 전부 그 변수에서 계산돼요.",
    },
    {
      t: "p",
      c: "바뀐 건 값을 넘기는 경로예요. style.setProperty 는 React 를 거치지 않아서, 스크롤 중에는 브라우저가 CSS 만 다시 계산해요. 배너를 별도 컴포넌트로 분리해서, locked 가 바뀔 때도 메인 페이지 전체가 아니라 이 컴포넌트만 렌더링돼요. 한 번 끝까지 펼쳐지면 locked 로 리스너를 해제하고, 다시 줄어들지 않게 했어요. 같은 커밋에서 화면 폭을 읽는 코드를 useViewportSize 훅으로 모으고 resize 에 150ms debounce 를 걸었어요.",
    },
    { t: "h3", c: "2. 탭 표시가 스크롤을 따라오지 못했어요" },
    {
      t: "p",
      c: "클리닉 페이지에는 진료 세 가지를 오가는 탭이 있고, 스크롤 위치에 따라 지금 보이는 섹션의 탭이 켜져요. 이틀 동안 같은 메시지의 커밋이 두 개 있어요.",
    },
    {
      t: "diff",
      title: "src/app/clinic/page.tsx",
      labels: ["8월 21일", "8월 22일"],
      before: [
        { t: "const OFFSET = window.innerWidth < 769 ? 600 : 580;", m: "hit" },
        { t: "tabs.forEach(key => {" },
        { t: "  const distance = Math.abs(" },
        { t: "    (rect.top + rect.bottom) / 2 - (viewportCenter - OFFSET));" },
        { t: "  if (distance < minDistance && rect.bottom > 0) {" },
        { t: "    minDistance = distance;" },
        { t: "    setSelectedSection(key);", m: "del" },
        { t: "  }" },
        { t: "});" },
      ],
      after: [
        { t: "let nextKey = tabs[0];", m: "add" },
        { t: "tabs.forEach(key => {" },
        { t: "  const distance = Math.abs(elementCenter - viewportCenter);", m: "add" },
        { t: "  if (distance < minDistance && rect.bottom > 0) {" },
        { t: "    minDistance = distance;" },
        { t: "    nextKey = key;", m: "add" },
        { t: "  }" },
        { t: "});" },
        { t: "setSelectedSection(prev =>", m: "hit" },
        { t: "  prev.key === nextKey.key ? prev : nextKey);", m: "hit" },
      ],
      cap: "첫날은 보정값을 130/180 에서 600/580 으로 키웠고, 다음 날 보정값을 지우고 계산 방식을 바꿨어요.",
    },
    {
      t: "p",
      c: "첫 번째 시도는 숫자를 맞추는 쪽이었어요. 보정값을 키우면 지금 화면에서는 맞지만, 섹션 높이나 창 높이가 바뀌면 다시 어긋나요. 두 번째 커밋은 세 가지를 고쳤어요. 섹션 중심과 화면 중심의 거리만 비교하고, 반복문 안에서 setState 를 여러 번 부르던 걸 끝에 한 번으로 줄이고, 같은 탭이면 이전 값을 그대로 돌려줘서 렌더링을 건너뛰게 했어요. 렌더링마다 새로 만들어지던 tabs 배열은 useMemo 로 고정해서 effect 의존성에 넣을 수 있게 했어요.",
    },
    { t: "act", n: 3, title: "오픈 직전 이틀, 처음 생각이 하나씩 틀렸어요", log: "메타데이터와 sitemap 은 오픈 직전에 몰렸어요. 처음 넣은 방식이 하루 만에 맞지 않는다는 게 드러났어요." },
    { t: "p", c: "렌더링을 나눠 둔 덕분에 메타데이터를 넣을 서버 레이아웃은 이미 있었어요. 문제는 무엇을, 어디서 가져와 넣느냐였어요. 9월 16일과 17일, 이틀 동안 다음 문제가 차례로 나왔어요." },
    {
      t: "causes",
      items: [
        <><b>sitemap 을 손으로 다시 만들어야 했어요.</b> 처음 넣은 건 무료 생성기로 만든 정적 sitemap.xml 이었어요. 페이지 5개의 주소와 생성 시각이 고정으로 적혀 있어서, 이벤트가 하나 추가될 때마다 파일을 새로 만들어야 했어요.</>,
        <><b>제목 하나 고치는 데 배포가 필요했어요.</b> 병원 쪽에서 검색 문구를 바꾸고 싶을 때마다 제가 코드를 고쳐 배포해야 하는 구조였어요.</>,
        <><b>OG 제목을 비워 두면 ‘null대표 이미지’가 됐어요.</b> 이미지 설명은 ogTitle 에 ‘대표 이미지’를 붙여 만들었는데, 값이 비어 있으면 null 이 그대로 붙었어요.</>,
        <><b>메타 API 가 실패하면 무엇이 보일지 정해 두지 않았어요.</b> 메타데이터를 서버에서 가져오는 순간, 그 서버가 응답하지 않을 때의 화면도 정해야 했어요.</>,
      ],
    },
    { t: "act", n: 4, title: "목록과 문구를 데이터에서 만들게 했어요", log: "sitemap 은 라우트 핸들러로, 메타태그는 관리 데이터와 헬퍼 하나로 바꿨어요. 두 번째 병원은 처음부터 이 구조로 시작했어요." },
    { t: "h2", c: "정적 sitemap 에서 라우트 핸들러로" },
    {
      t: "p",
      c: "9월 16일 오전, 무료 온라인 생성기로 만든 sitemap.xml 을 public 폴더에 넣었어요. 페이지 다섯 개의 주소와 생성 시각이 고정으로 적힌 파일이라, 이벤트 상세 페이지는 목록에 없었고 페이지가 늘 때마다 생성기를 다시 돌려야 했어요. 다음 날 오후 4시, 이 파일과 robots.txt 를 지우고 같은 주소로 응답하는 라우트 핸들러 두 개를 만들었어요. sitemap 은 이제 백엔드가 데이터로 만든 목록을 받아 그대로 내보내요.",
    },
    {
      t: "diff",
      title: "",
      labels: ["public/sitemap.xml · 9/16 11:01", "app/sitemap.xml/route.ts · 9/17 16:00"],
      before: [
        { t: "<!-- created with Free Online Sitemap Generator -->", m: "del" },
        { t: "<url><loc>https://병원-주소/</loc>", m: "del" },
        { t: "  <lastmod>2025-09-15T07:32:08+00:00</lastmod>", m: "del" },
        { t: "<url><loc>https://병원-주소/introduce</loc> …", m: "del" },
        { t: "<url><loc>https://병원-주소/clinic</loc> …", m: "del" },
        { t: "<url><loc>https://병원-주소/questionnaire</loc> …", m: "del" },
        { t: "<url><loc>https://병원-주소/event</loc> …", m: "del" },
      ],
      after: [
        { t: "export async function GET() {", m: "add" },
        { t: `  const upstream = \`\${process.env.NEXT_PUBLIC_API_URL}/seo/sitemap.xml\`;`, m: "add" },
        { t: "  const res = await fetch(upstream);", m: "add" },
        { t: "  const body = await res.text();", m: "add" },
        { t: "  return new Response(body, {", m: "add" },
        { t: "    headers: { 'Content-Type': 'application/xml; charset=utf-8' },", m: "add" },
        { t: "  });", m: "add" },
        { t: "}", m: "add" },
      ],
      cap: "왼쪽 파일의 다섯 주소에는 모두 같은 생성 시각이 적혀 있었어요. 오른쪽 핸들러는 목록을 직접 만들지 않고, 백엔드의 sitemap 을 받아 XML 형식 그대로 돌려줘요. 주소는 예시로 바꿨어요.",
    },
    { t: "h2", c: "OG 제목을 비워 둔 페이지" },
    {
      t: "p",
      c: "같은 날 오전에는 페이지별 메타태그를 붙였어요. 9시 52분에 소개, 진료, 이벤트, 문진 네 라우트에 서버 레이아웃을 만들어 getGenerateMetaTag 헬퍼로 관리 데이터를 읽게 했고, 10시 9분에 홈도 같은 방식으로 바꿨어요. 3분 뒤인 10시 12분 커밋이 OG 제목을 비워 둔 페이지의 값을 고쳤어요.",
    },
    { t: "demo", wide: true, el: <OgDemo /> },
    {
      t: "p",
      c: "고친 줄은 OG 제목이 비었을 때를 정확히 막아요. 대신 OG 제목이 있으면 이미지 설명에서 ‘대표 이미지’가 빠져요. 두 경우의 이미지 설명 모양이 다른 채로 지금 코드에 남아 있고, 괄호 한 쌍이면 맞출 수 있어요.",
    },
    {
      t: "code",
      title: "src/lib/getGenerateMetaTag.ts",
      src: "두 병원 저장소에 같은 헬퍼",
      lines: [
        { t: "export async function getGenerateMetaTag(pageName: string) {" },
        { t: "  try {" },
        { t: "    const res = await fetch(`${API_URL}/meta-tags/${pageName}`, {" },
        { t: "      next: { revalidate: 60 },", m: "hit" },
        { t: "    });" },
        { t: "    if (!res.ok) throw new Error(`Meta API ${res.status}`);" },
        { t: "    const parsingData = pageMetaDataSchema.parse(await res.json());", m: "hit" },
        { t: "    return {" },
        { t: "      title: parsingData.title," },
        { t: "      description: parsingData.description," },
        { t: "      openGraph: {" },
        { t: "        title: parsingData.ogTitle ?? parsingData.title,", m: "add" },
        { t: "        description: parsingData?.ogDescription ?? parsingData.description,", m: "add" },
        { t: "        images: [{ url: parsingData.ogImage, width: 1200, height: 630," },
        { t: "                   alt: parsingData.ogTitle ?? parsingData.title + '대표 이미지' }],", m: "add" },
        { t: "        type: 'website', locale: 'ko_KR'," },
        { t: "      }," },
        { t: "    };" },
        { t: "  } catch (error) {" },
        { t: "    return {};", m: "hit" },
        { t: "  }" },
        { t: "}" },
      ],
      cap: "초록 줄이 9/17 ‘메타태그 분기처리 수정’에서 바뀐 부분이에요. API 응답은 zod 로 검증하고 snake_case 를 camelCase 로 바꿔요.",
    },
    { t: "h3", c: "revalidate: 60 은 ‘60초마다’가 아니에요" },
    {
      t: "p",
      c: (
        <>
          처음엔 60초마다 다시 가져오는 줄 알았어요. 실제로는 받은 응답을 60초 동안 캐시에서 쓰고, 60초가 지난 뒤 <b>첫 요청이 들어오면</b> 그 요청에는 일단 예전 값을
          주면서 뒤에서 새로 가져와요. 새 값은 그다음 요청부터 보여요. 그래서 관리 화면에서 제목을 고치면 ‘최대 60초’가 아니라, 60초 + 다음 방문 한 번이
          지나야 반영돼요. 방문이 적은 페이지일수록 그 한 번이 늦게 와요.
        </>
      ),
    },
    { t: "h3", c: "API 가 응답하지 않으면" },
    {
      t: "p",
      c: (
        <>
          헬퍼는 실패하면 빈 객체를 돌려줘요. Next.js 는 페이지 메타데이터가 비어 있으면 상위 레이아웃의 값을 물려줘서, 루트 레이아웃이 따로 갖고 있는 병원 이름과
          대표 이미지의 고정 메타데이터가 쓰여요. 페이지는 깨지지 않지만, 대신 <b>모든 페이지 제목이 똑같아져요.</b> 장애 중에 검색엔진이 페이지를 읽으면 페이지별
          제목 대신 같은 제목을 읽어 가요. 페이지가 깨지는 것보다 제목이 같아지는 쪽을 골랐어요.
        </>
      ),
    },
    { t: "h2", c: "두 번째 병원은 이 구조로 시작했어요" },
    { t: "p", c: "11월에 시작한 두 번째 병원 사이트는 같은 헬퍼와 같은 라우트 구조를 그대로 가져갔어요. 메타데이터는 처음부터 관리 데이터에서 왔어요. 대신 이번에는 첫 HTML 과 브라우저의 첫 화면이 다른 문제가 남아 있었어요." },
    {
      t: "diff",
      title: "src/hooks/size/useViewportSize.tsx (두 번째 병원)",
      labels: ["수정 전", "수정 뒤 (2025-11-16)"],
      before: [
        { t: "const getDevice = () => {" },
        { t: "  if (typeof window === 'undefined')" },
        { t: "    return { mobile: false, tablet: false, desktop: true };" },
        { t: "  const w = window.innerWidth;" },
        { t: "  return { mobile: w <= 767, … };" },
        { t: "};" },
        { t: "const [device, setDevice] = useState(getDevice);", m: "del" },
      ],
      after: [
        { t: "'use client';", m: "add" },
        { t: "const [state, setState] = useState<DeviceState>({", m: "add" },
        { t: "  mobile: false, tablet: false, desktop: false, width: 0,", m: "add" },
        { t: "});" },
        { t: "useEffect(() => {" },
        { t: "  const update = () => { … setState({ width, mobile: width <= 767, … }) };" },
        { t: "  update();", m: "hit" },
        { t: "  window.addEventListener('resize', update);" },
        { t: "}, []);" },
      ],
      cap: "초깃값에서 window 를 읽지 않고, 마운트된 뒤 effect 에서 처음 계산해요.",
    },
    {
      t: "p",
      c: "서버와 브라우저의 첫 렌더링을 맞춘 수정이에요. 수정 전 코드는 서버에서는 desktop: true 를 돌려주고, 휴대폰 브라우저에서는 첫 렌더링부터 mobile: true 를 돌려줘요. Next.js 는 서버가 만든 HTML 위에 브라우저의 첫 렌더링을 그대로 이어 붙여요. 두 렌더링이 데스크톱용과 모바일용으로 다른 구조를 그리면 React 가 hydration 오류를 내고, 휴대폰에서는 데스크톱 화면이 먼저 보였다가 바뀌어요. 수정 후에는 양쪽 모두 전부 false 로 시작하고, 마운트 뒤에 실제 폭으로 바뀌어요.",
    },
    {
      t: "p",
      c: "두 번째 병원의 마지막 주 커밋 중에는 LayoutContainer 에 useLayoutEffect(() => scrollTo(0, 0)) 네 줄을 넣은 것도 있어요. 페이지를 옮겨도 이전 페이지의 스크롤 위치가 남던 문제였어요.",
    },
    { t: "h2", c: "두 병원, 제 커밋 98개" },
    { t: "p", c: "두 저장소의 커밋은 거의 다 제 것이에요. 첫 번째 병원 63개 중 63개, 두 번째 병원 39개 중 35개예요." },
    { t: "facts", items: [["첫 번째 병원 · 2025-08", "29"], ["첫 번째 병원 · 2025-09 (오픈)", "34"], ["두 번째 병원 · 2025-11", "21"], ["두 번째 병원 · 2025-12", "14"]] },
    {
      t: "p",
      c: "첫 번째 병원에서 메타데이터와 sitemap 은 오픈 직전 이틀에 몰렸고, 처음 넣은 방식은 하루 만에 바꿨어요. 두 번째 병원은 그렇게 고친 헬퍼와 라우트 구조에서 시작했어요. 한 번 틀리고 고친 구조가 다음 사이트의 시작 구조가 됐어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 병원 저장소 두 곳", "본인 커밋 63/63 (2025-08, 09) · 35/39 (2025-11, 12)"],
        ["커밋 a7fbefe · 589b74a · f53b0c8 · a20b3b4 · 4d63fe0", "스크롤 배너 CSS 변수 · 탭 활성화 기준 · useViewportSize 초기값 · 페이지 이동 시 스크롤"],
        ["경력기술서 v3.1 · 병원 브랜드 반응형 웹사이트", "배경 · 기술적 난관 · 배운 점"],
        ["커밋 6f9d7bc (9/16) · 661183c (9/17)", "정적 sitemap.xml · robots.txt → 백엔드 프록시 라우트 핸들러"],
        ["커밋 f4954c5 (9/17)", "getGenerateMetaTag · metadata.ts · 라우트 레이아웃 4곳"],
        ["커밋 73fd0cc (9/17)", "ogTitle 비었을 때 title 로 대체"],
        ["src/app/layout.tsx · HomeClient.tsx · event/[id]/page.tsx", "고정 메타데이터 fallback · 히어로 priority · 이벤트 상세 'use client'"],
      ],
    },
  ],
  omitted: [
    "JSON-LD · GTM · GA4 · 네이버 애널리틱스 · canonical: 두 저장소에서 찾지 못함",
    "styled-components: 병원 저장소는 Tailwind CSS (styled-components 는 다른 서비스 저장소)",
    "한글 슬러그 + 해시 칼럼 URL, Before/After 갤러리: 해당 라우트 없음",
    "이벤트 상세 서버 렌더링: 현재 'use client' (경력기술서는 상세 페이지 서버 렌더링이라고 적음)",
    "두 번째 병원 저장소 커밋은 2025-11 – 12 (경력기술서 기간 2025.05 – 09 와 다름)",
  ],
};
