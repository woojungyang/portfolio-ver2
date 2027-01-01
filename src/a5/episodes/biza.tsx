// BIZA SWAP (경력기술서 v3.1). One topic: amounts arrived as strings (the input field and the API balance) and every
// place that used them as numbers. Sources, all in biza-swap-front: withdraw comparison 7b47919 (05-06), 88c244b (05-16),
// Decimal by another developer ca109bc (05-22); decimals b00dda6, 1e80dc4, fc51038 (05-26), 1438557, 0ed9ee3, 3587dbd,
// 827f387 (06-21 to 06-28); regex 4843869, b00dda6, c77acf0, 1685317; check order 1685317, 876d45a (05-27), d70b2d0 (06-07);
// leftovers in pages/token/index.js at HEAD and 30b38e5 (07-22). Validation order, regex, decimal table and Decimal
// comparison in the demo are quoted from components/swap.js; the alert texts are the original strings in languages/ko.json
// and en.json. Numbers in the text were recomputed with the project's decimal.js 10.3.1. The wallet in the demo is fictional.
import { useMemo, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";
import { CompareDemo, RegexDemo } from "./bizaPrecision";

const onlyNumber = /^(\d+(\.\d+)?)$/;

type Tok = { sym: string; label: string; dec: number; bal: string; ko: { zero: string; lack: string; dec: string }; en: { zero: string; lack: string; dec: string } };
const TOKENS: Tok[] = [
  {
    sym: "BIZA", label: "BizAuto", dec: 4, bal: "120.5",
    ko: { zero: "현재 보유하신 BizAuto가 없습니다.", lack: "보유하신 BizAuto 수량이 부족합니다. BizAuto 수량을 확인해주세요.", dec: "입력수량은 최소한 0.0001 이어야합니다." },
    en: { zero: "You do not currently have BizAuto.", lack: "The amount of BizAuto you have is insufficient. Please check the amount of BizAuto.", dec: "The input quantity must be at least 0.0001" },
  },
  {
    sym: "BIZAPLG", label: "BIZAPLG", dec: 18, bal: "1.000000000000000001",
    ko: { zero: "현재 보유하신 BIZAPLG가 없습니다.", lack: "보유하신 BIZAPLG 수량이 부족합니다. BIZAPLG 수량을 확인해주세요.", dec: "입력수량은 최소한 0.000000000000000001 이어야합니다." },
    en: { zero: "You do not currently have BIZAPLG.", lack: "The amount of BIZAPLG you have is insufficient. Please check the amount of BIZAPLG.", dec: "The input quantity must be at least 0.000000000000000001" },
  },
  {
    sym: "BIZAMHK", label: "BIZAMHK", dec: 8, bal: "0",
    ko: { zero: "현재 보유하신 BIZAMHK가 없습니다.", lack: "보유하신 BIZAMHK 수량이 부족합니다. BIZAMHK 수량을 확인해주세요.", dec: "입력수량은 최소한 0.00000001 이어야합니다." },
    en: { zero: "You do not currently have BIZAMHK.", lack: "The amount of BIZAMHK you have is insufficient. Please check the amount of BIZAMHK.", dec: "The input quantity must be at least 0.00000001" },
  },
];
const COMMON = {
  ko: { empty: "버튼 비활성 (입력 전)", num: "수량은 숫자만 기입 가능합니다.", ok: "스왑하시겠습니까?" },
  en: { empty: "Button disabled (no input)", num: "Amount can only be entered in numbers.", ok: "Do you want to swap?" },
};

/* the quantities offered under the field, by token (the 18-decimal token has its own) */
const SAMPLES = [["12.3456", "12.34567", "1e3", ".5", "500"], ["1.000000000000000001", "1.000000000000000002", "0.5"]];
/* everything the line under the checks can say, by language (laid out together so the line keeps one height) */
const saidAll = (lang: "ko" | "en") => [
  COMMON[lang].empty,
  `확인 모달 → “${COMMON[lang].ok}”`,
  ...[COMMON[lang].num, ...TOKENS.flatMap((t) => [t[lang].zero, t[lang].lack, t[lang].dec])].map((x) => `알림 모달 → “${x}”`),
];
const SAID = { ko: saidAll("ko"), en: saidAll("en") };

/** exact decimal compare on strings (what decimal.js did), so the demo never goes through Number */
function cmp(a: string, b: string) {
  const [ai, af = ""] = a.split(".");
  const [bi, bf = ""] = b.split(".");
  const n = Math.max(af.length, bf.length);
  const A = BigInt(ai + af.padEnd(n, "0"));
  const B = BigInt(bi + bf.padEnd(n, "0"));
  return A === B ? 0 : A > B ? 1 : -1;
}

type St = "pass" | "fail" | "skip" | "wait";

function SwapDemo() {
  const [amount, setAmount] = useState("");
  const [ti, setTi] = useState(0);
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const [modal, setModal] = useState(false);
  const tok = TOKENS[ti];
  const m = { ...COMMON[lang], ...tok[lang] };

  const { steps, verdict, ok } = useMemo(() => {
    const checks: { label: string; code: string; test: () => boolean; msg: string }[] = [
      { label: "입력이 비어 있지 않은가", code: "formValues.amount == ''", test: () => amount !== "", msg: m.empty },
      { label: "숫자 형식인가", code: "onlyNumber.test(amount)", test: () => onlyNumber.test(amount), msg: m.num },
      { label: "보유 수량이 0이 아닌가", code: "balance == 0", test: () => cmp(tok.bal, "0") !== 0, msg: m.zero },
      { label: "보유 수량을 넘지 않는가", code: "new Decimal(amount).comparedTo(balance) > 0", test: () => cmp(amount, tok.bal) <= 0, msg: m.lack },
      {
        label: `소수점이 ${tok.dec}자리 이하인가`,
        code: "amount.split('.')[1].length <= amountLength",
        test: () => !amount.includes(".") || amount.split(".")[1].length <= tok.dec,
        msg: m.dec,
      },
    ];
    const out: { label: string; code: string; s: St }[] = [];
    let failed: string | null = null;
    for (const c of checks) {
      if (failed !== null) { out.push({ label: c.label, code: c.code, s: "skip" }); continue; }
      const pass = c.test();
      out.push({ label: c.label, code: c.code, s: pass ? "pass" : "fail" });
      if (!pass) failed = c.msg;
    }
    return { steps: out, verdict: failed ?? m.ok, ok: failed === null };
  }, [amount, tok, m.empty, m.num, m.zero, m.lack, m.dec, m.ok]);

  const numeric = onlyNumber.test(amount);
  const asNumber = numeric ? Number(amount) : NaN;
  const lossy = numeric && String(asNumber) !== amount.replace(/\.?0+$/, "") && amount.includes(".");
  const invalid = amount !== "" && !ok;
  const failAt = steps.findIndex((x) => x.s === "fail");
  const said = amount === "" ? m.empty : ok ? `확인 모달 → “${verdict}”` : `알림 모달 → “${verdict}”`;
  // plays by itself while on screen, one failure per check in the order the code asks:
  // the format, a balance of 0, more than the balance (by one unit at the 18th decimal), too many decimals, then a pass
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["1e3", 1900], ["스왑", 2500], ["[data-primary]", 900],
    ["BIZAMHK", 1400], ["500", 1700], ["스왑", 2500], ["[data-primary]", 900],
    ["BIZAPLG", 1400], ["1.000000000000000002", 2600], ["스왑", 2700], ["[data-primary]", 900],
    ["BIZA", 1400], ["12.34567", 1900], ["스왑", 2500], ["[data-primary]", 900],
    ["12.3456", 1900], ["스왑", 2500], ["[data-primary]", 900],
  ]);
  const samples = SAMPLES[ti === 1 ? 1 : 0], otherSamples = SAMPLES[ti === 1 ? 0 : 1];

  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>수량을 넣고 [스왑]을 눌러 보세요</span>
        <div className={e.seg} role="group" aria-label="언어">
          <button type="button" aria-pressed={lang === "ko"} onClick={() => setLang("ko")}>한국어</button>
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
        </div>
      </div>
      <div className={d.swap} data-stage="">
        <div className={d.wallet} style={{ position: "relative" }}>
          <p className={d.bzTitle}><span key={lang} className={d.tx}>{lang === "ko" ? "토큰 스왑" : "Token swap"}</span></p>
          <label>보낼 토큰</label>
          <div className={d.tokens} role="group" aria-label="토큰">
            {TOKENS.map((t, i) => (
              <button key={t.sym} type="button" aria-pressed={ti === i} onClick={() => { setTi(i); setAmount(""); setModal(false); }}>{t.sym}</button>
            ))}
          </div>
          <label htmlFor="biza-amount">수량</label>
          <input id="biza-amount" inputMode="decimal" autoComplete="off" placeholder="0" value={amount} aria-invalid={invalid} onChange={(ev) => { setAmount(ev.target.value.trim()); setModal(false); }} />
          <div className={d.bal}><span>보유</span><b key={tok.sym} className={`${d.mono} ${d.tx}`}>{tok.bal}</b></div>
          <div className={d.bal}><span>소수점 (decimals)</span><b key={tok.sym} className={`${d.mono} ${d.tx}`} style={{ ["--i" as string]: 1 }}>{tok.dec}자리</b></div>
          {/* always there, so the card keeps its height while quantities come and go */}
          <div className={d.bal}>
            <span>Number 로 읽으면</span>
            <b key={numeric ? String(asNumber) : "none"} className={`${d.mono} ${d.tx}`} style={{ color: lossy ? "#f04452" : undefined }}>{numeric ? String(asNumber) : "–"}</b>
          </div>
          {/* the other token's quantities are laid out under these, hidden, so the card keeps its height when the token changes */}
          <div className={d.hold} style={{ marginTop: 14 }}>
          <div aria-hidden="true" style={{ display: "flex", gap: 6, flexWrap: "wrap", visibility: "hidden" }}>
            {otherSamples.map((v) => <button key={v} type="button" tabIndex={-1} disabled className={e.btnGhost} style={{ height: 30, padding: "0 10px", fontSize: 12 }}>{v}</button>)}
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {samples.map((v, i) => (
              <button key={v} type="button" className={`${e.btnGhost} ${d.txb}`} style={{ height: 30, padding: "0 10px", fontSize: 12, color: "#4e5968", ["--i" as string]: i }} onClick={() => { setAmount(v); setModal(false); }}>
                {v}
              </button>
            ))}
          </div>
          </div>
          <button type="button" className={d.bzGo} disabled={amount === ""} onClick={() => setModal(true)}><span key={lang} className={d.tx}>{lang === "ko" ? "스왑" : "Swap"}</span></button>
          {modal && (
            <div className={d.bzScrim} role="dialog" aria-modal="true" aria-label={ok ? "확인" : "알림"}>
              <div className={d.bzModal}>
                <p>{verdict}</p>
                <div>
                  {ok && <button type="button" onClick={() => setModal(false)}>{lang === "ko" ? "취소" : "Cancel"}</button>}
                  <button type="button" data-primary="" onClick={() => setModal(false)}>{lang === "ko" ? "확인" : "OK"}</button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div data-stage="">
          <p className={d.bzSide}>[스왑]을 누르면 도는 검사, components/swap.js</p>
          <ol className={d.checks} data-stage="">
            {steps.map((x, i) => {
              const mark = amount !== "" && x.s === "pass" ? "✓" : amount !== "" && x.s === "fail" ? "!" : String(i + 1);
              return (
              <li key={i} data-s={amount === "" ? (i === 0 ? "wait" : "skip") : x.s} style={{ ["--i" as string]: i }}>
                <i key={mark}>{mark}</i>
                <div>
                  {x.label}
                  <br />
                  <code>{x.code}</code>
                </div>
              </li>
              );
            })}
          </ol>
          <div className={d.verdict} data-ok={(ok && amount !== "") || undefined} data-bad={(!ok && amount !== "") || undefined} aria-live="polite">
            <Held show={said} all={SAID[lang]} className={d.tx} style={{ ["--i" as string]: amount === "" ? 0 : failAt < 0 ? steps.length : failAt + 1 }} />
          </div>
        </div>
      </div>
      <p className={e.note}>
        지갑과 잔액은 가상이에요. 검사 순서와 정규식, 토큰별 소수점, 알림 문구는 원래 코드와 번역 파일 그대로예요. 토큰 조합 제한 검사만 뺐어요.
      </p>
    </div>
  );
}

