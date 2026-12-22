// /case/dowhat — the project case study as one scroll (layout after a real design-system case
// study: headline → live hero → meta strip → who → outcomes → story → AI skills → docs links).
// The design-system docs (colors, tokens, every component) live at /case/dowhat/ds.
// Facts and numbers come only from the career description and the recorded test runs.
import { useEffect, useState } from "react";
import c from "./case/case.module.css";
import { useHead } from "./case/DocShell";
import { DS_COMPONENTS } from "./case/dsComponents";
import { Anatomy, FixDemo, FixEvidence, JsdocChain, LOST_FOUND, MakeDemo, MakeEvidence, liveSrc } from "./case/SkillDemos";
import Terminal from "./case/Terminal";
import { TRACES } from "./case/traces";
import TryIt from "./case/TryIt";
import s from "./case/story.module.css";
import { SCALES } from "./dsTokens";

const DS = "/case/dowhat/ds";
const heroSrc = liveSrc(LOST_FOUND);

const META: [string, string][] = [
  ["역할", "설계 · 구현 · 배포 단독, 기여 80%"],
  ["기간", "2025.10 – 진행 중 · v5.0.3, 릴리스 14회"],
  ["쓰는 곳", "호텔 운영 솔루션 신사업의 어드민 화면들"],
  ["구조", "Radix 프리미티브 + CSS Modules + 토큰 2계층"],
  ["스택", "React · TypeScript · Storybook · Vitest"],
  ["AI", "Claude Code 스킬 /ds-make · /ds-fix"],
];

const TILES: [string, string, string][] = [
  ["12 → 4", "작업 단계", "1차 구조(/dd)와 지금 구조(/ds-make · /ds-fix)의 단계 수."],
  ["234", "컴포넌트", "토큰 14종, Storybook 146 스토리, 테스트 88개와 함께 패키지로 배포."],
  ["0줄", "범위 밖 변경", "/ds-fix 실제 실행. 12개 파일 중 위반이 있던 2개만 고쳤습니다."],
  ["26", "게이트 통과", "/ds-make 실제 실행. 새 파일 17개, 규칙 스캔 0건, 인라인 style 0."],
];

type SkillTab = "make" | "fix" | "try";

// old doc-style links (#/ds-make, #/ds-fix, #/try, #/skills) land on the skills block
const hashTab = (): SkillTab | null => {
  const h = window.location.hash;
  return /try/.test(h) ? "try" : /ds-fix/.test(h) ? "fix" : /ds-make|skills/.test(h) ? "make" : null;
};

function Skills() {
  const [tab, setTab] = useState<SkillTab>(() => hashTab() ?? "make");
  useEffect(() => {
    if (hashTab()) document.getElementById("skills")?.scrollIntoView();
  }, []);
  return (
    <section className={s.block} id="skills">
      <p className={s.label}>AI 스킬</p>
      <h2 className={s.h2}>규칙을 지켰는지는 명령 출력이 판정합니다</h2>
      <p className={s.p}>
        /ds-make 와 /ds-fix 는 디자인 시스템 패키지에 함께 들어 있는 Claude Code 명령입니다. 둘 다 화면이 쓰는 컴포넌트의 JSDoc 원문만
        잘라 에이전트에게 주고, 재스캔 0 · 인라인 style 0 · 변경 범위 ⊆ 대상 · tsc 신규 에러 0 일 때만 끝납니다. 아래는 2026-12-16 실제
        실행 기록입니다.
      </p>
      <div className={s.tabs} role="tablist" aria-label="AI 스킬">
        {(
          [
            ["make", "/ds-make", "새 화면 만들기"],
            ["fix", "/ds-fix", "기존 화면 고치기"],
            ["try", "직접 해 보기", "한 줄로 화면 그리기"],
          ] as [SkillTab, string, string][]
        ).map(([k, name, sub]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>
            <b>{name}</b>
            <span>{sub}</span>
          </button>
        ))}
      </div>

      {tab === "make" && (
        <div className={s.tabBody}>
          <MakeDemo />
          <details className={s.more}>
            <summary>실행 기록 · 실제 앱 캡처 · 생성 코드 원문 보기</summary>
            <div className={s.moreBody}>
              <Terminal trace={TRACES.make} />
              <MakeEvidence />
            </div>
          </details>
        </div>
      )}
      {tab === "fix" && (
        <div className={s.tabBody}>
          <FixDemo />
          <details className={s.more}>
            <summary>실행 기록 · 실제 diff 보기</summary>
            <div className={s.moreBody}>
              <FixEvidence />
            </div>
          </details>
        </div>
      )}
      {tab === "try" && (
        <div className={s.tabBody}>
          <TryIt />
        </div>
      )}
    </section>
  );
}

