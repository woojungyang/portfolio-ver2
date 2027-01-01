// BIZA: two figures.
// CompareDemo: the same two amounts compared three ways. The first comparison is the one the withdraw screen had
//   from 2022-05-06 to 05-22 (two strings and `>`, commits 7b47919 and 88c244b), the third is what replaced it
//   (decimal.js, another developer's commit ca109bc). Every result on screen is computed in the reader's browser;
//   the Decimal card uses an exact BigInt comparison that gives the same answers as decimal.js.
// RegexDemo: the four regular expressions the swap screen used to ask "is this a number" (pages/token/[token]/swap.js:
//   4843869 on 05-09, b00dda6 and c77acf0 on 05-26, 1685317 on 05-27), run on what an <input type="number"> hands over.
//   The field is a real number input, so what it hands over is the reader's own browser's answer.
import { useMemo, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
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
    when: "5월 6일부터 22일까지 출금 화면의 비교",
    run: (a, b) => a > b,
    how: (a, b) => {
      const i = firstDiff(a, b);
      return `문자열이라 ${i + 1}번째 글자 ‘${a[i] ?? ""}’ 와 ‘${b[i] ?? ""}’ 에서 결과가 정해져요.`;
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

/* ---------- four regular expressions ---------- */

const RX = [
  { date: "5월 9일", name: "5월 9일 식", src: "/^[0-9]+$/", re: /^[0-9]+$/ },
  { date: "5월 26일", name: "5월 26일 첫 식", src: "/^\\d*[.]\\d*$/", re: /^\d*[.]\d*$/ },
  { date: "5월 26일 (2)", name: "5월 26일 두 번째 식", src: "/^[0-9]+(.[0-9]+)?$/", re: /^[0-9]+(.[0-9]+)?$/ },
  { date: "5월 27일", name: "5월 27일 식", src: "/^(\\d+(\\.\\d+)?)$/", re: /^(\d+(\.\d+)?)$/ },
];
const LAST = RX.length - 1;
const TRY = ["12.5", "500", "1e3", "1,000", ".5", "-1"];
const WHY: Record<string, string> = {
  "12.5": "5월 9일 식은 정수만 받아서 12.5 를 거절해요.",
  "500": "5월 26일 첫 식은 점이 꼭 있어야 해서 500 을 거절해요.",
  "1e3": "칸은 1e3 을 숫자로 보고 그대로 넘겨요. 5월 26일 두 번째 식은 점에 역슬래시가 없어 e 를 아무 글자 하나로 받고 통과시켜요.",
  "1,000": "쉼표가 든 글자는 칸이 빈 문자열로 바꿔요. 마지막 코드는 빈 값이면 [스왑] 버튼을 꺼 두어서 정규식까지 가지 않아요.",
  ".5": "5월 26일 첫 식만 .5 를 받아요. 5월 27일 식은 점 앞에 숫자가 하나 이상 있어야 해요.",
  "-1": "칸은 -1 도 숫자로 넘겨요. 네 식 모두 거절해요.",
};
const EMPTY = "칸이 빈 값을 넘겼어요. 마지막 코드는 빈 값이면 [스왑] 버튼을 꺼 두어서 정규식까지 가지 않아요.";
const SAME = "네 식이 모두 같은 답을 내요.";

/** what an <input type="number"> hands over for this text, asked of the reader's browser */
function handed(text: string) {
  const probe = document.createElement("input");
  probe.type = "number";
  probe.value = text;
  return probe.value;
}
const handLine = (typed: string, given: string) =>
  (typed === given ? "칸이 넘긴 값 " : `넣은 글자 ‘${typed}’ → 칸이 넘긴 값 `) + (given === "" ? "없음 (빈 문자열)" : `‘${given}’`);

export function RegexDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [typed, setTyped] = useState("12.5");
  const [given, setGiven] = useState("12.5");
  // plays by itself: a decimal, an integer, the exponent the browser lets through, a comma it empties, a leading dot
  // (".5" would read as a class selector, so that button is found by its data-v)
  useAutoplay(root, [["12.5", 3800], ["500", 3800], ["1e3", 5200], ["1,000", 4800], ['[data-v=".5"]', 4000]], { first: 2200 });
  const pick = (x: string) => { setTyped(x); setGiven(handed(x)); };
  const verdicts = RX.map((r) => r.re.test(given));
  const wrong = verdicts.map((v) => given !== "" && v !== verdicts[LAST]);
  const why = TRY.includes(typed) ? WHY[typed] : given === "" ? EMPTY : wrong.some(Boolean) ? `${RX.filter((_, i) => wrong[i]).map((r) => r.name).join(", ")}이 마지막 식과 다르게 답해요.` : SAME;
  const hands = useMemo(() => TRY.map((x) => handLine(x, handed(x))), []);
  return (
    <div className={`${e.demo} ${s.rx}`} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>같은 입력을 정규식 네 벌에 넣어요</span>
      </div>
      <div className={s.rxGrid} data-stage="">
        <div className={s.rxField} data-ui="">
          <label htmlFor="biza-rx">수량 칸 <code>type="number"</code></label>
          <input
            id="biza-rx"
            type="number"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={given}
            onChange={(ev) => { setTyped(ev.target.value); setGiven(ev.target.value); }}
          />
          <div className={s.rxTry} role="group" aria-label="넣어 볼 값">
            {TRY.map((x) => <button type="button" key={x} data-v={x} aria-pressed={typed === x} onClick={() => pick(x)}>{x}</button>)}
          </div>
          <p className={s.rxHand}><Held show={handLine(typed, given)} all={hands} className={s.rxIn} /></p>
        </div>
        <ol className={s.rxRows} aria-live="polite">
          {RX.map((r, i) => {
            const v = given === "" ? "검사 전" : verdicts[i] ? "받음" : "거절";
            return (
              <li key={r.src} data-wrong={wrong[i] || undefined} data-yes={(given !== "" && verdicts[i]) || undefined}>
                <span>{r.date}{i === LAST && <small>남은 식</small>}</span>
                <code>{r.src}</code>
                <b key={v + given}>{v}</b>
              </li>
            );
          })}
        </ol>
      </div>
      <p className={s.rxWhy}><Held show={why} all={[...Object.values(WHY), EMPTY, SAME]} className={s.rxIn} /></p>
      <p className={e.note}>
        판정은 모두 이 브라우저가 계산했어요. ‘칸이 넘긴 값’도 이 브라우저의 type="number" 칸에 글자를 넣고 돌려받은 값이에요. 빨간 줄은 마지막 식과 다르게 답한 식이에요.
      </p>
    </div>
  );
}
