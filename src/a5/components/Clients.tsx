// Clients — two logo rows. Pure CSS transform loop, paused offscreen.
import { useRef } from "react";
import { useInView } from "framer-motion";
import s from "../a5.module.css";
import { projects } from "../data";
import Screen from "./Screen";
import { Reveal } from "./Scrub";

const ROW_A = [0, 1, 2, 3, 4, 5, 6, 7];
const ROW_B = [4, 7, 1, 6, 3, 0, 5, 2];

function LogoRow({ order, hidden }: { order: number[]; hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined}>
      {order.map((k) => (
        <li key={k}>
          <img
            src={projects[k].logo}
            alt={hidden ? "" : projects[k].name}
            width={420}
            height={331}
            loading="lazy"
            decoding="async"
          />
        </li>
      ))}
    </ul>
  );
}

export default function Clients() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { margin: "120px 0px" });
  return (
    <Screen
      sectionRef={ref}
      className={`${s.clients} ${s.onBlack} ${inView ? "" : s.paused}`}
      id="clients"
      aria-label="함께한 클라이언트"
    >
      <Reveal
        as="h2"
        className={`${s.clientsTitle} ${s.serif}`}
        x={-90}
        range={[0, 0.6]}
      >
        Worked with
      </Reveal>
      <Reveal className={s.mqRows} y={60} range={[0.2, 0.9]}>
        <div className={s.mq}>
          <LogoRow order={ROW_A} />
          <LogoRow order={ROW_A} hidden />
        </div>
        <div className={`${s.mq} ${s.rev}`}>
          <LogoRow order={ROW_B} />
          <LogoRow order={ROW_B} hidden />
        </div>
      </Reveal>
    </Screen>
  );
}
