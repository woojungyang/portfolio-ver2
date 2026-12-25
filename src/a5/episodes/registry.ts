// Order of the case pages = order of the career description (newest first). /case/dowhat is its own page.
// Each case has its own field colour, taken from the thing it is about (no violet/indigo, no cream+rust).
export type Theme = { bg: string; ink: string; sub: string; accent: string; onAccent: string };
export type EpisodeMeta = { slug: string; name: string; company: string; period: string; line: string; theme: Theme };

export const EPISODES: EpisodeMeta[] = [
  {
    slug: "dowhat", name: "Design System", company: "두왓", period: "2025.10 – 진행 중",
    line: "새로 만들지 않고, 찾아 쓰게 하는 디자인 시스템",
    theme: { bg: "#191f28", ink: "#ffffff", sub: "#b0b8c1", accent: "#ffee00", onAccent: "#191f28" },
  },
  {
    slug: "clinic", name: "병원 브랜드 웹사이트", company: "스타닥", period: "2025.05 – 2025.09",
    line: "크롤러 눈에는 빈 페이지였던 병원 사이트",
    theme: { bg: "#e3f4ec", ink: "#0b3b2e", sub: "#3f6b5c", accent: "#0f9d6e", onAccent: "#ffffff" },
  },
  {
    slug: "together", name: "같이운동", company: "아멕스지 코리아", period: "2024.10 – 2025.02",
    line: "회원 파일 한 줄 고쳤는데 강사 화면이 빨개졌다",
    theme: { bg: "#0f1b2d", ink: "#ffffff", sub: "#9fb0c6", accent: "#ff7a1a", onAccent: "#0f1b2d" },
  },
  {
    slug: "onemove", name: "Onemove", company: "아멕스지 코리아", period: "2025.01 – 2025.02",
    line: "0.5px 선을 그었는데 모니터는 1px을 그렸다",
    theme: { bg: "#0b0b0c", ink: "#ffffff", sub: "#9a9aa0", accent: "#c6f432", onAccent: "#0b0b0c" },
  },
  {
    slug: "wooteek", name: "WOOTEEK", company: "개인 프로젝트", period: "2024.05 – 2024.09",
    line: "넘기려고 끌었는데 상품 페이지가 열렸다",
    theme: { bg: "#f2f2ee", ink: "#111111", sub: "#5c5c57", accent: "#ff3d7f", onAccent: "#ffffff" },
  },
  {
    slug: "eventplus", name: "EventPlus", company: "허그소프트", period: "2023.12 – 2024.02",
    line: "staleTime: 0 인데 숫자는 왜 그대로지?",
    theme: { bg: "#06281f", ink: "#ffffff", sub: "#9cc5b6", accent: "#3ddc97", onAccent: "#06281f" },
  },
  {
    slug: "sasurea", name: "사수래", company: "허그소프트", period: "2023.02 – 2024.04",
    line: "같은 메뉴, 저장소 네 개, 그리고 빠진 철자 하나",
    theme: { bg: "#e6f0ff", ink: "#0b2a4a", sub: "#46607e", accent: "#1b64da", onAccent: "#ffffff" },
  },
  {
    slug: "fitdoc", name: "FitDoc", company: "허그소프트", period: "2022.10 – 2023.12",
    line: "웹에선 멀쩡한 표가 앱에선 화면 밖으로 나갔다",
    theme: { bg: "#ff5a36", ink: "#1a0b06", sub: "#4a1d10", accent: "#1a0b06", onAccent: "#ffffff" },
  },
  {
    slug: "biza", name: "BIZA SWAP", company: "허그소프트", period: "2022.04 – 2022.06",
    line: "Number() 눈에는 두 숫자가 똑같았다",
    theme: { bg: "#0b0d12", ink: "#ffffff", sub: "#8d96a5", accent: "#f5c400", onAccent: "#0b0d12" },
  },
];
