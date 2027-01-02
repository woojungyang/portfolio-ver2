// Onemove: the 0.5px divider. Both demos show numbers and pixels the reader's own browser produces.
// InspectLine: a section of the member detail screen with a bottom border of 0.5px in #676879 (class string from
// the together admin's MemberPassAssignmentModal.tsx), put in with a class or with an inline style, next to a panel laid
// out like Chrome DevTools. The Styles pane quotes the rule Tailwind generates for the class. The Computed values are
// read with getComputedStyle from hidden copies of the same element laid out with CSS zoom at an effective zoom of 1
// (a monitor with device pixel ratio 1) and 2 (a retina screen).
// PixelLines: the three lines (border 0.5px, box-shadow 0.5px, a 1px border in a lighter colour) drawn by the browser
// into a canvas through an SVG foreignObject at CSS zoom 1, 1.25, 1.5 and 2, one canvas pixel per cell. Zoom 1 holds
// what a device-pixel-ratio-1 monitor shows, zoom 2 what a retina screen shows at 100% (checked in Chrome 159 against a
// screenshot taken with --force-device-scale-factor=2). The readout reads the middle column of the canvas.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import s from "./onemoveHairline.module.css";

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** the divider colour of that section in the repository */
const LINE = "#676879";

/**
 * The scale the browser snaps border widths to, read from `probe`, a zoom-1 element with a 0.25px border: widths under one
 * device pixel become one device pixel, so the border reads 1/scale px (up to a scale of 4). It is read, not taken from
 * devicePixelRatio, because an emulated ratio (DevTools device mode) changes devicePixelRatio without changing the snapping.
 */
function snapScale(probe: HTMLElement | null): number {
  const w = probe ? parseFloat(getComputedStyle(probe).borderBottomWidth) : 1;
  return w > 0 && w < 1 ? 1 / w : 1;
}

type Mode = "class" | "inline";
const SCREENS = [
  { k: 1, label: "일반 모니터" },
  { k: 2, label: "레티나 화면" },
];
const CLASSES = "w-full py-[25px] border-b-[0.5px] border-[#676879] last:border-none";
const DOM: Record<Mode, string> = {
  class: `<div class="${CLASSES}">`,
  inline: `<div class="w-full py-[25px]" style="border-bottom: 0.5px solid #676879">`,
};
const STYLES: Record<Mode, string[]> = {
  class: ["element.style {", "}", ".border-b-\\[0\\.5px\\] {", "  border-bottom-width: 0.5px;", "}"],
  inline: ["element.style {", "  border-bottom: 0.5px solid #676879;", "}"],
};

function Rule({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((l, i) => {
        const m = /^(\s+)([\w-]+): (.+);$/.exec(l);
        return (
          <code key={i}>
            {m ? <>{m[1]}<span className={s.prop}>{m[2]}</span>: <span className={s.val}>{m[3]}</span>;</> : <span className={s.sel}>{l}</span>}
          </code>
        );
      })}
    </>
  );
}

