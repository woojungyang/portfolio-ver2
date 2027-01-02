// The biza hero, a product screen after Rainbow (hero fix v6, option D "제품 화면 크게, 같은 화면 다른 토큰"): one wallet
// screen in the middle under the title. A finger presses the BizAuto card and the detail screen opens at /token/BizAuto;
// back, then the BIZAMHK card, and the same detail screen opens at /token/BIZAMHK. Only the address, the title and the
// header colour change; the rest of the detail screen is the same frame.
// Facts:
//   list screen: Header2 title "BIZA SWAP", section "보유 자산" (wallet.assets, languages/ko.json), one card per token in the
//     server's order, the name (v.name) underlined in the colour of the name table, the symbol beside it (pages/token/index.js)
//   names, symbols: BizAuto BIZA, polygon MATIC, Observer OBSR (bizaRoutes.tsx COINS); BizAutoPolygon BIZAPLG (46ab292,
//     bizaRoutes.tsx TOKENS); BIZAMHK (6cea41f); Quiztok with the symbol QTCON (30b38e5, biza.tsx act 4: the card shows the name)
//   underline colours: #626262 #949494 #BABABA (bizaRoutes.tsx COINS), BIZAMHK #C8BF6E (biza.tsx, the BIZAMHK commit),
//     BizAutoPolygon #949494 and Quiztok #B1E0FB (the border table of pages/token/index.js)
//   address: the card links to /token/ and the name (581d0b6); the detail title is router.query.token ([token]/index.js)
//   header: the real header is a background image picked by the name (7ca13e6); both images are the same gradient with a
//     different pattern, so the scene paints it in the same token's underline colour (a name-table value too). No balance
//     is drawn (the case has none for BIZAMHK): the token's symbol stands where the balance would be. Buttons 입금 and 출금
//     (wallet.deposit, wallet.withdraw). The note says what the scene shows: one [token] file draws both tokens' screens.
// No wallet or contract address, no host.
import { useEffect, useRef, useState } from "react";
import { Cursor, Frame, Stack, useLoop, vars, type HeroProps } from "./core";
import s from "./biza.module.css";

type Tok = { name: string; sym: string; line: string; ink: string };
const TOKENS: Tok[] = [
  { name: "BizAuto", sym: "BIZA", line: "#626262", ink: "#ffffff" },
  { name: "polygon", sym: "MATIC", line: "#949494", ink: "#0b0d12" },
  { name: "Observer", sym: "OBSR", line: "#BABABA", ink: "#0b0d12" },
  { name: "BizAutoPolygon", sym: "BIZAPLG", line: "#949494", ink: "#0b0d12" },
  { name: "BIZAMHK", sym: "BIZAMHK", line: "#C8BF6E", ink: "#0b0d12" },
  { name: "Quiztok", sym: "QTCON", line: "#B1E0FB", ink: "#0b0d12" },
];
const A = TOKENS[0];
const B = TOKENS[4];

/*  step  what happens                                                   ms
    0     the list; the finger waits out of sight                        900
    1     the finger goes to the BizAuto card                            800
    2     it presses: the detail screen opens at /token/BizAuto          300
    3     the finger lifts while the screen settles                      500
    4     the finger goes to the back button                             800
    5     it presses: the list again                                     300
    6     the finger lifts                                               500
    7     the finger goes to the BIZAMHK card                            800
    8     it presses: the same detail screen at /token/BIZAMHK           300
    9     the finger leaves; the end scene                               3000 */
const MS = [900, 800, 300, 500, 800, 300, 500, 800, 300, 3000];
const END = MS.length - 1;
const LIST = [true, true, false, false, false, true, true, true, false, false];
/* the token the detail screen holds: it changes only while the screen is away */
const HOLD = [B, A, A, A, A, A, A, B, B, B];
const SEGS = ["", `/${A.name}`, `/${B.name}`];
const SEG = [0, 0, 1, 1, 1, 0, 0, 0, 2, 2];
const DOWN = [2, 5, 8];

type P = { x: number; y: number };
type Pts = { rest: P; a: P; back: P; b: P };
const AT: (keyof Pts)[] = ["rest", "a", "a", "a", "back", "back", "back", "b", "b", "b"];

/** the centre of `sel` in px from the top left of `root` (offsets ignore transforms, so a screen on its way in counts) */
function centre(root: HTMLElement, sel: string): P {
  const t = root.querySelector<HTMLElement>(sel);
  if (!t) return { x: 0, y: 0 };
  let x = t.offsetWidth / 2;
  let y = t.offsetHeight / 2;
  let n: HTMLElement | null = t;
  while (n && n !== root) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x: Math.round(x), y: Math.round(y) };
}

function Scene() {
  const step = useLoop(MS);
  const area = useRef<HTMLDivElement>(null);
  const [pts, setPts] = useState<Pts | null>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const read = () => {
      const a = centre(el, '[data-card="0"]');
      const b = centre(el, '[data-card="4"]');
      setPts({ a, b, back: centre(el, "[data-back]"), rest: { x: Math.round(el.offsetWidth * 0.64), y: b.y + 120 } });
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const list = LIST[step];
  const tok = HOLD[step];
  const p = pts ? pts[AT[step]] : { x: 0, y: 0 };

  return (
    <div className={s.bz} aria-hidden="true">
      <div className={s.phone}>
        <div className={s.scr}>
          <div className={s.url}>
            <code>/token</code>
            <Stack at={SEG[step]} items={SEGS.map((x) => <code key={x}>{x}</code>)} className={s.seg} />
          </div>
          <div className={s.area} ref={area}>
            {/* the list: one card per token */}
            <div className={s.list} data-on={list || undefined}>
              <span className={s.app}>BIZA SWAP</span>
              <span className={s.sec}>보유 자산</span>
              {TOKENS.map((t, i) => (
                <span key={t.name} className={s.card} data-card={i} data-press={(step === 2 && i === 0) || (step === 8 && i === 4) || undefined}>
                  <b style={vars({ "--ln": t.line })}>{t.name}</b>
                  <code>{t.sym}</code>
                </span>
              ))}
            </div>
            {/* the detail screen: one frame, the token's name in the title and its colour in the header */}
            <div className={s.detail} data-on={!list || undefined} style={vars({ "--hc": tok.line, "--hi": tok.ink })}>
              <div className={s.head}>
                <div className={s.top}>
                  <span className={s.back} data-back="" data-press={step === 5 || undefined}>
                    <svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" /></svg>
                  </span>
                  <b className={s.ttl}>{tok.name}</b>
                </div>
                <code className={s.bal}>{tok.sym}</code>
                <div className={s.btns}><span>입금</span><span>출금</span></div>
              </div>
              <i className={s.row} />
              <i className={s.row} />
              <i className={s.row} />
            </div>
            <Cursor x={p.x} y={p.y} kind="touch" down={DOWN.includes(step)} hidden={!pts || step === 0 || step === END} jump={step === 0} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BizaHero(p: HeroProps) {
  return (
    <Frame
      p={p}
      size="narrow"
      label={`지갑 목록에서 ${A.name} 카드와 ${B.name} 카드를 차례로 누르면, 같은 상세 화면이 주소 /token/${A.name} 과 /token/${B.name} 으로 열리고 제목과 헤더 색만 바뀌어요.`}
      note="두 토큰의 상세 화면을 같은 [token] 파일이 그려요. 헤더는 배경 그림 대신 그 토큰의 밑줄 색으로 칠했어요."
      scene={<Scene />}
    />
  );
}
