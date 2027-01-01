// WOOTEEK demo: the product slider of the desktop main page (react-slick in the original). Once on screen a drawn cursor
// presses a card, drags it 64px and lets go, first with the original code (the release fires a click and the card's
// onClick opens the detail page), then with the rule of commit 19b6d83 (more than 10px of movement and the card
// ignores the click). Under the shelf the click climbs from the card to .slick-list in the order React runs the
// handlers: the card's onClick first, react-slick's clickHandler (clickable === false, stopPropagation) after it.
// Pressing the shelf stops the replay and the shelf is the visitor's to drag. The products are fictional; the 10px rule
// and the handler names are the ones in ItemCard.js and react-slick 0.30.2.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./wooteekDrag.module.css";

type Item = { name: string; price: number; off: number; hue: number; art: ReactNode };
const ITEMS: Item[] = [
  { name: "린넨 셔츠", price: 39000, off: 20, hue: 350, art: <path d="M30 22 46 13q14 10 28 0l16 9 14 20-14 10-6-8v58H36V44l-6 8-14-10Z" /> },
  { name: "와이드 데님", price: 46000, off: 15, hue: 215, art: <path d="M38 14h44l9 92H66l-6-60-6 60H29Z" /> },
  { name: "니트 베스트", price: 53000, off: 30, hue: 95, art: <path d="M42 14h10q8 16 16 0h10l11 22-4 68H35l-4-68Z" /> },
  { name: "캔버스 토트", price: 60000, off: 10, hue: 40, art: <><path d="M28 46h64l-6 58H34Z" /><path d="M45 46c0-40 30-40 30 0" fill="none" stroke="currentColor" strokeWidth="6" /></> },
  { name: "레더 로퍼", price: 67000, off: 25, hue: 20, art: <path d="M16 80q4-22 28-20l22 11q28 2 38 15v8H16Z" /> },
  { name: "울 코트", price: 74000, off: 35, hue: 250, art: <path d="M40 12h12l8 12 8-12h12l19 22-11 13-4-6 4 67H32l4-67-4 6-11-13Z" /> },
  { name: "코튼 캡", price: 81000, off: 5, hue: 165, art: <><path d="M26 74q0-38 34-38t34 38Z" /><path d="M60 74h48q-4 12-22 12H60Z" /></> },
  { name: "플리츠 스커트", price: 58000, off: 20, hue: 300, art: <path d="M42 18h36l18 86H24Z" /> },
];
const PAD = 16, DIST = 64, LIMIT = 10, SCALE = 80;
/** the elements between the card and react-slick's handler, outermost first; the click climbs from the last one */
const HOPS: { el: string; fn?: string; depth: number }[] = [
  { el: ".slick-list", fn: "clickHandler", depth: 0 },
  { el: ".slick-track", depth: 1 },
  { el: ".slick-slide", depth: 2 },
  { el: "ItemCard div", fn: "onClick", depth: 3 },
];
const won = (n: number) => n.toLocaleString() + "원";
const sale = (it: Item) => Math.round((it.price * (100 - it.off)) / 100 / 100) * 100;
const vars = (o: Record<string, string | number>) => o as CSSProperties;
const path = (it: Item) => `/items/${ITEMS.indexOf(it) + 1}`;

function Tile({ it }: { it: Item }) {
  return (
    <i className={s.tile} style={vars({ "--h": it.hue })} aria-hidden="true">
      <svg viewBox="0 0 120 120">{it.art}</svg>
    </i>
  );
}

type Verdict = { t: ReactNode; tone: "bad" | "ok" | "plain" };
type Cur = { x: number; y: number; down: boolean; ms: number };
/** the click being shown: which card, how far the press moved, and which code ran */
type Shot = { it: Item; px: number; fx: boolean };

/** what each element on the way does with this click */
function hopResult(i: number, sh: Shot): { t: string; tag?: string; tone?: "bad" | "ok" } | null {
  const dragged = sh.px > LIMIT;
  if (i === 3) {
    if (sh.fx && dragged) return { t: "isDragging === true", tag: "이동 안 함", tone: "ok" };
    return { t: `navigation('${path(sh.it)}')`, tone: dragged ? "bad" : undefined };
  }
  if (i === 0) {
    if (!dragged) return { t: "clickable === true", tag: "그대로 통과" };
    return { t: "stopPropagation()", tag: sh.fx ? undefined : "이미 이동한 뒤", tone: sh.fx ? undefined : "bad" };
  }
  return null;
}

