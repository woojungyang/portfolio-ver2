import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Variants } from "framer-motion";
import s from "../a5.module.css";
import { profile } from "../data";
import { GO, setWord } from "../lettering";
import { EASE, SPRING_POP, fadeUp, stagger } from "../motion";
import Title from "./Title";

const NAV = [
  ["Works", "#works"],
  ["Skills", "#skills"],
  ["Clients", "#clients"],
  ["Notes", "#notes"],
  ["About", "#about"],
] as const;

/** The slab slides in along its own axis (up and to the right), so it reads as being pushed onto the page. */
const AXIS = { x: -150, y: 54 };
const slide = (delay: number): Variants => ({
  hidden: { opacity: 0, ...AXIS },
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: { duration: 1.1, ease: EASE, delay },
  },
});

// The slab runs at a gentle angle so the whole hero fits one screen.
// RISE is the slope of its long edges: dy per dx, i.e. about 20°.
const RISE = 0.36;
const ALONG = 1 / Math.hypot(1, RISE);
/**
 * Name lettering, built as one two-line lockup like the reference sticker:
 * a small line over a big heavy one, set so tight that only black sits between them,
 * the second line stepping out to the right, both on one slant, white hand-drawn block
 * letters (see lettering.ts), a black outline with a short drop, one band wrapped around
 * both lines and a thin black line around that.
 * Outline widths are the same on both lines (not scaled with the letters), as on a sticker.
 *
 * The lockup is laid on the slab so the gap between its lines runs along the slab's front
 * edge: the first name lands on the top face, the family name on the side face.
 * Local axes: x along the slab, y straight down with an italic lean; y=0 is the front edge.
 */
const LEAN = 0.36; // about 20 degrees
const U = 100; // cap height of the big line
const CAP_1 = 0.52 * U;
const OUTLINE = 0.055 * U;
const BAND = 0.12 * U;
const EDGE = 0.04 * U;
const LINE_GAP = 0.16 * U; // filled by the two outlines and the drop
const STEP = 0.4 * U;
const LINE_1 = setWord("WOOJUNG", GO, CAP_1, 0.12);
const LINE_2 = setWord("YANG", GO, U, 0.07);
const NAME_LINES = [
  [LINE_1.d, 0, -LINE_GAP / 2 - CAP_1],
  [LINE_2.d, STEP, LINE_GAP / 2],
] as const;
/** Where the lockup's origin meets the front edge (which runs from the corner at 929,150). */
const NAME_X = 330;
const ON_SLAB = `matrix(${ALONG.toFixed(4)},${(-RISE * ALONG).toFixed(4)},${-LEAN},1,${NAME_X},${(150 + (929 - NAME_X) * RISE).toFixed(1)})`;

function NameLockup() {
  // each layer is drawn for both lines before the next one starts, so the band merges into one container
  const layer = (cls: string, grow: number, dx = 0, dy = 0, open = false) =>
    NAME_LINES.map(([d, x, y]) => (
      <path
        key={`${cls}${grow}${dx}${y}`}
        d={d}
        className={cls}
        strokeWidth={2 * grow}
        fillRule={open ? "evenodd" : "nonzero"}
        transform={`translate(${x + dx} ${y + dy})`}
      />
    ));
  return (
    <g transform={ON_SLAB}>
      {layer(s.nameLine, OUTLINE + BAND + EDGE)}
      {layer(s.nameBand, OUTLINE + BAND)}
      {/* counters stay open here, so the band shows through them inside a black rim */}
      {layer(s.nameLine, OUTLINE, 0.02 * U, 0.03 * U, true)}
      {layer(s.nameLine, OUTLINE, 0, 0, true)}
      {layer(s.nameFace, 0, 0, 0, true)}
    </g>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  // Scroll-linked: the slab drifts down and the badge turns as the hero leaves.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const slabY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const badgeRotate = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const badgeY = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <header ref={ref} className={`${s.hero} ${s.dots}`} id="top">
      <div className={s.heroIn}>
        {/* Temporarily hidden on request — restore by removing this comment wrapper.
        <nav className={s.nav} aria-label="주요 메뉴">
          <a className={s.logo} href="#top" aria-label="Woojung Yang 홈">
            WY
          </a>
          <div className={s.pills}>
            {NAV.map(([label, href]) => (
              <a key={href} className={s.pill} href={href}>
                {label}
              </a>
            ))}
            <a className={`${s.pill} ${s.keep}`} href="#contact">
              Contact
            </a>
          </div>
          <a className={`${s.pill} ${s.fill}`} href={`mailto:${profile.email}`}>
            Reach out
          </a>
        </nav>
        */}

        <Title />

        <div className={s.stage}>
          <motion.div className={s.slabClip} style={{ y: slabY }}>
            <div className={s.float}>
              <motion.svg
                className={s.slab}
                viewBox="0 0 1273 500"
                preserveAspectRatio="xMinYMax meet"
                role="img"
                aria-label={profile.name}
                initial="hidden"
                animate="show"
              >
                <motion.g variants={slide(0.15)}>
                  <polygon
                    points="683,61.4 929,150 -3000,1564.4 -3000,1387.3"
                    fill="var(--color-slab-top)"
                  />
                  <polygon
                    points="929,150 929,340 -3000,1754.4 -3000,1564.4"
                    fill="var(--color-slab-side)"
                  />
                </motion.g>
                <motion.g variants={slide(0.55)}>
                  <NameLockup />
                </motion.g>
              </motion.svg>
            </div>
          </motion.div>

          <motion.div
            className={s.side}
            variants={stagger(0.1, 0.95)}
            initial="hidden"
            animate="show"
          >
            <motion.p className={s.role} variants={fadeUp}>
              Front-end
              <br />
              Developer
            </motion.p>
            <motion.p className={s.stack} variants={fadeUp}>
              React, Next.js,
              <br />
              TypeScript, React Native
            </motion.p>
            <motion.p className={s.intro} variants={fadeUp}>
              {profile.intro}
            </motion.p>
            <motion.p className={s.cta} variants={fadeUp}>
              <a
                className={s.pill}
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
              >
                Resume ↗
              </a>
              <a
                className={s.pill}
                href={profile.report}
                target="_blank"
                rel="noopener noreferrer"
              >
                WorkingReport ↗
              </a>
            </motion.p>
          </motion.div>

          <motion.div
            className={s.badge}
            aria-hidden="true"
            style={{ rotate: badgeRotate, y: badgeY }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...SPRING_POP, delay: 1.2 }}
          >
            <div className={s.badgeSpin}>
              <svg viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="100" fill="var(--color-accent)" />
                <path
                  id="a5-ring"
                  d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"
                  fill="none"
                />
                <text>
                  <textPath href="#a5-ring">
                    OPEN TO WORK ✦ FRONT-END ✦ SEOUL ✦
                  </textPath>
                </text>
                <path
                  d="M100 62l9 29 29 9-29 9-9 29-9-29-29-9 29-9Z"
                  fill="var(--color-accent-fg)"
                />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>
    </header>
  );
}
