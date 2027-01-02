// The wooteek hero, "the picture first, the title after" (hero research, 7th case). One shelf of product cards from the
// shop's main page. A finger presses a card, drags the row 64px and lets go: with the code before commit 19b6d83 the
// release clicks the held card and its page opens; with the fix (more than 10px of movement and the card ignores the
// click) the row just stops. Products, prices, the 64px drag, the 10px rule and the /items/N path are the ones in
// wooteekDrag.tsx (products fictional, as the demo says). The held card is the third one, the second on a narrow screen,
// as in the demo. Under the row the distance counts up while the row moves and turns pink once it passes 10px, the rule
// react-slick and the fixed card share (wooteek.tsx: "10px 넘게 끌리면", DIST = 64 and LIMIT = 10 in wooteekDrag.tsx).
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Cursor, Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./wooteek.module.css";

const DIST = 64, LIMIT = 10;

type Item = { name: string; price: number; hue: number; art: ReactNode };
const ITEMS: Item[] = [
  { name: "린넨 셔츠", price: 39000, hue: 350, art: <path d="M30 22 46 13q14 10 28 0l16 9 14 20-14 10-6-8v58H36V44l-6 8-14-10Z" /> },
  { name: "와이드 데님", price: 46000, hue: 215, art: <path d="M38 14h44l9 92H66l-6-60-6 60H29Z" /> },
  { name: "니트 베스트", price: 53000, hue: 95, art: <path d="M42 14h10q8 16 16 0h10l11 22-4 68H35l-4-68Z" /> },
  { name: "캔버스 토트", price: 60000, hue: 40, art: <><path d="M28 46h64l-6 58H34Z" /><path d="M45 46c0-40 30-40 30 0" fill="none" stroke="currentColor" strokeWidth="6" /></> },
  { name: "레더 로퍼", price: 67000, hue: 20, art: <path d="M16 80q4-22 28-20l22 11q28 2 38 15v8H16Z" /> },
  { name: "울 코트", price: 74000, hue: 250, art: <path d="M40 12h12l8 12 8-12h12l19 22-11 13-4-6 4 67H32l4-67-4 6-11-13Z" /> },
];
const won = (n: number) => n.toLocaleString() + "원";

/*  step  what happens                                        ms
    0     before the fix, the row at rest                      600
    1     the finger presses the card                          300
    2     it drags the row 64px to the left                    800
    3     it lets go: the card's page opens over the row      1500
    4     the page closes (the row went back under it)         500
    5     after the fix, the row at rest                       500
    6     the finger presses the same card                     300
    7     it drags the row 64px                                800
    8     it lets go: the row stops, no page (end scene)      3000
    9     the row fades before the loop starts again           300 */
const MS = [600, 300, 800, 1500, 500, 500, 300, 800, 3000, 300];
const END = 8;

/** the held card and the finger's spot on it, as in the demo: the second card on a narrow screen */
const NARROW = "(max-width: 600px)";
function useNarrow() {
  const [n, setN] = useState(() => typeof window !== "undefined" && window.matchMedia(NARROW).matches);
  useEffect(() => {
    const m = window.matchMedia(NARROW);
    const on = () => setN(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return n;
}

function Tile({ it, className = "" }: { it: Item; className?: string }) {
  return <i className={`${s.tile} ${className}`} style={vars({ "--h": it.hue })}><svg viewBox="0 0 120 120">{it.art}</svg></i>;
}

/** how far the press has moved. While the row moves (steps 2 and 7) it is read from the row's own transform each frame,
 *  so the number is the px the row has actually gone; in the other steps it holds 0 or 64. Its own component, so only
 *  this line renders per frame. */
function Dist({ step, row }: { step: number; row: RefObject<HTMLDivElement | null> }) {
  const moving = step === 2 || step === 7;
  const hold = step === 3 || step === 8 || step === 9 ? DIST : 0;
  const [px, setPx] = useState(hold);
  useEffect(() => {
    if (!moving) { setPx(hold); return; }
    let raf = 0;
    const tick = () => {
      const el = row.current;
      if (el) {
        const t = getComputedStyle(el).transform;
        const x = t && t !== "none" ? new DOMMatrixReadOnly(t).m41 : 0;
        setPx(Math.min(DIST, Math.max(0, Math.round(-x))));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [moving, hold, row]);
  return (
    <p className={s.dist}>
      <b data-over={px > LIMIT || undefined}><span className={s.n}>{px}</span>px</b>
      <span>기준 {LIMIT}px</span>
    </p>
  );
}

function Scene() {
  const step = useLoop(MS, END);
  const narrow = useNarrow();
  const row = useRef<HTMLDivElement>(null);
  const held = narrow ? 1 : 2;
  const it = ITEMS[held];
  const after = step >= 5 && step <= 9;
  const down = step === 1 || step === 2 || step === 6 || step === 7;
  return (
    <div className={s.wt} data-step={step} aria-hidden="true">
      <div className={s.shelf}>
        <div className={s.row} ref={row} data-far={(step === 2 || step === 7 || step === 8 || step === 9) || undefined}>
          {ITEMS.map((x, i) => (
            <div key={x.name} className={s.card}>
              <Tile it={x} />
              <b>{x.name}</b>
              <span>{won(x.price)}</span>
              {i === held && <Cursor kind="touch" x={narrow ? 66 : 104} y={narrow ? 80 : 128} down={down} hidden={!down} />}
            </div>
          ))}
        </div>
        <div className={s.page} data-on={step === 3 || undefined}>
          <Tile it={it} className={s.big} />
          <div>
            <code>/items/{held + 1}</code>
            <b>{it.name}</b>
            <span>{won(it.price)}</span>
            <p className={s.sizes}>{["S", "M", "L", "XL"].map((z) => <i key={z} data-on={z === "M" || undefined}>{z}</i>)}</p>
            <p className={s.buy}><i>장바구니</i><i data-main="">바로 구매</i></p>
          </div>
        </div>
      </div>
      <div className={s.bar}>
        <p className={s.ver}><span data-on={!after || undefined}>수정 전</span><span data-on={after || undefined}>수정 뒤</span></p>
        <Dist step={step} row={row} />
      </div>
    </div>
  );
}

export default function WooteekHero(p: HeroProps) {
  return (
    <Frame
      p={p}
      size="full"
      layout="band"
      big
      label="상품 카드 줄을 손가락으로 64px 끌었다 놓는 장면. 끄는 거리가 기준 10px 을 넘으면 숫자가 분홍으로 바뀌어요. 수정 전에는 놓는 순간 상품 페이지가 열리고, 수정 뒤에는 줄만 멈춰요."
      scene={<Scene />}
    />
  );
}
