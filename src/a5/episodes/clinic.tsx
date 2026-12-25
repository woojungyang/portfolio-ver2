// 병원 브랜드 반응형 웹사이트 (경력기술서 v3.1). Only what the repositories confirm is told here:
// kioreumclinic src/lib/getGenerateMetaTag.ts, src/model/metadata.ts, src/app/layout.tsx (fallback,
// next/font/local), src/app/*/layout.tsx (server metadata) + page.tsx ('use client'), sitemap.xml/robots.txt
// route handlers, HomeClient hero <Image priority>. The same helper exists in the second clinic's repo.
// Clinic names in the demo are placeholders; no doctor, address, booking link or domain appears.
import { useEffect, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

type Mode = "csr" | "server";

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
        { t: "  <main> 진료 안내 · 성장 · 성조숙증 · 소아비만 … </main>", m: 1 },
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

  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>검색 크롤러가 처음 받는 HTML</span>
        <div className={e.seg} role="group" aria-label="렌더링 방식">
          <button type="button" aria-pressed={!server} onClick={() => setMode("csr")}>클라이언트에서만 그림</button>
          <button type="button" aria-pressed={server} onClick={() => setMode("server")}>서버에서 메타데이터 생성</button>
        </div>
      </div>
      <div className={d.crawl}>
        <pre aria-label="HTML 응답">
          {html.map((l, i) => (
            <div key={i} data-m={("m" in l && l.m) || undefined} data-empty={("e" in l && l.e) || undefined}>{l.t}</div>
          ))}
        </pre>
        <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
          <div className={d.serp} data-empty={!server || undefined}>
            <small>검색 결과 미리보기</small>
            <h5>{server ? live : "(제목 없음)"}</h5>
            <p>{server ? "성장 검사부터 상담까지, 우리 아이 성장 단계에 맞춘 진료를 안내합니다." : "페이지 내용을 읽지 못했어요."}</p>
          </div>
          <div className={d.serp} style={{ opacity: server ? 1 : 0.45 }}>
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
                {!server ? "서버에서 메타데이터를 만들 때만 의미가 있어요" : left > 0 ? `revalidate: 60 · 캐시가 낡을 때까지 ${left}초 (빨리 감기)` : draft === live ? "배포 없이 반영됨" : "저장 → 60초가 지난 뒤 첫 요청이 갱신을 시작"}
              </span>
            </div>
          </div>
        </div>
      </div>
      <p className={e.note}>병원 이름과 문구는 예시예요. 오른쪽 아래는 실제 구조(관리 화면 → 메타태그 API → generateMetadata, 60초 캐시)를 흉내 낸 것입니다.</p>
    </div>
  );
}

