import { createContext, useContext, useRef } from "react";
import type { ReactNode, Ref } from "react";
import { motion, useReducedMotion, useTransform } from "framer-motion";
import type { MotionValue, UseScrollOptions } from "framer-motion";
import { useEnter } from "../motion";

type Tag = "div" | "li" | "span" | "p" | "h2";

export interface ScrubProps {
  /** 0 → 1 scroll progress, usually from useEnter() on the section. */
  progress: MotionValue<number>;
  /** Slice of that progress this element animates over. Stagger siblings by shifting it. */
  range?: [number, number];
  /** Offsets the element starts from; it travels to its natural place as progress reaches the end of `range`. */
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  /** Resting rotation, for elements that end up tilted. */
  rotateTo?: number;
  fade?: boolean;
  as?: Tag;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
}

const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);

/**
 * A reveal driven by scroll position instead of a one-shot trigger:
 * scroll down and it plays, scroll back up and it rewinds along the same path.
 * Only opacity and transform change, so it stays cheap.
 */
export function Scrub({
  progress,
  range = [0, 1],
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  rotateTo = 0,
  fade = true,
  as = "div",
  className,
  children,
  ref,
}: ScrubProps) {
  const still = useReducedMotion(); // reduced motion: keep the fade, drop the travel
  const t = useTransform(progress, range, [0, 1], { ease: easeOut });
  const opacity = useTransform(t, (v) => (fade ? v : 1));
  const tx = useTransform(t, (v) => (still ? 0 : (1 - v) * x));
  const ty = useTransform(t, (v) => (still ? 0 : (1 - v) * y));
  const sc = useTransform(t, (v) => (still ? 1 : 1 - (1 - v) * (1 - scale)));
  const rot = useTransform(t, (v) => rotateTo + (still ? 0 : (1 - v) * rotate));
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      ref={ref as Ref<HTMLDivElement>}
      className={className}
      style={{ opacity, x: tx, y: ty, scale: sc, rotate: rot }}
    >
      {children}
    </Comp>
  );
}

/**
 * Progress of the full-height screen an element lives in (0 while the screen is still
 * below the viewport, 1 once it has snapped into place). Null on small screens, where
 * sections are taller than the viewport and each element has to watch its own position.
 */
export const ScreenProgress = createContext<MotionValue<number> | null>(null);

type RevealProps = Omit<ScrubProps, "progress" | "ref"> & {
  /** Only used when there is no surrounding full-height screen. */
  offset?: UseScrollOptions["offset"];
};

/**
 * Scroll-linked reveal that picks its own clock:
 * inside a <Screen> it plays over that screen's entrance (use `range` to stagger siblings);
 * otherwise it measures itself against the viewport.
 */
export function Reveal({ offset, range, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const own = useEnter(ref, offset);
  const screen = useContext(ScreenProgress);
  return (
    <Scrub
      ref={ref}
      progress={screen ?? own}
      range={screen ? range : undefined}
      {...rest}
    />
  );
}
