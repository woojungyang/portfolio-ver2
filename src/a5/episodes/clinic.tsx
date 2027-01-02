// 병원 브랜드 반응형 웹사이트 (경력기술서 v3.1), topic "마케팅 회사에서 개발자의 KPI는 검색 순위였다". One topic, SEO, told in
// the order a search engine takes things from the site: (1) every address sent the same <head>; (2) each address gets its own
// head from a server file and the backend's meta-tag data; (3) sitemap.xml and robots.txt come from the backend on request
// instead of a generator file; (4) a phone gets only the mobile background files, the hero is preloaded through next/image,
// fonts are self-hosted with next/font; the second clinic site started on the same structure.
// Sources (read-only). First clinic repository, all 63 commits the author's: 9ed407b root generateMetadata + meta-tag API;
//   f4954c5 four folder layouts + getGenerateMetaTag (page files changed only in blank lines); c12a741 README line; ce0f774
//   home page.tsx (439 lines) -> HomeClient.tsx + 15-line server page; 73fd0cc OG falls back to title and description;
//   6f9d7bc public/sitemap.xml (online generator, five addresses, one lastmod) + public/robots.txt; 661183c both replaced by
//   route handlers fetching API/seo/sitemap.xml and API/seo/robots.txt; 75a5cff hero next/image priority + sizes="100vw";
//   src/app/layout.tsx localFont (PretendardVariable, NanumSquareRound L/R/B/EB, display swap); VisualSection.tsx and
//   app/clinic/page.tsx background pairs (-mo / desktop) switched at md (sizes in clinicBanners.tsx).
//   node_modules/next 15.4.6: image-config formats ['image/webp']; image-component priority -> ReactDOM.preload (imageSrcSet).
//   Second clinic repository, the author's commits: a63fcac helper + introduce layout + sitemap/robots routes; 883cc20 hair,
//   scalp, reviews layouts (introduce restored); 637f6a3 root layout reads /meta-tags/home.
// Left off the page (see `omitted`): JSON-LD, canonical, GTM/GA4/Naver analytics, Korean-slug column URLs (none in either
// repository's history), server-rendered detail pages (event/[id] and reviews/detail fetch on the client).
// Names, domains, doctor, address and env values are left out: process.env.NEXT_PUBLIC_API_URL is written API, the domain
// https://병원-주소. Code is quoted with lines broken to fit and parts shortened to "…". CacheDemo (clinicCache.tsx) and
// OgMetaDemo (clinicDemos.tsx) are no longer shown; their files stay.
import type { Episode } from "./EpisodeCase";
import { PreviewDemo } from "./clinicDemos";
import { BannerDemo } from "./clinicBanners";

