// 사수래 demo: the enterprise app's notice writing screen, before and after its title field moved to the shared input
// component. Both versions run the screen's own logic on the reader's typing and presses:
//   before (the notice page before 8f0b57c, as the case's act 3 diff shows it): the title is a plain
//     <CFormInput className="input" name="title" onChange={updateInputs} />, and 등록하기 runs
//     `if (inputs.title == '' || inputs.content == '') setErrText('제목과 내용은 필수입니다.')`. No field is marked.
//   after (src/page/approval/community/notice/writing.js in sasureaEnterprise): the title is
//     <DefaultInput inputOptions={{ placeholder: '제목을 입력해 주세요.', name: 'title', value, error: errors?.title,
//     onChange }} />; 등록하기 sets errors.title (or errors.content) with its own line, onChange clears that field's error
//     and the line, and the content box takes ERROR_BORDER when errors.content is set. A save shows the page's toast
//     text `공지사항 등록 완료`.
// DefaultInput below copies the component (src/components/txt/DefaultInput.js) and its classes in input.scss:
// .default_input_container (40px, 1px #b5b7bf outline, 4px corners, a dark outline on focus) and .error_border
// (1px #f35959). The <Err> line is the screen's (.err-txt with .ico-err). The notice texts are made up.
// Once on screen it plays by itself: before (press with the title empty), then after (press, then type the title, then
// press again). The first press or key of the reader's own stops the replay and the form is theirs.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { tap, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import d from "./demos.module.css";
import s from "./sasureaInput.module.css";

const BODY = "멘토링 신청 방법과 일정을 안내해요.";
const TITLE = "멘토링 일정 안내";
const vars = (o: Record<string, string | number>) => o as CSSProperties;

type Inputs = { title: string; content: string };
type Errors = { title: boolean; content: boolean };
const START: Inputs = { title: "", content: BODY };
const CLEAN: Errors = { title: false, content: false };

/** DefaultInput (sasureaEnterprise src/components/txt/DefaultInput.js), the part this screen uses: inputOptions only */
function DefaultInput({ inputOptions, focus }: {
  inputOptions: { placeholder: string; name: string; value: string; error: boolean; onChange: (v: string) => void };
  focus?: boolean;
}) {
  return (
    <div className={s.dic} data-error={inputOptions.error || undefined} data-focus={focus || undefined}>
      <input
        className={s.input}
        autoComplete="off"
        type="text"
        name={inputOptions.name}
        placeholder={inputOptions.placeholder}
        value={inputOptions.value}
        onChange={(ev) => inputOptions.onChange(ev.target.value)}
      />
    </div>
  );
}

const Warn = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.2" /><path d="M7 3.6v4.2M7 10.1v.3" /></svg>
);

type Cur = { x: number; y: number; down: boolean; ms: number };
type Line = { t: string; ok?: boolean } | null;

