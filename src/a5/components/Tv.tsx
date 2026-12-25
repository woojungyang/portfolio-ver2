// The whole page as one TV screen, after ntch.design.
// There is no page scroll: tiles (the coding room, the projects, me …; see tvTiles.tsx) lie on a
// dark plane that is seen through a convex CRT lens. As on the reference: two fingers on a
// trackpad (or a drag) move along the board, and moving off the room first pulls the camera back
// to the browsing zoom; a mouse wheel or a pinch zooms about the pointer; the board's edges give
// like rubber. One click opens a tile the way the reference opens a project: the camera flies in,
// the address becomes /work/<slug>, the title pops with a small burst and the text comes in;
// ←/→ then hop to the next tile, Esc, a pan or a click on the empty plane closes it. Hovering
// a tile fans it out and shows its label above and title below, as on the reference. The résumé
// and the postcard are real links. Space backs out to the browsing zoom, Esc goes home.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import a5 from "../a5.module.css";
import t from "./tv.module.css";
import { profile } from "../data";
import { EASE, useMediaQuery } from "../motion";
import Burst from "./Burst";
import Room from "./Room";
import { GROUP, INTRO, TileFace, buildTiles, glassBox, introFor } from "./tvTiles";
import type { Tile } from "./tvTiles";

// ---- the lens ----------------------------------------------------------------------------
// Barrel distortion: a point at u, v (shares of the half screen) is pulled toward the middle
// by (1 - K·r²). Each tile is drawn with the local stretch of that mapping at its centre
// (its Jacobian), so tiles near the edge shrink and squash the way the glass bends them.
/** project id (data.ts) → its case page under /case; projects with a case link there instead of the company site */
const CASE_BY_ID: Record<string, string> = {
  "01": "wooteek",
  "10": "dowhat/design-system",
  "09": "clinic",
  "02": "onemove",
  "03": "together",
  "04": "sasurea",
  "05": "eventplus",
  "06": "fitdoc",
  "08": "biza",
};

const K = 0.25; // the reference's CRT curvature: 25
const clampZoom = (z: number) => Math.min(4, Math.max(0.1, z));
/** How far a mouse wheel may push out past the browsing zoom before springing back to it. */
const GIVE = 0.8;
/**
 * The zoom you browse the board at, as a share of the opening (room) zoom. On the reference the
 * opening view IS the overview (its debug log: a pan settles at the same z, desktop and phone), so
 * moving around never zooms out; only opening a project zooms in (FOCUS, below).
 */
const BROWSE = { wide: 1, tall: 1 };
/** Opening a project zooms in by the reference's focusZoom / overviewZoom = 1 / 0.55. */
const FOCUS = 1 / 0.55;
/** Zoom per wheel pixel (measured on the reference: 320 px of trackpad scroll ≈ ×1.5). */
const WHEEL = 0.0013;
/** The closest the wheel goes, as a multiple of the opening zoom. */
const DEEPEST = 2.2;

