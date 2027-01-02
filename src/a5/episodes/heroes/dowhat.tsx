// The dowhat hero, a collection where one cell is one thing (hero options v4, "1편 dowhat" B; reference: Warp's
// factory grid, where one cell is one job, a small header sits over the grid and a legend of the cell states under it).
//   cells   one cell for each of the 37 failure codes the first tool /dd had its judging agent check (DowhatCase.tsx:51,
//           :127, the v3.6 commit f0e06811). The case names none of the codes, so the cells carry no names. A few cells
//           light while the agent judges, then the manifest run hands it 0 contracts and the agent says clean
//           (DowhatCase.tsx:178-179, :185): all 37 turn to pass at once, with nothing checked, and the verdict shows as
//           the case and the title word it, ‘위반 0건’ (DowhatCase.tsx:166). The legend names only the
//           two states of the reference's kind that the case has: waiting and pass.
//   output  0.8s after the pass the cells fade, and in their place the exit gate of /ds-fix (step "4 종료 게이트",
//           dowhatPhases.tsx:32) prints its four outputs (DowhatCase.tsx:290-293) one line at a time, top to bottom. The
//           last line, the only yellow, is the second /ds-fix run on the real admin app: 12 locked files audited, the 2
//           with violations fixed (DowhatCase.tsx:363-366).
// The header names the tool of each half, so the four lines read as the output of one command, not as the two commands.
// The grid and the output share one grid cell, so the panel keeps the height of the taller one while it plays.
import { Check, Frame, Stack, useLoop, vars, type HeroComponent } from "./core";
import s from "./dowhat.module.css";

const CODES = 37;
/* the cells lit in each beat while the agent judges */
const LIT = [[3, 9, 16, 22, 30, 35], [6, 12, 19, 27, 32], [1, 14, 20, 25, 33, 36]];
const GATES = [["재스캔 위반", "0"], ["인라인 style", "0"], ["잠근 대상 밖 변경", "0줄"], ["tsc 신규 오류", "0"]];

/* 0 to 2 the agent judges, a few cells lit each beat; 3 계약 0종, then all 37 pass at once with clean;
   4 the cells fade 0.8s after the pass, the header turns to /ds-fix and the four lines print one by one;
   5 the result line comes in and takes the yellow (end scene) */
const MS = [480, 480, 480, 1300, 1700, 3000];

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
        <div className={s.board} data-gone={fix || undefined}>
          <div className={s.cells} data-pass={pass || undefined}>
            {Array.from({ length: CODES }, (_, k) => (
              <i key={k} style={vars({ "--i": k })} data-lit={(judging && LIT[i].includes(k)) || undefined}>
                <b><Check /></b>
              </i>
            ))}
            {/* the judging agent's verdict, clean, as the case words that report (DowhatCase.tsx:166, :185) */}
            <span className={s.clean}>‘위반 0건’</span>
          </div>
          <div className={s.legend}>
            <span><i className={s.key} />대기</span>
            <span><i className={s.key} data-pass><Check /></i>통과</span>
          </div>
        </div>
        <ul className={s.out}>
          {GATES.map(([k, v], n) => (
            <li key={k} style={vars({ "--n": n })} data-on={fix || undefined}>
              <span>{k}</span>
              <code>{v}</code>
            </li>
          ))}
          <li className={s.result} data-on={i >= 5 || undefined}>잠근 파일 12개 중 2개 수정</li>
        </ul>
      </div>
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="full"
    big
    label="1차 도구의 실패 코드 37종이 계약 0종을 받고 한꺼번에 통과로 바뀌며 ‘위반 0건’이 뜬 뒤 흐려지고, 그 자리에 /ds-fix 종료 게이트의 출력 네 줄이 한 줄씩 생긴 뒤 잠근 파일 12개 중 2개 수정 줄에 노랑이 들어가는 장면"
    scene={<Scene />}
    note="칸 하나는 1차 도구가 판정하던 실패 코드 하나예요. 칸이 흐려진 뒤 뜨는 네 줄은 /ds-fix 가 끝나기 전에 도는 명령 네 개의 출력이에요."
  />
);
export default hero;