export function SasureaInput() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const titleBox = useRef<HTMLDivElement>(null);
  const submitBtn = useRef<HTMLButtonElement>(null);
  const [after, setAfter] = useState(false);
  const [inputs, setInputs] = useState<Inputs>(START);
  const [errors, setErrors] = useState<Errors>(CLEAN);
  const [line, setLine] = useState<Line>(null);
  const [focus, setFocus] = useState(false);
  const [press, setPress] = useState(false);
  const [cur, setCur] = useState<Cur | null>(null);
  const timers = useRef<number[]>([]);
  const segBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const untap = useRef<() => void>(() => {});

  /* the screen's handlers, as each version of the code has them */
  function onTitle(v: string) {
    setInputs((i) => ({ ...i, title: v }));
    if (after) { setErrors((x) => ({ ...x, title: false })); setLine(null); }
  }
  function onContent(v: string) {
    setInputs((i) => ({ ...i, content: v }));
    if (after) { setErrors((x) => ({ ...x, content: false })); setLine(null); }
  }
  function submit() {
    if (!after) {
      if (inputs.title === "" || inputs.content === "") setLine({ t: "제목과 내용은 필수입니다." });
      else setLine({ t: "공지사항 등록 완료", ok: true });
      return;
    }
    if (!inputs.title) { setLine({ t: "제목은 필수입니다." }); setErrors((x) => ({ ...x, title: true })); }
    else if (!inputs.content) { setLine({ t: "내용은 필수입니다." }); setErrors((x) => ({ ...x, content: true })); }
    else setLine({ t: "공지사항 등록 완료", ok: true });
  }
  // the replay calls the handlers of the latest render
  const api = useRef({ onTitle, submit });
  api.current = { onTitle, submit };

  const stop = () => {
    untap.current();
    untap.current = () => {};
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setCur(null);
    setFocus(false);
    setPress(false);
  };
  const at = (ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); };
  const reset = (fx: boolean) => { setAfter(fx); setInputs(START); setErrors(CLEAN); setLine(null); };

  /** a point on el, in px from the screen's top left (fx, fy are fractions of el's box) */
  const spot = (el: HTMLElement | null, fx: number, fy: number) => {
    const st = stage.current;
    if (!el || !st) return null;
    const a = st.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { x: Math.round(b.left - a.left + b.width * fx), y: Math.round(b.top - a.top + b.height * fy) };
  };
  const go = (el: HTMLElement | null, fx: number, fy: number, ms: number, down = false) => {
    const p = spot(el, fx, fy);
    if (p) setCur({ ...p, down, ms });
  };
  /** the pointer goes to 등록하기 and presses it; the screen's own submit runs at the press */
  const pressSubmit = (t0: number) => {
    at(t0, () => go(submitBtn.current, 0.64, 0.68, 520));
    at(t0 + 620, () => { go(submitBtn.current, 0.64, 0.68, 120, true); setPress(true); });
    at(t0 + 740, () => api.current.submit());
    at(t0 + 860, () => { go(submitBtn.current, 0.64, 0.68, 120); setPress(false); });
  };

  /*  each run first presses its own version button (옮기기 전 / 옮긴 뒤), so the switch has a visible cause.
      before: press with the title empty; the one line comes, no field is marked.
      after:  press (the title field turns red with its own line), type the title (the first letter clears both),
              press again (saved). */
  const play = (fx: boolean) => {
    stop();
    untap.current = tap(segBtns.current[fx ? 1 : 0], () => reset(fx));
    const T = 520;
    at(T + 40, () => { const p = spot(submitBtn.current, 1, 1); if (p) setCur({ x: p.x + 64, y: p.y + 14, down: false, ms: 0 }); });
    pressSubmit(T + 120);
    if (!fx) { at(T + 3400, () => setCur(null)); return; }
    at(T + 2000, () => go(titleBox.current, 0.22, 0.62, 560));
    at(T + 2600, () => setFocus(true));
    const letters = TITLE.split("");
    letters.forEach((_, i) => at(T + 2700 + i * 85, () => api.current.onTitle(TITLE.slice(0, i + 1))));
    const end = T + 2700 + letters.length * 85;
    at(end + 200, () => setFocus(false));
    pressSubmit(end + 300);
    at(end + 1900, () => setCur(null));
  };

  useAutoplay(root, [[() => play(false), 4600], [() => play(true), 8400]], { first: 700 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  // with reduced motion nothing plays: the demo rests on the state it is about, the moved field marked red
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAfter(true);
    setErrors({ title: true, content: false });
    setLine({ t: "제목은 필수입니다." });
  }, []);
  // the reader's own press or key ends the replay where it is; the form is theirs from then on
  const mine = (ev: { isTrusted: boolean }) => { if (ev.isTrusted && timers.current.length) stop(); };

  return (
    <div className={`${e.demo} ${s.card}`} ref={root} data-stage="" onPointerDownCapture={mine} onKeyDownCapture={mine}>
      <div className={s.head}>
        <b>기업 앱 공지 작성</b>
        <div className={e.seg} role="group" aria-label="버전">
          <button type="button" ref={(b) => { segBtns.current[0] = b; }} aria-pressed={!after} onClick={() => { stop(); reset(false); }}>옮기기 전</button>
          <button type="button" ref={(b) => { segBtns.current[1] = b; }} aria-pressed={after} onClick={() => { stop(); reset(true); }}>옮긴 뒤</button>
        </div>
      </div>

      <div className={s.screen} ref={stage} data-ui="">
        <p className={s.crumb}>공지사항 / 작성하기</p>
        <div className={s.row}>
          <p className={s.label}>제목*</p>
          <div ref={titleBox}>
            {after ? (
              <DefaultInput
                focus={focus}
                inputOptions={{ placeholder: "제목을 입력해 주세요.", name: "title", value: inputs.title, error: errors.title, onChange: onTitle }}
              />
            ) : (
              <input
                className={s.plain}
                data-focus={focus || undefined}
                autoComplete="off"
                type="text"
                name="title"
                placeholder="제목을 입력해 주세요."
                value={inputs.title}
                onChange={(ev) => onTitle(ev.target.value)}
              />
            )}
          </div>
        </div>
        <div className={s.row}>
          <p className={s.label}>내용*</p>
          <textarea
            className={s.area}
            data-error={(after && errors.content) || undefined}
            name="content"
            placeholder="내용 작성"
            value={inputs.content}
            onChange={(ev) => onContent(ev.target.value)}
          />
        </div>
        <p className={s.err} data-ok={line?.ok || undefined} aria-live="polite">
          {line && <span key={`${after}${line.t}`} className={d.tx}>{!line.ok && <Warn />}{line.t}</span>}
        </p>
        <div className={s.actions}>
          <button type="button" ref={submitBtn} className={s.submit} data-press={press || undefined} onClick={submit}>등록하기</button>
        </div>
        {cur && (
          <span className={s.cursor} data-down={cur.down || undefined} style={vars({ translate: `${cur.x}px ${cur.y}px`, "--ms": `${cur.ms}ms` })} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 3l14 8.2-6.1 1.5 3.4 6.6-2.7 1.4-3.4-6.6L5 18.6Z" /></svg>
          </span>
        )}
      </div>

      <p className={s.prop} aria-live="polite">
        {after
          ? <>제목 칸이 받는 오류 여부 <code key={String(errors.title)} className={d.tx} data-on={errors.title || undefined}>error: {String(errors.title)}</code></>
          : <>제목 칸은 오류 여부를 받지 않아요.</>}
      </p>
      <p className={`${e.note} ${s.note}`}>공지 제목과 내용은 예시예요. 옮긴 뒤의 제목 칸은 DefaultInput 의 크기와 테두리, 오류 색 #F35959 를 그대로 따랐어요.</p>
    </div>
  );
}
