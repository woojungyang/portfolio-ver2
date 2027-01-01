// BIZA: two figures for the wallet's routes (biza-swap-front, own commits only).
// RouteDemo: which file draws the screen, before and after the merge. "코인별 폴더" is the tree at 3fab72e
//   (pages/wallet/{bizauto,polygon,observer}/{index,deposit,swap,withdraw}.js): the names, balances and units are the ones
//   written in those files, and every withdraw.js there used the MATIC label key (withdrawplaceholder1) with a fixed 100.
//   "[token] 폴더" is pages/token/[token] (375ede5, the per-coin files deleted in 98afd5f, components moved out of pages in
//   ce0d2e2); the list links to /token/${v.name} and the withdraw label comes from the name table (46ab292). Balances in
//   that mode are made up; the address bar shows the path only.
// LabelDemo: the withdraw label of pages/token/[token]/withdraw.js drawn by the ternary before 46ab292 and by the infoText
//   table of 46ab292 (BIZAMHK's row as added in 6cea41f, key as fixed in 3ed69b1). Label texts are languages/ko.json.
import { useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./bizaRoutes.module.css";

/* ---------- which file draws the screen ---------- */

type Mode = "before" | "after";
type Screen = "list" | "detail" | "deposit" | "withdraw" | "swap";
const SUBS: [Exclude<Screen, "list" | "detail">, string][] = [["deposit", "입금"], ["withdraw", "출금"], ["swap", "스왑"]];
const COINS = [
  { folder: "bizauto", name: "BizAuto", title: "BizAuto", unit: "BIZA", held: "0.2000", bal: "120.5000", line: "#626262", amount: "보유 BIZA 수량 :" },
  { folder: "polygon", name: "polygon", title: "Polygon", unit: "MATIC", held: "100.2000", bal: "42.0000", line: "#949494", amount: "보유 MATIC 수량 :" },
  { folder: "observer", name: "Observer", title: "Observer", unit: "OBSR", held: "100.2000", bal: "8", line: "#BABABA", amount: "보유 OBSR 수량 :" },
];
const FILES = ["index.js", "deposit.js", "swap.js", "withdraw.js"];
const QUERY = ["없음", ...COINS.map((c) => `'${c.name}'`)];

export function RouteDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("before");
  const [ci, setCi] = useState(0);
  const [screen, setScreen] = useState<Screen>("list");
  const coin = COINS[ci];
  const after = mode === "after";
  const pick = (m: Mode) => { setMode(m); setScreen("list"); };
  const back = () => setScreen(screen === "list" ? "list" : screen === "detail" ? "list" : "detail");
  const sub = SUBS.find(([k]) => k === screen);

  // plays by itself: two coins to their withdraw screen with the copied folders, then the same two with [token]
  useAutoplay(root, [
    ['[data-coin="bizauto"]', 1500], ["출금", 2600], ["[data-back]", 800], ["[data-back]", 1000],
    ['[data-coin="observer"]', 1500], ["출금", 2600], ["[data-back]", 800], ["[data-back]", 1000],
    ['[data-mode="after"]', 1400],
    ['[data-coin="bizauto"]', 1500], ["출금", 2600], ["[data-back]", 800], ["[data-back]", 1000],
    ['[data-coin="observer"]', 1500], ["출금", 2600], ["[data-back]", 800], ["[data-back]", 1000],
    ['[data-mode="before"]', 1400],
  ], { first: 1600 });

  // the address bar and the highlighted file
  const base = after ? "/token" : "/wallet";
  const seg = after ? coin.name : coin.folder;
  const url = screen === "list" ? [base, "", ""] : [`${base}/`, seg, sub ? `/${sub[0]}` : ""];
  const onRow = screen === "list" ? 0 : after ? 1 : ci + 1;
  const onFile = screen === "list" ? "index.js" : `${sub ? sub[0] : "index"}.js`;
  const rows: { dir: string; files?: string[]; note?: string }[] = after
    ? [
        { dir: "pages/token/", files: ["index.js"] },
        { dir: "pages/token/[token]/", files: FILES },
        { dir: "pages/wallet/", note: "코인별 파일 12개는 지웠어요" },
        { dir: "components/", note: "pages 밖으로 옮긴 버튼과 모달" },
      ]
    : [{ dir: "pages/wallet/", files: ["index.js"] }, ...COINS.map((c) => ({ dir: `pages/wallet/${c.folder}/`, files: FILES }))];

  // the withdraw label: the copied files all wrote the MATIC key with 100; [token] looks the name up in a table
  const label = after ? `${coin.amount} ${coin.bal}` : "보유 MATIC 수량 : 100";
  const wrong = !after && coin.folder !== "polygon";

  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>카드를 누르면 그 화면을 그리는 파일이 켜져요</span>
        <div className={e.seg} role="group" aria-label="폴더 구조">
          <button type="button" data-mode="before" aria-pressed={!after} onClick={() => pick("before")}>코인별 폴더</button>
          <button type="button" data-mode="after" aria-pressed={after} onClick={() => pick("after")}>[token] 폴더</button>
        </div>
      </div>
      <div className={s.route}>
        <div className={s.phone} data-ui="">
          <p className={s.url} aria-label="주소">
            <span>{url[0]}</span>
            {url[1] && <b key={mode + url[1]} data-dyn={after || undefined}>{url[1]}</b>}
            <span>{url[2]}</span>
          </p>
          <div className={s.screen}>
            {screen === "list" && (
              <div className={s.view} key={"list" + mode}>
                <p className={s.viewHead}>BIZASWAP</p>
                {COINS.map((c) => (
                  <button key={c.folder} type="button" className={s.card} data-coin={c.folder} onClick={() => { setCi(COINS.indexOf(c)); setScreen("detail"); }}>
                    <span style={{ borderBottomColor: c.line }}>{after ? c.name : c.title}</span>
                    <b>{after ? c.bal : c.held} {c.unit}</b>
                  </button>
                ))}
              </div>
            )}
            {screen === "detail" && (
              <div className={s.view} key={"detail" + mode + ci}>
                <div className={s.top}>
                  <button type="button" data-back="" aria-label="뒤로" onClick={back}>‹</button>
                  <span>{after ? coin.name : coin.title}</span>
                </div>
                <p className={s.big}>{after ? coin.bal : coin.held}<small>{coin.unit}</small></p>
                <div className={s.btns}>
                  {SUBS.map(([k, t]) => <button key={k} type="button" onClick={() => setScreen(k)}>{t}</button>)}
                </div>
                <i className={s.ghostLine} aria-hidden="true" />
                <i className={s.ghostLine} aria-hidden="true" />
              </div>
            )}
            {sub && (
              <div className={s.view} key={screen + mode + ci}>
                <div className={s.top}>
                  <button type="button" data-back="" aria-label="뒤로" onClick={back}>‹</button>
                  <span>{sub[1]}</span>
                </div>
                {screen === "withdraw" ? (
                  <p className={s.label} data-bad={wrong || undefined}>{label}</p>
                ) : screen === "deposit" ? (
                  <p className={s.label}>입금 주소와 메모</p>
                ) : (
                  <p className={s.label}>FROM {coin.unit}</p>
                )}
                <span className={s.input}>수량</span>
                <span className={s.input}>{screen === "withdraw" ? "받는 주소" : screen === "deposit" ? "주소 복사" : "받을 토큰"}</span>
              </div>
            )}
          </div>
        </div>

        <div className={s.files} data-stage="">
          {rows.map((r, i) => (
            <div key={r.dir} className={s.row} data-on={i === onRow || undefined}>
              <span className={s.dir}>{r.dir}</span>
              {r.files ? (
                <div className={s.chips}>
                  {r.files.map((f) => (
                    <span key={f} className={s.chip} data-on={(i === onRow && f === onFile) || undefined}>{f}</span>
                  ))}
                </div>
              ) : (
                <p className={s.gone}>{r.note}</p>
              )}
            </div>
          ))}
          <div className={s.probe}>
            <code>router.query.token</code>
            <b><Held show={after && screen !== "list" ? `'${coin.name}'` : "없음"} all={QUERY} className={s.in} /></b>
          </div>
        </div>
      </div>
      <p className={e.note}>
        코인별 폴더의 이름, 잔액, 출금 라벨은 그 파일에 적혀 있던 값이에요. [token] 폴더의 잔액은 예시이고, 주소창에는 쿼리를 빼고 경로만 적었어요.
      </p>
    </div>
  );
}

