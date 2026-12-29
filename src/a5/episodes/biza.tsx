// BIZA SWAP (경력기술서 v3.1). Validation order, regex, decimal table and Decimal comparison are quoted from
// biza-swap-front components/swap.js (Next 12, decimal.js 10); the alert texts are the original strings in
// languages/ko.json · en.json (swaperroramout1-3, zeroswap*, lackswap*). Balance and decimals came from the
// API (response.data.balance · response.data.decimals). The wallet in the demo is fictional.
import { useMemo, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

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
  const samples = ti === 1 ? ["1.000000000000000001", "1.000000000000000002", "0.5"] : ["12.3456", "12.34567", "1,000", ".5", "1e3", "500"];

  return (
    <div className={e.demo}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>수량을 넣고 [스왑]을 눌러 보세요</span>
        <div className={e.seg} role="group" aria-label="언어">
          <button type="button" aria-pressed={lang === "ko"} onClick={() => setLang("ko")}>한국어</button>
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
        </div>
      </div>
      <div className={d.swap}>
        <div className={d.wallet} style={{ position: "relative" }}>
          <p className={d.bzTitle}>{lang === "ko" ? "토큰 스왑" : "Token swap"}</p>
          <label>보낼 토큰</label>
          <div className={d.tokens} role="group" aria-label="토큰">
            {TOKENS.map((t, i) => (
              <button key={t.sym} type="button" aria-pressed={ti === i} onClick={() => { setTi(i); setAmount(""); setModal(false); }}>{t.sym}</button>
            ))}
          </div>
          <label htmlFor="biza-amount">수량</label>
          <input id="biza-amount" inputMode="decimal" autoComplete="off" placeholder="0" value={amount} aria-invalid={invalid} onChange={(ev) => { setAmount(ev.target.value.trim()); setModal(false); }} />
          <div className={d.bal}><span>보유</span><b className={d.mono}>{tok.bal}</b></div>
          <div className={d.bal}><span>소수점 (decimals)</span><b className={d.mono}>{tok.dec}자리</b></div>
          {numeric && (
            <div className={d.bal}>
              <span>Number 로 읽으면</span>
              <b className={d.mono} style={{ color: lossy ? "#f04452" : undefined }}>{String(asNumber)}</b>
            </div>
          )}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
            {samples.map((v) => (
              <button key={v} type="button" className={e.btnGhost} style={{ height: 30, padding: "0 10px", fontSize: 12, color: "#4e5968" }} onClick={() => { setAmount(v); setModal(false); }}>
                {v}
              </button>
            ))}
          </div>
          <button type="button" className={d.bzGo} disabled={amount === ""} onClick={() => setModal(true)}>{lang === "ko" ? "스왑" : "Swap"}</button>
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
        <div>
          <p className={d.bzSide}>[스왑]을 누르면 도는 검사 · components/swap.js</p>
          <ol className={d.checks}>
            {steps.map((x, i) => (
              <li key={i} data-s={amount === "" ? (i === 0 ? "wait" : "skip") : x.s}>
                <i>{amount !== "" && x.s === "pass" ? "✓" : amount !== "" && x.s === "fail" ? "!" : i + 1}</i>
                <div>
                  {x.label}
                  <br />
                  <code>{x.code}</code>
                </div>
              </li>
            ))}
          </ol>
          <div className={d.verdict} data-ok={(ok && amount !== "") || undefined} data-bad={(!ok && amount !== "") || undefined} aria-live="polite">
            {amount === "" ? m.empty : ok ? `확인 모달 → “${verdict}”` : `알림 모달 → “${verdict}”`}
          </div>
        </div>
      </div>
      <p className={e.note}>
        지갑과 잔액은 가상이에요. 검사 순서와 정규식, 토큰별 소수점, 알림 문구는 원래 코드와 번역 파일 그대로입니다 (토큰 조합 제한 검사만 뺐어요). BIZAPLG 를 골라
        18자리 수량을 넣고 ‘Number 로 읽으면’을 보세요.
      </p>
    </div>
  );
}