export function InspectLine() {
  const reduce = useRef(still()).current;
  const [picked, setPicked] = useState(reduce);
  const [mode, setMode] = useState<Mode>("class");
  const [vals, setVals] = useState<string[]>(["", ""]);
  const [here, setHere] = useState(-1);
  const [round, setRound] = useState(0);
  const base = useRef<HTMLDivElement>(null);
  const probes = useRef<(HTMLDivElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  // plays by itself: the section is picked, then the declaration goes in as an inline style and back as a class
  useAutoplay(root, [["[data-pick]", 2200], ["인라인 style", 2800], ["className", 2800]], { first: 600 });

  // a window moved to another screen changes the ratio: read again
  useEffect(() => {
    const again = () => setRound((n) => n + 1);
    window.addEventListener("resize", again);
    return () => window.removeEventListener("resize", again);
  }, []);

  useLayoutEffect(() => {
    const scale = snapScale(base.current);
    setHere(Math.abs(scale - 1) < 0.05 ? 0 : Math.abs(scale - 2) < 0.05 ? 1 : -1);
    // laid out at CSS zoom k / scale, the copy is snapped as on a screen whose ratio is k
    SCREENS.forEach((sc, i) => probes.current[i]?.style.setProperty("zoom", String(sc.k / scale)));
    setVals(probes.current.map((p) => (p ? getComputedStyle(p).borderBottomWidth : "")));
  }, [mode, round]);

  const line = mode === "class" ? { className: s.line05 } : { style: { borderBottom: `0.5px solid ${LINE}` } };
  return (
    <div className={s.card} ref={root} data-stage="">
      <div className={s.head}>
        <b className={s.title}>개발자 도구로 본 구분선</b>
        <div className={s.seg} role="group" aria-label="선언을 넣는 방법">
          <button type="button" aria-pressed={mode === "class"} onClick={() => setMode("class")}>className</button>
          <button type="button" aria-pressed={mode === "inline"} onClick={() => setMode("inline")}>인라인 style</button>
        </div>
      </div>
      <div className={s.inspect}>
        <div className={s.page}>
          <p className={s.pageHead}>회원 상세</p>
          <button
            type="button"
            data-pick=""
            className={`${s.section} ${line.className ?? ""}`}
            style={line.style}
            aria-pressed={picked}
            aria-label="수강권 정보 영역 선택"
            onClick={() => setPicked(true)}
          >
            <b>수강권 정보</b>
            <span><em>필라테스 10회권</em><em>잔여 7회</em></span>
            <span><em>이용 지점</em><em>강남점</em></span>
            <i className={s.hl} aria-hidden="true" />
          </button>
          <div className={s.section}>
            <b>결제 내역</b>
            <span><em>카드</em><em>일시불</em></span>
          </div>
        </div>
        <div className={s.tools} data-on={picked || undefined}>
          <p className={s.tab}>Elements</p>
          <pre className={s.dom}>
            <code className={s.domSel}><Held show={DOM[mode]} all={[DOM.class, DOM.inline]} /></code>
          </pre>
          <p className={s.tab}>Styles</p>
          <div className={s.hold}>
            {(["class", "inline"] as Mode[]).map((m) => (
              <pre key={m} className={s.rule} aria-hidden={!picked || m !== mode || undefined} data-show={(picked && m === mode) || undefined}>
                <Rule lines={STYLES[m]} />
              </pre>
            ))}
            <p className={s.empty} data-show={!picked || undefined}>왼쪽에서 구분선이 있는 영역을 고르면 선언이 나와요.</p>
          </div>
          <p className={s.tab}>Computed</p>
          <div className={s.comp} aria-live="polite">
            <p className={s.compProp}>border-bottom-width</p>
            {SCREENS.map((sc, i) => (
              <p key={sc.k} className={s.compRow} data-main={i === 0 || undefined}>
                <span>{sc.label}{here === i && <small>지금 이 화면</small>}</span>
                <b key={`${mode}-${round}-${picked}`} data-show={picked || undefined}>{picked ? vals[i] : "0.5px"}</b>
              </p>
            ))}
          </div>
        </div>
      </div>
      <p className={s.note}>
        Styles 탭은 Tailwind 가 만드는 규칙을 옮겨 적었어요. Computed 값은 같은 선언을 넣은 요소를 기기 픽셀 비율 1 과 2 인 화면처럼 배치해(CSS zoom)
        보고 계신 브라우저가 계산한 값이에요.
      </p>
      <div className={s.probes} aria-hidden="true">
        <div ref={base} className={s.line025} />
        {SCREENS.map((sc, i) => (
          <div key={sc.k} ref={(el) => { probes.current[i] = el; }} className={line.className} style={line.style} />
        ))}
      </div>
    </div>
  );
}

/* ---- the three lines in device pixels ---- */

/** the lighter colour of the proposal row: #676879 half over white, about what the box-shadow paints at 100% (Chrome read
 *  #B3B3BC); chosen for the demo, the career description names no colour */
const LIGHT = "#B3B4BC";
const WAYS = [
  { key: "border", name: "border 0.5px", role: "기획서 값, 되돌린 코드", code: "border-b-[0.5px]", css: `border-bottom:0.5px solid ${LINE}` },
  { key: "shadow", name: "box-shadow 0.5px", role: "지운 코드", code: "shadow-[0_0.5px_0_#676879]", css: `box-shadow:0 0.5px 0 ${LINE}` },
  { key: "light", name: "1px 에 옅은 색", role: "제안, 색은 데모용", code: `border-b border-[${LIGHT}]`, css: `border-bottom:1px solid ${LIGHT}` },
];
const ZOOMS = [1, 1.25, 1.5, 2];
/** canvas size in device pixels, and the height of the box above the line (CSS px at zoom 1) */
const W = 36, H = 11, BOX = 4;

type Read = { rows: number; hex: string };

function svgFor(css: string, k: number) {
  const box = `<div style="height:${BOX}px;background:#fff;${css}"></div>`;
  const inner = `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${W}px;height:${H}px;margin:0;background:#fff;overflow:hidden"><div style="zoom:${k}">${box}</div></div>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${inner}</foreignObject></svg>`;
}

const hex2 = (v: number) => v.toString(16).padStart(2, "0");

/** The browser draws the line into the canvas; the middle column is read back (null where the canvas cannot be read). */
function draw(c: HTMLCanvasElement, css: string, k: number): Promise<Read | null> {
  return new Promise((done) => {
    const ctx = c.getContext("2d");
    if (!ctx) return done(null);
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, 0, 0);
      try {
        const d = ctx.getImageData(W >> 1, 0, 1, H).data;
        let rows = 0, dark = 766, hex = "";
        for (let y = 0; y < H; y++) {
          const r = d[y * 4], g = d[y * 4 + 1], b = d[y * 4 + 2];
          if (r + g + b >= 750) continue;
          rows++;
          if (r + g + b < dark) { dark = r + g + b; hex = `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase(); }
        }
        done({ rows, hex });
      } catch {
        done(null);
      }
    };
    img.onerror = () => done(null);
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgFor(css, k));
  });
}

const READS = ["기기 픽셀 1줄, #676879", "기기 픽셀 2줄, #676879"];

export function PixelLines() {
  const reduce = useRef(still()).current;
  const [z, setZ] = useState(reduce ? ZOOMS.length - 1 : 0);
  const [reads, setReads] = useState<(Read | null)[]>(WAYS.map(() => null));
  const cans = useRef<(HTMLCanvasElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  // plays by itself: 100% first, then the browser zoom goes up to 200%, where a retina screen draws the same pixels
  useAutoplay(root, [["100%", 1800], ["125%", 2200], ["150%", 2200], ["200%", 3000]], { first: 600 });

  useEffect(() => {
    let live = true;
    Promise.all(WAYS.map((w, i) => {
      const c = cans.current[i];
      return c ? draw(c, w.css, ZOOMS[z]) : Promise.resolve(null);
    })).then((r) => { if (live) setReads(r); });
    return () => { live = false; };
  }, [z]);

  return (
    <div className={s.card} ref={root} data-stage="">
      <div className={s.head}>
        <b className={s.title}>기기 픽셀로 본 구분선</b>
        <div className={s.seg} role="group" aria-label="브라우저 배율">
          {ZOOMS.map((k, i) => (
            <button key={k} type="button" aria-pressed={z === i} onClick={() => setZ(i)}>{Math.round(k * 100)}%</button>
          ))}
        </div>
      </div>
      <div className={s.lines} data-stage="">
        {WAYS.map((w, i) => {
          const r = reads[i];
          const text = r ? `기기 픽셀 ${r.rows}줄, ${r.hex}` : "";
          return (
            <div key={w.key} className={s.lineRow} data-way={w.key}>
              <div className={s.lineLabel}>
                <b>{w.name}</b>
                <span>{w.role}</span>
                <code>{w.code}</code>
              </div>
              <div className={s.pxBox}>
                <canvas ref={(el) => { cans.current[i] = el; }} width={W} height={H} className={s.px} role="img" aria-label={`${w.name}, 배율 ${Math.round(ZOOMS[z] * 100)}%, ${text}`} />
                <i className={s.grid} aria-hidden="true" />
              </div>
              <p className={s.read}>
                <i className={s.swatch} style={{ background: r ? r.hex : "transparent" }} aria-hidden="true" />
                <Held show={text} all={[...READS, text]} className={s.readText} />
              </p>
            </div>
          );
        })}
      </div>
      <p className={s.note}>
        칸 하나가 보고 계신 브라우저가 칠한 기기 픽셀 하나예요. 100% 는 일반 모니터에서 보는 픽셀이고, 200% 는 레티나 화면에서 100% 로 볼 때와 같은
        픽셀이에요.
      </p>
    </div>
  );
}
