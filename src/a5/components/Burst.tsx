// Comic "pow" burst over the hero screen (after ntch.design):
// a plain white star of long needles (no outline), the yellow name in the middle. It pops in once with a ring of impact lines, then "boils":
// three slightly different drawings of the same outline swap a few times a second,
// like a held cartoon cel, and the lettering shivers with them.
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import s from "../a5.module.css";
import { profile } from "../data";
import Title from "./Title";

/** Small seeded generator so the burst is the same on every load. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Spike = { a: number; tip: number; dip: number };

// As on the reference's star: twelve needles round a big solid core, the side ones longest.
const N = 12;
const LONG = new Set([2, 3, 8, 9]); // the needles pointing left and right reach furthest
const RX = 116; // the burst is wider than tall (the reference is 869 x 681)
const RY = 90;
const TAU = Math.PI * 2;

const rand = seeded(23);
const BASE: Spike[] = Array.from({ length: N }, (_, i) => ({
  a: ((i + (rand() - 0.5) * 0.45) / N) * TAU - Math.PI / 2,
  tip: LONG.has(i) ? 1.3 + rand() * 0.1 : 1.0 + rand() * 0.18,
  dip: 0.6 + rand() * 0.05,
}));

const mix = (p: number, q: number, k: number) => p + (q - p) * k;
const pt = (a: number, r: number) =>
  `${(RX * r * Math.cos(a)).toFixed(1)} ${(RY * r * Math.sin(a)).toFixed(1)}`;

/** Closed outline: each spike is a needle whose flanks curve in toward its axis. */
function outline(sp: Spike[]): string {
  // valley i sits between spike i and spike i+1
  const valley = (i: number) => {
    const p = sp[i];
    const q = sp[(i + 1) % N];
    const qa = i === N - 1 ? q.a + TAU : q.a;
    return { a: (p.a + qa) / 2, r: (p.dip + q.dip) / 2 };
  };
  const v0 = valley(N - 1);
  let d = `M${pt(v0.a - TAU, v0.r)}`;
  let prev = { a: v0.a - TAU, r: v0.r };
  for (let i = 0; i < N; i++) {
    const p = sp[i];
    const v = valley(i);
    // the control point sits close to the needle's axis and low, so the flanks curve in hard
    d += `Q${pt(mix(prev.a, p.a, 0.86), mix(prev.r, p.tip, 0.22))} ${pt(p.a, p.tip)}`;
    d += `Q${pt(mix(v.a, p.a, 0.86), mix(v.r, p.tip, 0.22))} ${pt(v.a, v.r)}`;
    prev = v;
  }
  return `${d}Z`;
}

/** The same burst drawn three times by a slightly unsteady hand. */
const FRAMES = [0, 1, 2].map((k) => {
  const r = seeded(100 + k * 7);
  return outline(
    BASE.map((p) => ({
      a: p.a + (r() - 0.5) * 0.06,
      tip: p.tip * (1 + (r() - 0.5) * 0.14),
      dip: p.dip * (1 + (r() - 0.5) * 0.06),
    })),
  );
});

/** Short impact strokes that fly out once when the burst pops. */
const IMPACT = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * TAU + 0.2;
  const r0 = 1.18 + (i % 3) * 0.06;
  return `M${pt(a, r0)}L${pt(a, r0 + 0.22)}`;
});

const DROP = "translate(1.5 3)"; // a soft shade, not a black line: the reference star has no outline
/** Seconds each drawing stays up; keep in step with the burstBoil duration (3x this). The boil runs
 *  twice after the pop and then holds the first drawing, so the star settles like the reference. */
const BOIL = 0.16;

interface BurstProps {
  delay?: number;
  /** placement over whatever it sits on (left / top / width) */
  style?: CSSProperties;
}

export default function Burst({ delay = 0, style }: BurstProps) {
  return (
    <motion.div
      className={s.burst}
      style={style}
      initial={{ scale: 0, rotate: -16 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 520, damping: 13, delay }}
    >
      <svg className={s.burstSvg} viewBox="-185 -128 370 256" aria-hidden="true">
        {/* the star is drawn a size up inside its box, as the reference's reaches well past its lines */}
        <g transform="scale(1.15)">
        <motion.g
          className={s.burstImpact}
          initial={{ scale: 0.7, opacity: 1 }}
          animate={{ scale: 1.35, opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay: delay + 0.05 }}
        >
          {IMPACT.map((d) => (
            <path key={d} d={d} />
          ))}
        </motion.g>
        {FRAMES.map((d, k) => (
          <g
            key={d}
            className={k ? `${s.burstFrame} ${s.burstFrameAlt}` : s.burstFrame}
            style={{ animationDelay: `${delay - k * BOIL}s` }}
          >
            <path d={d} className={s.burstDrop} transform={DROP} />
            <path d={d} className={s.burstFace} />
          </g>
        ))}
        </g>
      </svg>

      <div className={s.burstText}>
        {/* As on the reference: "Hello my name is", the name, "and I'm a", the role.
            The name pops once the room has cut in behind the burst; the lines pop with it.
            The h1 already says name and role, so the lines are hidden from screen readers. */}
        <motion.p
          className={s.burstLine}
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 16, delay: delay + 0.32 }}
        >
          Hello
          <br />
          my name is
        </motion.p>
        <motion.p
          className={s.burstX}
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 16, delay: delay + 0.32 }}
        >
          ×
        </motion.p>
        <Title delay={delay + 0.3} />
        <motion.p
          className={s.burstSmall}
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 16, delay: delay + 0.4 }}
        >
          and i’m a
        </motion.p>
        <motion.p
          className={s.burstLine}
          aria-hidden="true"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 16, delay: delay + 0.4 }}
        >
          {profile.role.replace(" ", "\n")}
        </motion.p>
      </div>
    </motion.div>
  );
}
