import s from "./dowhatCase.module.css";
import WorkflowDemo from "./WorkflowDemo";

const steps = [
  {
    number: "01",
    title: "기준을 시스템에 모읍니다",
    body: "사내 어드민용 React 디자인 시스템과 Storybook 문서로 컴포넌트 사용 기준을 정리했습니다.",
  },
  {
    number: "02",
    title: "반복 작업을 스킬로 잇습니다",
    body: "Claude Code 스킬 /ds-make와 /ds-fix를 화면 제작 흐름에 연결했습니다.",
  },
  {
    number: "03",
    title: "기준과 변경 범위를 확인합니다",
    body: "디자인 규약, 요청 범위, 타입을 확인하고 마지막 결과는 사람이 검토합니다.",
  },
];

const stack = [
  "React",
  "TypeScript",
  "Radix UI",
  "Storybook",
  "Vite",
  "Verdaccio",
  "ts-morph",
  "Claude Code",
];

export default function DowhatCase() {
  return (
    <main className={s.page}>
      <nav className={s.nav} aria-label="사례 페이지">
        <a href="/work/dowhat" className={s.back}>
          <span aria-hidden="true">←</span> 포트폴리오로 돌아가기
        </a>
        <span className={s.navLabel}>CASE 01 / DESIGN SYSTEM · AI</span>
      </nav>

      <article>
        <header className={s.hero}>
          <div className={s.heroCopy}>
            <p className={s.eyebrow}>DOWHAT DESIGN SYSTEM · 2025.10 —</p>
            <h1>화면을 만드는 기준을<br />AI 작업 흐름까지 연결했습니다.</h1>
            <p className={s.lede}>
              사내 어드민용 React 디자인 시스템을 만들고, Claude Code 스킬을 화면 제작과 규약 점검에 연결했습니다.
              반복되는 UI 작업에서도 같은 기준을 적용하고 확인할 수 있게 한 프로젝트입니다.
            </p>
            <div className={s.facts} aria-label="프로젝트 정보">
              <div><span>역할</span><strong>프론트엔드 개발</strong></div>
              <div><span>팀</span><strong>2명 · 기여도 80%</strong></div>
              <div><span>기간</span><strong>2025.10 — 진행 중</strong></div>
            </div>
          </div>
          <aside className={s.workflow} aria-label="AI 작업 흐름 예시">
            <div className={s.workflowTop}><span>AI WORKFLOW</span><i>● ● ●</i></div>
            <p><b>01</b><span>디자인 시스템 기준</span></p>
            <p><b>02</b><span>Claude Code 스킬</span></p>
            <p><b>03</b><span>규약 · 범위 · 타입 확인</span></p>
            <p className={s.workflowHuman}><b>↳</b><span>최종 판단은 사람의 리뷰로</span></p>
            <small>작업 흐름을 설명하는 도식</small>
          </aside>
        </header>

        <section className={s.challenge}>
          <p className={s.sectionLabel}>THE CHALLENGE</p>
          <h2>기준이 사람마다 다르게 기억되면,<br />같은 화면도 매번 다시 판단하게 됩니다.</h2>
          <p>
            컴포넌트를 만드는 데서 끝내지 않고, 사용 기준을 코드와 문서에 남기고 실제 작업에서도 꺼내 쓸 수 있게 하는 것이 과제였습니다.
          </p>
        </section>

        <section className={s.process} aria-labelledby="process-title">
          <div className={s.sectionHead}>
            <p className={s.sectionLabel}>HOW IT WORKS</p>
            <h2 id="process-title">규칙을 정하고, 실행에 연결하고, 확인합니다.</h2>
          </div>
          <ol className={s.steps}>
            {steps.map((step) => (
              <li key={step.number}>
                <span className={s.stepNumber}>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <WorkflowDemo />

        <section className={s.liveDemo} aria-labelledby="live-demo-title">
          <div className={s.liveDemoHeading}>
            <div>
              <p className={s.sectionLabel}>INTERACTIVE COMPONENT DEMO</p>
              <h2 id="live-demo-title">회원 관리 화면에서 컴포넌트를 직접 확인해보세요.</h2>
              <p>React · TypeScript · SCSS로 구성한 공개용 샘플입니다. 검색, 역할 필터, 페이지 이동, 초대 흐름을 체험할 수 있습니다.</p>
            </div>
            <a href="/design-system-v1/index.html" target="_blank" rel="noreferrer">전체 화면으로 열기 ↗</a>
          </div>
          <iframe
            className={s.liveDemoFrame}
            title="Fieldwork 디자인 시스템 회원 관리 데모"
            src="/design-system-v1/index.html"
            loading="lazy"
          />
          <p className={s.liveDemoNote}>화면의 이름과 이메일은 모두 체험용 샘플 데이터이며, 실제 초대는 발송되지 않습니다.</p>
        </section>

        <section className={s.ownership}>
          <div>
            <p className={s.sectionLabel}>MY CONTRIBUTION</p>
            <h2>AI가 반복 작업을 돕고,<br />저는 기준과 완료를 책임집니다.</h2>
          </div>
          <p>
            디자인 규약과 작업 흐름을 정리하고 스킬에 연결했습니다. 생성 결과는 규약과 타입 기준으로 살펴보고, 신뢰하기 어려운 경우에는 멈추도록 검토 단계를 남겼습니다.
          </p>
        </section>

        <footer className={s.footer}>
          <p className={s.sectionLabel}>STACK</p>
          <ul className={s.stack}>
            {stack.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <a href="/work/dowhat" className={s.backBottom}>포트폴리오로 돌아가기 <span aria-hidden="true">↗</span></a>
        </footer>
      </article>
    </main>
  );
}
