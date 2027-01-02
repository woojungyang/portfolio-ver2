// 병원 브랜드 반응형 웹사이트 (경력기술서 v3.1). One topic: one preview card for every address, then a <head> per address.
// Every fact is from the first clinic repository (read-only; all 63 commits the author's own): 9ed407b (9/2, root layout
// generateMetadata + meta-tag API), 6f9d7bc (9/16, static sitemap.xml from an online generator), f4954c5 (9/17 09:52, four
// route layouts + getGenerateMetaTag; the two page files it touched changed only in blank lines), c12a741 (09:53, README
// rule), ce0f774 (10:09, page.tsx 439 lines → HomeClient.tsx, page.tsx a 15-line server file), 73fd0cc (10:12, OG falls back
// to the page title and description), 661183c (16:00, sitemap.xml and robots.txt route handlers proxying the backend).
// The second clinic's repository: a63fcac (its first backend commit: the same helper, a route layout, sitemap and robots
// handlers), 883cc20 (more route layouts); its pages render a client component from a server page.tsx and keep metadata in
// each folder's layout.tsx. Names, domain, doctor, address and env values are left out. Code on the page is quoted with lines
// broken to fit and parts shortened to "…"; process.env.NEXT_PUBLIC_API_URL is written API. OgMetaDemo (clinicDemos.tsx) is
// no longer shown: it walked through an intermediate mistake, kept in `omitted`. CacheDemo (clinicCache.tsx, act 3) plays
// the helper's revalidate: 60 for one address as next 15.4.6 in the repository's node_modules does it (sources in that file).
import type { Episode } from "./EpisodeCase";
import { PreviewDemo } from "./clinicDemos";
import { CacheDemo } from "./clinicCache";