export const clinic: Episode = {
  slug: "clinic",
  company: "스타닥",
  name: "병원 브랜드 웹사이트",
  period: "2025.05 – 2025.09",
  title: ["마케팅 회사에서", "개발자의 KPI는 검색 순위였다"],
  crew: "프론트엔드 1명 (본인), 디자이너와 마케터 협업",
  share: "100%",
  stack: ["Next.js 15 App Router", "TypeScript", "Tailwind CSS 4", "zod 4", "next/image", "next/font"],
  about: "병원 마케팅 회사에서 소아 성장 클리닉과 탈모 클리닉의 브랜드 사이트를 혼자 만들었어요. 마케팅팀은 네이버와 구글의 지역 검색에서 병원이 위에 나오기를 요구했고, 주 방문자인 학부모와 40대에서 60대는 대부분 휴대폰으로 들어왔어요. 어드민 화면만 만들던 저에게 SEO 는 처음부터 설계해야 하는 일이었어요.",
  intro: [
    "병원 사이트의 주소 다섯 개를 검색 엔진이 읽어 가면, 다섯 주소의 head 에는 같은 제목과 같은 설명이 들어 있었어요. 검색 엔진에 건넨 주소 목록도 온라인 생성기로 한 번 만든 파일이라, 목록을 바꾸려면 파일을 다시 만들어 배포해야 했어요.",
    "저는 주소마다 서버가 백엔드의 메타태그 데이터로 head 를 만들게 하고, 주소 목록은 요청이 오면 백엔드가 주는 내용을 그대로 돌려주게 바꿨어요. 이제 진료 안내 주소에는 진료 안내의 제목과 설명이 나가고, 문구와 목록은 프론트를 다시 배포하지 않아도 바뀌어요. 휴대폰으로 진료 안내 페이지를 열면 PC 용 배경 이미지는 한 장도 받지 않아요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "주소는 다섯인데 head 는 한 벌이었어요", log: "검색 엔진은 주소마다 HTML 을 받아 가는데, 제목과 설명을 만드는 파일은 루트 레이아웃 하나였어요." },
    {
      t: "p",
      c: "검색 엔진의 크롤러는 화면을 보지 않고, 주소마다 서버가 보낸 HTML 을 읽어요. 검색 결과에 나오는 제목과 설명은 보통 그 HTML 의 head 에 있는 title 과 description 으로 만들어지고, 메신저의 미리보기 카드도 같은 head 의 og 태그로 그려져요. 마케팅팀이 보는 숫자가 검색 순위였으니, 제가 먼저 맞춰야 할 것은 사람이 보는 화면보다 주소마다 나가는 HTML 이었어요.",
    },
    {
      t: "p",
      c: "사이트의 페이지 다섯 개는 모두 첫 줄에 'use client' 가 있는 클라이언트 컴포넌트였어요. 탭과 슬라이더, 셀프진단 체크리스트처럼 useState 와 useEffect 를 쓰는 화면이라서요. 그래도 body 가 비지는 않았어요. Next.js 는 클라이언트 컴포넌트도 서버에서 한 번 HTML 로 그려 보내기 때문에, 소개나 진료 안내처럼 문구를 코드에 적어 둔 페이지는 첫 HTML 의 body 에 그 문구가 들어 있었어요.",
    },
    {
      t: "p",
      c: "문제는 head 였어요. App Router 에서 metadata 와 generateMetadata 는 서버 컴포넌트만 내보낼 수 있어서, 메타데이터를 내보내는 파일은 루트의 app/layout.tsx 하나뿐이었어요. 어느 주소로 들어와도 head 에는 그 파일이 만든 사이트 공통 제목과 설명이 들어갔어요.",
    },
    { t: "demo", wide: true, el: <PreviewDemo /> },
    {
      t: "p",
      c: "‘고치기 전’에서 주소를 차례로 누르면 body 의 첫 문구는 매번 바뀌지만 head 는 그대로예요. head 만 보면 다섯 주소는 제목도 설명도 같은 페이지예요. ‘고친 뒤’에서는 주소마다 제 제목과 설명이 나가고, 검색 결과의 다섯 줄도 서로 다른 페이지로 보여요.",
    },

    { t: "act", n: 2, title: "제목과 설명은 주소마다 서버에서 만들어요", log: "화면 코드는 그대로 두고, 폴더마다 메타데이터만 내보내는 서버 파일을 붙였어요." },
    { t: "h2", c: "화면을 건드리지 않는 서버 레이아웃" },
    {
      t: "p",
      c: "주소마다 head 를 만들려면 주소마다 서버 파일이 있어야 했어요. 방법은 두 가지였어요. 화면 코드를 클라이언트 컴포넌트 파일로 옮기고 page.tsx 를 서버 파일로 바꾸는 방법과, 같은 폴더에 서버 컴포넌트인 layout.tsx 를 새로 두는 방법이에요. 소개, 진료 안내, 셀프진단, 소식과 이벤트 네 페이지에는 뒤의 방법을 썼어요. 레이아웃은 children 을 그대로 그리고 메타데이터만 내보내서, 'use client' 페이지의 내용은 한 줄도 바꾸지 않았어요.",
    },
    {
      t: "code",
      title: "src/app/clinic/layout.tsx",
      src: "page.tsx 는 'use client' 그대로",
      lines: [
        { t: "export async function", m: "hit" },
        { t: "generateMetadata(): Promise<Metadata> {", m: "hit" },
        { t: "  return await getGenerateMetaTag(", m: "hit" },
        { t: "    'clinic');", m: "hit" },
        { t: "}" },
        { t: "" },
        { t: "export default function ClinicLayout({" },
        { t: "  children," },
        { t: "}: { children: React.ReactNode }) {" },
        { t: "  return <>{children}</>;" },
        { t: "}" },
      ],
      cap: "네 폴더의 레이아웃은 넘기는 페이지 이름만 달라요. 화면은 children 으로 그대로 그려요.",
    },
    { t: "h2", c: "둘로 나눈 홈" },
    {
      t: "p",
      c: "홈에는 같은 방법을 쓸 수 없었어요. 홈 폴더의 레이아웃은 루트 레이아웃이라서, 여기에 홈 문구를 넣으면 자기 값이 없는 주소가 모두 홈의 제목을 물려받아요. 그래서 홈만 앞의 방법을 썼어요. page.tsx 의 439줄을 HomeClient.tsx 로 옮기고, page.tsx 는 홈의 메타데이터를 내보내고 HomeClient 를 그리는 15줄짜리 서버 컴포넌트로 바꿨어요.",
    },
    {
      t: "diff",
      title: "src/app/page.tsx",
      labels: ["나누기 전, 439줄", "나눈 뒤, 15줄"],
      before: [
        { t: "'use client';", m: "del" },
        { t: "" },
        { t: "…" },
        { t: "export default function Home() {" },
        { t: "  const tabList = [ … ];" },
        { t: "  const [selectedTab, setSelectedTab]" },
        { t: "    = useState(tabList[0]);" },
        { t: "  …" },
        { t: "}" },
      ],
      after: [
        { t: "import HomeClient", m: "add" },
        { t: "  from '@/components/HomeClient';", m: "add" },
        { t: "" },
        { t: "export async function", m: "add" },
        { t: "generateMetadata(): Promise<Metadata> {", m: "add" },
        { t: "  return await getGenerateMetaTag(", m: "add" },
        { t: "    'home');", m: "add" },
        { t: "}" },
        { t: "" },
        { t: "export default function Home() {" },
        { t: "  return <><HomeClient /></>;" },
        { t: "}" },
      ],
      cap: "화면 코드는 HomeClient 로 옮겨 가고, page.tsx 에는 메타데이터와 화면을 부르는 줄만 남았어요.",
    },
    { t: "h2", c: "백엔드 메타태그 데이터에서 오는 문구" },
    {
      t: "p",
      c: "레이아웃과 홈은 문구를 코드에 적지 않고 페이지 이름만 넘겨요. 헬퍼 getGenerateMetaTag 가 그 이름을 백엔드 메타태그 API 주소 끝에 붙여서 제목, 설명, 키워드, OG 값을 받아 와요. OG 칸이 비어 있으면 페이지 제목과 설명으로 채우고, 요청이 실패하거나 응답 모양이 zod 스키마와 다르면 빈 객체를 돌려줘요. 그러면 그 주소는 루트 레이아웃의 공통 값을 물려받아요.",
    },
    {
      t: "code",
      title: "src/lib/getGenerateMetaTag.ts",
      src: "네 레이아웃과 홈이 부르는 헬퍼",
      lines: [
        { t: "export async function" },
        { t: "getGenerateMetaTag(pageName: string) {" },
        { t: "  try {" },
        { t: "    const res = await fetch(" },
        { t: "      `${API}/meta-tags/${pageName}`,", m: "hit" },
        { t: "      { next: { revalidate: 60 } });", m: "hit" },
        { t: "    …" },
        { t: "    const parsingData =" },
        { t: "      pageMetaDataSchema.parse(data);" },
        { t: "    return {" },
        { t: "      title: parsingData.title," },
        { t: "      description: parsingData.description," },
        { t: "      keywords: parsingData.keywords," },
        { t: "      openGraph: {" },
        { t: "        title: parsingData.ogTitle", m: "hit" },
        { t: "          ?? parsingData.title, …", m: "hit" },
        { t: "      }," },
        { t: "    };" },
        { t: "  } catch (error) {" },
        { t: "    return {};" },
        { t: "  }" },
        { t: "}" },
      ],
      cap: "페이지 이름 하나로 그 페이지의 제목, 설명, OG 값을 받아요.",
    },
    {
      t: "p",
      c: "fetch 에 준 revalidate: 60 덕분에 백엔드 값을 고치면 배포 없이 head 가 바뀌어요. 받은 값은 캐시에 담고, 60초가 지난 뒤 처음 들어온 요청이 새 값을 받아 오게 해요. 그다음 요청부터 새 문구가 나가요. 제목을 검색어에 맞춰 고칠 때도 프론트는 다시 배포하지 않아요.",
    },
    {
      t: "p",
      c: "이 규칙은 README 에 한 줄로 남겼어요. ‘페이지별 메타태그는 각폴더의 layout.tsx에서 적용.(메인페이지만 따로 HomeClient.tsx)’ 페이지를 더할 때는 그 폴더에 layout.tsx 하나를 두고 페이지 이름만 바꾸면 돼요.",
    },

    { t: "act", n: 3, title: "검색 엔진에 건네는 주소 목록은 백엔드가 정해요", log: "생성기로 한 번 만든 sitemap.xml 을 지우고, 같은 주소에 백엔드의 목록을 돌려주는 라우트를 두었어요." },
    {
      t: "p",
      c: "주소마다 head 가 달라져도, 검색 엔진이 그 주소를 알아야 읽으러 와요. sitemap.xml 은 사이트의 주소 목록을 검색 엔진에 알려 주는 파일이고, robots.txt 는 크롤러가 읽어도 되는 범위와 sitemap 이 있는 주소를 적는 파일이에요.",
    },
    {
      t: "p",
      c: "처음에는 온라인 sitemap 생성기로 만든 파일을 public 폴더에 넣었어요. 파일에는 생성기가 그때 찾은 주소 다섯 개가 적혔고, 다섯 주소의 lastmod 는 모두 같은 시각이었어요. 소식과 이벤트 글은 병원이 계속 올리는데, 이 파일은 누가 다시 만들어 배포하기 전까지 그대로예요. 글이 늘 때마다 파일을 손으로 다시 만들 수는 없었어요.",
    },
    {
      t: "diff",
      title: "sitemap.xml",
      labels: ["public/sitemap.xml, 생성기 파일", "src/app/sitemap.xml/route.ts"],
      before: [
        { t: "<urlset …>" },
        { t: "<!-- created with Free Online", m: "del" },
        { t: "  Sitemap Generator … -->", m: "del" },
        { t: "<url>" },
        { t: "  <loc>https://병원-주소/</loc>" },
        { t: "  <lastmod>…</lastmod>" },
        { t: "</url>" },
        { t: "… /introduce, /clinic," },
        { t: "  /questionnaire, /event" },
        { t: "</urlset>" },
      ],
      after: [
        { t: "export async function GET() {" },
        { t: "  const upstream =", m: "add" },
        { t: "    `${API}/seo/sitemap.xml`;", m: "add" },
        { t: "  const res = await fetch(upstream);", m: "add" },
        { t: "  const body = await res.text();" },
        { t: "  return new Response(body, {" },
        { t: "    headers: { 'Content-Type':" },
        { t: "      'application/xml; …' }," },
        { t: "  });" },
        { t: "}" },
      ],
      cap: "파일에 적힌 주소 다섯 개 대신, 요청이 오면 백엔드가 주는 목록을 그대로 돌려줘요.",
    },
    {
      t: "p",
      c: "파일을 지우고 같은 주소에 라우트 핸들러를 두었어요. /sitemap.xml 로 요청이 오면 서버가 백엔드의 /seo/sitemap.xml 을 받아 그 XML 을 그대로 돌려줘요. robots.txt 도 같은 모양의 라우트로 바꿨어요. 이제 어떤 주소를 목록에 올릴지는 백엔드가 정하고, 목록이 바뀌어도 프론트는 다시 배포하지 않아요.",
    },

    { t: "act", n: 4, title: "휴대폰은 제 화면에 맞는 파일만 받아요", log: "배경 이미지는 PC 용과 모바일용을 나누고, 첫 이미지와 폰트는 먼저 받게 했어요." },
    {
      t: "p",
      c: "남은 것은 휴대폰이었어요. 방문자는 대부분 휴대폰으로 들어오는데, 시안의 이미지는 화면을 가득 채우는 고해상도 PNG 였어요. 이 파일을 그대로 보내면 휴대폰에서 첫 화면이 늦게 떠요.",
    },
    { t: "h2", c: "CSS 배경으로 나눈 PC 파일과 모바일 파일" },
    {
      t: "p",
      c: "진료 안내 페이지에는 맨 위 배너, 진료 항목별 체크리스트 배경 세 장, 강조 배너 배경까지 화면 폭을 채우는 이미지가 다섯 장 있어요. 다섯 장 모두 PC 용과 모바일용 파일을 따로 두고 CSS 배경으로 넣었어요. 화면 폭이 Tailwind 의 md 기준인 768px 보다 좁으면 모바일 파일이, 넓으면 PC 파일이 배경이 돼요.",
    },
    {
      t: "code",
      title: "src/components/VisualSection.tsx",
      src: "페이지마다 맨 위 배너를 그리는 컴포넌트",
      lines: [
        { t: "<section className=\"…" },
        { t: "  [background-image:" },
        { t: "    var(--hero-mobile)]", m: "hit" },
        { t: "  md:[background-image:" },
        { t: "    var(--hero-desktop)]\"", m: "hit" },
        { t: "  style={{" },
        { t: "    '--hero-mobile':" },
        { t: "      `url(${mobileBanner})`," },
        { t: "    '--hero-desktop':" },
        { t: "      `url(${desktopBanner})`," },
        { t: "  }}>" },
      ],
      cap: "두 파일의 경로를 CSS 변수로 받고, 화면 폭에 따라 둘 중 하나만 배경으로 써요.",
    },
    {
      t: "p",
      c: "브라우저는 실제로 적용된 배경 이미지만 내려받아요. 그래서 휴대폰에서는 PC 파일을 요청하지 않아요. 페이지를 더할 때도 레이아웃 코드는 그대로 두고, 컴포넌트에 파일 두 개의 경로만 넘기면 돼요. 아래는 진료 안내 페이지 하나를 열 때 브라우저가 받는 배경 이미지예요.",
    },
    { t: "demo", wide: true, el: <BannerDemo /> },
    { t: "h2", c: "먼저 받는 첫 이미지와 폰트" },
    {
      t: "p",
      c: "홈의 첫 이미지는 next/image 로 그리고 priority 와 sizes=\"100vw\" 를 줬어요. priority 가 있으면 Next.js 가 이 이미지의 preload 링크를 head 에 넣어서, 브라우저는 body 의 img 태그에 닿기 전에 이미지를 받기 시작해요. sizes 가 있으면 브라우저는 srcset 의 여러 너비 가운데 화면 너비에 맞는 것을 고르고, Next.js 의 이미지 서버가 그 너비로 줄인 webp 를 보내요. 원본 PNG 는 그대로 나가지 않아요.",
    },
    {
      t: "p",
      c: "폰트는 Pretendard 와 나눔스퀘어라운드 woff2 파일을 저장소에 두고 next/font/local 로 불렀어요. 폰트 파일이 사이트와 같은 곳에서 나가서 외부 폰트 서버에 따로 연결하지 않고, display: 'swap' 이라서 폰트를 받는 동안에도 글자는 기본 폰트로 먼저 보여요.",
    },
    { t: "h2", c: "같은 구조로 시작한 두 번째 병원 사이트" },
    {
      t: "p",
      c: "탈모 클리닉 사이트는 화면 퍼블리싱을 마치고 백엔드를 붙이는 커밋에서 같은 헬퍼, 병원 소개 레이아웃, sitemap.xml 과 robots.txt 라우트를 넣었어요. 그 뒤로 맞춤 탈모 치료, 두피 질환, 치료사례 폴더에도 같은 모양의 서버 레이아웃을 붙였어요. 첫 사이트에서 거친 생성기 파일 단계 없이, 처음부터 head 와 주소 목록을 백엔드 데이터로 만드는 구조로 시작한 거예요.",
    },
    {
      t: "p",
      c: "화면보다 검색 결과로 평가받는 사이트에서는 주소마다 나가는 HTML 과 메타데이터가 마케팅 성과와 바로 이어졌어요. 반응형도 레이아웃을 나누는 데서 끝나지 않고, 기기마다 받는 양을 정하는 일까지 포함한다는 것을 두 사이트를 만들며 배웠어요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log, 첫 번째 병원 저장소", "커밋 63개 모두 본인 커밋"],
        ["커밋 9ed407b (2025-09-02)", "루트 레이아웃의 generateMetadata 와 메타태그 API"],
        ["커밋 f4954c5, c12a741 (2025-09-17)", "네 폴더의 서버 레이아웃과 getGenerateMetaTag, README 규칙. 페이지 파일은 빈 줄만 바뀜"],
        ["커밋 ce0f774 (2025-09-17)", "홈 page.tsx 를 HomeClient 와 15줄짜리 서버 page 로 나눔"],
        ["커밋 73fd0cc (2025-09-17)", "OG 칸이 비면 페이지 제목과 설명으로 채움"],
        ["커밋 6f9d7bc (2025-09-16)", "온라인 생성기로 만든 sitemap.xml (주소 5개, lastmod 하나)과 robots.txt"],
        ["커밋 661183c (2025-09-17)", "sitemap.xml 과 robots.txt 를 백엔드 응답을 돌려주는 라우트 핸들러로 바꿈"],
        ["커밋 75a5cff (2025-09-15)", "홈 첫 이미지의 next/image 에 priority 와 sizes=\"100vw\""],
        ["src/components/VisualSection.tsx, src/app/clinic/page.tsx", "PC 용과 모바일용 배경 파일을 md 기준으로 전환"],
        ["public/assets 파일 크기", "진료 안내 배경 다섯 장, 모바일 파일 합계 814KB, PC 파일 합계 7,438KB"],
        ["src/app/layout.tsx", "next/font/local 로 Pretendard 와 나눔스퀘어라운드 woff2, display swap"],
        ["첫 번째 병원 저장소의 Next.js 15.4.6 소스", "priority 이미지의 preload, 기본 이미지 형식 webp, revalidate 동작"],
        ["두 번째 병원 저장소, 커밋 a63fcac, 883cc20, 637f6a3", "헬퍼, sitemap 과 robots 라우트, 폴더별 서버 레이아웃, 홈 메타태그 (본인 커밋)"],
        ["경력기술서 v3.1, 병원 브랜드 반응형 웹사이트", "기간, 투입, 마케팅 목표와 방문자, 배운 점"],
      ],
    },
  ],
  omitted: [
    "JSON-LD (Organization, MedicalBusiness, LocalBusiness): 두 저장소의 전체 이력에서 ld+json, schema.org 를 찾지 못함",
    "canonical: 두 저장소의 메타데이터에 없음 (title, description, keywords, openGraph 만 있음)",
    "GTM, GA4, 네이버 애널리틱스: 코드에 없음. gtag 는 yarn.lock 의 firebase 의존성에만 나옴",
    "한글 슬러그와 해시를 쓴 칼럼 URL: 칼럼 라우트가 두 저장소 어디에도 없음",
    "상세 페이지 서버 렌더링: event/[id] 와 reviews/detail 은 'use client' 에서 react-query 로 조회해 첫 HTML 에 본문이 없음",
    "두 번째 사이트의 진료 페이지는 useSearchParams 를 Suspense 안에서 써서 정적 렌더링 때 본문이 첫 HTML 에서 빠질 수 있음: 크롤러가 읽는 HTML 이야기는 첫 사이트로만 씀",
    "백엔드 /seo/sitemap.xml 이 어떤 주소(이벤트, 치료사례 상세)를 넣는지는 백엔드 코드라 확인 못 함: 본문은 ‘백엔드가 정한다’까지만 씀",
    "홈 첫 이미지의 src 는 useViewportSize 로 고르는데 초깃값이 전부 false 라 서버 HTML 과 preload 는 PC 이미지: 본문은 priority, sizes, webp 만 씀",
    "소개 배너는 모바일 파일(1,348KB)이 PC 파일(645KB)보다 큼: 데모는 진료 안내 페이지 한 곳의 배경 다섯 장 전부로 보여 줌",
    "next/image 삼항(mobile ? 모바일 : PC)으로 고르는 이미지(하단 배너, 오버레이 배너, 의료진 배경): 하이드레이션 뒤에 바뀌어 CSS 배경과 동작이 달라 본문에서 뺌",
    "styled-components, 네이버 예약과 카카오 상담 연동: 병원 저장소는 Tailwind CSS 이고, 예약 링크는 SEO 주제와 달라 뺌",
    "9829c8e 의 font-synthesis: none (브라우저별 굵기 차이 수정): 폰트 전송과 다른 주제라 뺌",
    "두 번째 병원 저장소의 네이버 서치어드바이저 인증 메타태그(b25900f, 5fe9137): 다른 개발자의 커밋",
    "메타태그 스키마 nullable 수정(74b75ac, 1110587), 임시 openGraph(bb4854e), revalidate 캐시 동작을 보여 주던 CacheDemo: 메타데이터 대목을 줄이면서 뺌",
    "두 번째 병원 저장소 커밋 날짜(2025-11, 12): 경력기술서 기간(2025.05 – 09)과 달라 본문에 적지 않음",
  ],
};
