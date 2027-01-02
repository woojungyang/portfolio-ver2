// Act 1 demo of /case/dowhat: what the /dd gate checked at the last step, phase 8 (the double check before "done").
// Sources, design-system repo at 90097a95:
//   scripts/dd-gate.mjs  phase8(): checkYaml(join(runDir, 'verify.yaml'), [/verify_result:/, /missing:/]).
//                        checkYaml prints `✓ ${name} 존재`, then `✓ ${name} ${re}` or
//                        `✗ FAIL key_missing — ${name} ${re} 불일치` per regex; the run ends with `── GATE PASS` or
//                        `── GATE FAIL (${failed})`. The file header says it: "YAML = 키 존재 regex 검사만 (파싱 X)".
//                        (checkYaml and phase8 came with v6.0 in another developer's commit 7a9c2201.)
//   .claude/commands/dd.md  `npx dd-gate $RUN_DIR --phase {…}`, "exit≠0 = 다음 Phase 진입 불가".
//   .claude/dd/phase-8-verify.md  the verify.yaml schema the planner agent writes: verify_result with components
//                        ("Popover ✗ (FilterPopover.tsx 미생성)" in its example), missing, missing_detail.
// The yaml shown is that schema example, shortened (made-up values, the caption says so). The gate output is not
// scripted: run() applies the same two regexes to the text on screen, so a changed value passes and a deleted key fails
// because that is what the check does.
import { useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import s from "./dowhatGate.module.css";

type Line = { t: string; hit?: boolean; gone?: boolean };
const CMD = "$ npx dd-gate $RUN_DIR --phase 8";
const NAME = "verify.yaml";
const CHECKS = [/verify_result:/, /missing:/];

function yaml(wrong: boolean, cut: boolean): Line[] {
  return [
    { t: "verify_result:" },
    { t: "  components:" },
    { t: "    - Card ✓" },
    { t: "    - Tag ✓" },
    wrong ? { t: "    - Popover ✓", hit: true } : { t: "    - Popover ✗" },
    { t: wrong ? "  missing: 0건" : "  missing: 1건", hit: wrong && !cut, gone: cut },
    wrong ? { t: "  missing_detail: []", hit: true } : { t: "  missing_detail:" },
    wrong ? { t: "" } : { t: "    - FilterPopover.tsx 미생성" },
  ];
}

// the gate reads the file as text and tests each regex, as checkYaml does
function run(lines: Line[]): { out: string[]; pass: boolean } {
  const text = lines.filter((l) => !l.gone).map((l) => l.t).join("\n");
  const out = [`✓ ${NAME} 존재`];
  let failed = 0;
  for (const re of CHECKS) {
    if (re.test(text)) out.push(`✓ ${NAME} ${re}`);
    else { failed++; out.push(`✗ FAIL key_missing — ${NAME} ${re} 불일치`); }
  }
  out.push(failed === 0 ? "── GATE PASS" : `── GATE FAIL (${failed})`);
  return { out, pass: failed === 0 };
}

const SAY = {
  start: "planner 에이전트가 8단계에서 써 낸 보고예요. 판단을 바꾸거나 줄을 지운 뒤 게이트를 실행해 보세요.",
  stale: "보고가 바뀌었어요. 게이트를 다시 실행해 보세요.",
  right: "누락 1건을 적은 보고가 통과했어요. 게이트는 키가 있는지만 봐요.",
  wrong: "FilterPopover.tsx 가 없는데 Popover ✓ 로 적은 보고도 통과했어요.",
  cut: "판단과 상관없이, missing 줄 하나가 빠지자 실패했어요.",
};
const JUDGE = ["판단을 틀리게 바꾸기", "판단 되돌리기"];
const CUT = ["missing 줄 지우기", "missing 줄 되살리기"];

// without motion the demo rests on its last state: the wrong report with the key cut, run once
const still = () => typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function DowhatGate() {
  const [wrong, setWrong] = useState(still);
  const [cut, setCut] = useState(still);
  const [res, setRes] = useState<{ out: string[]; pass: boolean; n: number } | null>(() => (still() ? { ...run(yaml(true, true)), n: 0 } : null));
  const [ran, setRan] = useState<"start" | "stale" | "ran">(() => (still() ? "ran" : "start"));
  const lines = yaml(wrong, cut);
  const change = (f: () => void) => { f(); setRes(null); setRan("stale"); };
  const exec = () => { setRes((r) => ({ ...run(lines), n: (r?.n ?? 0) + 1 })); setRan("ran"); };
  const reset = () => { setWrong(false); setCut(false); setRes(null); setRan("start"); };

  const root = useRef<HTMLDivElement>(null);
  // plays by itself: make the judgement wrong and run the gate (it passes), cut one key and run it (it fails), start over
  useAutoplay(root, [
    ['[data-act="judge"]', 1700],
    ['[data-act="run"]', 2900],
    ['[data-act="cut"]', 1700],
    ['[data-act="run"]', 3300],
    ['[data-act="reset"]', 1600],
  ], { first: 1000 });

  const say = ran === "start" ? SAY.start : ran === "stale" ? SAY.stale : cut ? SAY.cut : wrong ? SAY.wrong : SAY.right;
  return (
    <div className={s.box} ref={root} data-stage="">
      <div className={s.file}>
        <p className={s.tab}><code>$RUN_DIR/{NAME}</code><span>planner 에이전트가 씀</span></p>
        <pre className={s.code}>
          {lines.map((l, i) => (
            <code key={i} data-hit={l.hit || undefined} data-gone={l.gone || undefined}>{l.t || " "}</code>
          ))}
        </pre>
        <p className={s.fact}><span>실제 코드</span><code>FilterPopover.tsx 없음</code></p>
      </div>

      <div className={s.acts} role="group" aria-label="보고 고치기와 게이트 실행">
        <button type="button" className={s.btn} data-act="judge" aria-pressed={wrong} onClick={() => change(() => setWrong((v) => !v))}>
          <Held show={JUDGE[wrong ? 1 : 0]} all={JUDGE} />
        </button>
        <button type="button" className={s.btn} data-act="cut" aria-pressed={cut} onClick={() => change(() => setCut((v) => !v))}>
          <Held show={CUT[cut ? 1 : 0]} all={CUT} />
        </button>
        <button type="button" className={s.btn} data-act="run" data-main="" onClick={exec}>게이트 실행</button>
        <button type="button" className={s.btn} data-act="reset" data-ghost="" onClick={reset}>처음으로</button>
      </div>

      <div className={s.term}>
        <p className={s.tab}><code>터미널</code><span>dd-gate.mjs</span></p>
        <pre className={s.out} aria-live="polite">
          <code data-cmd="">{CMD}</code>
          {[0, 1, 2, 3].map((i) => {
            const t = res?.out[i];
            const kind = !t ? undefined : t.startsWith("──") ? (res?.pass ? "pass" : "fail") : t.startsWith("✗") ? "bad" : "ok";
            return (
              <code key={`${res?.n ?? "x"}-${i}`} data-k={kind} style={{ ["--i" as string]: i }}>{t || " "}</code>
            );
          })}
        </pre>
        <p className={s.say}><Held show={say} all={Object.values(SAY)} /></p>
      </div>
    </div>
  );
}
