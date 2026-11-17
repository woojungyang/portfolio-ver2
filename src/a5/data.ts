import wooteek from "./assets/logos/wooteek.png";
import onemove from "./assets/logos/onemove.png";
import together from "./assets/logos/together.png";
import sasurea from "./assets/logos/sasurea.png";
import eventplus from "./assets/logos/eventplus.png";
import fitdoc from "./assets/logos/fitdoc.png";
import driven from "./assets/logos/driven.png";
import biza from "./assets/logos/biza.png";

export interface Project {
  id: string;
  name: string;
  /** Client page / admin page … */
  area: string;
  desc: string;
  url: string | null;
  /** White-on-transparent logo, pre-baked from src/assets/thumbnail */
  logo: string;
  stacks: string[];
  year: string;
  period: string;
  /** yyyy.mm.dd, used to sort the timeline */
  startedAt: string;
  team: number;
}

/** Opens the project dialog; `from` is the element that should get focus back when it closes. */
export type OpenProject = (project: Project, from: HTMLElement) => void;

export const projects: Project[] = [
  {
    id: "01",
    name: "WOOTEEK",
    area: "Client Page",
    desc: "다양한 브랜드와 트렌드를 한곳에서 즐기는 가상의 복합 쇼핑 플랫폼입니다.",
    url: "https://wootkeek.web.app/",
    logo: wooteek,
    stacks: [
      "React",
      "Redux",
      "React-Query",
      "Scss",
      "Firebase",
      "TossPayment",
    ],
    year: "2024",
    period: "2024.05.16 ~ 2024.09.16",
    startedAt: "2024.05.16",
    team: 1,
  },
  {
    id: "02",
    name: "ONEMOVE",
    area: "Admin Page",
    desc: "원무브는  개인의 운동 수행능력을 더욱 섬세하게 고려한 맞춤형 운동 프로그램을 제공 경력 개발을 원하는 사용자와 전문가 멘토를 연결하여 맞춤형 상담과 지도를 제공하는 운동센터 입니다.",
    url: "https://onemove.co.kr/",
    logo: onemove,
    stacks: [
      "Next.js",
      "Typescript",
      "React-Query",
      "Tailwindcss",
      "Shadcn",
      "Radix-UI",
      "React-Big-Calendar",
    ],
    year: "2025",
    period: "2025.01.24 ~ 2025.02.28",
    startedAt: "2025.01.24",
    team: 2,
  },
  {
    id: "03",
    name: "같이운동",
    area: "Admin Page",
    desc: "같이운동은 건강하고 행복한 삶을 위해 최적의 운동 환경과 프로그램을 제공하며, 운동을 삶의 중요한 부분으로 만들어주는 운동센터입니다.",
    url: "https://togethertraining.kr/",
    logo: together,
    stacks: [
      "Next.js",
      "Typescript",
      "Tailwindcss",
      "React-Query",
      "Axios",
      "Shadcn",
      "Radix-UI",
      "ApexCharts",
      "React-Big-Calendar",
    ],
    year: "2024 - 2025",
    period: "2024.10.15 ~ 2025.02.28",
    startedAt: "2024.10.15",
    team: 2,
  },
  {
    id: "04",
    name: "사수래",
    area: "Client / Admin Page",
    desc: "사수래는 멘토링 서비스 제공하며, 경력 개발을 원하는 사용자와 전문가 멘토를 연결하여 맞춤형 상담과 지도를 제공하는 플랫폼입니다.",
    url: "https://sasurae.kr/sasurae/main.do",
    logo: sasurea,
    stacks: ["React", "Redux", "React-Query", "Scss", "CometChat", "i18n"],
    year: "2023 - 2024",
    period: "2023.03.31 ~ 2023.08.14 / 2023.09.10 ~ 2024.04.18",
    startedAt: "2023.03.31",
    team: 3,
  },
  {
    id: "05",
    name: "EventPlus",
    area: "Admin Page",
    desc: "이벤트플러스는 온라인 이벤트 관리, 티켓팅 등 사용자가 손쉽게 이벤트를 계획하고 관리할 수 있는 기능을 제공하는 플랫폼입니다.",
    url: "https://www.eventplus.co.kr/",
    logo: eventplus,
    stacks: ["Next.js", "React-Query", "Scss", "CkEditor5"],
    year: "2023 - 2024",
    period: "2023.12.08 ~ 2024.03.28",
    startedAt: "2023.12.08",
    team: 2,
  },
  {
    id: "06",
    name: "FitDoc",
    area: "Client App / Admin Page",
    desc: "핏닥은 개인 맞춤형 건강 관리 및 운동 프로그램을 제공하며, 사용자가 자신의 건강 상태에 맞는 운동과 식단을 계획하고 관리할 수 있도록 지원하는 플랫폼입니다.",
    url: "https://www.fitdoc.co.kr/",
    logo: fitdoc,
    stacks: [
      "React",
      "React Native",
      "Ckeditor5",
      "React-native-webview",
      "TossPayment",
      "React-native-iap",
    ],
    year: "2022 - 2023",
    period: "2022.10.17 ~ 2023.03.02 / 2023.08.24 ~ 2023.11.23",
    startedAt: "2022.10.17",
    team: 1,
  },
  {
    id: "07",
    name: "Driven",
    area: "Client Page",
    desc: "드리븐은 AI 기반의 데이터 분석 및 비즈니스 인사이트를 제공하며 사용자가 데이터를 효율적으로 분석하고 실시간으로 비즈니스 성과를 모니터링할 수 있도록 지원하는 플랫폼입니다.",
    url: null,
    logo: driven,
    stacks: ["HTML5", "CSS", "JavaScript"],
    year: "2022",
    period: "2022.09.23 ~ 2022.10.05",
    startedAt: "2022.09.23",
    team: 1,
  },
  {
    id: "08",
    name: "BIZA SWAP",
    area: "Client Page",
    desc: "비자스왑은 암호화폐의 분산형 거래소로 사용자 간의 직접 거래를 지원하여 빠르고 안전한 자산 교환을 가능하게 하는 플랫폼입니다.",
    url: "https://amaxg.bizauto.io/",
    logo: biza,
    stacks: ["Next.js", "i18n", "Scss"],
    year: "2023",
    period: "2023.06.02 ~ 2023.08.01",
    startedAt: "2023.06.02",
    team: 1,
  },
];

