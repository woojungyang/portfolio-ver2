// What lies on the TV plane (components/Tv.tsx): the room in the middle and, around it, every
// project drawn as a cartoon device with its logo on the screen, then me, the stack, the four
// working notes, the timeline, the résumé and a postcard to write to me.
// Everything is drawn in one hand: light bodies, thick black outlines, black screens, one yellow.
import t from "./tv.module.css";
import { profile, projects, skillGroups, timeline } from "../data";
import type { Note, Project } from "../data";
import me from "../../assets/img/profile-character-bun.png";
import wooteek from "../assets/logos-trim/wooteek.png";
import onemove from "../assets/logos-trim/onemove.png";
import together from "../assets/logos-trim/together.png";
import sasurea from "../assets/logos-trim/sasurea.png";
import eventplus from "../assets/logos-trim/eventplus.png";
import fitdoc from "../assets/logos-trim/fitdoc.png";
import driven from "../assets/logos-trim/driven.png";
import biza from "../assets/logos-trim/biza.png";
import shot01 from "../assets/shots/01.jpg";
import shot04 from "../assets/shots/04.jpg";
import shot08 from "../assets/shots/08.jpg";
import shot09 from "../assets/shots/09.jpg";

/** White logos baked from the 500px sources with their margins trimmed, by project id. */
const LOGO: Record<string, string> = {
  "01": wooteek,
  "02": onemove,
  "03": together,
  "04": sasurea,
  "05": eventplus,
  "06": fitdoc,
  "07": driven,
  "08": biza,
};

/**
 * The live client pages, captured from their public addresses (1280 x 800, 2026-11-22).
 * Projects that were admin tools or apps have no public screen of the work itself, so their
 * screens show the layout of that kind of product instead (see `Layout`), not someone else's site.
 */
const SHOT: Record<string, string> = {
  "01": shot01,
  "04": shot04,
  "08": shot08,
  "09": shot09,
};
type Layout = "admin" | "app" | "landing" | "terminal";
const LAYOUT: Record<string, Layout> = {
  "10": "terminal",
  "02": "admin",
  "03": "admin",
  "05": "admin",
  "06": "app",
  "07": "landing",
};

type Device = "browser" | "monitor" | "laptop" | "phone" | "tablet";
/** Which device each project is shown on (a page in a browser, an admin on a desk monitor …). */
const DEVICE: Record<string, Device> = {
  "09": "browser",
  "10": "monitor",
  "01": "browser",
  "02": "monitor",
  "03": "laptop",
  "04": "browser",
  "05": "monitor",
  "06": "phone",
  "07": "tablet",
  "08": "laptop",
};
/** Addresses for the opened projects: /work/<slug>. */
const SLUG: Record<string, string> = {
  "09": "keyoreum",
  "10": "dowhat",
  "01": "wooteek",
  "02": "onemove",
  "03": "together",
  "04": "sasurae",
  "05": "eventplus",
  "06": "fitdoc",
  "07": "driven",
  "08": "biza-swap",
};
const DEVICE_SIZE: Record<Device, [number, number]> = {
  browser: [500, 340],
  monitor: [430, 420],
  laptop: [540, 350],
  phone: [220, 430],
  tablet: [350, 460],
};

export type Kind = "intro" | "project" | "about" | "skills" | "note" | "career" | "resume" | "contact";

export interface Tile {
  id: string;
  kind: Kind;
  /** centre and size on the plane, in plane px (= screen px at zoom 1) */
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  title: string;
  desc: string;
  project?: Project;
  note?: Note;
  /** projects only: the address they open at, /work/<slug> */
  slug?: string;
  /** what a second press on the focused tile does, besides opening a project */
  href?: string;
}

// The room tile is the scene; the burst sits on it (left/top/width as a share of the scene).
// On wide screens it stays inside the scene's left half, as on the reference, so the scene itself
// is what gets centred; on phones it hangs below the cropped scene.
export const INTRO = {
  wide: { w: 1000, h: 563, burst: { left: "3%", top: "11%", width: "58%" } },
  // upright, as on the reference: a tall crop of the room, the burst over its lower half
  tall: { w: 560, h: 1270, burst: { left: "-23.5%", top: "54.5%", width: "147%" } },
};
// where the room and its burst sit together: frames the opening view and keeps other tiles off it
export const GROUP = {
  wide: { x: 0, y: 0, w: 1000, h: 563 },
  tall: { x: 0, y: 0, w: 823, h: 1270 },
};

