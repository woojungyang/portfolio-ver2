// 사수래 act 1 demo: the email change modal of the mentor app and of the enterprise app, as each was just before the
// author moved it to the shared input component. Both run their own code of that moment on the reader's typing and presses.
//   mentor (sasureaMentor src/components/modal/change/email.js at 9dbf624^; the '불일치' box and span by another developer,
//   0bb7034):
//     the email field (placeholder 이메일, 250px) and a separate 65px 인증하기 button (btn-grey, disabled while the
//     field is empty; 재전송 once a code was sent); the code field sits in div.box; a wrong code (404) sets
//     emailAuthStatus '불일치', and the box gets style { borderColor: 'red' }, the span { color: 'red' }.
//     VerificationTimer (3:00) under the fields; 이메일 변경 is disabled until a code was sent and 4 digits are typed.
//   enterprise (sasureaEnterprise src/components/modal/userInfoModal/email.js at 7629b68^; the errorBorder code is the
//   author's own earlier commit 0a100b8, replaced by the author's move in 7629b68):
//     the same fields; the box gets { border: '1px  solid #F35959', position: 'relative' } when errorBorder is set, and
//     the span sits at { position: 'absolute', top: '30%', right: '3%' } and reads {errorBorder?.email && '불일치'}.
//     The catch of requestAuthEmail sets errorBorder to true, so errorBorder?.email is undefined: '불일치' never shows,
//     only the box border and the <Err> line with err.message (the server's message, unknown here: shown as err.message).
//     The timer (number-confirm, #3c4c84, 2:59) sits under the code box; 이메일 변경 is always enabled and checks in order
//     (no code sent, empty code, expired) with its own lines before it asks the server.
// Both share popup.scss .change-popup: a 365px modal, 20px padding, 8px corners, .box with a 1px #b5b7bf line and 4px
// corners, .txt 12px, btn-thr 25% and btn-prm 75%. Vertical gaps are a little tighter here than in the app.
// The demo has no server: every code counts as wrong (the 404 path). The email address is made up.
// Once on screen it plays by itself: the mentor app (인증하기, type a code, 이메일 변경), then the enterprise app, then
// 취소 in both. The reader's first press or key stops it and the modals are theirs.
import { useEffect, useRef, useState } from "react";
import { Held, tap, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import d from "./demos.module.css";
import s from "./sasureaEmail.module.css";

const EMAIL = "new@example.com";
const CODE = "1234";
const EMAIL_RULE = /^[0-9a-zA-Z]([-_.]?[0-9a-zA-Z])*@[0-9a-zA-Z]([-_.]?[0-9a-zA-Z])*\.[a-zA-Z]{2,3}$/i;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Mentor = { email: string; vid: boolean; code: string; status: "" | "불일치"; err: boolean; secs: number };
type Ent = { email: string; vid: boolean; timer: boolean; code: string; secs: number; errText: string; errorBorder: null | true };
const M0: Mentor = { email: EMAIL, vid: false, code: "", status: "", err: false, secs: 0 };
const E0: Ent = { email: EMAIL, vid: false, timer: false, code: "", secs: 179, errText: "", errorBorder: null };
const M_END: Mentor = { ...M0, vid: true, code: CODE, status: "불일치", secs: 171 };
const E_END: Ent = { ...E0, vid: true, timer: true, code: CODE, secs: 172, errText: "err.message", errorBorder: true };

/** VerificationTimer (mentor) and Timer (enterprise) write the time differently */
const mentorTime = (t: number) => (t !== 0 ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}` : "인증시간 만료");
const entTime = (t: number) => (t === 0 ? "인증시간 만료" : `${Math.floor(t / 60)}:${t % 60 < 10 ? `0${t % 60}` : t % 60}`);

const Notice = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.2" /><path d="M7 6.2v4M7 3.9v.3" /></svg>
);
const Warn = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6.2" /><path d="M7 3.6v4.2M7 10.1v.3" /></svg>
);
/** src/components/txt/err.js: <div className="ico err-txt"><span className="ico-err" />{errTxt}</div> */
const Err = ({ t, code }: { t: string; code?: boolean }) => (
  <span className={`${s.err} ${d.tx}`}><Warn />{code ? <code>{t}</code> : t}</span>
);

export function SasureaEmail() {
  const root = useRef<HTMLDivElement>(null);
  const [m, setM] = useState<Mentor>(M0);
  const [en, setEn] = useState<Ent>(E0);
  const mCode = useRef<HTMLInputElement>(null);
  const eCode = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  /* the mentor modal's handlers */
  const mAuth = () => {
    if (!EMAIL_RULE.test(m.email)) { setM((x) => ({ ...x, err: true })); return; }
    setM((x) => ({ ...x, err: false, vid: true, secs: 180 }));
  };
  const mTypeCode = (v: string) => { if (v.length < 5) setM((x) => ({ ...x, code: v })); };
  // no server here: the verify call answers 404, so emailAuthStatus becomes '불일치'
  const mChange = () => setM((x) => ({ ...x, status: "불일치" }));
  const mCancel = () => setM(M0);

  /* the enterprise modal's handlers */
  const eAuth = () => setEn((x) => ({ ...x, errText: "", vid: true, secs: 179, timer: true }));
  const eTypeCode = (v: string) => setEn((x) => ({ ...x, errText: "", code: v }));
  const eChange = () => setEn((x) => {
    const y = { ...x, errorBorder: null as Ent["errorBorder"] };
    if (!x.vid) return { ...y, errText: "이메일 인증을 먼저 진행해주세요." };
    if (x.code === "") return { ...y, errText: "이메일 인증번호를 입력해주세요." };
    if (x.secs === 0) return { ...y, errText: "인증시간 만료입니다." };
    // the verify call fails: setErrorBorder(true), setErrText(err.message)
    return { ...y, errorBorder: true, errText: "err.message" };
  });
  const eCancel = () => setEn(E0);

  // each modal's timer counts down once a code was sent; at 0:00 the enterprise modal forgets the sent code
  useEffect(() => {
    if (reduced() || !m.vid || m.secs <= 0) return;
    const t = window.setTimeout(() => setM((x) => ({ ...x, secs: x.secs - 1 })), 1000);
    return () => window.clearTimeout(t);
  }, [m.vid, m.secs]);
  useEffect(() => {
    if (reduced() || !en.timer || en.secs <= 0) return;
    const t = window.setTimeout(() => setEn((x) => ({ ...x, secs: x.secs - 1, vid: x.secs - 1 === 0 ? false : x.vid })), 1000);
    return () => window.clearTimeout(t);
  }, [en.timer, en.secs]);

  // the replay calls the handlers of the latest render
  const api = useRef({ mTypeCode, eTypeCode });
  api.current = { mTypeCode, eTypeCode };
  const stopTyping = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  /** a press lands on the code field, then the four digits arrive one by one through the field's own onChange
      (the field is never focused: that could move the page or open a phone's keyboard) */
  const typeCode = (who: "m" | "e") => {
    stopTyping();
    const el = who === "m" ? mCode.current : eCode.current;
    tap(el, () => {
      CODE.split("").forEach((_, i) => timers.current.push(window.setTimeout(() => {
        (who === "m" ? api.current.mTypeCode : api.current.eTypeCode)(CODE.slice(0, i + 1));
        if (i === CODE.length - 1) timers.current = [];
      }, 90 + i * 120)));
    });
  };

  useAutoplay(root, [
    ['[data-k="m-auth"]', 1100], [() => typeCode("m"), 1050], ['[data-k="m-change"]', 2300],
    ['[data-k="e-auth"]', 1100], [() => typeCode("e"), 1050], ['[data-k="e-change"]', 3900],
    ['[data-k="m-cancel"]', 350], ['[data-k="e-cancel"]', 1000],
  ], { first: 900 });
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  // with reduced motion nothing plays: both modals rest on a wrong code, pressed
  useEffect(() => { if (reduced()) { setM(M_END); setEn(E_END); } }, []);
  const mine = (ev: { isTrusted: boolean }) => { if (ev.isTrusted && timers.current.length) stopTyping(); };

  const mBad = m.status === "불일치";
  // errorBorder holds true, not an object, so this is undefined whatever happens
  const eBadEmail = (en.errorBorder as unknown as { email?: boolean } | null)?.email;

  return (
    <div className={`${e.demo} ${s.card}`} ref={root} data-stage="" onPointerDownCapture={mine} onKeyDownCapture={mine}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>옮기기 전의 이메일 변경 창</span>
      </div>

      <div className={s.pair}>
        {/* ---------- mentor ---------- */}
        <div className={s.side}>
          <p className={s.app}><b>멘토 앱</b></p>
          <div className={s.modal} data-ui="">
            <span className={s.close} aria-hidden="true">×</span>
            <div className={s.titleBox}>
              <p>이메일 변경</p>
              <span>이메일을 변경하기 위해 인증 절차가 필요합니다.</span>
            </div>
            <div className={s.inputWrap}>
              <div className={s.row}>
                <input className={s.email} type="email" placeholder="이메일" autoComplete="off" value={m.email} onChange={(ev) => setM((x) => ({ ...x, email: ev.target.value }))} />
                <button type="button" className={s.auth} data-k="m-auth" disabled={m.email === ""} onClick={mAuth}>{m.vid ? "재전송" : "인증하기"}</button>
              </div>
            </div>
            <div className={s.inputWrap}>
              <div className={s.box} style={mBad ? { borderColor: "red" } : {}}>
                <input ref={mCode} className={s.code} inputMode="numeric" autoComplete="off" placeholder="인증번호 입력" value={m.code} onChange={(ev) => mTypeCode(ev.target.value.replace(/\D/g, ""))} />
                <span className={s.status} style={mBad ? { color: "red" } : {}}>
                  {m.status && <span key={m.status} className={d.tx}>{m.status}</span>}
                </span>
              </div>
            </div>
            <div className={s.mErr} aria-live="polite">{m.err && <Err t="잘못된 이메일입니다." />}</div>
            <div className={s.mTimer} aria-hidden={!m.vid || undefined}>
              {m.vid && <><span className={s.ico}><Notice />인증번호를 발송했습니다.</span><span className={s.time}>{mentorTime(m.secs)}</span></>}
            </div>
            <p className={s.txt}>인증번호가 오지 않으면 입력하신 정보가 정확한지 확인하여 주세요.</p>
            <div className={s.btnBox}>
              <button type="button" className={s.cancel} data-k="m-cancel" onClick={mCancel}>취소</button>
              <button type="button" className={s.change} data-k="m-change" disabled={!(m.vid && m.code.length === 4)} onClick={mChange}>이메일 변경</button>
            </div>
          </div>
          <p className={s.probe} aria-live="polite">
            <code data-on={mBad || undefined}>emailAuthStatus: <Held show={mBad ? "'불일치'" : "''"} all={["''", "'불일치'"]} className={d.tx} /></code>
            <code data-on={mBad || undefined}>emailAuthStatus === '불일치': <Held show={mBad ? "true" : "false"} all={["true", "false"]} className={d.tx} /></code>
          </p>
        </div>

        {/* ---------- enterprise ---------- */}
        <div className={s.side}>
          <p className={s.app}><b>기업 앱</b></p>
          <div className={s.modal} data-ui="">
            <span className={s.close} aria-hidden="true">×</span>
            <div className={s.titleBox}>
              <p>이메일 변경</p>
              <span>이메일을 변경하기 위해 인증 절차가 필요합니다.</span>
            </div>
            <div className={s.inputWrap}>
              <div className={s.row}>
                <input className={s.email} type="email" placeholder="이메일" autoComplete="off" value={en.email} onChange={(ev) => { const v = ev.target.value; setEn((x) => (v === "" ? { ...x, email: "", vid: false } : { ...x, email: v })); }} />
                <button type="button" className={s.auth} data-k="e-auth" disabled={!EMAIL_RULE.test(en.email)} onClick={eAuth}>{en.timer ? "재전송" : "인증하기"}</button>
              </div>
            </div>
            <div className={s.inputWrap}>
              <div className={s.box} style={{ border: !en.errorBorder ? "" : "1px  solid #F35959", position: "relative" }}>
                <input ref={eCode} className={s.code} inputMode="numeric" autoComplete="off" placeholder="인증번호 입력" value={en.code} onChange={(ev) => eTypeCode(ev.target.value.replace(/\D/g, ""))} />
                <span className={s.status} style={{ color: !eBadEmail ? "" : "#F35959", position: "absolute", top: "30%", right: "3%" }}>
                  {eBadEmail && "불일치"}
                </span>
              </div>
              <div className={s.confirm} aria-hidden={!en.timer || undefined}>
                {en.timer && <><span className={s.ico}><Notice />인증번호를 발송했습니다.</span><span className={s.time}>{entTime(en.secs)}</span></>}
              </div>
            </div>
            <p className={s.txt}>인증번호가 오지 않으면 입력하신 정보가 정확한지 확인하여 주세요.</p>
            <div className={s.eErr} aria-live="polite">{en.errText && <Err key={en.errText} t={en.errText} code={en.errText === "err.message"} />}</div>
            <div className={s.btnBox}>
              <button type="button" className={s.cancel} data-k="e-cancel" onClick={eCancel}>취소</button>
              <button type="button" className={s.change} data-k="e-change" onClick={eChange}>이메일 변경</button>
            </div>
          </div>
          <p className={s.probe} aria-live="polite">
            <code data-on={en.errorBorder || undefined}>errorBorder: <Held show={en.errorBorder ? "true" : "null"} all={["true", "null"]} className={d.tx} /></code>
            <code>errorBorder?.email: undefined</code>
          </p>
        </div>
      </div>

      <p className={`${e.note} ${s.note}`}>
        이메일 주소와 인증번호는 데모용이고, 데모에는 서버가 없어서 어떤 인증번호든 틀린 번호로 처리해요. 기업 앱의 빨간 줄에는 서버가 보낸 message 가 그대로 들어가서 err.message 로 적었어요. 창 안의 세로 간격은 원래보다 조금 좁혔어요.
      </p>
    </div>
  );
}
