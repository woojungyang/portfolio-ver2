import { MotionConfig } from "framer-motion";
import s from "./a5.module.css";
// The page is now one TV screen (after ntch.design); a project opens on the screen itself at
// /work/<slug>, so the project dialog is parked too. The scrolling sections are parked, not deleted:
// import { useCallback, useRef, useState } from "react";
// import { motion, useScroll, useSpring } from "framer-motion";
// import About from "./components/About";
// import Clients from "./components/Clients";
// import Hero from "./components/Hero";
// import Notes from "./components/Notes";
// import Outro from "./components/Outro";
// import ProjectModal from "./components/ProjectModal";
// import Skills from "./components/Skills";
// import Works from "./components/Works";
// import type { OpenProject, Project } from "./data";
import Tv from "./components/Tv";

export default function Portfolio() {
  // const [project, setProject] = useState<Project | null>(null);
  // const opener = useRef<HTMLElement | null>(null);
  // const open = useCallback<OpenProject>((p, from) => {
  //   opener.current = from;
  //   setProject(p);
  // }, []);
  // const close = useCallback(() => {
  //   setProject(null);
  //   opener.current?.focus(); // hand focus back to the card or row that opened the dialog
  // }, []);

  // const { scrollYProgress } = useScroll();
  // const progress = useSpring(scrollYProgress, {
  //   stiffness: 140,
  //   damping: 26,
  //   restDelta: 0.001,
  // });

  return (
    // reducedMotion="user": people who ask the OS for less motion get opacity-only transitions
    <MotionConfig reducedMotion="user">
      <div className={s.root}>
        {/* <motion.div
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
        <ProjectModal project={project} onClose={close} /> */}
        <main>
          <Tv />
        </main>
      </div>
    </MotionConfig>
  );
}
