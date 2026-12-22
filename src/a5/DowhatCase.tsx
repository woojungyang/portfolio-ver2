// /case/dowhat — tech-blog case study copying the structure of the Toss tech articles picked in
// docs/refs/case-dowhat/research/casestudy/NOTES.md §4.
// Every fact and number comes from the career description (양우정_경력기술서_v3.1), the design-system
// CHANGELOG (v5.0.0, 2026-09-15) and the recorded runs (docs/evidence/2026-12-15/ds-skills-test.md, traces).
import a from "./case/article.module.css";
import c from "./case/case.module.css";
import { useHead } from "./case/DocShell";
import { DS_COMPONENTS } from "./case/dsComponents";
import { Chat, ViolationQuiz } from "./case/Immersive";
import { Count, FillText, useReveal } from "./case/motion";
import { Anatomy, FixDemo, FixEvidence, JsdocChain, LOST_FOUND, MakeDemo, MakeEvidence, liveSrc } from "./case/SkillDemos";
import s from "./case/story.module.css";
import Terminal from "./case/Terminal";
import { TRACES } from "./case/traces";
import TryIt from "./case/TryIt";
import { LAYERS, PATTERN_COUNT, SCALES, SEMANTIC } from "./dsTokens";

const DS = "/case/dowhat/ds";

const SOURCES = ["규약 문서 3,054줄", "기준 화면 코드", "컴포넌트 타입 (일부만 인용)", "Storybook 예시", "에이전트 8개 · 외부 스킬 7종"];
const SYMPTOMS = ["타입을 일부만 인용", "판정이 실행마다 다름", "빈 자료로 “위반 0건” 보고"];

