// The coding room: one flat illustration seen through a convex lens (an SVG displacement map),
// with "> HELLO" typed on its monitor. `crop` shows only the part around the character.
import { useEffect, useId, useState } from "react";
import { useReducedMotion } from "framer-motion";
import s from "../a5.module.css";
import room from "../../assets/img/hero-layered/room-desk-seated-v9-front-monitor.png";
import lensMap from "../../assets/img/hero-layered/convex-displacement.png";

// The room image is 1670 x 942. Sideways the tile takes the glass's shape; a squarer one keeps the
// right side, where the character sits (the burst covers the left). The cropped view (phones, where the panel stands up) shows,
// as on the reference, only the part around the character: from the monitor (x ≈ 940)
// to the end of the chair (x ≈ 1560), centred on x ≈ 1250.
const FULL_VIEW = "0 0 1670 942";
// The upright crop keeps the full height and takes the tile's shape around the character
// (x ≈ 1300): a phone's tall tile shows 1060–1540, a squarer tablet tile reaches the monitor.
function cropView(aspect: number) {
  const w = Math.min(1670, Math.max(480, aspect * 942));
  // keep the left edge at or before x = 950 so "> HELLO" (typed from x = 964) is never cut on phones
  const x = Math.min(950, 1670 - w, Math.max(0, 1300 - w / 2));
  return `${x.toFixed(0)} 0 ${w.toFixed(0)} 942`;
}

export default function Room({ crop = false, aspect = 0.51 }: { crop?: boolean; aspect?: number }) {
  const filterId = `room-lens-${useId().replace(/:/g, "")}`;
  const reduceMotion = useReducedMotion();
  const [letters, setLetters] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      setLetters(5);
      return;
    }
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    setLetters(0);
    const type = () => {
      count = count === 5 ? 0 : count + 1;
      setLetters(count);
      timer = setTimeout(type, count === 5 ? 2800 : count === 0 ? 700 : 230);
    };
    timer = setTimeout(type, 700);
    return () => clearTimeout(timer);
  }, [reduceMotion]);

  const view = crop ? cropView(aspect) : FULL_VIEW;
  const [vx, vy, vw, vh] = view.split(" ").map(Number);
  return (
    <svg className={s.sceneLens} viewBox={view} preserveAspectRatio={crop ? "xMidYMid slice" : "xMaxYMid slice"} role="img" aria-label="의자에 앉은 캐릭터와 HELLO를 입력하는 모니터가 있는 볼록 렌즈 작업실">
      <defs>
        <filter id={filterId} x="0" y="0" width="1670" height="942" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feImage href={lensMap} x="0" y="0" width="1670" height="942" preserveAspectRatio="none" result="lensMap" />
          <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="320" xChannelSelector="R" yChannelSelector="G" result="bent" />
          {/* one world, as on the reference: the whole screen in black and white (the drawing's
              face and eyes are coloured), with the greys pushed toward ink and paper */}
          <feColorMatrix in="bent" type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.28" intercept="-0.1" />
            <feFuncG type="linear" slope="1.28" intercept="-0.1" />
            <feFuncB type="linear" slope="1.28" intercept="-0.1" />
          </feComponentTransfer>
        </filter>
        {/* the lamp's pool of light: the room falls off into shadow toward the edges */}
        <radialGradient id={`${filterId}-pool`} cx={crop ? 0.5 : 0.6} cy="0.56" r="0.62">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </radialGradient>
      </defs>
      <g filter={`url(#${filterId})`}>
        <image href={room} width="1670" height="942" />
        <g transform="translate(964 476)" className={s.monitorTerminal} aria-hidden="true">
          <text x="0" y="0" xmlSpace="preserve">{"> "}{"HELLO".slice(0, letters)}</text>
          <text className={s.monitorCursor} x={(letters + 2) * 13.25} y="0">_</text>
        </g>
      </g>
      <rect x={vx} y={vy} width={vw} height={vh} fill={`url(#${filterId}-pool)`} />
    </svg>
  );
}
