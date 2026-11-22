import { motion } from "framer-motion";
import { FaArrowDown, FaQuestion } from "react-icons/fa";
import s from "../a5.module.css";
import { profile } from "../data";
import { EASE, useMediaQuery } from "../motion";
import Burst from "./Burst";
import Room from "./Room";
import sticker from "../../assets/img/hero-layered/open-to-work-sticker.png";
import glitch from "../../assets/img/hero-layered/vhs-glitch.png";

const links = [
  ["Works", "#works"],
  ["Skills", "#skills"],
  ["About", "#about"],
  ["Contact", "#contact"],
] as const;

function CodingRoom() {
  const phone = useMediaQuery("(max-width: 600px)");
  return <Room crop={phone} />;
}

export default function Hero() {
  return (
    <header className={`${s.hero} ${s.dots}`} id="top">
      <div className={s.heroIn}>
        <nav className={s.heroNav} aria-label="주요 메뉴">
          <a className={s.heroMark} href="#top" aria-label="양우정 포트폴리오 홈">
            WY<span> / PORTFOLIO</span>
          </a>
          <div className={s.heroNavLinks}>
            {links.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </div>
          <a className={s.heroResume} href={profile.resume} target="_blank" rel="noopener noreferrer">
            Resume ↗
          </a>
        </nav>

        <motion.section
          className={s.heroScreen}
          aria-label="양우정 프론트엔드 개발자 포트폴리오"
          initial={{ opacity: 0, y: 24, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.75, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <a className={s.heroQuestion} href="#about" aria-label="자기소개 보기">
            <FaQuestion aria-hidden="true" />
          </a>
          <p className={s.heroScreenCode}>WY—001 <span>FRONT-END / SEOUL</span></p>

          {/* Intro, after the reference: the burst pops on the dark screen, then the room fades in
              while the whole stage pulls back from a close-up to its place. */}
          <motion.div
            className={s.heroScene}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.55, duration: 1.05, ease: EASE }}
          >
            <motion.div
              className={s.sceneRoom}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.35 }}
            >
              <CodingRoom />
            </motion.div>
            <img className={`${s.sceneGlitch} ${s.sceneGlitchLeft}`} src={glitch} alt="" />
            <img className={`${s.sceneGlitch} ${s.sceneGlitchRight}`} src={glitch} alt="" />
            <Burst delay={0.3} />
          </motion.div>

          <a className={s.heroOpenSticker} href="#contact" aria-label="채용 및 협업 문의하기">
            <img src={sticker} alt="" />
            <span>OPEN<br />TO WORK</span>
            <small>LET’S TALK ↗</small>
          </a>

          <a className={s.heroScroll} href="#works">
            SCROLL TO EXPLORE <FaArrowDown aria-hidden="true" />
          </a>
        </motion.section>
      </div>
    </header>
  );
}