const SCREEN = { w: 1512, h: 982 };
export function glassBox(W: number, H: number, coarse: boolean) {
  const upright = H > W;
  const short = Math.min(W, H);
  const fit = Math.max(W / SCREEN.w, H / SCREEN.h);
  const inset = upright ? { x: 8, y: 12 } : coarse && short <= 1040 ? { x: 16, y: 12 } : { x: 48, y: 24 };
  let w = W - 2 * inset.x;
  let h = H - 2 * inset.y;
  if (!upright) {
    const m = Math.min(w, h * 2);
    h = Math.min(h, m / (4 / 3));
    w = m;
  }
  // corners as measured on the reference: a big CRT round sideways (≈ 19 % of the glass's short
  // side: 160 px on 1440 × 900), a small one upright (≈ 20 px)
  void fit;
  const r = Math.min(upright ? 20 : 0.19 * Math.min(w, h), w / 2, h / 2);
  return { x: (W - w) / 2, y: (H - h) / 2, w, h, r };
}

/**
 * The room's tile at rest, as on the reference: its crop takes the glass's shape and about half
 * its size (53 %; an upright tablet 60 %), so a squarer window shows a squarer room. Sideways, the
 * burst is 68 % of the room's height, centred 30 % in from its left and 47 % down; upright it
 * hangs over the lower part (75 % of the width on a phone, 80 % on a tablet; centred 64 % / 62 %
 * down the screen). Returns the tile (plane px), the burst's place on it, the zoom and the group
 * that frames the opening shot.
 */
export function introFor(W: number, H: number, upright: boolean, coarse: boolean) {
  const g = glassBox(W, H, coarse);
  const phone = Math.min(W, H) <= 500;
  const share = upright && !phone ? 0.6 : 0.53;
  const sw = share * g.w; // the room on screen
  const sh = share * g.h;
  const BURST = 370 / 256; // the burst's own aspect
  if (upright) {
    const [bw0, bcy] = phone ? [0.75, 0.64] : [0.8, 0.62];
    const bw = bw0 * 1.15;
    const w = 560;
    const h = Math.round((w * sh) / sw);
    const width = ((bw * W) / sw) * 100;
    const burstH = (bw * W) / BURST;
    const top = ((bcy * H - burstH / 2 - (H / 2 - sh / 2)) / sh) * 100;
    return {
      w,
      h,
      zoom: sw / w,
      burst: { left: `${((100 - width) / 2).toFixed(2)}%`, top: `${top.toFixed(2)}%`, width: `${width.toFixed(2)}%` },
      group: { x: 0, y: 0, w: (w * Math.max(100, width)) / 100, h },
    };
  }
  // Sideways the reference's zoom follows its fit scale (max(W/1512, H/982)), not the room: narrow
  // the window and the room shrinks with the glass while the board keeps its scale, so the
  // neighbours slide out of sight behind the frame instead of crowding in.
  const zoom = 0.858 * Math.max(W / SCREEN.w, H / SCREEN.h);
  const w = Math.round(sw / zoom);
  const h = Math.round(sh / zoom);
  const bh = 0.78 * h;
  const bw = bh * BURST;
  return {
    w,
    h,
    zoom,
    burst: {
      left: `${(((0.3 * w - bw / 2) / w) * 100).toFixed(2)}%`,
      top: `${(((0.47 * h - bh / 2) / h) * 100).toFixed(2)}%`,
      width: `${((bw / w) * 100).toFixed(2)}%`,
    },
    group: { x: 0, y: 0, w, h },
  };
}
export type Portrait = ReturnType<typeof introFor>;

const host = (url: string | null) => (url ? new URL(url).host.replace(/^www\./, "") : null);
const years = timeline.map((p) => p.year.split(" - ")).flat().sort();

