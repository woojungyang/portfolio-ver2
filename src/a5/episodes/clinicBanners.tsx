// BannerDemo (clinic case, act 4): the background images the browser downloads when the clinic-guide page opens, at
// 1440px and at 390px. Only clinic.tsx imports this file.
// Facts (first clinic repository, read-only): src/app/clinic/page.tsx draws five full-width backgrounds as CSS backgrounds
// whose file is chosen by `[background-image:var(--hero-mobile)] md:[background-image:var(--hero-desktop)]` (VisualSection.tsx
// for the top banner, CheckListSection for the three checklists, the highlight banner with url(...) in the class). md is
// Tailwind 4's 48rem = 768px. A browser downloads only the background image that applies, so a phone never asks for the
// desktop file. Backgrounds do not go through next/image: the PNG is sent as it is.
// Byte sizes are fs.statSync of public/assets/... in that repository; KB = bytes / 1024, rounded.
//   main-banner/clinic-mo.png 314423 | main-banner/clinic.png 4316168
//   clinic/clinic-check-bg-mo.png 137928 | clinic/clinic-check-bg.png 917254
//   clinic/precocious-check-bg-mo.png 167954 | clinic/precocious-check-bg.png 1385198
//   clinic/obesity-check-bg-mo.png 148568 | clinic/obesity-check-bg.png 839903
//   clinic/highlight-banner-bg-mo.png 64657 | clinic/highlight-banner-bg.png 158399
//   totals: mobile 833530 (814KB), desktop 7616922 (7,438KB)
import { useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./clinicBanners.module.css";

type Dev = "pc" | "mo";
type Row = { label: string; mo: [string, number]; pc: [string, number] };
const ROWS: Row[] = [
  { label: "맨 위 배너", mo: ["clinic-mo.png", 314423], pc: ["clinic.png", 4316168] },
  { label: "성장 클리닉 체크리스트 배경", mo: ["clinic-check-bg-mo.png", 137928], pc: ["clinic-check-bg.png", 917254] },
  { label: "성조숙증 체크리스트 배경", mo: ["precocious-check-bg-mo.png", 167954], pc: ["precocious-check-bg.png", 1385198] },
  { label: "소아비만 체크리스트 배경", mo: ["obesity-check-bg-mo.png", 148568], pc: ["obesity-check-bg.png", 839903] },
  { label: "강조 배너 배경", mo: ["highlight-banner-bg-mo.png", 64657], pc: ["highlight-banner-bg.png", 158399] },
];
const MAX = Math.max(...ROWS.map((r) => r.pc[1]));
const kb = (b: number) => `${Math.round(b / 1024).toLocaleString("ko-KR")}KB`;
const TOTAL: Record<Dev, number> = {
  mo: ROWS.reduce((n, r) => n + r.mo[1], 0),
  pc: ROWS.reduce((n, r) => n + r.pc[1], 0),
};
const WIDTH: Record<Dev, string> = { pc: "1440px", mo: "390px" };
const WHY: Record<Dev, string> = { pc: "768px 이상이라 PC 파일", mo: "768px 보다 좁아서 모바일 파일" };

/* with reduced motion nothing plays: the demo rests on the phone, the state the section is about */
const still = () => typeof window === "undefined" || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function BannerDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [dev, setDev] = useState<Dev>(() => (still() ? "mo" : "pc"));
  const mo = dev === "mo";

  // plays by itself: the phone's files, then back to the desktop's
  useAutoplay(root, [
    ['[data-dev="mo"]', 3800],
    ['[data-dev="pc"]', 2800],
  ], { first: 900 });

  return (
    <div className={e.demo} ref={root}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>진료 안내 페이지를 열 때 브라우저가 받는 배경 이미지</span>
        <div className={e.seg} role="group" aria-label="화면 폭">
          <button type="button" data-dev="pc" aria-pressed={!mo} onClick={() => setDev("pc")}>PC <small className={s.px}>1440px</small></button>
          <button type="button" data-dev="mo" aria-pressed={mo} onClick={() => setDev("mo")}>휴대폰 <small className={s.px}>390px</small></button>
        </div>
      </div>
      <div className={s.wrap} data-stage="">
        <div className={s.left} data-stage="">
          <div className={s.rule}>
            <p className={s.width}>
              <span>화면 폭</span>
              <b><Held show={WIDTH[dev]} all={Object.values(WIDTH)} className={s.in} /></b>
            </p>
            <pre className={s.css} aria-label="배경을 고르는 클래스">
              <code data-on={mo || undefined}>{"[background-image:"}</code>
              <code data-on={mo || undefined}>{"  var(--hero-mobile)]"}</code>
              <code data-on={!mo || undefined}>{"md:[background-image:"}</code>
              <code data-on={!mo || undefined}>{"  var(--hero-desktop)]"}</code>
            </pre>
            <p className={s.why}><Held show={WHY[dev]} all={Object.values(WHY)} className={s.in} /></p>
          </div>
          <div className={s.sum} aria-label="이 페이지의 배경 이미지 합계">
            {(["pc", "mo"] as Dev[]).map((d) => (
              <div key={d} className={s.sumRow} data-on={d === dev || undefined}>
                <span>{d === "pc" ? "PC 합계" : "휴대폰 합계"}</span>
                <i className={s.track} aria-hidden="true">
                  <i className={s.bar} style={{ scale: `${TOTAL[d] / TOTAL.pc} 1` }} />
                </i>
                <b>{kb(TOTAL[d])}</b>
              </div>
            ))}
          </div>
        </div>
        <div className={s.files}>
          <ol className={s.rows} aria-label="받는 파일">
            {ROWS.map((r) => {
              const [name, bytes] = mo ? r.mo : r.pc;
              return (
                <li key={r.label}>
                  <div className={s.top}>
                    <span>{r.label}</span>
                    <b><Held show={kb(bytes)} all={[kb(r.mo[1]), kb(r.pc[1])]} className={s.in} /></b>
                  </div>
                  <code className={s.name}><Held show={name} all={[r.mo[0], r.pc[0]]} className={s.in} /></code>
                  <i className={s.track} aria-hidden="true">
                    <i className={s.bar} style={{ scale: `${Math.max(bytes / MAX, 0.006)} 1` }} />
                  </i>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p className={e.note}>
        파일 이름과 크기는 저장소에 있는 파일 그대로예요. 배경 이미지는 next/image 를 거치지 않아서 이 PNG 가 그대로 나가요.
      </p>
    </div>
  );
}
