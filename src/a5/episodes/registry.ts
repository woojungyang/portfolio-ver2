// Order of the case pages = order of the career description (newest first). /case/dowhat is its own page.
// Each case has its own field colour, taken from the thing it is about (no violet/indigo, no cream+rust).
export type Theme = { bg: string; ink: string; sub: string; accent: string; onAccent: string };
export type EpisodeMeta = { slug: string; name: string; company: string; period: string; line: string; theme: Theme };

export const EPISODES: EpisodeMeta[] = [
  {
    slug: "dowhat", name: "Design System", company: "두왓", period: "2025.10 – 진행 중, v5.0.3",
    line: "실패 37종을 검사하던 에이전트 도구에서 다시 살린 건 명령 두 개였다",
    theme: { bg: "#191f28", ink: "#ffffff", sub: "#b0b8c1", accent: "#ffee00", onAccent: "#191f28" },
  },
  {
    slug: "admin", name: "호텔 부킹엔진과 수분양 관리", company: "두왓", period: "2026.09 – 2026.12",
    line: "예약 등록을 막는 사유 32개 가운데 22개는 이 창에서 고칠 수 없다",
    theme: { bg: "#16141f", ink: "#ffffff", sub: "#a9a4bd", accent: "#c8f031", onAccent: "#16141f" },
  },
  {
    slug: "refclone", name: "ref-clone (Claude Code 스킬)", company: "개인 작업 도구", period: "2026.11",
    line: "반려만 받던 시안이 키트를 직접 고르자 통과했다",
    theme: { bg: "#eef1f5", ink: "#0f172a", sub: "#526070", accent: "#2563eb", onAccent: "#ffffff" },
  },
  {
    slug: "clinic", name: "병원 브랜드 웹사이트", company: "스타닥", period: "2025.05 – 2025.09",
    line: "어느 페이지 링크를 보내도, 미리보기는 같은 카드였다",
    theme: { bg: "#e3f4ec", ink: "#0b3b2e", sub: "#3f6b5c", accent: "#0f9d6e", onAccent: "#ffffff" },
  },
  {
    slug: "together", name: "같이운동", company: "아멕스지 코리아", period: "2024.10.15 – 2025.02.28",
    line: "순환을 줄인 공통 파일이 새 순환을 만들었다",
    theme: { bg: "#0f1b2d", ink: "#ffffff", sub: "#9fb0c6", accent: "#ff7a1a", onAccent: "#0f1b2d" },
  },
  {
    slug: "onemove", name: "Onemove", company: "아멕스지 코리아", period: "2025.01.24 – 2025.02.28",
    line: "2페이지를 전부 골랐는데 1페이지 회원이 선택됐다",
    theme: { bg: "#0b0b0c", ink: "#ffffff", sub: "#9a9aa0", accent: "#c6f432", onAccent: "#0b0b0c" },
  },
  {
    slug: "wooteek", name: "WOOTEEK", company: "개인 프로젝트", period: "2024.05.16 – 2024.09.16",
    line: "넘기려고 끌었을 뿐인데 상품 페이지가 열렸다",
    theme: { bg: "#f2f2ee", ink: "#111111", sub: "#5c5c57", accent: "#ff3d7f", onAccent: "#ffffff" },
  },
  {
    slug: "eventplus", name: "EventPlus", company: "허그소프트", period: "2023.12.13 – 2024.02.22",
    line: "두 벌이던 행사 블록을 합쳐 상세 화면 18개가 같이 쓴다",
    theme: { bg: "#06281f", ink: "#ffffff", sub: "#9cc5b6", accent: "#3ddc97", onAccent: "#06281f" },
  },
  {
    slug: "sasurea", name: "사수래", company: "허그소프트", period: "2023.02.21 – 2024.04.18",
    line: "네 저장소의 ‘같은’ 훅 41개, 정말 같은 건 17개",
    theme: { bg: "#e6f0ff", ink: "#0b2a4a", sub: "#46607e", accent: "#1b64da", onAccent: "#ffffff" },
  },
  {
    slug: "fitdoc", name: "FitDoc", company: "허그소프트", period: "2022.10.17 – 2023.03.02, 2023.10.11 – 2023.12.12",
    line: "에디터는 클래스 이름을 저장했고, 스타일시트는 저장하지 않았다",
    theme: { bg: "#ff5a36", ink: "#1a0b06", sub: "#4a1d10", accent: "#1a0b06", onAccent: "#ffffff" },
  },
  {
    slug: "biza", name: "BIZA SWAP", company: "허그소프트", period: "2022.04.07 – 2022.06.29",
    line: "토큰이 두 배가 되어도 화면 파일은 늘지 않았다",
    theme: { bg: "#0b0d12", ink: "#ffffff", sub: "#8d96a5", accent: "#f5c400", onAccent: "#0b0d12" },
  },
];
