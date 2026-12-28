// ref-clone: a personal Claude Code skill (~/.claude/skills/ref-clone, 2026-11-12 – 13), not part of the
// company design-system repo. Quoted from SKILL.md (post-mortem, hard rules), scripts/ui-gate.sh (Stop hook),
// scripts/verify.sh, scripts/audit.cjs, references/DS-DECISION.md and REVIEWER-PROMPT.md.
// The client of the run it came from is not named. Candidate cards in the demo are placeholders.
import { useState } from "react";
import type { Episode } from "./EpisodeCase";
import d from "./demos.module.css";

const KITS = ["A", "B", "C", "D", "E"];

function PickDemo() {
  const [mode, setMode] = useState<"ai" | "me">("ai");
  const [picked, setPicked] = useState<string | null>(null);
  const [runs, setRuns] = useState<string[]>([]);
  function askAi() {
    // what kept happening before the board: the model converged on the same one or two references
    const next = runs.length % 3 === 2 ? "B" : "A";
    setPicked(next);
    setRuns((r) => [...r, next].slice(-6));
  }
  return (
    <div className={d.pick}>
      <div className={d.pickTabs} role="group" aria-label="고르는 방식">
        <button type="button" aria-pressed={mode === "ai"} onClick={() => { setMode("ai"); setPicked(null); setRuns([]); }}>
          에이전트가 고르기
        </button>
        <button type="button" aria-pressed={mode === "me"} onClick={() => { setMode("me"); setPicked(null); setRuns([]); }}>
          보드에서 내가 고르기
        </button>
      </div>
      <div className={d.pickBoard}>
        {KITS.map((k, i) => (
          <button
            key={k}
            type="button"
            className={d.pickKit}
            data-on={picked === k || undefined}
            disabled={mode === "ai"}
            onClick={() => setPicked(k)}
            aria-label={`후보 ${k}`}
          >
            <i style={{ background: `hsl(${200 + i * 34} 18% ${84 - i * 3}%)` }} />
            <i style={{ background: `hsl(${200 + i * 34} 22% ${74 - i * 3}%)` }} />
            <b>{k}</b>
            <span>{["화면 4 · ✓✓△", "화면 3 · ✓△✗", "화면 4 · ✓✓✓", "화면 2 · △✗✗", "화면 3 · ✓✓△"][i]}</span>
          </button>
        ))}
      </div>
      {mode === "ai" ? (
        <div className={d.pickFoot}>
          <button type="button" className={d.pickGo} onClick={askAi}>다시 골라 줘</button>
          <p>{runs.length ? `고른 결과: ${runs.join(" → ")}` : "몇 번 눌러 보세요."}{runs.length >= 3 && " · 매번 같은 두 개예요"}</p>
        </div>
      ) : (
        <div className={d.pickFoot}>
          <p>{picked ? `후보 ${picked} 로 정했어요. 이 키트 하나를 그대로 따라 만들어요.` : "후보마다 실제 화면 수와 요구 화면 대비 ✓△✗ 가 붙어 있어요. 하나를 고르세요."}</p>
        </div>
      )}
    </div>
  );
}

