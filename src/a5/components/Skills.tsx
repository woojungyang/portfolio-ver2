// Skills — five skewed tiles around a centred title
import { motion } from "framer-motion";
import s from "../a5.module.css";
import { skillGroups } from "../data";
import { SPRING_POP } from "../motion";
import Screen from "./Screen";
import { Reveal } from "./Scrub";

const TILE_CLASS = [s.t1s, s.t2s, s.t3s, s.t4s, s.t5s];

export default function Skills() {
  return (
    <Screen className={`${s.skills} ${s.dots}`} id="skills">
      <ul className={s.skillsGrid}>
        <li className={s.skillsTitle}>
          {/* the <li> owns translate(-50%,-50%); animate a child so the centring transform survives */}
          <Reveal
            y={40}
            range={[0.25, 0.75]}
            offset={["start 0.98", "start 0.6"]}
          >
            <h2>What i do?</h2>
            <p>
              The stack I build with,
              <br />
              every single day
            </p>
          </Reveal>
        </li>
        {skillGroups.map((g, i) => (
          <li key={g.label} className={`${s.tile} ${TILE_CLASS[i]}`}>
            {/* three layers, one job each: scroll reveal → hover → the CSS skew */}
            <Reveal
              className={s.tileMove}
              range={[i * 0.1, i * 0.1 + 0.55]}
              y={110}
              scale={0.8}
              rotate={i % 2 ? 10 : -10}
            >
              <motion.div
                whileHover={{ scale: 1.06, rotate: i % 2 ? 2 : -2 }}
                transition={SPRING_POP}
              >
                <div className={s.tileIn}>
                  <div className={s.tileFace}>
                    <span className={s.tileN}>0{i + 1}</span>
                    <ul>
                      {g.items.map((it) => (
                        <li key={it}>{it}</li>
                      ))}
                    </ul>
                  </div>
                  <p className={s.tileLabel}>{g.label}</p>
                </div>
              </motion.div>
            </Reveal>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
