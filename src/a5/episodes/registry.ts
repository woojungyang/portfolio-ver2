// Order of the case pages = order of the career description (newest first). /case/dowhat is its own page.
// Each case has its own field colour, taken from the thing it is about (no violet/indigo, no cream+rust).
export type Theme = { bg: string; ink: string; sub: string; accent: string; onAccent: string };
export type EpisodeMeta = { slug: string; name: string; company: string; period: string; line: string; theme: Theme };

export const EPISODES: EpisodeMeta[] = [
  {
    slug: "dowhat", name: "Design System", company: "두왓", period: "2025.10 – 진행 중, v5.0.3",
    line: "‘위반 0건’이라는 보고 대신 명령 네 개가 완료를 정한다",
    theme: { bg: "#191f28", ink: "#ffffff", sub: "#b0b8c1", accent: "#ffee00", onAccent: "#191f28" },
  },
  {
    slug: "admin", name: "호텔 부킹엔진과 수분양 관리", company: "두왓", period: "2026.09 – 2026.12",
    line: "‘연결된 회원 없음’ 대신 막힌 이유와 고칠 곳을 말한다",
    theme: { bg: "#16141f", ink: "#ffffff", sub: "#a9a4bd", accent: "#c8f031", onAccent: "#16141f" },
  },
  {
    slug: "refclone", name: "ref-clone (Claude Code 스킬)", company: "개인 작업 도구", period: "2026.11",
    line: "레퍼런스는 제가 고르고 완료는 스크립트가 판단한다",
    theme: { bg: "#eef1f5", ink: "#0f172a", sub: "#526070", accent: "#2563eb", onAccent: "#ffffff" },
  },
  {
    slug: "clinic", name: "병원 브랜드 웹사이트", company: "스타닥", period: "2025.05 – 2025.09",
    line: "한 장이던 미리보기 카드를 주소마다 따로 만들었다",
    theme: { bg: "#e3f4ec", ink: "#0b3b2e", sub: "#3f6b5c", accent: "#0f9d6e", onAccent: "#ffffff" },
  },
  {
    slug: "together", name: "같이운동", company: "아멕스지 코리아", period: "2024.10.15 – 2025.02.28",
    line: "타입 다섯 벌을 스키마 하나로, 스키마는 주인 파일에 두었다",
    theme: { bg: "#0f1b2d", ink: "#ffffff", sub: "#9fb0c6", accent: "#ff7a1a", onAccent: "#0f1b2d" },
  },
  {
    slug: "onemove", name: "Onemove", company: "아멕스지 코리아", period: "2025.01.24 – 2025.02.28",
    line: "체크 표시와 알림 대상을 한 목록에서 계산했다",
    theme: { bg: "#0b0b0c", ink: "#ffffff", sub: "#9a9aa0", accent: "#c6f432", onAccent: "#0b0b0c" },
  },
  {
    slug: "wooteek", name: "WOOTEEK", company: "개인 프로젝트", period: "2024.05.16 – 2024.09.16",
    line: "끌어 넘기기와 눌러 열기를 슬라이더의 10px 로 갈랐다",
    theme: { bg: "#f2f2ee", ink: "#111111", sub: "#5c5c57", accent: "#ff3d7f", onAccent: "#ffffff" },
  },
  {
    slug: "eventplus", name: "EventPlus", company: "허그소프트", period: "2023.12.13 – 2024.02.22",
    line: "관리자와 파트너사의 행사 블록을 한 벌로 합쳐 화면 18개가 쓴다",
    theme: { bg: "#06281f", ink: "#ffffff", sub: "#9cc5b6", accent: "#3ddc97", onAccent: "#06281f" },
  },
  {
    slug: "sasurea", name: "사수래", company: "허그소프트", period: "2023.02.21 – 2024.04.18",
    line: "입력 컴포넌트 하나를 만들어 네 앱이 틀린 칸을 똑같이 알린다",
    theme: { bg: "#e6f0ff", ink: "#0b2a4a", sub: "#46607e", accent: "#1b64da", onAccent: "#ffffff" },
  },
  {
    slug: "fitdoc", name: "FitDoc", company: "허그소프트", period: "2022.10.17 – 2023.03.02, 2023.10.11 – 2023.12.12",
    line: "에디터가 넘기지 않은 스타일을 앱이 리포트 문서에 채웠다",
    theme: { bg: "#ff5a36", ink: "#1a0b06", sub: "#4a1d10", accent: "#1a0b06", onAccent: "#ffffff" },
  },
  {
    slug: "biza", name: "BIZA SWAP", company: "허그소프트", period: "2022.04.07 – 2022.06.29",
    line: "코인별 화면을 한 벌로 합쳐 토큰 여섯을 같은 화면이 그린다",
    theme: { bg: "#0b0d12", ink: "#ffffff", sub: "#8d96a5", accent: "#f5c400", onAccent: "#0b0d12" },
  },
];