function content(): Omit<Tile, "x" | "y">[] {
  // Lead with the strongest, most distinctive case; keep the rest newest first.
  const recent = [...projects].sort((a, b) => {
    if (a.id === "10") return -1;
    if (b.id === "10") return 1;
    return b.startedAt.localeCompare(a.startedAt);
  });
  const work = recent.map((p) => {
    const [w, h] = DEVICE_SIZE[DEVICE[p.id]];
    return {
      id: p.id,
      kind: "project" as const,
      w,
      h,
      label: `${p.area} · ${p.year}`,
      title: p.name,
      desc: p.desc,
      project: p,
      slug: SLUG[p.id],
    };
  });
  return [
    ...work,
    {
      id: "about",
      kind: "about",
      w: 360,
      h: 360,
      label: `About · ${profile.role}`,
      title: profile.nameKo,
      desc: profile.intro,
    },
    {
      id: "skills",
      kind: "skills",
      w: 470,
      h: 380,
      label: "Skills",
      title: "What I do",
      desc: "React, TypeScript, design systems, and AI-assisted workflows I use to build reliable admin products.",
    },
    {
      id: "career",
      kind: "career",
      w: 440,
      h: 500,
      label: "Career",
      title: "Timeline",
      desc: `${years[0]} — ${years[years.length - 1]} · 프로젝트 ${timeline.length}개`,
    },
    {
      id: "resume",
      kind: "resume",
      w: 300,
      h: 390,
      label: "Resume",
      title: "Résumé",
      desc: "누르면 이력서 PDF가 새 탭에서 열려요.",
      href: profile.resume,
    },
    {
      id: "contact",
      kind: "contact",
      w: 420,
      h: 290,
      label: "Contact",
      title: "Let’s talk",
      desc: `${profile.email} · github.com/woojungyang`,
      href: `mailto:${profile.email}`,
    },
  ];
}

/** Small seeded generator so the layout is the same on every load. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Lays the board out like the reference's: the room at the top, the work running on below it
 * (two-finger scrolling moves down the board), a column to each side of the room, every tile
 * nudged a little so the plane does not look ruled.
 */
export function buildTiles(tall: boolean, portrait: Portrait | null = null): Tile[] {
  const mode = tall ? "tall" : "wide";
  const g = portrait ? portrait.group : GROUP[mode];
  const rand = seeded(tall ? 7 : 3);
  const jitter = (n: number) => (rand() - 0.5) * n;
  const spots: [number, number][] = [];
  if (tall) {
    // a phone: one zigzag column under the room, read top to bottom; two columns side by side
    // left no room for a caption without it running over the neighbour
    const top = g.y + g.h / 2 + 520; // below the glass at rest, as on the reference
    for (let r = 0; spots.length < 17; r++) spots.push([(r % 2 ? 110 : -110) + jitter(50), top + r * 760 + jitter(30)]);
  } else {
    // beside the room, then three columns under it
    // at the glass's edges on a 1440 × 900 window, where the lens squeezes them (as on the reference)
    spots.push([g.x - 1080, g.y + 40], [g.x + 1080, g.y - 30]);
    // rows far enough apart that a caption (label above, title below) never reaches the next tile
    const top = g.y + g.h / 2 + 540; // just past the bottom of the glass at rest
    for (let r = 0; spots.length < 17; r++)
      for (const x of [-760, 0, 760]) spots.push([g.x + x + jitter(150), top + r * 740 + (x === 0 ? 150 : 0) + jitter(40)]);
  }
  const intro: Tile = {
    id: "intro",
    kind: "intro",
    x: 0,
    y: 0,
    w: portrait ? portrait.w : INTRO[mode].w,
    h: portrait ? portrait.h : INTRO[mode].h,
    label: "",
    title: "",
    desc: "",
  };
  return [intro, ...content().map((c, i) => ({ ...c, x: spots[i][0], y: spots[i][1] }))];
}

// ---- faces ---------------------------------------------------------------------------------
const NOTE_TILT = [-4, 3, -2, 5];

/** A drawn screen: the shape of an admin tool, an app or a landing page, with the real logo. */
function Drawn({ project, layout }: { project: Project; layout: Layout }) {
  const src = LOGO[project.id] ?? project.logo;
  const logo = src ? (
    <img className={t.uiLogo} src={src} alt="" draggable={false} />
  ) : (
    <span className={t.uiWord}>{project.name}</span>
  );
  if (layout === "admin")
    return (
      <span className={`${t.ui} ${t.uiAdmin}`}>
        <span className={t.uiSide}>
          {logo}
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className={t.uiMain}>
          <span className={t.uiTop}>
            <i />
            <b />
          </span>
          <span className={t.uiStats}>
            <i />
            <i />
            <i />
          </span>
          <span className={t.uiTable}>
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        </span>
      </span>
    );
  if (layout === "terminal")
    return (
      <span className={`${t.ui} ${t.uiTerm}`}>
        <span className={t.termHead}>@dowhat/design-system</span>
        <span>$ /ds-fix src/pages/…</span>
        <span className={t.termOk}>✓ 규약 위반 0</span>
        <span className={t.termOk}>✓ 범위 밖 수정 0</span>
        <span className={t.termOk}>✓ 타입 오류 0</span>
        <span className={t.termPass}>PASS</span>
      </span>
    );
  if (layout === "app")
    return (
      <span className={`${t.ui} ${t.uiApp}`}>
        <span className={t.uiHead}>{logo}</span>
        <span className={t.uiHero} />
        <span className={t.uiCards}>
          <i />
          <i />
          <i />
        </span>
        <span className={t.uiTabs}>
          <i />
          <i />
          <i />
          <i />
        </span>
      </span>
    );
  return (
    <span className={`${t.ui} ${t.uiLanding}`}>
      <span className={t.uiHead}>
        {logo}
        <b />
      </span>
      <span className={t.uiHeadline}>
        <i />
        <i />
      </span>
      <span className={t.uiButton} />
      <span className={t.uiCards}>
        <i />
        <i />
      </span>
    </span>
  );
}

