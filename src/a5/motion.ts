import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { useScroll, useSpring } from "framer-motion";
import type {
  MotionValue,
  Transition,
  UseScrollOptions,
  Variants,
} from "framer-motion";

/** Shared easing: fast start, long soft landing. */
export const EASE: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

/** Springs only ever drive transform/opacity, so they stay on the compositor. */
export const SPRING: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.9,
};
export const SPRING_POP: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 18,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export const stagger = (each = 0.08, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: each, delayChildren: delay } },
});

/** Subscribes to a media query; false on the first server/SSR-less render is fine here. */
export function useMediaQuery(query: string): boolean {
  const [match, setMatch] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

type ScrollOffset = NonNullable<UseScrollOptions["offset"]>;

/**
 * 0 → 1 as `target` scrolls into view, and back to 0 when the page is scrolled the other way.
 * Reveal animations read this value instead of firing once, so they rewind on reverse scroll.
 * The spring only smooths wheel steps; it never adds a delay you can feel.
 */
export function useEnter(
  target: RefObject<HTMLElement | null>,
  offset: ScrollOffset = ["start 0.95", "start 0.45"],
): MotionValue<number> {
  const { scrollYProgress } = useScroll({ target, offset });
  return useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });
}