export const clinic: Episode = {
  slug: "clinic",
  company: "스타닥",
  name: "병원 브랜드 웹사이트",
  period: "2025.05 – 2025.09",
  title: ["크롤러 눈에는", "빈 페이지였던 병원 사이트"],
  crew: "프론트엔드 1명 (본인), 디자이너 · 마케터 협업",
  share: "100%",
  stack: ["Next.js 15 App Router", "TypeScript", "Tailwind CSS 4", "zod 4", "react-query 5", "next/image", "next/font"],
  intro: [
    "병원 마케팅 회사에서, 병원마다 검색 유입과 예약을 목표로 하는 반응형 웹사이트를 혼자 설계하고 만들었어요. 성장클리닉과 탈모 클리닉, 두 곳입니다.",
    "여기서 결과물은 ‘예쁜 화면’이 아니라 ‘검색 결과’로 평가받았어요. 그럼 검색 크롤러는 페이지를 어떻게 볼까요? 렌더링 방식을 바꿔 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <CrawlerDemo /> },
    {
      t: "p",
      c: (
        <>
          그동안 해 온 어드민은 로그인한 사람만 보는 화면이라 검색 노출을 신경 쓸 일이 없었어요. 클라이언트 렌더링에 익숙한 방식 그대로 짜면, 서버가 처음 보내는
          HTML 에는 제목도 내용도 비어 있습니다. 주 고객층인 학부모와 40~60대는 대부분 휴대폰으로, 그것도 검색이나 메신저로 공유된 링크로 들어왔어요.
        </>
      ),
    },
    { t: "h2", c: "‘구글은 자바스크립트도 실행한다던데?’" },
    {
      t: "p",
      c: (
        <>
          맞아요. 구글은 페이지를 받은 뒤 나중에 자바스크립트를 실행해 다시 읽어요. 하지만 그건 ‘언젠가’이고, 첫 HTML 에 있는 정보가 가장 빨리 · 확실하게
          읽혀요. 더 큰 문제는 링크 미리보기였어요. 카카오톡이나 슬랙에 링크를 붙이면 보이는 제목 · 설명 · 이미지 카드는, 그 서비스가 <b>첫 HTML 의 OG 태그만</b>
          읽어서 만들어요. 자바스크립트를 실행하지 않습니다. 링크로 들어오는 고객이 많은 병원 사이트에서, 빈 미리보기는 곧 클릭 손실이었어요.
        </>
      ),
    },
    { t: "h2", c: "화면마다 렌더링 방식을 나눴어요" },
    {
      t: "p",
      c: (
        <>
          검색과 미리보기에 걸려야 하는 건 <b>메타데이터</b>, 사용자가 만지는 건 <b>셀프진단 같은 인터랙션</b>이었어요. App Router 에서는 레이아웃과 페이지를
          따로 둘 수 있어서, 라우트마다 서버 레이아웃이 메타데이터를 만들고 상호작용이 많은 본문은 클라이언트 컴포넌트로 뒀습니다.
        </>
      ),
    },
    {
      t: "code",
      title: "app/questionnaire — 저성장 셀프진단",
      src: "레이아웃은 서버, 본문은 클라이언트",
      lines: [
        { t: "// layout.tsx (서버)" },
        { t: "export async function generateMetadata(): Promise<Metadata> {", m: "hit" },
        { t: "  return await getGenerateMetaTag('questionnaire');", m: "hit" },
        { t: "}" },
        { t: "" },
        { t: "// page.tsx" },
        { t: "'use client';" },
        { t: "// 체크리스트 단계 · 선택 상태는 브라우저에서 (152줄)" },
      ],
    },
    { t: "h2", c: "오픈 직전 사흘, 커밋으로 보면" },
    {
      t: "p",
      c: "SEO 작업은 오픈 직전에 몰렸어요. 커밋 기록을 따라가면 무엇을 처음에 잘못 생각했고 어떻게 바꿨는지가 그대로 남아 있습니다.",
    },
    {
      t: "steps",
      items: [
        ["9/16 · 정적 sitemap 을 넣었어요.", <>무료 온라인 생성기로 만든 <code>public/sitemap.xml</code> 이었어요. 페이지 6개의 주소와 <code>lastmod 2025-09-15</code> 가 박혀 있었죠.</>],
        ["9/17 · 하루 만에 지웠어요.", <>이벤트가 추가될 때마다 이 파일을 손으로 다시 만들어야 했어요. 정적 파일 두 개를 지우고 <code>app/sitemap.xml/route.ts</code> · <code>robots.txt/route.ts</code> 라우트 핸들러로 바꿔, 백엔드가 데이터로 생성한 목록을 그대로 내보내게 했습니다.</>],
        ["9/17 · 페이지별 메타태그.", <>제목 · 설명 · OG 를 백엔드 관리 데이터(<code>/meta-tags/{"{page}"}</code>)에서 가져오는 헬퍼를 만들고, 라우트 레이아웃 4곳에 붙였어요. 메타태그를 바꾸려고 배포할 필요가 없어졌어요.</>],
        ["9/17 · ‘null대표 이미지’ 버그.", <>OG 제목을 비워 두면 <code>ogTitle + '대표 이미지'</code> 가 <code>'null대표 이미지'</code> 가 되고, OG 제목은 빈 문자열이 됐어요. 비어 있으면 페이지 제목으로 대신하도록 고쳤어요.</>],
      ],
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
      cap: "초록 줄이 9/17 ‘메타태그 분기처리 수정’(73fd0cc)에서 바뀐 부분이에요. API 응답은 zod 로 검증하고 snake_case 를 camelCase 로 바꿉니다.",
    },
    { t: "h3", c: "revalidate: 60 은 ‘60초마다’가 아니에요" },
    {
      t: "p",
      c: (
        <>
          처음엔 60초마다 다시 가져오는 줄 알았어요. 실제로는 받은 응답을 60초 동안 캐시에서 쓰고, 60초가 지난 뒤 <b>첫 요청이 들어오면</b> 그 요청에는 일단 예전 값을
          주면서 뒤에서 새로 가져와요. 새 값은 그다음 요청부터 보입니다. 그래서 관리 화면에서 제목을 고치면 ‘최대 60초’가 아니라, 60초 + 다음 방문 한 번이
          지나야 반영돼요. 트래픽이 적은 페이지일수록 더 늦어질 수 있습니다.
        </>
      ),
    },
    { t: "h3", c: "API 가 죽으면" },
    {
      t: "p",
      c: (
        <>
          헬퍼는 실패하면 빈 객체를 돌려줘요. Next.js 는 페이지 메타데이터가 비어 있으면 상위 레이아웃의 값을 물려줘서, 루트 레이아웃이 따로 갖고 있는 병원 이름 ·
          대표 이미지의 고정 메타데이터가 쓰여요. 페이지는 절대 깨지지 않지만, 대신 <b>모든 페이지 제목이 똑같아집니다.</b> 장애 중에 검색엔진이 들르면 페이지별
          제목을 잃는 셈이에요. 이 트레이드오프를 알고 고른 선택이었어요.
        </>
      ),
    },
    { t: "h2", c: "휴대폰에서 첫 화면을 빨리" },
    {
      t: "p",
      c: "시안은 사진이 큰 이미지 위주였어요. 첫 화면에서 가장 큰 요소(LCP)가 메인 이미지라, 이걸 늦게 받으면 체감 속도가 무너져요. 메인 이미지는 우선 로드하고, PC 와 모바일 이미지를 따로 뒀어요.",
    },
    {
      t: "code",
      title: "src/components/HomeClient.tsx",
      src: "kioreumclinic",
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
    { t: "quote", c: "결과물이 화면이 아니라 검색 결과로 평가되는 곳에서는, 첫 HTML 에 무엇이 들어 있는지가 곧 성과다." },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "causes",
      items: [
        <><b>메인 이미지 분기를 서버로.</b> 지금은 <code>useViewportSize</code> 로 화면 폭을 잰 뒤 PC/모바일 이미지를 고르는데, 이 값은 브라우저에서만 알 수 있어요. 서버가 보낸 첫 HTML 과 실제로 쓰일 이미지가 다를 수 있죠. <code>&lt;picture&gt;</code> 의 media 조건이나 CSS 로 고르면, 브라우저가 처음부터 맞는 이미지 하나만 받아요.</>,
        <><b>이벤트 상세도 서버에서.</b> 이벤트 상세는 아직 클라이언트에서 데이터를 가져오고, 메타데이터도 목록과 같은 ‘event’ 값을 써요. 상세마다 <code>generateMetadata({"{ params }"})</code> 로 그 이벤트의 제목 · 이미지를 넣고 본문도 서버에서 그리면, 이벤트 하나하나가 검색과 공유 카드에 제대로 걸려요.</>,
        <><b>연산자 우선순위.</b> <code>ogTitle ?? title + '대표 이미지'</code> 는 <code>+</code> 가 먼저 계산돼서, OG 제목이 있으면 접미사 없이 그 제목만 들어가요. 괄호 하나면 되는 일인데, 다시 보니 보이네요.</>,
      ],
    },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["렌더링 방식은 비즈니스 요구에서 고른다", "검색과 공유에 걸려야 하는 부분과 만지는 부분을 나누고, 각각에 맞는 렌더링을 골랐어요."],
        ["운영할 사람을 위한 구조", "sitemap 과 메타태그를 데이터로 빼서, 콘텐츠가 바뀌어도 배포 없이 따라가게 했어요."],
        ["캐시와 실패의 동작을 정확히 안다", "revalidate 가 언제 갱신하는지, API 가 죽으면 무엇이 보이는지 알아야 운영팀에 정확히 설명할 수 있어요."],
      ],
    },
    { t: "h2", c: "검색 작업은 며칠, 나머지는 사진과 간격이었어요" },
    { t: "p", c: "SEO 이야기가 이 글의 주인공이지만, 커밋 기록을 펼치면 대부분은 화면이에요. 두 병원 저장소의 커밋은 거의 다 제 것이고, 메시지를 모아 보면 무엇에 시간을 썼는지가 보여요." },
    { t: "facts", items: [["첫 번째 병원 · 2025-08", "29"], ["첫 번째 병원 · 2025-09 (오픈)", "34"], ["두 번째 병원 · 2025-11", "21"], ["두 번째 병원 · 2025-12", "14"]] },
    { t: "steps", items: [
      ["퍼블리싱 · 이미지 (첫 번째 병원)", "‘퍼블리싱’ ‘이미지’가 가장 많이 나오는 단어예요. 메인 이미지 전환, 뉴스 · 슬라이드, 스크롤할 때 활성화되는 헤더, footer 와 폰트 정리."],
      ["SEO (오픈 직전)", "robots.txt · sitemap.xml, 페이지별 메타태그. 위에서 다룬 9월 16 – 17일의 커밋들이에요."],
      ["두 번째 병원: 같은 뼈대, 다른 진료", "맞춤형 치료 · 질환 소개 · 병원 소개 섹션, 헤더 · 슬라이더 · 애니메이션, 반응형 간격 조정, 404 페이지. 같은 메타태그 헬퍼를 그대로 가져갔어요."],
      ["QA 차수", "두 번째 병원은 ‘QA 4차’까지 커밋 메시지에 남아 있어요. 오픈 전 피드백을 차수로 나눠 받았다는 뜻이에요."],
    ] },
    { t: "p", c: "두 번째 사이트가 첫 번째보다 커밋이 적은 건, 첫 사이트에서 만든 메타태그 · sitemap · 이미지 구조를 다시 쓸 수 있었기 때문이에요. 혼자 만든 구조가 두 번째 프로젝트에서 시간을 돌려준 셈입니다." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · 병원 저장소 두 곳","본인 커밋 63/63 (2025-08 – 09) · 35/39 (2025-11 – 12) · 메시지로 영역 분류"],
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
