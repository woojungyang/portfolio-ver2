// Hero motion shared by the case pages: the big number counts to its value,
// and the hero's layers move at different speeds while the page scrolls.
import { useEffect, useRef, useState, type RefObject } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const ease = (t: number) => 1 - Math.pow(1 - t, 4);

export type StampSpec = { from: number; to: number; decimals?: number; prefix?: string; suffix?: string; sup?: boolean };

/** Counts from `from` to `to` once, on mount. `sup` writes the number as superscript digits (10¹⁸). */
export function StampNumber({ spec, className }: { spec: StampSpec; className?: string }) {
  const { from, to, decimals = 0, prefix = "", suffix = "", sup } = spec;
  const [v, setV] = useState(reduced() ? to : from);
  useEffect(() => {
    if (reduced()) return;
    let raf = 0;
    const t0 = performance.now() + 250;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / 1300));
      setV(from + (to - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [from, to]);
  let n = v.toFixed(decimals);
  if (sup) n = n.replace(/\d/g, (d) => SUP[+d]);
  return (
    <p className={className} aria-hidden="true">
      {prefix}
      {n}
      {suffix}
    </p>
  );
}

/** Scroll parallax for the hero inside `root`: the stamp sinks, the code drifts up, the text fades. */
export function useHeroParallax(root: RefObject<HTMLElement | null>, sel: { stamp: string; code: string; text: string }) {
  const frame = useRef(0);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const stamp = el.querySelector<HTMLElement>(sel.stamp);
    const code = el.querySelector<HTMLElement>(sel.code);
    const text = el.querySelector<HTMLElement>(sel.text);
    const apply = () => {
      frame.current = 0;
      const y = Math.min(window.scrollY, 900);
      if (stamp) stamp.style.translate = `0 ${y * -0.28}px`;
      if (code) code.style.translate = `0 ${y * -0.18}px`;
      if (text) {
        text.style.translate = `0 ${y * 0.12}px`;
        text.style.opacity = String(Math.max(0.25, 1 - y / 700));
      }
    };
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame.current);
    };
  }, [root, sel.stamp, sel.code, sel.text]);
}
