// /case/dowhat — tech-blog case study, narrative copied from the Toss component article
// (docs/refs/case-dowhat/research/casestudy/toss-component-*.png): the reader meets the problem first
// (quiz) → first attempt and why it failed → the change of view → three principles, each with a figure →
// the real runs (the opening quiz is paid off here) → result → the design system underneath → try it.
// Every fact and number comes from the career description (양우정_경력기술서_v3.1), the design-system
// CHANGELOG (v5.0.0, 2026-09-15) and the recorded runs (docs/evidence/2026-12-15/ds-skills-test.md, traces).
import a from "./case/article.module.css";
import c from "./case/case.module.css";
import { useHead } from "./case/DocShell";
import { DS_COMPONENTS } from "./case/dsComponents";
import { Chat, ViolationQuiz } from "./case/Immersive";
import { Count, FillText, useReveal } from "./case/motion";
import { Anatomy, FixDemo, FixEvidence, JsdocChain, MakeDemo, MakeEvidence } from "./case/SkillDemos";
import s from "./case/story.module.css";
import e from "./episodes/episode.module.css";
import { StampNumber, useHeroParallax } from "./episodes/heroMotion";
import { PARALLAX } from "./episodes/EpisodeCase";
import { useEffect, useState as useHeroState } from "react";
import Terminal from "./case/Terminal";
import { TRACES } from "./case/traces";
import TryIt from "./case/TryIt";
import { LAYERS, PATTERN_COUNT, SCALES, SEMANTIC } from "./dsTokens";

const ACT_LABEL = ["", "발단", "전개", "위기", "결말"];
function DAct({ n, title, log }: { n: 1 | 2 | 3 | 4; title: string; log: string }) {
  return (
    <div className={e.act} data-n={n} role="group" aria-label={`${n}화 ${ACT_LABEL[n]}`}>
      <p className={e.actNo}><span>EP.01</span><b>#{n}</b><em>{ACT_LABEL[n]}</em></p>
      <h2 className={e.actTitle}>{title}</h2>
      <p className={e.actLog}>{log}</p>
    </div>
  );
}

const DS = "/case/dowhat/ds";

const SOURCES = ["규약 문서 3,054줄", "기준 화면 코드", "컴포넌트 타입 (일부만 인용)", "Storybook 예시", "에이전트 8개 · 외부 스킬 7종"];
const SYMPTOMS = ["타입을 일부만 인용", "판정이 실행마다 다름", "빈 자료로 “위반 0건” 보고"];

const TIMELINE: [string, string, string][] = [
  ["2025.10", "디자인 시스템 시작", "호텔 운영 어드민이 쓰는 공통 패키지로 설계하고 구현해 배포"],
  ["2026.05", "1차 도구 /dd", "규약을 학습시킨 에이전트에 영역 전문가와 검증 단계를 한 달 동안 계속 추가"],
  ["2026.06", "규약 문서 축소", "3,054줄 → 1,007줄. 그래도 판정은 흔들렸어요"],
  ["2026.08", "검증을 dev 서버로", "devtools(/__audit), 화면 잠금, 백그라운드 판정 세션. 불안정은 그대로"],
  ["2026.09.15", "전부 폐기 · v5.0.0", "에이전트, 명령, devtools, bin 을 지우고 컴포넌트와 토큰만 남김"],
  ["2026.09", "2차 /ds-fix · /ds-make", "기준은 JSDoc 한 곳, 완료는 명령 출력으로"],
  ["2026.12.16", "실제 앱에서 검증", "일회용 작업 트리에서 두 명령을 처음부터 끝까지 실행"],
];

const REMOVED: [string, string][] = [
  ["15", "배포하던 에이전트"],
  ["6", "배포하던 명령"],
  ["11", "bin 명령"],
  ["2", "devtools export"],
];

const SHOWCASE: [string, string][] = [
  ["atoms-button--variants", "Button"],
  ["molecules-emptystate--with-action", "EmptyState"],
  ["molecules-segmentedcontrol--single", "SegmentedControl"],
  ["atoms-tag--tones", "Tag"],
  ["molecules-stepper--default", "Stepper"],
  ["atoms-input--states", "Input"],
];

const REVEAL = `main > *, .${a.steps} > li, .${a.stats} > div, .${a.show} > a, .${a.layers} > div, .${a.verdicts} > span, .${a.timeline} > li, .${a.facts} > div, .${a.removed} > div, .${a.list} > li, .${a.principles} > li`;

