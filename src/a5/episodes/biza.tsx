// BIZA SWAP (경력기술서 v3.1). Validation order, regex and decimal table are quoted from
// biza-swap-front components/swap.js; messages from languages/ko.json · en.json. The wallet in the
// demo is fictional (balance, tokens offered); the checks run the same order as the original button.
import { useMemo, useState } from "react";
import type { Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import d from "./demos.module.css";

const onlyNumber = /^(\d+(\.\d+)?)$/;
const TOKENS: { sym: string; dec: number; bal: string }[] = [
  { sym: "BIZA", dec: 4, bal: "120.5" },
  { sym: "BIZAMHK", dec: 8, bal: "0" },
  { sym: "MATIC", dec: 0, bal: "35" },
];
const MSG = {
  ko: {
    empty: "버튼 비활성 (입력 전)",
    num: "수량은 숫자만 기입 가능합니다.",
    zero: (s: string) => `현재 보유하신 ${s}가 없습니다.`,
    lack: (s: string) => `보유하신 ${s} 수량이 부족합니다.`,
    dec: (n: number) => (n === 0 ? "소수점 없이 입력해야 합니다." : `소수점 ${n}자리까지 입력할 수 있습니다.`),
    ok: "스왑하시겠습니까?",
  },
  en: {
    empty: "Button disabled (no input)",
    num: "Amount can only be entered in numbers.",
    zero: (s: string) => `You do not currently have ${s}.`,
    lack: (s: string) => `The amount of ${s} you have is insufficient.`,
    dec: (n: number) => (n === 0 ? "Enter a whole number." : `Up to ${n} decimal places.`),
    ok: "Do you want to swap?",
  },
};

type St = "pass" | "fail" | "skip" | "wait";

function SwapDemo() {
  const [amount, setAmount] = useState("");
  const [ti, setTi] = useState(0);
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const tok = TOKENS[ti];
  const m = MSG[lang];

  const { steps, verdict, ok } = useMemo(() => {
    const checks: { label: string; code: string; test: () => boolean; msg: string }[] = [
      { label: "입력이 비어 있지 않은가", code: "formValues.amount == ''", test: () => amount !== "", msg: m.empty },
      { label: "숫자 형식인가", code: "onlyNumber.test(amount)", test: () => onlyNumber.test(amount), msg: m.num },
      { label: "보유 수량이 0이 아닌가", code: "balance == 0", test: () => Number(tok.bal) !== 0, msg: m.zero(tok.sym) },
      { label: "보유 수량을 넘지 않는가", code: "Decimal(amount).comparedTo(balance) > 0", test: () => Number(amount) <= Number(tok.bal), msg: m.lack(tok.sym) },
      {
        label: `소수점 자리수가 ${tok.dec}자리 이하인가`,
        code: "amount.split('.')[1].length <= amountLength",
        test: () => !amount.includes(".") || amount.split(".")[1].length <= tok.dec,
        msg: m.dec(tok.dec),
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
  }, [amount, tok, m]);

  const invalid = amount !== "" && !ok;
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
              <button key={t.sym} type="button" aria-pressed={ti === i} onClick={() => setTi(i)}>{t.sym}</button>
            ))}
          </div>
          <label htmlFor="biza-amount">수량</label>
          <input
            id="biza-amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={amount}
            aria-invalid={invalid}
            onChange={(ev) => setAmount(ev.target.value)}
          />
          <div className={d.bal}>
            <span>보유</span>
            <b className={d.mono}>{tok.bal} {tok.sym}</b>
          </div>
          <div className={d.bal}>
            <span>허용 소수점</span>
            <b className={d.mono}>{tok.dec}자리</b>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 14 }}>
            {["12.3456", "12.34567", "1,000", "500", "0.5"].map((v) => (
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
          <div className={d.verdict} data-ok={ok || undefined} data-bad={(!ok && amount !== "") || undefined} aria-live="polite">
            {amount === "" ? m.empty : ok ? `확인 모달 → “${verdict}”` : `알림 모달 → “${verdict}”`}
          </div>
        </div>
      </div>
      <p className={e.note}>
        지갑과 잔액은 가상이에요. 검사 순서와 정규식, 토큰별 소수점 자리수는 원래 코드 그대로입니다. 앞 단계에서 걸리면 뒤 단계는 검사하지 않아요.
      </p>
    </div>
  );
}

export const biza: Episode = {
  slug: "biza",
  company: "허그소프트",
  name: "BIZA SWAP",
  period: "2022.04.07 – 2022.06.29",
  title: ["돈이 오가는 버튼은", "언제 눌려도 되는가"],
  crew: "프론트엔드 1명, 백엔드 1명",
  share: "80%",
  stack: ["Next.js", "axios", "SCSS", "i18n", "decimal.js"],
  intro: [
    "독자 암호화폐를 보관하고, 화폐끼리 바꾸고, 보낼 수 있는 개인 지갑 웹앱이에요. 저는 첫 구조 설계부터 컴포넌트 분리, API 연동, 퍼블리싱까지 혼자 맡았습니다.",
    "먼저 해 볼게요. 아래 지갑에 BIZA 가 120.5개 있어요. 12.34567 을 보내면 어떻게 될까요?",
  ],
  blocks: [
    { t: "demo", wide: true, el: <SwapDemo /> },
    {
      t: "p",
      c: (
        <>
          BIZA 는 소수점 4자리까지만 다뤄요. 다섯째 자리가 있는 수량은 서버에 보내기 전에 막아야 했습니다. 토큰마다 자리수가 달랐어요. BIZA 는 4,
          BIZAMHK 는 8, MATIC 은 0. 금액을 다루는 화면에서 이런 검사가 하나라도 빠지면, 사용자는 실패한 이유를 모른 채 같은 버튼을 다시 누르게 돼요.
        </>
      ),
    },
    { t: "h2", c: "검사는 순서가 있어요" },
    {
      t: "p",
      c: "스왑 버튼 하나에 다섯 가지 검사를 순서대로 걸었습니다. 앞에서 걸리면 그 자리에서 이유를 알려 주고 멈춰요.",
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
        { t: "    else setModal6(!modal6);         // 소수점 자리수 초과" },
        { t: "  } else {" },
        { t: "    setModal2(!modal2);              // 확인 모달" },
        { t: "  }" },
        { t: "}}" },
      ],
      cap: "토큰 조합 조건만 줄였고, 나머지는 원래 코드입니다. 잔액 비교는 부동소수점 오차가 없도록 Decimal 로 했어요.",
    },
    {
      t: "causes",
      items: [
        <>잔액과 입력을 그냥 숫자로 비교하면 <code>0.1 + 0.2</code> 같은 부동소수점 오차가 생겨요. 금액 비교는 <code>Decimal</code> 로 했습니다.</>,
        <>빈 입력일 땐 아예 다른 버튼(비활성)을 그려서, 눌러 놓고 오류를 보는 일이 없게 했어요.</>,
        <>안내 문구는 전부 i18n 키로 뺐어요. 위 데모에서 언어를 바꾸면 같은 검사가 영어로 안내됩니다.</>,
      ],
    },
    { t: "h2", c: "그리고, 착수 직후 프레임워크가 바뀌었어요" },
    {
      t: "p",
      c: (
        <>
          이 프로젝트는 React 로 시작했다가 착수 직후 Next.js 로 바뀌었습니다. 실시간 환율로 송금 · 환전하는 지갑을, 전환 이유를 정리할 시간도 없이
          바로 만들어야 했어요. 개념 학습과 실전 적용을 동시에 해야 했습니다.
        </>
      ),
    },
    {
      t: "steps",
      items: [
        ["기준부터 정했어요.", "선임 개발자와 함께 CSR · SSR 기준으로 React 와 Next.js 의 차이를 정리하고, 이 서비스에서 서버 렌더링이 필요한 지점을 먼저 정의했습니다."],
        ["작게 적용했어요.", "공식 문서로 Next.js 의 라우팅과 데이터 패칭을 익히고, 작은 기능부터 구현해 점진적으로 넓혔어요."],
        ["다국어는 처음부터.", "언어 선택을 쿠키에 저장해 새로고침 뒤에도 유지되게 하고, 한국어 · 영어 문구를 JSON 으로 분리했습니다."],
      ],
    },
    { t: "quote", c: "프레임워크 선택은 유행이 아니라 렌더링 요구사항에서 나온다. ‘왜 이 기술인가’를 먼저 묻게 됐다." },
    { t: "h2", c: "배운 것" },
    {
      t: "lessons",
      items: [
        ["돈을 다루는 입력은 순서까지 설계한다", "형식 → 보유 → 잔액 → 자리수. 어디서 걸렸는지 정확히 알려 줘야 사용자가 다음 행동을 고를 수 있어요."],
        ["‘왜 이 기술인가’를 먼저 묻는다", "프레임워크 전환을 겪으며, 선택의 근거는 렌더링 요구사항이라는 걸 배웠습니다."],
        ["갑작스러운 변화에 적응하기", "배우면서 동시에 만드는 상황에서, 작게 적용하고 넓히는 방식이 가장 안전했어요."],
      ],
    },
    { t: "h3", c: "이 글의 근거" },
    {
      t: "evidence",
      items: [
        ["경력기술서 v3.1 · BIZA SWAP", "개요 · 주요업무 · 기술적 난관 (Next.js 전환)"],
        ["biza-swap-front · components/swap.js", "onlyNumber · tokenLength · 스왑 버튼 검사 순서 · Decimal 비교"],
        ["biza-swap-front · languages/ko.json · en.json", "안내 문구 (숫자만 입력 · 보유 없음 · 수량 부족)"],
      ],
    },
  ],
  omitted: ["실시간 환율 SSR: 저장소에 getServerSideProps 가 없고 환율은 비율 표로 계산돼, 코드로는 보여 주지 않음"],
};
