// The name in the middle of the hero burst, lettered like the reference's logo:
// fat rounded italic caps in the one accent yellow, a thick ink outline and a deep ink drop
// down and to the left. (The grey chrome name plate it replaces is in git, commit b5d7e8e.)
import { motion } from "framer-motion";
import s from "../a5.module.css";
import { profile } from "../data";
import { SPRING_POP } from "../motion";

const LINES = ["WOOJUNG", "YANG"] as const;

// viewBox units; the font size is 100, so one line is ~70 tall at the caps.
// Colours and the 18-unit ink outline are in a5.module.css (.burstNameInk, .burstNameFace).
const W = 440;
const H = 232;
const SIZE = 100;
const BASE = [104, 200]; // baselines of the two lines
const DROP: [number, number] = [-7, 10];

function Lines({ className, dx = 0, dy = 0 }: { className: string; dx?: number; dy?: number }) {
  return (
    <g transform={`translate(${dx} ${dy})`}>
      {LINES.map((line, i) => (
        <text key={line} x={W / 2} y={BASE[i]} className={className}>
          {line}
        </text>
      ))}
    </g>
  );
}

/** `delay` shifts the pop-in, e.g. to land just after a burst behind it. */
export default function Title({ delay = 0 }: { delay?: number }) {
  return (
    <motion.h1
      className={s.title}
      aria-label={`${profile.name}, ${profile.role}`}
      initial={{ opacity: 0, scale: 0.6, rotate: -10 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ ...SPRING_POP, delay: 0.1 + delay }}
    >
      <svg className={s.titleSvg} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {/* a slight lean and tilt, as the reference's logo has */}
        <g
          transform={`rotate(-4 ${W / 2} ${H / 2}) translate(${W / 2} ${H / 2}) skewX(-9) translate(${-W / 2} ${-H / 2})`}
          fontSize={SIZE}
          textAnchor="middle"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          {/* the drop: a deeper copy of the outlined letters, down and to the left */}
          <Lines className={s.burstNameInk} dx={DROP[0]} dy={DROP[1]} />
          <Lines className={s.burstNameInk} dx={DROP[0] / 2} dy={DROP[1] / 2} />
          <Lines className={s.burstNameInk} />
          <Lines className={s.burstNameFace} />
        </g>
      </svg>
    </motion.h1>
  );
}
