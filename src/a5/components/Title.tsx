// Hero headline, built like a cartoon title plate:
// a small tab ("HI,") on top of a long line, a shorter line stepping out to the left,
// hand-drawn slanted block letters with a glossy light face and a grey extrusion,
// one black block behind them, and a smooth grey plate with a dark side around the lot.
import { motion } from "framer-motion";
import s from "../a5.module.css";
import me from "../../assets/img/monochrome-blue-eyes-blink.gif";
import { PUFF, setWord } from "../lettering";
import { SPRING_POP } from "../motion";

// Every length is in units where the cap height is 100.
const CAP = 100;
const GAP = 0.08; // between letters: just enough for one black line
const SPACE = 0.36;
const DEG = 25;
const SL = Math.tan((DEG * Math.PI) / 180);
const D = 104; // avatar ring — it stands in for the "O" of TO
const TAB_CAP = 46;

type Box = [left: number, top: number, right: number, bottom: number];
type Pt = [number, number];

/** Closed path through `pts` with every corner — inner and outer — rounded. */
function rounded(pts: Pt[], r: number): string {
  const n = pts.length;
  let d = "";
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n];
    const p = pts[i];
    const p1 = pts[(i + 1) % n];
    const la = Math.hypot(p0[0] - p[0], p0[1] - p[1]);
    const lb = Math.hypot(p1[0] - p[0], p1[1] - p[1]);
    const rr = Math.min(r, la / 2, lb / 2);
    const sx = p[0] + ((p0[0] - p[0]) / la) * rr;
    const sy = p[1] + ((p0[1] - p[1]) / la) * rr;
    const ex = p[0] + ((p1[0] - p[0]) / lb) * rr;
    const ey = p[1] + ((p1[1] - p[1]) / lb) * rr;
    d += `${i ? "L" : "M"}${sx.toFixed(1)} ${sy.toFixed(1)}Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
  }
  return `${d}Z`;
}

function star(cx: number, cy: number, r: number): string {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = (i % 2 ? 0.45 : 1) * r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
}

// ---- lettering -------------------------------------------------------------
const A = setWord("WELCOME T", PUFF, CAP, GAP, SPACE);
const B = setWord("MY", PUFF, CAP, GAP);
const L2 = setWord("PORTFOLIO", PUFF, CAP, GAP);
const TAB = setWord("HI,", PUFF, TAB_CAP, 0.1);

// ---- layout, before the slant: line 1 starts at x=0 with its baseline on y=0 ----
const EX: Pt = [-4, 7]; // the letters' grey extrusion: down and to the left
const DROP: Pt = [-3, 6]; // black drop under the block
const M = 8; // black showing around the letters
const PAD = 24; // plate showing around the black block
const STARS = 84; // extra plate left of line 2
const LINE = 5; // black outline of the plate
const EDGE = 4; // darker rim just inside it
const SIDE: Pt = [-7, 13]; // the plate's dark side

const xRing = A.width + GAP * CAP + D / 2;
const xB = A.width + GAP * CAP + D + SPACE * CAP;
const w1 = xB + B.width;
const mid = M + EX[1]; // where the two black boxes meet
const y2 = mid + M + CAP; // baseline of line 2
const x2 = -70; // line 2 steps out to the left

const a: Box = [EX[0] - M, -CAP - M, w1 + M, mid];
const b: Box = [x2 + EX[0] - M, mid, x2 + L2.width + M, y2 + mid];
// the tab's lettering straddles the top of the plate; the plate grows a tab around it
const tabX = 50;
const tabY = a[1] - 15; // its baseline: the comma's tail still clears the black block
const t: Box = [tabX - 20, tabY - TAB_CAP - 15, tabX + TAB.width + 20, a[1]];

const black = rounded(
  [
    [a[0], a[1]],
    [a[2], a[1]],
    [a[2], mid],
    [b[2], mid],
    [b[2], b[3]],
    [b[0], b[3]],
    [b[0], mid],
    [a[0], mid],
  ],
  12,
);
/** The plate outline, grown by `g` — nested copies give the black line, the rim and the face. */
const plate = (g: number) => {
  const p = PAD + g;
  return rounded(
    [
      [a[0] - p, a[1] - p],
      [t[0] - g, a[1] - p],
      [t[0] - g, t[1] - g],
      [t[2] + g, t[1] - g],
      [t[2] + g, a[1] - p],
      [a[2] + p, a[1] - p],
      [a[2] + p, mid + p],
      [b[2] + p, mid + p],
      [b[2] + p, b[3] + p],
      [b[0] - p - STARS, b[3] + p],
      [b[0] - p - STARS, mid - p],
      [a[0] - p, mid - p],
    ],
    30 + g,
  );
};
const PLATE_LINE = plate(LINE);
const PLATE_EDGE = plate(0);
const PLATE_FACE = plate(-EDGE);

// box that holds everything once slanted
const xMin = b[0] - PAD - STARS - LINE + SIDE[0] - 1;
const xMax = a[2] + PAD + LINE + 1;
const yMin = t[1] - LINE - 1;
const yMax = b[3] + PAD + LINE + SIDE[1] + 1;
const VH = yMax - yMin;
const VW = xMax - xMin + SL * VH;
// skewX about the bottom edge: lines lean right without leaving the box
const SLANT = `translate(${(SL * yMax).toFixed(2)} 0) skewX(${-DEG})`;

const cy = -CAP / 2;
const ax = xRing + SL * (yMax - cy); // the ring's centre after the slant
const RING = 0.058 * D;

const sx = b[0] - PAD; // star corner: between the plate's left end and line 2
const sy = y2 - CAP / 2;
const STAR_PATHS = [
  star(sx - 30, sy - 18, 17),
  star(sx - 66, sy + 4, 12),
  star(sx - 36, sy + 26, 11),
];

const at = (x: number, y: number) => `translate(${x} ${y})`;
/** The three pieces of full-size lettering, each moved to its place (top-left of its cap box). */
const PIECES = [
  [A.d, 0, -CAP],
  [B.d, xB, -CAP],
  [L2.d, x2, y2 - CAP],
] as const;

export default function Title() {
  const letters = (cls: string, dx = 0, dy = 0) =>
    PIECES.map(([d, x, y]) => (
      <path
        key={`${cls}${x}${y}`}
        d={d}
        className={cls}
        fillRule="evenodd"
        transform={at(x + dx, y + dy)}
      />
    ));
  const tab = (cls: string, dx = 0, dy = 0, stroke?: number) => (
    <path
      d={TAB.d}
      className={cls}
      fillRule="evenodd"
      strokeWidth={stroke}
      transform={at(tabX + dx, tabY - TAB_CAP + dy)}
    />
  );

  return (
    <motion.h1
      className={s.title}
      aria-label="Hi, welcome to my portfolio"
      initial={{ opacity: 0, scale: 0.7, rotate: -4, y: 30 }}
      animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
      transition={{ ...SPRING_POP, delay: 0.1 }}
    >
      <svg
        className={s.titleSvg}
        viewBox={`${xMin.toFixed(1)} ${yMin.toFixed(1)} ${VW.toFixed(1)} ${VH.toFixed(1)}`}
        aria-hidden="true"
      >
        <defs>
          {/* glossy face: bright top, a soft shade toward the foot */}
          <linearGradient id="a5-face" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.5" stopColor="#fff" />
            <stop offset="1" stopColor="#d6d6d6" />
          </linearGradient>
          {/* plate: a diagonal sheen across flat grey */}
          <linearGradient id="a5-plate" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#a6a6a6" />
            <stop offset="0.3" stopColor="#c2c2c2" />
            <stop offset="0.42" stopColor="#a2a2a2" />
            <stop offset="1" stopColor="#8e8e8e" />
          </linearGradient>
          <clipPath id="a5-title-clip">
            {PIECES.map(([d, x, y]) => (
              <path
                key={`${x}${y}`}
                d={d}
                clipRule="evenodd"
                transform={at(x, y)}
              />
            ))}
          </clipPath>
          {/* print grain: sparse dark specks over whatever the group paints */}
          <filter id="a5-grain" x="-5%" y="-10%" width="110%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="1.1"
              numOctaves="2"
              seed="7"
              result="n"
            />
            <feColorMatrix
              in="n"
              type="matrix"
              values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 0.45"
              result="specks"
            />
            <feComposite
              in="specks"
              in2="SourceAlpha"
              operator="in"
              result="grain"
            />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="grain" />
            </feMerge>
          </filter>
        </defs>

        <g transform={SLANT}>
          <g filter="url(#a5-grain)">
            {/* plate: dark side, black line, darker rim, face */}
            <g transform={at(SIDE[0], SIDE[1])}>
              <path d={PLATE_LINE} className={s.logoBlack} />
              <path d={PLATE_EDGE} className={s.plateSide} />
            </g>
            <path d={PLATE_LINE} className={s.logoBlack} />
            <path d={PLATE_EDGE} className={s.plateEdge} />
            <path d={PLATE_FACE} className={s.plate} />
            {STAR_PATHS.map((d) => (
              <path key={d} d={d} className={s.logoBlack} />
            ))}

            {/* tab lettering: outlined straight onto the plate */}
            {tab(
              s.logoOutline,
              EX[0] / 2 + DROP[0] / 2,
              EX[1] / 2 + DROP[1] / 2,
              7,
            )}
            {tab(s.logoOutline, 0, 0, 7)}
            {tab(s.logoShade, EX[0] / 2, EX[1] / 2)}
            {tab(s.logoTab)}

            {/* black block behind the letters, with a short drop */}
            <path
              d={black}
              className={s.logoBlack}
              transform={at(DROP[0], DROP[1])}
            />
            <path d={black} className={s.logoBlack} />

            {/* letters: the grey extrusion, then the face on top of it */}
            {letters(s.logoShade, EX[0], EX[1])}
            {letters(s.logoShade, EX[0] / 2, EX[1] / 2)}
            {letters(s.logoFace)}
          </g>

          {/* a glint that sweeps across the letters every few seconds */}
          <g clipPath="url(#a5-title-clip)">
            <rect
              className={s.glint}
              x={xMin - 0.25 * VW}
              y={yMin}
              width={0.1 * VW}
              height={VH}
            />
          </g>
          {/* the ring is un-slanted about its own centre so it stays a true circle */}
          <circle
            r={D / 2 - RING / 2}
            fill="#fff"
            stroke="#000"
            strokeWidth={RING}
            transform={`translate(${xRing.toFixed(1)} ${cy}) skewX(${DEG})`}
          />
        </g>
      </svg>

      {/* the character sits over the ring; percentages keep it glued to the SVG at every size */}
      <motion.span
        className={s.avatar}
        style={{
          left: `${((ax - D / 2 - xMin) / VW) * 100}%`,
          top: `${((cy - D / 2 - yMin) / VH) * 100}%`,
          width: `${(D / VW) * 100}%`,
        }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ ...SPRING_POP, delay: 0.55 }}
        whileHover={{ rotate: -8, scale: 1.1 }}
      >
        <img className={s.avatarImg} src={me} alt="" width={800} height={876} />
      </motion.span>
    </motion.h1>
  );
}
