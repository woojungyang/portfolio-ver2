// BIZA SWAP (경력기술서 v3.1). Validation order, regex, decimal table and Decimal comparison are quoted from
// biza-swap-front components/swap.js (Next 12, decimal.js 10); the alert texts are the original strings in
// languages/ko.json · en.json (swaperroramout1-3, zeroswap*, lackswap*). Balance and decimals came from the
// API (response.data.balance · response.data.decimals). The wallet in the demo is fictional.
import { useMemo, useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";
import { CompareDemo, LangDemo } from "./bizaPrecision";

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
const SAMPLES = [["12.3456", "12.34567", "1,000", ".5", "1e3", "500"], ["1.000000000000000001", "1.000000000000000002", "0.5"]];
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
  // plays by itself while on screen: a quantity that passes, one decimal place too many, a comma,
  // then one unit more than a balance that Number cannot tell apart from it
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [
    ["12.3456", 1900], ["스왑", 2400], ["[data-primary]", 900],
    ["12.34567", 2000], ["스왑", 2500], ["[data-primary]", 900],
    ["1,000", 2500],
    ["BIZAPLG", 1500], ["1.000000000000000002", 2800], ["스왑", 2600], ["[data-primary]", 900],
    ["BIZA", 2200],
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
        지갑과 잔액은 가상이에요. 검사 순서와 정규식, 토큰별 소수점, 알림 문구는 원래 코드와 번역 파일 그대로예요 (토큰 조합 제한 검사만 뺐어요). BIZAPLG 를 골라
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
  title: ["문자열 ‘100’ 은", "‘20’ 보다 작았어요"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js 12", "axios", "SCSS", "react-i18next", "decimal.js"],
  intro: [
    "잔액이 20 인 지갑에서 100 을 보내려는 입력이 잔액 검사를 통과하는 코드였어요.",
    "BIZA 는 독자 암호화폐를 보관하고, 화폐끼리 바꾸고, 보낼 수 있는 개인 지갑 웹앱이에요. 첫 구조 설계부터 컴포넌트 분리, API 연동, 퍼블리싱까지 프론트엔드는 저 혼자 맡았어요.",
    "돈을 다루는 화면이라 수량 하나가 틀리면 그대로 사고예요. 이 지갑의 토큰은 소수점 자릿수가 0자리부터 18자리까지 제각각이었고, 스왑 화면의 교환 비율 하나에는 6월 22일부터 29일까지 커밋 열한 개가 들어갔어요.",
  ],
  blocks: [
    { t: "act", n: 1, title: "‘100’ > ‘20.0000’ 은 false 예요", log: "출금 화면은 5월 6일부터 22일까지 보낼 수량과 잔액을 문자열 그대로 > 로 비교했어요." },
    { t: "demo", wide: true, el: <CompareDemo /> },
    {
      t: "p",
      c: (
        <>
          입력 칸의 값도, API 가 준 잔액도 문자열이었어요. 문자열끼리 <code>&gt;</code> 로 비교하면 숫자의 크기가 아니라 앞 글자부터 차례로 비교해요. ‘100’ 과
          ‘20.0000’ 은 첫 글자 ‘1’ 과 ‘2’ 에서 결과가 정해져서, <b>잔액보다 많은 100 이 통과</b>해요. 반대로 잔액이 120.5 인데 9 를 보내려고 하면 수량이 부족하다고
          막아요. 이 비교는 제가 쓴 코드예요.
        </>
      ),
    },
    {
      t: "p",
      c: (
        <>
          출금 메뉴는 그때까지 화면에 열려 있지 않았어요. 5월 22일, 다른 개발자가 입금과 출금 메뉴를 열면서 같은 날 이 비교를 <code>decimal.js</code> 의{" "}
          <code>Decimal</code> 로 바꿨어요. 저는 5월 27일에 스왑 화면에 같은 비교를 넣었어요.
          두 값을 <code>Number</code> 로 감싸면 위의 두 경우는 맞게 나오지만, 소수 18자리인 BIZAPLG 에서는 틀려요. <code>Number</code> 는 유효숫자가 15자리에서
          17자리라 마지막 자리만 다른 두 수량을 같은 값으로 읽어요. 아래는 Decimal 비교가 들어간 스왑 화면이에요.
        </>
      ),
    },
    { t: "demo", wide: true, el: <SwapDemo /> },
    { t: "act", n: 2, title: "토큰마다 ‘1’의 크기가 달랐어요", log: "착수 직후 Next.js 로 바뀌었고, 자릿수는 처음에 서버 값의 모양에서 읽었어요." },
    { t: "h2", c: "착수 직후 React 에서 Next.js 로" },
    {
      t: "p",
      c: "이 프로젝트는 React 로 시작했다가 착수 직후 Next.js 로 바뀌었어요. 저장소에 처음 올라간 코드가 4월 8일의 Next.js 기본 틀이고, 그날부터 그 위에 화면을 만들었어요. 선임 개발자와 CSR 과 SSR 기준으로 두 프레임워크의 차이를 정리하고, 이 서비스에서 서버 렌더링이 필요한 지점을 먼저 정했어요. 라우팅과 데이터 패칭은 공식 문서로 익히면서 작은 화면부터 만들었어요.",
    },
    { t: "h2", c: "서버가 먼저 그린다는 차이는 언어에서 드러났어요" },
    {
      t: "p",
      c: "React 만 쓸 때와 달리 Next.js 는 화면을 서버가 한 번, 브라우저가 한 번 그려요. 저는 사용자가 고른 언어를 localStorage 에 저장했어요. 서버에는 localStorage 가 없어서, 영어를 고른 사용자도 새로고침하면 한국어 화면을 먼저 받았어요.",
    },
    { t: "demo", wide: true, el: <LangDemo /> },
    {
      t: "p",
      c: "5월 20일에 다른 개발자가 언어를 쿠키에도 저장하고, 서버가 요청의 쿠키를 읽어 그 언어로 그리도록 고쳤어요. 쿠키는 요청에 실려 서버까지 가요. 같은 값을 서버와 브라우저가 각자 읽는 코드가 한 파일에 나란히 있어요.",
    },
    {
      t: "code",
      title: "pages/_app.js",
      src: "biza-swap-front",
      lines: [
        { t: "let defaultLanguage = 'ko';" },
        { t: "if (typeof window !== 'undefined') {          // 브라우저에서만", m: "hit" },
        { t: "  const language = getCookie('language')" },
        { t: "  if (language) defaultLanguage = language" },
        { t: "}" },
        { t: "" },
        { t: "i18n.use(initReactI18next).init({ …, lng: defaultLanguage, fallbackLng: defaultLanguage })" },
        { t: "" },
        { t: "MyApp.getInitialProps = async (ctx) => {       // 서버에서", m: "hit" },
        { t: "  const language = ctx.ctx.req?.cookies?.language" },
        { t: "  if (language) await i18n.changeLanguage(ctx.ctx.req?.cookies?.language)" },
        { t: "  return {}" },
        { t: "}" },
      ],
      cap: "주석 두 개는 이 글에서 붙였어요. 이 저장소에서 서버가 하는 일은 이 쿠키 읽기 하나예요.",
    },
    { t: "h2", c: "Next.js 가 맡은 일, 화면 주소" },
    {
      t: "p",
      c: "이 프로젝트에서 Next.js 는 화면 데이터를 서버에서 그리지 않았어요. 서버에서 데이터를 가져오는 getServerSideProps 와 getStaticProps 는 저장소 이력 전체에 한 번도 나오지 않아요. 로그인 토큰이 localStorage 에 있어서 지갑 잔액과 거래 내역은 모두 브라우저가 불렀고, 서버가 하는 일은 위의 쿠키 읽기 하나예요. 검색에 쓰이는 페이지 설명도 기본 틀의 문구 그대로 남았어요.",
    },
    {
      t: "p",
      c: "Next.js 가 맡은 일은 화면 주소였어요. 화면 16개의 주소는 pages 폴더의 파일 16개가 그대로 정했고, 토큰마다 반복되는 화면 셋은 [token] 폴더 하나가 모든 토큰의 주소를 받았어요. 4월 19일에는 Next.js 의 국제화 라우팅을 켜서 주소에 언어(en-US, ko-KR)를 넣었어요. 6일 뒤인 4월 25일에 이 설정을 빼고, 언어는 주소에 넣지 않고 react-i18next 로 화면 안에서 바꾸게 했어요.",
    },
    {
      t: "code",
      title: "pages 폴더와 주소",
      src: "biza-swap-front",
      lines: [
        { t: "pages/index.js                       /" },
        { t: "pages/login/      파일 3개           /login  /login/find_password  /login/reset_password" },
        { t: "pages/register/   파일 5개           /register  /register/user  /register/confirm_email …" },
        { t: "pages/mypage/     파일 3개           /mypage  /mypage/language  /mypage/change_password" },
        { t: "pages/token/index.js                 /token" },
        { t: "pages/token/[token]/index.js         /token/BizAuto  /token/polygon …", m: "hit" },
        { t: "pages/token/[token]/deposit.js       /token/BizAuto/deposit", m: "hit" },
        { t: "pages/token/[token]/withdraw.js      /token/BizAuto/withdraw", m: "hit" },
      ],
      cap: "토큰이 늘어도 [token] 폴더의 파일 셋은 그대로예요.",
    },
    { t: "h2", c: "소수점 자릿수는 토큰마다 정해져 있어요" },
    {
      t: "p",
      c: (
        <>
          코인은 내부적으로 정수로 저장되고, 몇 자리를 소수점 아래로 볼지(decimals)는 토큰마다 정해져 있어요. 이 지갑은 BIZA 4자리, BIZAMHK 8자리, MATIC 0자리,
          BIZAPLG 는 18자리였어요. 그래서 ‘12.34567 BIZA’ 같은 입력은 서버로 보낼 수 없는 수량이에요. 서버가 거절하기 전에, 어디가 틀렸는지 화면에서 먼저 알려
          줘야 했어요.
        </>
      ),
    },
    { t: "h2", c: "처음엔 자릿수를 잔액 문자열에서 읽었어요" },
    {
      t: "diff",
      title: "pages/token/[token]/swap.js",
      labels: ["수정 전", "수정 뒤 (2022-05-26)"],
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
      cap: "‘스왑 자리수 변경’이라는 메시지의 커밋이에요.",
    },
    { t: "p", c: "수정 전 코드는 잔액이 \"120.5000\" 이면 점 뒤가 네 글자니까 4자리라는 식으로 자릿수를 거꾸로 알아냈어요. 서버가 잔액을 \"120\" 처럼 점 없이 주면 split('.')[1] 이 undefined 라 에러가 나고, 잔액을 받기 전에는 자릿수가 빈 값이라 수량이 정수로 반올림돼 보였어요. 5월 26일, 토큰마다 자릿수를 표 하나로 고정했어요. 같은 toFixed 가 화면에 여섯 군데 있었고, 전부 이 표를 보게 바꿨어요." },
    { t: "act", n: 3, title: "같은 숫자를 네 번 고쳤는데, 닷새 뒤 또 틀렸어요", log: "6월 22일과 23일에 커밋 네 개를 했고, 28일에는 1.5초를 기다리게 하는 코드까지 넣었어요." },
    {
      t: "p",
      c: "스왑 화면에서 보낼 토큰과 받을 토큰을 고르면 교환 비율과 받을 수량이 표시돼요. 6월 22일과 23일, 이 비율 하나로 커밋이 네 개 있어요. 앞의 셋은 한두 줄짜리예요.",
    },
    {
      t: "steps",
      items: [
        ["‘교환비율 에러’", <><code>swapInfo !== ''</code> 를 <code>swapInfo != ''</code> 로 바꿨어요. swapInfo 가 빈 문자열이었다가 객체가 되는, 타입이 두 가지인 state 였어요.</>],
        ["‘비율 수정’", <>토큰을 바꿀 때 <code>setSwapInfo('')</code> 로 이전 비율을 지우는 줄을 넣었어요.</>],
        ["‘비율 수정’", <>요청 조건을 <code>&amp;&amp;</code> 에서 <code>||</code> 로 바꿔, 한쪽만 골라도 비율을 요청하게 했어요.</>],
        ["‘비율 에러’", "state 모양을 고정하고, 자릿수 기준을 고쳤어요. 아래 diff 예요."],
      ],
    },
    {
      t: "diff",
      title: "pages/token/index.js",
      labels: ["수정 전", "수정 뒤 (2022-06-23)"],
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
    { t: "p", c: "네 커밋 모두 비율을 화면에 표시하는 쪽을 고쳤어요. 비교 연산자, 이전 비율 지우기, 요청 조건, state 모양이에요. 화면 쪽은 정리됐지만, 화면에 들어오는 값 자체가 틀린 건 그대로였어요. 그때는 그걸 몰랐어요." },
    { t: "h2", c: "닷새 뒤, 기다리게 하는 코드를 넣었어요" },
    { t: "p", c: "6월 28일 커밋 메시지는 ‘스왑 에러 수정’이에요. diff 로 보면 고친 곳은 보낼 토큰과 받을 토큰을 서로 바꾸는 버튼이에요. 토큰을 바꾼 뒤 바로 요청하던 것을, 잠깐 기다렸다가 요청하게 했어요. 500ms 로 넣었고, 같은 날 다음 커밋에서 1500ms 로 늘렸어요." },
    {
      t: "diff",
      title: "pages/token/index.js · 토큰 바꾸기 버튼",
      labels: ["수정 전", "수정 뒤 (2022-06-28)"],
      before: [
        { t: "const changeToken = () => {" },
        { t: "  setFromToken(toToken);" },
        { t: "  setToToken(fromToken);" },
        { t: "  setSwapInfo(initSwapInfo);" },
        { t: "  exchangeToken();", m: "hit" },
        { t: "};" },
        { t: "" },
        { t: "" },
      ],
      after: [
        { t: "const changeToken = () => {" },
        { t: "  setWaiting(true);", m: "add" },
        { t: "  setTimeout(() => {", m: "add" },
        { t: "    setFromToken(toToken);" },
        { t: "    setToToken(fromToken);" },
        { t: "    exchangeToken();", m: "hit" },
        { t: "  }, 1500);   // 처음엔 500", m: "add" },
        { t: "};" },
      ],
      cap: "주석은 이 글에서 붙였어요. 노란 줄은 기다린 뒤에도 바뀌기 전의 fromToken 으로 요청해요.",
    },
    { t: "p", c: "사용자는 버튼을 누르고 1.5초를 기다리게 됐어요. 그런데 기다려도 구조는 같았어요. setFromToken 을 부른 바로 다음 줄의 exchangeToken 은 아직 바뀌기 전의 토큰으로 요청해요. 그리고 토큰이 바뀌면 도는 useEffect 가 새 토큰으로 한 번 더 요청해요. 요청이 두 번 가고, 늦게 도착한 응답이 화면에 남았어요. 기다리는 시간을 늘려서 풀 수 있는 문제가 아니었어요." },
    { t: "act", n: 4, title: "응답을 직접 읽고, 요청은 한 곳에서만 보냈어요", log: "6월 28일과 29일, 원인 두 곳을 고치고 기다리는 코드를 지웠어요. 수량 검사의 순서도 정했어요." },
    { t: "h3", c: "1. setState 바로 다음 줄에서 state 를 읽지 않기" },
    {
      t: "diff",
      title: "pages/token/index.js · 비율 조회 응답",
      labels: ["수정 전", "수정 뒤 (2022-06-28)"],
      before: [
        { t: ".then((response) => {" },
        { t: "  setSwapList(response.data.token_lists);" },
        { t: "  swapList.forEach((object) => {", m: "del" },
        { t: "    if (object.symbol == toToken.symbol) {" },
        { t: "      setSwapInfo({ rate: object.rate, ratio: object.ratio });" },
        { t: "    }" },
        { t: "  });" },
      ],
      after: [
        { t: ".then((response) => {" },
        { t: "  setSwapList(response.data.token_lists);" },
        { t: "  response.data.token_lists.forEach((object) => {", m: "add" },
        { t: "    if (object.symbol === toToken.symbol) {" },
        { t: "      setSwapInfo({ rate: object.rate, ratio: object.ratio });" },
        { t: "    }" },
        { t: "  });" },
      ],
      cap: "바뀐 건 한 줄이에요. 목록을 state 에서 읽지 않고, 방금 받은 응답에서 읽어요.",
    },
    { t: "p", c: "setSwapList 로 넣은 값은 다음 렌더링에서야 state 에 반영돼요. 바로 아래 줄의 swapList 는 아직 직전 응답의 목록이에요. 그래서 비율은 늘 한 번 전의 목록에서 찾아졌어요. 6월 22일과 23일에 화면 쪽을 네 번 고쳐도 비율이 틀렸던 이유예요. 응답을 직접 읽게 바꾸자 지금 고른 토큰의 비율이 들어왔어요." },
    { t: "h3", c: "2. 요청은 한 곳에서만 보내기" },
    {
      t: "diff",
      title: "pages/token/index.js · 토큰 바꾸기 버튼",
      labels: ["6월 28일", "수정 뒤 (2022-06-29)"],
      before: [
        { t: "const changeToken = () => {", m: "del" },
        { t: "  setWaiting(true);", m: "del" },
        { t: "  setTimeout(() => {", m: "del" },
        { t: "    setFromToken(toToken);", m: "del" },
        { t: "    setToToken(fromToken);", m: "del" },
        { t: "    exchangeToken();", m: "del" },
        { t: "  }, 1500);", m: "del" },
        { t: "};", m: "del" },
        { t: "" },
        { t: "" },
        { t: "" },
        { t: "" },
        { t: "" },
      ],
      after: [
        { t: "onClick={() => {" },
        { t: "  setWaiting(true);" },
        { t: "  setFromToken(toToken);", m: "add" },
        { t: "  setToToken(fromToken);", m: "add" },
        { t: "}}" },
        { t: "" },
        { t: "useEffect(() => {" },
        { t: "  setWaiting(true);" },
        { t: "  if (toToken.symbol != '' || fromToken.symbol != '') {" },
        { t: "    setReadySwap(false);" },
        { t: "    exchangeToken();", m: "hit" },
        { t: "  }" },
        { t: "}, [fromToken, toToken]);" },
      ],
      cap: "버튼은 두 토큰의 자리만 바꿔요. 요청은 토큰이 바뀔 때 도는 effect 한 곳에서만 보내요.",
    },
    { t: "p", c: "changeToken 함수와 setTimeout 을 지웠어요. 버튼은 state 만 바꾸고, 요청은 이미 있던 effect 가 새 토큰으로 한 번만 보내요. 요청이 한 번이니 이전 방향의 응답이 나중에 도착해 화면에 남는 일이 없고, 1.5초 대기도 없어졌어요. 같은 커밋에서 비율을 찾은 결과를 변수에 모았다가 setSwapInfo 를 한 번만 부르게 했고, 맞는 비율이 없으면 빈 값의 같은 모양 객체를 넣게 했어요." },
    { t: "h3", c: "3. 받을 수량은 받을 토큰의 자릿수로" },
    { t: "p", c: "6월 23일에는 자릿수 기준을 입력 폼 값에서 보낼 토큰으로 옮겼어요. 폼 값은 토큰을 바꿔도 그대로여서 다른 토큰의 자릿수가 적용될 수 있었거든요. 6월 28일에 한 번 더 고쳤어요. 받을 수량을 표시하는 칸이니 받을 토큰의 자릿수로 잘라야 했어요. toFixed(tokenLength[fromToken.symbol]) 이 toFixed(tokenLength[toToken.symbol]) 이 됐어요. 앞에서 본 ‘토큰마다 1의 크기가 다르다’는 문제가 표시 쪽에서 다시 나온 거예요." },
    { t: "p", c: "다음 날 비율 문구의 좌우 순서를 맞추고, 같은 모양으로 늘어난 분기를 지웠어요. 6월 22일부터 29일까지 이 화면의 비율로 커밋이 열한 개예요. 앞의 다섯 개는 증상과 시간을 고쳤고, 원인을 고친 건 한 줄짜리 수정 하나와 함수 하나를 지운 커밋이었어요." },
    { t: "h3", c: "4. 수량 비교는 Decimal 로, 검사는 순서대로" },
    { t: "p", c: "1막의 비교가 들어간 자리예요. 보유 수량과 입력 수량을 문자열 그대로 Decimal 로 만들어 comparedTo 로 비교해요. 저는 이 비교를 스왑 화면에 넣으면서 앞뒤 검사의 순서를 정했어요." },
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
      cap: "토큰 조합 조건만 줄였어요. amountLength 는 API 가 주는 decimals 값이에요.",
    },
    {
      t: "steps",
      items: [
        ["형식을 가장 먼저 봐요.", <>숫자가 아닌 문자열로 <code>new Decimal()</code> 을 만들면 예외가 나요. 정규식을 통과한 값만 다음 단계로 넘겨서, 뒤의 검사에서는 값이 숫자라고 보고 처리할 수 있게 했어요.</>],
        ["정규식은 Number() 보다 좁게 잡았어요.", <><code>Number('1e3')</code> 은 1000, <code>Number('.5')</code> 는 0.5 로 통과하지만, 지갑 수량으로는 모호해요. <code>{"/^(\\d+(\\.\\d+)?)$/"}</code> 는 ‘숫자 + 선택적 소수부’만 받아 <code>1,000</code>, <code>.5</code>, <code>1e3</code>, <code>-1</code> 을 모두 거절해요. 데모에서 눌러 보세요.</>],
        ["보유가 0이면 그 이유만 알려요.", "잔액이 없는 사람에게 ‘수량 부족’보다 ‘보유하신 토큰이 없다’가 정확한 다음 행동(충전)을 알려 줘요."],
        ["그다음에 잔액을, 마지막에 자릿수를 봐요.", "넘치는 수량인지가 더 큰 실수라 먼저 알려 주고, 자릿수는 맨 끝에서 검사했어요."],
      ],
    },
    {
      t: "p",
      c: (
        <>
          빈 입력일 때는 아예 다른 버튼(<code>GbuttonMd disabled</code>)을 그려서, 눌러 놓고 오류를 보는 일이 없게 했어요. 알림 문구는 전부 i18n 키로 뺐어요.
        </>
      ),
    },
    { t: "p", c: "이렇게 하면 사용자는 한 번에 하나의 이유만 들어요. 숫자가 아니면 숫자만 입력하라고, 보유가 0이면 충전하라고, 많으면 수량을 줄이라고, 자리가 넘치면 자릿수를 줄이라고요. 위 데모가 이 순서 그대로 돌아요." },
    { t: "h2", c: "석 달, 커밋 161개" },
    { t: "p", c: "BIZA 는 석 달짜리였고, 이 저장소 커밋 161개가 제 것이에요. 그중 35개는 메시지에 ‘검수문서’가 붙은, 검수 항목을 반영한 커밋이에요. 6월 29일 ‘소스정리’ 뒤로 스왑 화면을 고친 커밋은 7월의 토큰 추가 하나예요." },
    { t: "facts", items: [["2022-04 · 구조 · 화면", "70"], ["2022-05 · 기능 · 검수", "66"], ["2022-06 · 스왑 수정", "24"], ["2022-07 · 토큰 추가", "1"]] },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · biza-swap-front", "본인 커밋 161개 · 2022-04 70 · 05 66 · 06 24 · 07 1"],
        ["커밋 bb39129 · 97dccfd · 4392177 · 3587dbd (6-22 – 23)", "교환 비율 표시 쪽 수정 네 번 · state 모양 · 자릿수 기준"],
        ["커밋 ee968ce · 16abb38 · 536ec4e · 827f387 (6-28)", "setTimeout 500 → 1500 · 응답에서 직접 읽기 · 받을 토큰 자릿수"],
        ["커밋 19dff83 · cddbe80 · cfa864b (6-29)", "changeToken 과 setTimeout 삭제 · 요청은 effect 한 곳 · 소스 정리"],
        ["커밋 fc51038 (5-26)", "소수점 자릿수 표"],
        ["pages/token/[token]/withdraw.js 이력", "문자열 비교 5-06 – 5-22 · Decimal 로 교체 5-22 (다른 개발자의 커밋 ca109bc) · 스왑 화면 적용 5-27 (1685317)"],
        ["pages/_app.js · next.config.js 이력", "Next.js 기본 틀 4-08 (1bec0c2) · 국제화 라우팅 설정 4-19 – 4-25 · 언어 쿠키 5-20 (다른 개발자의 커밋 215b9a1)"],
        ["git shortlog · biza-swap-front", "본인 161 · 다른 개발자 33 (병합 커밋 포함) · 그 밖 1"],
        ["커밋 8faa904 · 2548c4e (5-22, 다른 개발자)", "입금 · 출금 메뉴 노출"],
        ["경력기술서 v3.1 · BIZA SWAP", "개요 · 주요업무 · 기술적 난관 (Next.js 전환)"],
        ["biza-swap-front · components/swap.js", "onlyNumber · tokenLength · 검사 순서 · Decimal 비교"],
        ["biza-swap-front · languages/ko.json · en.json", "swaperroramout1–3 · zeroswap* · lackswap* · amounterror"],
        ["biza-swap-front · package.json", "next 12.1.4 · decimal.js 10 · react-i18next 11"],
      ],
    },
  ],
  omitted: ["실시간 환율 SSR: 저장소에 getServerSideProps 가 없고 환율은 비율 표로 계산돼, 코드로는 보여 주지 않음"],
};
