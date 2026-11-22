// About — three screens: who I am, the name, and the project timeline
import s from "../a5.module.css";
import codingCharacter from "../../assets/img/hero-layered/character-coding.png";
import { timeline } from "../data";
import type { OpenProject } from "../data";
import Screen from "./Screen";
import { Reveal } from "./Scrub";

interface AboutProps {
  onOpen: OpenProject;
}

export default function About({ onOpen }: AboutProps) {
  return (
    <>
      <Screen className={`${s.about} ${s.onBlack}`} id="about">
        <Reveal
          as="h2"
          className={`${s.aboutTitle} ${s.serif}`}
          x={-90}
          range={[0, 0.5]}
        >
          About
        </Reveal>

        <p className={`${s.state} ${s.serif}`}>
          <Reveal as="span" y={40} range={[0.1, 0.6]}>
            I used to build <b>screens</b>.
          </Reveal>
          <Reveal as="span" y={40} range={[0.22, 0.72]}>
            Now I build <b className={s.u}>the standard</b>
          </Reveal>
          <Reveal as="span" y={40} range={[0.34, 0.84]}>
            that screens are built on.
          </Reveal>
        </p>

        <div className={s.cols}>
          <Reveal y={46} range={[0.45, 0.95]}>
            <h3>
              안녕하세요.
              <br />
              <b>프론트엔드 개발자 양우정</b>입니다.
            </h3>
            <p>
              4년간 서비스를 쓰는 사람보다 운영하는 사람이 보는 화면을 만들어
              왔습니다. 회원·매출·일정 같은 복잡한 데이터를{" "}
              <b>한눈에 읽히게 정리하는 백오피스</b>가 제가 가장 깊이 몰입하고
              가장 잘 해낸 일입니다.
            </p>
          </Reveal>
          <Reveal as="p" className={s.colR} y={46} range={[0.55, 1]}>
            지금은 화면을 만드는 데서 한 걸음 나아가, 여러 사람이 같은 기준으로
            화면을 만들도록 디자인시스템과 규약을 설계합니다. 좋은 공통 시스템은
            부품을 많이 쌓는 일이 아니라, 기준을 한 곳에 두는 일이라고 믿습니다.
          </Reveal>
        </div>
      </Screen>

      <Screen className={`${s.about} ${s.onBlack}`} id="name" aria-label="Woojung Yang">
        <div className={s.oval}>
          <Reveal className={s.ovalBg} range={[0, 0.7]} scale={0.45} />
          <p className={s.ovalName}>
            <Reveal as="span" range={[0.15, 0.85]} x={-180}>
              Woojung
            </Reveal>
            <Reveal
              as="span"
              className={s.ovalMe}
              range={[0.35, 1]}
              scale={0.2}
              rotate={-25}
            >
              <img
                src={codingCharacter}
                alt="검은 히피펌과 둥근 안경을 쓴 캐릭터가 코딩하는 모습"
                width={1024}
                height={1280}
                loading="lazy"
                decoding="async"
              />
            </Reveal>
            <Reveal as="span" range={[0.15, 0.85]} x={180}>
              Yang
            </Reveal>
          </p>
        </div>
      </Screen>

      <Screen className={`${s.about} ${s.onBlack}`} id="timeline" aria-label="프로젝트 연표">
        <ul className={s.timeline}>
          {timeline.map((p, i) => (
            <Reveal
              as="li"
              key={p.id}
              y={30}
              range={[i * 0.07, i * 0.07 + 0.45]}
              offset={["start 0.98", "start 0.78"]}
            >
              <button
                type="button"
                className={s.trow}
                onClick={(e) => onOpen(p, e.currentTarget)}
              >
                <span>
                  <b>{p.name}</b>
                  <i>{p.area}</i>
                </span>
                <span className={s.tyear}>{p.year}</span>
              </button>
            </Reveal>
          ))}
        </ul>
      </Screen>
    </>
  );
}