function Screen({ project }: { project: Project }) {
  const shot = SHOT[project.id];
  const layout = LAYOUT[project.id];
  return (
    <span className={t.screen}>
      {shot ? (
        <img className={t.shot} src={shot} alt="" draggable={false} />
      ) : layout ? (
        <Drawn project={project} layout={layout} />
      ) : (
        <img src={LOGO[project.id] ?? project.logo} alt="" draggable={false} />
      )}
    </span>
  );
}

/** Two plain cards hidden behind a device; hovering fans them out. */
const Fan = () => (
  <span className={t.fan} aria-hidden="true">
    <i />
    <i />
  </span>
);

function DeviceFace({ project }: { project: Project }) {
  const device = DEVICE[project.id];
  let face;
  if (device === "browser")
    face = (
      <span className={`${t.dev} ${t.browser}`}>
        <span className={t.bar}>
          <i />
          <i />
          <i />
          <span className={t.address}>{host(project.url) ?? project.area}</span>
        </span>
        <Screen project={project} />
      </span>
    );
  else if (device === "monitor")
    face = (
      <span className={`${t.dev} ${t.monitor}`}>
        <span className={t.crt}>
          <Screen project={project} />
          <span className={t.knobs}>
            <i />
            <i />
          </span>
        </span>
        <span className={t.stand} />
      </span>
    );
  else if (device === "laptop")
    face = (
      <span className={`${t.dev} ${t.laptop}`}>
        <span className={t.lid}>
          <Screen project={project} />
        </span>
        <span className={t.base} />
      </span>
    );
  else
    face = (
      <span className={`${t.dev} ${device === "phone" ? t.phone : t.tablet}`}>
        <Screen project={project} />
      </span>
    );
  return (
    <>
      <Fan />
      {face}
    </>
  );
}

export function TileFace({ tile }: { tile: Tile }) {
  switch (tile.kind) {
    case "project":
      return tile.project ? <DeviceFace project={tile.project} /> : null;
    case "about":
      return <img className={t.me} src={me} alt="" width={1254} height={1254} draggable={false} />;
    case "skills":
      return (
        <span className={`${t.paper} ${t.skills}`}>
          <span className={t.paperHead}>What I do?</span>
          {skillGroups.map((g) => (
            <span key={g.label} className={t.skillRow}>
              <span className={t.skillLabel}>{g.label}</span>
              <span className={t.skillItems}>{g.items.join(" · ")}</span>
            </span>
          ))}
        </span>
      );
    case "note":
      return tile.note ? (
        <span className={`${t.paper} ${t.note}`} style={{ rotate: `${NOTE_TILT[Number(tile.id.slice(5)) % NOTE_TILT.length]}deg` }}>
          <span className={t.tape} />
          <span className={t.noteTitle}>{tile.note.title}</span>
          <span className={t.noteSub}>{tile.note.sub}</span>
        </span>
      ) : null;
    case "career":
      return (
        <span className={`${t.paper} ${t.career}`}>
          <span className={t.paperHead}>Timeline</span>
          {timeline.map((p) => (
            <span key={p.id} className={t.careerRow}>
              <span>{p.year}</span>
              <span>{p.name}</span>
            </span>
          ))}
        </span>
      );
    case "resume":
      return (
        <span className={`${t.paper} ${t.resume}`}>
          <span className={t.fold} />
          <span className={t.paperHead}>Résumé</span>
          <span className={t.lines}>
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className={t.pdf}>PDF</span>
        </span>
      );
    case "contact":
      return (
        <span className={`${t.paper} ${t.postcard}`}>
          <span className={t.stamp}>★</span>
          <span className={t.postHead}>Say hello</span>
          <span className={t.postLine}>{profile.email}</span>
          <span className={t.postLine}>github.com/woojungyang</span>
        </span>
      );
    default:
      return null;
  }
}
