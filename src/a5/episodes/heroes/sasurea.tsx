// The sasurea hero, a collection: one cell per hook that the four role repositories all have under src/hooks (HOOKS in
// sasureaMatrix, generated from the four repositories at the author's last commit). The cells start as one row in file
// order, sort into the four kinds of difference the case counts, and only the files that are the same in all four get
// colour. Every count is computed from HOOKS; labels are the case's own (sasureaDemos' CLUSTERS).
import { HOOKS } from "../sasureaMatrix";
import { Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./sasurea.module.css";

const KINDS = [
  { k: "s", label: "바이트까지 같아요" },
  { k: "r", label: "API 주소만 달라요" },
  { k: "q", label: "따옴표와 빈 줄만 달라요" },
  { k: "c", label: "코드가 달라요" },
] as const;
const CELLS = HOOKS.map(([name, , why], i) => {
  const g = KINDS.findIndex((x) => x.k === why);
  const k = HOOKS.slice(0, i).filter((h) => h[2] === why).length;
  return { name, g, k, i, same: why === "s" };
});
const COUNT = KINDS.map((x) => HOOKS.filter((h) => h[2] === x.k).length);
// 0 one row, 1 sorted into four rows, 2 the same files coloured (end scene)
const MS = [1200, 1600, 3000];

export default function Sasurea(p: HeroProps) {
  const step = useLoop(MS);
  return (
    <Frame
      p={p}
      size="narrow"
      label={`네 저장소에 모두 있는 훅 ${HOOKS.length}개를 차이의 종류로 나눈 그림`}
      scene={
        <div className={s.field} data-step={step} aria-hidden="true">
          <div className={s.block}>
            {CELLS.map((c) => <i key={c.name} className={s.cell} data-same={c.same || undefined} style={vars({ "--i": c.i, "--g": c.g, "--k": c.k })} />)}
            {KINDS.map((x, g) => (
              <p key={x.k} className={s.row} style={vars({ "--g": g, "--n": COUNT[g] })}>
                <span className={s.label}>{x.label}</span>
                <b className={s.count}>{COUNT[g]}</b>
              </p>
            ))}
          </div>
        </div>
      }
    />
  );
}
