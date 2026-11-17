import { useCallback, useRef, useState } from "react";
import { MotionConfig, motion, useScroll, useSpring } from "framer-motion";
import s from "./a5.module.css";
import About from "./components/About";
import Clients from "./components/Clients";
import Hero from "./components/Hero";
import Notes from "./components/Notes";
import Outro from "./components/Outro";
import ProjectModal from "./components/ProjectModal";
import Skills from "./components/Skills";
import Works from "./components/Works";
import type { OpenProject, Project } from "./data";

/** Temporary: lets the point colour be compared live. Pick one, set DEFAULT_ACCENT, then set this to false. */
const SHOW_ACCENT_PICKER = true;

const ACCENTS = [
  ["cobalt", "코발트", "#2340FF"],
  ["red", "레드", "#FF3B1F"],
  ["lime", "라임", "#C6F432"],
  ["pink", "핑크", "#FF2E93"],
] as const;
type Accent = (typeof ACCENTS)[number][0];
const DEFAULT_ACCENT: Accent = "cobalt";

export default function Portfolio() {
  const [accent, setAccent] = useState<Accent>(DEFAULT_ACCENT);
  const [project, setProject] = useState<Project | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const open = useCallback<OpenProject>((p, from) => {
    opener.current = from;
    setProject(p);
  }, []);
  const close = useCallback(() => {
    setProject(null);
    opener.current?.focus(); // hand focus back to the card or row that opened the dialog
  }, []);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    // reducedMotion="user": people who ask the OS for less motion get opacity-only transitions
    <MotionConfig reducedMotion="user">
      <div className={s.root} data-accent={accent}>
        <motion.div
          className={s.progress}
          style={{ scaleX: progress }}
          aria-hidden="true"
        />
        <Hero />
        <main>
          <Works onOpen={open} />
          <Skills />
          <Clients />
          <Notes />
          <About onOpen={open} />
          <Outro />
        </main>
        <ProjectModal project={project} onClose={close} />

        {SHOW_ACCENT_PICKER && (
          <div className={s.swatch} data-audit-ignore>
            <span>포인트 색</span>
            {ACCENTS.map(([key, label, hex]) => (
              <button
                key={key}
                type="button"
                aria-label={label}
                aria-pressed={accent === key}
                style={{ background: hex }}
                onClick={() => setAccent(key)}
              />
            ))}
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
