// /case/dowhat: the agent tooling around one design system, told as four acts.
// One line: an agent could report "0 violations" and nobody could check it. Now a script cuts what the agent reads and
//   four commands decide when it is done; on a real app the first run, missing its scan tool, stopped without editing,
//   and the second fixed the two violations only, citing a rule for each.
// Act 1 (May to Aug 2026): /dd gains experts, phases and public skills, the command file is cut and grows back, the
//   gates check the yaml the agents wrote, devtools moves checking to a dev server, an empty packet passes as clean.
// Act 2: the question becomes "find and use the component that already exists"; v5.0.0 removes the first tool
//   (the removal commit 8b51fc79 is another developer's, evidence only); /ds-fix and /ds-make come back on three rules
//   (own commit f0e70d39).
// Act 3: the two commands on a throwaway worktree of a real admin app (docs/evidence/2026-12-15).
// Act 4: 12 phases to 4, shipped inside the package with no server.
// Sources: design-system repo git history (own commits by author name), dd.md and scripts/dd-gate.mjs at 90097a95,
// commit bodies f0e06811 b9b11069 c3b1686b b598721e, CHANGELOG 5.0.0, ds-fix.md and package.json at f0e70d39,
// docs/evidence/2026-12-15/*, career description v3.1 (background, causes, team lead's part).
// Instruction line totals (git ls-tree + line count of dd.md, top-level .claude/dd/*.md, .claude/agents/*.md; the
// .claude/dd/archive copies, 1,714 lines no agent reads, are left out): 6,389 before b9b11069, 4,342 after it, 7,353 at
// 8b489462 (v5.6), 4,547 at 8d93fecd (v6.3), 4,924 at 8b51fc79~1; 210 at f0e70d39 (ds-fix.md 103 + ds-make.md 65 +
// ds-fix-owner.md 42). With the archive the last two would be 6,261 and 6,638; Act 2 uses the same count as Act 1 (4,924).
// Act 1 numbers on runs come from docs/analysis/14 and 15 (another developer's commits, measured runs): 19 to 26 agents
// per run, a 670k-token main session, phase 4 ending at 82.4 minutes. The split into phase files and the first dd-gate
// (v6.0, 7a9c2201) are another developer's; the gate checks added after it and the self-report rules are own commits.
// Editing notes (not repeated in captions): the quiz code is shortened from ds-fix.diff and split for phones; the chat
// bubbles are shortened from ds-fix-1.log; the empty-packet table leaves out the app name and screen path.
// Kept off the page (limits, not the story): the rule scanner has no inline-style or hard-coded colour rule; /ds-make and
// /ds-fix ran different gate sets; /ds-make took about 45 minutes, much of it reading whole contract files; reference
// patterns lean on Storybook examples and layout placement is still reviewed by a person; the generated code kept a
// state change inside queryFn and an `id!` assertion.
import a from "./case/article.module.css";
import c from "./case/case.module.css";
import { useHead } from "./case/DocShell";
import { Chat, ViolationQuiz } from "./case/Immersive";
import { Cap, Count, Replay, Rise, useReveal } from "./case/motion";
import { Anatomy, FixDemo, FixEvidence, JsdocChain, MakeDemo, MakeEvidence } from "./case/SkillDemos";
import s from "./case/story.module.css";
import e from "./episodes/episode.module.css";
import { Hero } from "./episodes/heroes";
import { Act } from "./episodes/acts";
import { DowhatCompare, DowhatPhases } from "./episodes/dowhatPhases";
import { DowhatGate } from "./episodes/dowhatGate";
import { DowhatLines } from "./episodes/dowhatLines";
import ph from "./episodes/dowhatPhases.module.css";
import Terminal from "./case/Terminal";
import { TRACES } from "./case/traces";
import TryIt from "./case/TryIt";

function DAct({ n, title, log }: { n: 1 | 2 | 3 | 4; title: string; log: string }) {
  return <Act slug="dowhat" n={n} title={title} log={log} />;
}

const DS = "/case/dowhat/ds";

const SOURCES = ["/dd 명령 파일 3,054줄", "규약 문서 docs/contracts", "컴포넌트 타입", "Storybook 예시", "외부 스킬 7종"];
const SYMPTOMS = ["타입을 일부만 인용", "판정이 실행마다 다름", "빈 자료로 clean"];