const TIMELINE: [string, string, string][] = [
  ["2025.10", "디자인 시스템 시작", "호텔 운영 어드민이 쓰는 공통 패키지로 설계 · 구현 · 배포"],
  ["2026.05", "1차 도구 /dd", "규약을 학습시킨 에이전트에 영역 전문가 · 검증 단계를 한 달 동안 계속 추가"],
  ["2026.06", "규약 문서 축소", "3,054줄 → 1,007줄. 그래도 판정은 흔들렸어요"],
  ["2026.08", "검증을 dev 서버로", "devtools(/__audit) · 화면 잠금 · 백그라운드 판정 세션. 불안정은 그대로"],
  ["2026.09.15", "전부 폐기 · v5.0.0", "에이전트 · 명령 · devtools · bin 을 지우고 컴포넌트와 토큰만 남김"],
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

const REVEAL = `main > *, .${a.steps} > li, .${a.stats} > div, .${a.show} > a, .${a.layers} > div, .${a.verdicts} > span, .${a.timeline} > li, .${a.facts} > div, .${a.removed} > div, .${a.list} > li`;

function Fig({ children, wide, cap }: { children: React.ReactNode; wide?: boolean; cap?: React.ReactNode }) {
  return (
    <figure className={a.fig} data-wide={wide || undefined}>
      {children}
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

export default function DowhatCase() {
  useHead();
  const ref = useReveal(REVEAL);
  const semanticCount = SEMANTIC.reduce((n, g) => n + g.rows.length, 0);
  return (
    <div ref={ref} className={`${c.root} ${s.page} ${a.article}`}>
      <header className={a.top}>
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

      <main className={a.col}>
        <h1 className={a.title}>
          <span>새로 만들지 않고,</span> <span>찾아 쓰게 하는 디자인 시스템</span>
        </h1>
        <p className={a.byline}>양우정 · 프론트엔드</p>
        <p className={a.date}>2025년 10월 – 진행 중 · v5.0.3</p>

        <div className={a.intro}>
          <p>
            호텔 운영 솔루션 신사업의 어드민 화면들이 함께 쓰는 React 디자인 시스템 패키지를 설계 · 구현 · 배포했습니다. 프론트엔드는 저 혼자였고,
            원인 분석과 문서 정리는 팀장님과 함께했어요. 전체 커밋 1,294건 중 1,055건, 기여도 80%입니다.
          </p>
          <p>
            컴포넌트를 만드는 일 자체는 어렵지 않았습니다. 어려웠던 건 그 다음이었어요. 컴포넌트가 늘수록 화면을 만드는 쪽은 이미 있는 것을
            찾지 못하고 새로 만들었습니다. 사람도, 같은 화면을 만드는 AI 코딩 에이전트도 마찬가지였어요. 그래서 문제를{" "}
            <b>“새로 만들기 전에 이미 있는 컴포넌트를 정확히 찾아 쓰기”</b>로 다시 정의했습니다.
          </p>
          <p>
            이 글은 그 기준을 어디에 두었는지, 지켰는지를 무엇으로 판정하게 했는지, 그리고 그 전에 넉 달 동안 만든 도구를 왜 전부 버렸는지에 대한
            기록입니다. 회사 · 고객사 이름과 내부 데이터는 뺐습니다.
          </p>
        </div>

        <Fig wide cap="디자인 시스템 컴포넌트로 그린 분실물 관리 화면입니다. 캡처가 아니라 이 페이지 안에서 실제로 동작합니다. 필터를 바꾸거나 행을 눌러 보세요.">
          <div className={a.live}>
            <iframe src={liveSrc(LOST_FOUND)} title="디자인 시스템 컴포넌트로 그린 분실물 관리 화면 (실제 동작)" />
          </div>
        </Fig>

        <dl className={a.facts}>
          <div><dt><Count to={234} />개</dt><dd>컴포넌트</dd></div>
          <div><dt><Count to={14} />종</dt><dd>디자인 토큰</dd></div>
          <div><dt><Count to={146} /></dt><dd>Storybook 스토리</dd></div>
          <div><dt><Count to={88} /></dt><dd>vitest 테스트</dd></div>
          <div><dt><Count to={14} />회</dt><dd>사설 레지스트리 릴리스</dd></div>
          <div><dt><Count to={752} /></dt><dd>계약 파일 심볼</dd></div>
        </dl>

        <h2 className={a.h2}>무엇을 만들었나요</h2>
        <p className={a.p}>
          Radix UI 프리미티브 위에 CSS Modules 와 CSS 변수 토큰으로 만든 패키지입니다. 런타임 스타일 엔진 없이, <code>data-theme</code> 속성 하나로 라이트 · 다크 테마가 바뀝니다. Vite 로 라이브러리를 빌드하고 tsc 로 타입 선언을 만들어, 사설 npm
          레지스트리(Verdaccio)에 semver 로 배포해요.
        </p>
        <p className={a.p}>
          배포가 늘수록 망가지지 않게 지키는 장치도 같이 만들었습니다. 컴포넌트마다 Storybook 스토리를 두고, vitest 로 동작을, Chromatic 으로 시각
          회귀를 확인합니다. 빌드할 때는 tsc 타입 검사와 계약 추출(뒤에서 설명할게요)이 강제되고, CHANGELOG 와 semver 릴리스 스크립트, 배포 후 알림까지
          배포 파이프라인으로 묶었어요. 소비 앱 화면을 이 컴포넌트로 전환하면서 나온 피드백은 다시 패키지에 반영했고, 사내 타운홀에서도 공유했습니다.
        </p>

        <h2 className={a.h2}>컴포넌트는 늘었는데, 아무도 못 찾았어요</h2>
        <p className={a.p}>
          디자인 시스템을 배포하자 컴포넌트는 늘었지만, 화면을 만드는 쪽은 어떤 상황에 어떤 컴포넌트를 써야 하는지 몰랐습니다. 기존 컴포넌트를
          찾지 못해 새로 만들거나, 찾아도 잘못 쓰는 일이 반복됐어요.
        </p>
        <p className={a.p}>
          이걸 막으려고 2026년 5월, 규약을 학습시킨 에이전트 <code>/dd</code> 를 만들었습니다. 한 달 동안 영역별 전문가 에이전트(레이아웃 · 모달 ·
          폼 · 컴포넌트 등)와 검증 단계를 계속 붙였어요. 그런데 생성된 화면은 헤더 · 목록 · 버튼 같은 <b>구성은 맞아도 기능 배치가 틀린</b> 경우가
          많았습니다.
        </p>
        <p className={a.p}>문제는 여기서 시작됐습니다. 에이전트가 화면 하나를 만들 때 들여다봐야 하는 자료가 이만큼이었거든요.</p>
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

        <h2 className={a.h2}>검증 단계를 늘릴수록 더 멈췄어요</h2>
        <p className={a.p}>
          처음에는 검증을 더 붙이면 해결될 거라고 생각했습니다. 단계는 12개, 에이전트는 8개, 외부 스킬은 7종까지 늘었어요. 그런데 단계가 늘수록
          에이전트는 컨텍스트 압축을 반복하다 중간에 멈췄고, 한 페이지에 수십 분이 걸렸습니다. 멈춘 지점마다 사람이 다시 이어 줘야 했죠.
        </p>
        <p className={a.p}>
          6월에는 규약 문서를 3,054줄에서 1,007줄로 줄였고, 8월에는 검증을 소비 앱의 dev 서버(devtools)로 옮겨 실행 로그를 분석했습니다. 화면을 잠그고
          백그라운드 판정 세션을 띄우는 관제 화면까지 만들었지만 불안정은 그대로였어요. Storybook 예시 페이지를 늘리는 방법도, TF 팀이 화면을 만드는
          속도를 따라가지 못했습니다.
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
        <p className={a.p}>넉 달 동안 고칠수록 더 무거워졌어요. 왜 그랬을까요? 원인을 다시 따져 보니 네 가지였습니다.</p>
        <ol className={a.steps}>
          <li><b>기준이 한 곳에 없었어요.</b> 3천 줄 규약 문서와 기준 코드를 매번 탐색했고, 타입 정의를 일부만 인용해서 같은 화면을 두고도 판정이 매번 달랐습니다.</li>
          <li><b>수정 범위를 통제할 수 없었어요.</b> 고칠 대상을 도메인 전체 grep 으로 잡아서, 한 화면을 고치다 다른 화면까지 건드렸습니다.</li>
          <li><b>완료를 자기 보고에 맡겼어요.</b> 에이전트의 보고와 서버의 applied 응답만 보고 끝냈습니다. 판정 자료가 비어 있는데도 “위반 0건”으로 보고하고 끝낸 사고도 있었어요.</li>
          <li><b>검증을 늘려도 판단할 양은 그대로였어요.</b> 단계를 늘리는 건 같은 탐색을 여러 번 하게 만들 뿐이었습니다.</li>
        </ol>
        <p className={a.p}>그중 가장 아팠던 건 세 번째였어요. 이런 일이 있었거든요.</p>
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
          판정할 자료가 없으니 위반도 없었던 거죠. 보고는 틀리지 않았지만, 아무것도 검사하지 않았습니다. <b>문제는 에이전트가 아니라, 완료를 말로
          받던 구조였어요.</b>
        </p>

        <h2 className={a.h2}>그래서 1차 도구를 전부 버렸어요</h2>
        <p className={a.p}>
          2026년 9월 15일, 소비 앱에 배포하던 하네스와 devtools 를 전부 지우는 v5.0.0 을 냈습니다. 컴포넌트 · 토큰 · 스타일은 한 줄도 바꾸지 않았어요.
          쓰는 쪽이 보는 화면은 그대로 두고, 그 화면을 만들게 하던 도구만 걷어낸 겁니다.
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
            <p className={a.darkNote}>남긴 것 — 컴포넌트 · 토큰 · 스타일 전부, 규약 문서(docs/contracts), 규칙 데이터(ds-rules)</p>
          </div>
        </Fig>
        <p className={a.p}>
          폐기한 이유와 소비 앱이 해야 할 조치(설치 스크립트 · 훅 · import 정리)는 CHANGELOG 에 그대로 남겼습니다. 결과만 적으면 팀이 같은 길을 다시
          가게 되니까요. 그리고 범위를 두 개로 좁혔어요. <b>기존 화면을 고치는 /ds-fix</b> 와 <b>새 화면을 만드는 /ds-make</b>. 탐색을 에이전트에게
          맡기는 대신, 판단에 필요한 기준만 결정론적으로 잘라서 주기로 했습니다.
        </p>

        <h2 className={a.h2}>기준은 토큰과 컴포넌트, 두 층으로 정리했어요</h2>
        <p className={a.p}>
          토큰은 색 원시 · 시멘틱, 타이포그래피, 간격, 모서리, 그림자, 모션, z-index, 브레이크포인트 등 14종이고, 전부 CSS 변수 하나를 원본으로 둡니다.
          색은 원시 스케일 {SCALES.length}종과, 컴포넌트가 실제로 쓰는 시멘틱 토큰 {semanticCount}개의 2계층이에요.
        </p>
        <p className={a.p}>
          컴포넌트는 원시 값을 직접 쓰지 않고 시멘틱 토큰만 씁니다. 그래서 다크 테마는 컴포넌트를 고치는 게 아니라 시멘틱 토큰이 가리키는 원시
          값만 바꾸는 일이 돼요. 소비 앱도 같은 규칙을 따릅니다. 하드코딩 색 · px 대신 컴포넌트 props, 그 다음이 <code>var(--ds-*)</code> 토큰 순서예요.
        </p>
        <Fig cap="원시 스케일(위)과 시멘틱 토큰 일부(아래, 왼쪽 라이트 · 오른쪽 다크). 실제 theme.scss 값입니다.">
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
          컴포넌트는 Atomic Design 을 따라 층으로 나눴습니다. 아래 층을 조합해서 위 층을 만들고, 화면은 가능한 한 위 층(템플릿 · 패턴)에서
          시작해요. 목록 화면이라면 <code>ListPageTemplate</code> 위에 <code>DataFilter</code> · <code>DataTable</code> · <code>ViewDrawer</code> 를
          얹는 식으로, 화면 유형이 정해지면 쓸 컴포넌트도 거의 정해집니다.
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

        <h2 className={a.h2}>규칙은 문서가 아니라 JSDoc 에 썼어요</h2>
        <p className={a.p}>
          1차 실패의 첫 번째 원인은 기준이 흩어져 있다는 거였죠. 그래서 “언제 · 어떻게 쓰는가”를 문서가 아니라 컴포넌트 코드 바로 옆 JSDoc 에
          적었습니다. 코드를 고치는 사람이 같은 자리에서 규칙도 고치니까, 규칙과 구현이 어긋날 일이 줄어요.
        </p>
        <p className={a.p}>
          빌드할 때 ts-morph 가 모든 컴포넌트의 JSDoc 과 Props 를 원문 그대로 읽어, 기계가 읽는 계약 파일 하나(<code>ds.api.json</code>, 심볼 752개)로
          모읍니다. 모듈 머리 주석까지 보존해요. 규약 문서는 이 계약을 가리키는 얇은 문서로 바꿨습니다.
        </p>
        <ul className={a.list}>
          <li><b>결격 · 경계 조항을 문장으로.</b> “…이 아닌”, “금지”, 둘 중 하나만 쓰는 prop, <code>@conflictsWith</code> 처럼 쓰면 안 되는 경우를 JSDoc 문법으로 정해 두었어요.</li>
          <li><b>필요한 계약만 잘라서.</b> 스킬은 계약 전체를 주지 않고, 그 화면이 실제로 import 한 컴포넌트의 계약만 packet 으로 잘라 줍니다.</li>
          <li><b>없는 이름은 실패.</b> 쓰려는 컴포넌트가 계약에 없으면 스크립트가 exit 3 으로 끝납니다. 에이전트가 컴포넌트를 지어낼 수 없어요.</li>
        </ul>
        <p className={a.p}>
          아래는 실제 기록이에요. EmptyState 의 <code>size</code> 설명 한 문장이, /ds-fix 가 표 안의 빈 상태를 <code>md</code> 에서 <code>sm</code>{" "}
          으로 고친 근거가 됐습니다.
        </p>
        <Fig wide>
          <JsdocChain />
        </Fig>
        <blockquote className={a.quote}>
          <FillText lines={["공통 패키지는 컴포넌트가 아니라,", "“쓰는 기준”을 배포하는 일입니다."]} />
        </blockquote>

        <h2 className={a.h2}>판단만 에이전트가, 나머지는 스크립트가 해요</h2>
        <p className={a.p}>
          기준을 지키는 일은 디자인 시스템 패키지에 함께 들어 있는 Claude Code 명령 두 개가 맡습니다. 감사와 수정처럼 판단이 필요한 일만
          에이전트가 하고, 대상 잠금 · 계약 회수 · 스캔 · 완료 판정은 스크립트가 결정론적으로 해요. 상시 서버도 없이 터미널 명령으로 돌고,
          명령 파일이 패키지에 들어 있어서 소비 앱이 디자인 시스템을 설치하면 함께 깔립니다.
        </p>
        <Fig wide>
          <Anatomy />
        </Fig>
        <p className={a.p}><b>/ds-fix 는 네 단계로 돕니다.</b></p>
        <ol className={a.steps}>
          <li><b>대상 고정.</b> 페이지 진입점에서 정적 import 를 따라간 파일만 manifest 로 잠가요. 대상이 0건이거나 모호하면 바로 실패하고, 범위를 넓혀 다시 찾지 않습니다.</li>
          <li><b>판정 자료 생성.</b> 그 페이지가 실제로 쓰는 컴포넌트의 JSDoc · Props 원문, ast-grep 스캔 결과, 인라인 스타일 기준선을 스크립트가 만들어 넘겨요. 자료가 비면 고치기 전에 멈춥니다.</li>
          <li><b>파일 단위 처리.</b> 파일마다 에이전트 하나를 동시에(최대 8개) 띄워 감사하고 고칩니다. 조정 역할은 판정하지 않고, 결과를 모으고 게이트만 돌려요.</li>
          <li><b>명령 게이트.</b> 실패한 파일만 다시 돌립니다.</li>
        </ol>
        <p className={a.p}>
          <b>/ds-make 는 요구를 해석 없이 받아 적는 데서 시작합니다.</b> 화면 유형 4가지 중 하나와 정본 패턴 하나를 고르고, 쓰기로 한 컴포넌트가
          계약에 있는지 스크립트로 확인한 뒤, 생성 위치만 한 번 묻고 정본을 복제해 데이터와 문구만 바꿔요. 끝은 /ds-fix 와 같은 게이트입니다.
        </p>
        <p className={a.p}>
          완료 조건은 네 가지 명령 출력이에요. <b>재스캔 위반 0 · 인라인 style 0 · 변경 범위 ⊆ 잠근 파일 · tsc 신규 오류 0.</b> 하나라도 어기면
          끝나지 않습니다. 에이전트의 “다 했습니다”는 더 이상 완료의 근거가 아니에요.
        </p>

        <h3 className={a.h3}>/ds-make — 요구 한 줄로 새 화면 만들기</h3>
        <p className={a.p}>
          2026년 12월 16일, 실제 어드민 앱의 일회용 작업 트리에서 돌린 기록입니다(원본 저장소는 건드리지 않았어요). 요구는 이 한 줄이었습니다.
        </p>
        <blockquote className={a.prompt}>
          분실물 관리 목록 화면: 상단에 습득일 기간 · 보관 상태(보관중/반환완료/폐기) 필터와 키워드 검색, 표 컬럼은 습득일 · 물품명 · 습득 장소 · 객실 ·
          보관 위치 · 상태, 행 클릭 시 상세 Drawer.
        </blockquote>
        <Fig wide>
          <MakeDemo />
        </Fig>
        <p className={a.p}>
          약 45분 동안 끝까지 돌았습니다. 모듈 파일 13개(540줄)와 번역 4개 언어를 새로 만들고, 라우터 · 메뉴 같은 배선 파일 11개만 최소로 고쳤어요.
          만들어진 코드는 기존 모듈과 같은 층 구조(api · repository · model · queries · stores · ui · pages)를 따랐고, 서버 상태는 React Query, 화면
          상태는 zustand 로 나눴습니다. 화면은 <code>ListPageTemplate</code> · <code>DataFilter</code> · <code>DataTable</code> · <code>ViewDrawer</code> 같은
          디자인 시스템 컴포넌트로만 조립됐고, 하드코딩 색 · 인라인 스타일 · <code>any</code> 는 0개였어요.
        </p>
        <p className={a.p}>
          요구와 다르게 만든 곳도 두 군데 있었는데, 둘 다 이유가 있었습니다. 상태 컬럼을 맨 앞으로 옮겼는데, 저장소 규칙(“상태 컬럼 맨 앞”)이
          요구보다 우선이었기 때문이에요. 컬럼 설정 버튼도 디자인 시스템에서 deprecated 라 일부러 뺐습니다. 둘 다 보고서에 스스로 적었어요. 규칙 스캔은
          처음에 1건이 걸렸고, 스스로 고친 뒤 재스캔 0건으로 게이트를 통과했습니다.
        </p>
        <details className={a.more}>
          <summary>실행 기록 · 실제 앱 캡처 · 생성 코드 원문</summary>
          <div>
            <Terminal trace={TRACES.make} />
            <MakeEvidence />
          </div>
        </details>

        <h3 className={a.h3}>/ds-fix — 기존 화면에서 위반만 고치기</h3>
        <p className={a.p}>
          방금 /ds-make 가 만든 화면에 일부러 위반을 심었습니다. 표를 원시 <code>div</code> 로 감싸고 인라인 스타일과 하드코딩 색 · px 를 넣었어요.
          돌리기 전에, 먼저 한번 찾아보시겠어요?
        </p>
        <Fig>
          <ViolationQuiz />
        </Fig>
        <p className={a.p}>
          /ds-fix 는 두 곳을 모두 찾았습니다. 그런데 처음부터 순조롭지는 않았어요. 페이지 파일 하나를 넘긴 첫 실행은, 아무것도 고치지 않고 이렇게
          답했습니다.
        </p>
        <Fig>
          <Chat
            title="/ds-fix 첫 실행 — 실제 로그"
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
          위반을 봤는데도 고치지 않았습니다. 확신할 근거(스캔 · 담당 에이전트 · 비교 기준)가 없으면 멈추라고 설계했기 때문이에요. 1차 도구였다면
          “완료했습니다”라고 답했을 자리입니다. <b>멈춘 게 실패가 아니라, 설계가 동작한 증거였어요.</b> 대신 명령만 복사하고 에이전트 · 도구를 같이
          깔지 않으면 늘 여기서 멈춘다는 것도 알게 됐습니다.
        </p>
        <p className={a.p}>
          환경을 채우고 다시 돌리자 12개 파일을 감사해서 위반이 있던 2개만 고쳤습니다. 인라인 스타일 <code>div</code> 를 지우고, 표 안의 빈 상태를{" "}
          <code>md</code> 에서 <code>sm</code> 으로 바꿨어요. 범위 밖 변경은 0줄, tsc 오류는 그대로였고, 파일마다 고친 근거로 규칙 조항과 JSDoc 문장을
          인용했습니다. 화면에서 직접 비교해 보세요. 위반 표시를 켜고 수정 전과 후를 바꿀 수 있어요.
        </p>
        <Fig wide>
          <FixDemo />
        </Fig>
        <p className={a.p}>
          그리고 하나 더. 이 실행에서 스킬의 결함도 찾았습니다. <b>규칙 스캐너가 인라인 스타일 위반을 잡지 못했어요.</b> 수정 전 스캔 결과는 0건이었고, 실제로 위반을
          잡은 건 게이트의 <code>style={"{{"}</code> 검사였습니다. 게이트를 스캐너 하나에 맡기지 않고 여러 명령으로 겹쳐 둔 덕분이었고, 인라인 스타일과
          하드코딩 색 규칙을 스캐너에 추가하는 게 다음 과제로 남았어요.
        </p>
        <details className={a.more}>
          <summary>실행 기록 · 실제 diff</summary>
          <div>
            <FixEvidence />
          </div>
        </details>

        <h3 className={a.h3}>직접 해 보기</h3>
        <p className={a.p}>
          요구를 한 줄 쓰면, 같은 디자인 시스템 컴포넌트로 페이지 전체(셸 · 헤더 · 필터 · 표 · 상세)를 그려 줍니다.
        </p>
        <Fig wide>
          <TryIt />
        </Fig>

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
            검증 단계를 쌓던 1차 구조(/dd)는 12단계 · 에이전트 8개 · 외부 스킬 7종이었고, 지금 /ds-fix 는 4단계 · 파일당 에이전트 1개 · 외부 스킬
            0개입니다. 상시 서버 없이 터미널 명령으로 돌고, 완료 판정은 에이전트의 자기 보고에서 명령 출력으로 바뀌었어요.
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

        <h2 className={a.h2}>문서도 실제 컴포넌트로 만들었어요</h2>
        <p className={a.p}>
          디자인 시스템 문서는 캡처 대신 실제 컴포넌트를 렌더합니다. 컴포넌트 {DS_COMPONENTS.length}개마다 언제 쓰는지 · 예시 · JSDoc Props 를 정리했고,
          Props 설명은 계약 파일의 원문 그대로예요. 사람이 읽는 문서와 에이전트가 읽는 계약이 같은 문장을 봅니다.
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

        <h2 className={a.h2}>배운 것, 그리고 남은 것</h2>
        <ol className={a.steps}>
          <li><b>공통 패키지는 “쓰는 기준”을 배포하는 일이에요.</b> 기준을 한 곳(JSDoc → 계약 파일)에 두고, 쓰는 시점에 그 버전을 확인하게 해야 합니다.</li>
          <li><b>준수는 판단이 아니라 명령 출력으로.</b> 리뷰어가 사람이든 에이전트든, 스캔 잔존 · tsc · diff 범위로 검증해야 결과를 믿을 수 있었어요.</li>
          <li><b>탐색을 맡기지 말고 자료를 잘라 주기.</b> 판단에 필요한 자료를 결정론적으로 잘라 주고 결과를 도구로 검증해야, “왜 이 수정이 맞는지”를 제가 설명할 수 있습니다.</li>
          <li><b>버린 이유까지 남기기.</b> 1차 폐기 결정과 근거를 v5.0.0 CHANGELOG 에 적어 두었어요. 팀이 같은 길을 다시 가지 않게요.</li>
          <li><b>남은 한계.</b> 기준 패턴은 Storybook 예시에 의존하고, 기능 배치가 적절한지는 아직 사람이 검토합니다. 스캐너 규칙 보강과 두 명령의 게이트를 하나의 스크립트로 합치는 일도 남아 있어요.</li>
        </ol>
      </main>
      <footer className={a.foot}>© 2026 양우정 · 코드와 문서의 무단 복제 · 수집 · AI 학습 이용을 금합니다.</footer>
    </div>
  );
}
