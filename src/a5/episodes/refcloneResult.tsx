// The two prototypes that ref-clone run produced, shown live: the guest web app (public/refclone/checkin.html)
// and the staff console (public/refclone/console.html). Both are the user's own files with the client's names,
// the payment provider's name and the order ids replaced (the build scripts are kept outside the repo).
// Screen and state ids are the prototypes' own; the notes only say what the code does.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { reveal, tap, TAP_MS, useAutoplay, type AutoStep } from "../case/motion";
import type { CSSProperties } from "react";
import r from "./refcloneResult.module.css";

// each prototype document is parsed on this page's own thread, and a parse that starts while the page is scrolling shows
// as a stutter. So a document starts loading only once the page has been still for a moment
let lastScroll = 0;
if (typeof window !== "undefined") window.addEventListener("scroll", () => { lastScroll = performance.now(); }, { passive: true });
function whenStill(fn: () => void, quiet = 260) {
  let t = 0;
  const check = () => {
    const left = quiet - (performance.now() - lastScroll);
    if (left > 0) t = window.setTimeout(check, left + 20);
    else fn();
  };
  check();
  return () => window.clearTimeout(t);
}

function useSeen(ref: { current: Element | null }) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}

/** true while at least `threshold` of the element is on screen (the demo only plays by itself while it can be watched) */
function useInView(ref: { current: Element | null }, threshold = 0.5) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver((es) => setOn(es[es.length - 1].isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return on;
}

const Chev = ({ left }: { left?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={left ? "M12 5 7 10l5 5" : "m8 5 5 5-5 5"} />
  </svg>
);

/* ---------------------------------------------------------------- guest web app ---------------------------------------------------------------- */

type Screen = { n: string; scr: string; name: string; note: string; first: string; states: [string, string][] };
const SCREENS: Screen[] = [
  { n: "1.1", scr: "lookup", name: "예약 조회", first: "lookup", note: "휴대폰 번호는 입력하는 중에 하이픈이 들어가요. 오른쪽 위에서 언어를 바꿀 수 있어요.",
    states: [["lookup", "입력한 상태"], ["lookup-loading", "조회 중"], ["lookup-error", "정보가 맞지 않을 때"], ["lookup-empty", "빈 상태"], ["lookup-invalid", "형식 오류로 조회"], ["lookup-lang", "언어 선택"], ["lookup-zh", "중국어"]] },
  { n: "1.2", scr: "terms", name: "예약 확인과 약관", first: "terms", note: "필수 약관 없이 다음을 누른 상태와 약관 전문 시트가 따로 있어요.",
    states: [["terms", "처음 들어온 상태"], ["terms-error", "동의 없이 다음"], ["terms-sheet", "약관 전문"], ["terms-agreed", "필수 약관 동의"]] },
  { n: "1.3", scr: "guest", name: "묵는 분 확인", first: "guest-other", note: "다른 분이 묵으면 이름과 휴대폰 번호를 받아요. 오류는 입력하는 중이 아니라 칸을 벗어난 뒤에 나와요.",
    states: [["guest-other", "다른 분, 입력한 상태"], ["guest", "예약한 분이 묵어요"], ["guest-other-empty", "다른 분, 빈 칸"], ["guest-error", "형식 오류"], ["guest-return", "다시 들어왔을 때"]] },
  { n: "1.4", scr: "car", name: "차량 등록", first: "car", note: "차량은 5대까지 등록할 수 있어요. 차를 가져오지 않았으면 체크 하나로 넘어가요.",
    states: [["car", "두 대 입력"], ["car-empty", "빈 칸 세 개"], ["car-error", "번호 형식 오류"], ["car-none", "차를 가져오지 않았어요"]] },
  { n: "1.5", scr: "card", name: "보증카드", first: "card", note: "카드 등록창은 개발용 가짜 창이에요. 등록에 실패한 경우도 화면이 있어요.",
    states: [["card", "등록 안내"], ["card-pgsim", "카드 등록창"], ["card-fail", "등록 실패"]] },
  { n: "1.6", scr: "checkin", name: "입실", first: "checkin", note: "입실하기를 누르면 확인 창을 한 번 거쳐요.",
    states: [["checkin", "입실 준비"], ["checkin-toast", "카드 등록 직후"], ["checkin-confirm", "입실 확인 창"]] },
  { n: "1.7", scr: "key", name: "모바일키", first: "key", note: "도어락 비밀번호가 나오는 화면이에요. 숨기기를 누르면 가려져요.",
    states: [["key", "비밀번호 발급"], ["key-hidden", "비밀번호 숨김"]] },
  { n: "1.8", scr: "checkout", name: "체크아웃과 결제", first: "checkout", note: "퇴실 안내를 확인하고 결제 수단을 고른 뒤 결제해요. 결제에 실패한 경우도 화면이 있어요.",
    states: [["checkout", "남은 요금"], ["checkout-notice", "퇴실 안내"], ["checkout-method", "결제 수단"], ["checkout-pgsim", "결제창"], ["checkout-fail", "결제 실패"]] },
  { n: "1.9", scr: "done", name: "체크아웃 완료", first: "done", note: "결제가 끝나면 이 화면으로 넘어가요.",
    states: [["done", "완료"], ["done-toast", "결제 직후"]] },
  { n: "1.10", scr: "history", name: "이용 내역", first: "history", note: "결제한 내역을 다시 볼 수 있어요. 결제가 없을 때의 화면도 따로 있어요.",
    states: [["history", "퇴실 정산 뒤"], ["history-empty", "결제가 없을 때"]] },
  { n: "1.11", scr: "error", name: "오류", first: "err-link", note: "오류 화면은 키트에 없어서 키트의 토큰으로 새로 만들었어요.",
    states: [["err-link", "링크를 열 수 없어요"], ["err-mismatch", "정보가 맞지 않아요"], ["err-busy", "요청이 많아요"]] },
];
const THEMES = [
  { k: "navy", name: "네이비", c: "#1B2A4A" },
  { k: "kit", name: "키트 원색", c: "#235DFF" },
  { k: "mono", name: "모노", c: "#111111" },
];
const appSrc = (theme: string, id: string) => `/refclone/checkin.html?embed=1&theme=${theme}#${id}`;
const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
/** how much of a screen lies under the phone's bottom edge (0 while a sheet or a dialog covers it) */
const below = (w: Window | null | undefined, scr: string) => {
  try {
    const doc = w?.document;
    const box = doc?.querySelector<HTMLElement>(`.scr[data-scr="${scr}"] .scroll`);
    return !doc || !box || doc.querySelector(".sheet.on, .dialog.on") ? 0 : box.scrollHeight - box.clientHeight;
  } catch { return 0; }
};
/** a screen longer than the phone is read to its end while its state plays: down once the content has arrived, back up before the next state */
const pan = (w: Window | null | undefined, scr: string, ms: number) => {
  const to = (top: number) => { try { w?.document.querySelector<HTMLElement>(`.scr[data-scr="${scr}"] .scroll`)?.scrollTo({ top, behavior: "smooth" }); } catch { /* gone */ } };
  const a = window.setTimeout(() => to(below(w, scr)), 1200);
  const b = window.setTimeout(() => to(0), ms - 650);
  return () => { window.clearTimeout(a); window.clearTimeout(b); };
};
/** how long a state stays before the next one plays; the key screen needs its card to finish turning over */
const dwellOf = (id: string) => (id === "key" ? 4400 : 2600);
/* Played by itself, a state is reached the way a guest reaches it: the control that leads to it is pressed inside the phone
   first (a touch mark lands on it), then the state arrives. "real" presses go through the prototype itself, where the screen
   has to change between two presses (a box ticked, a sheet closed); the others are only shown, and the state follows. */
type Press = string | [string, "real"];
const TAPS: Record<string, Press[]> = {
  "lookup-loading": ["#lookup-btn"],
  "lookup-lang": ['.scr[data-scr="lookup"] .lang'],
  "lookup-zh": ['#sh-lang .opt[data-lang="zh"]'],
  "terms-error": [['.chk[data-term="1"]', "real"], "#terms-next"],
  "terms-sheet": ['.rowbtn[data-t="0"]'],
  "terms-agreed": [['[data-act="agreeterm"]', "real"], ['.chk[data-term="1"]', "real"]],
  guest: ['.tile[data-who="self"]'],
  "guest-other-empty": ['.tile[data-who="other"]'],
  "car-none": ["#nocar"],
  "card-pgsim": ['[data-act="pgsim-card"]'],
  "card-fail": ['[data-act="card-fail"]'],
  "checkin-confirm": ['[data-act="dlg"][data-d="dlg-checkin"]'],
  "key-hidden": ["#pintoggle"],
  "checkout-notice": ["#leavechk"],
  "checkout-method": [['[data-act="leaveok"]', "real"], "#paybtn"],
  "checkout-pgsim": ['.mrow[data-act="pgsim-pay"]'],
  "checkout-fail": ['[data-act="pay-fail"]'],
};
// this state presses its own button a moment after it arrives (the prototype fills the fields, then looks the booking up)
const AFTER: Record<string, string> = { "lookup-invalid": "#lookup-btn" };
// the button that leads on to the next screen, pressed before the strip moves on
const NEXT: Record<string, string> = {
  lookup: "#lookup-btn", terms: "#terms-next", guest: "#guest-next", car: "#car-next",
  checkin: '[data-act="docheckin"]', key: '.scr[data-scr="key"] [data-to="checkout"]', done: '.scr[data-scr="done"] [data-to="history"]',
};
const TAP_GAP = 640;
const shown = (w: Window | null | undefined, sel: string) => {
  try { return Array.from(w?.document.querySelectorAll<HTMLElement>(sel) ?? []).find((x) => x.getClientRects().length > 0 && !(x as HTMLButtonElement).disabled); } catch { return undefined; }
};
/** the presses of a list, one after another; `done` runs at the moment of the last one. Returns a way to call off what has not been pressed yet. */
const presses = (w: Window | null | undefined, list: Press[], done: () => void) => {
  let t = 0, off = () => {}, dead = false;
  const step = (i: number) => {
    if (dead) return;
    if (i >= list.length) { done(); return; }
    const p = list[i];
    const real = Array.isArray(p);
    const el = shown(w, real ? p[0] : p);
    if (!el) { step(i + 1); return; }
    const fire = () => {
      off = tap(el, () => {
        off = () => {};
        if (real) el.click();
        if (i === list.length - 1) done(); else t = window.setTimeout(() => step(i + 1), TAP_GAP - TAP_MS);
      }, 34);
    };
    if (reveal(el)) t = window.setTimeout(fire, 380); else fire();
  };
  step(0);
  return () => { dead = true; window.clearTimeout(t); off(); };
};
/* The prototype moves between screens with a push, and each screen has entry motion of its own (the step bar fills from the
   last step, the key card turns over, the result badge pops). In the strip every phone holds one screen, so that motion ran
   once at load, out of sight. When a phone opens, the prototype's own entry runs again (it replays on a route to the screen
   it is already on), and the rest of the screen's content rises in order. */
const OWN_ENTRY = new Set(["key", "done", "error"]);
const rise = (w: Window, scr: string, mode: "open" | "state" | "load") => {
  if (still()) return;
  try {
    const doc = w.document;
    const sc = doc.querySelector<HTMLElement>(`.scr[data-scr="${scr}"]`);
    if (!sc || OWN_ENTRY.has(scr)) return;
    if (doc.querySelector(".sheet.on, .dialog.on")) return; // a sheet or a dialog arrives with its own motion
    const empty = doc.getElementById("h-empty");
    if (scr === "history" && empty && !empty.hidden) return;
    const body = sc.querySelector<HTMLElement>(".scroll");
    const items = [...Array.from(body ? body.children : []), ...Array.from(sc.querySelectorAll(".bab > *"))] as HTMLElement[];
    const shown = items.filter((el) => el.offsetParent !== null);
    const out = mode === "open" ? 120 : mode === "state" ? 90 : 0; // what is on screen leaves first, so nothing blinks
    const gap = mode === "state" ? 30 : 55, dur = mode === "state" ? 300 : 460, y = mode === "state" ? 8 : 16;
    shown.forEach((el, i) => {
      const wait = out + i * gap, total = wait + dur;
      const frames: Keyframe[] = [
        { opacity: 0, transform: `translateY(${y}px)`, offset: wait / total, easing: OUT },
        { opacity: 1, transform: "none", offset: 1 },
      ];
      if (out) frames.unshift({ opacity: 1, transform: "none", offset: 0, easing: "ease-out" }, { opacity: 0, transform: "none", offset: out / total });
      else if (wait) frames.unshift({ opacity: 0, transform: `translateY(${y}px)`, offset: 0 });
      el.animate(frames, { duration: total });
    });
  } catch { /* not same-origin in some preview hosts */ }
};
const reroute = (w: Window | null | undefined, id: string, scr?: string, mode: "open" | "state" = "state") => {
  if (!w) return;
  try {
    const after = () => { if (scr) rise(w, scr, mode); };
    if (w.location.hash === "#" + id) { w.dispatchEvent(new HashChangeEvent("hashchange")); after(); }
    else { w.addEventListener("hashchange", after, { once: true }); w.location.hash = id; }
  } catch { /* the frame is still loading */ }
};

export function AppDemo() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frames = useRef<(HTMLIFrameElement | null)[]>([]);
  const boots = useRef<Record<string, string>>({});
  const seen = useSeen(root);
  const [cur, setCur] = useState(0);
  const [sel, setSel] = useState(() => SCREENS.map((s) => s.first));
  const [theme, setTheme] = useState("navy");
  const [geo, setGeo] = useState({ x: 0, step: 0, pw: 0, sw: 0 });
  const [z, setZ] = useState(0.74);
  const [live, setLive] = useState(() => SCREENS.map(() => false));
  const [ready, setReady] = useState<Record<string, boolean>>({});
  // playing by itself: the state whose time is running, whether the strip still walks on (until the demo is touched),
  // and the phone the visitor took over (its states stay where they were put)
  const [auto, setAuto] = useState<{ i: number; ms: number } | null>(null);
  const inView = useInView(stage);
  const tour = useRef(true);
  const halted = useRef(-1);
  const playT = useRef(0);
  const panStop = useRef<() => void>(() => {});
  const tapStop = useRef<() => void>(() => {});
  const arrived = useRef(""); // the state a press brought: its screen stays where the press was
  const chips = useRef<HTMLDivElement>(null);
  const curRef = useRef(cur);
  curRef.current = cur;
  const selRef = useRef(sel);
  selRef.current = sel;

  // where the strip sits: the open phone is centred, but the strip never leaves an empty side on a wide stage
  const measure = useCallback(() => {
    const el = stage.current;
    const first = el?.querySelector<HTMLElement>("[data-phone]");
    if (!el || !first || !first.parentElement) return;
    const gap = parseFloat(getComputedStyle(first.parentElement).columnGap) || 0;
    const pw = first.offsetWidth, sw = el.clientWidth, step = pw + gap;
    const tw = SCREENS.length * pw + (SCREENS.length - 1) * gap;
    const centre = sw / 2 - (cur * step + pw / 2);
    const pad = sw < 620 ? (sw - pw) / 2 : 40;
    const x = Math.round(Math.min(pad, Math.max(sw - pad - tw, centre)));
    setGeo((g) => (g.x === x && g.step === step && g.pw === pw && g.sw === sw ? g : { x, step, pw, sw }));
  }, [cur]);
  // phone size: the whole phone and its caption stay inside one window height (wide), or one phone fits the column (narrow)
  const fit = useCallback(() => {
    const el = stage.current;
    if (!el) return;
    const sw = el.clientWidth;
    const next = sw < 620 ? Math.min(0.7, (sw - 56) / 390) : Math.min(0.78, Math.max(0.66, (window.innerHeight - 280) / 808));
    setZ(Math.round(next * 100) / 100);
  }, []);
  useLayoutEffect(fit, [fit]);
  useLayoutEffect(measure, [measure, z]);
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => { fit(); measure(); });
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => { ro.disconnect(); window.removeEventListener("resize", fit); };
  }, [fit, measure]);

  // a phone loads its document the first time it comes near the stage, and keeps it. One phone at a time, the open one
  // first: every document is parsed on this page's own thread, and four or five starting together held the scroll still
  // for a moment just as the demo came on screen. (A document that never reports back is not waited for past 3s.)
  useEffect(() => {
    if (!seen || !geo.step) return;
    const near = (i: number) => { const left = geo.x + i * geo.step; return left < geo.sw + geo.step * 0.6 && left + geo.pw > -geo.step * 0.6; };
    const want = SCREENS.map((_, i) => i).filter((i) => !live[i] && near(i)).sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur))[0];
    if (want === undefined) return;
    const loading = live.some((v, i) => v && !ready[`${theme}:${i}`]);
    let stop = () => {};
    const t = window.setTimeout(() => { stop = whenStill(() => setLive((p) => p.map((v, i) => v || i === want))); }, !live.some(Boolean) ? 0 : loading ? 3000 : 140);
    return () => { window.clearTimeout(t); stop(); };
  }, [seen, geo, live, ready, theme, cur]);

  // the prototype moves between its own screens without touching the address, so watch which screen is on:
  // when the open phone walks to another screen, the strip follows and this phone goes back to its own
  const onLoad = (i: number, key: string) => {
    setReady((p) => ({ ...p, [key]: true }));
    const f = frames.current[i];
    try {
      const doc = f?.contentDocument;
      const w = f?.contentWindow as (Window & typeof globalThis) | null | undefined;
      if (w) {
        // some states put the caret in a field. Played without a press that would pull the page's focus into the frame
        // (and, on a phone, the zoom with it), so the prototype's own focus calls only go through right after a press inside it
        const proto = w.HTMLElement.prototype;
        const native = proto.focus;
        proto.focus = function (this: HTMLElement, o?: FocusOptions) {
          if ((w.navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation?.isActive) native.call(this, o);
        };
        // the prototype brings a field into view with scrollIntoView, which would scroll this page and the strip with it:
        // keep it to the screen's own scroll area
        w.Element.prototype.scrollIntoView = function (this: Element, arg?: boolean | ScrollIntoViewOptions) {
          const box = this.closest<HTMLElement>(".scroll");
          if (!box) return;
          const o = typeof arg === "object" ? arg : {};
          const a = this.getBoundingClientRect(), b = box.getBoundingClientRect();
          const by = o.block === "center" ? a.top - b.top - (b.height - a.height) / 2 : o.block === "nearest" ? (a.top < b.top ? a.top - b.top : a.bottom > b.bottom ? a.bottom - b.bottom : 0) : a.top - b.top;
          box.scrollTo({ top: box.scrollTop + by, behavior: o.behavior === "smooth" ? "smooth" : "auto" });
        };
        w.addEventListener("pointerdown", halt, true);
        w.addEventListener("keydown", halt, true);
      }
      if (i === curRef.current && f?.contentWindow) rise(f.contentWindow, SCREENS[i].scr, "load");
      if (!doc || typeof MutationObserver === "undefined") return;
      const mo = new MutationObserver(() => {
        if (curRef.current !== i) return;
        const on = doc.querySelectorAll<HTMLElement>(".scr.on");
        if (on.length !== 1) return;
        const j = SCREENS.findIndex((s) => s.scr === on[0].dataset.scr);
        if (j < 0 || j === i) return;
        setCur(j);
        window.setTimeout(() => { try { f?.contentWindow?.dispatchEvent(new HashChangeEvent("hashchange")); } catch { /* gone */ } }, 720);
      });
      doc.querySelectorAll(".scr").forEach((el) => mo.observe(el, { attributes: true, attributeFilter: ["class"] }));
    } catch { /* not same-origin in some preview hosts */ }
  };

  const halt = () => { tour.current = false; halted.current = curRef.current; window.clearTimeout(playT.current); panStop.current(); tapStop.current(); setAuto(null); };

  // a phone that opens starts from its first state and plays its screen again: the prototype's own entry, then the content
  // in order. The phone it left goes back to its first state once it has moved aside.
  const opened = useRef(cur);
  useEffect(() => {
    if (opened.current === cur) return;
    const prev = opened.current;
    opened.current = cur;
    halted.current = -1;
    setSel((p) => p.map((v, k) => (k === cur ? SCREENS[cur].first : k === prev ? SCREENS[prev].first : v)));
    const t = window.setTimeout(() => reroute(frames.current[cur]?.contentWindow, SCREENS[cur].first, SCREENS[cur].scr, "open"), 60);
    const t2 = window.setTimeout(() => reroute(frames.current[prev]?.contentWindow, SCREENS[prev].first), 640);
    return () => { window.clearTimeout(t); window.clearTimeout(t2); };
  }, [cur]);

  const pickState = (id: string, byItself = false, pressed = false) => {
    if (!byItself) halt();
    arrived.current = pressed ? id : "";
    setSel((p) => p.map((v, k) => (k === cur ? id : v)));
    const w = frames.current[cur]?.contentWindow;
    // after a press the prototype shows the change itself; otherwise the content leaves and rises again
    reroute(w, id, pressed ? undefined : SCREENS[cur].scr, "state");
    const late = byItself ? AFTER[id] : undefined;
    if (late) window.setTimeout(() => { tap(shown(w, late), undefined, 34); }, 350 - TAP_MS + 30);
  };

  // the open phone plays its states one after another, so the sheets, errors and toasts are seen without a press.
  // Untouched, the strip then walks on to the next phone; on the last one, or once the visitor has moved the strip, it rests on the first state.
  const loaded = !!ready[`${theme}:${cur}`];
  useEffect(() => {
    window.clearTimeout(playT.current);
    if (still() || !inView || !loaded || halted.current === cur) { setAuto(null); return; }
    const list = SCREENS[cur].states;
    const at = Math.max(0, list.findIndex(([id]) => id === sel[cur]));
    const w = frames.current[cur]?.contentWindow;
    const scr = SCREENS[cur].scr;
    const next = at < list.length - 1 ? list[at + 1][0] : null;
    const walk = !next && tour.current && cur < SCREENS.length - 1;
    // what gets pressed before this state gives way: the control that leads to the next state, or the button to the next screen
    const taps: Press[] = next ? TAPS[next] ?? [] : walk && NEXT[scr] ? [NEXT[scr]] : [];
    const lead = taps.length * TAP_GAP;
    const long = arrived.current !== list[at][0] && below(w, scr) > 24;
    const ms = dwellOf(list[at][0]) + (long ? 1500 : 0) + lead;
    if (long) panStop.current = pan(w, scr, ms - lead);
    setAuto({ i: at, ms });
    const go = () => {
      if (next) return pickState(next, true, taps.length > 0);
      if (walk) return setCur(cur + 1);
      halted.current = cur;
      setAuto(null);
      if (list.length > 1) pickState(list[0][0], true);
    };
    playT.current = window.setTimeout(() => { tapStop.current = presses(w, taps, go); }, ms - lead);
    return () => { window.clearTimeout(playT.current); panStop.current(); tapStop.current(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, sel, inView, loaded]);
  // on a narrow screen the states sit in one scrolling row: the one that is playing stays in view
  useEffect(() => {
    const row = chips.current;
    const b = auto && row ? (row.children[auto.i] as HTMLElement | undefined) : undefined;
    if (!row || !b || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: Math.max(0, b.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft - 16), behavior: "smooth" });
  }, [auto, cur]);
  const paint = (k: string) => { if (k !== theme) { boots.current = {}; setTheme(k); } };
  const s = SCREENS[cur];
  const brand = THEMES.find((t) => t.k === theme)?.c;

  return (
    <div className={r.app} ref={root} data-seen={seen || undefined} onPointerDownCapture={() => { tour.current = false; }} onKeyDownCapture={() => { tour.current = false; }} style={{ ["--brand" as string]: brand, ["--z" as string]: z } as CSSProperties}>
      <div className={r.stage} ref={stage} onScroll={(ev) => { ev.currentTarget.scrollLeft = 0; ev.currentTarget.scrollTop = 0; }}>
        <div className={r.track} data-ready={geo.step ? "" : undefined} style={{ ["--x" as string]: `${geo.x}px` } as CSSProperties}>
          {SCREENS.map((x, i) => {
            const key = `${theme}:${i}`;
            const src = live[i] ? (boots.current[key] ?? (boots.current[key] = appSrc(theme, sel[i]))) : null;
            return (
              <div className={r.phone} key={x.n} data-phone="" data-on={i === cur || undefined} style={{ ["--k" as string]: Math.max(0, i - cur) } as CSSProperties}>
                <div className={r.ghost} aria-hidden="true"><i /><b /><b /><b /></div>
                {src && (
                  <iframe ref={(el) => { frames.current[i] = el; }} key={key} className={r.frame} src={src} title={`${x.n} ${x.name}`} data-ready={ready[key] || undefined}
                    tabIndex={i === cur ? 0 : -1} inert={i !== cur || !ready[key]} onLoad={() => onLoad(i, key)} />
                )}
                {i !== cur && <button type="button" className={r.cover} aria-label={`${x.n} ${x.name} 보기`} onClick={() => setCur(i)} />}
              </div>
            );
          })}
        </div>
      </div>

      <div className={r.rail} role="tablist" aria-label="화면">
        {SCREENS.map((x, i) => (
          <button type="button" key={x.n} role="tab" aria-selected={i === cur} aria-label={`${x.n} ${x.name}`} title={`${x.n} ${x.name}`} data-past={i <= cur || undefined} onClick={() => setCur(i)}><i /></button>
        ))}
      </div>

      <div className={r.cap}>
        <div className={r.capText} key={cur}>
          <strong><span>{s.n}</span>{s.name}</strong>
          <p>{s.note}</p>
        </div>
        <div className={r.nav}>
          <button type="button" aria-label="이전 화면" disabled={cur === 0} onClick={() => setCur((c) => Math.max(0, c - 1))}><Chev left /></button>
          <span>{cur + 1} / {SCREENS.length}</span>
          <button type="button" aria-label="다음 화면" disabled={cur === SCREENS.length - 1} onClick={() => setCur((c) => Math.min(SCREENS.length - 1, c + 1))}><Chev /></button>
        </div>
        <div className={r.chips} key={`c${cur}`} ref={chips}>
          {s.states.map(([id, label], i) => (
            <button type="button" key={id} aria-pressed={sel[cur] === id} data-auto={auto?.i === i || undefined} style={{ ["--i" as string]: i, ["--ms" as string]: `${auto?.ms ?? 0}ms` } as CSSProperties} onClick={() => pickState(id)}>{label}</button>
          ))}
        </div>
        <div className={r.themes} role="radiogroup" aria-label="색 테마">
          {THEMES.map((t) => (
            <button type="button" key={t.k} role="radio" aria-checked={theme === t.k} aria-label={t.name} onClick={() => paint(t.k)}>
              <i style={{ background: t.c }} /><span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- staff console ---------------------------------------------------------------- */

const TABS = [
  { hash: "/", name: "오늘 현황", note: "입실, 투숙, 체크아웃, 확인 필요 건수를 결제 데이터 한 곳에서 계산해요. 다른 화면의 숫자와 어긋나지 않아요." },
  { hash: "/reservations/103", name: "결제관리", note: "목록에서 고객을 누르면 상세가 바뀌어요. 진행 단계 표시는 앞 고객의 상태에서 이어서 움직여요." },
  { hash: "/reservations/103/charge", name: "추가 요금 청구", note: "항목을 고르고 금액을 넣으면 공급가, 부가세, 합계가 바로 바뀌어요. 필수 값이 차기 전에는 청구하기가 눌리지 않아요." },
  { hash: "/payments", name: "결제 내역", note: "필터는 필드, 조건, 값이 한 칩으로 쌓여요. 행 높이는 좁게, 기본, 넓게 가운데 고를 수 있어요." },
  { hash: "/staff", name: "직원 계정", note: "잠금 풀기, 사용 중지, 비밀번호 초기화는 확인 창을 한 번 거쳐요." },
  { hash: "/terms", name: "약관", note: "행 왼쪽 손잡이를 끌어 순서를 바꿔요. 키보드로도 집어서 옮길 수 있어요." },
];
const tabOf = (hash: string) => {
  const p = hash.replace(/^#/, "").split("?")[0] || "/";
  if (p === "/") return 0;
  if (/^\/reservations\/[^/]+\/charge/.test(p)) return 2;
  if (p.startsWith("/reservations")) return 1;
  if (p.startsWith("/payments")) return 3;
  if (p.startsWith("/staff")) return 4;
  if (p.startsWith("/terms")) return 5;
  return -1;
};
const CON_W = 1280, CON_H = 720;

export function ConsoleDemo() {
  const root = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const tabsEl = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const seen = useSeen(root);
  const [tab, setTab] = useState(0);
  const [zoom, setZoom] = useState<number | null | undefined>(undefined); // null: narrow, the console's own mobile layout at true size
  const [ready, setReady] = useState(false);
  const [load, setLoad] = useState(false);
  useEffect(() => { if (!seen || load) return; return whenStill(() => setLoad(true)); }, [seen, load]);

  useLayoutEffect(() => {
    const el = win.current;
    if (!el) return;
    const fit = () => { const w = el.clientWidth; setZoom(w >= 700 ? Math.min(1, w / CON_W) : null); };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const go = (i: number) => {
    setTab(i);
    try { const w = frame.current?.contentWindow; if (w) w.location.hash = TABS[i].hash; } catch { /* still loading */ }
    // only the tab row scrolls: scrollIntoView would move the page too when the row is off screen
    const row = tabsEl.current, b = row?.querySelectorAll<HTMLElement>("button")[i];
    if (row && b && row.scrollWidth > row.clientWidth) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  };
  // moving around inside the console (its own sidebar) moves the tab here too
  const onLoad = () => {
    setReady(true);
    try {
      const w = frame.current?.contentWindow;
      if (w) {
        w.addEventListener("hashchange", () => setTab(tabOf(w.location.hash)));
        w.addEventListener("pointerdown", () => { halt.current(); undoTap.current(); }, true);
        w.addEventListener("keydown", () => { halt.current(); undoTap.current(); }, true);
      }
    } catch { /* not same-origin in some preview hosts */ }
  };

  // a press inside the console: the first of the given controls that is on screen and can be pressed (a touch mark lands on it, then it is clicked)
  const undoTap = useRef<() => void>(() => {});
  const inside = (...sels: string[]) => () => {
    try {
      const doc = frame.current?.contentDocument;
      for (const sel of sels) {
        const el = doc && Array.from(doc.querySelectorAll<HTMLElement>(sel)).find((x) => x.getClientRects().length > 0 && !(x as HTMLButtonElement).disabled);
        if (!el) continue;
        const fire = () => { undoTap.current = tap(el, () => el.click(), 30); };
        if (reveal(el)) window.setTimeout(fire, 380); else fire();
        return;
      }
    } catch { /* not same-origin in some preview hosts */ }
  };
  const onTab = (i: number) => () => { try { if (tabOf(frame.current?.contentWindow?.location.hash ?? "") !== i) go(i); } catch { /* still loading */ } };
  // the other guest. On a phone the opened guest covers the list, so the way back to the list is pressed first
  const otherGuest = () => {
    const guest = inside('li.qi[data-v="/reservations/103"]');
    let back: HTMLElement | undefined;
    try { back = Array.from(frame.current?.contentDocument?.querySelectorAll<HTMLElement>("a.backlist") ?? []).find((x) => x.getClientRects().length > 0); } catch { /* not same-origin in some preview hosts */ }
    if (!back) return guest();
    const el = back;
    reveal(el);
    const undo = tap(el, () => el.click(), 30);
    const t = window.setTimeout(guest, 1100);
    undoTap.current = () => { undo(); window.clearTimeout(t); };
  };
  // plays by itself while on screen, the way a member of staff would use it: a guest opened from today's list, another guest,
  // an extra charge ticked and counted up, the payments sorted and their rows made denser, a staff account confirmed, a term switched.
  // A press on a tab or inside the console takes over
  const halt = useAutoplay(root, [
    [() => (ready ? undefined : false), 0],
    [inside('tr.click[data-act="nav"]', 'li.mc[data-act="nav"]'), 2400],
    [onTab(1), 400],
    [otherGuest, 2600],
    [inside('.btn.accent[data-act="nav"]'), 1900],
    [onTab(2), 500],
    // (the item stays ticked once it is: from the second round on only its count goes up and comes back to one)
    [inside('button.cb[data-act="citem"][data-v="2"][aria-checked="false"]', '[data-act="qty"][data-k="2"][data-v="1"]'), 1700],
    [inside('[data-act="qty"][data-k="2"][data-v="1"]'), 1700],
    [inside('[data-act="qty"][data-k="2"][data-v="-1"]'), 1500],
    [inside('[data-act="qty"][data-k="2"][data-v="-1"]'), 1300],
    [TABS[3].name, 2000],
    [inside('th[data-act="sort"][data-v="amt"]'), 1900],
    [inside('[data-act="densmenu"]'), 1100],
    [inside('[data-act="densset"][aria-selected="false"]'), 2300],
    [TABS[4].name, 2000],
    [inside('[data-act="dlg"][data-k="unlock"]', '[data-act="dlg"][data-k="reset"]'), 1700],
    [inside('[data-act="doStaff"]'), 2500],
    [TABS[5].name, 2000],
    [inside('[data-act="termsw"][data-v="3"]'), 2300],
    [TABS[0].name, 2600],
  ] as AutoStep[], { first: 2600 });
  const native = zoom === null;
  return (
    <div className={r.con} ref={root} data-seen={seen || undefined} onPointerDownCapture={() => undoTap.current()}>
      <div className={r.tabs} ref={tabsEl} role="tablist" aria-label="콘솔 화면">
        {TABS.map((t, i) => (
          <button type="button" key={t.hash} role="tab" aria-selected={i === tab} onClick={() => go(i)}>{t.name}</button>
        ))}
      </div>
      <p className={r.cnote} key={tab}>{tab < 0 ? "사이드바의 다른 화면도 그대로 동작해요." : TABS[tab].note}</p>
      <div className={r.win} ref={win} data-native={native || undefined}>
        {load && zoom !== undefined && (
          <iframe ref={frame} className={r.cframe} src="/refclone/console.html#/" title="호텔 셀프 체크인 관리자 콘솔 프로토타입" data-ready={ready || undefined} onLoad={onLoad}
            style={native ? undefined : ({ width: CON_W, height: CON_H, zoom } as CSSProperties)} />
        )}
      </div>
    </div>
  );
}