const EVIDENCE: [string, string][] = [
  ["git log, 디자인 시스템 저장소", "전체 커밋 1,294개 중 본인 커밋 1,055개 (작성자 이름 기준)"],
  ["커밋 f0e06811 (2026-06-02)", "v3.6, 원칙 “말(Word)을 믿지 말고, 형태(Code)를 믿어라”, 실패 코드 37종"],
  ["커밋 b9b11069 (2026-06-05)", "명령 파일 3,054줄 → 1,007줄, 실행 절차 2,203줄 삭제, 총괄은 에이전트 호출과 결과 받기만"],
  ["커밋 5b29b3c5 (2026-06-09)", "에이전트 정의 11개에 규약 문서 원문 자동 삽입"],
  ["커밋 7a9c2201 (2026-06-10, 다른 개발자)", "v6.0, 명령 파일을 단계 파일로 분리, dd-gate.mjs 첫 버전"],
  ["docs/analysis/14-dd-context-blowup.md (다른 개발자 커밋)", "실행 1회에 에이전트 19개에서 26개, 메인 세션 컨텍스트 67만 토큰, 압축과 품질 저하로 최종 산출 미완"],
  ["커밋 ff14167a, 736b9dcc (2026-06-11)", "코드를 쓰는 단계의 게이트에 diff 0줄, 찾을 수 없는 grep 근거, 빠진 필수 규칙 검사 추가"],
  [".claude/commands/dd.md, scripts/dd-gate.mjs (90097a95)", "단계 표 11줄과 Setup, 단계마다 에이전트가 쓴 yaml 을 게이트가 키 존재만 검사"],
  [".claude/dd/phase-8-verify.md, dd-gate.mjs phase8() (7a9c2201, 90097a95)", "verify.yaml 스키마와 예시, phase8() 은 v6.0 부터 바뀌지 않고 verify_result 와 missing 두 키의 정규식만 검사, 총괄의 grep 재검증과 보고는 지시문"],
  ["docs/analysis/15-dd-timing-vs-handoff.md (다른 개발자 커밋)", "dd-gate --timing 실측, 4단계 종료까지 82.4분, 사용자 확인 대기를 포함한 전체 105.9분"],
  ["커밋 c3b1686b (2026-08-07)", "dev 서버 검증의 실제 실행 분석, 50분"],
  ["커밋 b598721e (2026-08-19)", "같은 화면이 폴더로는 계약 17종, 매니페스트로는 0종, 경고 없이 exit 0, 판정은 clean. 앱 래퍼 안의 오버레이 누락, 대상 0개에서 complete 참까지 결함 3건"],
  ["CHANGELOG 5.0.0, 커밋 8b51fc79 (2026-09-15, 다른 개발자)", "1차 도구 삭제: 에이전트, 명령 6개, bin 11개, devtools export 2개"],
  ["커밋 f0e70d39 (2026-09-17)", "ds-fix.md 103줄, ds-make.md 65줄, ds-fix-owner.md 42줄, package.json files 와 dependencies"],
  ["git ls-tree, 지시문 줄 수", "명령 파일, 단계 파일, 에이전트 정의 합계 6,389 → 4,342 (06-05) → 7,353 (06-10) → 4,547 (06-19) → 4,924 (09-15 삭제 직전, 보관 폴더 사본 1,714줄을 더하면 6,638), 210 (09-17)"],
  ["docs/evidence/2026-12-15", "ds-skills-test.md, ds-make.log, ds-fix-1.log, ds-fix-2.log, ds-fix.diff"],
];

const REVEAL = `main > *, .${a.steps} > li, .${a.show} > a, .${a.layers} > div, .${a.verdicts} > span, .${a.timeline} > li, .${a.facts} > div, .${a.removed} > div, .${a.list} > li, .${a.principles} > li, .${ph.list} > li, .${ph.row}, .${e.evidence} > li`;

function Fig({ children, wide, cap }: { children: React.ReactNode; wide?: boolean; cap?: React.ReactNode }) {
  return (
    <figure className={a.fig} data-wide={wide || undefined}>
      <Replay>{children}</Replay>
      {cap && <figcaption><Cap>{cap}</Cap></figcaption>}
    </figure>
  );
}