export const biza: Episode = {
  slug: "biza",
  company: "허그소프트",
  name: "BIZA SWAP",
  period: "2022.04.07 – 2022.06.29",
  title: ["18자리 수량을", "Number() 로 비교하면"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js 12", "axios", "SCSS", "react-i18next", "decimal.js"],
  intro: [
    "독자 암호화폐를 보관하고, 화폐끼리 바꾸고, 보낼 수 있는 개인 지갑 웹앱이에요. 첫 구조 설계부터 컴포넌트 분리, API 연동, 퍼블리싱까지 프론트엔드는 저 혼자 맡았습니다.",
    "먼저 문제 하나. 자바스크립트에서 아래 식의 결과는 뭘까요?",
  ],
  blocks: [
    { t: "act", n: 1, title: "18자리 수량을 Number 로 비교하면", log: "보유량보다 많이 보내려는 입력을, 자바스크립트 숫자로는 막을 수 없었어요." },
    {
      t: "quiz",
      file: "// 지갑 잔액은 1.000000000000000001 BIZAPLG, 사용자가 같은 수량을 보내려고 한다",
      code: [
        { t: "const balance = '1.000000000000000001'   // API 응답 (decimals: 18)" },
        { t: "const amount  = '1.000000000000000002'   // 사용자 입력" },
        { t: "" },
        { t: "Number(amount) > Number(balance)", m: "bad" },
      ],
      q: "보유량보다 많이 보내려는 입력인데, 이 비교는 무엇을 돌려줄까요?",
      options: ["true", "false", "에러"],
      answer: 1,
      explain: [
        <><code>Number</code> 는 64비트 부동소수점이라 유효숫자가 15자리에서 17자리뿐이에요. 두 값 모두 <code>1</code> 로 읽혀서 <b>더 많이 보내는 입력이 통과</b>합니다.</>,
        <>이 지갑의 토큰 중 BIZAPLG 는 소수점이 18자리였어요. 그래서 잔액 비교는 처음부터 <code>Number</code> 가 아니라 문자열을 그대로 다루는 <code>decimal.js</code> 로 했습니다.</>,
      ],
    },
    { t: "demo", wide: true, el: <SwapDemo /> },
    { t: "act", n: 2, title: "검사의 순서를 설계했어요", log: "형식, 보유, 잔액, 자릿수. 앞 단계가 뒤 단계의 전제를 지키도록 쌓았어요." },
    { t: "h2", c: "토큰마다 ‘1’의 크기가 달랐어요" },
    {
      t: "p",
      c: (
        <>
          코인은 내부적으로 정수로 저장되고, 몇 자리를 소수점 아래로 볼지(decimals)는 토큰마다 정해져 있어요. 이 지갑은 BIZA 4자리, BIZAMHK 8자리, MATIC 0자리,
          BIZAPLG 는 18자리였습니다. 그래서 ‘12.34567 BIZA’ 같은 입력은 서버로 보낼 수 없는 수량이에요. 서버가 거절하기 전에, 어디가 틀렸는지 화면에서 먼저 알려
          줘야 했습니다.
        </>
      ),
    },
    {
      t: "code",
      title: "components/swap.js · 스왑 버튼",
      src: "biza-swap-front",
      lines: [
        { t: "const onlyNumber = /^(\\d+(\\.\\d+)?)$/;", m: "hit" },
        { t: "const tokenLength = { BIZA: 4, MATIC: 0, BIZAPLG: 18, OBSR: 0, BIZAMHK: 8 };", m: "hit" },
        { t: "" },
        { t: "onClick={() => {" },
        { t: "  if (!onlyNumber.test(formValues.amount)) {" },
        { t: "    formValues.amount = '';" },
        { t: "    setModal3(!modal3);              // 숫자만 입력" },
        { t: "  } else if (/* 아직 열리지 않은 토큰 조합 */) {" },
        { t: "    setModal5(!modal5);              // 추후 공지" },
        { t: "  } else if (balance == 0) {" },
        { t: "    setZeroModal(true);              // 보유 수량 없음" },
        { t: "  } else if (new Decimal(formValues.amount).comparedTo(balance) > 0) {", m: "hit" },
        { t: "    setLackModal(!lackModal);        // 수량 부족" },
        { t: "  } else if (formValues.amount.includes('.')) {" },
        { t: "    if (formValues.amount.split('.')[1].length <= amountLength) setModal2(!modal2);" },
        { t: "    else setModal6(!modal6);         // 소수점 초과" },
        { t: "  } else {" },
        { t: "    setModal2(!modal2);              // 확인 모달" },
        { t: "  }" },
        { t: "}}" },
      ],
      cap: "토큰 조합 조건만 줄였어요. amountLength 는 API 가 주는 decimals 값입니다.",
    },
    { t: "h2", c: "순서에는 이유가 있어요" },
    {
      t: "steps",
      items: [
        ["형식을 가장 먼저 봐요.", <>숫자가 아닌 문자열로 <code>new Decimal()</code> 을 만들면 예외가 나요. 정규식을 통과한 값만 다음 단계로 넘겨서, 뒤의 검사들이 ‘숫자’라는 전제를 믿을 수 있게 했어요.</>],
        ["정규식은 Number() 보다 좁게.", <><code>Number('1e3')</code> 은 1000, <code>Number('.5')</code> 는 0.5 로 통과하지만, 지갑 수량으로는 모호해요. <code>{"/^(\\d+(\\.\\d+)?)$/"}</code> 는 ‘숫자 + 선택적 소수부’만 받아 <code>1,000</code>, <code>.5</code>, <code>1e3</code>, <code>-1</code> 을 모두 거절해요. 데모에서 눌러 보세요.</>],
        ["보유가 0이면 그 이유만.", "잔액이 없는 사람에게 ‘수량 부족’보다 ‘보유하신 토큰이 없다’가 정확한 다음 행동(충전)을 알려 줘요."],
        ["그다음 잔액, 마지막에 자릿수.", "넘치는 수량인지가 더 큰 실수라 먼저 알려 주고, 자릿수는 맨 끝에서 고르게 했어요."],
      ],
    },
    {
      t: "p",
      c: (
        <>
          빈 입력일 때는 아예 다른 버튼(<code>GbuttonMd disabled</code>)을 그려서, 눌러 놓고 오류를 보는 일이 없게 했어요. 알림 문구는 전부 i18n 키로 빼고, 언어
          선택은 쿠키에 저장해 새로고침 뒤에도 유지되게 했습니다.
        </>
      ),
    },
    { t: "h2", c: "그리고, 착수 직후 프레임워크가 바뀌었어요" },
    {
      t: "p",
      c: "이 프로젝트는 React 로 시작했다가 착수 직후 Next.js 로 바뀌었습니다. 실시간 환율로 송금하고 환전하는 지갑을, 전환 이유를 정리할 시간도 없이 바로 만들어야 했어요. 선임 개발자와 CSR 과 SSR 기준으로 React 와 Next.js 의 차이를 정리하고, 이 서비스에서 서버 렌더링이 필요한 지점을 먼저 정의한 뒤, 공식 문서로 라우팅과 데이터 패칭을 익히며 작은 기능부터 옮겼어요.",
    },
    { t: "quote", c: "금액을 다루는 화면에서 검사는 ‘막는 것’이 아니라, 사용자에게 다음에 무엇을 해야 하는지 알려 주는 것이다." },
    { t: "p", c: "입력 검사는 이렇게 정리됐어요. 그런데 ‘토큰마다 1의 크기가 다르다’는 문제는, 이번엔 숫자를 보여 주는 쪽에서 다시 나왔어요." },
    { t: "act", n: 3, title: "이틀 동안 같은 숫자를 네 번 고쳤어요", log: "교환 비율 하나에 커밋 네 개. 고친 곳은 증상이었고, 원인은 그대로 남아 있었어요." },
    { t: "h2", c: "이틀 동안 ‘비율 에러’ 커밋이 네 개였어요" },
    { t: "p", c: "BIZA 는 석 달짜리였고, 이 저장소 커밋 161개가 제 것이에요. 그중 35개는 메시지에 ‘검수문서’가 붙은, 검수 항목을 반영한 커밋이에요. 기능은 master_token, master_swap, master_message 처럼 브랜치를 나눠 작업했어요. diff 를 다시 읽으면 숫자 검증 말고도 다섯 가지 문제가 보여요. 비동기 처리에서 두 번, 서버 값의 모양에 기댄 곳에서 두 번, 복사한 코드에서 한 번이에요." },
    { t: "facts", items: [["2022-04 · 구조 · 화면", "70"], ["2022-05 · 기능 · 검수", "66"], ["2022-06 · 스왑 수정", "24"], ["2022-07 · 토큰 추가", "1"]] },
    { t: "h3", c: "1. 교환 비율이 이전 토큰 기준으로 나왔어요" },
    {
      t: "p",
      c: "스왑 화면에서 보낼 토큰과 받을 토큰을 고르면 교환 비율이 표시돼요. 6월 22일과 23일, 이 비율 하나로 커밋이 네 개 있어요. 앞의 셋은 한두 줄짜리예요.",
    },
    {
      t: "steps",
      items: [
        ["bb39129 ‘교환비율 에러’", <><code>swapInfo !== ''</code> 를 <code>swapInfo != ''</code> 로 바꿨어요. swapInfo 가 빈 문자열이었다가 객체가 되는, 타입이 두 가지인 state 였어요.</>],
        ["97dccfd ‘비율 수정’", <>토큰을 바꿀 때 <code>setSwapInfo('')</code> 로 이전 비율을 지우는 줄을 넣었어요.</>],
        ["4392177 ‘비율 수정’", <>요청 조건을 <code>&amp;&amp;</code> 에서 <code>||</code> 로 바꿔, 한쪽만 골라도 비율을 요청하게 했어요.</>],
        ["3587dbd ‘비율 에러’", "state 모양을 고정하고, 자릿수 기준을 고쳤어요. 아래 diff 예요."],
      ],
    },
    {
      t: "diff",
      title: "pages/token/index.js",
      labels: ["수정 전", "3587dbd · 2022-06-23"],
      before: [
        { t: "const [swapInfo, setSwapInfo] = useState('');", m: "del" },
        { t: "" },
        { t: "setSwapInfo(object);", m: "del" },
        { t: "" },
        { t: "? swapInfo != ''", m: "del" },
        { t: "  … .toFixed(tokenLength[formValues.symbol])", m: "del" },
        { t: "<p>{swapInfo != '' ? swapInfo.rate : '-'} %</p>", m: "del" },
      ],
      after: [
        { t: "const initSwapInfo = { rate: '', ratio: '' };", m: "add" },
        { t: "const [swapInfo, setSwapInfo] = useState(initSwapInfo);", m: "add" },
        { t: "setSwapInfo({ rate: object.rate, ratio: object.ratio });", m: "add" },
        { t: "" },
        { t: "? swapInfo.ratio != ''", m: "add" },
        { t: "  … .toFixed(tokenLength[fromToken.symbol])", m: "hit" },
        { t: "<p>{swapInfo.rate != '' ? swapInfo.rate : '-'} %</p>", m: "add" },
      ],
      cap: "빈 값도 같은 모양의 객체로 두고, 소수점 자릿수는 입력 폼이 아니라 실제로 보낼 토큰에서 가져와요.",
    },
    {
      t: "p",
      c: "토큰마다 소수점 자릿수가 달라서, 받을 수량은 보낼 토큰의 자릿수로 잘라야 해요. 수정 전에는 formValues.symbol 을 기준으로 잘랐는데, 보낼 토큰을 바꿔도 폼 값은 그대로라 다른 토큰의 자릿수가 적용될 수 있었어요. 위에서 다룬 ‘토큰마다 1의 크기가 다르다’는 문제가 표시 쪽에서 한 번 더 나왔어요.",
    },
    {
      t: "code",
      title: "pages/token/index.js (3587dbd 이후의 코드)",
      src: "지금 다시 읽으면 남아 있는 것",
      lines: [
        { t: "const changeToken = () => {" },
        { t: "  setFromToken(toToken);" },
        { t: "  setToToken(fromToken);" },
        { t: "  exchaneToken();          // 아직 이전 fromToken 으로 요청", m: "hit" },
        { t: "};" },
        { t: "" },
        { t: ".then((response) => {" },
        { t: "  setSwapList(response.data.token_lists);" },
        { t: "  swapList.forEach((object) => {   // 방금 받은 목록이 아니라 이전 목록", m: "hit" },
        { t: "    if (object.symbol == toToken.symbol) setSwapInfo({ … });" },
        { t: "  });" },
        { t: "})" },
        { t: "" },
        { t: "useEffect(() => { … exchaneToken(); }, [fromToken, toToken]);", m: "hit" },
      ],
      cap: "주석은 이 글에서 붙였어요. 코드는 커밋 그대로예요.",
    },
    {
      t: "p",
      c: "네 번째 커밋 뒤에도 원인 두 개가 남아 있어요. 첫째, setSwapList 는 다음 렌더링에서야 반영되는데 바로 아래 줄에서 swapList 를 읽어요. 그래서 비율은 방금 받은 응답이 아니라 직전 응답의 목록에서 찾아져요. 둘째, 위아래 바꾸기 버튼은 state 를 바꾼 직후 exchaneToken 을 불러서 이전 방향으로 한 번 요청하고, useEffect 가 새 방향으로 한 번 더 요청해요. 두 응답 중 늦게 온 쪽이 화면에 남아요. 비율 커밋이 이틀 동안 이어진 건, 고친 곳이 증상이 보이는 표시 부분이었고 이 두 곳은 그대로였기 때문으로 보여요.",
    },
    { t: "h3", c: "2. 요청이 너무 많다는 응답에 새로고침으로 답했어요" },
    {
      t: "code",
      title: "pages/token/[token]/index.js",
      src: "커밋 12ed992 · 1d64f00 · 2022-05-20 ‘429 오류 처리’",
      lines: [
        { t: "useEffect(() => {" },
        { t: "  checkLogin();      // 토큰 목록 조회로 로그인 확인" },
        { t: "  getData();         // 토큰 상세" },
        { t: "  checkAddress();    // 입금 주소" },
        { t: "}, [id]);" },
        { t: "" },
        { t: ".catch((error) => {" },
        { t: "  if (error.status === 429) {" },
        { t: "    location.reload();", m: "hit" },
        { t: "    setLoading(false);" },
        { t: "  }" },
        { t: "})" },
      ],
      cap: "같은 처리가 세 요청 모두에 들어 있어요. 1d64f00 은 여기서 console.log('ddd') 를 지운 커밋이에요.",
    },
    {
      t: "p",
      c: "429 는 서버가 ‘요청이 너무 많다’고 돌려주는 상태 코드예요. 이 화면은 열릴 때마다 요청 세 개를 동시에 보내고, 그중 하나가 429 를 받으면 페이지를 새로 고쳐요. 새로 고치면 다시 세 개를 보내니, 요청을 줄여야 하는 상황에서 요청을 늘리는 구조예요. 같은 날 접속 에러 안내 화면(ErrorBack)을 만든 걸 보면, 원래는 사용자에게 잠시 뒤 다시 시도하라고 안내하려던 걸로 보여요.",
    },
    {
      t: "p",
      c: "하나 더 있어요. 이 프로젝트의 axios 는 0.26 이었고, 이 버전에서는 상태 코드가 error.status 가 아니라 error.response.status 에 있어요. 토큰 목록 화면의 401 처리는 error.response.status 로 쓰여 있어요. 그래서 이 화면의 429 분기는 실제로는 실행되지 않았을 가능성이 커요.",
    },
    { t: "h3", c: "3. 소수점 자릿수를 잔액 문자열에서 읽었어요" },
    {
      t: "diff",
      title: "pages/token/[token]/swap.js",
      labels: ["수정 전", "fc51038 · 2022-05-26"],
      before: [
        { t: "const [tokenLength, setTokenLength] = useState('')", m: "del" },
        { t: "" },
        { t: "setTokenLength(response.data.balance.split('.')[1].length)", m: "del" },
        { t: "" },
        { t: ").toFixed(tokenLength ? tokenLength : 0)", m: "del" },
        { t: "" },
      ],
      after: [
        { t: "const tokenLength = {", m: "add" },
        { t: "  BIZA: 4, MATIC: 0, BIZAPLG: 18,", m: "add" },
        { t: "  OBSR: 0, BIZAMHK: 8,", m: "add" },
        { t: "}", m: "add" },
        { t: ").toFixed(", m: "add" },
        { t: "  tokenLength[options[selectedOpionIndex]?.symbol])", m: "hit" },
      ],
      cap: "‘스왑 자리수 변경’이라는 메시지의 커밋이에요. 같은 toFixed 가 화면에 여섯 군데 있었어요.",
    },
    {
      t: "p",
      c: "수정 전 코드는 토큰의 소수점 자릿수를 잔액 문자열에서 거꾸로 알아냈어요. 잔액이 \"120.5000\" 이면 점 뒤가 네 글자니까 4 라는 식이에요. 이 방법은 서버가 잔액을 어떤 모양으로 주느냐에 달려 있어요. 잔액이 \"120\" 처럼 점 없이 오면 split('.')[1] 이 undefined 라서 .length 에서 에러가 나요. 잔액을 받기 전에는 tokenLength 가 빈 문자열이라 toFixed(0) 으로 계산돼서, 그 사이에 보이는 수량은 정수로 반올림돼요.",
    },
    {
      t: "p",
      c: "수정 후에는 토큰마다 자릿수를 표로 고정했어요. 응답을 기다릴 필요가 없고, 잔액 모양에 영향을 받지 않아요. 다만 지금 읽으면 이 표에도 이 글의 주제가 다시 나와요. BIZAPLG 는 18자리인데, toFixed 는 Number 에 붙는 메서드예요. Number 는 유효숫자가 17자리 정도라서, 18자리로 잘라 표시하면 끝자리에는 원래 없던 숫자가 나올 수 있어요. 비교만이 아니라 표시도 Decimal 로 했어야 했어요.",
    },
    { t: "h3", c: "4. 오류 종류를 서버 문구로 구분했어요" },
    {
      t: "code",
      title: "pages/login/find_password.js",
      src: "커밋 04eeb77 · 2022-05-27 ‘비밀번호 단시간 에러 수정’",
      lines: [
        { t: "if (error.response.status === 403) {", m: "add" },
        { t: "  if (error.response.data.message ==", m: "hit" },
        { t: "      '잠시 후 다시 시도해주세요.') {", m: "hit" },
        { t: "    setFormErrors(t('login.wait'))" },
        { t: "  } else {" },
        { t: "    setFormErrors(t('login.wraning'))" },
        { t: "  }" },
        { t: "} else if (error.response.status === 422) {" },
      ],
      cap: "비밀번호 찾기를 짧은 시간에 여러 번 누르면 서버가 403 을 돌려줘요. 같은 403 이 다른 이유로도 오기 때문에, 메시지 문장으로 둘을 나눴어요.",
    },
    {
      t: "p",
      c: "이 요청에는 _language: i18n.language 가 함께 가요. 서버가 언어에 맞춰 메시지를 돌려준다면, 영어 화면에서는 이 문장이 일치하지 않아서 ‘잠시 후 다시’ 안내 대신 일반 오류 문구가 나와요. 서버 문구에 마침표 하나만 바뀌어도 같은 일이 생겨요. 이런 분기는 서버가 code 같은 고정된 값을 내려 주고, 화면 문구는 프론트의 번역 파일에서 고르는 게 맞아요. 이 부분은 백엔드와 응답 형식을 맞춰야 하는 일이라, 그때 요청했어야 했어요.",
    },
    { t: "h3", c: "5. 로그인 확인을 페이지 14곳에 복사했어요" },
    {
      t: "p",
      c: "4월 28일 커밋 c878d45 ‘회원/비회원 url 이동제한 확인중’은 파일 14개에 319줄을 더했어요. 대부분 같은 함수예요. 토큰이 있으면 토큰 목록 API 를 한 번 불러 보고, 401 이면 저장된 값을 지우고 로그인 화면으로 보내요.",
    },
    {
      t: "code",
      title: "pages/mypage/language.js 외 13개 페이지",
      src: "커밋 c878d45 · 2022-04-28",
      lines: [
        { t: "function checkLogin() {", m: "add" },
        { t: "  if (localStorage.getItem('api_token')) {", m: "add" },
        { t: "    axios.get(/* 토큰 목록 */, { headers: { Authorization: … } })", m: "add" },
        { t: "      .catch(error => {", m: "add" },
        { t: "        if (error.response.status === 401) {", m: "add" },
        { t: "          localStorage.removeItem('api_token');", m: "add" },
        { t: "          router.push('/login')", m: "add" },
        { t: "        }", m: "add" },
        { t: "      })", m: "add" },
        { t: "  } else return router.push('/login')", m: "add" },
        { t: "}", m: "add" },
        { t: "useEffect(() => { checkLogin() }, [])", m: "hit" },
      ],
      cap: "API 주소는 이 글에서 지웠어요.",
    },
    {
      t: "p",
      c: "페이지에 들어갈 때마다 로그인을 확인하는 요청이 한 번씩 더 가요. 위 2번의 토큰 상세 화면이 열릴 때 요청 세 개를 보낸 것도, 그중 하나가 이 checkLogin 이었어요. 화면을 옮겨 다닐수록 같은 토큰 목록 API 를 계속 부르니, 429 를 받기 쉬운 구조는 4월에 이미 만들어져 있었어요. 지금이라면 _app.js 에서 한 번 확인하고 결과를 context 로 내려 주거나, 로그인이 필요한 페이지를 감싸는 레이아웃 하나에 두겠어요. 고칠 곳도 열네 곳에서 한 곳으로 줄어요.",
    },
    { t: "act", n: 4, title: "석 달의 코드를 다시 읽었어요", log: "setState 직후의 값, 여러 곳에서 보낸 요청, 서버 문구에 기댄 분기. 그때는 몰랐던 걸 이제는 설명할 수 있어요." },
    { t: "h2", c: "다섯 가지의 공통점" },
    {
      t: "causes",
      items: [
        <><b>setState 직후의 값을 믿었어요.</b> setSwapList 바로 다음 줄의 swapList, setFromToken 바로 다음의 exchaneToken 이 둘 다 이전 값을 봐요. 지금이라면 응답 데이터를 직접 쓰고, 요청은 effect 한 곳에서만 보내요.</>,
        <><b>같은 요청을 여러 곳에서 보냈어요.</b> 버튼과 effect, 화면마다 반복되는 로그인 확인. 요청을 보내는 곳이 하나여야 순서와 횟수를 통제할 수 있어요.</>,
        <><b>서버가 주는 값의 모양에 기댔어요.</b> 잔액 문자열의 점 뒤 글자 수, 오류 메시지의 문장. 둘 다 서버가 보여 주려고 만든 값이지 프론트가 판단에 쓰라고 준 값이 아니에요. 자릿수는 토큰 정보로, 오류 종류는 코드로 받아야 했어요.</>,
        <><b>오류 응답의 모양을 확인하지 않았어요.</b> 라이브러리 버전에 따라 상태 코드가 있는 위치가 달라요. 오류 처리는 직접 오류를 일으켜 봐야 동작을 알 수 있어요.</>,
      ],
    },
    { t: "h2", c: "지금 다시 한다면" },
    {
      t: "p",
      c: "지금 코드를 다시 읽으면 고치고 싶은 곳이 셋 있어요. 그때는 몰랐던 걸 이제는 설명할 수 있다는 게, 이 프로젝트에서 얻은 가장 큰 것이기도 해요.",
    },
    {
      t: "causes",
      items: [
        <><b>문구가 실제 오류를 말하지 않아요.</b> 소수점 자리를 넘겼을 때 뜨는 문구가 “입력수량은 최소한 0.0001 이어야합니다”예요. 너무 작아서가 아니라 자리가 많아서 막힌 건데요. “소수점 4자리까지 입력할 수 있어요”가 맞습니다.</>,
        <><b>상태를 직접 바꿔요.</b> <code>formValues.amount = ''</code> 는 React 상태를 직접 고치는 코드라, 다시 그려진다는 보장이 없어요. 오류 메시지는 입력값에서 계산하고, 값은 setState 로만 바꾸겠어요.</>,
        <><b>누른 뒤에야 알려 줘요.</b> 모든 검사가 클릭 시점의 모달이에요. 입력하는 동안 입력창 아래에 바로 알려 주고, 버튼은 통과했을 때만 켜는 편이 실수를 더 일찍 막아요.</>,
      ],
    },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["돈은 Number 로 다루지 않는다", "자릿수가 큰 값은 부동소수점이 아예 표현하지 못해요. 문자열이나 정수(최소 단위)로 다뤄야 비교가 맞습니다."],
        ["검사의 순서가 메시지의 정확도다", "앞 단계가 뒤 단계의 전제를 보장하게 쌓으면, 사용자는 지금 고쳐야 할 것 하나만 듣게 돼요."],
        ["‘왜 이 기술인가’를 먼저 묻는다", "프레임워크 전환을 겪으며, 선택의 근거는 렌더링 요구사항이라는 걸 배웠어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · biza-swap-front", "본인 커밋 161개 · 2022-04 70 · 05 66 · 06 24 · 07 1"],
        ["커밋 bb39129 · 97dccfd · 4392177 · 3587dbd · 12ed992 · 1d64f00", "교환 비율 state · 자릿수 기준 · 429 처리"],
        ["커밋 fc51038 · 04eeb77 · c878d45", "소수점 자릿수 표 · 403 메시지 분기 · 페이지 14곳의 checkLogin"],
        ["경력기술서 v3.1 · BIZA SWAP", "개요 · 주요업무 · 기술적 난관 (Next.js 전환)"],
        ["biza-swap-front · components/swap.js", "onlyNumber · tokenLength · 검사 순서 · Decimal 비교 · formValues.amount = ''"],
        ["biza-swap-front · languages/ko.json · en.json", "swaperroramout1–3 · zeroswap* · lackswap* · amounterror"],
        ["biza-swap-front · package.json", "next 12.1.4 · decimal.js 10 · react-i18next 11"],
      ],
    },
  ],
  omitted: ["실시간 환율 SSR: 저장소에 getServerSideProps 가 없고 환율은 비율 표로 계산돼, 코드로는 보여 주지 않음"],
};