export const biza: Episode = {
  slug: "biza",
  company: "허그소프트",
  name: "BIZA SWAP",
  period: "2022.04.07 – 2022.06.29",
  title: ["문자열 ‘100’ 은", "‘20’ 보다 작다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js 12", "axios", "SCSS", "react-i18next", "decimal.js"],
  intro: [
    "잔액이 20 인 지갑에서 100 을 보내려는 입력이 잔액 검사를 통과하는 코드였어요. 제가 출금 화면에 쓴 비교였어요.",
    "BIZA 는 독자 암호화폐를 보관하고 다른 화폐로 바꾸거나 보낼 수 있는 개인 지갑 웹앱이에요. 저는 프론트엔드 개발을 맡았고, 이 저장소 커밋 195개 가운데 161개가 제 것이에요.",
    "이 지갑의 수량은 입력 칸에서도, API 응답에서도 문자열로 왔어요. 문자열을 숫자처럼 쓴 곳은 크기 비교 말고도 자릿수와 형식 검사에 있었고, 마지막 코드에도 두 곳이 남아 있어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "출금 화면의 문자열 비교", log: "5월 6일부터 22일까지, 출금 화면은 보낼 수량과 잔액을 문자열 그대로 > 로 비교했어요." },
    {
      t: "p",
      c: (
        <>
          입력 칸의 값은 <code>type="number"</code> 칸이어도 문자열이고, API 가 준 잔액도 문자열이었어요. 제가 5월 6일에 쓴 출금 화면의 잔액 검사는 이 두 문자열을{" "}
          <code>&gt;</code> 로 바로 비교했어요. 5월 16일에는 오른쪽 값을 주소의 query 에서 API 잔액으로 바꿨지만, 여전히 문자열끼리의 비교였어요.
        </>
      ),
    },
    {
      t: "code",
      title: "pages/token/[token]/withdraw.js",
      src: "biza-swap-front",
      lines: [
        { t: "// 5월 6일, 제 커밋" },
        { t: "if (formValues.amount", m: "bad" },
        { t: "    > router.query.balance) {", m: "bad" },
        { t: "" },
        { t: "// 5월 16일, 제 커밋" },
        { t: "if (formValues.amount > balance) {", m: "bad" },
        { t: "" },
        { t: "// 5월 22일, 다른 개발자의 커밋" },
        { t: "if ((new Decimal(formValues.amount))", m: "add" },
        { t: "      .comparedTo(balance) > 0) {", m: "add" },
      ],
      cap: "세 줄 모두 보낼 수량이 잔액보다 큰지 묻는 조건이에요. 주석은 이 글에서 붙였고, 긴 조건은 두 줄로 나눴어요.",
    },
    { t: "demo", wide: true, el: <CompareDemo /> },
    {
      t: "p",
      c: (
        <>
          문자열끼리 <code>&gt;</code> 로 비교하면 숫자의 크기가 아니라 앞 글자부터 차례로 비교해요. ‘100’ 과 ‘20.0000’ 은 첫 글자 ‘1’ 과 ‘2’ 에서 결과가
          정해져서, <b>잔액보다 많은 100 이 검사를 통과</b>해요. 잔액이 120.5 인데 9 를 보내면 반대로 ‘9’ 가 ‘1’ 보다 커서 막혀요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          출금 메뉴는 그때까지 화면에 보이지 않았어요. 5월 22일에 다른 개발자가 입금과 출금 메뉴를 화면에 보이게 하면서, 같은 날 이 비교를 <code>decimal.js</code> 의{" "}
          <code>Decimal</code> 로 바꿨어요. Decimal 은 문자열을 받아 자릿수를 잃지 않고 숫자로 비교해요. 저는 5월 27일에 스왑 화면의 잔액 검사를 같은 비교로
          만들었어요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          두 값을 <code>Number</code> 로 감싸도 위의 두 경우는 맞게 나와요. 틀리는 건 소수 18자리인 BIZAPLG 예요. Number 는 유효숫자를 15자리에서 17자리까지만
          담아서, 끝자리만 다른 1.000000000000000001 과 1.000000000000000002 를 둘 다 1 로 읽어요.
        </>
      ),
    },
    { t: "p", c: "크기를 맞게 비교해도 질문이 하나 남았어요. 소수 0자리 토큰과 18자리 토큰이 한 지갑에 있으면, 몇 자리까지가 보낼 수 있는 수량일까요?" },

    { t: "act", n: 2, title: "토큰마다 다른 소수 자릿수", log: "받을 수량을 몇 자리로 자를지, 5월 26일부터 6월 28일까지 여섯 가지 식으로 정했어요." },
    {
      t: "p",
      c: "코드의 자릿수 표 기준으로 MATIC 과 OBSR 은 소수 0자리, BIZA 는 4자리, BIZAMHK 는 8자리, BIZAPLG 는 18자리예요. 스왑 화면은 두 군데에서 자릿수를 써요. 입력한 수량이 몇 자리를 넘는지 검사할 때와, 받을 수량을 몇 자리로 보여 줄 때예요. 입력 검사는 5월 27일부터 끝까지 API 가 주는 decimals 값을 썼어요. 받을 수량 쪽은 자릿수를 정하는 식이 여섯 번 바뀌었어요.",
    },
    {
      t: "code",
      title: "받을 수량의 toFixed( ) 에 넣은 자릿수",
      src: "biza-swap-front",
      lines: [
        { t: "// 5월 26일, 보낼 토큰의 잔액 문자열" },
        { t: "response.data.balance", m: "bad" },
        { t: "  .split('.')[1].length", m: "bad" },
        { t: "// 5월 26일, 표에서 받을 토큰" },
        { t: "tokenLength[", m: "add" },
        { t: "  options[selectedOpionIndex]?.symbol]", m: "add" },
        { t: "// 6월 21일, 새 화면. 보낼 토큰" },
        { t: "tokenLength[selectValue]", m: "bad" },
        { t: "// 6월 22일, 늘 undefined" },
        { t: "tokenLength[formValues.symbol]", m: "bad" },
        { t: "// 6월 23일, 보낼 토큰" },
        { t: "tokenLength[fromToken.symbol]", m: "bad" },
        { t: "// 6월 28일, 받을 토큰" },
        { t: "tokenLength[toToken.symbol]", m: "add" },
      ],
      cap: "초록 줄은 받을 토큰의 자릿수, 빨간 줄은 그 밖의 값으로 자르는 식이에요. 주석은 이 글에서 붙였고, 긴 식은 두 줄로 나눴어요.",
    },
    {
      t: "p",
      c: (
        <>
          5월 26일의 첫 식은 보낼 토큰의 잔액 문자열에서 자릿수를 거꾸로 알아냈어요. 잔액이 ‘120.5000’ 이면 점 뒤가 네 글자니까 4자리라는 식이에요. 받을 토큰이
          아니라 보낼 토큰의 자릿수가 나오고, 잔액이 ‘120’ 처럼 점 없이 오면 <code>split('.')[1]</code> 이 undefined 라 예외가 나요. 처음에는 이 줄을{" "}
          <code>if (balance)</code> 안에 넣었는데, 바로 위의 <code>setBalance</code> 가 넣은 값은 다음 렌더링에서야 balance 에 들어와요. 첫 응답 때는 자릿수가
          정해지지 않아서 받을 수량이 <code>toFixed(0)</code> 으로 정수처럼 보였고, 같은 날 이 조건을 지웠어요.
        </>
      ),
    },
    {
      t: "p",
      c: "같은 날 토큰마다 자릿수를 표 하나에 적었어요. 커밋 메시지는 ‘스왑 자리수 변경’이고, 받을 수량을 그리는 toFixed 여섯 곳이 전부 이 표에서 받을 토큰의 값을 찾게 바뀌었어요.",
    },
    {
      t: "p",
      c: (
        <>
          이 규칙은 6월 21일에 새로 만든 스왑 화면에 옮겨지지 않았어요. 보낼 토큰과 받을 토큰을 둘 다 고르는 /token 화면에서, 저는 받을 수량을 보낼 토큰의
          자릿수로 자르는 식부터 다시 썼어요. 다음 날 바꾼 <code>tokenLength[formValues.symbol]</code> 은 폼에 amount 하나뿐이라 늘 undefined 였고,
          decimal.js 의 toFixed 는 자릿수를 받지 못하면 곱한 값을 자르지 않고 그대로 보여 줘요. 6월 23일에 보낼 토큰으로 돌아갔다가, 6월 28일에 받을 토큰의
          자릿수로 고쳤어요. 이제 BIZA 를 보내고 BIZAMHK 를 받으면 받을 수량이 4자리가 아니라 8자리로 보여요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          입력 자릿수 검사는 <code>amount.split('.')[1].length</code> 처럼 입력 문자열을 점에서 잘라 글자 수를 봐요. 그러려면 그 문자열이 먼저 숫자 모양이어야
          했어요.
        </>
      ),
    },

    { t: "act", n: 3, title: "‘숫자인가’를 묻는 정규식 네 벌", log: "5월 9일부터 27일까지 스왑 화면의 정규식은 네 벌을 거쳤고, 앞의 세 벌은 서로 다른 입력에서 틀렸어요." },
    {
      t: "p",
      c: (
        <>
          스왑 화면의 수량 칸은 5월 9일부터 <code>type="number"</code> 였어요. 이 칸은 쉼표처럼 숫자가 아닌 글자가 들면 값을 빈 문자열로 바꿔서 넘겨요. 그런데
          HTML 이 숫자로 인정하는 1e3, .5, -1 은 그대로 넘겨요. 정규식은 칸이 넘긴 값 가운데 지갑 수량으로 받을 것을 골라야 했어요.
        </>
      ),
    },
    { t: "demo", wide: true, el: <RegexDemo /> },
    {
      t: "p",
      c: (
        <>
          5월 9일의 첫 식은 정수만 받아서 12.5 를 거절했어요. 5월 26일에 소수를 받으려고 바꾼 식은 점을 필수로 만들어서, 이번에는 500 을 거절했어요. 같은 날 다시
          고친 식은 점 앞에 역슬래시가 없었어요. 정규식에서 <code>.</code> 은 아무 글자 하나라서, 1e3 의 e 를 소수점처럼 받고 통과시켜요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          5월 27일의 네 번째 식 <code>{"/^(\\d+(\\.\\d+)?)$/"}</code> 는 숫자, 그리고 있을 때만 점과 숫자를 받아요. 500 과 12.5 는 통과하고 1e3, .5, -1 은
          거절해요. 정규식을 통과한 문자열은 고치지 않고 서버로 가요. 요청 본문이 <code>amount: formValues.amount.trim()</code> 이라서, 1e3 이 통과하면 서버는
          1000 이 아니라 ‘1e3’ 이라는 글자를 받아요.
        </>
      ),
    },
    { t: "p", c: "5월 27일에는 형식, 크기, 자릿수 검사가 모두 스왑 화면에 들어왔어요. 남은 일은 셋 가운데 무엇을 먼저 물을지였어요." },

    { t: "act", n: 4, title: "검사 순서와 남은 코드", log: "6월 7일에 보유 0 검사를 크기 비교 앞에 넣으면서 순서가 정해졌어요. 마지막 코드에는 문자열과 Number 를 숫자 대신 쓴 곳이 두 군데 남았어요." },
    {
      t: "p",
      c: "[스왑] 버튼은 숫자 형식, 아직 지원하지 않는 토큰 조합, 보유 0, 보유 초과, 소수 자릿수 순서로 검사해요. 하나라도 걸리면 그 이유 하나만 알림으로 띄우고 멈춰요.",
    },
    {
      t: "code",
      title: "components/swap.js",
      src: "biza-swap-front",
      lines: [
        { t: "const onlyNumber = /^(\\d+(\\.\\d+)?)$/;", m: "hit" },
        { t: "" },
        { t: "if (!onlyNumber.test(amount)) {" },
        { t: "  setModal3(!modal3);     // 숫자만" },
        { t: "} else if (/* 지원 전 조합 */) {" },
        { t: "  setModal5(!modal5);     // 추후 공지" },
        { t: "} else if (balance == 0) {" },
        { t: "  setZeroModal(true);     // 보유 없음" },
        { t: "} else if (new Decimal(amount)", m: "hit" },
        { t: "    .comparedTo(balance) > 0) {", m: "hit" },
        { t: "  setLackModal(!lackModal);" },
        { t: "} else if (amount.includes('.')) {" },
        { t: "  if (amount.split('.')[1].length" },
        { t: "      <= amountLength)" },
        { t: "    setModal2(!modal2);   // 확인" },
        { t: "  else setModal6(!modal6); // 자릿수" },
        { t: "} else {" },
        { t: "  setModal2(!modal2);     // 확인" },
        { t: "}" },
      ],
      cap: "[스왑] 버튼의 onClick 이에요. formValues.amount 는 amount 로, (amountLength && amountLength) 는 amountLength 로 줄였고, 입력을 비우는 줄과 토큰 조합 조건은 뺐어요. 긴 조건은 나눠 적었고 주석은 이 글에서 붙였어요.",
    },
    {
      t: "p",
      c: (
        <>
          이 순서는 두 번에 나눠 생겼어요. 5월 27일 첫 커밋의 자릿수 검사는 점이 없는 500 에서 <code>split('.')[1]</code> 이 undefined 라 예외가 났고, 같은 날
          다음 커밋에서 점이 있을 때만 자릿수를 보게 고쳤어요. 그때 잔액을 넘긴 수량에 뜨던 알림은 ‘해당거래의 수수료가 BizAuto의 최소단위보다 작아 실행할 수
          없습니다.’ 였어요. 서버가 거래를 거절할 때 띄우던 알림을 잔액 검사에도 그대로 썼어요.
        </>
      ),
    },
    {
      t: "p",
      c: "6월 7일에 보유 0 검사를 크기 비교 앞에 넣고, 잔액을 넘기면 ‘보유하신 BizAuto 수량이 부족합니다.’ 를 띄우게 바꿨어요. 잔액이 0 인 사람은 ‘현재 보유하신 BizAuto가 없습니다.’ 를 먼저 봐요. 6월 21일에 만든 /token 화면에도 같은 순서를 옮겼어요. 아래 데모가 이 순서대로 형식, 보유 0, 보유 초과, 자릿수에서 한 번씩 걸린 뒤 마지막에 통과해요.",
    },
    { t: "demo", wide: true, el: <SwapDemo /> },
    { t: "h3", c: "끝까지 남은 두 곳" },
    {
      t: "p",
      c: "두 곳 모두 /token 화면에서 받을 수량을 그리는 코드예요. 1막의 비교와 같은 종류로, 문자열과 Number 를 숫자 대신 썼어요.",
    },
    {
      t: "code",
      title: "pages/token/index.js",
      src: "biza-swap-front",
      lines: [
        { t: "new Decimal(" },
        { t: "  // Number 곱셈" },
        { t: "  formValues.amount *", m: "bad" },
        { t: "    // 문자열 비교" },
        { t: "    (swapInfo?.ratio?.split(':')[0] >=", m: "bad" },
        { t: "      swapInfo?.ratio?.split(':')[1]", m: "bad" },
        { t: "      ? swapInfo?.ratio?.split(':')[0]" },
        { t: "      : … exchangeRate[swapInfo.ratio])" },
        { t: ").toFixed(tokenLength[toToken.symbol])" },
      ],
      cap: "받을 수량 칸의 value 예요. 비율이 빈 값일 때의 분기는 … 로 줄였고, 주석은 이 글에서 붙였어요.",
    },
    {
      t: "p",
      c: (
        <>
          첫째는 곱셈이에요. <code>formValues.amount * 비율</code> 은 Decimal 에 들어가기 전에 Number 로 계산돼요. 3 × 0.1 은 0.30000000000000004 가 되고, 이
          값을 18자리로 자르면 0.300000000000000040 이 보여요. <code>new Decimal(formValues.amount).times(비율)</code> 처럼 Decimal 안에서 곱해야
          0.300000000000000000 이 나와요. 서버로 보내는 수량은 입력한 문자열 그대로라서, 이 오차는 화면의 받을 수량 칸에만 나타나요. 잔액은 5월 9일부터
          서버에서 다시 받아 썼는데, 받을 수량은 끝까지 브라우저가 Number 로 곱했어요.
        </>
      ),
    },
    {
      t: "p",
      c: "둘째는 비율 비교예요. ‘1:10’ 같은 비율을 : 로 나눈 두 문자열을 >= 로 비교해요. 코드의 비율 표에 있는 ‘1:10’, ‘1:100’, ‘1:1000’, ‘1:1’, ‘0:0’ 에서는 숫자로 비교한 결과와 같아요. ‘2:10’ 같은 비율이 오면 ‘2’ >= ‘10’ 이 true 가 돼요.",
    },
    {
      t: "p",
      c: "자릿수도 세 곳에 따로 적혀 있어요. 받을 수량은 코드의 표를, 입력 검사는 API 의 decimals 를, 최소 수량 알림은 번역 파일의 문장을 봐요. 7월 22일에 QTCON 을 추가하면서 표에는 4자리를 적었는데, 최소 수량 알림은 한국어가 0.0001, 영어가 0.00000001 이에요.",
    },
    {
      t: "p",
      c: "이 화면에 남은 건 수량 문자열 하나를 형식, 보유, 크기, 자릿수 순서로 묻는 검사예요. 사용자는 걸린 이유를 토큰 이름이 든 문장 하나로 들어요. 위의 세 가지는 고치지 못한 채 끝났어요. 6월 29일 뒤로 이 화면을 고친 커밋은 7월 22일의 토큰 추가 하나예요.",
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["pages/token/[token]/withdraw.js 이력", "5-06 문자열 비교 (7b47919), 5-16 API 잔액과 비교 (88c244b), 5-22 Decimal 로 교체 (다른 개발자의 커밋 ca109bc)"],
        ["커밋 8faa904, 2548c4e (5-22, 다른 개발자)", "입금, 출금 메뉴 노출"],
        ["커밋 b00dda6, 1e80dc4, fc51038 (5-26)", "잔액 문자열에서 자릿수, if (balance) 삭제, 토큰별 자릿수 표"],
        ["커밋 1438557, 0ed9ee3, 3587dbd, 827f387 (6-21, 22, 23, 28)", "새 스왑 화면의 받을 수량 자릿수: selectValue, formValues.symbol, fromToken, toToken"],
        ["커밋 4843869 (5-09), b00dda6, c77acf0 (5-26), 1685317 (5-27)", "정규식 네 벌"],
        ["커밋 1685317, 876d45a (5-27)", "스왑 화면 Decimal 비교, API decimals 로 자릿수 검사, 점 없는 수량의 예외 수정"],
        ["커밋 d70b2d0 (6-07)", "보유 0 검사, 수량 부족 알림"],
        ["커밋 0b6e592 (4-28), 4843869 (5-09)", "잔액 Number 뺄셈, 서버 잔액 다시 받기"],
        ["커밋 30b38e5 (7-22)", "QTCON 자릿수 표, 번역 문구 swaperroramout4"],
        ["components/swap.js, pages/token/index.js", "검사 순서, 받을 수량 계산, 비율 비교 (마지막 코드)"],
        ["languages/ko.json, en.json", "amounterror, swaperroralert, swaperroramout1-4, zeroswap*, lackswap*"],
        ["package.json, node_modules/decimal.js", "decimal.js 10.3.1, 본문의 계산값은 이 버전으로 다시 계산"],
        ["git log --all, biza-swap-front", "커밋 195개 가운데 본인 161개 (병합 커밋 포함)"],
        ["경력기술서 v3.1, BIZA SWAP", "개요, 기간, 투입인원, 주요업무 (민감 데이터 입력의 유효성 검사)"],
      ],
    },
  ],
  omitted: [
    "실시간 환율 SSR: 저장소에 getServerSideProps 가 없고 환율은 비율 표로 계산돼, 코드로는 보여 주지 않음",
    "Next.js 전환과 언어 쿠키: 이 편의 주제(수량을 숫자로 읽기)와 달라 뺌. 언어 쿠키 수정은 다른 개발자의 커밋",
    "교환 비율 state 수정 (6-22부터 6-29까지 커밋 열한 개): setState 직후 state 읽기와 중복 요청 이야기라 이 편에서 뺌",
  ],
};
