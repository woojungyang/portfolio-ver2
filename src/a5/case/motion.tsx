// Scroll motion for the article page (toss.im-style): reveal on scroll, count-up numbers,
// scroll-filled quote, reading progress. Content is visible by default; motion is armed only after
// mount (data-anim on the root) and never when the user prefers reduced motion.
import { Fragment, useEffect, useRef, useState } from "react";

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Marks elements matching `selector` inside the root with data-in when they enter the viewport. */
export function useReveal(selector: string) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || reduced() || !("IntersectionObserver" in window)) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>(selector));
    els.forEach((el) => {
      const sib = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      if (el.parentElement?.tagName !== "MAIN") el.style.setProperty("--d", `${Math.min(sib, 8) * 90}ms`);
      el.setAttribute("data-r", "");
    });
    root.setAttribute("data-anim", "");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          (e.target as HTMLElement).setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));

    // reading progress + scroll-filled quotes
    const fills = Array.from(root.querySelectorAll<HTMLElement>("[data-fill]"));
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--read", String(max > 0 ? window.scrollY / max : 0));
        const vh = window.innerHeight;
        fills.forEach((f) => {
          const r = f.getBoundingClientRect();
          const q = (vh * 0.85 - r.top) / (vh * 0.45);
          f.style.setProperty("--q", String(Math.max(0, Math.min(1, q))));
        });
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
