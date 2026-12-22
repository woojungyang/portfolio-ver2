// /case/dowhat — rebuilt from scratch as a tech-blog case study, copying the structure of the
// Toss tech articles picked in docs/refs/case-dowhat/research/casestudy/NOTES.md §4:
// title + byline → intro → problem proven with a diagram → why the first attempt failed →
// system structure (palette + layers) → trade-off (diff + one-line quote) → how it works (JSDoc chain,
// skill anatomy) → the skills running → one key number → docs showcase → what's left.
// Body column 700px; diagrams, code and live UI sit in black boxes (wide ones break out to 1040px).
// Facts and numbers come only from the career description and the recorded test runs.
import a from "./case/article.module.css";
import c from "./case/case.module.css";
import { useHead } from "./case/DocShell";
import { DS_COMPONENTS } from "./case/dsComponents";
import { Anatomy, FixDemo, FixEvidence, JsdocChain, LOST_FOUND, MakeDemo, MakeEvidence, liveSrc } from "./case/SkillDemos";
import { Count, FillText, useReveal } from "./case/motion";
import s from "./case/story.module.css";
import Terminal from "./case/Terminal";
import { TRACES } from "./case/traces";
import TryIt from "./case/TryIt";
import { LAYERS, PATTERN_COUNT, SCALES, SEMANTIC } from "./dsTokens";

const DS = "/case/dowhat/ds";

const SOURCES = ["규약 문서 3,054줄", "기준 화면 코드", "컴포넌트 타입 (일부만 인용)", "Storybook 예시", "에이전트 8개 · 외부 스킬 7종"];

const SHOWCASE: [string, string][] = [
  ["atoms-button--variants", "Button"],
  ["molecules-emptystate--with-action", "EmptyState"],
  ["molecules-segmentedcontrol--single", "SegmentedControl"],
  ["atoms-tag--tones", "Tag"],
  ["molecules-stepper--default", "Stepper"],
  ["atoms-input--states", "Input"],
];

