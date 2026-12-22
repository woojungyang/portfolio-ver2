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
  /** White-on-transparent logo, pre-baked from src/assets/thumbnail ("" while a project has none yet) */
  logo: string;
  stacks: string[];
  year: string;
  period: string;
  /** yyyy.mm.dd, used to sort the timeline */
  startedAt: string;
  team: number;
  /** 투입인원 and 기여도 as the 경력기술서 v3 gives them (projects it covers) */
  crew?: string;
  share?: string;
}

/** Opens the project dialog; `from` is the element that should get focus back when it closes. */
export type OpenProject = (project: Project, from: HTMLElement) => void;

export const projects: Project[] = [
  // The two latest, from ~/Desktop/경력/포폴추가_두왓_키오름/README_포폴반영.md (facts as in the 경력기술서).
  {
    id: "10",
    name: "Design System",
    area: "디자인 시스템 · AI",
    desc: "사내 어드민용 React 디자인 시스템을 만들고, Claude Code 스킬(/ds-make · /ds-fix)을 화면 제작과 규약 점검에 연결했습니다. 컴포넌트 사용 기준을 작업 흐름 안에서 적용하고 확인할 수 있게 했습니다.",
    url: null,
    logo: "",
    stacks: ["React", "TypeScript", "Radix UI", "Storybook", "Vite", "Verdaccio", "ts-morph", "Claude Code"],
    year: "2025",
    period: "2025.10 ~ 진행 중",
    startedAt: "2025.10.13",
    team: 2,
    crew: "프론트엔드 1명(본인), 팀장 협업",
    share: "80%",
  },
  {
    id: "09",
    name: "키오름성장의원",
    area: "고객용 웹",
    desc: "소아 성장클리닉의 반응형 병원 사이트입니다. 검색 노출과 예약 전환을 위해 SEO·구조화 데이터·모바일 로딩까지 혼자 설계하고 구현했습니다.",
    url: "https://keyoreum.com/",
    logo: "",
    stacks: ["Next.js", "TypeScript", "JSON-LD", "GTM·GA4", "네이버 애널리틱스"],
    year: "2025",
    period: "2025.05 ~ 2025.09",
    startedAt: "2025.05.01",
    team: 1,
    crew: "프론트엔드 1명(본인), 디자이너·마케터 협업",
    share: "100%",
  },
  {
    id: "01",
    name: "WOOTEEK",
    area: "고객용 웹",
    desc: "무신사·W컨셉 같은 복합 쇼핑몰을 모델로 한 가상 쇼핑 플랫폼입니다. 기획·디자인부터 퍼블리싱·프론트까지 혼자 만들었고, 카테고리 필터와 반응형 화면을 구현했습니다.",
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
    area: "운영 어드민",
    desc: "운동센터 지점 관리자가 회원·강사·수업을 운영하는 어드민입니다. 강사별 수업 일정을 캘린더에서 확인·조정하고, 목록 필터와 정렬을 구현했습니다.",
    url: "https://onemove.co.kr/",
    logo: onemove,
    stacks: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "react-big-calendar"],
    year: "2025",
    period: "2025.01.24 ~ 2025.02.28",
    startedAt: "2025.01.24",
    team: 2,
    crew: "프론트엔드 2명, 백엔드 1명",
    share: "40%",
  },
  {
    id: "03",
    name: "같이운동",
    area: "운영 어드민",
    desc: "회원·강사·수업·매출을 관리하는 운동센터 어드민입니다. 화면마다 흩어진 API 타입을 도메인 모델로 정리하고, 이를 팀 컨벤션으로 정착시켰습니다.",
    url: "https://togethertraining.kr/",
    logo: together,
    stacks: ["Next.js", "TypeScript", "Tailwind CSS", "react-query", "shadcn/ui", "ApexCharts", "react-big-calendar"],
    year: "2024 - 2025",
    period: "2024.10.15 ~ 2025.02.28",
    startedAt: "2024.10.15",
    team: 2,
    crew: "프론트엔드 2명, 백엔드 1명",
    share: "40%",
  },
  {
    id: "04",
    name: "사수래",
    area: "고객 · 관리자 서비스",
    desc: "멘토·멘티·기업·슈퍼관리자가 함께 쓰는 멘토링 플랫폼입니다. 역할별 화면을 구현하고, 신규 인력 온보딩에 필요한 개발 컨벤션과 문서를 정리했습니다.",
    url: "https://sasurae.kr/sasurae/main.do",
    logo: sasurea,
    stacks: ["React", "Redux", "react-query", "SCSS", "i18n", "CometChat", "ApexCharts"],
    year: "2023 - 2024",
    period: "2023.02.21 ~ 2024.04.18",
    startedAt: "2023.02.21",
    team: 3,
    crew: "퍼블리셔 1명, 프론트엔드 3명, 백엔드 1명",
    share: "35%",
  },
  {
    id: "05",
    name: "EventPlus",
    area: "운영 어드민",
    desc: "고객이 이벤트를 의뢰하고 파트너사가 맡아 진행하는 이벤트 매칭 플랫폼의 관리자 페이지입니다. 의뢰 접수부터 입찰·계약·정산까지 단계별 화면을 만들었습니다.",
    url: "https://www.eventplus.co.kr/",
    logo: eventplus,
    stacks: ["Next.js", "react-query", "axios", "SCSS", "CKEditor 5"],
    year: "2023 - 2024",
    period: "2023.12.13 ~ 2024.02.22",
    startedAt: "2023.12.13",
    team: 2,
    crew: "프론트엔드 2명, 백엔드 1명",
    share: "40%",
  },
  {
    id: "06",
    name: "FitDoc",
    area: "앱 · 관리자 웹",
    desc: "운동관리사가 방문 진단 후 맞춤 운동 처방전을 작성하는 관리 웹과 회원 앱입니다. 관리 웹과 React Native 앱(인앱 결제 포함)을 혼자 맡았습니다.",
    url: "https://www.fitdoc.co.kr/",
    logo: fitdoc,
    stacks: ["React", "React Native", "react-query", "SCSS", "인앱 결제", "CKEditor 5", "FullCalendar"],
    year: "2022 - 2023",
    period: "2022.10.17 ~ 2023.03.02 / 2023.10.11 ~ 2023.12.12",
    startedAt: "2022.10.17",
    team: 1,
    crew: "프론트엔드 1명, 백엔드 1명",
    share: "80%",
  },
  {
    id: "07",
    name: "Driven",
    area: "고객용 웹",
    desc: "빅데이터 기반 마케팅 웹 서비스의 다국어 작업입니다. 한국어를 적용하면 깨지던 화면을 번역본에 맞게 바로잡았습니다.",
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
    area: "고객용 웹",
    desc: "자체 암호화폐를 보관하고 환전·송금하는 개인 지갑 웹 서비스입니다. 실시간 환율을 첫 화면에 보여 주려고 Next.js(SSR)로 만들고, 영문·국문을 지원했습니다.",
    url: "https://amaxg.bizauto.io/",
    logo: biza,
    stacks: ["Next.js", "axios", "SCSS", "i18n"],
    year: "2022",
    period: "2022.04.07 ~ 2022.06.29",
    startedAt: "2022.04.07",
    team: 1,
    crew: "프론트엔드 1명, 백엔드 1명",
    share: "80%",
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
  { label: "Tools · AI", items: ["Git", "Claude Code", "Custom Skills", "Output Review"] },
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
    text: "사람마다 다르게 기억하던 기준을 코드와 문서로 남깁니다. 다음 사람이 같은 방식으로 이어갈 수 있어야 제대로 정리된 거라고 생각합니다.",
    title: "Repeatable",
    sub: "Workflow",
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
    "여러 분야의 어드민과 클라이언트 서비스를 만들어온 프론트엔드 개발자입니다. 디자인 시스템 작업에서는 Claude Code 스킬(/ds-make, /ds-fix)을 디자인 시스템 규약과 연결하고, 결과를 사람이 확인하는 흐름을 만들었습니다.",
  email: "woojungyang1113@gmail.com",
  github: "https://github.com/woojungyang",
  resume: "/resume.pdf",
  report: "/report.pdf",
} as const;
