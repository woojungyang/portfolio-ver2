// Hand-drawn logo lettering.
// No webfont has these shapes, so each letter is drawn here as a block with slits cut into it:
// some corners are rounded, the ends of stems and arms are cut square.
// Coordinates: x to the right, y down, cap height = 100 (y=0 is the top, y=100 the baseline).

/** A corner: x, y and an optional radius (no radius = a sharp corner). */
export type V = readonly [x: number, y: number, r?: number];
export interface Glyph {
  /** advance width */
  w: number;
  /** outline, clockwise */
  outer: readonly V[];
  /** counters, clockwise too — fill with `evenodd` to open them, `nonzero` to keep them solid */
  holes?: readonly (readonly V[])[];
}
export type Font = Readonly<Record<string, Glyph>>;

const R = 26; // the big round corners of the headline face
const slit = (x: number, y0: number, y1: number, w = 9): V[] => [
  [x - w / 2, y0],
  [x + w / 2, y0],
  [x + w / 2, y1],
  [x - w / 2, y1],
];

/** Headline face: soft, wide blocks. Bowls and feet are round, stem and arm ends are square. */
export const PUFF: Font = {
  H: {
    w: 118,
    outer: [
      [0, 0],
      [54.5, 0],
      [54.5, 36],
      [63.5, 36],
      [63.5, 0],
      [118, 0],
      [118, 100],
      [63.5, 100],
      [63.5, 64],
      [54.5, 64],
      [54.5, 100],
      [0, 100],
    ],
  },
  I: {
    w: 48,
    outer: [
      [0, 0],
      [48, 0],
      [48, 100],
      [0, 100],
    ],
  },
  ",": {
    w: 32,
    outer: [
      [2, 70],
      [32, 70],
      [32, 100],
      [16, 124],
      [0, 124],
      [10, 100],
      [2, 100],
    ],
  },
  W: {
    w: 160,
    outer: [
      [0, 0],
      [50, 0],
      [50, 60],
      [59, 60],
      [59, 0],
      [101, 0],
      [101, 60],
      [110, 60],
      [110, 0],
      [160, 0],
      [160, 100, R],
      [0, 100, R],
    ],
  },
  M: {
    w: 160,
    outer: [
      [0, 0, R],
      [160, 0, R],
      [160, 100],
      [110, 100],
      [110, 40],
      [101, 40],
      [101, 100],
      [59, 100],
      [59, 40],
      [50, 40],
      [50, 100],
      [0, 100],
    ],
  },
  E: {
    w: 112,
    outer: [
      [0, 0, R],
      [112, 0],
      [112, 29],
      [52, 29],
      [52, 37.5],
      [104, 37.5],
      [104, 62.5],
      [52, 62.5],
      [52, 71],
      [112, 71],
      [112, 100],
      [0, 100, R],
    ],
  },
  L: {
    w: 104,
    outer: [
      [0, 0],
      [48, 0],
      [48, 62],
      [104, 62],
      [104, 100],
      [0, 100, R],
    ],
  },
  C: {
    w: 114,
    outer: [
      [0, 0, R],
      [114, 0, 14],
      [114, 45.5],
      [56, 45.5],
      [56, 54.5],
      [114, 54.5],
      [114, 100, 14],
      [0, 100, R],
    ],
  },
  O: {
    w: 118,
    outer: [
      [0, 0, R],
      [118, 0, R],
      [118, 100, R],
      [0, 100, R],
    ],
    holes: [slit(59, 36, 64)],
  },
  T: {
    w: 112,
    outer: [
      [0, 0],
      [112, 0],
      [112, 40],
      [80, 40],
      [80, 100],
      [32, 100],
      [32, 40],
      [0, 40],
    ],
  },
  Y: {
    w: 118,
    outer: [
      [0, 0],
      [54.5, 0],
      [54.5, 32],
      [63.5, 32],
      [63.5, 0],
      [118, 0],
      [118, 58, R],
      [83, 58],
      [83, 100],
      [35, 100],
      [35, 58],
      [0, 58, R],
    ],
  },
  P: {
    w: 116,
    outer: [
      [0, 0, R],
      [116, 0, R],
      [116, 64, R],
      [48, 64],
      [48, 100],
      [0, 100],
    ],
    holes: [slit(62, 22, 42)],
  },
  R: {
    w: 120,
    outer: [
      [0, 0, R],
      [116, 0, R],
      [116, 57, 10],
      [107, 63],
      [120, 70],
      [120, 100],
      [64.5, 100],
      [64.5, 66],
      [55.5, 66],
      [55.5, 100],
      [0, 100],
    ],
    holes: [slit(60, 22, 42)],
  },
  // The name's letters, drawn by the same rules as the rest of this face:
  // U is a block with a slit from the top, N with one from the bottom (M has two),
  // J is a block missing its top-left quarter, G a C whose slit turns down.
  J: {
    w: 104,
    outer: [
      [50, 0],
      [104, 0],
      [104, 100, R],
      [0, 100, R],
      [0, 56],
      [50, 56],
    ],
  },
  U: {
    w: 118,
    outer: [
      [0, 0],
      [54.5, 0],
      [54.5, 60],
      [63.5, 60],
      [63.5, 0],
      [118, 0],
      [118, 100, R],
      [0, 100, R],
    ],
  },
  N: {
    w: 118,
    outer: [
      [0, 0, R],
      [118, 0, R],
      [118, 100],
      [63.5, 100],
      [63.5, 40],
      [54.5, 40],
      [54.5, 100],
      [0, 100],
    ],
  },
  G: {
    w: 114,
    outer: [
      [0, 0, R],
      [114, 0, 14],
      [114, 36],
      [52, 36],
      [52, 64],
      [61, 64],
      [61, 45],
      [114, 45],
      [114, 100, 14],
      [0, 100, R],
    ],
  },
  A: {
    w: 118,
    outer: [
      [0, 0, R],
      [118, 0, R],
      [118, 100],
      [63.5, 100],
      [63.5, 66],
      [54.5, 66],
      [54.5, 100],
      [0, 100],
    ],
    holes: [slit(59, 24, 44)],
  },
  F: {
    w: 106,
    outer: [
      [0, 0, R],
      [106, 0],
      [106, 30],
      [52, 30],
      [52, 38.5],
      [96, 38.5],
      [96, 63],
      [48, 63],
      [48, 100],
      [0, 100],
    ],
  },
};

