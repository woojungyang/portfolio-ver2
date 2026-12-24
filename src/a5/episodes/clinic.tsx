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
            <small>마케터가 관리 화면에서 제목 수정</small>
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
                {left > 0 ? `revalidate: 60 · ${left}초 뒤 반영 (데모는 빨리 감기)` : draft === live ? "배포 없이 반영됨" : "저장하면 최대 60초 안에 반영"}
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
  title: ["마케팅 회사에서", "개발자의 KPI는 검색 순위였다"],
  crew: "프론트엔드 1명 (본인), 디자이너 · 마케터 협업",
  share: "100%",
  stack: ["Next.js App Router", "TypeScript", "Tailwind CSS", "zod", "react-query", "next/image", "next/font"],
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
          그동안 해 온 어드민은 로그인한 사람만 보는 화면이라 검색 노출을 신경 쓸 일이 없었어요. 클라이언트 렌더링에 익숙한 방식 그대로 짜면, 크롤러가
          받는 첫 HTML 에는 제목도 내용도 비어 있습니다. 마케팅팀은 네이버 · 구글 지역 검색 상위 노출을 원했고, 주 고객층인 학부모와 40~60대는 대부분
          휴대폰으로 들어왔어요.
        </>
      ),
    },
    { t: "h2", c: "화면마다 렌더링 방식을 나눴어요" },
    {
      t: "p",
      c: (
        <>
          검색에 걸려야 하는 건 <b>메타데이터와 콘텐츠</b>, 사용자가 만지는 건 <b>셀프진단 같은 인터랙션</b>이었어요. 그래서 라우트마다 서버 레이아웃이
          메타데이터를 만들고, 상호작용이 많은 화면 본문만 클라이언트 컴포넌트로 뒀습니다.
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
    { t: "h2", c: "메타태그를 개발자 손에서 떼어 냈어요" },
    {
      t: "p",
      c: "문제는 그다음이었어요. 마케팅팀은 키워드를 바꿔 가며 순위를 시험하는데, 제목 한 줄 바꿀 때마다 개발자가 배포할 수는 없었습니다. 그래서 페이지별 메타데이터를 백엔드의 관리 데이터에서 가져오게 했어요.",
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
        { t: "      keywords: parsingData.keywords," },
        { t: "      openGraph: {" },
        { t: "        title: parsingData.ogTitle ?? parsingData.title," },
        { t: "        images: [{ url: parsingData.ogImage, width: 1200, height: 630 }]," },
        { t: "        type: 'website', locale: 'ko_KR'," },
        { t: "      }," },
        { t: "    };" },
        { t: "  } catch (error) {" },
        { t: "    return {};", m: "hit" },
        { t: "  }" },
        { t: "}" },
      ],
      cap: "API 응답은 zod 로 검증하고 snake_case 를 camelCase 로 바꿔요. 실패하면 빈 객체를 돌려줘, 루트 레이아웃의 고정 메타데이터가 대신 쓰입니다.",
    },
    {
      t: "causes",
      items: [
        <>메타데이터는 60초마다 다시 가져와요. 마케터가 관리 화면에서 고치면 배포 없이 1분 안에 반영됩니다.</>,
        <>API 가 죽어도 페이지는 떠야 해요. 루트 레이아웃에는 병원 이름과 대표 이미지로 된 고정 메타데이터를 따로 뒀어요.</>,
        <>콘텐츠가 계속 추가돼서 sitemap 을 손으로 관리할 수 없었어요. <code>sitemap.xml</code> · <code>robots.txt</code> 는 라우트 핸들러로 만들어, 백엔드가 생성한 최신 목록을 그대로 내보내게 했습니다.</>,
      ],
    },
    {
      t: "code",
      title: "src/app/sitemap.xml/route.ts",
      src: "2025-09-17 “동적으로 접근가능하도록 수정”",
      lines: [
        { t: "export async function GET() {" },
        { t: "  const upstream = `${API_URL}/seo/sitemap.xml`;", m: "hit" },
        { t: "  const res = await fetch(upstream);" },
        { t: "  const body = await res.text();" },
        { t: "  return new Response(body, {" },
        { t: "    headers: { 'Content-Type': 'application/xml; charset=utf-8' }," },
        { t: "  });" },
        { t: "}" },
      ],
    },
    { t: "h2", c: "휴대폰에서 첫 화면을 빨리" },
    {
      t: "p",
      c: "시안은 사진이 큰 이미지 위주였어요. 고해상도 이미지를 그대로 쓰면 휴대폰에서 첫 화면이 늦게 뜹니다. 첫 화면의 큰 이미지는 우선 로드하고, PC 와 모바일 이미지를 따로 뒀어요.",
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
      cap: "폰트는 next/font/local 로 Pretendard 를 셀프호스팅하고 display: swap 을 걸어, 글꼴을 기다리느라 글자가 안 보이는 시간을 없앴어요.",
    },
    { t: "quote", c: "결과물이 화면이 아니라 검색 결과로 평가되는 곳에서는, 렌더링 방식과 메타데이터가 곧 성과다." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["렌더링 방식은 비즈니스 요구에서 고른다", "검색에 걸려야 하는 부분과 만지는 부분을 나누고, 각각에 맞는 렌더링을 골랐어요."],
        ["운영할 사람을 위한 구조", "메타데이터를 관리 데이터로 빼니, 마케팅팀이 개발자 없이 키워드를 시험할 수 있게 됐습니다."],
        ["반응형은 전송량 설계까지", "레이아웃만 나누는 게 아니라, 기기마다 받는 이미지 크기까지 설계해야 했어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1 · 병원 브랜드 반응형 웹사이트", "배경 · 기술적 난관 · 배운 점"],
        ["src/lib/getGenerateMetaTag.ts · src/model/metadata.ts", "메타태그 API + zod 변환 + revalidate 60"],
        ["src/app/layout.tsx", "고정 메타데이터 fallback · next/font/local"],
        ["src/app/sitemap.xml · robots.txt (route.ts)", "백엔드 생성 sitemap · robots 프록시 (2025-09-16 · 17)"],
        ["src/components/HomeClient.tsx", "히어로 Image priority · PC/모바일 이미지 분리"],
      ],
    },
  ],
  omitted: [
    "JSON-LD · GTM · GA4 · 네이버 애널리틱스 · canonical: 두 저장소에서 찾지 못함",
    "styled-components: 병원 저장소는 Tailwind CSS (styled-components 는 다른 서비스 저장소)",
    "한글 슬러그 + 해시 칼럼 URL, Before/After 갤러리: 해당 라우트 없음",
    "두 번째 병원 저장소 커밋은 2025-11 – 12 (경력기술서 기간 2025.05 – 09 와 다름)",
  ],
};
