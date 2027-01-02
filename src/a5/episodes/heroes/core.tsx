// Shared frame for the case heroes, after the hero research of 2027-01-01
// (scratchpad/reports/hero-research.md): the hero sits on the page's own colour, the title and one line of facts
// come first, and under them one scene of the thing the case is about, inside a column (760px for a part or a diagram,
// 960px for a product screen or a collection). Colour goes to the one thing that moves. Each case draws its scene in
// its own file next to this one (heroes/<slug>.tsx) and passes it to <Frame>.
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import f from "./core.module.css";

export type HeroProps = { no: string; company: string; name: string; period: string; title: string[]; cover?: () => JSX.Element };
export type HeroComponent = (p: HeroProps) => JSX.Element;

export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** false while the hero is scrolled out of sight: its scene waits there */
export const Live = createContext(true);

/** which state a looping scene is in: state i lasts ms[i]. With reduced motion it rests on `rest` (the end scene). */
export function useLoop(ms: number[], rest = ms.length - 1) {
  const live = useContext(Live);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still()) { setI(rest); return; }
    // out of sight: go back to the first step, so a reader who scrolls back sees the loop from its start
    if (!live) { setI(0); return; }
    const t = window.setTimeout(() => setI((i + 1) % ms.length), ms[i]);
    return () => window.clearTimeout(t);
  }, [i, ms, rest, live]);
  return i;
}

/** several states of one piece of text in one cell: only `at` shows, and the cell keeps the height of the longest */
export function Stack({ at, items, className = "" }: { at: number; items: ReactNode[]; className?: string }) {
  return <span className={`${f.stack} ${className}`}>{items.map((x, i) => <span key={i} data-on={i === at || undefined}>{x}</span>)}</span>;
}

export const Check = () => <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.6 9.6 3.6" /></svg>;

/** A pointer that presses things in a scene. Put it inside a position:relative box; x and y are in px from its top left.
 *  `down` presses (scale and a ring). kind "touch" draws a finger circle for touch gestures. It moves with transform only. */
/** `jump` moves the pointer without the glide, for its return to the start of a loop (best while it is hidden). */
export function Cursor({ x, y, down = false, hidden = false, jump = false, kind = "arrow" }: { x: number; y: number; down?: boolean; hidden?: boolean; jump?: boolean; kind?: "arrow" | "touch" }) {
  return (
    <span className={f.cursor} data-kind={kind} data-down={down || undefined} data-hidden={hidden || undefined} data-jump={jump || undefined} style={vars({ "--cx": `${x}px`, "--cy": `${y}px` })} aria-hidden="true">
      {kind === "arrow"
        ? <svg viewBox="0 0 16 22"><path d="M1.5 1.5v16.2l4.3-4.1 2.9 6.6 2.7-1.2-2.9-6.5h6z" /></svg>
        : <i />}
      {down && <b key={`${x}-${y}`} />}
    </span>
  );
}

/** The hero: title, one line of facts, then the scene. `size` is the scene's column (narrow 760, wide 960, full 1200),
 *  `first` puts the scene above the title (only for a gesture that should be seen before it is read), `note` is one
 *  short line under the scene. `layout` takes the composition of the case's reference on the hero board:
 *    stack   title, then the scene under it (Warp, Shiki)
 *    center  a large centred title, the scene under it across the column (Nx, Juxtapose)
 *    side    the title on the left, the scene on the right at the same height (Stripe Connect, LocatorJS)
 *    band    the scene first on a band as wide as the page, a centred title under it (samwho)
 *  `big` sets the title large, as the reference does. On a phone every layout stacks title and scene. */
export function Frame({ p, scene, size = "narrow", first = false, note, className = "", label, layout = "stack", big = false }: {
  p: HeroProps; scene: ReactNode; size?: "narrow" | "wide" | "full"; first?: boolean; note?: ReactNode; className?: string; label?: string;
  layout?: "stack" | "center" | "side" | "band"; big?: boolean;
}) {
  const head = (
    <div className={f.head}>
      <h1 className={f.h1}>{p.title.map((t, i) => <span key={i}>{i > 0 ? " " : ""}{t}</span>)}</h1>
      <p className={f.meta}><b>EP.{p.no}</b>{p.company}, {p.name}, {p.period}</p>
    </div>
  );
  const body = (
    <figure className={f.scene} data-size={size} aria-label={label}>
      {scene}
      {note && <figcaption className={f.note}>{note}</figcaption>}
    </figure>
  );
  if (layout === "band") {
    return (
      <div className={`${f.hero} ${className}`} data-layout="band" data-big={big || undefined} data-size={size}>
        <div className={f.band}><div className={f.bandIn}>{body}</div></div>
        <div className={f.wrap}>{head}</div>
      </div>
    );
  }
  return (
    <div className={`${f.hero} ${className}`} data-first={first || undefined} data-size={size} data-layout={layout} data-big={big || undefined}>
      <div className={f.wrap}>{first ? <>{body}{head}</> : <>{head}{body}</>}</div>
    </div>
  );
}
