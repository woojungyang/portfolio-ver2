// /case/dowhat: one design system and the agent tooling around it, told as four acts.
// Act 1 (May to Aug 2026): /dd and devtools gain experts, gates and skills; runs slow down; an empty packet passes as clean.
// Act 2 (Sep 15 to 17): v5.0.0 deletes the harness (commit 8b51fc79 by another developer); two days later the author
//   brings back /ds-fix and /ds-make as terminal lanes (own commit f0e70d39).
// Act 3 (Dec 16): the two commands on a throwaway worktree of a real admin app; the first /ds-fix run stops by design.
// Act 4: 12 phases to 4, what the commands read, what is still weak.
// Sources: design-system repo git history (own commits by author name), dd.md at 82d838bc / 8d93fecd / 90097a95,
// commit bodies f0e06811 0a4a43c6 b9b11069 c3b1686b 95e6e1d7 966b571d b598721e, CHANGELOG 5.0.0, ds-fix.md and ds-make.md
// at f0e70d39, docs/evidence/2026-12-15/*, career description v3.1 (symptom wording only).
// Instruction line totals (git ls-tree + line count of dd.md, .claude/dd/*.md, .claude/agents/*.md):
// 6,389 before b9b11069, 4,342 after it (2026-06-05), 6,261 at 8d93fecd (06-19), 6,638 at 8b51fc79~1 (09-15);
// 210 at f0e70d39 (ds-fix.md 103 + ds-make.md 65 + ds-fix-owner.md 42).
import a from "./case/article.module.css";
import c from "./case/case.module.css";
import { useHead } from "./case/DocShell";
import { DS_COMPONENTS } from "./case/dsComponents";
import { Chat, ViolationQuiz } from "./case/Immersive";
import { Cap, Count, FillText, Rise, useReveal } from "./case/motion";
import { Anatomy, FixDemo, FixEvidence, JsdocChain, MakeDemo, MakeEvidence } from "./case/SkillDemos";
import s from "./case/story.module.css";
import e from "./episodes/episode.module.css";
import { Hero } from "./episodes/heroes";
import { Act } from "./episodes/acts";
import { DowhatCompare, DowhatPhases } from "./episodes/dowhatPhases";
import ph from "./episodes/dowhatPhases.module.css";
import Terminal from "./case/Terminal";
import { TRACES } from "./case/traces";
import TryIt from "./case/TryIt";
import { LAYERS, PATTERN_COUNT, SCALES, SEMANTIC } from "./dsTokens";

function DAct({ n, title, log }: { n: 1 | 2 | 3 | 4; title: string; log: string }) {
  return <Act slug="dowhat" n={n} title={title} log={log} />;
}

const DS = "/case/dowhat/ds";

const SOURCES = ["/dd 명령 파일 3,054줄", "규약 문서 docs/contracts", "컴포넌트 타입", "Storybook 예시", "외부 스킬 7종"];
const SYMPTOMS = ["타입을 일부만 인용", "판정이 실행마다 다름", "빈 자료로 clean"];

// rows 5 to 7 are coloured by the shared timeline style (5 red, 6 and 7 yellow)
const TIMELINE: [string, string, string][] = [
  ["2026.05", "/dd 명령", "디자인 시스템 저장소에서 /dd 를 고치기 시작했어요. 5월 26일 v3.0 에서 3주가 안 돼 v6.3 이 됐어요"],
  ["2026.06.02", "v3.6, 실패 코드 37종", "커밋 메시지의 첫 항목은 “말(Word)을 믿지 말고, 형태(Code)를 믿어라”였어요"],
  ["2026.06.05", "명령 파일 3,054줄 → 1,007줄", "같은 날, 명령에 에이전트를 부를 권한이 없었던 것을 찾았어요"],
  ["2026.08", "검증을 dev 서버로", "50분 걸린 실행, 파일 하나에 7분, 빈 자료로 나온 clean"],
  ["2026.09.15", "v5.0.0, 1차 도구 삭제", "에이전트 15개, 명령 6개, bin 11개, devtools export 2개. 삭제 커밋은 다른 개발자가 올렸어요"],
  ["2026.09.17", "/ds-fix, /ds-make 재배포", "dev 서버 없이 터미널에서 도는 형태로 두 명령만 다시 배포했어요"],
  ["2026.12.16", "실제 앱에서 검증", "일회용 작업 트리에서 두 명령을 처음부터 끝까지 실행했어요"],
];

const REMOVED: [string, string][] = [
  ["15", "에이전트"],
  ["6", "명령"],
  ["11", "bin 명령"],
  ["2", "devtools export"],
];

const SKILLS: [string, string, string, string][] = [
  ["accessibility", "addyosmani/web-quality-skills", "폼, 드로어, 다이얼로그", "키보드 트랩, aria, 대비가 의심될 때"],
  ["make-interfaces-feel-better", "jakubkrehel", "드로어, 다이얼로그, 팝오버, 컴포넌트", "hover, 전환, 모서리 같은 마감을 정할 때"],
  ["emil-design-eng", "emilkowalski/skill", "레이아웃, 컴포넌트", "‘뭔가 어색한’ 디테일을 검토할 때"],
  ["web-design-guidelines", "vercel-labs/agent-skills", "레이아웃, 컴포넌트", "간격, 정렬, 타이포 일관성을 볼 때"],
  ["frontend-design", "anthropics/skills", "레이아웃, 총괄", "새 페이지의 위계를 잡을 때"],
  ["ui-ux-pro-max", "nextlevelbuilder", "총괄, 레이아웃", "조합안을 넓혀야 할 때"],
  ["supanova-design-engine", "uxjoseph", "총괄", "랜딩, 홍보 페이지일 때만"],
];