/* ---------- the two structures side by side (a plain figure, nothing plays) ---------- */

const COMPARE: [string, string, string][] = [
  ["새 토큰", "폴더를 만들고 화면 파일 네 개를 복사", "표마다 칸 하나와 허용 목록에 이름 하나"],
  ["문구 수정", "폴더 수만큼 같은 수정", "표의 칸 하나"],
  ["토큰을 아는 곳", "파일 안에 적은 이름과 잔액", "주소의 이름과 서버가 준 목록"],
];
const SIDES = ["코인별 폴더", "[token] 폴더"];

export function BeforeAfter() {
  return (
    <div className={s.cmp} role="table" aria-label="코인별 폴더와 [token] 폴더">
      <div className={s.cmpHead} role="row">
        <span role="columnheader" />
        {SIDES.map((x) => <span key={x} role="columnheader">{x}</span>)}
      </div>
      {COMPARE.map(([k, a, b]) => (
        <div key={k} className={s.cmpRow} role="row">
          <span className={s.cmpKey} role="rowheader">{k}</span>
          <span className={s.cmpOld} role="cell" data-h={SIDES[0]}>{a}</span>
          <span className={s.cmpNew} role="cell" data-h={SIDES[1]}>{b}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- the withdraw label, ternary and table ---------- */

type Tok = { name: string; label: string; key: string };
const TOKENS: Tok[] = [
  { name: "BizAuto", label: "보유 BIZA 수량 :", key: "withdrawplaceholder5" },
  { name: "polygon", label: "보유 MATIC 수량 :", key: "withdrawplaceholder1" },
  { name: "Observer", label: "보유 OBSR 수량 :", key: "withdrawplaceholder6" },
  { name: "BizAutoPolygon", label: "보유 BIZAPLG 수량 :", key: "withdrawbizaplg" },
];
const MHK: Tok = { name: "BIZAMHK", label: "보유 BIZAMHK 수량 :", key: "withdrawbizamhk" };
const ALL = [...TOKENS, MHK];
const byKey = (k: string) => ALL.find((t) => t.key === k)!;

/* the ternary from withdraw.js before the fourth token; which line answers for a name */
const TERNARY = [
  "{router.query.token == 'BizAuto'",
  "  ? t('wallet.withdrawplaceholder5')",
  "  : router.query.token == 'polygon'",
  "    ? t('wallet.withdrawplaceholder1')",
  "    : t('wallet.withdrawplaceholder6')}",
];
const ternaryLine = (name: string) => (name === "BizAuto" ? 1 : name === "polygon" ? 3 : 4);
const ternaryKey = (name: string) => (name === "BizAuto" ? "withdrawplaceholder5" : name === "polygon" ? "withdrawplaceholder1" : "withdrawplaceholder6");

/* both labels of the add button share one cell, so the button keeps its width and the row of buttons never rewraps */
const ADD = ["BIZAMHK 칸 더하기", "BIZAMHK 칸 빼기"];
const SAYS = ALL.map((t) => t.label);
const WHOSE = ALL.map((t) => `${t.name} 의 문구예요`);

export function LabelDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("BizAuto");
  const [mhk, setMhk] = useState(false);
  const [fresh, setFresh] = useState(false);
  const toks = mhk ? ALL : TOKENS;
  const tok = toks.find((t) => t.name === name) ?? TOKENS[0];

  // plays by itself: a token the ternary knows, the one its else answers for, the fourth token, then BIZAMHK's row
  useAutoplay(root, [
    ["BizAuto", 1800], ["Observer", 2000], ["BizAutoPolygon", 3600],
    ["[data-add]", 2000], ["BIZAMHK", 3400], ["[data-add]", 1400],
  ], { first: 1600 });

  const tLine = ternaryLine(tok.name);
  const tKey = ternaryKey(tok.name);
  const tWrong = tKey !== tok.key;
  // the table: two lines a row; while BIZAMHK's row is not there, two empty lines at the end keep the block's height
  const rowAt = toks.findIndex((t) => t.name === tok.name);
  const tableLines: { t: string; row?: number; ghost?: boolean; fresh?: boolean }[] = [
    { t: "const infoText = [" },
    ...toks.flatMap((t, i) => {
      const isNew = t.name === MHK.name && fresh;
      return [
        { t: `  { name: '${t.name}',`, row: i, fresh: isNew },
        { t: `    amount: t('wallet.${t.key}') },`, row: i, fresh: isNew },
      ];
    }),
    { t: "]" },
    { t: "infoText.forEach((object) => {" },
    { t: "  if (object.name === router.query.token)" },
    { t: "    setInfo(object)" },
    { t: "})" },
    ...(mhk ? [] : [{ t: " ", ghost: true }, { t: " ", ghost: true }]),
  ];
  const toggle = () => {
    if (mhk) { setMhk(false); setFresh(false); if (name === MHK.name) setName("BizAuto"); }
    else { setMhk(true); setFresh(true); }
  };

  return (
    <div className={e.demo} ref={root} data-stage="">
      <div className={e.demoHead}>
        <span className={e.demoTitle}>토큰을 고르면 두 코드가 그리는 출금 라벨이 바뀌어요</span>
      </div>
      <div className={s.lab}>
        <div className={s.toks} role="group" aria-label="주소의 토큰 이름">
          {ALL.map((t) => {
            const hidden = t.name === MHK.name && !mhk;
            return (
              <button
                key={t.name}
                type="button"
                className={s.tok}
                aria-pressed={!hidden && name === t.name}
                aria-hidden={hidden || undefined}
                tabIndex={hidden ? -1 : undefined}
                disabled={hidden}
                data-ghost={hidden || undefined}
                data-new={(t.name === MHK.name && mhk && fresh) || undefined}
                onClick={() => { setName(t.name); setFresh(false); }}
              >
                {t.name}
              </button>
            );
          })}
          <button type="button" className={s.add} data-add="" onClick={toggle}><Held show={mhk ? ADD[1] : ADD[0]} all={ADD} /></button>
        </div>
        <div className={s.panes}>
          <div className={s.pane}>
            <p className={s.paneHead}>삼항 연산자<small>네 번째 토큰 전</small></p>
            <pre className={s.code}>
              {TERNARY.map((l, i) => (
                <code key={`${i}-${i === tLine ? tok.name : ""}`} data-hit={(i === tLine && !tWrong) || undefined} data-bad={(i === tLine && tWrong) || undefined}>{l}</code>
              ))}
            </pre>
            <div className={s.out} data-bad={tWrong || undefined}>
              <span>화면에 보이는 라벨</span>
              <b><Held show={byKey(tKey).label} all={SAYS} className={s.in} /></b>
              <small><Held show={`${byKey(tKey).name} 의 문구예요`} all={WHOSE} className={s.in} /></small>
            </div>
          </div>
          <div className={s.pane}>
            <p className={s.paneHead}>이름으로 찾는 표<small>네 번째 토큰 커밋</small></p>
            <pre className={s.code}>
              {tableLines.map((l, i) => (
                <code
                  key={`${i}-${l.row === rowAt ? tok.name : ""}`}
                  data-ghost={l.ghost || undefined}
                  data-new={l.fresh || undefined}
                  data-hit={(l.row !== undefined && l.row === rowAt && !l.ghost) || undefined}
                >
                  {l.t}
                </code>
              ))}
            </pre>
            <div className={s.out}>
              <span>화면에 보이는 라벨</span>
              <b><Held show={tok.label} all={SAYS} className={s.in} /></b>
              <small><Held show={`${tok.name} 의 문구예요`} all={WHOSE} className={s.in} /></small>
            </div>
          </div>
        </div>
      </div>
      <p className={e.note}>
        두 코드 모두 주소의 이름이 허용 목록에 있다고 보고 그렸어요. 삼항 연산자 쪽에는 새 갈래를 적지 않았고, 표의 칸은 alert 와 transfer 값을 빼고 setInfo 의 인자를 줄여 적었어요. 라벨 문구는 번역 파일 그대로예요.
      </p>
    </div>
  );
}
