// The first screen of each case page. Each case draws its own scene in heroes/<slug>.tsx on the shared frame in
// heroes/core.tsx (hero research of 2027-01-01, scratchpad/reports/hero-research.md). This file only picks the case's
// scene and pauses it while the hero is scrolled out of sight.
import { useEffect, useRef, useState } from "react";
import { Frame, Live, type HeroProps } from "./heroes/core";
import { NEW } from "./heroes/index";

export type { HeroProps } from "./heroes/core";

/* a case without its own scene: the title, with its cover under it if it has one */
function Plain(p: HeroProps) {
  const Cover = p.cover;
  return <Frame p={p} scene={Cover ? <Cover /> : null} />;
}

export function Hero({ slug, ...p }: HeroProps & { slug: string }) {
  const C = NEW[slug] ?? Plain;
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Live.Provider value={live}><div ref={ref}><C {...p} /></div></Live.Provider>;
}