const SHOWCASE: [string, string][] = [
  ["atoms-button--variants", "Button"],
  ["molecules-emptystate--with-action", "EmptyState"],
  ["molecules-segmentedcontrol--single", "SegmentedControl"],
  ["atoms-tag--tones", "Tag"],
  ["molecules-stepper--default", "Stepper"],
  ["atoms-input--states", "Input"],
];

const EVIDENCE: [string, string][] = [
  ["git log, 디자인 시스템 저장소", "전체 커밋 1,294개 중 본인 커밋 1,055개 (작성자 이름 기준)"],
  [".claude/commands/dd.md (82d838bc, 8d93fecd, 90097a95)", "외부 스킬 호출 표와 규칙, 단계 표 11줄과 Setup"],
  ["커밋 f0e06811, 0a4a43c6, b9b11069", "v3.6 실패 코드 37종, 에이전트 권한 누락, 명령 파일 3,054줄 → 1,007줄"],
  ["커밋 c3b1686b, 95e6e1d7, 966b571d, b598721e", "라이브 런 50분, 파일 하나에 7분, ds-fix 스킬 46.8KB, 빈 계약 packet"],
  ["CHANGELOG 5.0.0, 커밋 8b51fc79 (다른 개발자)", "에이전트 15, 명령 6, bin 11, devtools export 2 삭제"],
  ["커밋 f0e70d39 (2026-09-17)", "ds-fix.md 103줄, ds-make.md 65줄, ds-fix-owner.md 42줄, ds-closure.mjs, ds-contract-packet.mjs"],
  ["git ls-tree, 지시문 줄 수", "6,389 → 4,342 (6월 5일), 6,261 (6월 19일), 6,638 (9월 15일 삭제 직전), 210 (9월 17일)"],
  ["docs/evidence/2026-12-15", "ds-skills-test.md, ds-make.log, ds-fix-1.log, ds-fix-2.log, ds-fix.diff"],
];

const REVEAL = `main > *, .${a.steps} > li, .${a.show} > a, .${a.layers} > div, .${a.verdicts} > span, .${a.timeline} > li, .${a.facts} > div, .${a.removed} > div, .${a.list} > li, .${a.principles} > li, .${ph.list} > li, .${ph.row}, .${e.evidence} > li`;

function Fig({ children, wide, cap }: { children: React.ReactNode; wide?: boolean; cap?: React.ReactNode }) {
  return (
    <figure className={a.fig} data-wide={wide || undefined}>
      {children}
      {cap && <figcaption><Cap>{cap}</Cap></figcaption>}
    </figure>
  );
}

