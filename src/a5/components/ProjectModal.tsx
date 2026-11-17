import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import s from "../a5.module.css";
import type { Project } from "../data";
import { SPRING } from "../motion";

interface Props {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: Props) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Esc to close, focus stays inside, page behind does not scroll.
  useEffect(() => {
    if (!project) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>(
        "a[href],button:not([disabled])",
      );
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className={s.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={panel}
            className={s.dlg}
            role="dialog"
            aria-modal="true"
            aria-labelledby="a5-dlg-title"
            initial={{ opacity: 0, y: 40, rotate: -2, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: 24,
              scale: 0.98,
              transition: { duration: 0.18 },
            }}
            transition={SPRING}
          >
            <div className={s.dlgImg}>
              <img
                src={project.logo}
                alt={`${project.name} 로고`}
                width={420}
                height={331}
              />
            </div>
            <div className={s.dlgBody}>
              <motion.button
                ref={closeBtn}
                type="button"
                className={s.x}
                aria-label="닫기"
                onClick={onClose}
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
              >
                ✕
              </motion.button>
              <p className={s.dlgNum}>/{project.id}</p>
              <h3 id="a5-dlg-title">{project.name}</h3>
              <p className={s.dlgArea}>{project.area}</p>
              <p className={s.dlgDesc}>{project.desc}</p>
              <dl className={s.rows}>
                <div>
                  <dt>YEAR</dt>
                  <dd>{project.year}</dd>
                </div>
                <div>
                  <dt>PERIOD</dt>
                  <dd>{project.period}</dd>
                </div>
                <div>
                  <dt>ROLE</dt>
                  <dd>Front-end Developer</dd>
                </div>
                <div>
                  <dt>TEAM</dt>
                  <dd>{project.team}명</dd>
                </div>
                <div>
                  <dt>STACK</dt>
                  <dd>
                    <ul className={s.chips}>
                      {project.stacks.map((st) => (
                        <li key={st}>{st}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt>URL</dt>
                  <dd>
                    {project.url ? (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.url
                          .replace(/^https?:\/\//, "")
                          .replace(/\/$/, "")}
                      </a>
                    ) : (
                      "비공개"
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