const REVEAL = `main > *, .${a.steps} > li, .${a.stats} > div, .${a.show} > a, .${a.layers} > div, .${a.verdicts} > span`;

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
          <p>호텔 운영 솔루션 신사업의 어드민 화면들이 함께 쓰는 React 디자인 시스템을 설계 · 구현 · 배포했습니다. 기여도는 80%입니다.</p>
          <p>
            컴포넌트가 늘수록 화면을 만드는 쪽은 이미 있는 것을 찾지 못하고 새로 만들었습니다. 사람도, 같은 화면을 만드는 AI 에이전트도
            마찬가지였어요. 그래서 문제를 <b>“새로 만들기 전에 이미 있는 컴포넌트를 정확히 찾아 쓰기”</b>로 다시 정의했습니다.
          </p>
          <p>이 글은 그 기준을 어디에 두었고, 지켰는지를 무엇으로 판정하게 했는지에 대한 기록입니다. 회사 · 고객사 이름과 내부 데이터는 뺐습니다.</p>
        </div>

        <Fig wide cap="디자인 시스템 컴포넌트로 그린 분실물 관리 화면입니다. 캡처가 아니라 이 페이지 안에서 실제로 동작합니다. 필터를 바꾸거나 행을 눌러 보세요.">
          <div className={a.live}>
            <iframe src={liveSrc(LOST_FOUND)} title="디자인 시스템 컴포넌트로 그린 분실물 관리 화면 (실제 동작)" />
          </div>
        </Fig>

        <h2 className={a.h2}>컴포넌트는 늘었는데, 아무도 못 찾았어요</h2>
        <p className={a.p}>
          디자인 시스템을 배포하자 컴포넌트는 늘었지만, 화면을 만드는 쪽은 어떤 상황에 어떤 컴포넌트를 써야 하는지 몰랐습니다. 기존 컴포넌트를
          찾지 못해 새로 만들거나 잘못 쓰는 일이 반복됐어요.
        </p>
        <p className={a.p}>
          <b>첫 번째 문제는 기준이 한 곳에 없었다는 거예요.</b> 에이전트는 화면을 만들 때마다 아래 자료를 전부 다시 탐색했고, 타입을 일부만
          인용해서 같은 화면을 두고도 판정이 실행마다 달랐습니다.
        </p>
        <Fig cap="기준이 흩어져 있던 1차 구조. 판정 근거가 실행마다 바뀌었습니다.">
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
              <span>실행 1 · 위반 3건</span>
              <span>실행 2 · 위반 0건</span>
              <span>실행 3 · 위반 1건</span>
            </div>
          </div>
        </Fig>
        <p className={a.p}>
          <b>두 번째 문제는 완료를 자기 보고에 맡겼다는 거예요.</b> 판정 자료가 비어 있는데도 에이전트가 “위반 0건”으로 보고하고 끝낸 일이
          있었습니다. 보고가 맞는지 확인할 방법이 없었어요.
        </p>

        <h2 className={a.h2}>검증 단계를 늘릴수록 더 멈췄어요</h2>
        <p className={a.p}>처음(2025년 5~8월)에는 검증을 더 붙이면 해결될 거라고 생각했습니다.</p>
        <ol className={a.steps}>
          <li>규약을 학습시킨 에이전트 /dd 에 전문가 에이전트와 검증 단계를 계속 붙였어요.</li>
          <li>12단계 · 에이전트 8개 · 외부 스킬 7종까지 늘었지만, 구성은 맞아도 기능 배치가 틀렸습니다.</li>
          <li>단계가 늘수록 에이전트가 중간에 멈췄고, 멈춘 지점마다 사람이 다시 이어 줘야 했어요.</li>
        </ol>
        <p className={a.p}>
          그래서 1차 구조를 전부 버렸습니다(v5.0.0). 탐색을 에이전트에게 맡기는 대신, <b>판단에 필요한 기준만 결정론적으로 잘라서 주기</b>로
          했어요.
        </p>

        <h2 className={a.h2}>기준은 토큰과 컴포넌트, 두 층으로 정리했어요</h2>
        <p className={a.p}>
          색은 원시 스케일 {SCALES.length}종과, 컴포넌트가 실제로 쓰는 시멘틱 토큰 {semanticCount}개의 2계층입니다. 컴포넌트는 원시 값을 직접
          쓰지 않고 시멘틱 토큰만 쓰기 때문에, 라이트 · 다크 테마가 토큰 값만 바꿔서 전환됩니다.
        </p>
        <Fig cap="원시 스케일(위)과 시멘틱 토큰 일부(아래). 실제 theme.scss 값입니다.">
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
          컴포넌트는 Radix 프리미티브 위에 CSS Modules 로 만들었고, 다섯 층으로 나눴습니다. 아래 층을 조합해서 위 층을 만들고, 화면은 가능한 한
          위 층(템플릿 · 패턴)에서 시작합니다. 전체 234개, Storybook 스토리 146개, 테스트 88개가 하나의 패키지로 배포돼요.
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
          3,054줄짜리 규약 문서를 버리고, 언제 · 어떻게 쓰는지를 컴포넌트 코드 옆 JSDoc 에 적었습니다. 빌드가 그 원문을 기계가 읽는 계약 파일
          하나(ds.api.json, 심볼 752개)로 모으고, 스킬은 화면이 쓰는 컴포넌트의 계약만 잘라 에이전트에게 줍니다.
        </p>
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
          에이전트가 하고, 대상 잠금 · 계약 회수 · 스캔 · 완료 판정은 스크립트가 결정론적으로 합니다. 서버도 상시 프로세스도 없어요.
        </p>
        <Fig wide>
          <Anatomy />
        </Fig>
        <p className={a.p}>
          완료 조건은 네 가지 명령 출력입니다. <b>재스캔 위반 0 · 인라인 style 0 · 변경 범위 ⊆ 대상 파일 · tsc 신규 오류 0.</b> 하나라도 어기면
          끝나지 않아요. 에이전트의 “다 했습니다”는 더 이상 완료의 근거가 아닙니다.
        </p>

        <h3 className={a.h3}>/ds-make — 요구 한 줄로 새 화면 만들기</h3>
        <p className={a.p}>
          2026년 12월 16일 실제 실행입니다. 정본 패턴을 복제해 데이터와 문구만 바꾸고, 게이트를 통과한 뒤 끝났어요. 사람에게 물은 건 생성 위치
          한 번뿐이었습니다.
        </p>
        <Fig wide>
          <MakeDemo />
        </Fig>
        <details className={a.more}>
          <summary>실행 기록 · 실제 앱 캡처 · 생성 코드 원문</summary>
          <div>
            <Terminal trace={TRACES.make} />
            <MakeEvidence />
          </div>
        </details>

        <h3 className={a.h3}>/ds-fix — 기존 화면에서 위반만 고치기</h3>
        <p className={a.p}>
          12개 파일을 감사해서 위반이 있던 2개만 고쳤고, 범위 밖 변경은 0줄이었습니다. 위반 표시를 켜고 수정 전과 후를 바꿔 보세요.
        </p>
        <Fig wide>
          <FixDemo />
        </Fig>
        <details className={a.more}>
          <summary>실행 기록 · 실제 diff</summary>
          <div>
            <FixEvidence />
          </div>
        </details>

        <h3 className={a.h3}>직접 해 보기</h3>
        <p className={a.p}>요구를 한 줄 쓰면, 같은 디자인 시스템 컴포넌트로 페이지 전체(셸 · 헤더 · 필터 · 표 · 상세)를 그려 줍니다.</p>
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
            검증 단계를 쌓던 1차 구조(/dd)는 12단계였고, 지금 구조(/ds-make · /ds-fix)는 4단계입니다. 완료 판정은 에이전트의 자기 보고에서
            명령 출력으로 바뀌었어요.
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
          디자인 시스템 문서는 캡처 대신 실제 컴포넌트를 렌더합니다. 컴포넌트 {DS_COMPONENTS.length}개마다 가이드 · 예시 · JSDoc Props 를
          정리했어요.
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

        <h2 className={a.h2}>남은 것</h2>
        <ol className={a.steps}>
          <li>규약 준수는 리뷰어의 판단이 아니라 명령 출력(스캔 잔존, tsc, diff 범위)으로 검증해야 믿을 수 있었습니다.</li>
          <li>탐색을 맡기기보다 판단에 필요한 자료를 결정론적으로 잘라 주는 편이, 검증 단계를 늘리는 것보다 효과적이었어요.</li>
          <li>남은 한계: 기준 패턴은 Storybook 예시에 의존하고, 기능 배치가 적절한지는 아직 사람이 검토합니다.</li>
        </ol>
      </main>
      <footer className={a.foot}>© 2026 양우정 · 코드와 문서의 무단 복제 · 수집 · AI 학습 이용을 금합니다.</footer>
    </div>
  );
}