export default function DowhatCase() {
  useHead();
  const ref = useReveal(REVEAL);
  const semanticCount = SEMANTIC.reduce((n, g) => n + g.rows.length, 0);
  return (
    <div ref={ref} className={`${c.root} ${s.page} ${a.article}`} data-ep="dowhat"
      style={{ "--t-bg": "#191f28", "--t-ink": "#ffffff", "--t-sub": "#b0b8c1", "--t-accent": "#ffee00", "--t-on": "#191f28" } as React.CSSProperties}>
      <header className={`${a.top} ${e.topThemed}`}>
        <i className={a.progress} data-read="" aria-hidden="true" />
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

      <Hero slug="dowhat" no="01" company="두왓" name="Design System" period="2025.10 – 진행 중, v5.0.3" title={["넉 달 동안 만든 도구에서", "다시 살린 건 명령 두 개"]} />

      <main className={a.col}>

        {/* ---------- opening: the quiz ---------- */}
        <div className={a.intro}>
          <p>시작하기 전에 문제 하나 내 볼게요.</p>
          <p>
            아래는 운영 어드민의 분실물 관리 화면 코드 일부예요. 쓰인 컴포넌트는 전부 저희 디자인 시스템에 실제로 있는 것들이에요. 이 중
            디자인 시스템 규칙을 어긴 곳은 몇 군데일까요?
          </p>
        </div>
        <Fig cap="실제 코드를 줄여 옮겼고, 좁은 화면에서 읽히도록 줄을 나눴어요.">
          <ViolationQuiz />
        </Fig>
        <p className={a.p}>
          저는 두왓에서 어드민 화면들이 함께 쓰는 React 디자인 시스템 패키지를 만들고 있어요. 저장소의 전체 커밋 1,294개 중 1,055개가 제
          커밋이고, 원인 분석과 문서 정리는 팀장님과 함께했어요.
        </p>
        <p className={a.p}>
          컴포넌트를 만드는 일보다 어려웠던 건 방금 퀴즈 같은 실수였어요. 컴포넌트가 늘수록 화면을 만드는 쪽은 이미 있는 컴포넌트를 찾지 못해
          새로 만들거나, 찾아도 잘못 썼어요. 같은 화면을 만드는 AI 코딩 에이전트도 마찬가지였어요.
        </p>
        <p className={a.p}>
          그래서 에이전트가 디자인 시스템 규칙대로 화면을 고치게 하는 도구를 만들었어요. 이 글은 그 도구에 넉 달 동안 검증을 붙인 일과, 도구가
          지워진 뒤 명령 두 개만 다시 만든 일에 대한 기록이에요.
        </p>

        {/* ---------- act 1 ---------- */}
        <DAct n={1} title="검증을 늘릴수록 에이전트는 느려졌어요" log="2026년 5월부터 8월까지, 1차 도구 /dd 에 전문가 에이전트와 검증 단계를 계속 붙였어요." />
        <h2 className={a.h2}><Rise text="처음엔 검증을 늘리면 될 줄 알았어요" /></h2>
        <p className={a.p}>
          1차 도구 <code>/dd</code> 는 명령 파일 하나가 규칙을 설명하고, 영역별 전문가 에이전트가 화면을 나눠 맡는 구조였어요. 6월 5일에는
          레이아웃, 다이얼로그, 드로어, 폼, 팝오버, 컴포넌트 전문가 여섯에 정찰과 라우팅을 맡은 에이전트 둘이 더해져 8개가 됐어요. 5월 21일부터
          8월 28일까지 이 도구의 파일을 고친 제 커밋 260개 중 60개는 제목에 ‘강제’, ‘차단’, ‘게이트’, ‘금지’, ‘의무’ 중 하나가 들어 있어요.
        </p>
        <p className={a.p}>
          방향은 처음부터 정해 두었어요. 6월 2일 v3.6 커밋 메시지의 첫 항목은 “말(Word)을 믿지 말고, 형태(Code)를 믿어라”예요. 에이전트의
          보고 대신 결과를 보겠다는 뜻이었고, 그걸 지키려고 실패 코드를 37종까지 늘렸어요.
        </p>
        <p className={a.p}>
          그런데 생성된 화면은 헤더, 목록, 버튼 같은 <b>구성은 맞아도 기능 배치가 틀린</b> 경우가 많았어요. 단계가 늘수록 에이전트는 컨텍스트
          압축을 반복하다 멈췄고, 한 페이지에 수십 분이 걸렸어요. 6월 5일에는 이런 커밋도 남겼어요.{" "}
          <code>allowed-tools에 Agent가 없어서 planner/scout/router/6전문가 전부 dispatch 못 하고 있었음.</code> 늘려 둔 전문가들을 명령에
          권한이 없어서 부르지 못하고 있었다는 기록이에요.
        </p>

        <h3 className={a.h3}>외부 스킬 7종은 한꺼번에 부르면 잡음이었어요</h3>
        <p className={a.p}>
          디자인 시스템 규칙 말고도 공개된 디자인 스킬 7종을 붙였어요. 디자인 엔지니어링, frontend-design, 웹 디자인 가이드라인, 접근성 점검
          같은 스킬이에요. 한동안은 화면을 캡처해서 7종에 한꺼번에 보내는 단계도 있었어요. 6월 9일 명령 파일에는 그 단계를 지운 이유가{" "}
          <code>캡쳐 + 7종 일괄 dispatch (원기옥) = noise + 계약서 모르는 일반 진단 쏟아짐. 폐기.</code> 라고 적혀 있어요. ‘원기옥’은 스킬을
          한꺼번에 모아 보내는 방식을 부르던 이름이에요.
        </p>
        <p className={a.p}>
          대신 스킬마다 부를 수 있는 전문가와 시점을 정했어요. 예를 들어 폼 전문가가 부를 수 있는 스킬은 접근성 하나예요.
        </p>
        <Fig cap="6월 9일 명령 파일의 호출 표예요. 출처 칸은 skills-lock.json 의 저장소 이름을 줄여 적었어요.">
          <div className={a.dark}>
            <table className={e.skillTable}>
              <thead><tr><th>스킬</th><th>출처</th><th>부를 수 있는 전문가</th><th>언제</th></tr></thead>
              <tbody data-stage="">
                {SKILLS.map(([n, src, who, when]) => (
                  <tr key={n}><td><code>{n}</code></td><td>{src}</td><td>{who}</td><td>{when}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fig>
        <p className={a.p}>
          규칙도 같이 적었어요. 스킬의 답은 <b>참고(advisory)라서 디자인 시스템 규칙과 부딪히면 버려요.</b> 한 번에 세 종까지만 부를 수 있고,
          네 종 이상이면 <code>skill_blast_dispatch</code>, 자기 영역 밖의 스킬을 부르면 <code>skill_scope_violation</code> 으로 실패 처리해요.
          쓴 답에는 <code>source: skill:emil-design-eng</code> 처럼 출처를 달게 했어요. 6월 5일에는 skills-lock.json 을 커밋해 스킬마다 출처
          저장소와 해시를 고정했어요. 남이 쓴 지시문을 에이전트에 넣는 일이라, 원본이 바뀌면 알 수 있어야 했어요.
        </p>
        <p className={a.p}>
          잡음은 줄었어요. 그래도 스킬이 아는 건 좋은 UI 일반이고, 저희 디자인 시스템에서 맞는 UI 는 몰랐어요. 조언을 하나 붙일 때마다
          에이전트가 읽을 양만 늘었어요.
        </p>

        <h3 className={a.h3}>8월에는 검증을 dev 서버로 옮겼어요</h3>
        <p className={a.p}>
          8월에는 검증을 소비 앱의 dev 서버로 옮겼어요. devtools 가 화면을 잠그고 백그라운드 세션에 판정을 맡기는 구조였어요. 8월 7일 커밋들이
          그때 상황을 보여 줘요. 실제 실행을 분석한 커밋의 제목은 ‘라이브 런 부검(50분)’이었고, 두 번째 실행에서는 파일 하나에 7분이
          걸렸어요. 그 7분짜리 작업은 아무것도 바꾸지 못하고 같은 시도를 반복하고 있었어요. 같은 날 찾은 문제도 있었어요. ds-fix 스킬 파일이 46.8KB 까지
          커져서 명령 로더의 크기 상한을 넘었고, 그동안 명령으로 등록되지 않고 있었어요.
        </p>
        <Fig cap="2026년 5월부터 12월까지예요. 날짜와 숫자는 커밋 메시지와 CHANGELOG 에서 옮겼어요.">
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

        <h3 className={a.h3}>그러다 빈 자료로 통과가 나왔어요</h3>
        <p className={a.p}>
          8월 19일, 판정 단계에서 결함 세 개를 찾았어요. 그중 하나는 같은 화면을 넘기는 방식에 따라 계약 수가 달라지는 문제였어요. 매니페스트로
          넘기면 경로가 한 단계 어긋나서 파일이 전부 목록에서 사라졌는데, 스크립트는 경고 없이 exit 0 으로 끝났어요.
        </p>
        <Fig cap="8월 19일 제 커밋 메시지에 적힌 내용을 표로 옮겼어요. 소비 앱 이름과 화면 경로는 뺐어요.">
          <div className={a.dark}>
            <table className={e.skillTable}>
              <thead><tr><th>넘긴 방식</th><th>명령</th><th>결과</th></tr></thead>
              <tbody data-stage="">
                <tr><td>같은 화면을 폴더로</td><td><code>contract-scope.mjs &lt;dir&gt;</code></td><td>계약 17종</td></tr>
                <tr><td>같은 화면을 매니페스트로</td><td><code>contract-scope.mjs --manifest</code></td><td>계약 0종, 경고 없음, exit 0</td></tr>
                <tr><td>판정 에이전트</td><td>계약 0종을 받음</td><td>clean</td></tr>
              </tbody>
            </table>
          </div>
        </Fig>
        <p className={a.p}>
          계약이 0종이면 따져 볼 조항도 0개라서 판정 에이전트는 clean 을 냈어요. 그날 커밋 메시지에는 결함 세 개가 모두 “실패”가 아니라
          “성공처럼 보이는 빈 결과”였다고 적었어요. 6월에 ‘말을 믿지 말고 형태를 믿어라’라고 적어 둔 도구가, 두 달 뒤에는 아무것도 검사하지
          않고 통과를 낸 거예요.
        </p>

        <h2 className={a.h2}><Rise text="검증을 붙일수록 읽을 양이 늘었어요" /></h2>
        <p className={a.p}>넉 달을 돌아보니, 에이전트가 화면 하나를 고칠 때 읽어야 하는 자료가 이만큼이었어요.</p>
        <Fig cap="1차 도구에서 기준이 나뉘어 있던 곳이에요. 아래 줄은 그 결과로 생긴 증상이에요.">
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
        <p className={a.p}>
          기준이 한 곳에 없었어요. 에이전트는 명령 파일과 규약 문서, 기준 코드를 매번 다시 찾았고, 타입 정의를 일부만 인용해서 같은 화면을 두고도
          판정이 실행마다 달랐어요.
        </p>
        <p className={a.p}>
          줄여도 다시 늘었어요. 6월 5일에 명령 파일을 3,054줄에서 1,007줄로 줄이면서, 명령 파일과 에이전트 정의를 합친 지시문은 6,389줄에서
          4,342줄이 됐어요. 그 뒤로 단계마다 규칙 파일이 새로 생겼고, 2주 뒤인 6월 19일에는 지시문이 6,261줄로 돌아왔어요.
        </p>
        <p className={a.p}>
          검사하는 대상도 어긋나 있었어요. <code>/dd</code> 는 단계마다 게이트를 돌렸지만, 게이트가 본 건 대부분 에이전트가 써 낸 yaml
          파일이었어요. devtools 는 서버의 applied 응답을 봤어요. 결과 코드를 직접 검사하는 명령이 완료 조건이 아니었으니, 빈 자료로도 통과가
          나왔어요.
        </p>

        {/* ---------- act 2 ---------- */}
        <DAct n={2} title="넉 달 만든 도구가 지워지고, 명령 두 개만 돌아왔어요" log="9월 15일 v5.0.0 에서 1차 도구가 지워졌고, 이틀 뒤 두 명령을 세 가지 원칙으로 다시 짰어요." />
        <h2 className={a.h2}><Rise text="9월 15일, 1차 도구가 지워졌어요" /></h2>
        <p className={a.p}>
          2026년 9월 15일, 소비 앱에 배포하던 하네스와 devtools 를 지우는 커밋이 올라갔어요. 커밋은 다른 개발자가 올렸고, 메시지에는 소비
          앱이 더 쓰지 않는 명령과 에이전트를 지운다고 적혀 있어요. 컴포넌트와 토큰, 스타일은 JSDoc 주석 세 곳 말고는 그대로였고, 이 변경은
          v5.0.0 으로 배포됐어요.
        </p>
        <Fig cap="v5.0.0 CHANGELOG 에 적힌 삭제 항목이에요.">
          <div className={a.dark}>
            <div className={a.removed}>
              {REMOVED.map(([n, t]) => (
                <div key={t}>
                  <strong><Count to={Number(n)} /></strong>
                  <span>{t}</span>
                </div>
              ))}
            </div>
            <p className={a.darkNote}>남은 것: 컴포넌트, 토큰, 스타일, 규약 문서(docs/contracts), 규칙 데이터(ds-rules)</p>
          </div>
        </Fig>
        <p className={a.p}>
          이틀 뒤인 9월 17일, 저는 지워진 명령 6개 중 <b>/ds-fix</b> 와 <b>/ds-make</b> 두 개만 다시 배포했어요. dev 서버도 devtools 도
          없이 Claude Code 터미널에서 바로 도는 형태로 다시 짰어요. 에이전트 15개 중에 돌아온 건 파일 하나를 맡는 <code>ds-fix-owner</code>{" "}
          하나예요.
        </p>
        <div className={a.big}>
          <strong>
            <Count to={6638} ms={700} />줄 <em>→</em> <Count to={210} from={6638} ms={1600} />줄
          </strong>
          <p>
            삭제 직전 1차 도구의 지시문은 명령 파일과 단계 파일, 에이전트 정의를 합쳐 6,638줄이었어요. 다시 배포한 두 명령과 에이전트 하나는
            합쳐 210줄이에요.
          </p>
        </div>
        <p className={a.p}>
          두 명령을 다시 짜면서 질문을 바꿨어요. 에이전트를 어떻게 더 검사할지가 아니라, 에이전트가 읽고 판단할 양을 어떻게 줄일지로요. 디자인
          시스템이 배포하는 게 무엇인지도 다시 보게 됐어요.
        </p>
        <blockquote className={a.quote}>
          <FillText lines={["공통 패키지는 컴포넌트를 배포하는 일이 아니라,", "“쓰는 기준”을 배포하는 일이에요."]} />
        </blockquote>
        <p className={a.p}>
          범위는 두 개로 좁혔어요. 기존 화면을 고치는 <b>/ds-fix</b> 와 새 화면을 만드는 <b>/ds-make</b> 예요. 두 명령은 세 가지 원칙으로
          짰어요.
        </p>
        <ol className={a.principles}>
          <li><span>1</span><b>기준은 한 곳에</b><p>규칙을 컴포넌트 JSDoc 에 쓰고, 빌드가 계약 파일 하나로 모아요</p></li>
          <li><span>2</span><b>읽을 자료는 잘라서</b><p>그 화면이 쓰는 컴포넌트의 계약만 스크립트가 잘라 줘요</p></li>
          <li><span>3</span><b>완료는 명령 출력으로</b><p>결과 코드에 대한 명령 네 개가 통과해야 끝나요</p></li>
        </ol>

        <h2 className={a.h2}><Rise text="1. 기준은 한 곳에: 규칙을 JSDoc 에 썼어요" /></h2>
        <p className={a.p}>
          언제, 어떻게 쓰는지를 문서가 아니라 컴포넌트 코드 바로 위 JSDoc 에 적었어요. 코드를 고치는 사람이 같은 파일에서 규칙도 고치니, 규칙과
          구현이 어긋날 일이 줄어요. 빌드는 이 JSDoc 을 계약 파일 ds.api.json 하나로 모아요. 지금 들어 있는 심볼은 752개예요.
        </p>
        <p className={a.p}>
          처음 퀴즈의 두 번째 위반, 표 안의 EmptyState 를 기억하시나요? 정답의 근거가 이 JSDoc 한 줄이었어요. 아래는 <code>size</code> 주석
          한 줄이 실제 수정의 근거가 되기까지의 과정이에요. 단계를 눌러 볼 수도 있어요.
        </p>
        <Fig wide>
          <JsdocChain />
        </Fig>

        <h2 className={a.h2}><Rise text="2. 읽을 자료는 잘라서: 에이전트는 판단만 해요" /></h2>
        <p className={a.p}>
          1차 도구에서는 에이전트가 자료 탐색까지 맡았어요. 지금은 탐색을 스크립트가 해요. 에이전트가 받는 건 그 화면이 쓰는 컴포넌트의 JSDoc
          과 Props 원문을 잘라 모은 파일, <b>계약 packet</b> 하나예요. packet 머리에는 “여기 없는 prop 은 존재하지 않는다.”라고 적혀 있고,
          계약에 없는 컴포넌트 이름을 넘기면 packet 을 만드는 스크립트가 exit 3 으로 끝나요.
        </p>
        <Fig wide>
          <Anatomy />
        </Fig>
        <ul className={a.list}>
          <li><b>대상 고정.</b> 페이지 진입점에서 정적 import 를 따라간 파일만 잠가요. 대상이 0건이거나 모호하면 범위를 넓히지 않고 exit 2 로 바로 실패해요.</li>
          <li><b>계약 packet.</b> 실제로 쓰는 컴포넌트의 JSDoc 과 Props 원문, ast-grep 스캔 결과, 인라인 스타일 기준선을 스크립트가 만들어요. packet 에 ‘계약 회수 실패’나 ‘사용 컴포넌트 0종’이 찍히면 고치기 전에 멈춰요. 8월 19일의 빈 packet 을 막는 규칙이에요.</li>
          <li><b>파일 하나에 에이전트 하나.</b> 파일마다 <code>ds-fix-owner</code> 에이전트를 한 메시지에서 동시에 띄워요. 한 번에 최대 8개예요. 조정 역할은 대상 코드를 읽거나 고치지 않고 결과만 모아요.</li>
        </ul>

        <h2 className={a.h2}><Rise text="3. 완료는 명령 출력으로: 말로는 끝나지 않아요" /></h2>
        <p className={a.p}>
          완료 조건은 결과 코드에 대한 명령 출력 네 개예요. 하나라도 통과하지 못하면 끝나지 않고, 통과하지 못한 파일의 에이전트만 다시 돌아요.
        </p>
        <div className={a.gates}>
          {[
            ["재스캔 위반", "0"],
            ["인라인 style", "0"],
            ["잠근 대상 밖 변경", "0줄"],
            ["tsc 신규 오류", "0"],
          ].map(([k, v]) => (
            <div key={k}>
              <span>{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <p className={a.p}>
          ds-fix.md 의 마지막 문장은 <code>게이트 출력 없이 "완료"라고 쓰지 않는다.</code> 예요. 6월에 적은 ‘말을 믿지 말고 형태를 믿어라’를,
          에이전트가 판정하는 실패 코드 37종 대신 명령 네 개로 지키게 한 거예요. 이제 실제 앱에서 돌려 볼게요.
        </p>

        {/* ---------- act 3 ---------- */}
        <DAct n={3} title="실제 앱에서 돌리자, 첫 실행은 멈췄어요" log="12월 16일, 새 화면은 45분 만에 나왔고 그 안에 퀴즈의 두 번째 위반이 남아 있었어요." />
        <h2 className={a.h2}><Rise text="12월 16일, 실제 앱에서 끝까지 돌렸어요" /></h2>
        <p className={a.p}>
          2026년 12월 16일, 실제 어드민 앱의 일회용 작업 트리에서 두 명령을 처음부터 끝까지 돌렸어요. 원본 저장소는 건드리지 않았어요. 먼저
          요구 한 줄로 새 화면을 만들고, 그 화면에 위반을 하나 넣어 고치게 했어요.
        </p>

        <h3 className={a.h3}>/ds-make: 요구 한 줄이 화면이 되기까지 45분</h3>
        <p className={a.p}>터미널에는 실제로 넣은 요구와 에이전트의 실행 단계가 나오고, 브라우저 화면에는 그 결과가 나와요.</p>
        <Fig wide>
          <MakeDemo />
        </Fig>
        <p className={a.p}>
          모듈 파일 13개(540줄)와 4개 언어 번역 파일을 새로 만들고, 라우터와 메뉴처럼 새 화면을 연결하는 기존 파일 11개만 고쳤어요. 화면은{" "}
          <code>ListPageTemplate</code>, <code>DataFilter</code>, <code>DataTable</code>, <code>ViewDrawer</code> 같은 디자인 시스템 컴포넌트로만
          조립됐고, 하드코딩 색과 인라인 스타일, <code>any</code> 는 0개였어요. 에이전트의 보고서 첫 줄은 “브라우저에서는 아직 확인하지
          않았습니다.”로 끝나요.
        </p>
        <p className={a.p}>
          요구와 다르게 만든 곳도 두 군데 있었어요. 상태 컬럼을 맨 앞으로 옮겼는데, 저장소 규칙 ‘상태 컬럼 맨 앞’이 요구보다 우선이었기
          때문이에요. 컬럼 설정 버튼은 디자인 시스템에서 deprecated 라서 뺐어요. 에이전트가 두 가지 모두 보고서에 적었어요.
        </p>
        <p className={a.p}>
          게이트는 모두 통과했지만, <b>표 안의 빈 상태에 목록용 크기(<code>md</code>)를 넣은 실수</b>가 남아 있었어요. 처음 퀴즈의 두 번째
          위반이에요. 45분도 길었어요. 계약 문서를 셸 <code>cat</code> 으로 통째로 읽는 구간이 많았어요.
        </p>
        <details className={a.more}>
          <summary>실행 기록, 실제 앱 캡처, 생성 코드 원문</summary>
          <div>
            <Terminal trace={TRACES.make} />
            <MakeEvidence />
          </div>
        </details>

        <h3 className={a.h3}>/ds-fix: 첫 실행은 고치지 않고 멈췄어요</h3>
        <p className={a.p}>
          그 화면에 위반을 하나 더 넣었어요. 표를 <code>div</code> 로 감싸고 인라인 스타일과 하드코딩 색, px 값을 넣었어요. 퀴즈의 첫 번째
          위반이에요. 그리고 페이지 파일 하나를 넘겼더니 이렇게 답했어요.
        </p>
        <Fig cap="실제 로그를 줄여 옮겼어요.">
          <Chat
            title="/ds-fix 첫 실행"
            bubbles={[
              { who: "me", text: <code>/ds-fix src/modules/lost-found/pages/LostFoundPage.tsx</code> },
              { who: "agent", text: "/ds-fix는 편집 전에 중단했습니다. LostFoundPage.tsx와 모듈의 다른 파일은 바꾸지 않았습니다." },
              { who: "agent", text: "결정론 스캔 실패: scan.mjs가 ast-grep not found로 종료됐습니다. 스킬은 이 경우 중단하라고 합니다." },
              { who: "agent", text: "owner 에이전트 없음: 정의 파일은 있지만, 스킬이 범용 에이전트 대체를 금지합니다." },
              { who: "agent", text: "기준선이 비어 있지 않음: src/modules/lost-found/ 전체가 git 미추적 상태입니다." },
            ]}
          />
        </Fig>
        <p className={a.p}>
          로그 뒷부분에는 <code>LostFoundPage.tsx:30</code> 의 인라인 스타일과 하드코딩 색도 정확히 짚어 두었어요. 위반을 보고도 고치지 않은
          거예요. 스캔 도구와 담당 에이전트, 비교할 기준선 중 하나라도 없으면 멈추게 짰기 때문이에요. 8월 19일에 고친 것과 같은 규칙이에요.
          자료가 비면 통과가 아니라 중단이에요. 이 실행으로, 명령만 복사하고 에이전트와 스캔 도구를 같이 설치하지 않으면 늘 여기서 멈춘다는
          것도 알게 됐어요.
        </p>

        <h3 className={a.h3}>/ds-fix: 두 번째 실행에서 퀴즈의 정답이 나왔어요</h3>
        <p className={a.p}>
          스캔 도구와 owner 에이전트를 설치하고 기준선을 커밋한 뒤 다시 돌리자, 잠근 파일 12개를 감사해서 위반이 있던 2개만 고쳤어요. 첫 번째
          위반인 인라인 스타일 <code>div</code> 를 지우고, 두 번째 위반인 표 안의 빈 상태를 <code>md</code> 에서 <code>sm</code> 으로
          바꿨어요. 범위 밖 변경은 0줄, 새로 생긴 tsc 오류는 없었고, 파일마다 고친 근거로 규칙 조항과 JSDoc 문장을 인용했어요. 위반 표시를
          켜고 수정 전과 후를 바꿔 보세요.
        </p>
        <Fig wide>
          <FixDemo />
        </Fig>
        <p className={a.p}>
          이 실행에서 스킬의 결함도 찾았어요. <b>규칙 스캐너가 인라인 스타일 위반을 잡지 못했어요.</b> 수정 전과 후의 스캔 결과가 둘 다
          0건이었고, 위반을 잡은 건 게이트의 <code>style={"{{"}</code> 검사였어요. 완료 조건을 스캐너 하나에 맡기지 않고 명령 여러 개로 겹쳐
          둔 덕분이었어요.
        </p>
        <details className={a.more}>
          <summary>실행 기록, 실제 diff</summary>
          <div>
            <FixEvidence />
          </div>
        </details>

        {/* ---------- act 4 ---------- */}
        <DAct n={4} title="12단계가 4단계로 줄고, 완료는 명령이 판정해요" log="1차 도구와 /ds-fix 의 차이, 두 명령이 읽는 디자인 시스템, 아직 남은 한계를 적었어요." />
        <h2 className={a.h2}><Rise text="단계는 12개에서 4개로 줄었어요" /></h2>
        <p className={a.p}>
          <code>/dd</code> 의 마지막 단계 표에는 Phase 1부터 8까지 중간 단계를 합쳐 11줄이 있고, 첫 실행 때 한 번 도는 Setup 까지 세면
          12단계예요. 사람이 고르는 한 단계를 빼면 모두 에이전트가 맡았어요. <code>/ds-fix</code> 는 4단계이고, 그중 세 단계는 스크립트가
          맡아요.
        </p>
        <Fig wide cap="왼쪽은 8월 20일 dd.md 의 단계 표, 오른쪽은 9월 17일 ds-fix.md 의 단계예요. 단계 이름은 파일에 적힌 이름을 줄였어요.">
          <DowhatPhases />
        </Fig>

        <h2 className={a.h2}><Rise text="1차 도구와 /ds-fix 를 나란히 놓으면" /></h2>
        <p className={a.p}>1막에서 적은 원인마다 무엇이 바뀌었는지 같은 줄에 놓았어요.</p>
        <DowhatCompare />
        <p className={a.p}>
          두 명령은 디자인 시스템 패키지 안에 들어 있어요. package.json 의 files 에 ds-fix.md, ds-make.md, ds-fix-owner.md 가 있어서, 소비
          앱이 디자인 시스템을 설치하면 명령도 같이 받고 <code>dowhat-ds install-agents</code> 로 프로젝트에 복사해요.
        </p>

        <h2 className={a.h2}><Rise text="두 명령이 읽는 디자인 시스템" /></h2>
        <p className={a.p}>
          두 명령은 디자인 시스템이 있어야 돌아가요. Radix UI 프리미티브 위에 CSS Modules 와 CSS 변수 토큰으로 만들었고, 런타임 스타일 엔진
          없이 <code>data-theme</code> 속성 하나로 라이트와 다크 테마가 바뀌어요. Vite 로 라이브러리를 빌드해 사설 npm 레지스트리에 semver 로
          배포하고, Storybook 과 vitest, Chromatic 화면 비교로 확인해요.
        </p>
        <dl className={a.facts}>
          <div><dt><Count to={130} />개</dt><dd>컴포넌트 (폴더 기준)</dd></div>
          <div><dt><Count to={PATTERN_COUNT} />개</dt><dd>패턴 화면</dd></div>
          <div><dt><Count to={146} />개</dt><dd>Storybook 스토리 파일</dd></div>
          <div><dt><Count to={86} />개</dt><dd>테스트 파일</dd></div>
          <div><dt><Count to={14} />종</dt><dd>토큰 파일</dd></div>
          <div><dt><Count to={752} />개</dt><dd>계약 파일 심볼</dd></div>
        </dl>
        <p className={a.p}>
          색은 원시 스케일 {SCALES.length}종과 시멘틱 토큰 {semanticCount}개의 2계층이에요. 컴포넌트는 시멘틱 토큰만 쓰기 때문에, 다크 테마는
          컴포넌트를 고치는 일이 아니라 시멘틱 토큰이 가리키는 값만 바꾸는 일이에요.
        </p>
        <Fig cap="원시 스케일(위)과 시멘틱 토큰 일부(아래, 왼쪽은 라이트, 오른쪽은 다크)예요. 실제 theme.scss 값이에요.">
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
          컴포넌트는 층으로 나눴어요. 아래 층을 조합해 위 층을 만들고, 화면은 되도록 맨 위 층인 템플릿과 패턴에서 시작해요. /ds-make 가 정본
          패턴을 복제한다는 말은 이 맨 위 층을 가져다 쓴다는 뜻이에요.
        </p>
        <Fig cap={`층별 컴포넌트 수예요. Semantic 층 7개는 표에서 뺐고, 패턴 ${PATTERN_COUNT}개는 템플릿과 컴포넌트를 조합한 정본 화면 예시예요.`}>
          <div className={a.dark}>
            <div className={a.layers}>
              {[...LAYERS].reverse().map((l) => (
                <div key={l.name}>
                  <b>{l.name}</b>
                  <span><Count to={l.items.length} /></span>
                  <p>{l.items.slice(0, 6).join(", ")}{l.items.length > 6 ? " …" : ""}</p>
                </div>
              ))}
            </div>
          </div>
        </Fig>
        <p className={a.p}>
          문서도 캡처 대신 실제 컴포넌트를 렌더해요. 컴포넌트 {DS_COMPONENTS.length}개마다 언제 쓰는지와 예시, Props 를 정리했고, Props 설명은
          계약 파일의 원문 그대로예요. 사람이 읽는 문서와 에이전트가 읽는 계약에 같은 문장이 들어 있어요.
        </p>
        <Fig wide>
          <div className={a.show}>
            {SHOWCASE.map(([id, name]) => (
              <a key={id} href={`${DS}#/components`}>
                <div>
                  <iframe src={`/ds-live/index.html?id=${id}&center`} title={name} tabIndex={-1} loading="lazy" />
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

        <h2 className={a.h2}><Rise text="직접 해 보세요" /></h2>
        <p className={a.p}>
          요구를 한 줄 쓰면 같은 디자인 시스템 컴포넌트로 페이지 전체를 그려요. 브라우저 안에서 도는 축소판이라 모델을 부르지는 않아요. 정해 둔
          규칙으로 컴포넌트를 고른 뒤, 고른 컴포넌트를 실제 JSDoc 계약과 맞춰 봐요.
        </p>
        <Fig wide>
          <TryIt />
        </Fig>

        <h2 className={a.h2}><Rise text="아직 남은 것" /></h2>
        <ul className={a.list}>
          <li>규칙 스캐너에 인라인 스타일과 하드코딩 색 규칙이 없어요. 12월 16일에는 게이트의 <code>style={"{{"}</code> 검사가 대신 잡았어요.</li>
          <li>두 명령이 실제로 돌린 게이트가 달랐어요. 12월 16일에 /ds-make 는 <code>pnpm gates</code> 와 소비 앱 전체 tsc 까지 돌렸지만, /ds-fix 게이트에는 둘 다 없어요. 하나의 스크립트로 합쳐야 해요.</li>
          <li>/ds-make 는 45분이 걸렸어요. 계약 문서를 통째로 읽는 구간을, 필요한 조항만 읽게 줄여야 해요.</li>
          <li>기준 패턴은 Storybook 예시에 기대고, 기능 배치가 맞는지는 아직 사람이 봐요. 12월 16일 생성 코드에도 <code>queryFn</code> 안의 상태 변경과 <code>id!</code> 단언이 남아 있었어요.</li>
        </ul>
        <p className={a.p}>
          넉 달 동안 만든 1차 도구에서 지금까지 남은 건 명령 두 개와 에이전트 하나, 그리고 8월 19일에 코드로 넣은 규칙 하나예요. 자료가 비면
          통과가 아니라 중단이에요.
        </p>

        <h2 className={a.h2}><Rise text="근거" /></h2>
        <ul className={e.evidence}>
          {EVIDENCE.map(([path, what]) => (
            <li key={path}><code>{path}</code><span>{what}</span></li>
          ))}
        </ul>
      </main>
      <footer className={a.foot}>© 2026 양우정. 코드와 문서를 허락 없이 복제하거나 수집하거나 AI 학습에 쓸 수 없습니다.</footer>
    </div>
  );
}