export default function DowhatCase() {
  useHead();
  const ref = useReveal(REVEAL);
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

      <Hero slug="dowhat" no="01" company="두왓" name="Design System" period="2025.10 – 진행 중, v5.0.3" title={["‘위반 0건’이라는 보고 대신", "명령 네 개가 완료를 정한다"]} />

      <main className={a.col}>
        {/* the project overview, as on every other case page (경력기술서 v3.1 개요, 투입인원, 기여도, 기술스택) */}
        <div className={e.meta}>
          <p className={e.about}>
            <span>프로젝트</span>
            <b>
              호텔 운영 어드민이 쓰는 사내 React 디자인 시스템 패키지예요. Radix UI 프리미티브와 CSS Modules, 두 층으로 나눈 CSS 변수 토큰으로 만들었고, 사설 npm
              레지스트리에 버전을 붙여 배포해요. 패키지에 정적 분석 스크립트와 Claude Code 명령 /ds-fix, /ds-make 를 함께 넣어서, 어드민 화면이 디자인 시스템 규칙을
              지키는지 명령 출력으로 확인해요.
            </b>
          </p>
          <div><span>투입</span><b>프론트엔드 1명 (본인), 팀장과 원인 분석과 문서 정리를 함께 함</b></div>
          <div><span>기여도</span><b>80% (커밋 1,294건 중 1,055건)</b></div>
          <div><span>스택</span><b>React, TypeScript, Radix UI, CSS Modules, Vite, Storybook, vitest, Chromatic, ts-morph, Claude Code</b></div>
        </div>

        {/* ---------- opening: the quiz ---------- */}
        <div className={a.intro}>
          <p>시작하기 전에 문제 하나 내 볼게요.</p>
          <p>
            아래는 운영 어드민의 분실물 관리 화면 코드 일부예요. 쓰인 컴포넌트는 전부 저희 디자인 시스템에 실제로 있는 것들이에요. 이 중
            디자인 시스템 규칙을 어긴 곳은 몇 군데일까요?
          </p>
        </div>
        <Fig>
          <ViolationQuiz />
        </Fig>
        <p className={a.p}>
          디자인 시스템에 컴포넌트가 늘수록 두 번째 위반 같은 실수가 잦아졌어요. 어드민 화면을 만드는 개발자도, 같은 화면을 만드는 AI 코딩 에이전트도 이미 있는 컴포넌트를 찾지 못해 비슷한 것을 새로 만들거나, 찾아도 크기와
          쓰임을 잘못 골랐어요. Storybook 예시 화면을 늘려 봤지만, 새 화면이 만들어지는 속도를 따라가지 못했어요.
        </p>
        <p className={a.p}>
          그래서 AI 에이전트가 디자인 시스템 규칙대로 화면을 고치게 하는 도구를 만들었어요. 처음에는 검증 단계를 계속 붙였는데, 에이전트가 ‘위반
          0건’이라고 보고해도 그 말이 맞는지 확인할 방법이 없었어요. 지금은 에이전트에게 줄 자료를 스크립트가 잘라 주고, 끝났는지는 명령 네 개의
          출력이 정해요. 실제 어드민 앱에서 돌려 보니, 판정 자료를 만들 도구가 빠진 첫 실행은 아무것도 고치지 않고 멈췄고, 두 번째 실행은 위반이
          있던 두 곳만 고치고 파일마다 근거 조항을 달았어요.
        </p>
        <p className={a.p}>
          저는 두왓에서 운영 어드민이 함께 쓰는 React 디자인 시스템 패키지를 만들고 있어요. 저장소 커밋 1,294개 중 1,055개가 제 커밋이고, 원인
          분석과 문서 정리는 팀장님과 함께했어요.
        </p>

        {/* ---------- act 1 ---------- */}
        <DAct n={1} title="검증을 더해도 ‘통과’는 믿을 수 없었다" log="1차 도구 /dd 에 검증을 붙인 방법과, 방법마다 막힌 이유예요." />
        <h2 className={a.h2}><Rise text="원칙은 ‘말을 믿지 말고 형태를 믿어라’였어요" /></h2>
        <p className={a.p}>
          1차 도구 <code>/dd</code> 는 명령 파일 하나가 규칙을 설명하고, 영역별 전문가 에이전트가 화면을 나눠 맡는 구조였어요. v3.6 에서 이
          도구의 원칙을 “말(Word)을 믿지 말고, 형태(Code)를 믿어라”로 정하고, 에이전트가 판정할 실패 코드를 37종까지 만들었어요. 에이전트가
          ‘고쳤다’고 말해도 그 말 대신 결과 코드를 보겠다는 뜻이었어요.
        </p>
        <p className={a.p}>
          원칙은 맞았지만, 지키는 방법이 문제였어요. 잘못 쓴 컴포넌트가 나올 때마다 저는 검사를 하나씩 더 붙였어요.
        </p>

        <h3 className={a.h3}>전문가를 늘리자 읽을 양이 늘었어요</h3>
        <p className={a.p}>
          화면 영역마다 전문가 에이전트를 두고, 정찰과 라우팅을 맡는 에이전트를 더하면서 한 화면이 거치는 단계도 늘었어요. 공개된 디자인
          스킬도 여러 종 붙였어요. 전문가와 스킬이 하나 늘 때마다 에이전트가 읽을 지시문도 같이 늘었어요.
        </p>
        <p className={a.p}>
          만들어진 화면은 헤더, 목록, 버튼 같은 <b>구성은 맞아도 기능 배치가 틀린</b> 경우가 많았어요. <code>/dd</code> 는 실행 한 번에 에이전트를 19개에서
          26개까지 띄웠어요. 한 실행에서는 총괄 세션의 컨텍스트가 67만 토큰까지 찼고, 앞 내용을 줄여 요약하는 컨텍스트 압축이 일어나면서 최종 결과를
          끝까지 내지 못했어요. 단계마다 걸린 시간을 잰 실행에서는 코드를 쓰기도 전에, 배치를 정해 사람에게 확인받는 단계에 이르기까지만
          82분이 걸렸어요. 개발자는 그만큼 기다린 뒤에도 기능 배치를 다시 손봐야 했어요.
        </p>

        <h3 className={a.h3}>명령 파일을 줄여도 지시문은 다시 늘었어요</h3>
        <p className={a.p}>
          읽을 양을 줄이려고 명령 파일을 3,054줄에서 1,007줄로 다시 썼어요. 총괄 에이전트에게는 전문가를 부르고 결과를 받는 순서만 남기고,
          분석과 검토는 모두 전문가에게 넘겼어요. 그런데 에이전트가 읽는 지시문은 명령 파일 말고도 단계 파일과 에이전트 정의에 있었어요. 아래
          막대는 이 셋을 나눠 센 줄 수예요.
        </p>
        <Fig wide cap="막대 하나가 한 시점의 지시문이에요. 에이전트 정의는 같은 폴더에 있던 다른 명령의 에이전트까지 셌고, 보관 폴더에 남겨 둔 옛 명령 파일 사본은 에이전트가 읽지 않아 뺐어요.">
          <DowhatLines />
        </Fig>
        <p className={a.p}>
          다시 쓴 직후에는 합계가 4,342줄로 줄었어요. 그런데 에이전트가 단계를 건너뛰거나 순서를 어길 때마다 그걸 막는 규칙을 명령 파일에
          더했고, 에이전트 정의에는 규약 문서 원문을 그대로 넣었어요. 그러자 지시문은 다시 쓰기 전보다 길어졌어요. v6.0 에서 다른 개발자가
          단계별 규칙을 단계 파일로 나누면서 명령 파일은 150줄까지 줄었지만, 규칙은 단계 파일로 옮겨 갔을 뿐이에요. 저도 그 뒤로 단계 파일에
          규칙을 계속 더했어요. 1차 도구를 빼기 직전까지 에이전트가 읽는 지시문은 처음의 4분의 3 정도로 남아 있었어요.
        </p>

        <h3 className={a.h3}>게이트가 검사한 건 에이전트가 쓴 보고였어요</h3>
        <p className={a.p}>
          v6.0 부터는 단계가 끝날 때마다 검사 스크립트(게이트)를 돌리고, 통과해야 다음 단계로 넘어가게 되어 있었어요. 저는 코드를 쓰는
          단계의 게이트에 실제 diff 가 없거나 에이전트가 적어 낸 근거가 코드에 없으면 실패하는 검사를 더했고, 명령 파일에는 에이전트가 스스로
          한 보고만 받고 통과시키지 말라는 규칙을 넣었어요. 하지만 완료를 정하는 마지막 이중 검수 단계의 게이트는 그대로였어요. 이 게이트가
          읽은 건 planner 에이전트가 직접 써 낸 <code>verify.yaml</code> 한 파일이었고, 그 파일이 있는지와 그 안에{" "}
          <code>verify_result</code> 와 <code>missing</code> 두 키가 있는지만 확인했어요.
        </p>
        <Fig wide cap="verify.yaml 의 값은 8단계 규칙 파일에 있는 예시를 줄인 데모용이에요. 게이트가 쓰는 두 정규식과 출력 문구는 dd-gate.mjs 그대로예요.">
          <DowhatGate />
        </Fig>
        <p className={a.p}>
          판단을 틀리게 적어도 게이트는 <code>GATE PASS</code> 를 냈고, <code>missing</code> 줄 하나가 빠져야만 실패했어요. 적힌 판단을 다시
          확인하는 일은 총괄 에이전트에게 직접 grep 해 보라는 지시문으로만 남았고, 그 결과도 총괄 에이전트가 스스로 보고했어요. 원칙과 달리,
          완료는 여전히 에이전트의 말이었어요.
        </p>

        <h3 className={a.h3}>dev 서버로 옮겨도 완료는 서버의 응답이었어요</h3>
        <p className={a.p}>
          다음에는 검증을 어드민 앱의 dev 서버로 옮겼어요. 개발자가 띄워 둔 화면을 판정하는 동안에는 devtools 가 그 화면을 덮어 손대지 못하게
          하고, 뒤에서 도는 에이전트 세션이 위반을 판정하고 고치는 구조였어요. 개발자는 dev 서버를 계속 띄워 두고 판정이 끝나기를 기다려야 했어요. 여기서도 끝났다는 신호는 결과
          코드가 아니라 서버가 돌려준 ‘적용됨(applied)’ 응답이었어요.
        </p>

        <h3 className={a.h3}>그러다 빈 자료로 ‘위반 0건’이 나왔어요</h3>
        <p className={a.p}>
          판정 에이전트는 화면이 쓰는 컴포넌트의 계약, 곧 JSDoc 과 Props 정의를 받아 조항마다 따져요. 그런데 같은 화면을 넘기는 방식만 바꿨는데
          계약 수가 달라졌어요. 파일 목록(매니페스트)으로 넘기면 경로가 한 단계 어긋나서 파일이 전부 빠졌고, 계약을 모으는 스크립트는 경고 없이
          정상 종료 신호(exit 0)를 냈어요.
        </p>
        <Fig cap="같은 화면인데 넘기는 방식만 바꾸자 계약이 17종에서 0종이 됐고, 판정은 통과였어요.">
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
          계약이 0종이면 따져 볼 조항도 0개라서, 판정 에이전트는 위반이 없다는 결과(clean)를 냈어요. 같은 화면에서 찾은 결함 두 개도 같은
          모양이었어요. 앱이 자기 래퍼로 감싼 서랍과 대화상자는 검사 목록에서 통째로 빠졌고, 검사할 대상이 0개면 ‘완료’가 그대로 참이 됐어요.
          셋 다 ‘실패’가 아니라 ‘성공처럼 보이는 빈 결과’였어요. ‘말을 믿지 말고 형태를 믿어라’를 원칙으로 둔 도구가, 아무것도 검사하지 않고
          통과를 낸 거예요. 검사를 더 붙이는 방향으로는 이 빈 결과를 막을 수 없었어요.
        </p>

        {/* ---------- act 2 ---------- */}
        <DAct n={2} title="검사를 늘리는 대신, 있는 컴포넌트를 찾게 했다" log="1차 도구를 그만 고치고, 두 명령만 세 가지 원칙으로 다시 짰어요." />
        <h2 className={a.h2}><Rise text="검증이 모자란 게 아니라, 기준이 흩어져 있었어요" /></h2>
        <p className={a.p}>
          팀장님과 실패한 실행들을 놓고 원인을 정리했어요. 에이전트가 화면 하나를 고칠 때 읽어야 하는 자료가 다섯 곳에 나뉘어 있었어요.
        </p>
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
          에이전트는 이 자료를 화면마다 다시 찾았고, 타입 정의를 일부만 인용해서 같은 화면을 두고도 판정이 실행마다 달랐어요. 고칠 범위는 심볼
          이름을 도메인 전체에서 검색해 잡았기 때문에, 한 화면을 고치려다 다른 파일까지 건드릴 수 있었어요. 완료는 에이전트가 쓴 파일과 서버의
          응답으로 판정했어요. 검증 단계를 늘리는 방식은 이 중 어느 것도 줄이지 못하고, 에이전트가 판단할 양만 늘렸어요.
        </p>
        <p className={a.p}>
          그래서 1차 도구를 더 고치지 않기로 했어요. v5.0.0 에서 1차 도구의 명령과 에이전트, devtools 가 패키지에서 빠졌고, 컴포넌트와 토큰,
          스타일은 그대로 남았어요.
        </p>

        <h2 className={a.h2}><Rise text="명령 두 개, 지시문 210줄" /></h2>
        <p className={a.p}>
          원인을 이렇게 보고 나니 풀 문제도 달라졌어요. ‘에이전트를 어떻게 더 검사할까’가 아니라 ‘새로 만들기 전에 이미 있는 컴포넌트를 정확히
          찾아 쓰게 하려면 무엇을 줘야 할까’였어요. 그게 필요한 순간은 둘이에요. 기존 화면을 고칠 때와 새 화면을 만들 때예요. 그래서 범위를 기존
          화면을 고치는 <b>/ds-fix</b> 와 새 화면을 만드는 <b>/ds-make</b> 두 명령으로 좁혔어요.
        </p>
        <p className={a.p}>
          두 명령은 dev 서버 없이 Claude Code 터미널에서 바로 돌아요. 에이전트는 파일 하나를 맡는 <code>ds-fix-owner</code> 하나만 다시 두었어요.
          판정만 하던 에이전트는 되살리지 않았어요. 판정은 에이전트의 말 대신 명령이 맡기로 했기 때문이에요.
        </p>
        <div className={a.big}>
          <strong>
            <Count to={4924} ms={700} />줄 <em>→</em> <Count to={210} from={4924} ms={1600} />줄
          </strong>
          <p>
            v5.0.0 직전 1차 도구의 지시문은 명령 파일과 단계 파일, 에이전트 정의를 합쳐 4,924줄이었어요. 다시 짠 두 명령과 에이전트 하나는
            합쳐 210줄이에요.
          </p>
        </div>
        <p className={a.p}>두 명령은 세 가지 원칙으로 짰어요. 원칙마다 1차 도구에서 본 문제 하나를 막아요.</p>
        <ol className={a.principles}>
          <li><span>1</span><b>기준은 한 곳에</b><p>규칙을 컴포넌트 JSDoc 에 쓰고, 빌드가 계약 파일 하나로 모아요</p></li>
          <li><span>2</span><b>읽을 자료는 잘라서</b><p>그 화면이 쓰는 컴포넌트의 계약만 스크립트가 잘라 줘요</p></li>
          <li><span>3</span><b>완료는 명령 출력으로</b><p>결과 코드에 대한 명령 네 개가 통과해야 끝나요</p></li>
        </ol>

        <h2 className={a.h2}><Rise text="1. 기준은 한 곳에: 규칙을 JSDoc 에 썼어요" /></h2>
        <p className={a.p}>
          기준이 다섯 곳에 있으면 에이전트는 그중 일부만 읽고 판정해요. 그래서 언제, 어떻게 쓰는지를 문서가 아니라 컴포넌트 코드 바로 위 JSDoc
          에 적었어요. 컴포넌트를 고치는 사람이 같은 파일에서 규칙도 고치니, 규칙과 구현이 어긋나지 않아요. 빌드는 이 JSDoc 을 계약 파일 하나로
          모으고, 에이전트는 그 파일만 기준으로 읽어요.
        </p>
        <p className={a.p}>
          퀴즈의 두 번째 위반, 표 안의 EmptyState 를 기억하시나요? 정답의 근거가 이 JSDoc 한 줄이었어요. 아래는 <code>size</code> 주석 한 줄이
          실제 수정의 근거가 되기까지의 과정이에요. 단계를 눌러 볼 수도 있어요.
        </p>
        <Fig wide>
          <JsdocChain />
        </Fig>

        <h2 className={a.h2}><Rise text="2. 읽을 자료는 스크립트가 잘라 줘요" /></h2>
        <p className={a.p}>
          1차 도구에서는 자료를 찾는 일까지 에이전트가 맡았고, 그래서 읽은 범위가 실행마다 달랐어요. 지금은 찾는 일을 스크립트가 하고, 에이전트는
          받은 자료로 판단만 해요. 스크립트는 먼저 페이지 진입점에서 정적 import 를 따라간 파일만 고칠 대상으로 잠가요. 대상이 없거나 모호하면
          범위를 넓혀 다시 찾지 않고 바로 실패해요.
        </p>
        <p className={a.p}>
          그다음 그 파일들이 실제로 쓰는 컴포넌트의 JSDoc 과 Props 원문만 잘라 한 파일에 모아요. 이 묶음을 계약 packet 이라고 불러요. packet
          머리에는 “여기 없는 prop 은 존재하지 않는다.”라고 적혀 있고, 계약에 없는 컴포넌트 이름을 넘기면 packet 을 만드는 스크립트가 실패해요.
          packet 에 ‘계약 회수 실패’나 ‘사용 컴포넌트 0종’이 찍히면 고치기 전에 멈춰요. 1막의 빈 결과를 막으려고 넣은 규칙이에요. 자료가 비면
          통과가 아니라 중단이에요.
        </p>
        <Fig wide>
          <Anatomy />
        </Fig>
        <p className={a.p}>
          고치는 일은 파일마다 <code>ds-fix-owner</code> 에이전트 하나가 맡아요. 한 번에 최대 8개를 동시에 띄우고, 에이전트마다 자기 파일과
          packet 에서 자기 파일에 해당하는 부분만 봐요. 전체를 조정하는 쪽은 대상 코드를 읽거나 고치지 않고 결과만 모아요.
        </p>

        <h2 className={a.h2}><Rise text="3. 끝났는지는 명령 출력이 정해요" /></h2>
        <p className={a.p}>
          1차 도구의 완료는 에이전트가 쓴 파일과 서버의 응답이었어요. 둘 다 결과 코드를 보지 않아요. 그래서 완료 조건을 결과 코드에 대해 돌리는 명령
          네 개로 바꿨어요. 하나라도 통과하지 못하면 끝나지 않고, 통과하지 못한 파일의 에이전트만 위반 내용을 받아 다시 돌아요.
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
          네 명령은 남은 위반을 다시 스캔하고, 인라인 스타일을 찾고, 잠근 파일 밖에서 바뀐 줄을 세고, 새로 생긴 타입 오류를 확인해요. 에이전트는
          보고할 때 이 출력을 그대로 붙여야 하고, 명령 파일의 마지막 문장은 <code>게이트 출력 없이 "완료"라고 쓰지 않는다.</code> 예요. 1차 도구가
          에이전트에게 맡겼던 ‘말을 믿지 말고 형태를 믿어라’를 이제는 명령이 지켜요.
        </p>
        <p className={a.p}>이 세 원칙대로 짠 두 명령을 실제 앱에서 돌려 봤어요.</p>

        {/* ---------- act 3 ---------- */}
        <DAct n={3} title="자료가 없으면 멈추고, 있으면 두 곳만 고쳤다" log="실제 어드민 앱에서 두 명령을 처음부터 끝까지 돌렸어요." />
        <h2 className={a.h2}><Rise text="분실물 관리 화면 하나로 시험했어요" /></h2>
        <p className={a.p}>
          운영 어드민 앱을 일회용 작업 트리로 떼어 내고, 원본 저장소는 건드리지 않은 채 두 명령을 돌렸어요. 먼저 <b>/ds-make</b> 에 요구 한 줄을
          주어 분실물 관리 목록 화면을 만들게 하고, 그 화면에 일부러 위반을 하나 넣은 뒤 <b>/ds-fix</b> 로 고치게 했어요.
        </p>

        <h3 className={a.h3}>/ds-make: 있는 컴포넌트로만 화면을 만들었어요</h3>
        <p className={a.p}>터미널에는 실제로 넣은 요구와 에이전트의 실행 단계가 나오고, 브라우저 화면에는 그 결과가 나와요.</p>
        <Fig wide>
          <MakeDemo />
        </Fig>
        <p className={a.p}>
          화면은 <code>ListPageTemplate</code>, <code>DataFilter</code>, <code>DataTable</code>, <code>ViewDrawer</code> 같은 디자인 시스템
          컴포넌트로만 조립됐고, 하드코딩 색과 인라인 스타일은 하나도 없었어요. 요구와 다르게 만든 곳은 두 군데였고, 둘 다 이유를 보고서에
          적었어요. 상태 컬럼은 저장소 규칙 ‘상태 컬럼 맨 앞’이 요구보다 우선이라 맨 앞으로 옮겼고, 컬럼 설정 버튼은 디자인 시스템에서 더 쓰지 않기로 한
          컴포넌트라 뺐어요.
        </p>
        <p className={a.p}>
          명령 출력은 모두 통과했지만, 표 안의 빈 상태에 목록용 크기(<code>md</code>)를 넣은 실수가 하나 남았어요. 퀴즈의 두 번째 위반이에요. 이
          실수는 다음 단계의 /ds-fix 가 잡았어요.
        </p>
        <details className={a.more}>
          <summary>실행 기록, 실제 앱 캡처, 생성 코드 원문</summary>
          <div>
            <Terminal trace={TRACES.make} />
            <MakeEvidence />
          </div>
        </details>

        <h3 className={a.h3}>/ds-fix 첫 실행: 위반을 보고도 고치지 않았어요</h3>
        <p className={a.p}>
          그 화면의 표를 <code>div</code> 로 감싸고 인라인 스타일과 하드코딩 색, px 값을 넣었어요. 퀴즈의 첫 번째 위반이에요. 그리고 페이지 파일
          하나를 넘겼더니 이렇게 답했어요.
        </p>
        <Fig cap="스캔 도구, 담당 에이전트, 비교할 기준선 중 하나라도 없으면 편집 전에 멈춰요.">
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
          이 작업 트리에는 명령 파일만 복사해 두었고, 스캔 도구와 파일 담당 에이전트는 설치되어 있지 않았어요. 명령은 그 사실을 먼저 확인하고
          편집 전에 멈췄어요. 로그 뒷부분에는 <code>LostFoundPage.tsx:30</code> 의 인라인 스타일과 하드코딩 색을 정확히 짚어 두었지만, 그걸
          고치지도, ‘위반 0건’이라고 보고하지도 않았어요. 1차 도구였다면 빈 판정 자료로 통과를 냈을 상황이에요. 판정 자료를 만들 수 없으면
          멈추도록 짠 규칙이 실제 앱에서 그대로 동작했어요.
        </p>

        <h3 className={a.h3}>/ds-fix 두 번째 실행: 파일 12개 중 2개만 고쳤어요</h3>
        <p className={a.p}>
          스캔 도구와 담당 에이전트를 설치하고 작업 트리의 현재 상태를 git 기준선으로 저장한 뒤 다시 돌렸어요. 명령은 페이지에서 이어진 파일 12개를
          잠그고 파일마다 에이전트를 띄웠고, 위반이 있던 2개만 고쳤어요. 인라인 스타일을 넣은 <code>div</code> 는 지우고, 표 안의 빈 상태는{" "}
          <code>md</code> 에서 <code>sm</code> 으로 바꿨어요. 잠근 파일 밖에서 바뀐 줄은 0줄, 새로 생긴 타입 오류도 0개였어요.
        </p>
        <p className={a.p}>
          파일마다 고친 근거도 달려 있었어요. 빈 상태 크기는 EmptyState JSDoc 의 “compact, embedded contexts” 문장을, <code>div</code>{" "}
          제거는 저장소 규칙의 인라인 스타일 금지 조항을 인용했어요. 리뷰하는 사람은 왜 고쳤는지 묻지 않고 인용된 문장만 확인하면 돼요. 위반 표시를
          켜고 수정 전과 후를 바꿔 보세요.
        </p>
        <Fig wide>
          <FixDemo />
        </Fig>
        <p className={a.p}>
          이 실행에서 완료 조건을 명령 여러 개로 겹쳐 둔 이유도 드러났어요. 규칙 스캐너는 인라인 스타일 위반을 잡지 못해서, 수정 전과 후의 스캔
          결과가 둘 다 0건이었어요. 이 위반을 잡은 건 또 다른 게이트인 <code>style={"{{"}</code> 검색이었어요. 스캐너 결과만 보면 이 파일은 처음부터
          위반 0건이었어요.
        </p>
        <details className={a.more}>
          <summary>실행 기록, 실제 diff</summary>
          <div>
            <FixEvidence />
          </div>
        </details>

        {/* ---------- act 4 ---------- */}
        <DAct n={4} title="12단계는 4단계로, 상시 서버 없이 패키지 안으로" log="에이전트가 맡던 일 대부분이 스크립트와 명령으로 옮겨 갔어요." />
        <h2 className={a.h2}><Rise text="네 단계 중 세 단계는 스크립트가 맡아요" /></h2>
        <p className={a.p}>
          <code>/dd</code> 의 마지막 단계 표에는 중간 단계를 합쳐 11줄이 있고, 첫 실행 때 한 번 도는 준비 단계까지 세면 12단계예요. 사람이 고르는 한
          단계를 빼면 모두 에이전트가 맡았어요. <code>/ds-fix</code> 는 4단계이고, 에이전트가 맡는 건 파일을 고치는 한 단계뿐이에요. 에이전트가
          읽을 자료를 정하는 일과 끝났는지 판정하는 일은 스크립트와 명령이 해요.
        </p>
        <Fig wide cap="사람이 고르는 한 단계를 빼면 /dd 는 모든 단계를 에이전트가, /ds-fix 는 고치는 단계만 에이전트가 맡아요.">
          <DowhatPhases />
        </Fig>
        <p className={a.p}>1막에서 본 문제마다 무엇이 바뀌었는지 같은 줄에 놓았어요.</p>
        <DowhatCompare />

        <h2 className={a.h2}><Rise text="디자인 시스템을 설치하면 명령도 같이 와요" /></h2>
        <p className={a.p}>
          띄워 둘 서버가 없으니, 명령을 나눠 주는 방법은 패키지 설치 하나로 충분했어요. 명령 파일 두 개와 담당 에이전트 정의, 대상을 잠그고 packet
          을 만드는 스크립트가 모두 디자인 시스템 패키지에 들어 있고, 스캔 도구(ast-grep)와 코드 분석 도구(ts-morph)도 패키지의 의존성으로 같이
          설치돼요. 어드민 앱 개발자가 디자인 시스템을 설치한 뒤 <code>dowhat-ds install-agents</code> 를 한 번 돌리면 명령과 에이전트가
          프로젝트에 복사돼요. 첫 실행을 멈추게 했던 스캔 도구와 담당 에이전트가 이 설치 한 번으로 같이 들어와요.
        </p>
        <p className={a.p}>
          명령이 읽는 계약은 디자인 시스템 문서와 같은 JSDoc 에서 나와요. 개발자가 문서 사이트에서 읽는 Props 설명과 에이전트가 인용하는 조항이
          같은 문장이에요.
        </p>
        <p className={a.links}>
          <a href={`${DS}#/colors`}>Foundations 보기 →</a>
          <a href={`${DS}#/components`}>Components 보기 →</a>
        </p>

        <h2 className={a.h2}><Rise text="직접 해 보세요" /></h2>
        <p className={a.p}>
          만들 화면을 한 줄로 적으면 디자인 시스템 컴포넌트로 페이지를 그려요. 브라우저 안에서 도는 축소판이라 모델을 부르지는 않고, 정해 둔
          규칙으로 컴포넌트를 고른 뒤 실제 JSDoc 계약과 맞춰 봐요.
        </p>
        <Fig wide>
          <TryIt />
        </Fig>
        <p className={a.p}>
          1차 도구에서 남은 건 명령 두 개와 에이전트 하나예요. 지금 /ds-fix 가 ‘위반 0건’이라고 보고할 때는, 그 옆에 0을 낸 명령 네 개의 출력이
          같이 붙어요.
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
