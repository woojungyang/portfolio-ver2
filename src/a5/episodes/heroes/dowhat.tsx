// The dowhat hero, a moving diagram in rows (hero research 2027-01-01, "1편 dowhat"; reference: PlanetScale IO).
// Two rows of phases, one mark walks each row, then the row's result shows:
//   top     the phase table of /dd as dd.md last stood (own edit 2026-08-20), Setup and phases 1 to 8: twelve cells,
//           the same rows as DowhatPhases in the case. Result: the first tool's empty run, as the case's table quotes
//           the own commit messages (c3b1686b, 95e6e1d7, 966b571d, b598721e): contract-scope.mjs --manifest gave 0
//           contracts, exit 0, and the judging agent said clean.
//   bottom  the four /ds-fix steps of ds-fix.md (own commit f0e70d39). Result: the second /ds-fix run on the real admin
//           app in the case's act 3 (12 locked files audited, the 2 with violations fixed).
// The note is the case's instruction count: 6,638 lines at 8b51fc79~1, 210 at f0e70d39.
import { Frame, useLoop, vars, type HeroComponent } from "./core";
import s from "./dowhat.module.css";

const DD = ["Setup", "1", "2", "3", "4", "4.5", "5", "5.5", "6", "6.5", "7", "8"];
const FIX = ["1 대상 고정", "2 계약 packet", "3 파일별 교정", "4 종료 게이트"];

// 0 rest, 1 to 12 the mark on each /dd phase, 13 the /dd result, 14 to 17 the mark on each /ds-fix step, 18 the end
const MS = [500, ...DD.map(() => 260), 800, ...FIX.map(() => 340), 3000];
const TOP_DONE = 1 + DD.length;
const END = MS.length - 1;

/** at: the cell the mark is on, -1 while it is off. k: where the mark rests while off, so it fades in place. */
function Lane({ name, count, cells, at, k, done, lit, small, big, many }: {
  name: string; count: string; cells: string[]; at: number; k: number; done: boolean; lit?: boolean; small: string; big: JSX.Element | string; many?: boolean;
}) {
  return (
    <div className={s.lane} data-many={many || undefined}>
      <p className={s.head}><b>{name}</b><span>{count}</span></p>
      <div className={s.body}>
        <div className={s.track} style={vars({ "--n": cells.length, "--k": at >= 0 ? at : k })}>
          <div className={s.boxes}>{cells.map((c) => <i key={c} />)}</div>
          <i className={s.mark} data-on={at >= 0 || undefined} />
          <ol className={s.ids}>{cells.map((c, i) => <li key={c} data-at={i === at || undefined}>{c}</li>)}</ol>
        </div>
        <p className={s.result} data-on={done || undefined} data-lit={lit || undefined}>
          <small>{small}</small>
          <strong>{big}</strong>
        </p>
      </div>
    </div>
  );
}

function Scene() {
  const step = useLoop(MS);
  const top = step >= 1 && step < TOP_DONE ? step - 1 : -1;
  const bottom = step > TOP_DONE && step < END ? step - TOP_DONE - 1 : -1;
  return (
    <div className={s.lanes} aria-hidden="true">
      <Lane name="1차 도구 /dd" count="12단계" cells={DD} at={top} k={step >= TOP_DONE ? DD.length - 1 : 0} done={step >= TOP_DONE} small="계약 0종" big={<code>clean</code>} many />
      <Lane name="/ds-fix" count="4단계" cells={FIX} at={bottom} k={step === END ? FIX.length - 1 : 0} done={step === END} lit={step === END} small="잠근 파일 12개 중" big="2개 수정" />
    </div>
  );
}

const hero: HeroComponent = (p) => (
  <Frame
    p={p}
    size="narrow"
    label="1차 도구 /dd 의 12단계는 계약 0종으로 clean 을 냈고, /ds-fix 의 4단계는 잠근 파일 12개 중 2개를 고쳤어요."
    scene={<Scene />}
    note="지시문은 6,638줄에서 210줄이 됐어요."
  />
);
export default hero;
