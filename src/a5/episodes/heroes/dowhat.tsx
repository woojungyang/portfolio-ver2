// The dowhat hero, a collection where one cell is one thing (hero options v4, "1편 dowhat" B; reference: Warp's
// factory grid, where one cell is one job and its fill is the job's state).
//   cells   one cell for each of the 37 failure codes the first tool /dd had its judging agent check (DowhatCase.tsx:157,
//           the v3.6 commit f0e06811 of :80). The case names none of the codes, so the cells carry no names. A few cells
//           light while the agent judges, then the manifest run hands it 0 contracts and the agent says clean
//           (DowhatCase.tsx:231-232, :238): all 37 turn to pass at once, with nothing checked.
//   output  the cells fade, and in their place the exit gate of /ds-fix (step "4 종료 게이트", dowhatPhases.tsx:32) prints
//           its four outputs (DowhatCase.tsx:361-364) one row at a time. The last row, the only yellow, is the second
//           /ds-fix run on the real admin app: 12 locked files audited, the 2 with violations fixed (DowhatCase.tsx:438).
// The header names the tool of each half, so the four rows read as the output of one command, not as the two commands.
import { Check, Frame, Stack, useLoop, vars, type HeroComponent } from "./core";
import s from "./dowhat.module.css";

const CODES = 37;
/* the cells lit in each beat while the agent judges */
const LIT = [[3, 9, 16, 22, 30, 35], [6, 12, 19, 27, 32], [1, 14, 20, 25, 33, 36]];
const GATES = [["재스캔 위반", "0"], ["인라인 style", "0"], ["잠근 대상 밖 변경", "0줄"], ["tsc 신규 오류", "0"]];

/* 0 to 2 the agent judges, a few cells lit each beat; 3 계약 0종, then all 37 pass with clean; 4 the cells fade, the
   header turns to /ds-fix and the four gate rows print one by one; 5 the result row (end scene) */
const MS = [480, 480, 480, 1300, 1600, 3000];

function Scene() {
  const i = useLoop(MS);
  const judging = i < 3;
  const pass = i >= 3;
  const fix = i >= 4;
  return (
    <div className={s.panel} aria-hidden="true">
      <div className={s.head}>
        <Stack className={s.tool} at={fix ? 1 : 0} items={[<>1차 도구 <code>/dd</code></>, <code>/ds-fix</code>]} />
        <Stack className={s.state} at={i < 3 ? 0 : i < 4 ? 1 : 2} items={["실패 코드 37종", <b>계약 0종</b>, "종료 게이트"]} />
      </div>
      <div className={s.area}>
        <div className={s.cells} data-pass={pass || undefined} data-gone={fix || undefined}>
          {Array.from({ length: CODES }, (_, k) => (
            <i key={k} style={vars({ "--i": k })} data-lit={(judging && LIT[i].includes(k)) || undefined}>
              <b><Check /></b>
            </i>
          ))}
          <code className={s.clean}>clean</code>
        </div>
        <div className={s.out}>
          <ul className={s.gates}>
            {GATES.map(([k, v], n) => (
              <li key={k} style={vars({ "--n": n })} data-on={i >= 4 || undefined}>
                <span>{k}</span>
                <code>{v}</code>
              </li>
            ))}
          </ul>
          <p className={s.result} data-on={i >= 5 || undefined}>잠근 파일 12개 중 2개 수정</p>
        </div>
      </div>
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="narrow"
    label="1차 도구의 실패 코드 37종이 계약 0종을 받고 한꺼번에 통과로 바뀐 뒤, 그 자리에 /ds-fix 종료 게이트의 출력 네 줄과 잠근 파일 12개 중 2개 수정이 남는 장면"
    scene={<Scene />}
    note="칸 하나는 1차 도구가 판정하던 실패 코드 하나예요."
  />
);
export default hero;