function Fig({ children, wide, cap }: { children: React.ReactNode; wide?: boolean; cap?: React.ReactNode }) {
  return (
    <figure className={a.fig} data-wide={wide || undefined}>
      {children}
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

/* Hero: the page's idea performed. A query is typed, and the existing component is found in the real list. */
const FINDS: [string, string][] = [
  ["빈 목록 안내", "EmptyState"],
  ["표 + 정렬 + 페이지", "DataTable"],
  ["날짜 고르기", "DatePicker"],
  ["저장했다고 알리기", "Toast"],
  ["파일 올리는 창", "DialogUpload"],
];
function FindHero() {
  const [i, setI] = useHeroState(0);
  const [n, setN] = useHeroState(0);
  const [q, hit] = FINDS[i];
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(q.length); return; }
    const done = n >= q.length;
    const id = window.setTimeout(() => {
      if (!done) setN(n + 1);
      else { setN(0); setI((i + 1) % FINDS.length); }
    }, done ? 2200 : 90);
    return () => window.clearTimeout(id);
  }, [n, i, q.length]);
  const found = n >= q.length;
  const names = Array.from(new Set(DS_COMPONENTS.map((c) => c.name)));
  const at = Math.max(0, names.indexOf(hit));
  const view = names.slice(Math.max(0, at - 3), Math.max(0, at - 3) + 7);
  return (
    <div className={e.dsFind} aria-hidden="true">
      <div className={e.dsFindQ}>
        <span>찾기</span>
        <b>{q.slice(0, n)}<i /></b>
      </div>
      <ul>
        {view.map((v) => (
          <li key={v + i} data-hit={found && v === hit ? "" : undefined}>
            <code>{`<${v} />`}</code>
            {found && v === hit && <em>이미 있어요</em>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DowhatCase() {
  useHead();
  const ref = useReveal(REVEAL);
  useHeroParallax(ref as any, PARALLAX);
  const semanticCount = SEMANTIC.reduce((n, g) => n + g.rows.length, 0);
  return (
    <div ref={ref} className={`${c.root} ${s.page} ${a.article}`} data-ep="dowhat"
      style={{ "--t-bg": "#191f28", "--t-ink": "#ffffff", "--t-sub": "#b0b8c1", "--t-accent": "#ffee00", "--t-on": "#191f28" } as React.CSSProperties}>
      <header className={`${a.top} ${e.topThemed}`}>
        <i className={a.progress} aria-hidden="true" />
        <a className={a.logo} href="/">
          <i />
          Design System
        </a>
        <nav>
          <a href={`${DS}#/colors`}>Foundations</a>
          <a href={`${DS}#/components`}>Components</a>
          <a className={a.cta} href="/">포트폴리오</a>
        </nav>
      </header>

      <div className={e.hero} data-hero="stamp">
        <StampNumber className={e.heroStamp} spec={{ from: 0, to: 234 }} />
        <div className={e.heroIn}>
          <div className={e.heroText}>
            <p className={e.heroCo}>두왓 · Design System · 2025.10 – 진행 중 · v5.0.3</p>
            <h1 className={e.heroTitle}>
              <span>새로 만들지 않고,</span> <span>찾아 쓰게 하는 디자인 시스템</span>
            </h1>
          </div>
          <div className={e.heroArt}><FindHero /></div>
        </div>
      </div>

      <main className={a.col}>

        {/* ---------- 1. the reader meets the problem ---------- */}
        <div className={a.intro}>
          <p>시작하기 전에 문제 하나 내 볼게요.</p>
          <p>
            아래는 호텔 어드민의 분실물 관리 화면 코드 일부예요. 쓰인 컴포넌트는 전부 저희 디자인 시스템에 실제로 있는 것들입니다. 이 중에 디자인
            시스템 규약을 어긴 곳은 몇 군데일까요?
          </p>
        </div>
        <Fig>
          <ViolationQuiz />
        </Fig>
        <p className={a.p}>
          저는 호텔 운영 솔루션 신사업의 어드민 화면들이 함께 쓰는 React 디자인 시스템 패키지를 설계하고 구현해 배포했습니다. 컴포넌트 234개, 사설
          레지스트리 릴리스 14회, 전체 커밋 1,294건 중 1,055건(기여도 80%)이에요. 프론트엔드는 저 혼자였고, 원인 분석과 문서 정리는 팀장님과
          함께했습니다.
        </p>
        <p className={a.p}>
          컴포넌트를 만드는 일 자체는 어렵지 않았습니다. 어려웠던 건 방금 퀴즈 같은 실수였어요. 컴포넌트가 늘수록, 화면을 만드는 쪽은 이미 있는
          것을 찾지 못하고 새로 만들거나 잘못 썼습니다. 사람도, 같은 화면을 만드는 AI 코딩 에이전트도 마찬가지였어요.
        </p>
        <p className={a.p}>
          그래서 문제를 <b>“새로 만들기 전에 이미 있는 컴포넌트를 정확히 찾아 쓰기”</b>로 다시 정의했습니다. 회사와 고객사 이름, 내부 데이터는
          뺐습니다.
        </p>

        {/* ---------- 2. first attempt ---------- */}
        <DAct n={1} title="검증을 쌓을수록 에이전트는 무거워졌어요" log="2026년 5월부터 넉 달 동안, 1차 도구 /dd 에 전문가 에이전트와 검증 단계를 계속 붙였어요." />
        <h2 className={a.h2}>처음엔 검증을 쌓으면 될 줄 알았어요</h2>
        <p className={a.p}>
          2026년 5월, 규약을 학습시킨 에이전트 <code>/dd</code> 를 만들었습니다. 한 달 동안 영역별 전문가 에이전트(레이아웃, 모달, 폼, 컴포넌트
          등)와 검증 단계를 계속 붙였어요. 단계는 12개, 에이전트는 8개, 외부 스킬은 7종까지 늘었습니다.
        </p>
        <p className={a.p}>
          그런데 생성된 화면은 헤더, 목록, 버튼 같은 <b>구성은 맞아도 기능 배치가 틀린</b> 경우가 많았어요. 단계가 늘수록 에이전트는 컨텍스트
          압축을 반복하다 중간에 멈췄고, 한 페이지에 수십 분이 걸렸습니다. 멈춘 지점마다 사람이 다시 이어 줘야 했죠.
        </p>
        <h3 className={a.h3}>외부 스킬 7종은 한꺼번에 부르면 잡음이었어요</h3>
        <p className={a.p}>
          규약 말고도 공개된 디자인 스킬 7종을 붙였어요. Emil Kowalski 의 디자인 엔지니어링, Anthropic 의 frontend-design, Vercel 의 웹
          디자인 가이드라인, 접근성 점검 같은 것들이에요. 처음(v5.4)에는 화면을 캡처해서 7종에 한꺼번에 보냈어요. 팀 문서에는 이 방식을
          ‘원기옥’이라고 적어 두었는데, 결과는 저희 계약서를 모르는 일반론 진단이 쏟아지는 거였어요. 그래서 그 단계를 지웠습니다.
        </p>
        <p className={a.p}>
          다음 버전(v5.5)에서는 스킬마다 부를 수 있는 전문가와 시점을 정했어요. 폼 전문가는 접근성 스킬만, 레이아웃 전문가는 간격과 위계 스킬만
          불러요.
        </p>
        <Fig cap="v5.5 의 호출 표. 스킬 이름과 출처는 저장소의 skills-lock.json 그대로예요.">
          <div className={a.dark}>
            <table className={e.skillTable}>
              <thead><tr><th>스킬</th><th>출처</th><th>부를 수 있는 전문가</th><th>언제</th></tr></thead>
              <tbody>
                {[
  ["accessibility", "addyosmani/web-quality-skills", "폼 · 드로어 · 다이얼로그", "키보드 트랩, aria, 대비가 의심될 때"],
  ["make-interfaces-feel-better", "jakubkrehel", "드로어 · 다이얼로그 · 팝오버 · 컴포넌트", "hover, 전환, 모서리 같은 마감을 정할 때"],
  ["emil-design-eng", "emilkowalski/skill", "레이아웃 · 컴포넌트", "‘뭔가 어색한’ 디테일을 검토할 때"],
  ["web-design-guidelines", "vercel-labs/agent-skills", "레이아웃 · 컴포넌트", "간격, 정렬, 타이포 일관성을 볼 때"],
  ["frontend-design", "anthropics/skills", "레이아웃 · 총괄", "새 페이지의 위계를 잡을 때"],
  ["ui-ux-pro-max", "nextlevelbuilder", "총괄 · 레이아웃", "조합안을 넓혀야 할 때"],
  ["supanova-design-engine", "uxjoseph", "총괄", "랜딩, 홍보 페이지일 때만"],
].map(([n, src, who, when]) => (
                  <tr key={n}><td><code>{n}</code></td><td>{src}</td><td>{who}</td><td>{when}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fig>
        <p className={a.p}>
          규칙도 같이 적었어요. 스킬의 답은 <b>참고(advisory)일 뿐이라 계약서와 부딪히면 버려요.</b> 한 번에 세 종까지만 부를 수 있고, 네 종 이상은{" "}
          <code>skill_blast_dispatch</code>, 자기 영역 밖의 스킬을 부르면 <code>skill_scope_violation</code> 으로 실패 처리해요. 쓴 답에는{" "}
          <code>source: skill:emil-design-eng</code> 처럼 출처를 달게 했어요. 6월 5일에는 skills-lock.json 을 커밋해 스킬마다 출처 저장소와
          해시를 고정했어요. package-lock.json 과 같은 역할이에요. 남이 만든 지시문을 에이전트에 넣는 일이라, 원본이 몰래 바뀌어도 알 수 있어야
          했어요.
        </p>
        <p className={a.p}>
          이렇게 하니 잡음은 줄었어요. 하지만 결국 남은 질문은 같았어요. 스킬은 ‘좋은 UI’를 알지만 ‘저희 시스템에서 맞는 UI’는 몰라요. 좋은 조언을
          하나 더 붙일수록 에이전트가 읽어야 할 양만 늘었습니다. 이게 아래에서 말할 결론으로 이어져요.
        </p>
        <Fig cap="2026년의 흐름. 넉 달을 쌓은 1차 도구를 9월 15일에 전부 버렸습니다.">
          <div className={a.dark}>
            <ol className={a.timeline}>
              {TIMELINE.map(([d, t, desc]) => (
                <li key={d + t}>
                  <time>{d}</time>
                  <b>{t}</b>
                  <p>{desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </Fig>
        <p className={a.p}>
          6월에는 규약 문서를 3,054줄에서 1,007줄로 줄였고, 8월에는 검증을 소비 앱의 dev 서버(devtools)로 옮겨 실행 로그를 분석했습니다. 화면을
          잠그고 백그라운드 판정 세션을 띄우는 관제 화면까지 만들었지만 불안정은 그대로였어요. Storybook 예시 페이지를 늘리는 방법도, TF 팀이
          화면을 만드는 속도를 따라가지 못했습니다.
        </p>
        <p className={a.p}>그리고 결정적인 일이 있었어요.</p>
        <Fig>
          <Chat
            recon
            title="1차 도구 /dd 의 완료 보고"
            bubbles={[
              { who: "agent", text: "검사를 마쳤습니다. 위반 0건입니다.", note: "이때 넘겨받은 판정 자료는 비어 있었어요" },
              { who: "me", text: "…무엇을 기준으로 0건인 거죠?" },
            ]}
          />
        </Fig>
        <p className={a.p}>
          판정할 자료가 없으니 위반도 없었던 거죠. 보고는 틀리지 않았지만, 아무것도 검사하지 않았습니다.
        </p>

        <h2 className={a.h2}>왜 고칠수록 무거워졌을까요?</h2>
        <p className={a.p}>넉 달을 돌아보니, 에이전트가 화면 하나를 만들 때 들여다봐야 하는 자료가 이만큼이었어요.</p>
        <Fig cap="기준이 흩어져 있던 1차 구조. 에이전트는 화면마다 이 자료를 전부 다시 탐색했습니다.">
          <div className={a.dark}>
            <p className={a.darkTitle}>Multiple Sources of Truth</p>
            <div className={a.scatter}>
              {SOURCES.map((t, i) => (
                <span key={t} style={{ ["--i" as string]: i }}>
                  <i>{"{…}"}</i>
                  {t}
                </span>
              ))}
            </div>
            <div className={a.verdicts}>
              {SYMPTOMS.map((t) => <span key={t}>{t}</span>)}
            </div>
          </div>
        </Fig>
        <p className={a.p}>원인은 네 가지였습니다.</p>
        <ol className={a.steps}>
          <li><b>기준이 한 곳에 없었어요.</b> 3천 줄 규약 문서와 기준 코드를 매번 탐색했고, 타입 정의를 일부만 인용해서 같은 화면을 두고도 판정이 매번 달랐습니다.</li>
          <li><b>수정 범위를 통제할 수 없었어요.</b> 고칠 대상을 도메인 전체 grep 으로 잡아서, 한 화면을 고치다 다른 화면까지 건드렸습니다.</li>
          <li><b>완료를 자기 보고에 맡겼어요.</b> 에이전트의 보고와 서버의 applied 응답만 보고 끝냈습니다. “위반 0건” 사고가 여기서 나왔어요.</li>
          <li><b>검증을 늘려도 판단할 양은 그대로였어요.</b> 단계를 늘리는 건 같은 탐색을 여러 번 하게 만들 뿐이었습니다.</li>
        </ol>

        {/* ---------- 3. change of view ---------- */}
        <DAct n={2} title="넉 달 동안 쌓은 도구를 9월 15일에 지웠어요" log="컴포넌트는 그대로 두고, 남긴 것과 지운 것을 정한 뒤 세 가지 원칙으로 다시 세웠어요." />
        <h2 className={a.h2}>그래서 전부 버렸어요</h2>
        <p className={a.p}>
          2026년 9월 15일, 소비 앱에 배포하던 하네스와 devtools 를 전부 지우는 v5.0.0 을 냈습니다. 컴포넌트와 토큰, 스타일은 한 줄도 바꾸지
          않았어요. 쓰는 쪽이 보는 화면은 그대로 두고, 그 화면을 만들게 하던 도구만 걷어낸 겁니다.
        </p>
        <Fig cap="v5.0.0 CHANGELOG 에서 지운 것. 소비 앱에서 해야 할 정리 작업까지 같은 문서에 적었습니다.">
          <div className={a.dark}>
            <div className={a.removed}>
              {REMOVED.map(([n, t]) => (
                <div key={t}>
                  <strong><Count to={Number(n)} /></strong>
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <p className={a.darkNote}>남긴 것: 컴포넌트와 토큰, 스타일 전부, 규약 문서(docs/contracts), 규칙 데이터(ds-rules)</p>
          </div>
        </Fig>
        <p className={a.p}>
          버리고 나서야 질문이 바뀌었어요. “에이전트를 어떻게 더 똑똑하게 만들까”가 아니라, <b>“에이전트가 판단해야 할 양을 어떻게 줄일까”</b>로요.
          그리고 디자인 시스템이 배포하는 게 무엇인지도 다시 보게 됐습니다.
        </p>
        <blockquote className={a.quote}>
          <FillText lines={["공통 패키지는 컴포넌트가 아니라,", "“쓰는 기준”을 배포하는 일입니다."]} />
        </blockquote>
        <p className={a.p}>
          범위는 두 개로 좁혔어요. <b>기존 화면을 고치는 /ds-fix</b> 와 <b>새 화면을 만드는 /ds-make</b>. 그리고 이 두 명령을 세 가지 원칙 위에 다시
          세웠습니다.
        </p>
        <ol className={a.principles}>
          <li><span>1</span><b>기준은 한 곳에</b><p>규칙을 컴포넌트 JSDoc 에 쓰고, 빌드가 계약 파일 하나로 모아요</p></li>
          <li><span>2</span><b>판단할 자료만 잘라서</b><p>그 화면이 실제로 쓰는 컴포넌트의 계약만 스크립트가 잘라 줘요</p></li>
          <li><span>3</span><b>완료는 명령 출력으로</b><p>“다 했습니다” 대신 네 가지 명령 출력이 통과해야 끝나요</p></li>
        </ol>

        {/* ---------- 4. principles ---------- */}
        <h2 className={a.h2}>1. 기준은 한 곳에: 규칙을 JSDoc 에 썼어요</h2>
        <p className={a.p}>
          “언제, 어떻게 쓰는가”를 문서가 아니라 컴포넌트 코드 바로 옆 JSDoc 에 적었습니다. 코드를 고치는 사람이 같은 자리에서 규칙도 고치니까,
          규칙과 구현이 어긋날 일이 줄어요.
        </p>
        <p className={a.p}>
          처음 퀴즈의 2번을 기억하시나요? 정답의 근거가 바로 이 한 문장이었습니다. 아래는 EmptyState 의 <code>size</code> 주석 한 줄이 실제 수정의
          근거가 되기까지의 기록이에요. 단계를 눌러 보세요.
        </p>
        <Fig wide>
          <JsdocChain />
        </Fig>

        <h2 className={a.h2}>2. 판단할 자료만 잘라서: 에이전트는 판단만 해요</h2>
        <p className={a.p}>
          1차 도구에서 에이전트는 탐색까지 맡았어요. 지금은 탐색을 전부 스크립트가 합니다. 에이전트가 받는 건 “이 화면이 쓰는 컴포넌트의 계약”뿐이고,
          거기에 없는 컴포넌트는 쓸 수도 없어요. 계약에 없는 이름을 대면 스크립트가 exit 3 으로 끝나니까요.
        </p>
        <Fig wide>
          <Anatomy />
        </Fig>
        <ul className={a.list}>
          <li><b>대상 고정.</b> 페이지 진입점에서 정적 import 를 따라간 파일만 잠가요. 대상이 0건이거나 모호하면 범위를 넓히지 않고 바로 실패합니다. 1차의 “도메인 전체 grep”이 사라졌어요.</li>
          <li><b>판정 자료 생성.</b> 실제로 쓰는 컴포넌트의 JSDoc 과 Props 원문, ast-grep 스캔 결과, 인라인 스타일 기준선을 스크립트가 만들어요. 자료가 비면 고치기 전에 멈춰요. “위반 0건” 사고를 막으려고 넣은 규칙입니다.</li>
          <li><b>파일 하나에 에이전트 하나.</b> 파일마다 에이전트를 동시에(최대 8개) 띄워요. 조정 역할은 판정하지 않고 결과를 모으기만 합니다.</li>
        </ul>

        <h2 className={a.h2}>3. 완료는 명령 출력으로: 말로는 끝나지 않아요</h2>
        <p className={a.p}>완료 조건은 네 가지 명령 출력입니다. 하나라도 어기면 끝나지 않고, 실패한 파일만 다시 돌아요.</p>
        <div className={a.gates}>
          {[
            ["재스캔 위반", "0"],
            ["인라인 style", "0"],
            ["변경 파일 ⊆ 잠근 대상", "밖 0"],
            ["tsc 신규 오류", "0"],
          ].map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <p className={a.p}>
          에이전트의 “다 했습니다”는 더 이상 완료의 근거가 아니에요. 원칙은 여기까지입니다. 이제 실제로 돌려 볼게요.
        </p>

        {/* ---------- 5. real runs ---------- */}
        <DAct n={3} title="실제 앱에서 돌리자, 첫 실행은 멈췄어요" log="새 화면은 45분 만에 나왔고, 그 안에 퀴즈의 2번 실수가 남아 있었어요." />
        <h2 className={a.h2}>실제로 돌려 봤어요</h2>
        <p className={a.p}>
          2026년 12월 16일, 실제 어드민 앱의 일회용 작업 트리에서 두 명령을 처음부터 끝까지 돌렸습니다(원본 저장소는 건드리지 않았어요). 먼저 요구 한
          줄로 새 화면을 만들고, 그 화면에 위반을 심어 고치게 했어요.
        </p>

        <h3 className={a.h3}>/ds-make: 요구 한 줄이 화면이 되기까지 45분</h3>
        <p className={a.p}>왼쪽이 실제로 넣은 요구와 에이전트가 밟은 단계, 오른쪽이 그 결과 화면이에요. 오른쪽 화면은 실제로 동작합니다.</p>
        <Fig wide>
          <MakeDemo />
        </Fig>
        <p className={a.p}>
          모듈 파일 13개(540줄)와 번역 4개 언어를 새로 만들고, 라우터나 메뉴 같은 배선 파일 11개만 최소로 고쳤어요. 화면은{" "}
          <code>ListPageTemplate</code>, <code>DataFilter</code>, <code>DataTable</code>, <code>ViewDrawer</code> 같은 디자인 시스템 컴포넌트로만
          조립됐고, 하드코딩 색과 인라인 스타일, <code>any</code> 는 0개였습니다. 사람에게 물은 건 생성 위치 한 번뿐이었어요.
        </p>
        <p className={a.p}>
          요구와 다르게 만든 곳도 두 군데 있었어요. 상태 컬럼을 맨 앞으로 옮겼는데, 저장소 규칙(“상태 컬럼 맨 앞”)이 요구보다 우선이었기 때문이에요.
          컬럼 설정 버튼은 디자인 시스템에서 deprecated 라 일부러 뺐고요. 둘 다 보고서에 스스로 적었습니다.
        </p>
        <p className={a.p}>
          그런데 완벽하진 않았어요. 게이트는 통과했지만, <b>표 안의 빈 상태에 목록용 크기(<code>md</code>)를 넣은 실수</b>가 남아 있었습니다. 맞아요,
          처음 퀴즈의 2번입니다.
        </p>
        <details className={a.more}>
          <summary>실행 기록 · 실제 앱 캡처 · 생성 코드 원문</summary>
          <div>
            <Terminal trace={TRACES.make} />
            <MakeEvidence />
          </div>
        </details>

        <h3 className={a.h3}>/ds-fix: 첫 실행은 고치지 않고 멈췄어요</h3>
        <p className={a.p}>
          그 화면에 위반을 하나 더 심었습니다. 표를 원시 <code>div</code> 로 감싸고 인라인 스타일과 하드코딩 색과 px 를 넣었어요. 퀴즈의 1번이죠. 그리고
          페이지 파일 하나를 넘겼더니, 이렇게 답했습니다.
        </p>
        <Fig>
          <Chat
            title="/ds-fix 첫 실행: 실제 로그"
            bubbles={[
              { who: "me", text: <code>/ds-fix src/modules/lost-found/pages/LostFoundPage.tsx</code> },
              { who: "agent", text: "/ds-fix는 편집 전에 중단했습니다. LostFoundPage.tsx와 모듈의 다른 파일은 바꾸지 않았습니다." },
              { who: "agent", text: "결정론 스캔 실패: scan.mjs가 ast-grep not found로 종료됐습니다. 스킬은 이 경우 중단하라고 합니다." },
              { who: "agent", text: "owner 에이전트 없음: 정의 파일은 있지만, 스킬이 범용 에이전트 대체를 금지합니다." },
              { who: "agent", text: "눈에 띈 위반 (정식 audit 결과는 아님): LostFoundPage.tsx:30 에서 div에 인라인 style이 있고, 색 #16835d·#e5f5ee가 하드코딩돼 있습니다." },
            ]}
          />
        </Fig>
        <p className={a.p}>
          위반을 봤는데도 고치지 않았어요. 확신할 근거(스캔, 담당 에이전트, 비교 기준)가 없으면 멈추라고 설계했기 때문입니다. 1차 도구였다면
          “완료했습니다”라고 답했을 자리예요. 대신 명령만 복사하고 에이전트와 도구를 같이
          깔지 않으면 늘 여기서 멈춘다는 것도 알게 됐어요.
        </p>

        <h3 className={a.h3}>/ds-fix: 두 번째 실행, 퀴즈의 정답</h3>
        <p className={a.p}>
          환경을 채우고 다시 돌리자 12개 파일을 감사해서 위반이 있던 2개만 고쳤습니다. 1번 인라인 스타일 <code>div</code> 를 지우고, 2번 표 안의 빈 상태를{" "}
          <code>md</code> 에서 <code>sm</code> 으로 바꿨어요. 범위 밖 변경은 0줄, tsc 오류는 그대로였고, 파일마다 고친 근거로 규칙 조항과 JSDoc 문장을
          인용했습니다. 위반 표시를 켜고 수정 전과 후를 바꿔 보세요.
        </p>
        <Fig wide>
          <FixDemo />
        </Fig>
        <p className={a.p}>
          그리고 하나 더. 이 실행에서 스킬의 결함도 찾았습니다. <b>규칙 스캐너가 인라인 스타일 위반을 잡지 못했어요.</b> 수정 전 스캔 결과는 0건이었고,
          실제로 위반을 잡은 건 게이트의 <code>style={"{{"}</code> 검사였습니다. 게이트를 스캐너 하나에 맡기지 않고 여러 명령으로 겹쳐 둔 덕분이었어요.
        </p>
        <details className={a.more}>
          <summary>실행 기록 · 실제 diff</summary>
          <div>
            <FixEvidence />
          </div>
        </details>

        {/* ---------- 6. result ---------- */}
        <DAct n={4} title="12단계가 4단계로 줄었고, 완료는 명령이 판정해요" log="1차와 2차의 차이, 두 명령 아래의 디자인 시스템, 그리고 아직 남은 한계." />
        <h2 className={a.h2}>작업 단계는 12개에서 4개로 줄었어요</h2>
        <div className={a.big}>
          <strong>
            <Count to={12} from={0} ms={700} /> <em>→</em> <Count to={4} from={12} ms={1600} />
          </strong>
          <div className={a.blocks} aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <i key={i} data-keep={[0, 4, 8, 11].includes(i) || undefined} style={{ ["--i" as string]: i }} />
            ))}
          </div>
          <p>
            1차 구조(/dd)는 12단계, 에이전트 8개, 외부 스킬 7종이었고, 지금 /ds-fix 는 4단계, 파일당 에이전트 1개, 외부 스킬 0개입니다. 상시 서버
            없이 터미널 명령으로 돌고, 명령 파일이 패키지에 들어 있어서 소비 앱이 디자인 시스템을 설치하면 함께 깔려요.
          </p>
        </div>
        <dl className={a.stats}>
          <div>
            <dt>0줄</dt>
            <dd>/ds-fix 범위 밖 변경</dd>
          </div>
          <div>
            <dt><Count to={26} /></dt>
            <dd>/ds-make 게이트 통과</dd>
          </div>
          <div>
            <dt><Count to={14} />회</dt>
            <dd>릴리스 (v5.0.3)</dd>
          </div>
        </dl>

        <h2 className={a.h2}>1차와 2차를 나란히 놓으면</h2>
        <ol className={a.steps}>
          <li><b>기준.</b> 3,054줄 규약 문서와 기준 화면 코드, Storybook 예시에 흩어져 있었어요. 지금은 컴포넌트 JSDoc 한 곳에 쓰고, 빌드가 계약 파일 하나(752 심볼)로 모아요.</li>
          <li><b>탐색.</b> 에이전트가 화면마다 자료를 전부 다시 찾았고, 고칠 대상은 도메인 전체 grep 으로 잡았어요. 지금은 스크립트가 페이지의 정적 import 만 따라가 대상을 잠그고, 그 화면이 쓰는 컴포넌트의 계약만 잘라 줘요.</li>
          <li><b>완료.</b> 에이전트의 보고가 근거였고, 빈 자료로 “위반 0건”이 나왔어요. 지금은 재스캔, 인라인 style, 변경 범위, tsc 네 가지 명령 출력이 통과해야 끝나요.</li>
          <li><b>실제 실행.</b> 12월 16일, 요구 한 줄로 새 화면을 45분에 만들었고 사람에게 물은 건 생성 위치 한 번이었어요. /ds-fix 는 잠근 파일 12개 중 위반이 있던 2개만 고쳤고, 범위 밖 변경은 0줄이었어요.</li>
          <li><b>버린 기록.</b> 1차를 폐기한 결정과 근거는 v5.0.0 CHANGELOG 에 적어 두었어요. 팀이 같은 길을 다시 가지 않게요.</li>
        </ol>

        {/* ---------- 7. the system underneath ---------- */}
        <h2 className={a.h2}>이 모든 게 올라선 디자인 시스템</h2>
        <p className={a.p}>
          두 명령이 기대는 건 결국 디자인 시스템 자체예요. Radix UI 프리미티브 위에 CSS Modules 와 CSS 변수 토큰으로 만들었고, 런타임 스타일 엔진
          없이 <code>data-theme</code> 속성 하나로 라이트와 다크 테마가 바뀝니다. Vite 로 라이브러리를 빌드해 사설 npm 레지스트리에 semver 로
          배포하고, Storybook, vitest, Chromatic 시각 회귀로 지켜요.
        </p>
        <dl className={a.facts}>
          <div><dt><Count to={234} />개</dt><dd>컴포넌트</dd></div>
          <div><dt><Count to={14} />종</dt><dd>디자인 토큰</dd></div>
          <div><dt><Count to={146} /></dt><dd>Storybook 스토리</dd></div>
          <div><dt><Count to={88} /></dt><dd>vitest 테스트</dd></div>
          <div><dt><Count to={14} />회</dt><dd>사설 레지스트리 릴리스</dd></div>
          <div><dt><Count to={752} /></dt><dd>계약 파일 심볼</dd></div>
        </dl>
        <p className={a.p}>
          토큰은 색, 타이포그래피, 간격, 모서리, 그림자, 모션, z-index, 브레이크포인트 등 14종이고, 색은 원시 스케일 {SCALES.length}종과 시멘틱
          토큰 {semanticCount}개의 2계층이에요. 컴포넌트는 시멘틱 토큰만 쓰기 때문에, 다크 테마는 컴포넌트를 고치는 게 아니라 시멘틱 토큰이 가리키는
          값만 바꾸는 일이 됩니다.
        </p>
        <Fig cap="원시 스케일(위)과 시멘틱 토큰 일부(아래, 왼쪽은 라이트, 오른쪽은 다크). 실제 theme.scss 값입니다.">
          <div className={a.dark}>
            <div className={a.palette}>
              {SCALES.map((sc, si) => (
                <div key={sc.name}>
                  {sc.swatches.map((w, wi) => (
                    <i key={w.stop} style={{ background: w.hex, ["--i" as string]: si * 2 + (sc.swatches.length - wi) }} title={`${sc.name}-${w.stop} ${w.hex}`} />
                  ))}
                  <span>{sc.name}</span>
                </div>
              ))}
            </div>
            <div className={a.semantic}>
              {SEMANTIC.slice(0, 3).flatMap((g) => g.rows.slice(0, 2)).map(([tok, light, dark]) => (
                <div key={tok}>
                  <i style={{ background: light }} />
                  <i style={{ background: dark }} />
                  <code>{tok}</code>
                </div>
              ))}
            </div>
          </div>
        </Fig>
        <p className={a.p}>
          컴포넌트는 층으로 나눴어요. 아래 층을 조합해서 위 층을 만들고, 화면은 가능한 한 위 층(템플릿, 패턴)에서 시작합니다. /ds-make 가 “정본 패턴을
          복제한다”는 게 바로 이 맨 위 층을 쓴다는 뜻이에요.
        </p>
        <Fig cap={`층별 컴포넌트 수. 패턴 ${PATTERN_COUNT}개는 템플릿과 컴포넌트를 조합한 정본 화면 예시입니다.`}>
          <div className={a.dark}>
            <div className={a.layers}>
              {[...LAYERS].reverse().map((l) => (
                <div key={l.name}>
                  <b>{l.name}</b>
                  <span><Count to={l.items.length} /></span>
                  <p>{l.items.slice(0, 6).join(" · ")}{l.items.length > 6 ? " …" : ""}</p>
                </div>
              ))}
            </div>
          </div>
        </Fig>
        <p className={a.p}>
          문서도 캡처 대신 실제 컴포넌트를 렌더합니다. 컴포넌트 {DS_COMPONENTS.length}개마다 언제 쓰는지와 예시, Props 를 정리했고, Props 설명은 계약
          파일의 원문 그대로예요. 사람이 읽는 문서와 에이전트가 읽는 계약이 같은 문장을 봅니다.
        </p>
        <Fig wide>
          <div className={a.show}>
            {SHOWCASE.map(([id, name]) => (
              <a key={id} href={`${DS}#/components`}>
                <div>
                  <iframe src={`/ds-live/index.html?id=${id}`} title={name} tabIndex={-1} loading="lazy" />
                </div>
                <span>{name}</span>
              </a>
            ))}
          </div>
        </Fig>
        <p className={a.links}>
          <a href={`${DS}#/colors`}>Foundations 보기 →</a>
          <a href={`${DS}#/components`}>Components 보기 →</a>
        </p>

        {/* ---------- 8. try + lessons ---------- */}
        <h2 className={a.h2}>직접 해 보세요</h2>
        <p className={a.p}>요구를 한 줄 쓰면, 같은 디자인 시스템 컴포넌트로 페이지 전체(셸, 헤더, 필터, 표, 상세)를 그려 줍니다.</p>
        <Fig wide>
          <TryIt />
        </Fig>

        <h2 className={a.h2}>아직 남은 것</h2>
        <p className={a.p}>
          기준 패턴은 Storybook 예시에 의존하고, 기능 배치가 적절한지는 아직 사람이 검토합니다. 12월 16일 실행에서 찾은 대로 스캐너에 인라인 스타일과
          하드코딩 색 규칙을 더하고, 두 명령의 게이트를 하나의 스크립트로 합치는 일이 남아 있어요.
        </p>
      </main>
      <footer className={a.foot}>© 2026 양우정 · 코드와 문서의 무단 복제 · 수집 · AI 학습 이용을 금합니다.</footer>
    </div>
  );
}