export default function DowhatCase() {
  useHead();
  return (
    <div className={`${c.root} ${s.page}`}>
      <header className={s.bar}>
        <div>
          <b className={s.barName}>Dowhat <span className={s.long}>Design System</span><span className={s.short}>DS</span></b>
          <span className={s.barCrumb}>CASE STUDY · 사내 디자인 시스템 · AI 스킬</span>
        </div>
        <nav className={s.barNav}>
          <a className={s.ghost} href="/">← 포트폴리오</a>
          <a className={s.cta} href={`${DS}#/components`}><span className={s.long}>디자인 시스템 </span>문서 →</a>
        </nav>
      </header>

      <main className={s.main}>
        <div className={s.kicker}>
          <span className={s.mono}>01 / 01</span>
          <span className={s.tag}>Internal Design System · Hotel Operations SaaS</span>
        </div>
        <p className={s.eyebrow}>DOWHAT DESIGN SYSTEM</p>
        <h1 className={s.h1}>
          새로 만들지 않고,
          <br />
          <mark>찾아 쓰게</mark> 하는 디자인 시스템
        </h1>
        <p className={s.lead}>
          호텔 운영 솔루션 신사업의 어드민 화면들이 함께 쓰는 React 디자인 시스템을 혼자 설계하고 배포했습니다. 컴포넌트가 늘수록 화면을 만드는
          쪽이 이미 있는 것을 못 찾고 새로 만드는 문제가 생겼고, 그래서 컴포넌트를 “찾아 쓰게” 하는 AI 스킬까지 만들었습니다.
        </p>

        <figure className={s.hero}>
          <div className={s.heroScroll}>
            <iframe src={heroSrc} title="디자인 시스템 컴포넌트로 그린 분실물 관리 화면 (실제 동작)" />
          </div>
          <figcaption>
            <span className={s.dot} />
            <span>
              실제 디자인 시스템 컴포넌트가 이 페이지 안에서 동작합니다. 필터를 바꾸거나 행을 눌러 보세요.
              <span className={s.short}> 옆으로 밀면 나머지 열이 보입니다.</span>
            </span>
          </figcaption>
        </figure>

        <p className={s.note}>회사 · 고객사 이름과 내부 데이터는 뺐습니다</p>
        <dl className={s.meta}>
          {META.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        <section className={s.block}>
          <p className={s.label}>문제</p>
          <h2 className={s.h2}>컴포넌트는 늘었는데, 아무도 못 찾았습니다</h2>
          <p className={s.p}>
            디자인 시스템을 배포하자 컴포넌트는 늘었지만, 화면을 만드는 쪽은 어떤 상황에 어떤 컴포넌트를 써야 하는지 몰랐습니다. 기존
            컴포넌트를 찾지 못해 새로 만들거나 잘못 쓰는 일이 반복됐습니다.
          </p>
          <ul className={s.arrows}>
            <li><b>1차 시도 — 검증 단계 늘리기 (5~8월)</b>: 규약을 학습시킨 에이전트 /dd 에 전문가 에이전트와 검증 단계를 계속 붙여 12단계 · 에이전트 8개 · 외부 스킬 7종까지 늘었습니다. 구성은 맞아도 기능 배치가 틀렸고, 단계가 늘수록 에이전트가 멈췄습니다.</li>
            <li><b>기준이 한 곳에 없었다</b>: 3,054줄 문서와 기준 코드를 매번 탐색했고, 타입을 일부만 인용해 판정이 매번 달랐습니다.</li>
            <li><b>완료를 자기 보고에 맡겼다</b>: 빈 판정 자료를 받고도 “위반 0건”으로 보고한 일이 있었습니다.</li>
          </ul>
        </section>

        <section className={s.block}>
          <p className={s.label}>해결</p>
          <h2 className={s.h2}>기준은 한 곳에, 완료는 명령 출력으로</h2>
          <p className={s.p}>
            1차 구조를 전부 버리고(v5.0.0), 문제를 “새로 만들기 전에 이미 있는 컴포넌트를 정확히 찾아 쓰기”로 다시 정의했습니다.
          </p>
          <p className={s.p}>
            규칙은 별도 문서가 아니라 컴포넌트 JSDoc 에 씁니다. 빌드가 그 원문을 기계가 읽는 계약 파일로 모으고, 스킬은 화면이 쓰는
            컴포넌트의 계약만 잘라 에이전트에게 줍니다. 아래는 EmptyState 의 <code>size</code> 설명 한 문장이 실제 수정 한 줄이 되기까지의
            원문입니다.
          </p>
          <JsdocChain />
        </section>

        <section className={s.block}>
          <p className={s.label}>스킬 구조</p>
          <h2 className={s.h2}>명령 2개, 에이전트 1개, 스크립트 5개</h2>
          <p className={s.p}>
            판단이 필요한 일(감사, 수정)만 에이전트가 하고, 대상 잠금 · 계약 회수 · 스캔 · 완료 판정은 스크립트가 결정론적으로 합니다. 서버도
            상시 프로세스도 없이 터미널 명령으로 돕니다.
          </p>
          <Anatomy />
        </section>

        <Skills />

        <section className={s.block}>
          <p className={s.label}>결과</p>
          <h2 className={s.h2}>단계는 12개에서 4개로, 완료는 자기 보고에서 명령 출력으로</h2>
          <p className={s.p}>숫자는 경력 기록과 2026-12-16 실제 실행 결과에서 가져왔습니다.</p>
          <div className={s.tiles}>
            {TILES.map(([n, k, d]) => (
              <div key={k}>
                <strong>{n}</strong>
                <span>{k}</span>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={s.block}>
          <p className={s.label}>디자인 시스템 문서</p>
          <h2 className={s.h2}>토큰과 컴포넌트 {DS_COMPONENTS.length}개를 실제로 렌더해 정리했습니다</h2>
          <div className={s.docs}>
            <a href={`${DS}#/colors`}>
              <div className={s.docArt}>
                <div className={s.swatches}>
                  {SCALES.map((sc) => (
                    <span key={sc.name}>
                      {sc.swatches.filter((_, i) => i % 2 === 1).map((w) => (
                        <i key={w.hex} style={{ background: w.hex }} />
                      ))}
                    </span>
                  ))}
                </div>
              </div>
              <b>Foundations →</b>
              <span>원시 스케일과 시멘틱 토큰, 간격 · 모서리 · 그림자</span>
            </a>
            <a href={`${DS}#/components`}>
              <div className={s.docArt}>
                <iframe src="/ds-live/index.html?id=atoms-button--variants" title="Button" tabIndex={-1} loading="lazy" />
              </div>
              <b>Components →</b>
              <span>컴포넌트마다 가이드 · 실제 예시 · Props</span>
            </a>
          </div>
        </section>

        <section className={s.block}>
          <p className={s.label}>배운 점</p>
          <ul className={s.arrows}>
            <li>공통 패키지는 컴포넌트가 아니라 <b>“쓰는 기준”</b>을 배포하는 일입니다.</li>
            <li>규약 준수는 리뷰어의 판단이 아니라 <b>명령 출력</b>(스캔 잔존, tsc, diff 범위)으로 검증해야 믿을 수 있습니다.</li>
            <li>탐색을 맡기기보다 판단에 필요한 자료를 <b>결정론적으로 잘라 주는 편</b>이 검증 단계를 늘리는 것보다 효과적이었습니다.</li>
          </ul>
          <p className={s.fine}>남은 한계: 기준 패턴은 Storybook 예시에 의존하고, 기능 배치가 적절한지는 사람이 검토합니다.</p>
        </section>
      </main>
      <footer className={s.foot}>© 2026 양우정 · 코드와 문서의 무단 복제 · 수집 · AI 학습 이용을 금합니다.</footer>
    </div>
  );
}
