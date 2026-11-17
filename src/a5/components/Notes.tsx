// Notes — tilted cards you can throw around
import { useRef } from "react";
import { motion } from "framer-motion";
import s from "../a5.module.css";
import { notes } from "../data";
import { useMediaQuery } from "../motion";
import Screen from "./Screen";
import { Reveal } from "./Scrub";

const NOTE_ROTATE = [12, -17, -8, 2];
const NOTE_CLASS = [s.n1, s.n2, s.n3, s.n4];

export default function Notes() {
  const area = useRef<HTMLElement>(null);
  const mobile = useMediaQuery("(max-width: 720px)");
  const fine = useMediaQuery("(hover: hover)");
  const canDrag = fine && !mobile;
  return (
    <Screen
      sectionRef={area}
      className={`${s.notes} ${s.dots}`}
      id="notes"
      aria-label="일하는 방식"
    >
      <ul className={s.notesList}>
        {notes.map((n, i) => {
          const r = mobile ? NOTE_ROTATE[i] / 5 : NOTE_ROTATE[i];
          return (
            // the <li> drops in with the scroll; the card inside is what the pointer drags
            <Reveal
              as="li"
              key={n.title}
              className={`${s.note} ${NOTE_CLASS[i]}`}
              range={[i * 0.12, i * 0.12 + 0.55]}
              offset={["start 0.98", "start 0.5"]}
              y={mobile ? 60 : -130}
              rotate={i % 2 ? 18 : -18}
              rotateTo={r}
            >
              <motion.div
                className={s.noteCard}
                drag={canDrag}
                dragConstraints={area}
                dragElastic={0.14}
                dragTransition={{
                  bounceStiffness: 320,
                  bounceDamping: 22,
                  power: 0.25,
                }}
                whileDrag={{ scale: 1.05, rotate: -r * 0.6 }}
                whileHover={canDrag ? { scale: 1.02 } : undefined}
              >
                <p>{n.text}</p>
                <div className={s.noteFoot}>
                  <span className={s.noteDot} aria-hidden="true" />
                  <div>
                    <b>{n.title}</b>
                    <i>{n.sub}</i>
                  </div>
                </div>
              </motion.div>
            </Reveal>
          );
        })}
        <Reveal
          as="li"
          className={`${s.noteTitle} ${s.serif}`}
          range={[0.4, 0.95]}
          scale={0.7}
          rotateTo={mobile ? -3 : 0}
        >
          Notes
        </Reveal>
      </ul>
    </Screen>
  );
}