// Motion the reference adds on top of the camera (its WORLD config and per-frame code):
// the view drifts toward the pointer ("look", up to 90 × 60 px, eased over 300 ms after a
// 180 ms pointer smoothing, half as much with a tile open), and while you drag or scroll the
// camera backs off 8 % about the pointer ("press"). It eases in over 160 ms and holds while the
// board still glides (faster than 0.02 px/ms, speed smoothed over 60 ms); once it has been still
// for 40 ms it comes back along a smoothstep over 280 ms: small while you scroll, then it grows.
const LOOK = { x: 90, y: 60, easeMs: 300, eyeMs: 180, openScale: 0.5 };
const PRESS = { depth: 0.08, inMs: 160, outMs: 100, speedMs: 60, glide: 0.02, stillMs: 40, backMs: 280, heldMs: 60 };
const approach = (dt: number, ms: number) => 1 - Math.exp(-dt / ms);
// Slash commands such as "/ds-make" must not break at their hyphen when a caption wraps.
const keepCommandsWhole = (text: string) =>
  text.split(/(\/[a-z]+(?:-[a-z]+)+)/g).map((part, i) =>
    i % 2 ? (
      <span key={i} style={{ whiteSpace: "nowrap" }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
// The plane's dots, as on the reference: every 40 plane px, radius 1.8, scaled with the camera.
const DOTS = { step: 40, radius: 1.8 };

type Ctl = { stop: () => void };
type Pt = { x: number; y: number };

// ---- the TV glass (the reference's frameBox, frameRadius and its barrel warp) -------------------
// Insets per device (CSS px): desktop 48 × 24, a phone or tablet on its side 16 × 12, upright 8 × 12.
// On a wide screen the glass keeps an aspect between 4:3 and 2:1 and its corners are 80 layout
// px (×fit); upright, a phone's corners are 45 px and a tablet's 32. Its sides bow out a little.
/** The help badge: a round lemon with a blunt nub at each end, as the reference's sticker. */
const LEMON =
  "M18 26C25 10 42 4 60 4C78 4 95 10 102 26C112 28 117 34 117 40C117 46 112 52 102 54C95 70 78 76 60 76C42 76 25 70 18 54C8 52 3 46 3 40C3 34 8 28 18 26Z";
/** The open-to-work sticker: a rounded lozenge (252 × 138), and the line inset inside it. */
const LOZENGE = "M110 4Q126 -3 142 4L238 50Q257 69 238 88L142 134Q126 141 110 134L14 88Q-5 69 14 50Z";
const LOZENGE_IN = "M113 15Q126 9 139 15L224 55Q240 69 224 83L139 123Q126 129 113 123L28 83Q12 69 28 55Z";

/** The glass outline: rounded corners, sides bowed out by `bow` of their length. */
function glassPath(b: { x: number; y: number; w: number; h: number; r: number }) {
  const { x, y, w, h, r } = b;
  const x1 = x + w;
  const y1 = y + h;
  // the sides bow out a little sideways; upright they are almost straight (measured)
  const bow = h > w ? 0.003 : 0.012;
  const bx = bow * h;
  const by = bow * w;
  const f = (n: number) => n.toFixed(1);
  return (
    `M${f(x + r)} ${f(y)}Q${f(x + w / 2)} ${f(y - by)} ${f(x1 - r)} ${f(y)}Q${f(x1)} ${f(y)} ${f(x1)} ${f(y + r)}` +
    `Q${f(x1 + bx)} ${f(y + h / 2)} ${f(x1)} ${f(y1 - r)}Q${f(x1)} ${f(y1)} ${f(x1 - r)} ${f(y1)}` +
    `Q${f(x + w / 2)} ${f(y1 + by)} ${f(x + r)} ${f(y1)}Q${f(x)} ${f(y1)} ${f(x)} ${f(y1 - r)}` +
    `Q${f(x - bx)} ${f(y + h / 2)} ${f(x)} ${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}Z`
  );
}

// ---- where the camera may go (the reference's clampCamera / rubberCamera) ------------------
// Its centre stays inside the convex hull of the tile centres, grown by a margin; past that it
// gives like rubber (0.55 at first, never more than half a screen) and springs back.
const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
/** Convex hull (monotone chain), counter-clockwise in screen axes. */
function hullOf(points: Pt[]): Pt[] {
  const p = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const half = (list: Pt[]) => {
    const out: Pt[] = [];
    for (const q of list) {
      while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop();
      out.push(q);
    }
    out.pop();
    return out;
  };
  return [...half(p), ...half([...p].reverse())];
}
/** The point itself if it is inside the polygon, else the nearest point on its edge. */
function nearestIn(poly: Pt[], q: Pt): Pt {
  let inside = poly.length >= 3;
  let best = poly[0] ?? q;
  let bestD = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (cross(a, b, q) < 0) inside = false;
    const lx = b.x - a.x;
    const ly = b.y - a.y;
    const len = lx * lx + ly * ly;
    const k = len ? Math.min(1, Math.max(0, ((q.x - a.x) * lx + (q.y - a.y) * ly) / len)) : 0;
    const p = { x: a.x + lx * k, y: a.y + ly * k };
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return inside ? q : best;
}
/** What the caption shows: a peek (label and title) or an opened tile (with text and links). */
type Cap = { tile: Tile; mode: "peek" | "open" };

/** A small burst behind the title when a tile opens (12 points, every other one long). */
const POP = (() => {
  let d = "";
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 0.55 : i % 4 ? 0.9 : 1;
    d += `${i ? "L" : "M"}${(100 * r * Math.cos(a)).toFixed(1)} ${(58 * r * Math.sin(a)).toFixed(1)}`;
  }
  return `${d}Z`;
})();

const workSlug = () => {
  const m = window.location.pathname.match(/^\/work\/([^/]+)/);
  return m ? decodeURIComponent(m[1]) : null;
};

export default function Tv() {
  // upright vs sideways, as the reference decides it (isPortrait: taller than wide), not by width
  const tall = useMediaQuery("(orientation: portrait)");
  const coarse = useMediaQuery("(pointer: coarse)");
  const reduce = useReducedMotion() ?? false;
  // the screen, for the glass and the upright layout; known from the first render, so the opening
  // shot is framed for the right shape from the start (the TV fills the window)
  const [view, setView] = useState(() =>
    typeof window === "undefined" ? { w: 0, h: 0 } : { w: window.innerWidth, h: window.innerHeight },
  );
  // upright, the room's crop and its burst follow the screen's shape (see portraitIntro)
  // the room's tile and its burst follow the glass's shape, sideways and upright (see introFor)
  const portrait = useMemo(() => (view.w ? introFor(view.w, view.h, tall, coarse) : null), [tall, view, coarse]);
  const tiles = useMemo(() => buildTiles(tall, portrait), [tall, portrait]);

  const screen = useRef<HTMLDivElement>(null);
  const tileEls = useRef<(HTMLElement | null)[]>([]);
  const size = useRef({ w: 1, h: 1 });

  const camX = useMotionValue(GROUP.wide.x);
  const camY = useMotionValue(GROUP.wide.y);
  const zoom = useMotionValue(0.7);
  const flight = useRef<Ctl[]>([]);
  const flyingUntil = useRef(0);

  const [cap, setCap] = useState<Cap | null>(null);
  const capKey = useRef("");
  // the caption's two blocks are placed every frame next to their tile (label above, title below)
  const hudLabel = useRef<HTMLParagraphElement | null>(null);
  const hudFoot = useRef<HTMLDivElement | null>(null);
  const openRef = useRef<Tile | null>(null); // the opened tile
  const hoverRef = useRef<Tile | null>(null); // the tile under the mouse
  const centred = useRef<Tile | null>(null); // the tile in the middle of the screen
  const [touched, setTouched] = useState(false); // hides the "drag to look around" hint

  const [help, setHelp] = useState(false);
  const moved = useRef(false); // the last press turned into a drag: swallow its click
  // the tile the arrows step from: the last one flown to, or (after a drag or zoom) the nearest
  const current = useRef<number | null>(0);
  const nearest = useRef(0);
  const homeZ = useRef(0.7);
  const browseZ = useRef(0.4); // the browsing zoom (see BROWSE)
  // the camera may wander a little past the outermost tiles, no further (see hullOf)
  const hull = useMemo(() => hullOf(tiles.map((p) => ({ x: p.x, y: p.y }))), [tiles]);
  const grown = useRef<{ key: string; poly: Pt[] }>({ key: "", poly: [] });
  /** The hull grown by the reference's margin: 15 % of the short side, 80 px at least, on screen. */
  const allowed = useCallback(
    (z: number) => {
      const { w, h } = size.current;
      const key = `${z.toFixed(3)}|${w}|${h}`;
      if (grown.current.key !== key) {
        const d = Math.max(80, Math.min(300 * z, 0.15 * Math.min(w, h))) / z;
        grown.current = {
          key,
          poly: hullOf(hull.flatMap((p) => [
            { x: p.x - d, y: p.y - d },
            { x: p.x + d, y: p.y - d },
            { x: p.x - d, y: p.y + d },
            { x: p.x + d, y: p.y + d },
          ])),
        };
      }
      return grown.current.poly;
    },
    [hull],
  );

  /** Frames the room and its burst, as when the page opens. */
  const home = useCallback(() => {
    const g = portrait ? portrait.group : GROUP[tall ? "tall" : "wide"];
    const { w, h } = size.current;
    // the reference at rest: the room is 51 % of a wide screen; upright it is 49 % of the width
    // and 52 % of the height, its burst hanging over its lower half
    const z = portrait
      ? portrait.zoom
      : tall
        ? Math.min((0.52 * h) / INTRO.tall.h, (0.49 * w) / INTRO.tall.w)
        : Math.min((0.51 * w) / INTRO.wide.w, (0.66 * h) / INTRO.wide.h);
    homeZ.current = clampZoom(z);
    browseZ.current = homeZ.current * BROWSE[tall ? "tall" : "wide"];
    return { x: g.x, y: g.y, z: homeZ.current };
  }, [tall, portrait]);

  // ---- drawing: one pass over every tile, whenever the camera moves --------------------
  const frame = useRef(0);
  // display-only offsets (look and press), stepped by their own loop below
  const fx = useRef({
    eyeX: 0, eyeY: 0, eyeTX: -1, eyeTY: -1,
    lookX: 0, lookY: 0,
    press: 0, movedAt: -1e9, atX: 0, atY: 0,
    coasting: false, stillMs: 0, retT: -1, retFrom: 0,
    speed: 0, camX: 0, camY: 0,
    last: 0,
  });
  const fxFrame = useRef(0);
  const idle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const draw = useCallback(() => {
    frame.current = 0;
    const el = screen.current;
    if (!el) return;
    const { w: W, h: H } = size.current;
    // the camera as shown: the real one, plus the drift toward the pointer, plus the press back-off
    const s = fx.current;
    let z = zoom.get();
    let cx = camX.get() + s.lookX / z;
    let cy = camY.get() + s.lookY / z;
    if (s.press > 0.0005) {
      const u = z * (1 - PRESS.depth * s.press);
      const c = 1 / z - 1 / u;
      cx += (s.atX - W / 2) * c;
      cy += (s.atY - H / 2) * c;
      z = u;
    }
    // dots on the plane move and scale with it
    el.style.backgroundSize = `${DOTS.step * z}px ${DOTS.step * z}px`;
    el.style.backgroundPosition = `${W / 2 - cx * z - (DOTS.step * z) / 2}px ${H / 2 - cy * z - (DOTS.step * z) / 2}px`;
    el.style.setProperty("--dot", `${Math.max(0.8, DOTS.radius * z).toFixed(2)}px`);

    let best: Tile | null = null;
    let bestD = Infinity;
    const boxes: { x: number; top: number; bottom: number }[] = [];
    let near = 0;
    let nearD = Infinity;
    tiles.forEach((tile, i) => {
      const node = tileEls.current[i];
      if (!node) return;
      const sx = (tile.x - cx) * z;
      const sy = (tile.y - cy) * z;
      const u = sx / (W / 2);
      const v = sy / (H / 2);
      const rp = Math.hypot(u, v);
      const reach = (Math.max(tile.w, tile.h) * z) / Math.min(W, H);
      // A tile as big as the screen would bend inside itself, which one matrix cannot draw:
      // the bigger it is on screen, the less it bends.
      const k = K * Math.min(1, Math.max(0, 1.6 - 2 * reach));
      // The tube's barrel, as a CRT shader warps its picture: a point at radius rp (in half
      // screens) shows at rs where rs + k·rs³ = rp. It only ever moves outward with rp, so the
      // far side of the board slides off under the frame instead of folding back into view.
      let rs = rp;
      for (let n = 0; n < 4; n++) rs -= (rs + k * rs * rs * rs - rp) / (1 + 3 * k * rs * rs);
      if (rs - reach > 1.25) {
        node.style.visibility = "hidden";
        return;
      }
      node.style.visibility = "visible";
      const r2 = rs * rs;
      // with a tile open the rest of the board goes dark, as on the reference: only the opened
      // project and its text are on the screen (they fade back on closing)
      const dim = openRef.current && openRef.current !== tile ? "0" : "";
      if (node.style.opacity !== dim) {
        node.style.opacity = dim;
        node.style.pointerEvents = dim ? "none" : "";
      }
      // positions scale by f = rs/rp; along the radius a tile is squeezed by g = 1/(1 + 3k·rs²),
      // across it by f: the local stretch of the warp (its Jacobian), in screen axes
      const f = rp > 1e-6 ? rs / rp : 1;
      const g = 1 / (1 + 3 * k * r2);
      const nx = rp > 1e-6 ? u / rp : 0;
      const ny = rp > 1e-6 ? v / rp : 0;
      const a = f + (g - f) * nx * nx;
      const d = f + (g - f) * ny * ny;
      // the shear term draws corner tiles as long slivers if left whole; keep a hint of it
      const sk = Math.max(-0.18, Math.min(0.18, (g - f) * nx * ny));
      const scy = H / 2 + sy * f;
      boxes[i] = { x: W / 2 + sx * f, top: scy - (tile.h * d * z) / 2, bottom: scy + (tile.h * d * z) / 2 };
      node.style.transform = `matrix(${(a * z).toFixed(4)},${(sk * (H / W) * z).toFixed(4)},${(sk * (W / H) * z).toFixed(4)},${(d * z).toFixed(4)},${(W / 2 + sx * f).toFixed(1)},${(H / 2 + sy * f).toFixed(1)})`;
      // toward the rim the picture splits into colour fringes and goes soft, as the reference's
      // off-centre tiles do (whole pixels only, so the filter rarely changes)
      if (tile.kind !== "intro") {
        const ca = r2 < 0.2 ? 0 : Math.min(8, Math.round(6 * r2));
        if (node.dataset.ca !== String(ca)) {
          node.dataset.ca = String(ca);
          node.style.filter = ca
            ? `blur(${(ca * 0.75).toFixed(1)}px) drop-shadow(${-ca}px 0 0 rgba(255,40,90,.65)) drop-shadow(${ca}px 0 0 rgba(40,190,255,.65))`
            : "";
        }
      }
      // the caption belongs to the tile in the middle (not while backed out past the opening zoom)
      const dist = Math.hypot(sx, sy) / Math.min(W, H);
      if (dist < nearD) {
        near = i;
        nearD = dist;
      }
      if (tile.kind !== "intro" && z > browseZ.current * 0.86 && dist < 0.17 && dist < bestD) {
        best = tile;
        bestD = dist;
      }
    });
    nearest.current = near;
    centred.current = best as Tile | null;
    // the opened tile, else the one under the mouse, else the one in the middle
    const pick = openRef.current ?? hoverRef.current ?? centred.current;
    const mode = openRef.current ? "open" : "peek";
    const key = pick ? `${pick.id}:${mode}` : "";
    if (key !== capKey.current) {
      capKey.current = key;
      setCap(pick ? { tile: pick, mode } : null);
    }
    // label just above the tile, title (and, zoomed in, the text) just below; kept on screen
    const lab = hudLabel.current;
    const foot = hudFoot.current;
    const box = pick ? boxes[tiles.indexOf(pick)] : undefined;
    if (pick && box && lab?.isConnected && foot?.isConnected) {
      const edge = Math.min(160, 0.24 * W);
      const x = Math.min(W - edge, Math.max(edge, box.x));
      lab.style.left = foot.style.left = `${x}px`;
      lab.style.top = `${Math.max(0.07 * H + 22, box.top - 14)}px`;
      if (openRef.current || z > homeZ.current * 1.4) foot.dataset.full = "1";
      else delete foot.dataset.full;
      foot.style.top = `${Math.min(box.bottom + 16, H - foot.offsetHeight - 0.07 * H)}px`;
    }
    // while the camera moves, tiles keep their raster (cheap); at rest they redraw sharp
    el.dataset.moving = "1";
    clearTimeout(idle.current);
    idle.current = setTimeout(() => {
      if (screen.current) delete screen.current.dataset.moving;
    }, 160);
  }, [camX, camY, zoom, tiles]);

  const schedule = useCallback(() => {
    if (!frame.current) frame.current = requestAnimationFrame(draw);
  }, [draw]);

  /** Steps look and press toward their targets; runs only while something is still moving. */
  const stepFx = useCallback(
    (now: number) => {
      fxFrame.current = 0;
      const s = fx.current;
      const dt = s.last ? Math.min(100, now - s.last) : 16;
      s.last = now;
      const { w: W, h: H } = size.current;
      let busy = false;
      // look: off for touch screens and reduced motion; held while a gesture is under way
      const moving = now - s.movedAt < PRESS.heldMs;
      if (!reduce && s.eyeTX >= 0) {
        const ke = approach(dt, LOOK.eyeMs);
        s.eyeX += (s.eyeTX - s.eyeX) * ke;
        s.eyeY += (s.eyeTY - s.eyeY) * ke;
        if (!moving) {
          // As on the reference (its b(camera)): none of this at the opening view. The drift fades
          // out as the zoom rises from the browsing zoom to the room's and the camera nears the room
          // (within 300 px on screen), so the room itself always sits dead centre.
          const z = zoom.get();
          const g = home();
          const sm = (k: number) => {
            const c = Math.min(1, Math.max(0, k));
            return c * c * (3 - 2 * c);
          };
          const atHome = sm(1 - (Math.hypot(camX.get() - g.x, camY.get() - g.y) * z) / 300);
          const scale = (openRef.current ? LOOK.openScale : 1) * (1 - atHome);
          const tx = ((s.eyeX / W) * 2 - 1) * LOOK.x * scale;
          const ty = ((s.eyeY / H) * 2 - 1) * LOOK.y * scale;
          const kl = approach(dt, LOOK.easeMs);
          s.lookX += (tx - s.lookX) * kl;
          s.lookY += (ty - s.lookY) * kl;
          busy ||= Math.abs(tx - s.lookX) + Math.abs(ty - s.lookY) > 0.05;
        }
        busy ||= Math.abs(s.eyeTX - s.eyeX) + Math.abs(s.eyeTY - s.eyeY) > 0.5;
      }
      // press, as the reference steps it each frame
      if (!reduce) {
        // how fast the board moves on screen (px/ms), smoothed
        const cx = camX.get();
        const cy = camY.get();
        const v = (Math.hypot(cx - s.camX, cy - s.camY) * zoom.get()) / dt;
        s.camX = cx;
        s.camY = cy;
        s.speed += (v - s.speed) * approach(dt, PRESS.speedMs);
        if (now < flyingUntil.current) {
          // a flight takes the press out with it
          s.coasting = false;
          s.retT = -1;
          s.press += (0 - s.press) * approach(dt, PRESS.outMs);
        } else {
          if (moving || s.speed >= PRESS.glide) {
            s.stillMs = 0;
            s.retT = -1;
            if (moving) s.coasting = true;
          } else if (s.coasting) {
            s.stillMs += dt;
            if (s.stillMs >= PRESS.stillMs) {
              s.coasting = false;
              s.retT = 0;
              s.retFrom = s.press;
            }
          }
          if (s.coasting) s.press += (1 - s.press) * approach(dt, PRESS.inMs);
          else if (s.retT >= 0) {
            s.retT += dt;
            const k = Math.min(1, s.retT / PRESS.backMs);
            s.press = s.retFrom * (1 - k * k * (3 - 2 * k));
            if (s.retT >= PRESS.backMs) s.retT = -1;
          } else s.press += (0 - s.press) * approach(dt, PRESS.outMs);
        }
        if (s.press < 0.0005) s.press = 0;
        busy ||= s.press > 0 || s.coasting || s.speed > 0.005;
      }
      draw();
      if (busy) fxFrame.current = requestAnimationFrame(stepFx);
      else s.last = 0;
    },
    [draw, reduce, camX, camY, zoom, home],
  );
  const kickFx = useCallback(() => {
    if (!fxFrame.current) fxFrame.current = requestAnimationFrame(stepFx);
  }, [stepFx]);
  /** Gestures call this on every step: the press back-off follows them about the pointer. */
  const noteMove = useCallback(
    (x?: number, y?: number) => {
      const s = fx.current;
      s.movedAt = performance.now();
      if (x !== undefined && y !== undefined) {
        s.atX = x;
        s.atY = y;
      } else if (s.press < 0.01) {
        s.atX = size.current.w / 2;
        s.atY = size.current.h / 2;
      }
      kickFx();
    },
    [kickFx],
  );
  const noteMoveRef = useRef(noteMove);
  noteMoveRef.current = noteMove;

  // the pointer, for the look drift (mouse only)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const s = fx.current;
      if (s.eyeTX < 0) {
        s.eyeX = e.clientX;
        s.eyeY = e.clientY;
      }
      s.eyeTX = e.clientX;
      s.eyeTY = e.clientY;
      kickFx();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(fxFrame.current);
      fxFrame.current = 0;
    };
  }, [kickFx]);

  useEffect(() => {
    const offs = [camX.on("change", schedule), camY.on("change", schedule), zoom.on("change", schedule)];
    return () => {
      offs.forEach((off) => off());
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [camX, camY, zoom, schedule]);

  // ---- camera moves ----------------------------------------------------------------------
  const stop = useCallback(() => {
    flight.current.forEach((c) => c.stop());
    flight.current = [];
  }, []);

  /** Flies to x, y at zoom z; long trips back out a little on the way, like a camera. A hop
   *  (from one opened tile to the next) goes straight and quicker. */
  const fly = useCallback(
    (x: number, y: number, z: number, hop = false) => {
      stop();
      if (reduce) {
        camX.set(x);
        camY.set(y);
        zoom.set(z);
        return;
      }
      const z0 = zoom.get();
      const trip = Math.hypot(x - camX.get(), y - camY.get()) * Math.min(z0, z);
      const dip = Math.min(z0, z) * (hop ? 0.9 : trip > size.current.w * 0.5 ? 0.62 : 0.92);
      const how = { duration: hop ? 0.7 : 0.95, ease: [0.65, 0, 0.35, 1] as [number, number, number, number] };
      flyingUntil.current = performance.now() + how.duration * 1000;
      flight.current = [
        animate(camX, x, how),
        animate(camY, y, how),
        animate(zoom, [z0, dip, z], { ...how, times: [0, 0.45, 1] }),
      ];
    },
    [camX, camY, zoom, reduce, stop],
  );

  const fitZoom = useCallback(
    (tile: Tile) => {
      if (tile.kind === "intro") return home().z;
      const { w, h } = size.current;
      // the reference's focus zoom, unless the tile would then not fit with its text below
      const fit = tall ? Math.min((0.7 * w) / tile.w, (0.4 * h) / tile.h) : Math.min((0.5 * w) / tile.w, (0.48 * h) / tile.h);
      return clampZoom(Math.min(home().z * FOCUS, fit));
    },
    [home, tall],
  );

  const baseTitle = useRef(typeof document !== "undefined" ? document.title : "");
  /** Closes the opened tile (the camera stays; callers decide where it goes). */
  const closeTile = useCallback(
    (push = true) => {
      if (!openRef.current) return;
      openRef.current = null;
      document.title = baseTitle.current;
      if (push && workSlug()) window.history.pushState({}, "", "/");
      schedule();
    },
    [schedule],
  );
  const closeRef = useRef(closeTile);
  closeRef.current = closeTile;

  /** Opens a tile: the camera flies in and the caption shows its text; projects get /work/<slug>. */
  const openTile = useCallback(
    (tile: Tile, { push = true, hop = false }: { push?: boolean; hop?: boolean } = {}) => {
      setTouched(true);
      current.current = tiles.indexOf(tile);
      if (tile.kind === "intro") {
        closeTile(push);
        const g = home();
        fly(g.x, g.y, g.z);
        return;
      }
      openRef.current = tile;
      document.title = `${tile.title} — ${profile.name}`;
      if (push) {
        const path = tile.slug ? `/work/${tile.slug}` : "/";
        if (window.location.pathname !== path) window.history.pushState({}, "", path);
      }
      // the opened tile sits a little above the middle, leaving room for its text below
      const z = fitZoom(tile);
      fly(tile.x, tile.y + (size.current.h * (tall ? 0.14 : 0.13)) / z, z, hop);
      schedule();
    },
    [fly, fitZoom, home, tiles, closeTile, schedule, tall],
  );

  /** Backs out to the opening zoom, staying where you are (Space, as on the reference). */
  const backOut = useCallback(() => {
    setTouched(true);
    closeTile();
    current.current = null;
    home();
    fly(camX.get(), camY.get(), browseZ.current);
  }, [fly, camX, camY, home, closeTile]);

  // ---- size, and the opening shot ----------------------------------------------------------
  const opened = useRef(false);
  const shape = useRef<{ tall: boolean; z: number; x: number; y: number } | null>(null);
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const measure = () => {
      size.current = { w: el.clientWidth || 1, h: el.clientHeight || 1 };
      setView((v) => (v.w === size.current.w && v.h === size.current.h ? v : { ...size.current }));
      const { w: W0, h: H0 } = size.current;
      el.style.setProperty("--fit", String(Math.max(W0 / 1512, H0 / 982)));
      // the corner badges sit by the glass's corners, wherever the glass is
      const gb = glassBox(W0, H0, window.matchMedia("(pointer: coarse)").matches);
      el.style.setProperty("--gx", `${gb.x.toFixed(1)}px`);
      el.style.setProperty("--gy", `${gb.y.toFixed(1)}px`);
      const was = shape.current;
      const g = home();
      shape.current = { tall, z: g.z, x: g.x, y: g.y };
      if (!opened.current) {
        opened.current = true;
        camX.set(g.x);
        camY.set(g.y);
        // As on the reference: the burst pops on the dark screen, the room cuts in close up,
        // holds for a beat, then the camera pulls back to the opening view.
        if (reduce) zoom.set(g.z);
        else {
          zoom.set(g.z * 1.7);
          flight.current = [animate(zoom, g.z, { delay: 1.35, duration: 0.95, ease: EASE })];
        }
      } else if (was && (was.z !== g.z || was.tall !== tall)) {
        // As on the reference, resizing keeps where you are and how far in you are (its zoom is a
        // level × the screen's scale); a view still on the room, or a turned screen, re-centres.
        const open = openRef.current;
        const atRoom =
          Math.hypot(camX.get() - was.x, camY.get() - was.y) * zoom.get() < 4 && Math.abs(zoom.get() / was.z - 1) < 0.02;
        const flying = performance.now() < flyingUntil.current;
        stop();
        if (open) {
          const z = fitZoom(open);
          zoom.set(z);
          camX.set(open.x);
          camY.set(open.y + (size.current.h * (tall ? 0.14 : 0.13)) / z);
        } else if (atRoom || flying || was.tall !== tall) {
          camX.set(g.x);
          camY.set(g.y);
          zoom.set(g.z);
        } else {
          zoom.set(zoom.get() * (g.z / was.z));
          const q = nearestIn(allowed(zoom.get()), { x: camX.get(), y: camY.get() });
          camX.set(q.x);
          camY.set(q.y);
        }
      }
      schedule();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [home, camX, camY, zoom, reduce, schedule, tall, fitZoom, stop, allowed]);

  // ---- drag (and pinch) ----------------------------------------------------------------------
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const pts = new Map<number, { x: number; y: number }>();
    let start = { x: 0, y: 0, cx: 0, cy: 0 };
    let pinch: { d: number; z: number; wx: number; wy: number } | null = null;
    let vel = { x: 0, y: 0, t: 0, px: 0, py: 0 };
    let glide = 0;

    const toPlane = (px: number, py: number) => {
      const r = el.getBoundingClientRect();
      const z = zoom.get();
      return { x: camX.get() + (px - r.left - r.width / 2) / z, y: camY.get() + (py - r.top - r.height / 2) / z };
    };
    // ---- the board's edges give like rubber while you push past them, then spring back ----
    /** Where the camera shows for a wanted spot: inside, as is; outside, pulled back like rubber. */
    const rubber = (x: number, y: number): Pt => {
      const z = zoom.get();
      const q = nearestIn(allowed(z), { x, y });
      const dx = x - q.x;
      const dy = y - q.y;
      const s = Math.hypot(dx, dy);
      if (s === 0) return q;
      const l = dx / s;
      const m = dy / s;
      const { w, h } = size.current;
      // as far as the screen's edge in that direction, at most; 0.55 of the push at first
      const r = 1 / Math.hypot(l / ((0.5 * w) / z), m / ((0.5 * h) / z));
      const give = r * (1 - 1 / ((s * 0.55) / r + 1));
      return { x: q.x + l * give, y: q.y + m * give };
    };
    const clampIn = (x: number, y: number) => nearestIn(allowed(zoom.get()), { x, y });
    const outside = (x: number, y: number) => {
      const q = clampIn(x, y);
      return Math.hypot(x - q.x, y - q.y) > 0.5;
    };
    let raw = { x: 0, y: 0 }; // where the gesture would have put the camera without the rubber
    const show = () => {
      const p = rubber(raw.x, raw.y);
      camX.set(p.x);
      camY.set(p.y);
    };
    const fence = (x: number, y: number) => {
      raw = { x, y };
      show();
    };
    const browse = () => browseZ.current;
    const limits = () => ({ min: browse(), max: homeZ.current * DEEPEST });

    // Moving off the room pulls the camera back to the browsing zoom ("PULL BACK" on the reference).
    let pulling: Ctl | null = null;
    const pullBack = () => {
      if (pulling || zoom.get() <= browse() * 1.04) return;
      if (reduce) {
        zoom.set(browse());
        return;
      }
      pulling = animate(zoom, browse(), { duration: 0.7, ease: [0.22, 1, 0.36, 1], onComplete: () => (pulling = null) });
    };
    /** After a gesture: back inside the board, and a tile right by the middle is drawn to it. */
    const settleDown = () => {
      const { w: W, h: H } = size.current;
      const z = zoom.get();
      const inside = clampIn(camX.get(), camY.get());
      let x = inside.x;
      let y = inside.y;
      let best = z > browse() * 1.05 ? Infinity : -1;
      for (const tile of tiles) {
        if (best < 0) break;
        const d = Math.hypot((tile.x - x) * z, (tile.y - y) * z);
        if (d < 0.14 * Math.min(W, H) && d < best) {
          best = d;
          x = tile.x;
          y = tile.y;
        }
      }
      if (Math.hypot(x - camX.get(), y - camY.get()) * z < 0.5) return;
      stop();
      if (reduce) {
        camX.set(x);
        camY.set(y);
        return;
      }
      const how = { type: "spring" as const, stiffness: 140, damping: 22 };
      flight.current = [animate(camX, x, how), animate(camY, y, how)];
    };
    /** Zoomed out past the browsing zoom with the wheel: spring back about the same point. */
    const springBack = (ax = 0, ay = 0) => {
      const { min } = limits();
      const z = zoom.get();
      if (z >= min - 1e-3) return settleDown();
      const wx = camX.get() + ax / z;
      const wy = camY.get() + ay / z;
      const place = (v: number) => fence(wx - ax / v, wy - ay / v);
      stop();
      if (reduce) {
        zoom.set(min);
        place(min);
        return;
      }
      flight.current = [
        animate(zoom, min, { type: "spring", stiffness: 170, damping: 24, onUpdate: place, onComplete: settleDown }),
      ];
    };
    let anchor = { x: 0, y: 0 }; // where the wheel last pointed, from the middle of the screen
    let target = 0; // where the wheel is taking the zoom (0: not wheeling)
    let settle: ReturnType<typeof setTimeout> | undefined;
    // One wheel stream (events less than 180 ms apart) is either a trackpad pan or a mouse-wheel zoom.
    let mode: "pan" | "zoom" | null = null;
    let lastWheel = 0;
    let lastSize = 0;
    let shrinking = 0; // wheel deltas getting smaller in a row: the trackpad's momentum
    let dropped = false; // this stream's momentum ran out of bounds and is being ignored
    /**
     * The reference's test: Chrome and Safari give a trackpad's events wheelDeltaY = -3 × deltaY,
     * a mouse wheel's ±120 per notch; without wheelDeltaY, pixel deltas mean a trackpad.
     */
    const isTrackpad = (e: WheelEvent) => {
      const w = (e as WheelEvent & { wheelDeltaY?: number }).wheelDeltaY;
      return w ? Math.abs(w + 3 * e.deltaY) < 1.5 : e.deltaMode === 0;
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if ((e.target as HTMLElement).closest("[data-chrome]")) return;
      cancelAnimationFrame(glide);
      stop();
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        moved.current = false;
        start = { x: e.clientX, y: e.clientY, cx: camX.get(), cy: camY.get() };
        vel = { x: 0, y: 0, t: performance.now(), px: e.clientX, py: e.clientY };
      } else if (pts.size === 2) {
        const [p, q] = [...pts.values()];
        const mid = toPlane((p.x + q.x) / 2, (p.y + q.y) / 2);
        pinch = { d: Math.hypot(p.x - q.x, p.y - q.y), z: zoom.get(), wx: mid.x, wy: mid.y };
        moved.current = true;
        current.current = null;
      }
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };
    let last = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) {
        const [p, q] = [...pts.values()];
        const { min, max } = limits();
        const nz = Math.min(max, Math.max(min * 0.7, (pinch.z * Math.hypot(p.x - q.x, p.y - q.y)) / pinch.d));
        const r = el.getBoundingClientRect();
        const mx = (p.x + q.x) / 2 - r.left - r.width / 2;
        const my = (p.y + q.y) / 2 - r.top - r.height / 2;
        zoom.set(nz);
        camX.set(pinch.wx - mx / nz);
        camY.set(pinch.wy - my / nz);
        return;
      }
      if (!moved.current && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) {
        moved.current = true;
        current.current = null;
        setTouched(true);
        raw = { x: camX.get(), y: camY.get() };
        last = { x: e.clientX, y: e.clientY };
        closeRef.current();
        pullBack();
      }
      if (!moved.current) return;
      // step by step (not from the press point), so the pull-back zoom does not throw the plane
      const z = zoom.get();
      fence(raw.x - (e.clientX - last.x) / z, raw.y - (e.clientY - last.y) / z);
      last = { x: e.clientX, y: e.clientY };
      noteMoveRef.current(e.clientX, e.clientY);
      const now = performance.now();
      const dt = Math.max(1, now - vel.t);
      vel = { x: (e.clientX - vel.px) / dt, y: (e.clientY - vel.py) / dt, t: now, px: e.clientX, py: e.clientY };
    };
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!moved.current) {
        if (e.target === el && openRef.current) {
          closeRef.current();
          stop();
          const how = { duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };
          flight.current = reduce ? (zoom.set(browse()), []) : [animate(zoom, browse(), how)];
        } else if (e.target === el) {
          // the clicked spot glides to the middle of the screen, at the same zoom
          setTouched(true);
          const p = toPlane(e.clientX, e.clientY);
          const q = clampIn(p.x, p.y);
          stop();
          if (reduce) {
            camX.set(q.x);
            camY.set(q.y);
          } else {
            const how = { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };
            flight.current = [animate(camX, q.x, how), animate(camY, q.y, how)];
            flyingUntil.current = performance.now() + 600;
          }
          noteMoveRef.current();
        }
        return;
      }
      // let go: glide on and slow down (px per ms, scaled to the plane), then settle
      if (reduce || performance.now() - vel.t > 80) return springBack();
      let vx = vel.x * 16;
      let vy = vel.y * 16;
      const step = () => {
        const z = zoom.get();
        fence(raw.x - vx / z, raw.y - vy / z);
        noteMoveRef.current();
        vx *= 0.92;
        vy *= 0.92;
        if (outside(raw.x, raw.y)) springBack();
        else if (Math.hypot(vx, vy) > 0.3) glide = requestAnimationFrame(step);
        else springBack();
      };
      glide = requestAnimationFrame(step);
    };
    // Two fingers on a trackpad move along the board, as on the reference; a mouse wheel (or a
    // pinch) zooms about the pointer. The page itself never scrolls.
    const wheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest("[data-chrome]")) return;
      e.preventDefault();
      cancelAnimationFrame(glide);
      current.current = null;
      setTouched(true);
      const now = performance.now();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      const size_ = Math.hypot(dx, dy);
      const fresh = now - lastWheel > 180 || mode === null;
      // the tail of an earlier scroll must not cut a flight short (the reference skips small deltas)
      if (fresh && !e.ctrlKey && size_ < 8 && now < flyingUntil.current) return;
      if (fresh) {
        mode = isTrackpad(e) ? "pan" : "zoom";
        shrinking = 0;
        dropped = false;
      }
      // momentum: the deltas keep getting smaller (five in a row, as the reference counts)
      shrinking = size_ < lastSize ? shrinking + 1 : 0;
      lastSize = size_;
      lastWheel = now;
      clearTimeout(settle);
      if (mode === "pan" && !e.ctrlKey) {
        if (!target) {
          stop();
          raw = { x: camX.get(), y: camY.get() };
          target = -1; // a pan stream is under way
          closeRef.current();
          pullBack();
        }
        const z = zoom.get();
        // momentum that has carried the board past its edge is dropped: it bounces back at once
        if (dropped || (shrinking >= 5 && outside(raw.x, raw.y))) {
          dropped = true;
          settle = setTimeout(() => {
            target = 0;
            mode = null;
            springBack();
          }, 60);
          return;
        }
        fence(raw.x + dx / z, raw.y + dy / z);
        noteMoveRef.current(e.clientX, e.clientY);
        settle = setTimeout(() => {
          target = 0;
          mode = null;
          springBack();
        }, 180);
        return;
      }
      const { min, max } = limits();
      if (dy > 0) closeRef.current();
      if (target <= 0) target = zoom.get();
      target = Math.min(max, Math.max(min * GIVE, target * Math.exp(-dy * (e.ctrlKey ? 0.012 : WHEEL))));
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left - r.width / 2;
      const py = e.clientY - r.top - r.height / 2;
      anchor = { x: px, y: py };
      const z = zoom.get();
      const wx = camX.get() + px / z;
      const wy = camY.get() + py / z;
      const n = clampIn(wx - px / target, wy - py / target);
      const nx = n.x;
      const ny = n.y;
      stop();
      if (pulling) {
        pulling.stop();
        pulling = null;
      }
      if (reduce) {
        zoom.set(target);
        camX.set(nx);
        camY.set(ny);
      } else {
        const how = { duration: 0.32, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] };
        flight.current = [animate(zoom, target, how), animate(camX, nx, how), animate(camY, ny, how)];
      }
      settle = setTimeout(() => {
        target = 0;
        mode = null;
        springBack(anchor.x, anchor.y);
      }, 220);
    };

    el.addEventListener("pointerdown", down);
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cancelAnimationFrame(glide);
      clearTimeout(settle);
      pulling?.stop();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("wheel", wheel);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [camX, camY, zoom, reduce, stop, allowed, tiles]);

  // the hint goes by itself after six seconds on screen (the reference's hintMs), touched or not
  useEffect(() => {
    if (touched) return;
    const id = window.setTimeout(() => setTouched(true), reduce ? 6000 : 2300 + 6000);
    return () => window.clearTimeout(id);
  }, [touched, reduce]);

  // ---- the address: /work/<slug> opens that project; Back and Forward follow it -------------
  useEffect(() => {
    const sync = () => {
      const slug = workSlug();
      const tile = slug ? tiles.find((p) => p.slug === slug) : undefined;
      if (tile) openTile(tile, { push: false, hop: !!openRef.current });
      else if (openRef.current) {
        closeTile(false);
        fly(camX.get(), camY.get(), browseZ.current);
      }
    };
    window.addEventListener("popstate", sync);
    // arriving on /work/<slug>: after the opening shot, hop to it (as the reference does)
    const slug = workSlug();
    const first = slug ? tiles.find((p) => p.slug === slug) : undefined;
    const timer = first ? window.setTimeout(() => openTile(first, { push: false }), reduce ? 0 : 2400) : 0;
    return () => {
      window.removeEventListener("popstate", sync);
      window.clearTimeout(timer);
    };
    // only once per board layout
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tiles]);

  // ---- keys ----------------------------------------------------------------------------------
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const at = current.current ?? nearest.current;
      const step = (n: number) => {
        e.preventDefault();
        // with a tile open, the arrows hop from project to project (the room is skipped)
        let i = (at + n + tiles.length) % tiles.length;
        if (openRef.current && tiles[i].kind === "intro") i = (i + n + tiles.length) % tiles.length;
        openTile(tiles[i], { hop: !!openRef.current });
      };
      if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
      else if (e.key === " " && !(e.target as HTMLElement).closest("button,a")) {
        e.preventDefault();
        backOut();
      } else if (e.key === "Escape") {
        if (help) setHelp(false);
        else if (openRef.current) backOut();
        else openTile(tiles[0]);
      } else if (e.key === "Enter" && !(e.target as HTMLElement).closest("button,a")) {
        const tile = hoverRef.current ?? centred.current;
        if (tile) {
          e.preventDefault();
          openTile(tile);
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [tiles, openTile, backOut, help]);

  /** One click opens a tile (a drag that happened to start on it does not). */
  const press = (tile: Tile) => {
    if (moved.current) return;
    if (openRef.current?.id === tile.id) return;
    openTile(tile);
  };
  const hover = (tile: Tile | null) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    // not while the board is being dragged or scrolled under the pointer
    if (tile && (e.buttons || performance.now() - fx.current.movedAt < PRESS.heldMs)) return;
    if (tile) hoverRef.current = tile;
    else if (hoverRef.current) hoverRef.current = null;
    schedule();
  };

  const burstAt = portrait ? portrait.burst : INTRO[tall ? "tall" : "wide"].burst;

  return (
    <div ref={screen} className={t.tv}>
      {/* the plane */}
      {tiles.map((tile, i) => {
        const style: CSSProperties = { width: tile.w, height: tile.h, left: -tile.w / 2, top: -tile.h / 2 };
        // the same element whichever way the screen stands: turning or resizing the window only
        // moves things (as on the reference), it never replays the opening
        const key = tile.id;
        const ref = (n: HTMLElement | null) => {
          tileEls.current[i] = n;
        };
        // The room holds the page's h1, so it is a plain block (clicking it still flies home).
        if (tile.kind === "intro")
          return (
            <div key={key} ref={ref} className={`${t.tile} ${t.intro}`} style={style} onClick={() => press(tile)}>
              {/* the room cuts in (no fade) once the burst has popped on the dark screen */}
              <motion.span
                className={t.scene}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.05 }}
              >
                <Room crop={tall} aspect={tile.w / tile.h} />
              </motion.span>
              <Burst delay={0.2} style={burstAt} />
            </div>
          );
        const common = {
          ref,
          className: `${t.tile} ${t[tile.kind]}`,
          style,
          onPointerEnter: hover(tile),
          onPointerLeave: hover(null),
        };
        // the résumé and the postcard are plain links: one click opens the PDF / the mail app
        if (tile.href)
          return (
            <a
              key={key}
              {...common}
              href={tile.href}
              target={tile.href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              aria-label={tile.kind === "resume" ? "이력서 PDF 열기 (새 탭)" : `메일 보내기: ${profile.email}`}
              onClick={(e) => {
                if (moved.current) e.preventDefault(); // that was a drag
              }}
              draggable={false}
            >
              <TileFace tile={tile} />
            </a>
          );
        return (
          <button
            key={key}
            {...common}
            type="button"
            aria-label={`${tile.label}: ${tile.title} — 열기`}
            aria-pressed={cap?.mode === "open" && cap.tile.id === tile.id}
            onClick={() => press(tile)}
            onFocus={(e) => {
              if (e.currentTarget.matches(":focus-visible")) openTile(tile, { push: false });
            }}
          >
            <TileFace tile={tile} />
          </button>
        );
      })}

      {/* caption of the tile in the middle: label above it, title (and text, zoomed in) below it */}
      <AnimatePresence>
        {cap && (
          <motion.div
            key={`${cap.tile.id}:${cap.mode}`}
            className={t.hud}
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2 }}
          >
            <p
              ref={(n) => {
                // the caption that is fading out unmounts after the new one mounted: keep the new one
                if (n) {
                  hudLabel.current = n;
                  schedule();
                }
              }}
              className={t.hudLabel}
            >
              {cap.tile.label}
            </p>
            <div
              ref={(n) => {
                if (n) {
                  hudFoot.current = n;
                  schedule();
                }
              }}
              className={cap.mode === "open" ? `${t.hudFoot} ${t.hudOpen}` : t.hudFoot}
            >
              <span className={t.hudHead}>
                {/* opening a tile: its title pops out of a small burst, as on the reference */}
                {cap.mode === "open" && !reduce && (
                  <motion.svg
                    className={t.hudPop}
                    viewBox="-110 -66 220 132"
                    aria-hidden="true"
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{ scale: [0, 1.1, 1.25], opacity: [1, 1, 0] }}
                    transition={{ duration: 0.75, times: [0, 0.35, 1], ease: "easeOut" }}
                  >
                    <path d={POP} />
                  </motion.svg>
                )}
                <motion.span
                  className={t.hudTitle}
                  initial={cap.mode === "open" && !reduce ? { scale: 0.35 } : false}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 520, damping: 15 }}
                >
                  {cap.tile.title}
                </motion.span>
              </span>
              {/* the text comes in like a picture being tuned: a sweep with colour fringes */}
              <motion.p
                className={t.hudDesc}
                initial={cap.mode === "open" && !reduce ? { clipPath: "inset(0 100% 0 0)" } : false}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                transition={{ duration: 0.5, delay: 0.18, ease: "linear" }}
              >
                {keepCommandsWhole(cap.tile.desc)}
              </motion.p>
              {cap.mode === "open" && cap.tile.project && (
                <motion.p
                  className={t.hudMeta}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.55 }}
                >
                  {cap.tile.project.period}
                  {cap.tile.project.crew
                    ? ` · ${cap.tile.project.crew}${cap.tile.project.share ? ` · 기여도 ${cap.tile.project.share}` : ""}`
                    : ` · ${cap.tile.project.team}명`}
                  <br />
                  {cap.tile.project.stacks.join(" · ")}
                </motion.p>
              )}
              {cap.mode === "open" && (
                <motion.span
                  className={t.hudLinks}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.65 }}
                >
                  {cap.tile.project && CASE_BY_ID[cap.tile.project.id] && (
                    <a href={`/case/${CASE_BY_ID[cap.tile.project.id]}`}>사례 자세히 보기 ↗</a>
                  )}
                  {cap.tile.project?.url && !CASE_BY_ID[cap.tile.project.id] && (
                    <a href={cap.tile.project.url} target="_blank" rel="noopener noreferrer">
                      사이트 열기 ↗
                    </a>
                  )}
                  {cap.tile.kind === "about" && (
                    <>
                      <a href={profile.resume} target="_blank" rel="noopener noreferrer">
                        이력서 ↗
                      </a>
                      <a href={profile.github} target="_blank" rel="noopener noreferrer">
                        GitHub ↗
                      </a>
                    </>
                  )}
                  {cap.tile.href && (
                    <a
                      href={cap.tile.href}
                      target={cap.tile.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel="noopener noreferrer"
                    >
                      {cap.tile.kind === "resume" ? "이력서 열기 ↗" : "메일 보내기 ↗"}
                    </a>
                  )}
                </motion.span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* the glass: rounded screen edge, vignette, scanlines */}
      {view.w > 0 && (
        <svg className={t.glass} width={view.w} height={view.h} viewBox={`0 0 ${view.w} ${view.h}`} aria-hidden="true">
          <defs>
            <radialGradient id="tv-vignette" cx="50%" cy="50%" r="72%">
              <stop offset="0.5" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.78" />
            </radialGradient>
            {/* the glass's edge is soft, as on a real tube: the frame bleeds a little into it */}
            <filter id="tv-feather" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="14" />
            </filter>
            <clipPath id="tv-glass">
              <path d={glassPath(glassBox(view.w, view.h, coarse))} />
            </clipPath>
          </defs>
          <rect width={view.w} height={view.h} fill="url(#tv-vignette)" clipPath="url(#tv-glass)" />
          <path
            d={`M-60 -60H${view.w + 60}V${view.h + 60}H-60Z${glassPath(glassBox(view.w, view.h, coarse))}`}
            fill="#000"
            fillRule="evenodd"
            filter="url(#tv-feather)"
          />
        </svg>
      )}

      <AnimatePresence>
        {!touched && (
          <motion.p
            className={t.hint}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 2.3 } }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            드래그해서 둘러보기
          </motion.p>
        )}
      </AnimatePresence>

      {/* chrome over the glass */}
      <button
        type="button"
        data-chrome
        className={`${a5.heroQuestion} ${t.help}`}
        aria-label="키와 제스처 도움말"
        aria-expanded={help}
        onClick={() => setHelp((v) => !v)}
      >
        <svg className={t.lemon} viewBox="0 0 120 80" aria-hidden="true">
          <path d={LEMON} fill="var(--color-yellow)" />
          {/* a thin ink line just inside the edge (it scales with the badge) */}
          <path
            d={LEMON}
            fill="none"
            stroke="#0a0a0a"
            strokeWidth="4.4"
            transform="translate(60 40) scale(0.86 0.82) translate(-60 -40)"
          />
          <text x="61" y="52" textAnchor="middle" className={t.lemonMark}>
            ?
          </text>
        </svg>
      </button>
      <AnimatePresence>
        {help && (
          <motion.div
            data-chrome
            className={t.helpPanel}
            role="note"
            initial={{ opacity: 0, scale: 0.92, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 520, damping: 30 }}
          >
            <p className={t.helpHead}>둘러보기</p>
            <dl className={t.helpKeys}>
              <dt>클릭</dt>
              <dd>열기</dd>
              <dt>드래그 · 두 손가락</dt>
              <dd>이동</dd>
              <dt>휠 · 핀치</dt>
              <dd>확대 · 축소</dd>
              <dt>← →</dt>
              <dd>이전 · 다음</dd>
              <dt>Space · Esc</dt>
              <dd>뒤로 가기</dd>
            </dl>
            <p className={t.helpHead}>연락</p>
            <ul className={t.helpLinks}>
              <li>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </li>
              <li>
                <a href={profile.github} target="_blank" rel="noopener noreferrer">
                  github.com/woojungyang ↗
                </a>
              </li>
              <li>
                <a href={profile.resume} target="_blank" rel="noopener noreferrer">
                  이력서 ↗
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <a data-chrome className={`${a5.heroOpenSticker} ${t.sticker}`} href={`mailto:${profile.email}`} aria-label="이메일로 연락하기">
        <svg className={t.stickerShape} viewBox="-6 -4 264 146" aria-hidden="true">
          <path d={LOZENGE} fill="#1d8139" />
          <path d={LOZENGE_IN} fill="none" stroke="var(--color-yellow)" strokeWidth="4" />
        </svg>
        <span className={t.stickerOpen}>
          OPEN
          <br />
          TO WORK
        </span>
        <small className={t.stickerOpen}>Let’s Talk</small>
        <span className={t.stickerHello}>
          SAY
          <br />
          HELLO
        </span>
      </a>

      {/* the same story as plain text, for screen readers and search */}
      <div className={t.srOnly}>
        <p>
          {profile.name}, {profile.role}. {profile.intro}
        </p>
        <p>
          Contact: <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </div>
    </div>
  );
}