export function DragDemo() {
  const root = useRef<HTMLDivElement>(null);
  const shelf = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState(false);
  const [x, setX] = useState(0);
  const [live, setLive] = useState(0);
  const [page, setPage] = useState<Item | null>(null);
  const [verdict, setVerdict] = useState<Verdict>({ t: "카드 줄을 끌어서 넘겼다가 손을 떼면 어떻게 되는지 보세요.", tone: "plain" });
  const [cur, setCur] = useState<Cur | null>(null);
  const [auto, setAuto] = useState(false);
  const [shot, setShot] = useState<Shot | null>(null);
  // how far the click has climbed: 0 not yet, 1 the card, 4 .slick-list
  const [reach, setReach] = useState(0);
  const timers = useRef<number[]>([]);
  const raf = useRef(0);
  const start = useRef<{ px: number; x: number } | null>(null);
  const moved = useRef(0);
  const downItem = useRef<Item | null>(null);

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    cancelAnimationFrame(raf.current);
    setCur(null);
    setAuto(false);
  };
  const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clear = () => { setPage(null); setShot(null); setReach(0); };

  // the browser sends the click to the card; it climbs to .slick-list, the card's onClick runs first
  const click = (it: Item, px: number, fx: boolean) => {
    const dragged = px > LIMIT;
    setShot({ it, px, fx });
    setReach(1);
    if (fx && dragged) {
      setVerdict({ t: <><b>{px}px</b> 끌었어요. 10px 을 넘어서 카드가 이동하지 않아요.</>, tone: "ok" });
    } else {
      setVerdict(dragged
        ? { t: <><b>{px}px</b> 끌었을 뿐인데 ‘{it.name}’ 상세 페이지가 열렸어요.</>, tone: "bad" }
        : { t: <>‘{it.name}’ 카드를 눌렀어요. 상세 페이지로 이동해요.</>, tone: "plain" });
      setPage(it);
    }
    at(420, () => setReach(2));
    at(620, () => setReach(3));
    at(820, () => setReach(4));
  };

  const play = (fx: boolean, then?: () => void) => {
    stop();
    const w = shelf.current?.clientWidth ?? 900;
    const idx = w < 480 ? 1 : 2;
    const it = ITEMS[idx];
    // the card's own box (the shelf is its offsetParent), so the cursor lands on the picture at any card size
    const card = track.current?.children[idx] as HTMLElement | undefined;
    const cx = card ? card.offsetLeft + card.offsetWidth * 0.56 : 388;
    const cy = card ? card.offsetTop + card.offsetWidth * 0.58 : 94;
    setFixed(fx); clear(); setX(0); setLive(0);
    setVerdict({ t: fx ? "같은 동작을 9월 4일에 고친 코드로 다시 해 볼게요." : "먼저 수정 전 코드예요.", tone: "plain" });
    setAuto(true);
    setCur({ x: cx + 84, y: cy + 64, down: false, ms: 0 });
    at(60, () => setCur({ x: cx, y: cy, down: false, ms: 520 }));
    at(700, () => setCur({ x: cx, y: cy, down: true, ms: 120 }));
    at(980, () => {
      setX(-DIST);
      setCur({ x: cx - DIST, y: cy, down: true, ms: 820 });
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 820);
        const k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        setLive(Math.round(k * DIST));
        if (p < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    });
    at(2100, () => setCur({ x: cx - DIST, y: cy, down: false, ms: 120 }));
    at(2300, () => click(it, DIST, fx));
    at(2800, () => setCur(null));
    at(4900, () => { setAuto(false); then?.(); });
  };

  // plays by itself while on screen: the drag before the fix, then the same drag after it, in turn. Any press takes over
  useAutoplay(root, [[() => play(false), 5600], [() => play(true), 5600]], { first: 700 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => () => stop(), []);

  const limit = () => Math.min(0, -((track.current?.scrollWidth ?? 0) - (shelf.current?.clientWidth ?? 0) + PAD));
  function down(ev: React.PointerEvent) {
    stop();
    clear();
    start.current = { px: ev.clientX, x };
    moved.current = 0;
    const name = (ev.target as HTMLElement).closest<HTMLElement>("[data-name]")?.dataset.name;
    downItem.current = ITEMS.find((i) => i.name === name) ?? null;
    setLive(0);
    setVerdict({ t: "누르고 있어요. 옆으로 끌어 보세요.", tone: "plain" });
    (ev.currentTarget as HTMLElement).setPointerCapture(ev.pointerId);
  }
  function move(ev: React.PointerEvent) {
    if (!start.current) return;
    const dx = ev.clientX - start.current.px;
    moved.current = Math.max(moved.current, Math.abs(dx));
    setLive(Math.round(moved.current));
    setX(Math.min(0, Math.max(limit(), start.current.x + dx)));
  }
  function up() {
    if (!start.current) return;
    start.current = null;
    if (downItem.current) click(downItem.current, Math.round(moved.current), fixed);
  }

  const over = live > LIMIT;
  return (
    <div className={`${e.demo} ${s.dd}`} ref={root} data-stage="">
      <div className={s.head}>
        <b>메인 화면의 상품 슬라이더</b>
        <div className={e.seg} role="group" aria-label="버전">
          <button type="button" aria-pressed={!fixed} onClick={() => play(false)}>수정 전</button>
          <button type="button" aria-pressed={fixed} onClick={() => play(true)}>수정 뒤</button>
        </div>
      </div>

      <div className={s.shelf} ref={shelf} data-stage="" data-ui="">
        <div
          ref={track}
          className={s.track}
          data-stage=""
          data-auto={auto || undefined}
          style={{ translate: `${x}px 0` }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          {ITEMS.map((it, i) => (
            <button
              type="button"
              key={it.name}
              className={s.card}
              data-name={it.name}
              style={vars({ "--i": i })}
              onClick={(ev) => { if (ev.detail === 0) { stop(); clear(); setLive(0); click(it, 0, fixed); } }}
            >
              <Tile it={it} />
              <b>{it.name}</b>
              <span className={s.price}><em>{it.off}%</em>{won(sale(it))}<del>{won(it.price)}</del></span>
            </button>
          ))}
        </div>

        {page && (
          <div className={s.page} role="dialog" aria-label={`${page.name} 상세 페이지`}>
            <Tile it={page} />
            <div>
              <small>{path(page)}</small>
              <b>{page.name}</b>
              <span className={s.price}><em>{page.off}%</em>{won(sale(page))}<del>{won(page.price)}</del></span>
              <span className={s.sizes} aria-hidden="true">{["S", "M", "L", "XL"].map((z) => <i key={z} data-on={z === "M" || undefined}>{z}</i>)}</span>
              <span className={s.buy} aria-hidden="true"><i>장바구니</i><i data-main="">바로 구매</i></span>
            </div>
            <button type="button" className={s.back} onClick={() => { stop(); clear(); }}>← 목록으로</button>
          </div>
        )}

        {cur && (
          <span className={s.cursor} data-down={cur.down || undefined} style={vars({ translate: `${cur.x}px ${cur.y}px`, "--ms": `${cur.ms}ms` })} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 3l14 8.2-6.1 1.5 3.4 6.6-2.7 1.4-3.4-6.6L5 18.6Z" fill="#1c1b18" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            {cur.down && <em data-over={over || undefined}>{live}px</em>}
          </span>
        )}
      </div>

      <div className={s.judge}>
        <p className={s.dist}>
          <span>누른 뒤 움직인 거리</span>
          <b data-over={over || undefined}>{live}<i>px</i></b>
        </p>
        <div className={s.bar} aria-hidden="true">
          {/* the scale property, not transform: the page forces transform: none under reduced motion, which would show a full bar */}
          <span style={{ scale: `${Math.min(live / SCALE, 1)} 1` }} data-over={over || undefined} />
          <em style={{ left: `${(LIMIT / SCALE) * 100}%` }}>10px 기준</em>
        </div>
        <p className={s.state} data-tone={over ? (fixed ? "ok" : "bad") : undefined}>
          <span key={over ? (fixed ? "ok" : "bad") : "click"}>{over ? (fixed ? "끌기로 판정, 클릭 무시" : "끌기인데 클릭도 실행") : "클릭으로 판정"}</span>
        </p>
      </div>

      <div className={s.path} data-ui="">
        <p className={s.pathHead}>
          <b>click 이 올라가는 순서</b>
          <span>안쪽 요소의 처리기부터 실행돼요</span>
        </p>
        <ol aria-label="click 이 지나가는 요소, 바깥부터">
          {HOPS.map((h, i) => {
            const step = 4 - i; // the card is reached first
            const on = reach >= step;
            const res = shot && on ? hopResult(i, shot) : null;
            return (
              <li
                key={h.el}
                className={s.hop}
                style={vars({ "--d": h.depth })}
                data-fn={h.fn ? "" : undefined}
                data-on={on || undefined}
                data-now={reach === step || undefined}
                data-tone={res?.tone}
              >
                <i aria-hidden="true" />
                <span className={s.hopEl}>
                  <code>{h.el}</code>
                  {h.fn && <small>{h.fn}</small>}
                </span>
                <span className={s.hopRes} key={res ? res.t + (res.tag ?? "") : "none"}>
                  {res ? <><code>{res.t}</code>{res.tag && <em>{res.tag}</em>}</> : h.fn ? <span className={s.wait}>{shot ? "" : "대기"}</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <p className={s.verdict} data-tone={verdict.tone} key={typeof verdict.t === "string" ? verdict.t : `${verdict.tone}${shot?.px ?? 0}${shot?.fx ?? ""}`} aria-live="polite">{verdict.t}</p>
      <p className={e.note}>상품은 예시예요. 수정 뒤는 9월 4일 코드와 같은 10px 규칙이고, 처리기 이름은 react-slick 0.30.2 의 코드 그대로예요.</p>
    </div>
  );
}
