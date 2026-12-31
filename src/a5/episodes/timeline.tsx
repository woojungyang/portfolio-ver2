// A dated run of commits drawn as a timeline: one row per repository (or one row), one column per day that had a commit.
// Used wherever a case lists what happened on which day. The frame colours come from the case's demo theme (--d-*).
// A day where every row has a commit is joined top to bottom, so days when two apps were changed together read at a glance.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAutoplay, type AutoStep } from "../case/motion";
import e from "./episode.module.css";
import s from "./timeline.module.css";

export type TimelineDay = {
  /** short date on the axis, "3/11" */
  d: string;
  /** a long pause came before this day */
  gap?: boolean;
  /** commits that day, per row */
  n: number[];
  title: string;
  body?: ReactNode;
  /** commit subjects that day, per row (as written in the repository) */
  msgs?: (string[] | null)[];
  /** the expression each row held after this day, when the story follows one */
  vals?: (string | null)[];
  /** how the rows' expressions compare that day */
  verdict?: { same: boolean; text: string };
  /** part of the tour the demo plays by itself */
  play?: boolean;
};

const long = (d: string) => {
  const [m, day] = d.split("/");
  return `${Number(m)}월 ${Number(day)}일`;
};

export function Timeline({ lanes, days, lead, note, first = 0 }: {
  lanes: string[];
  days: TimelineDay[];
  lead?: ReactNode;
  note?: ReactNode;
  first?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(first);
  const tour: AutoStep[] = days.flatMap((x, i): AutoStep[] => (x.play ? [[`[data-day="${i}"]`, x.vals ? 4200 : 3400]] : []));
  useAutoplay(root, tour, { first: 1600 });
  const paired = (x: TimelineDay) => lanes.length > 1 && x.n.every((c) => c > 0);

  return (
    <div className={`${e.demo} ${s.tl}`} ref={root} data-stage="">
      {lead && <p className={s.lead}>{lead}</p>}
      <div className={s.chart} data-lanes={lanes.length}>
        <div className={s.names} aria-hidden="true">
          {lanes.map((l) => <span key={l}>{l}</span>)}
        </div>
        <div className={s.cols} style={{ "--n": days.length } as CSSProperties}>
          <i className={s.cursor} style={{ transform: `translateX(${sel * 100}%)` }} aria-hidden="true" />
          {days.map((x, i) => (
            <button type="button" key={x.d} className={s.day} data-day={i} data-gap={x.gap || undefined} data-pair={paired(x) || undefined} aria-pressed={sel === i} aria-label={`${long(x.d)}, ${x.title}`} style={{ "--i": i } as CSSProperties} onClick={() => setSel(i)}>
              {lanes.map((l, k) => (
                <span className={s.cell} key={l}>
                  {Array.from({ length: Math.min(x.n[k], 5) }, (_, j) => <i key={j} />)}
                </span>
              ))}
              <span className={s.date} data-mo={i === 0 || days[i - 1].d.split("/")[0] !== x.d.split("/")[0] || undefined}>
                <i data-m={`${x.d.split("/")[0]}월`}>{x.d.split("/")[0]}/</i>{x.d.split("/")[1]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* every day's note is laid out in one cell and only the chosen one shows, so the frame keeps the height of the longest */}
      <div className={s.hold}>
        {days.map((x, i) => {
          const on = i === sel;
          return (
            <div className={s.detail} key={(on ? "on" : "off") + x.d} aria-hidden={!on || undefined}>
              <div className={s.what}>
                <p className={s.when}>{long(x.d)}</p>
                <h4>{x.title}</h4>
                {x.body && <p className={s.body}>{x.body}</p>}
              </div>
              <ul className={s.rows}>
                {lanes.map((l, k) => (
                  <li key={l} data-none={!x.n[k] || undefined} style={{ "--k": k } as CSSProperties}>
                    <b>{l}</b>
                    <span className={s.msgs}>
                      {!x.n[k] ? "이날은 고치지 않았어요." : x.msgs?.[k] ? x.msgs[k]!.map((m, j) => <q key={j}>{m}</q>) : `커밋 ${x.n[k]}개`}
                    </span>
                    {x.vals && x.vals[k] && <code>{x.vals[k]}</code>}
                  </li>
                ))}
                {x.verdict && <li className={s.verdict} data-same={x.verdict.same || undefined} style={{ "--k": lanes.length } as CSSProperties}>{x.verdict.text}</li>}
              </ul>
            </div>
          );
        })}
      </div>
      {note && <p className={e.note}>{note}</p>}
    </div>
  );
}
