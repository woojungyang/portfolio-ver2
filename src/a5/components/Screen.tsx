// One full-height "page" of the site. Screens snap into place on large viewports,
// and everything revealed inside one is timed against that screen's entrance.
import { useRef } from "react";
import type { ReactNode, Ref } from "react";
import s from "../a5.module.css";
import { useEnter, useMediaQuery } from "../motion";
import { ScreenProgress } from "./Scrub";

/** Same breakpoint as the CSS that turns full-height screens on. */
export const SCREENS_QUERY = "(min-width: 901px) and (min-height: 620px)";

interface ScreenProps {
  id?: string;
  className?: string;
  "aria-label"?: string;
  /** For callers that also need the element, e.g. as a drag boundary. */
  sectionRef?: Ref<HTMLElement>;
  children: ReactNode;
}

export default function Screen({
  id,
  className = "",
  sectionRef,
  children,
  ...rest
}: ScreenProps) {
  const ref = useRef<HTMLElement | null>(null);
  const paged = useMediaQuery(SCREENS_QUERY);
  // 0 when the screen's top edge is at the bottom of the viewport, 1 just before it lands
  const progress = useEnter(ref, ["start 0.95", "start 0.08"]);
  return (
    <section
      ref={(node) => {
        ref.current = node;
        if (typeof sectionRef === "function") sectionRef(node);
        else if (sectionRef)
          (sectionRef as { current: HTMLElement | null }).current = node;
      }}
      id={id}
      className={`${s.screen} ${className}`}
      {...rest}
    >
      <ScreenProgress.Provider value={paged ? progress : null}>
        {children}
      </ScreenProgress.Provider>
    </section>
  );
}
