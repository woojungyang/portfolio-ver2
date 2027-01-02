// Scroll motion for the article page (toss.im-style): reveal on scroll, count-up numbers,
// scroll-filled quote, reading progress. Content is visible by default; motion is armed only after
// mount (data-anim on the root) and never when the user prefers reduced motion.
import { Fragment, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A sentence ends where a period follows Korean text or a closing mark and a space comes next ("0.5px", "common.ts" stay whole). */
function sentences(s: string): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 1; i < s.length - 1; i++) {
    if ((s[i] === "." || s[i] === "?" || s[i] === "!") && s[i + 1] === " " && /[가-힣”’)\]]/.test(s[i - 1])) {
      out.push(s.slice(start, i + 1));
      start = i + 2;
      i++;
    }
  }
  out.push(s.slice(start));
  return out.filter(Boolean);
}

/** A centred caption breaks only between sentences: each sentence is one unbreakable-first unit (data-s). */
export function Cap({ children }: { children: ReactNode }) {
  if (typeof children !== "string") return <>{children}</>;
  const parts = sentences(children);
  if (parts.length < 2) return <>{children}</>;
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>
          <span data-s="">{p}</span>
          {i < parts.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/** Text that changes while a demo plays. Every variant is laid out in one cell and only the current one shows, so the
 *  block is as tall as its longest variant on any width and nothing under it moves when the text changes.
 *  `className` goes on the shown variant (it is remounted on change, so an entrance animation there replays). */
export function Held({ show, all, className, style }: { show: string; all: string[]; className?: string; style?: CSSProperties }) {
  return (
    <span style={{ display: "grid" }}>
      {Array.from(new Set(all)).filter((x) => x !== show).map((x) => (
        <span key={x} aria-hidden="true" style={{ gridArea: "1 / 1", minWidth: 0, visibility: "hidden" }}>{x}</span>
      ))}
      <span key={"on:" + show} className={className} style={{ ...style, gridArea: "1 / 1", minWidth: 0 }}>{show}</span>
    </span>
  );
}

/**
 * The contents of a revealed block arrive one after another, once: the children of every [data-stage] inside it,
 * in reading order (a child that is itself [data-stage] hands the turn to its own children).
 * It moves `translate`, not `transform`, and gives no end keyframe, so an element keeps its own transform and resting opacity.
 */
function stage(target: HTMLElement) {
  const all = target.matches("[data-stage]") ? [target] : Array.from(target.querySelectorAll<HTMLElement>("[data-stage]"));
  const roots = all.filter((r) => r === target || !r.parentElement?.closest("[data-stage]"));
  let k = 0;
  const walk = (r: Element) => {
    Array.from(r.children).forEach((c) => {
      if (c.hasAttribute("data-stage")) return walk(c);
      const el = c as HTMLElement;
      if (el.offsetParent === null || typeof el.animate !== "function") return;
      el.animate([{ opacity: 0, translate: "0 14px" }, {}], { duration: 560, delay: 160 + Math.min(k, 16) * 55, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "backwards" });
      k++;
    });
  };
  roots.forEach(walk);
}

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** from the start of a shown press to the moment the control is pressed (ms) */
export const TAP_MS = 280;
/**
 * Shows a press nobody made: a touch mark lands on the control, the control gives a little, and `act` runs at that moment,
 * so the change that follows has a visible cause. Works inside a same-origin frame too (the mark is drawn in the
 * control's own document). Returns a way to call it off.
 */
export function tap(target: Element | null | undefined, act?: () => void, size = 26): () => void {
  const doc = target?.ownerDocument, w = doc?.defaultView, r = target?.getBoundingClientRect();
  if (!target || !doc || !w || !r || !r.width || !r.height || typeof (target as HTMLElement).animate !== "function") { act?.(); return () => {}; }
  const dot = doc.createElement("i");
  dot.setAttribute("aria-hidden", "true");
  dot.setAttribute("data-tap", "");
  const x = r.left + r.width / 2 + w.scrollX - size / 2, y = r.top + r.height / 2 + w.scrollY - size / 2;
  dot.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;border-radius:50%;background:rgba(120,122,132,.44);box-shadow:0 0 0 1.5px rgba(255,255,255,.92),0 0 0 2.5px rgba(0,0,0,.16);pointer-events:none;z-index:2147483647;opacity:0`;
  doc.body.appendChild(dot);
  const a = dot.animate([
    { opacity: 0, transform: "translate(9px, 13px) scale(1.3)", easing: EASE_OUT },
    { opacity: 1, transform: "none", offset: 0.3 },
    { opacity: 1, transform: "scale(0.74)", offset: 0.4, easing: EASE_OUT },
    { opacity: 1, transform: "none", offset: 0.64 },
    { opacity: 0, transform: "scale(1.18)", offset: 1 },
  ], { duration: 700 });
  a.onfinish = a.oncancel = () => dot.remove();
  // a wide control gives less than a small one, and a table row is left alone (rows do not take a transform everywhere)
  if (target.tagName !== "TR") (target as HTMLElement).animate([{ scale: 1 }, { scale: r.width > 240 ? 0.975 : 0.94, offset: 0.4 }, { scale: 1 }], { duration: 360, delay: 190, easing: EASE_OUT });
  const t = window.setTimeout(() => act?.(), TAP_MS);
  return () => { window.clearTimeout(t); a.cancel(); };
}
/** Brings a control into view inside its own scrolling boxes only (scrollIntoView would move every ancestor, the page included). True when something had to move. */
export function reveal(el: Element): boolean {
  const doc = el.ownerDocument, w = doc.defaultView;
  if (!w) return false;
  let moved = false;
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.scrollHeight <= p.clientHeight + 1 || !/(auto|scroll)/.test(w.getComputedStyle(p).overflowY)) continue;
    const a = el.getBoundingClientRect(), b = p.getBoundingClientRect();
    if (a.top >= b.top + 8 && a.bottom <= b.bottom - 8) continue;
    p.scrollTo({ top: p.scrollTop + (a.top - b.top) - (b.height - a.height) / 2, behavior: "smooth" });
    moved = true;
  }
  return moved;
}

/** One move of a demo that plays by itself: a button's text (or a selector) to press, or a function; with a number, how long it stays (ms).
    A function that returns false is not ready yet and is tried again shortly. */
export type AutoStep = string | (() => unknown) | [string | (() => unknown), number];

/** The longest start delay of a demo (ms): it begins as soon as the reader reaches it, not seconds later. */
const START_MAX = 400;
/** How long until the demo has finished coming in (ms, at most 600): its own entrance animations and the slide of the
 *  figure that holds it. The caption under it is not waited for. */
function settling(el: HTMLElement): number {
  if (typeof el.getAnimations !== "function") return 0;
  const fig = el.closest("figure");
  let left = 0;
  for (const an of [...el.getAnimations({ subtree: true }), ...(fig ? fig.getAnimations() : [])]) {
    if (an.playState !== "running") continue;
    const end = Number(an.effect?.getComputedTiming().endTime), now = Number(an.currentTime);
    if (Number.isFinite(end) && Number.isFinite(now)) left = Math.max(left, end - now);
  }
  return Math.min(left, 600);
}

/**
 * A demo plays by itself while it is on screen, because most readers never press anything: the steps run one after another
 * and start over after the last one. It starts as soon as the demo is in view (once the figure has finished coming in),
 * waits while the demo is out of sight, and the first press or key inside the demo hands it over to the reader for good.
 * Inside <Replay> it is mounted afresh after it has left the screen, so each arrival plays from the first step.
 * Returns that hand-over, for presses the demo cannot hear (inside a frame).
 */
export function useAutoplay(ref: { current: HTMLElement | null }, steps: AutoStep[], opts: { gap?: number; first?: number; loop?: boolean } = {}) {
  const { gap = 2600, first = START_MAX, loop = true } = opts;
  const live = useRef(steps);
  live.current = steps;
  const halt = useRef<() => void>(() => {});
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !("IntersectionObserver" in window)) return;
    let i = 0, t = 0, on = false, over = false, begun = false;
    let undo = () => {};
    const press = (what: string | (() => unknown)) => {
      if (typeof what === "function") return what();
      // (a control laid out only to hold room for a state that is not showing is never pressed)
      const all = Array.from(el.querySelectorAll<HTMLButtonElement>("button")).filter((x) => !x.closest('[aria-hidden="true"]'));
      const text = (b: HTMLElement) => (b.textContent || "").trim();
      const b = /^[.#[]/.test(what) ? el.querySelector<HTMLButtonElement>(what) : all.find((x) => text(x) === what) ?? all.find((x) => text(x).startsWith(what));
      if (!b || b.disabled) return;
      // the press is shown on the control, so the change that follows has a visible cause
      undo = tap(b, () => b.click());
    };
    const tick = () => {
      if (!on || over) return;
      const list = live.current;
      if (i >= list.length) { if (!loop) { over = true; return; } i = 0; }
      const s = list[i];
      const [what, wait] = Array.isArray(s) ? s : [s, gap];
      if (press(what) === false) { t = window.setTimeout(tick, 320); return; }
      i++;
      t = window.setTimeout(tick, wait + (typeof what === "string" ? TAP_MS : 0));
    };
    const io = new IntersectionObserver(([e]) => {
      const vis = e.isIntersecting && (e.intersectionRatio >= 0.6 || e.intersectionRect.height >= window.innerHeight * 0.6);
      if (vis === on) return;
      on = vis;
      window.clearTimeout(t);
      if (on && !over) t = window.setTimeout(tick, Math.max(begun ? 250 : Math.min(first, START_MAX), settling(el) + 120));
      begun = begun || on;
    }, { threshold: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1] });
    io.observe(el);
    const stop = () => { over = true; window.clearTimeout(t); undo(); };
    const heard = (ev: Event) => { if (ev.isTrusted) stop(); };
    halt.current = stop;
    el.addEventListener("pointerdown", heard, true);
    el.addEventListener("keydown", heard, true);
    return () => { io.disconnect(); window.clearTimeout(t); undo(); el.removeEventListener("pointerdown", heard, true); el.removeEventListener("keydown", heard, true); };
  }, [ref, gap, first, loop]);
  return halt;
}

/**
 * Holds a demo. Once the demo has gone wholly out of sight, and the reader never pressed anything in it, it is mounted
 * afresh: the next time the reader reaches it, it is back at its first state and plays from the first step in order.
 * A demo the reader has used keeps its state.
 */
export function Replay({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [round, setRound] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !("IntersectionObserver" in window)) return;
    let seen = false, taken = false;
    const heard = (ev: Event) => { if (ev.isTrusted) taken = true; };
    // a press inside a frame is not heard here; the window losing focus to a frame inside the demo is
    const framed = () => { const f = document.activeElement; if (f && f.tagName === "IFRAME" && el.contains(f)) taken = true; };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { seen = true; return; }
      if (seen && !taken && el.querySelector("button, iframe")) { seen = false; setRound((r) => r + 1); }
    });
    io.observe(el);
    el.addEventListener("pointerdown", heard, true);
    el.addEventListener("keydown", heard, true);
    window.addEventListener("blur", framed);
    return () => {
      io.disconnect();
      el.removeEventListener("pointerdown", heard, true);
      el.removeEventListener("keydown", heard, true);
      window.removeEventListener("blur", framed);
    };
  }, []);
  return <div ref={ref}><Fragment key={round}>{children}</Fragment></div>;
}

/** Marks elements matching `selector` inside the root with data-in when they enter the viewport. */
export function useReveal(selector: string) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || reduced() || !("IntersectionObserver" in window)) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>(selector));
    els.forEach((el) => {
      const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      // siblings stagger by 60ms, at most 240ms: a longer tail trailed the scroll and read as lag
      if (el.parentElement?.tagName !== "MAIN") el.style.setProperty("--d", `${Math.min(sib, 4) * 60}ms`);
      el.setAttribute("data-r", "");
    });
    root.setAttribute("data-anim", "");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).setAttribute("data-in", "");
          stage(e.target as HTMLElement);
          io.unobserve(e.target);
        }
      }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));

    // reading progress + scroll-filled quotes.
    // Each value is written on the element that shows it, and only when it changed. (It used to be a custom property on
    // the page root: custom properties are inherited, so every element of the page had its style worked out again on
    // every scroll frame, which was most of the main thread's time while scrolling.)
    const bar = root.querySelector<HTMLElement>("[data-read]");
    const fills = Array.from(root.querySelectorAll<HTMLElement>("span[data-fill]"));
    const near = new Set<HTMLElement>();
    let raf = 0, max = 0, vh = window.innerHeight, read = "";
    const size = () => { vh = window.innerHeight; max = document.documentElement.scrollHeight - vh; };
    const fill = (f: HTMLElement) => {
      const q = Math.max(0, Math.min(1, (vh * 0.85 - f.getBoundingClientRect().top) / (vh * 0.45))).toFixed(3);
      if (f.dataset.q !== q) { f.dataset.q = q; f.style.setProperty("--q", q); }
    };
    const paint = () => {
      raf = 0;
      if (bar) {
        const v = (max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0).toFixed(4);
        if (v !== read) { read = v; bar.style.transform = `scaleX(${v})`; }
      }
      near.forEach(fill);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    // a quote is followed only while it is near the screen; when it leaves, it is left full (above) or empty (below)
    const fio = new IntersectionObserver((entries) => entries.forEach((e) => {
      const f = e.target as HTMLElement;
      if (e.isIntersecting) near.add(f); else { near.delete(f); fill(f); }
      onScroll();
    }), { rootMargin: "25% 0px 25% 0px" });
    fills.forEach((f) => fio.observe(f));
    // the page gets taller as demos open, so its height is read when it changes, not on every frame
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { size(); onScroll(); });
    ro?.observe(document.documentElement);
    const onResize = () => { size(); onScroll(); };
    size();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      fio.disconnect();
      ro?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      root.removeAttribute("data-anim");
    };
  }, [selector]);
  return ref;
}

/** Number that counts from `from` to `to` when it scrolls into view. Renders the final value first. */
export function Count({ to, from = 0, ms = 1200 }: { to: number; from?: number; ms?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !("IntersectionObserver" in window)) return;
    setN(from);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / ms);
        const eased = 1 - Math.pow(1 - p, 4);
        setN(Math.round(from + (to - from) * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { rootMargin: "0px 0px -15% 0px" });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, from, ms]);
  return <span ref={ref}>{n.toLocaleString("ko-KR")}</span>;
}

/** A line whose words rise one after another once its block has scrolled in (styled by [data-hw] in article.module.css).
    The spaces stay outside the spans so the line wraps as plain text does. */
export function Rise({ text }: { text: string }) {
  const ws = text.split(" ");
  return (
    <>
      {ws.map((w, i) => (
        <Fragment key={i}>
          <span data-hw="" style={{ ["--w" as string]: i }}>{w}</span>
          {i < ws.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}

/** Text whose words fill in as the reader scrolls past it (uses --q set by useReveal). */
export function FillText({ lines }: { lines: string[] }) {
  const words = lines.map((l) => l.split(" "));
  const total = words.reduce((s, w) => s + w.length, 0);
  let k = 0;
  return (
    <span data-fill="" style={{ ["--n" as string]: total }}>
      {words.map((ws, li) => (
        <span key={li} style={{ display: "block" }}>
          {ws.map((w, wi) => (
            <span key={wi} data-w="" style={{ ["--w" as string]: k++ }}>
              {w}{wi < ws.length - 1 ? " " : ""}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
