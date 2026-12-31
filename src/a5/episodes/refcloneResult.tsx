// The two prototypes that ref-clone run produced, shown live: the guest web app (public/refclone/checkin.html)
// and the staff console (public/refclone/console.html). Both are the user's own files with the client's names,
// the payment provider's name and the order ids replaced (the build scripts are kept outside the repo).
// Screen and state ids are the prototypes' own; the notes only say what the code does.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import r from "./refcloneResult.module.css";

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

const Chev = ({ left }: { left?: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={left ? "M12 5 7 10l5 5" : "m8 5 5 5-5 5"} />
  </svg>
);

/* ---------------------------------------------------------------- guest web app ---------------------------------------------------------------- */

type Screen = { n: string; scr: string; name: string; note: string; first: string; states: [string, string][] };
const SCREENS: Screen[] = [
  { n: "1.1", scr: "lookup", name: "예약 조회", first: "lookup", note: "휴대폰 번호는 입력하는 중에 하이픈이 들어가요. 오른쪽 위에서 언어를 바꿀 수 있어요.",
    states: [["lookup", "입력한 상태"], ["lookup-empty", "빈 상태"], ["lookup-invalid", "형식 오류로 조회"], ["lookup-error", "정보가 맞지 않을 때"], ["lookup-loading", "조회 중"], ["lookup-lang", "언어 선택"], ["lookup-zh", "중국어"]] },
  { n: "1.2", scr: "terms", name: "예약 확인과 약관", first: "terms", note: "필수 약관 없이 다음을 누른 상태와 약관 전문 시트가 따로 있어요.",
    states: [["terms", "처음 들어온 상태"], ["terms-agreed", "필수 약관 동의"], ["terms-error", "동의 없이 다음"], ["terms-sheet", "약관 전문"]] },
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
const reroute = (w: Window | null | undefined, id: string) => {
  if (!w) return;
  try {
    if (w.location.hash === "#" + id) w.dispatchEvent(new HashChangeEvent("hashchange"));
    else w.location.hash = id;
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

  // a phone loads its document the first time it comes near the stage, and keeps it
  useEffect(() => {
    if (!seen || !geo.step) return;
    setLive((prev) => {
      let changed = false;
      const next = prev.map((v, i) => {
        if (v) return v;
        const left = geo.x + i * geo.step;
        const near = left < geo.sw + geo.step * 0.6 && left + geo.pw > -geo.step * 0.6;
        if (near) changed = true;
        return near;
      });
      return changed ? next : prev;
    });
  }, [seen, geo]);

  // the prototype moves between its own screens without touching the address, so watch which screen is on:
  // when the open phone walks to another screen, the strip follows and this phone goes back to its own
  const onLoad = (i: number, key: string) => {
    setReady((p) => ({ ...p, [key]: true }));
    const f = frames.current[i];
    try {
      const doc = f?.contentDocument;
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

  const pickState = (id: string) => {
    setSel((p) => p.map((v, k) => (k === cur ? id : v)));
    reroute(frames.current[cur]?.contentWindow, id);
  };
  const paint = (k: string) => { if (k !== theme) { boots.current = {}; setTheme(k); } };
  const s = SCREENS[cur];
  const brand = THEMES.find((t) => t.k === theme)?.c;

  return (
    <div className={r.app} ref={root} data-seen={seen || undefined} style={{ ["--brand" as string]: brand, ["--z" as string]: z } as CSSProperties}>
      <div className={r.stage} ref={stage}>
        <div className={r.track} data-ready={geo.step ? "" : undefined} style={{ ["--x" as string]: `${geo.x}px` } as CSSProperties}>
          {SCREENS.map((x, i) => {
            const key = `${theme}:${i}`;
            const src = live[i] ? (boots.current[key] ?? (boots.current[key] = appSrc(theme, sel[i]))) : null;
            return (
              <div className={r.phone} key={x.n} data-phone="" data-on={i === cur || undefined} style={{ ["--k" as string]: Math.max(0, i - cur) } as CSSProperties}>
                <div className={r.ghost} aria-hidden="true"><i /><b /><b /><b /></div>
                {src && (
                  <iframe ref={(el) => { frames.current[i] = el; }} key={key} className={r.frame} src={src} title={`${x.n} ${x.name}`} data-ready={ready[key] || undefined}
                    tabIndex={i === cur ? 0 : -1} onLoad={() => onLoad(i, key)} />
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
        <div className={r.chips} key={`c${cur}`}>
          {s.states.map(([id, label], i) => (
            <button type="button" key={id} aria-pressed={sel[cur] === id} style={{ ["--i" as string]: i } as CSSProperties} onClick={() => pickState(id)}>{label}</button>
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
  const [ind, setInd] = useState({ l: 0, w: 0 });
  const [ready, setReady] = useState(false);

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

  const place = useCallback(() => {
    const b = tabsEl.current?.querySelectorAll<HTMLElement>("button")[tab];
    if (b) setInd({ l: b.offsetLeft, w: b.offsetWidth });
  }, [tab]);
  useLayoutEffect(place, [place]);
  useEffect(() => {
    const el = tabsEl.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [place]);

  const go = (i: number) => {
    setTab(i);
    try { const w = frame.current?.contentWindow; if (w) w.location.hash = TABS[i].hash; } catch { /* still loading */ }
    tabsEl.current?.querySelectorAll<HTMLElement>("button")[i]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  // moving around inside the console (its own sidebar) moves the tab here too
  const onLoad = () => {
    setReady(true);
    try {
      const w = frame.current?.contentWindow;
      if (w) w.addEventListener("hashchange", () => setTab(tabOf(w.location.hash)));
    } catch { /* not same-origin in some preview hosts */ }
  };

  const native = zoom === null;
  return (
    <div className={r.con} ref={root} data-seen={seen || undefined}>
      <div className={r.tabs} ref={tabsEl} role="tablist" aria-label="콘솔 화면">
        <i className={r.ind} style={{ left: ind.l, width: ind.w, opacity: tab < 0 || !ind.w ? 0 : 1 }} aria-hidden="true" />
        {TABS.map((t, i) => (
          <button type="button" key={t.hash} role="tab" aria-selected={i === tab} onClick={() => go(i)}>{t.name}</button>
        ))}
      </div>
      <p className={r.cnote} key={tab}>{tab < 0 ? "사이드바의 다른 화면도 그대로 동작해요." : TABS[tab].note}</p>
      <div className={r.win} ref={win} data-native={native || undefined}>
        {seen && zoom !== undefined && (
          <iframe ref={frame} className={r.cframe} src="/refclone/console.html#/" title="호텔 셀프 체크인 관리자 콘솔 프로토타입" data-ready={ready || undefined} onLoad={onLoad}
            style={native ? undefined : ({ width: CON_W, height: CON_H, zoom } as CSSProperties)} />
        )}
      </div>
    </div>
  );
}
