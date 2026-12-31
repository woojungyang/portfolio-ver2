// BIZA: two figures.
// CompareDemo: the same two amounts compared three ways. The first comparison is the one the withdraw screen had
//   from 2022-05-06 to 05-22 (two strings and `>`), the third is what replaced it (decimal.js). Every result on
//   screen is computed in the reader's browser; the Decimal card uses an exact BigInt comparison that gives the
//   same answers as decimal.js.
// LangDemo: what a reload showed to someone who had chosen English, before and after 2022-05-20 (pages/_app.js).
//   The words on the small screen are the ones in languages/ko.json and en.json.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./bizaPrecision.module.css";

/** exact decimal comparison on strings: is a larger than b */
function larger(a: string, b: string) {
  const [ai, af = ""] = a.split(".");
  const [bi, bf = ""] = b.split(".");
  const n = Math.max(af.length, bf.length);
  return BigInt(ai + af.padEnd(n, "0")) > BigInt(bi + bf.padEnd(n, "0"));
}
const firstDiff = (a: string, b: string) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return i;
};

const CASES = [
  { name: "잔액 20, 수량 100", balance: "20.0000", amount: "100" },
  { name: "잔액 120.5, 수량 9", balance: "120.5000", amount: "9" },
  { name: "소수 18자리", balance: "1.000000000000000001", amount: "1.000000000000000002" },
];
type Method = { code: string; when: string; run: (a: string, b: string) => boolean; how: (a: string, b: string) => string };
const METHODS: Method[] = [
  {
    code: "amount > balance",
    when: "5월 22일까지 출금 화면에 있던 비교",
    run: (a, b) => a > b,
    how: (a, b) => {
      const i = firstDiff(a, b);
      return `문자열이라 ${i + 1}번째 글자 ‘${a[i] ?? ""}’, ‘${b[i] ?? ""}’ 에서 결과가 정해져요.`;
    },
  },
  {
    code: "Number(amount)\n  > Number(balance)",
    when: "두 값을 Number 로 감쌌을 때",
    run: (a, b) => Number(a) > Number(b),
    how: (a, b) => `Number 가 읽은 값: ${Number(a)}, ${Number(b)}`,
  },
  {
    code: "new Decimal(amount)\n  .comparedTo(balance) > 0",
    when: "5월 22일에 바뀐 비교",
    run: larger,
    how: () => "자릿수를 잃지 않고 숫자로 비교해요.",
  },
];

