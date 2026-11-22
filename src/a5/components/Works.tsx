import { useCallback, useEffect, useMemo, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  motionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import type { MotionValue } from "framer-motion";
import s from "../a5.module.css";
import { projects } from "../data";
import type { OpenProject, Project } from "../data";
import { useMediaQuery } from "../motion";
import Screen from "./Screen";
import { Reveal } from "./Scrub";

const CARD_STEP = 256; // card width 230 + gap 26
const MAX_ANGLE = 44;

interface Geo {
  centers: number[];
  viewW: number;
}

interface FanCardProps {
  project: Project;
  index: number;
  rotateY: MotionValue<number>;
  y: MotionValue<number>;
  onOpen: OpenProject;
}

function FanCard({ project, index, rotateY, y, onOpen }: FanCardProps) {
  return (
    <motion.li
      className={`${s.wcard} ${index % 2 ? s.inv : ""}`}
      style={{ rotateY, y, transformPerspective: 820 }}
    >
      <button
        type="button"
        className={s.wbtn}
        aria-label={`${project.name} 상세 보기`}
        onClick={(e) => onOpen(project, e.currentTarget)}
      >
        <span className={s.wvisual} aria-hidden="true">
          <img src={project.logo} alt="" loading="lazy" decoding="async" />
        </span>
        <span className={s.wnum}>/{project.id}</span>
        <span className={s.wname}>{project.name}</span>
        <span className={s.wdesc}>{project.desc}</span>
        <span className={s.wstack}>
          {project.stacks.slice(0, 3).join(" · ")}
        </span>
        <span className={s.wlink}>[{project.area.toUpperCase()}]</span>
      </button>
    </motion.li>
  );
}

interface Props {
  onOpen: OpenProject;
}

export default function Works({ onOpen }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const geo = useRef<Geo>({ centers: [], viewW: 1 });
  const reduce = useReducedMotion();
  const mobile = useMediaQuery("(max-width: 720px)");
  const fine = useMediaQuery("(hover: hover)");
  const { scrollX } = useScroll({ container: track });

  // One motion value pair per card. They are written from a single scroll
  // subscription using cached geometry, so scrolling never reads layout.
  const fan = useMemo(
    () => projects.map(() => ({ rotateY: motionValue(0), y: motionValue(0) })),
    [],
  );

  const update = useCallback(() => {
    if (reduce) return;
    const { centers, viewW } = geo.current;
    const span = viewW / (mobile ? 1.25 : 2);
    const x = scrollX.get();
    for (let i = 0; i < fan.length; i++) {
      const d = Math.max(
        -1.3,
        Math.min(1.3, (centers[i] - x - viewW / 2) / span),
      );
      fan[i].rotateY.set(-d * MAX_ANGLE);
      fan[i].y.set(d * d * 46);
    }
  }, [fan, mobile, reduce, scrollX]);

  useMotionValueEvent(scrollX, "change", update);

  // Measure once, and again only when the track is resized.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let first = true;
    const measure = () => {
      const items = Array.from(el.children) as HTMLElement[];
      geo.current = {
        centers: items.map((c) => c.offsetLeft + c.offsetWidth / 2),
        viewW: el.clientWidth,
      };
      if (first) {
        first = false;
        el.scrollLeft = geo.current.centers[2] - geo.current.viewW / 2; // start on the third card, like the reference
      }
      update();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const step = (dir: number) =>
    track.current?.scrollBy({
      left: dir * CARD_STEP,
      behavior: reduce ? "auto" : "smooth",
    });

  // Mouse: drag the track sideways. Touch keeps native momentum scrolling.
  const drag = useRef({ on: false, x: 0, left: 0, moved: 0 });
  const onDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (!fine || e.pointerType !== "mouse" || !track.current) return;
    drag.current = {
      on: true,
      x: e.clientX,
      left: track.current.scrollLeft,
      moved: 0,
    };
  };
  useEffect(() => {
    if (!fine) return;
    const move = (e: PointerEvent) => {
      const d = drag.current;
      const el = track.current;
      if (!d.on || !el) return;
      d.moved = Math.abs(e.clientX - d.x);
      if (d.moved > 4) {
        el.classList.add(s.grabbing);
        el.scrollLeft = d.left - (e.clientX - d.x);
      }
    };
    const up = () => {
      drag.current.on = false;
      track.current?.classList.remove(s.grabbing);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [fine]);

  // A drag must not count as a click on the card underneath.
  const guardedOpen: OpenProject = (p, from) => {
    if (drag.current.moved > 6) {
      drag.current.moved = 0;
      return;
    }
    onOpen(p, from);
  };

  return (
    <Screen className={`${s.works} ${s.onBlack}`} id="works">
      <div className={s.worksHead}>
        <Reveal as="p" className={s.eyebrow} range={[0, 0.55]} x={-50}>
          What I've done
        </Reveal>
        <h2 className={`${s.worksTitle} ${s.serif}`}>
          {["A selection", "of my work"].map((line, i) => (
            <Reveal
              as="span"
              key={line}
              range={[0.1 + i * 0.15, 0.7 + i * 0.15]}
              x={110}
            >
              {line}
            </Reveal>
          ))}
        </h2>
      </div>

      <Reveal
        className={s.trackWrap}
        y={90}
        range={[0.3, 1]}
        offset={["start 1", "start 0.55"]}
      >
        <ul
          ref={track}
          className={s.track}
          id="track"
          tabIndex={0}
          aria-label={`프로젝트 ${projects.length}개, 좌우로 넘겨 보기`}
          onPointerDown={onDown}
        >
          {projects.map((p, i) => (
            <FanCard
              key={p.id}
              project={p}
              index={i}
              rotateY={fan[i].rotateY}
              y={fan[i].y}
              onOpen={guardedOpen}
            />
          ))}
        </ul>
        <p className={s.hint} aria-hidden="true">
          Drag · Scroll →
        </p>
        <div className={s.arrows}>
          <button
            type="button"
            className={s.arrow}
            aria-label="이전 프로젝트"
            onClick={() => step(-1)}
          >
            ←
          </button>
          <button
            type="button"
            className={s.arrow}
            aria-label="다음 프로젝트"
            onClick={() => step(1)}
          >
            →
          </button>
        </div>
      </Reveal>
    </Screen>
  );
}