export const refclone: Episode = {
  slug: "refclone",
  company: "개인 작업 도구",
  name: "ref-clone (Claude Code 스킬)",
  period: "2026.11",
  title: ["에이전트에게 시안을 맡기면", "늘 같은 두 개가 나왔다"],
  crew: "1명 (스킬 설계 · 스크립트 · 검증 도구)",
  share: "100%",
  stack: ["Claude Code 스킬", "Stop 훅", "Playwright", "bash", "Node", "공개 디자인 시스템 11종 소스"],
  intro: [
    "디자인 시스템의 /ds-make 는 이미 있는 기준 패턴으로 화면을 만들어요. 목록, 분할 목록, 탭 같은 패턴이 있으면 그걸 복제하면 되니까요. 막힌 건 기준 패턴이 아예 없는 새 제품 화면이었어요. 호텔 셀프 체크인의 관리 콘솔과 투숙객용 앱처럼, 시스템에 비슷한 화면이 하나도 없는 경우요.",
    "이 스킬은 회사 저장소가 아니라 제 작업 과정에 따로 붙인 거예요. 기준 패턴이 없을 때 /ds-make 앞에 서는 단계예요. 레퍼런스를 찾고, 사람이 고르고, 고른 것을 그대로 따라 만들고, 측정으로 증명해요. 계기는 하루 종일 반려된 작업이었어요.",
    "먼저, 반려되던 때의 방식을 직접 눌러 보세요.",
  ],
  blocks: [
    { t: "demo", wide: true, el: <PickDemo /> },
    { t: "h2", c: "하루 종일 반려됐고, 몇 시간 만에 통과했어요" },
    {
      t: "p",
      c: "처음엔 에이전트에게 레퍼런스까지 맡겼어요. 결과는 매번 ‘AI 가 만든 티가 난다’는 이유로 반려됐어요. 돌아보니 에이전트는 매번 같은 한두 개의 레퍼런스로 돌아가고 있었어요. 위 데모의 ‘다시 골라 줘’처럼요. 방식을 바꾸고 나서는 같은 작업이 몇 시간 만에 가장 좋은 결과로 끝났어요. 스킬 문서 첫머리에 그 차이를 영향이 큰 순서로 적어 두었어요.",
    },
    {
      t: "steps",
      items: [
        ["사람이 보드에서 골라요", "제품마다 시각적으로 다른 후보 다섯 개를 한 장에 모아요. 후보마다 실제 화면 3–4장, 화면 수, 요구 화면 대비 ✓/△/✗, 성격 두 줄을 붙여요. 에이전트가 하는 질문은 이것 하나예요. “백오피스 하나, 앱 하나 골라 주세요.”"],
        ["제품마다 키트 하나를 그대로 따라요", "요구 화면(기획 캡처)은 내용과 상태만 주고, 생김새는 고른 키트가 전부 정해요. 섞지 않아요. 같은 스튜디오의 키트 두 개는 서로 이어 붙여도 어긋나지 않아서 함께 쓸 수 있었어요."],
        ["규칙은 기억이 아니라 소스에서 가져와요", "공개 디자인 시스템 11종의 npm 패키지를 받아 실제 값을 파일과 줄 번호까지 읽고, 결정을 문서 하나에 한 번만 내려요."],
        ["완료는 눈이 아니라 측정으로 판단해요", "실제 뷰포트로 렌더하고, 정렬을 숫자로 재고, PASS/FAIL 목록을 남겨요. 통과하지 않으면 턴을 끝낼 수 없게 훅을 걸었어요."],
        ["작은 수정은 바로 내보내요", "다 모아서 한 번에 보내면 “바뀐 게 없는데?”라는 말을 매번 들었어요. 확인한 수정은 그때그때 같은 주소로 올려요."],
      ],
    },
    { t: "h2", c: "레퍼런스를 고르는 일은 사람에게 돌려줬어요" },
    {
      t: "p",
      c: "에이전트가 고른 레퍼런스가 비슷해지는 건 이상한 일이 아니에요. 가장 흔하게 본 모양을 고르니까요. 그래서 고르는 일만 사람에게 돌려주고, 나머지는 전부 에이전트가 해요. 키트 검색은 사업 분야가 아니라 제품 종류로 해요. ‘호텔’이 아니라 ‘관리자 대시보드 키트’, ‘예약 앱 키트’처럼요. 후보 이미지 40장 정도를 훑어 다섯 개로 줄이는 일은 별도 에이전트에게 맡겨서, 메인 대화에는 결과만 남게 했어요.",
    },
    {
      t: "code",
      title: "find-kits.sh 호출 (SKILL.md 2단계)",
      src: "~/.claude/skills/ref-clone · 2026-11-13",
      lines: [
        { t: "PER_QUERY=10 PARALLEL=3 find-kits.sh refs-bo \\" },
        { t: "  \"admin dashboard ui kit\" \"saas admin panel\" \"booking management dashboard\"", m: "hit" },
        { t: "PER_QUERY=10 PARALLEL=2 find-kits.sh refs-app \\" },
        { t: "  \"booking app ui kit\" \"check in app\" \"payment checkout app\"", m: "hit" },
        { t: "" },
        { t: "# PARALLEL 은 3 이하. 10 이상이면 모든 샷에 사람 확인 페이지가 돌아와 후보가 0개가 돼요.", m: "add" },
      ],
      cap: "병렬 수 제한은 실제로 후보 0개를 받은 뒤에 넣은 줄이에요.",
    },
    { t: "h2", c: "규칙은 디자인 시스템 11종의 소스에서 정했어요" },
    {
      t: "p",
      c: "버튼 높이, 셀렉트, 표, 필터 같은 결정을 제 감으로 하지 않으려고 Ant, Carbon, Atlassian, Primer, Polaris, Fluent, Radix, Mantine, Chakra 등 11종의 패키지를 받아 값을 직접 읽었어요. 결정마다 근거가 된 시스템을 적었어요. 그 뒤로 화면을 고칠 때마다 ‘왜 이 값이냐’에 결정 번호로 답할 수 있었어요.",
    },
    {
      t: "facts",
      items: [
        ["D1 컨트롤 높이 · Ant 24/32/40 · Radix · Chakra · Carbon 24/32/40/48", "24 / 32 / 40 / 48"],
        ["D6 표 · Ant · Carbon · Polaris", "행 40 / 48 / 56, 본문만 스크롤"],
        ["D8 필터 · Polaris IndexFilters · Primer · Atlassian", "적용 칩 + 점선 ‘필터 추가’"],
        ["D5 셀렉트 · Ant · Atlassian · Primer · Carbon", "옵션 32px, 6.5줄 뒤 스크롤, 네이티브 금지"],
      ],
    },
    {
      t: "p",
      c: "폼 규칙도 따로 문서로 만들었어요. 라벨은 필드 위, 메시지는 한 줄(도움말 또는 오류), 오류는 첫 blur 뒤부터, 필수 값이 다 차기 전엔 제출 버튼 비활성, 모바일 입력은 16px 이상이라 iOS 가 확대하지 않게. 지우기 버튼은 필드 안에만 두고, 누를 때 키보드가 내려가지 않게 pointerdown 에서 기본 동작을 막아요.",
    },
    { t: "h2", c: "‘다 했습니다’는 훅이 막아요" },
    {
      t: "p",
      c: "디자인 시스템의 1차 도구에서 배운 게 있어요. 에이전트의 완료 보고는 근거가 될 수 없다는 거요. 그래서 이 스킬은 검증 스크립트만 점수 파일을 쓸 수 있고, Claude Code 의 Stop 훅이 그 점수 파일을 확인한 뒤에야 턴을 끝내게 했어요.",
    },
    {
      t: "code",
      title: "scripts/ui-gate.sh (Stop 훅, 요약)",
      src: "~/.claude/skills/ref-clone · 2026-11-12",
      lines: [
        { t: "[ -f \"$STATE/active\" ] || exit 0            # ref-clone 작업 중일 때만 동작" },
        { t: "S=\"$BUILD/verify/score.json\"" },
        { t: "[ -f \"$S\" ] || block \"no verify/score.json\"" },
        { t: "if d.get('generator') != 'ref-clone/verify.sh': why('손으로 쓴 점수 파일')", m: "hit" },
        { t: "if not d.get('pass'): why('실패한 화면 목록…')" },
        { t: "레퍼런스 이미지 · 렌더 이미지의 sha256 이 검증 때와 다르면 why(…)", m: "hit" },
        { t: "검증 뒤에 html · css · js 가 바뀌었으면 why('다시 verify.sh')", m: "hit" },
        { t: "if [ \"$n\" -gt 3 ]; then … 통과시키고, 실패 목록을 사용자에게 보고", m: "add" },
      ],
      cap: "점수 파일을 만든 주체, 이미지 해시, 빌드 파일 해시를 모두 확인해요. 세 번 막힌 뒤에는 끝내게 두되, 완료라고 말하지 말고 실패 목록을 보고하게 했어요.",
    },
    {
      t: "p",
      c: "검증 스크립트는 화면마다 레퍼런스와 렌더를 나란히 붙인 비교 이미지를 만들고, DOM 에서 스타일을 재요. 렌더는 Playwright 로 실제 뷰포트에서 해요. Chrome 의 --window-size 는 500px 아래로 줄지 않아서 390px 모바일 화면이 잘려 나오는 걸 겪은 뒤에 바꾼 거예요. 일관성 점검 스크립트는 사용자가 손으로 하나씩 짚었던 결함을 규칙으로 옮긴 거예요. 문서 안의 doctype 개수, hover 가 (hover: hover) 안에 있는지, 네이티브 select, 16px 미만 입력, 터치 영역, 위아래로 쌓인 체크박스의 왼쪽 끝, 그리드 아랫줄이 맞는지를 봐요.",
    },
    { t: "h2", c: "규칙마다 실패가 하나씩 있어요" },
    {
      t: "causes",
      items: [
        <><b>파일 이어 붙이기가 페이지를 통째로 복제했어요.</b> 스크립트로 HTML 을 자르고 붙이다 rfind() 가 -1 을 돌려줬고, 문서 전체가 두 번 들어간 채로 배포됐어요. id 가 겹쳐서 ‘모두 동의 → 다음’ 흐름이 깨졌어요. 그 뒤로 이어 붙인 다음엔 doctype 이 하나인지, 끝이 &lt;/html&gt; 인지 확인해요.</>,
        <><b>독립 검수를 건너뛰었어요.</b> 그 결과 사용자가 들쭉날쭉한 열 아랫줄, 들여쓰기 된 ‘모두 동의’, 필드 밖에 나간 × 버튼을 하나씩 찾아냈어요. 지금은 새 화면이나 큰 수정을 올리기 전에, 제 판단을 보지 못한 새 에이전트에게 파일만 주고 결함만 찾게 해요.</>,
        <><b>완성한 수정을 모아 두었어요.</b> 사용자는 같은 주소를 다시 열어 보고 “바뀐 게 없는데?”라고 했어요. 확인한 수정은 바로 올리는 게 규칙이 됐어요.</>,
        <><b>사용자가 ‘통일’이라고 말한 건 한 곳만 고쳤어요.</b> 지금은 사용자가 규칙을 말하면 두 제품의 모든 같은 요소에 적용하고, 스킬 문서에도 추가해요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: "훅이 세 번 막은 뒤에 통과시키는 건 무한 반복을 막으려는 타협이에요. 그 대신 완료라고 말하지 말라는 지시에 기대고 있어서, 여기엔 아직 사람의 확인이 필요해요. 스타일 점검 도구가 거의 검정에 가까운 남색 글자를 팔레트 이탈로 잡는 오탐도 남아 있어요. 키트의 실제 색을 바꿔서 통과시키지 말고 보고만 하라고 적어 두었지만, 도구 쪽을 고치는 게 맞아요.",
    },
    {
      t: "p",
      c: "가장 크게 남은 건 이거예요. 이 스킬이 잘 되는 이유는 에이전트가 똑똑해져서가 아니라, 사람이 해야 할 판단(무엇을 닮을지)과 기계가 해야 할 판단(정말 닮았는지)을 나눴기 때문이에요. 디자인 시스템의 /ds-fix 와 /ds-make 에서 얻은 결론과 같아요. 다음에는 고른 키트를 디자인 시스템의 토큰으로 옮기는 단계를 붙여서, 새 제품 화면도 결국 /ds-make 의 기준 패턴이 되게 하고 싶어요.",
    },
    { t: "quote", c: "에이전트가 판단할 양을 줄이면, 사람은 고르는 일 하나만 하면 된다." },
    {
      t: "lessons",
      items: [
        ["고르는 일은 사람에게", "취향이 갈리는 선택을 에이전트에게 맡기면 가장 평균적인 답이 나와요."],
        ["규칙에는 출처를", "결정 번호와 근거 시스템이 있으면 수정 요청에 감이 아니라 근거로 답할 수 있어요."],
        ["완료는 기계가 판단", "보고가 아니라 해시와 점수 파일로 확인하고, 통과 전엔 끝낼 수 없게 해요."],
      ],
    },
    { t: "h2", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["~/.claude/skills/ref-clone/SKILL.md (2026-11-13)", "사후 분석 다섯 항목 · 단계 0–7 · 규칙 목록 · 실패에서 나온 규칙"],
        ["scripts/ui-gate.sh · verify.sh · audit.cjs · find-kits.sh", "Stop 훅 판정 · 실제 뷰포트 렌더와 비교 이미지 · 일관성 점검 · 키트 검색"],
        ["references/DS-DECISION.md · FORM-RULES.md · ds-notes/ (11종)", "컨트롤 높이 · 표 · 필터 · 셀렉트 결정과 근거 시스템"],
        ["references/REVIEWER-PROMPT.md", "독립 검수 에이전트 지시문"],
      ],
    },
  ],
};