const Q = 24; // the round corners of the name face
/** Name face: harder, boxier blocks. Only a few corners are round; everything else is cut square. */
export const GO: Font = {
  W: {
    w: 150,
    outer: [
      [0, 0],
      [46, 0],
      [46, 60],
      [54, 60],
      [54, 0],
      [96, 0],
      [96, 60],
      [104, 60],
      [104, 0],
      [150, 0],
      [150, 100, Q],
      [0, 100, Q],
    ],
  },
  O: {
    w: 112,
    outer: [
      [0, 0, Q],
      [112, 0],
      [112, 100, Q],
      [0, 100],
    ],
    holes: [slit(56, 25, 75, 20)],
  },
  J: {
    w: 100,
    outer: [
      [54, 0],
      [100, 0],
      [100, 100, Q],
      [0, 100, Q],
      [0, 58],
      [54, 58],
    ],
  },
  U: {
    w: 112,
    outer: [
      [0, 0],
      [51, 0],
      [51, 60],
      [61, 60],
      [61, 0],
      [112, 0],
      [112, 100, Q],
      [0, 100, Q],
    ],
  },
  N: {
    w: 118,
    outer: [
      [0, 0],
      [64, 0],
      [72, 58],
      [80, 58],
      [72, 0],
      [118, 0],
      [118, 100],
      [54, 100],
      [46, 42],
      [38, 42],
      [46, 100],
      [0, 100],
    ],
  },
  G: {
    w: 114,
    outer: [
      [0, 0, Q],
      [114, 0],
      [114, 37],
      [40, 37],
      [40, 64],
      [64, 64],
      [64, 46],
      [114, 46],
      [114, 100],
      [0, 100, 10],
    ],
  },
  Y: {
    w: 116,
    outer: [
      [0, 0],
      [50, 0],
      [58, 34],
      [66, 0],
      [116, 0],
      [116, 40],
      [82, 64],
      [82, 100],
      [34, 100],
      [34, 64],
      [0, 40],
    ],
  },
  A: {
    w: 118,
    outer: [
      [0, 0, Q],
      [118, 0, Q],
      [118, 100],
      [64, 100],
      [64, 66],
      [54, 66],
      [54, 100],
      [0, 100],
    ],
    holes: [slit(59, 27, 45, 20)],
  },
};

const n = (v: number) => +v.toFixed(2);

/** One closed contour; corners with a radius are rounded, the rest stay sharp. */
function contour(vs: readonly V[], ox: number, k: number): string {
  const len = vs.length;
  let d = "";
  for (let i = 0; i < len; i++) {
    const [px, py, r = 0] = vs[i];
    const x = ox + px * k;
    const y = py * k;
    if (!r) {
      d += `${i ? "L" : "M"}${n(x)} ${n(y)}`;
      continue;
    }
    const p0 = vs[(i + len - 1) % len];
    const p1 = vs[(i + 1) % len];
    const la = Math.hypot(p0[0] - px, p0[1] - py);
    const lb = Math.hypot(p1[0] - px, p1[1] - py);
    const rr = Math.min(r, la / 2, lb / 2);
    const sx = ox + (px + ((p0[0] - px) / la) * rr) * k;
    const sy = (py + ((p0[1] - py) / la) * rr) * k;
    const ex = ox + (px + ((p1[0] - px) / lb) * rr) * k;
    const ey = (py + ((p1[1] - py) / lb) * rr) * k;
    d += `${i ? "L" : "M"}${n(sx)} ${n(sy)}Q${n(x)} ${n(y)} ${n(ex)} ${n(ey)}`;
  }
  return `${d}Z`;
}

export interface Word {
  /** path data for the whole word: top at y=0, baseline at y=`cap` */
  d: string;
  width: number;
}

/**
 * Sets `text` in `font` at the given cap height.
 * `gap` is the space between two letters and `space` the width of a word space,
 * both as a share of the cap height.
 */
export function setWord(
  text: string,
  font: Font,
  cap: number,
  gap: number,
  space = 0.36,
): Word {
  const k = cap / 100;
  let x = 0;
  let d = "";
  let first = true;
  for (const ch of text) {
    if (ch === " ") {
      x += space * cap - gap * cap;
      continue;
    }
    const g = font[ch];
    if (!g) continue;
    if (!first) x += gap * cap;
    first = false;
    d += contour(g.outer, x, k);
    for (const h of g.holes ?? []) d += contour(h, x, k);
    x += g.w * k;
  }
  return { d, width: x };
}