export function CompareDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [ci, setCi] = useState(0);
  useAutoplay(root, [[CASES[1].name, 3800], [CASES[2].name, 4400], [CASES[0].name, 3800]], { first: 2600 });
  const { balance, amount } = CASES[ci];
  const truth = larger(amount, balance);
  return (
    <div className={`${e.demo} ${s.cmp}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>같은 두 값을 세 가지로 비교해요</span>
        <div className={e.seg} role="group" aria-label="비교할 값">
          {CASES.map((c, i) => <button type="button" key={c.name} aria-pressed={ci === i} onClick={() => setCi(i)}>{c.name}</button>)}
        </div>
      </div>

      <div className={s.vals}>
        <div><span>잔액 (balance)</span><code key={ci}>{`'${balance}'`}</code></div>
        <div><span>보낼 수량 (amount)</span><code key={ci}>{`'${amount}'`}</code></div>
      </div>
      <p className={s.truth}>{truth ? "잔액보다 많아요. 막아야 하는 입력이에요." : "잔액보다 적어요. 통과해야 하는 입력이에요."}</p>

      <div className={s.methods}>
        {METHODS.map((m) => {
          const out = m.run(amount, balance);
          const right = out === truth;
          return (
            <div className={s.method} key={m.code} data-wrong={!right || undefined}>
              <code>{m.code}</code>
              <b key={ci}>{String(out)}</b>
              <strong>{out ? "수량이 부족하다고 막아요." : "통과시켜요."} {right ? "맞는 결과예요." : "틀린 결과예요."}</strong>
              <span>{m.how(amount, balance)}</span>
              <small>{m.when}</small>
            </div>
          );
        })}
      </div>
      <p className={e.note}>
        세 결과 모두 지금 이 브라우저가 계산했어요. 잔액과 수량은 예시 값이에요. 세 번째 칸은 decimal.js 와 같은 답을 내는 정수 비교로 계산했어요.
      </p>
    </div>
  );
}

const UI = {
  ko: { title: "보유 자산", acts: ["입금", "출금", "스왑"] },
  en: { title: "Holding Asset", acts: ["Deposit", "Withdraw", "Swap"] },
};
const SEQ: { what: string; before: ReactNode; after: ReactNode }[] = [
  { what: "브라우저가 페이지를 요청해요", before: <code>Cookie 에 언어가 없음</code>, after: <code>Cookie: language=en</code> },
  {
    what: "서버가 화면을 그려 보내요",
    before: "서버는 localStorage 를 읽을 수 없어요. 기본값인 한국어로 그려요.",
    after: "요청에 실려 온 쿠키에서 en 을 읽고 영어로 그려요.",
  },
  {
    what: "브라우저가 같은 화면을 다시 그려요",
    before: "localStorage 의 en 을 읽고 글자를 영어로 바꿔요.",
    after: "쿠키의 en 으로 시작해서 바뀌는 글자가 없어요.",
  },
];
const MODES = ["localStorage 에만 저장", "쿠키에도 저장"];

export function LangDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [fixed, setFixed] = useState(false);
  const [step, setStep] = useState(3);
  const timers = useRef<number[]>([]);
  const stop = () => { timers.current.forEach((t) => window.clearTimeout(t)); timers.current = []; };
  const run = () => {
    stop();
    setStep(1);
    timers.current = [window.setTimeout(() => setStep(2), 900), window.setTimeout(() => setStep(3), 2500)];
  };
  useEffect(() => stop, []);
  useAutoplay(root, [["새로고침", 4400], [MODES[1], 4800], [MODES[0], 4800]], { first: 2200 });
  const lang = step < 2 ? null : step === 2 && !fixed ? "ko" : "en";
  return (
    <div className={`${e.demo} ${s.lang}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>영어를 고른 사용자가 새로고침하면</span>
        <div className={e.seg} role="group" aria-label="언어를 저장한 곳">
          {MODES.map((m, i) => <button type="button" key={m} aria-pressed={fixed === (i === 1)} onClick={() => { setFixed(i === 1); run(); }}>{m}</button>)}
        </div>
      </div>

      <div className={s.cols}>
        <div className={s.screen} data-ui="">
          <div className={s.bar}><i aria-hidden="true" /><span>/token</span></div>
          <div className={s.stage} data-wait={lang === null || undefined}>
            {(["ko", "en"] as const).map((l) => (
              <div className={s.page} key={l} aria-hidden={lang !== l}>
                <b>{UI[l].title}</b>
                <div>{UI[l].acts.map((a) => <span key={a}>{a}</span>)}</div>
              </div>
            ))}
          </div>
          <p className={s.tag} data-bad={lang === "ko" || undefined}>{lang === null ? "응답을 기다리는 중" : lang === "ko" ? "한국어로 보여요" : "영어로 보여요"}</p>
          <button type="button" className={e.btn} onClick={run}>새로고침</button>
        </div>

        <div className={s.side}>
          <ol className={s.seq}>
            {SEQ.map((x, i) => (
              <li key={x.what} data-on={step === i + 1 || undefined} data-done={step > i + 1 || undefined}>
                <b>{x.what}</b>
                <span className={s.swap}>
                  <span aria-hidden={fixed}>{x.before}</span>
                  <span aria-hidden={!fixed}>{x.after}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className={`${s.result} ${s.swap}`} data-bad={!fixed || undefined}>
            <span aria-hidden={fixed}>새로고침할 때마다 한국어가 먼저 보였다가 영어로 바뀌어요.</span>
            <span aria-hidden={!fixed}>새로고침해도 처음부터 영어로 보여요.</span>
          </p>
        </div>
      </div>
      <p className={e.note}>화면은 지갑 첫 화면을 줄여 그렸고, 글자는 번역 파일의 문구 그대로예요. 단계 사이의 시간은 보기 좋게 늘렸어요.</p>
    </div>
  );
}
