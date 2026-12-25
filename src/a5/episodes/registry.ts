// Order of the case pages = order of the career description (newest first).
// Dowhat is one project: /case/dowhat is its hub, and the entries with parent "dowhat" are its chapters
// (/case/dowhat/<slug>). The array order is also the reading order of the prev/next pager.
// Each case has its own field colour, taken from the thing it is about (no violet/indigo, no cream+rust).
export type Theme = { bg: string; ink: string; sub: string; accent: string; onAccent: string };
export type EpisodeMeta = {
  slug: string; name: string; company: string; period: string; line: string; theme: Theme;
  /** slug of the hub this page is a chapter of */
  parent?: string;
  /** the number a chapter turns on, with what it counts: shown on its card */
  stat?: [string, string];
};

export const EPISODES: EpisodeMeta[] = [
  {
    slug: "dowhat", name: "호텔 운영 솔루션", company: "두왓", period: "2025.10 – 진행 중",
    line: "호텔을 굴리는 화면들, 그리고 그 화면이 한 거짓말 네 개",
    theme: { bg: "#ffee00", ink: "#0a0a0a", sub: "#4d4a12", accent: "#0a0a0a", onAccent: "#ffee00" },
  },
  {
    slug: "design-system", name: "디자인 시스템", company: "두왓", period: "2025.10 – 진행 중", parent: "dowhat",
    line: "새로 만들지 않고, 찾아 쓰게 하는 디자인 시스템",
    stat: ["234개", "찾아 쓰게 만든 컴포넌트"],
    theme: { bg: "#191f28", ink: "#ffffff", sub: "#b0b8c1", accent: "#ffee00", onAccent: "#191f28" },
  },
  {
    slug: "admin", name: "호텔 운영 어드민", company: "두왓", period: "2026.05 – 2026.12", parent: "dowhat",
    stat: ["0건", "‘저장되었습니다’가 뜰 때 나간 요청"],
    line: "저장 요청은 0건인데 ‘저장되었습니다’가 떴다",
    theme: { bg: "#16141f", ink: "#ffffff", sub: "#a9a4bd", accent: "#c8f031", onAccent: "#16141f" },
  },
  {
    slug: "booking", name: "호텔 부킹엔진", company: "두왓", period: "2026.10 – 2026.12", parent: "dowhat",
    stat: ["1.5초", "화면이 ‘취소’라고 단정하기까지"],
    line: "결제창이 닫히고 1.5초, 예약은 됐는데 화면은 취소였다",
    theme: { bg: "#0d2b2a", ink: "#ffffff", sub: "#9fbfbb", accent: "#ffb703", onAccent: "#0d2b2a" },
  },
  {
    slug: "waiting", name: "호텔 온라인 줄서기", company: "두왓", period: "2026.02 – 2026.09", parent: "dowhat",
    stat: ["+1", "1번 손님이 본 번호는 2번"],
    line: "‘운영하지 않습니다’ 자리에 ‘가능합니다’가 들어 있었다",
    theme: { bg: "#f2f3ef", ink: "#14171a", sub: "#5b6168", accent: "#0f8a4f", onAccent: "#ffffff" },
  },
  {
    slug: "refclone", name: "ref-clone", company: "개인 작업 도구 · Claude Code 스킬", period: "2026.11",
    line: "에이전트에게 시안을 맡기면 늘 같은 두 개가 나왔다",
    theme: { bg: "#eef1f5", ink: "#0f172a", sub: "#526070", accent: "#2563eb", onAccent: "#ffffff" },
  },
  {
    slug: "clinic", name: "병원 브랜드 웹사이트", company: "스타닥", period: "2025.05 – 2025.09",
    line: "카톡으로 보낸 병원 링크, 미리보기가 비어 있었다",
    theme: { bg: "#e3f4ec", ink: "#0b3b2e", sub: "#3f6b5c", accent: "#0f9d6e", onAccent: "#ffffff" },
  },
  {
    slug: "together", name: "같이운동", company: "아멕스지 코리아", period: "2024.10 – 2025.02",
    line: "지점 스키마가 왜 회원 파일에 있어요?",
    theme: { bg: "#0f1b2d", ink: "#ffffff", sub: "#9fb0c6", accent: "#ff7a1a", onAccent: "#0f1b2d" },
  },
  {
    slug: "onemove", name: "Onemove", company: "아멕스지 코리아", period: "2025.01 – 2025.02",
    line: "레티나에선 0.5px, 윈도우 모니터에선 1px",
    theme: { bg: "#0b0b0c", ink: "#ffffff", sub: "#9a9aa0", accent: "#c6f432", onAccent: "#0b0b0c" },
  },
  {
    slug: "wooteek", name: "WOOTEEK", company: "개인 프로젝트", period: "2024.05 – 2024.09",
    line: "클릭과 드래그를 10px 로 나눈 이유",
    theme: { bg: "#f2f2ee", ink: "#111111", sub: "#5c5c57", accent: "#ff3d7f", onAccent: "#ffffff" },
  },
  {
    slug: "eventplus", name: "EventPlus", company: "허그소프트", period: "2023.12 – 2024.02",
    line: "staleTime: 0 은 다시 가져오라는 뜻이 아니었다",
    theme: { bg: "#06281f", ink: "#ffffff", sub: "#9cc5b6", accent: "#3ddc97", onAccent: "#06281f" },
  },
  {
    slug: "sasurea", name: "사수래", company: "허그소프트", period: "2023.02 – 2024.04",
    line: "네 저장소의 ‘같은’ 훅 41개, 정말 같은 건 17개",
    theme: { bg: "#e6f0ff", ink: "#0b2a4a", sub: "#46607e", accent: "#1b64da", onAccent: "#ffffff" },
  },
  {
    slug: "fitdoc", name: "FitDoc", company: "허그소프트", period: "2022.10 – 2023.12",
    line: "에디터는 표를 저장했고, CSS 는 저장하지 않았다",
    theme: { bg: "#ff5a36", ink: "#1a0b06", sub: "#4a1d10", accent: "#1a0b06", onAccent: "#ffffff" },
  },
  {
    slug: "biza", name: "BIZA SWAP", company: "허그소프트", period: "2022.04 – 2022.06",
    line: "18자리 수량을 Number() 로 비교하면",
    theme: { bg: "#0b0d12", ink: "#ffffff", sub: "#8d96a5", accent: "#f5c400", onAccent: "#0b0d12" },
  },
];

/** Top-level tiles of /case: the Dowhat hub, the skill story, and the earlier projects. */
export const TOP = EPISODES.filter((m) => !m.parent);
/** The chapters of the Dowhat hub, in reading order. */
export const CHAPTERS = EPISODES.filter((m) => m.parent === "dowhat");
/** Address of a case page: chapters live under their hub. */
export function caseHref(slug: string) {
  const m = EPISODES.find((x) => x.slug === slug);
  return m?.parent ? `/case/${m.parent}/${slug}` : `/case/${slug}`;
}
