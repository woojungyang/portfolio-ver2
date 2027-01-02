// The sasurea hero (hero v5, after the form references in scratchpad/reports/hero-sasurea-v5.md: Geist's error section
// stacks the same field and shows one red border and one message in one place; React Hook Form turns every failing field
// at one submit). The scene is the 1:1 inquiry writing screen of the four role apps. The publisher added it to each app
// later, and in all four the title field is the shared input component: writing.js in sasureaMentee, sasureaMentor,
// sasureaEnterprise and sasureaSuper renders <DefaultInput inputOptions={{ placeholder: '제목을 입력해 주세요.', …,
// error: errors?.title }} />, and its 등록하기 runs the same check (`else if (!inputs.title) { setErrors({ ...errors,
// title: true }); setErrText('제목은 필수입니다.') }`), the message drawn by <Err> above the button.
// A pointer presses 등록하기 with the title left empty, app after app; each title field gets the outline of
// .error_border (1px #f35959, input.scss) and the same line in the same place. The end scene holds all four.
// Sizes and colours are the component's: a 40px box, a 1px #b5b7bf outline, 4px corners. The inquiry texts are made up.
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Cursor, Frame, useLoop, type HeroProps } from "./core";
import s from "./sasurea.module.css";

const APPS = [
  { name: "멘티 앱", body: "멘토링 일정을 바꾸고 싶어요." },
  { name: "멘토 앱", body: "정산 계좌를 바꾸고 싶어요." },
  { name: "기업 앱", body: "세금계산서를 다시 받고 싶어요." },
  { name: "슈퍼관리자 앱", body: "쿠폰 사용 기간을 늘리고 싶어요." },
];

/*  step  what happens                                  ms
    0     four empty titles, the pointer waits          600
    1     it glides to 등록하기 of the mentee app       650
    2     press: that title turns red                   220
    3     hold                                          280
    4-6   the mentor app, the same                      550 220 280
    7-9   the enterprise app                            550 220 280
    10-11 the super admin app                           550 220
    12    end scene: four titles, one outline, one line 3000
    13    the errors clear, the pointer leaves           450 */
const MS = [600, 650, 220, 280, 550, 220, 280, 550, 220, 280, 550, 220, 3000, 450];
const END = 12;
/** the step at which app k is pressed */
const PRESS = [2, 5, 8, 11];

const NARROW = "(max-width: 860px)";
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

type Pt = { x: number; y: number };
/** centres of the [data-pt] elements inside ref, in px from its top left; measured again on resize and when fonts arrive */
function usePoints(ref: RefObject<HTMLElement | null>) {
  const [pts, setPts] = useState<Record<string, Pt>>({});
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const r = el.getBoundingClientRect();
      const next: Record<string, Pt> = {};
      el.querySelectorAll<HTMLElement>("[data-pt]").forEach((n) => {
        const b = n.getBoundingClientRect();
        next[n.dataset.pt as string] = { x: Math.round(b.left - r.left + b.width / 2), y: Math.round(b.top - r.top + b.height / 2) };
      });
      setPts((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => { alive = false; ro.disconnect(); };
  }, [ref]);
  return pts;
}

const Warn = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.2" /><path d="M7 3.6v4.2M7 10.1v.3" /></svg>
);

/** one app's 1:1 inquiry screen: the title field (DefaultInput), the content box, the <Err> line and 등록하기 */
function App({ name, body, k, error, down }: { name: string; body: string; k: number; error: boolean; down: boolean }) {
  return (
    <div className={s.app} data-error={error || undefined}>
      <p className={s.name}><b>{name}</b><span>1:1 문의 작성</span></p>
      <p className={s.label}>제목*</p>
      {/* DefaultInput: .default_input_container, plus .error_border when inputOptions.error */}
      <div className={s.field}><span>제목을 입력해 주세요.</span></div>
      <p className={s.label}>내용*</p>
      <div className={s.area}>{body}</div>
      {/* <Err errTxt={errText} />: the red line the screen sets, above the button */}
      <p className={s.err} aria-hidden={!error || undefined}><Warn />제목은 필수입니다.</p>
      <span className={s.btn} data-pt={`b${k}`} data-down={down || undefined}>등록하기</span>
    </div>
  );
}

function Scene() {
  const step = useLoop(MS, END);
  const narrow = useNarrow();
  const box = useRef<HTMLDivElement>(null);
  const pts = usePoints(box);

  // the app the pointer is at: the next one to press, or the last pressed while it holds
  const aim = step === 0 || step >= END ? -1 : PRESS.findIndex((p) => step <= p);
  const target = aim >= 0 ? pts[`b${aim}`] : pts.rest;
  // the arrow's tip lands below and right of the label's middle, so the word stays readable; a finger presses the middle
  const at = target && (narrow || aim < 0 ? target : { x: target.x + 12, y: target.y + 5 });

  return (
    <div className={s.stage} ref={box}>
      <div className={s.apps} data-reset={step === MS.length - 1 || undefined}>
        {APPS.map((a, k) => (
          <App key={a.name} name={a.name} body={a.body} k={k} error={step >= PRESS[k] && step <= END} down={step === PRESS[k]} />
        ))}
      </div>
      <span className={s.rest} data-pt="rest" aria-hidden="true" />
      {at && <Cursor kind={narrow ? "touch" : "arrow"} x={at.x} y={at.y} down={PRESS.includes(step)} hidden={step === 0 || step >= END} jump={step === 0} />}
    </div>
  );
}

const Sasurea = (p: HeroProps) => (
  <Frame
    p={p}
    size="wide"
    label="멘티, 멘토, 기업, 슈퍼관리자 앱의 1:1 문의 작성 화면이에요. 제목을 비운 채 등록하기를 누르면, 네 화면 모두 제목 칸이 같은 빨간 테두리로 바뀌고 같은 자리에 ‘제목은 필수입니다.’가 떠요."
    note="네 앱의 1:1 문의 작성 화면이에요. 제목 칸은 모두 같은 입력 컴포넌트이고, 문의 내용은 예시예요."
    scene={<Scene />}
  />
);
export default Sasurea;
