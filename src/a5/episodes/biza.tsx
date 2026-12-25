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
        <span className={e.demoTitle}>스왑 수량을 입력해 보세요</span>
        <div className={e.seg} role="group" aria-label="언어">
          <button type="button" aria-pressed={lang === "ko"} onClick={() => setLang("ko")}>한국어</button>
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
        </div>
      </div>
      <div className={d.swap}>
        <div className={d.wallet}>
          <label>보낼 토큰</label>
          <div className={d.tokens} role="group" aria-label="토큰">
            {TOKENS.map((t, i) => (
              <button key={t.sym} type="button" aria-pressed={ti === i} onClick={() => { setTi(i); setAmount(""); }}>{t.sym}</button>
            ))}
          </div>
          <label htmlFor="biza-amount">수량</label>
          <input id="biza-amount" inputMode="decimal" autoComplete="off" placeholder="0" value={amount} aria-invalid={invalid} onChange={(ev) => setAmount(ev.target.value.trim())} />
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
              <button key={v} type="button" className={e.btnGhost} style={{ height: 30, padding: "0 10px", fontSize: 12, color: "#4e5968" }} onClick={() => setAmount(v)}>
                {v}
              </button>
            ))}
          </div>
        </div>
        <div>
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
        지갑과 잔액은 가상이에요. 검사 순서 · 정규식 · 토큰별 소수점 · 알림 문구는 원래 코드와 번역 파일 그대로입니다 (토큰 조합 제한 검사만 뺐어요). BIZAPLG 를 골라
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
  title: ["Number() 눈에는", "두 숫자가 똑같았다"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js 12", "axios", "SCSS", "react-i18next", "decimal.js"],
  intro: [
    "독자 암호화폐를 보관하고, 화폐끼리 바꾸고, 보낼 수 있는 개인 지갑 웹앱이에요. 첫 구조 설계부터 컴포넌트 분리, API 연동, 퍼블리싱까지 프론트엔드는 저 혼자 맡았습니다.",
    "먼저 문제 하나. 자바스크립트에서 아래 식의 결과는 뭘까요?",
  ],
  blocks: [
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
        <><code>Number</code> 는 64비트 부동소수점이라 유효숫자가 15~17자리뿐이에요. 두 값 모두 <code>1</code> 로 읽혀서 <b>더 많이 보내는 입력이 통과</b>합니다.</>,
        <>이 지갑의 토큰 중 BIZAPLG 는 소수점이 18자리였어요. 그래서 잔액 비교는 처음부터 <code>Number</code> 가 아니라 문자열을 그대로 다루는 <code>decimal.js</code> 로 했습니다.</>,
      ],
    },
    { t: "demo", wide: true, el: <SwapDemo /> },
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
        ["정규식은 Number() 보다 좁게.", <><code>Number('1e3')</code> 은 1000, <code>Number('.5')</code> 는 0.5 로 통과하지만, 지갑 수량으로는 모호해요. <code>{"/^(\\d+(\\.\\d+)?)$/"}</code> 는 ‘숫자 + 선택적 소수부’만 받아 <code>1,000</code> · <code>.5</code> · <code>1e3</code> · <code>-1</code> 을 모두 거절해요. 데모에서 눌러 보세요.</>],
        ["보유가 0이면 그 이유만.", "잔액이 없는 사람에게 ‘수량 부족’보다 ‘보유하신 토큰이 없다’가 정확한 다음 행동(충전)을 알려 줘요."],
        ["그다음 잔액, 마지막에 자리수.", "넘치는 수량인지가 더 큰 실수라 먼저 알려 주고, 자리수는 맨 끝에서 고르게 했어요."],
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
      c: "이 프로젝트는 React 로 시작했다가 착수 직후 Next.js 로 바뀌었습니다. 실시간 환율로 송금 · 환전하는 지갑을, 전환 이유를 정리할 시간도 없이 바로 만들어야 했어요. 선임 개발자와 CSR · SSR 기준으로 React 와 Next.js 의 차이를 정리하고, 이 서비스에서 서버 렌더링이 필요한 지점을 먼저 정의한 뒤, 공식 문서로 라우팅과 데이터 패칭을 익히며 작은 기능부터 옮겼어요.",
    },
    { t: "quote", c: "금액을 다루는 화면에서 검사는 ‘막는 것’이 아니라, 사용자에게 다음에 무엇을 해야 하는지 알려 주는 것이다." },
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
        ["돈은 Number 로 다루지 않는다", "자리수가 큰 값은 부동소수점이 아예 표현하지 못해요. 문자열이나 정수(최소 단위)로 다뤄야 비교가 맞습니다."],
        ["검사의 순서가 메시지의 정확도다", "앞 단계가 뒤 단계의 전제를 보장하게 쌓으면, 사용자는 지금 고쳐야 할 것 하나만 듣게 돼요."],
        ["‘왜 이 기술인가’를 먼저 묻는다", "프레임워크 전환을 겪으며, 선택의 근거는 렌더링 요구사항이라는 걸 배웠어요."],
      ],
    },
    { t: "h2", c: "커밋 158개 중 35개는 ‘검수문서’였어요" },
    { t: "p", c: "BIZA 는 석 달짜리였고, 저장소 커밋 177개 중 158개가 제 것이에요. 커밋 메시지에서 가장 많이 나오는 말이 의외로 ‘검수문서’예요." },
    { t: "facts", items: [["2022-04 · 구조 · 화면", "69"], ["2022-05 · 기능 · 검수", "64"], ["2022-06 · 마무리", "24"]] },
    { t: "steps", items: [
      ["기능별 브랜치", "master_token · master_swap · master_message 처럼 기능마다 브랜치를 나눠 작업하고 master 로 합쳤어요."],
      ["검수 문서 반영 (35개)", "메시지에 ‘검수문서’가 붙은 커밋이에요. 받은 검수 항목을 하나씩 반영한 기록입니다."],
      ["지갑 · 토큰 · 스왑", "지갑, 토큰 목록, 스왑 비율, 오류 · 에러 처리."],
      ["회원가입 · 비밀번호", "가입과 비밀번호 화면."],
    ] },
    { t: "p", c: "돈이 오가는 화면이라 ‘검수’가 커밋의 5분의 1을 넘었어요. 이 글에서 다룬 입력값 검증(정규식 → 자릿수 → 잔액)도 그렇게 하나씩 확인받아야 하는 종류의 코드였습니다." },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["git log · biza-swap-front","본인 커밋 158/177 · 2022-04 69 · 05 64 · 06 24 · 메시지로 영역 분류"],
        ["경력기술서 v3.1 · BIZA SWAP", "개요 · 주요업무 · 기술적 난관 (Next.js 전환)"],
        ["biza-swap-front · components/swap.js", "onlyNumber · tokenLength · 검사 순서 · Decimal 비교 · formValues.amount = ''"],
        ["biza-swap-front · languages/ko.json · en.json", "swaperroramout1–3 · zeroswap* · lackswap* · amounterror"],
        ["biza-swap-front · package.json", "next 12.1.4 · decimal.js 10 · react-i18next 11"],
      ],
    },
  ],
  omitted: ["실시간 환율 SSR: 저장소에 getServerSideProps 가 없고 환율은 비율 표로 계산돼, 코드로는 보여 주지 않음"],
};
