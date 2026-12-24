// Order of the case pages = order of the career description (newest first). /case/dowhat is its own page.
export type EpisodeMeta = { slug: string; name: string; company: string; period: string; line: string };

export const EPISODES: EpisodeMeta[] = [
  { slug: "dowhat", name: "Design System", company: "두왓", period: "2025.10 – 진행 중", line: "새로 만들지 않고, 찾아 쓰게 하는 디자인 시스템" },
  { slug: "clinic", name: "병원 브랜드 웹사이트", company: "스타닥", period: "2025.05 – 2025.09", line: "개발자의 KPI가 검색 순위였던 곳" },
  { slug: "together", name: "같이운동", company: "아멕스지 코리아", period: "2024.10 – 2025.02", line: "타입 하나 고치면 전체가 빨개지던 코드베이스" },
  { slug: "onemove", name: "Onemove", company: "아멕스지 코리아", period: "2025.01 – 2025.02", line: "디자이너는 0.5px을 원했다" },
  { slug: "eventplus", name: "EventPlus", company: "허그소프트", period: "2023.12 – 2024.02", line: "캐시 문제의 범인은 URL이었다" },
  { slug: "sasurea", name: "사수래", company: "허그소프트", period: "2023.02 – 2024.04", line: "말로만 정한 컨벤션은 사람이 바뀌면 사라진다" },
  { slug: "fitdoc", name: "FitDoc", company: "허그소프트", period: "2022.10 – 2023.12", line: "웹의 CSS와 앱의 WebView는 다른 세계였다" },
  { slug: "biza", name: "BIZA SWAP", company: "허그소프트", period: "2022.04 – 2022.06", line: "송금 버튼은 언제 눌려야 할까" },
];