/** Newest first, for the About timeline */
export const timeline: Project[] = [...projects].sort((a, b) =>
  b.startedAt.localeCompare(a.startedAt),
);

export interface SkillGroup {
  label: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  { label: "Markup & Style", items: ["HTML", "CSS", "Scss"] },
  { label: "Language", items: ["JavaScript", "TypeScript", "jQuery"] },
  { label: "Framework", items: ["React", "Next.js", "React Native"] },
  {
    label: "State & Styling",
    items: ["Redux", "Tailwind CSS", "styled-components"],
  },
  { label: "Tools", items: ["Git", "SourceTree", "Bitbucket"] },
];

export interface Note {
  text: string;
  title: string;
  sub: string;
}

export const notes: Note[] = [
  {
    text: "새로 만들기 전에, 이미 있는 것을 정확히 찾아 쓰게 합니다. 기준이 각자의 머릿속에만 있으면 같은 것을 매번 새로 발명하게 됩니다.",
    title: "Reuse",
    sub: "Principle",
  },
  {
    text: "컴포넌트를 언제 어떻게 쓰는지 코드 바로 옆에 적어 두고, 빌드할 때 자동으로 모아 하나의 기준표로 만들었습니다.",
    title: "Standard",
    sub: "Design System",
  },
  {
    text: "열두 단계에 여덟 명, 외부 도구 일곱 개가 필요하던 과정을 네 단계, 화면당 한 명, 외부 도구 0으로 줄였습니다.",
    title: "12 → 4",
    sub: "Process",
  },
  {
    text: "완료는 '다 했다'는 말이 아니라 검사가 통과했을 때만 인정합니다. 마지막은 사람이 확인하고, 믿을 수 없으면 멈춥니다.",
    title: "Verify",
    sub: "Quality",
  },
];

export const profile = {
  name: "Woojung Yang",
  nameKo: "양우정",
  role: "Front-end Developer",
  intro:
    "사용자 경험을 최우선으로 하며, 협업과 성장을 통해 더 나은 웹을 만들어가는 프론트엔드 개발자입니다.",
  email: "woojungyang1113@gmail.com",
  github: "https://github.com/woojungyang",
  resume: "/resume.pdf",
  report: "/report.pdf",
} as const;