export const clinic: Episode = {
  slug: "clinic",
  company: "스타닥",
  name: "병원 브랜드 웹사이트",
  period: "2025.05 – 2025.09",
  title: ["한 장이던 미리보기 카드를", "주소마다 따로 만들었다"],
  crew: "프론트엔드 1명 (본인), 디자이너와 마케터 협업",
  share: "100%",
  stack: ["Next.js 15 App Router", "TypeScript", "Tailwind CSS 4", "zod 4", "react-query 5", "next/image", "next/font"],
  intro: [
    "병원 사이트의 진료 안내 주소를 메신저에 붙여도, 셀프진단 주소를 붙여도 미리보기 카드는 같았어요. 제목도 설명도 이미지도 사이트 대표 카드 그대로라서, 링크를 받은 사람은 열어 보기 전에는 어느 페이지인지 알 수 없었어요.",
    "화면 코드는 그대로 두고, 주소마다 메타데이터만 내보내는 서버 파일을 붙였어요. 카드 문구는 코드에 적지 않고 백엔드에서 받아요. 이제 주소마다 제 카드가 나오고, 문구는 백엔드 값을 고치면 배포 없이 바뀌어요. 두 번째 병원 사이트는 백엔드를 연결할 때부터 같은 구조로 만들었어요.",
    "병원 마케팅 회사에서 병원 브랜드 사이트 두 곳을 혼자 만들었어요. 마케팅팀의 목표는 검색 노출과 예약 전환이었고, 주 방문자인 학부모와 40대에서 60대는 대부분 모바일로 들어왔어요. 이런 사이트에서 링크를 받은 사람이 가장 먼저 보는 것은 페이지가 아니라 미리보기 카드예요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "페이지는 다섯이었고, head 를 만드는 파일은 하나였어요", log: "주소를 다섯 번 붙이면 본문 첫 줄은 다섯 번 바뀌는데, 카드는 한 장이에요." },
    { t: "demo", wide: true, el: <PreviewDemo /> },
    {
      t: "p",
      c: "‘고치기 전’에서 주소를 차례로 붙이면 body 의 첫 문구는 매번 바뀌지만 head 는 그대로예요. 메신저는 head 의 og 태그로 카드를 만들어요. 그래서 진료 안내를 보내든 셀프진단을 보내든, 받는 사람의 카드는 같은 한 장이었어요.",
    },
    { t: "h2", c: "메타데이터를 내보내지 못하는 ‘use client’ 페이지" },
    {
      t: "p",
      c: "다섯 페이지는 모두 useState 나 useEffect 를 쓰는 화면이라 page.tsx 첫 줄에 'use client' 가 있었어요. App Router 에서 metadata 와 generateMetadata 는 서버 컴포넌트만 내보낼 수 있어요. 그래서 메타데이터를 내보내는 파일은 루트의 app/layout.tsx 하나였고, 모든 주소가 그 값을 물려받았어요.",
    },
    {
      t: "p",
      c: "'use client' 라고 첫 HTML 이 비지는 않아요. Next.js 는 클라이언트 컴포넌트도 서버에서 한 번 HTML 로 만들어 보내서, 페이지 첫 화면의 문구는 처음부터 body 에 있었어요. 그래서 페이지를 서버 컴포넌트로 다시 짤 필요는 없었고, 고칠 것은 본문이 아니라 주소마다 다른 head 였어요. 그러려면 주소마다 head 를 내보낼 서버 파일과, 그 파일이 읽을 문구가 있어야 했어요.",
    },

    { t: "act", n: 2, title: "네 페이지는 옆에 파일을 붙였고, 홈만 둘로 나눴어요", log: "같은 저장소에 두 방식이 다 있어요. 둘을 가른 것은 그 폴더의 레이아웃이 어느 주소까지 영향을 주는가예요." },
    { t: "h2", c: "화면을 건드리지 않는 서버 레이아웃" },
    {
      t: "p",
      c: "서버 파일을 두는 방법은 두 가지였어요. 페이지의 화면 코드를 클라이언트 컴포넌트로 옮기고 page.tsx 를 서버 파일로 바꾸는 방법과, 같은 폴더에 서버 컴포넌트인 layout.tsx 를 새로 두는 방법이에요. 소개, 진료, 셀프진단, 이벤트 네 페이지는 뒤의 방법을 썼어요. 레이아웃은 children 을 그대로 그리고 메타데이터만 내보내서, 'use client' 페이지는 한 줄도 바꾸지 않아도 되고 방문자가 보는 화면도 그대로예요.",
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
      c: "홈에는 같은 방법을 쓸 수 없었어요. 홈 폴더의 레이아웃은 app/layout.tsx, 곧 루트 레이아웃이에요. 여기서 내보낸 값은 모든 주소의 기본값이 되기 때문에, 홈의 문구를 넣으면 자기 값이 없는 페이지마다 홈 카드가 나가요. 고치려던 문제가 그대로 남아요. 그래서 홈만 앞의 방법을 썼어요. page.tsx 의 439줄을 HomeClient.tsx 로 옮기고, page.tsx 는 홈의 메타데이터를 내보내고 HomeClient 를 그리는 15줄짜리 서버 컴포넌트로 바꿨어요.",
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
    {
      t: "p",
      c: "이제 루트 레이아웃은 사이트 공통 값을 내보내고, 홈은 page.tsx 가, 나머지 네 주소는 같은 폴더의 layout.tsx 가 head 를 만들어요. 이 규칙은 README 에 한 줄로 남겼어요. ‘페이지별 메타태그는 각폴더의 layout.tsx에서 적용.(메인페이지만 따로 HomeClient.tsx)’ 페이지를 더할 때는 그 폴더에 layout.tsx 하나를 두고 페이지 이름만 바꾸면 돼요.",
    },

    { t: "act", n: 3, title: "레이아웃은 페이지 이름만 넘기고, 문구는 백엔드가 정해요", log: "카드 문구 한 줄을 바꾸려고 다시 배포하지 않게 했어요." },
    { t: "h2", c: "페이지 이름으로 문구를 받는 헬퍼" },
    {
      t: "p",
      c: "처음에는 루트 레이아웃에 사이트 이름과 설명을 코드로 적어 두었어요. 이 방식이면 문구 한 줄을 바꿔도 코드를 고쳐 다시 배포해야 해요. 그래서 문구를 백엔드의 메타태그 API 로 옮기고, 네 레이아웃과 홈이 부르는 헬퍼 getGenerateMetaTag 를 만들었어요. 헬퍼는 페이지 이름을 API 주소 끝에 붙여 그 페이지의 제목, 설명, OG 값을 받아요.",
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
        { t: "      title: parsingData.title, …" },
        { t: "      openGraph: {" },
        { t: "        title: parsingData.ogTitle", m: "hit" },
        { t: "          ?? parsingData.title,", m: "hit" },
        { t: "        description:", m: "hit" },
        { t: "          parsingData?.ogDescription", m: "hit" },
        { t: "          ?? parsingData.description,", m: "hit" },
        { t: "        images: [{ url: parsingData.ogImage, … }]," },
        { t: "      }," },
        { t: "    };" },
        { t: "  } catch (error) {" },
        { t: "    return {};", m: "hit" },
        { t: "  }" },
        { t: "}" },
      ],
      cap: "페이지 이름 하나로 그 페이지의 문구를 받고, OG 칸이 비면 페이지 제목과 설명으로 채워요.",
    },
    {
      t: "p",
      c: "revalidate: 60 은 받은 응답을 캐시에 담아 두고, 60초가 지나면 새로 받아 오라는 뜻이에요. 60초를 재는 기준은 문구를 고친 때가 아니라 캐시에 담은 때예요. 60초가 지난 뒤 처음 들어온 요청은 아직 캐시에 있던 카드를 받고, 서버는 그 요청을 받은 뒤에 백엔드에서 새 값을 받아 head 를 다시 만들어요. 새 문구로 된 카드는 그다음 요청부터 나가요.",
    },
    {
      t: "demo",
      wide: true,
      el: <CacheDemo />,
      cap: "단추를 한 번 누를 때마다 40초가 지난 것으로 쳐서 기다리는 시간을 줄였어요. 메신저 카드는 서버가 그 요청에 보낸 head 로 그렸어요. 카드 문구는 데모용이고, 사이트 공통 카드의 문구는 루트 레이아웃이 내보내는 값을 대신 적었어요. 캐시 동작은 저장소가 쓰는 Next.js 15.4.6 의 소스에서 확인한 대로예요.",
    },
    {
      t: "p",
      c: "설명을 고친 뒤 붙인 주소는 캐시에 담은 지 60초가 되기 전에도, 60초가 지나고 처음 붙였을 때도 전 설명을 받아요. 바로 다음에 붙인 주소부터 새 설명이 나와요. OG 제목을 비우면 같은 순서를 거쳐, 헬퍼가 채운 페이지 제목 ‘진료 안내’가 카드 제목이 돼요. 데모의 OG 설명 칸은 처음부터 비어 있어서, 카드 설명은 줄곧 페이지 설명에서 와요. 그래서 OG 칸을 비워 둔 페이지도 카드가 비지 않아요.",
    },
    {
      t: "p",
      c: "백엔드 요청이 실패해도 캐시에 담긴 카드는 head 를 다시 만들 때까지 그대로 나가요. 다시 만들 때 요청이 실패하면 헬퍼는 빈 객체를 돌려주고, 그 주소는 루트 레이아웃의 사이트 공통 카드를 물려받아요. 응답이 zod 스키마의 모양과 다를 때도 헬퍼는 같은 빈 객체를 돌려줘요.",
    },

    { t: "act", n: 4, title: "주소마다 head 를 만드는 파일이 정해졌어요", log: "두 번째 병원 사이트는 같은 헬퍼와 폴더별 레이아웃으로 시작했어요." },
    {
      t: "code",
      title: "src/app",
      src: "메타데이터를 내보내는 파일과 받는 경로",
      lines: [
        { t: "layout.tsx       /meta-tags/" },
        { t: "page.tsx         /meta-tags/home" },
        { t: "introduce/" },
        { t: "  layout.tsx     /meta-tags/introduce" },
        { t: "clinic/" },
        { t: "  layout.tsx     /meta-tags/clinic" },
        { t: "questionnaire/" },
        { t: "  layout.tsx     …/questionnaire" },
        { t: "event/" },
        { t: "  layout.tsx     /meta-tags/event" },
      ],
      cap: "고친 뒤 구조예요. 오른쪽은 각 파일이 값을 받는 API 경로예요.",
    },
    {
      t: "p",
      c: "이제 ‘고치기 전’ 데모의 다섯 주소는 ‘고친 뒤’에서 카드 다섯 장이 돼요. 진료 안내 주소를 받은 사람은 진료 안내 카드를, 셀프진단 주소를 받은 사람은 셀프진단 카드를 봐요. 카드 문구는 코드가 아니라 백엔드의 메타태그 값에서 와서, 마케팅팀이 문구를 바꾸고 싶을 때 프론트를 다시 배포하지 않아요.",
    },
    { t: "h2", c: "같은 구조로 시작한 두 번째 병원 사이트" },
    {
      t: "p",
      c: "두 번째 병원 사이트는 탈모 클리닉이에요. 화면 퍼블리싱을 마치고 백엔드를 연결하는 작업에서 같은 헬퍼를 넣었고, 병원 소개, 맞춤 탈모 치료, 두피 질환, 치료사례 네 폴더에 같은 모양의 서버 레이아웃을 두었어요. 이 사이트는 코드에 문구를 적는 단계를 거치지 않고, 처음부터 주소마다 head 를 만드는 구조로 시작했어요.",
    },
    {
      t: "p",
      c: "두 사이트 모두 새 페이지에 카드를 붙이는 일은 그 폴더에 layout.tsx 하나를 두고 페이지 이름을 넘기는 일이에요. 문구는 그 뒤로 백엔드에서 고쳐요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log, 첫 번째 병원 저장소", "커밋 63개 모두 본인 커밋"],
        ["커밋 9ed407b (2025-09-02)", "루트 레이아웃의 generateMetadata 와 메타태그 API"],
        ["커밋 f4954c5, c12a741 (2025-09-17)", "네 폴더의 서버 레이아웃과 getGenerateMetaTag, README 규칙. 페이지 파일은 빈 줄만 바뀜"],
        ["커밋 ce0f774 (2025-09-17)", "홈 page.tsx 를 HomeClient 와 15줄짜리 서버 page 로 나눔, README 의 ‘메인페이지만 따로’"],
        ["커밋 73fd0cc (2025-09-17)", "OG 칸이 비면 페이지 제목과 설명으로 채움"],
        ["첫 번째 병원 저장소의 Next.js 15.4.6 소스", "revalidate 기한을 캐시에 담은 때부터 재는 것, 기한이 지난 첫 요청은 캐시 값을 받고 그 뒤에 다시 만드는 것"],
        ["두 번째 병원 저장소, 커밋 a63fcac, 883cc20", "백엔드를 연결한 커밋의 헬퍼와 폴더별 서버 레이아웃 (본인 커밋)"],
        ["경력기술서 v3.1, 병원 브랜드 반응형 웹사이트", "기간, 투입, 마케팅 목표와 방문자"],
      ],
    },
  ],
  omitted: [
    "sitemap.xml 과 robots.txt 를 생성기 파일에서 백엔드 응답을 돌려주는 라우트 핸들러로 바꾼 일(6f9d7bc, 661183c): 미리보기 카드와 다른 주제라 뺌",
    "OG 칸을 읽게 바꾼 중간 단계(1110587)의 ?? '' 와 ‘null대표 이미지’: 73fd0cc 에서 페이지 제목으로 채우게 고침. 이 과정을 보여 주던 OgMetaDemo 는 본문에서 뺌",
    "alt 줄은 + 가 ?? 보다 먼저 계산돼, OG 제목이 있으면 ‘대표 이미지’가 붙지 않음 (두 사이트 모두)",
    "메타태그 스키마의 nullable 수정(74b75ac, 1110587), 루트 레이아웃의 처음 description 기본 문구, 임시 openGraph(bb4854e)",
    "이벤트 상세(event/[id])와 치료사례 상세(reviews/detail): 메타데이터 파일이 없어 목록 카드를 물려받음. sitemap 의 상세 주소 포함 여부는 백엔드 코드라 확인 못 함",
    "API 서버가 응답하지 않고 캐시도 없으면 루트 레이아웃 catch 의 고정값이 모든 주소에 나감",
    "두 번째 사이트의 홈: HomeClient 분리 대신 루트 레이아웃이 /meta-tags/home 을 받음",
    "JSON-LD, GTM, GA4, 네이버 애널리틱스, canonical: 두 저장소에서 찾지 못함",
    "styled-components: 병원 저장소는 Tailwind CSS (styled-components 는 다른 서비스 저장소)",
    "한글 슬러그와 해시 칼럼 URL, Before/After 갤러리: 해당 라우트 없음",
    "히어로 preload 의 모바일 이미지: useViewportSize 초깃값이 전부 false 라 서버 HTML 은 데스크톱 이미지를 그림",
    "스크롤 배너 CSS 변수(a7fbefe), 탭 활성화(589b74a, f53b0c8), 두 번째 병원 hydration(a20b3b4)과 스크롤 초기화(4d63fe0): 사실이지만 메타데이터 주제와 달라서 뺌",
    "두 번째 병원 저장소 커밋 날짜(2025-11, 12): 경력기술서 기간(2025.05 – 09)과 달라 본문에 적지 않음",
  ],
};
