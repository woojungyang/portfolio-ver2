// Reader playground for ref-clone (end of act 4): pick one product of the hotel self check-in, pick one of its five kits,
// watch the build pass by and the two check scripts stamp their rows, try to end the turn with FAILs left, then fix and
// end it. It calls no model: every line is fixed in advance. Sources (read-only):
//   kits         refcloneBoard.tsx BO and APP: the real board's screen counts, ✓ counts and one-line looks. Names are
//                left out and the board's letters kept (A to E back office, F to J guest app, as in SKILL.md step 3).
//   build lines  refclone.tsx act 2 (wording and states from the spec captures, look from the picked kit, colour tokens
//                read from the kit's pixels with "derived" for the rest, decision documents for heights and forms);
//                screen counts and first/last screens from refclone.tsx act 4 and refcloneResult.tsx
//   check rows   skills/ref-clone/scripts/verify.sh (render and page errors, style-check, the <!doctype> integrity check,
//                "score.json pass=%s") and audit.cjs (the R(...) names, in the script's order; "N FAIL" / "all PASS")
//   gate lines   skills/ref-clone/scripts/ui-gate.sh: the block reason when score.json is failing (the summary and the
//                paths are cut to "…"), and a silent exit 0 once score.json passes and matches the build
// Which rows FAIL is an example. Every scene of both products is laid out in one cell and only the current one shows,
// so the demo keeps one height from its first frame, on every width.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Held, useAutoplay } from "../case/motion";
import { LOOK } from "./refcloneBoard";
import t from "./refcloneTry.module.css";

type Prod = "bo" | "app";
type Kit = { k: string; screens: string; y: number; n: number; feat: string };
type Row = { ko: string; code: string; fail?: boolean; bad?: string; fix?: string };
type Plan = { name: string; size: string; where: string; route: string; audit: string; built: string; verify: Row[]; checks: Row[] };

const KITS: Record<Prod, Kit[]> = {
  bo: [
    { k: "A", screens: "화면 3장", y: 3, n: 5, feat: "3열 위젯 대시보드, 중간 밀도. 흰 바탕에 딥 틸 버튼." },
    { k: "B", screens: "화면 2장", y: 3, n: 5, feat: "메뉴 그룹 구조가 가장 비슷한 키트. 얇은 보더 카드, 네이비 단색." },
    { k: "C", screens: "화면 2장", y: 3, n: 5, feat: "목록 위에 여는 흰 슬라이드 패널, 패널 안은 2열. 높은 밀도." },
    { k: "D", screens: "화면 2장", y: 3, n: 5, feat: "KPI 띠 아래가 모두 테이블. 다섯 중 가장 촘촘한 밀도." },
    { k: "E", screens: "화면 4장", y: 3, n: 5, feat: "행마다 카드인 목록. 웜그레이 바탕에 골드와 블랙." },
  ],
  app: [
    { k: "F", screens: "화면 265장 넘음", y: 4, n: 5, feat: "모든 화면을 한 시스템으로 그린 키트. 가장 높은 일관성." },
    { k: "G", screens: "화면 4장", y: 3, n: 5, feat: "둥근 흰 카드를 쌓은 구조, 낮은 밀도." },
    { k: "H", screens: "화면 5장", y: 3, n: 5, feat: "얇은 구분선 리스트만 쓰는 미니멀 스타일." },
    { k: "I", screens: "화면 12장", y: 3, n: 5, feat: "블랙 바탕에 라임 포인트, 사진 카드가 많은 화면." },
    { k: "J", screens: "화면 3장", y: 2, n: 4, feat: "리조트 느낌이 가장 강하지만 화면이 적은 키트." },
  ],
};

const STYLE: Row = { ko: "DOM 에서 잰 스타일이 키트 {k} 와 맞음", code: "style-check", fail: true, bad: "렌더에서 잰 스타일 값이 키트 {k} 와 달라요.", fix: "키트 {k} 와 다른 스타일 값을 키트의 값으로 고쳤어요." };
const DOCTYPE: Row = { ko: "html 파일마다 <!doctype> 1개", code: "integrity" };
const FLOW: Row = { ko: "가로 넘침 없음", code: "no horizontal page overflow" };
const PLAN: Record<Prod, Plan> = {
  bo: {
    name: "관리자 콘솔",
    size: "1440x900",
    where: "데스크톱",
    route: "index.html#/payments",
    audit: 'node audit.cjs build/index.html "#/" "#/payments"',
    built: "오늘 현황부터 약관까지 화면 6개를 만들었어요.",
    verify: [{ ko: "실제 뷰포트 1440x900 으로 렌더, 페이지 에러 0개", code: "render.cjs, page errors" }, STYLE, DOCTYPE],
    checks: [
      { ko: "기본 select 없음", code: "no native <select>" },
      { ko: "겹친 id 없음", code: "no duplicate ids" },
      { ko: "나란한 카드의 아랫줄이 같음", code: "grid siblings end on the same line", fail: true, bad: "나란한 카드의 아랫줄이 서로 어긋나 있어요.", fix: "나란한 카드의 아랫줄을 맞췄어요." },
      FLOW,
    ],
  },
  app: {
    name: "투숙객 웹앱",
    size: "390x844",
    where: "모바일",
    route: "index.html#terms",
    audit: 'node audit.cjs build/index.html "#terms"',
    built: "예약 조회부터 오류까지 화면 11개를 만들었어요.",
    verify: [{ ko: "실제 뷰포트 390x844 로 렌더, 페이지 에러 0개", code: "render.cjs, page errors" }, STYLE, DOCTYPE],
    checks: [
      { ko: "입력칸 글자 16px 이상", code: "inputs >=16px on mobile" },
      { ko: "필드 안 아이콘은 모두 있거나 모두 없음", code: "in-field icons all-or-none" },
      { ko: "겹쳐 놓은 체크박스의 왼쪽 끝이 같음", code: "stacked checkboxes share a left edge", fail: true, bad: "‘모두 동의’만 혼자 들여쓰기가 돼 있어요.", fix: "‘모두 동의’를 아래 줄과 같은 왼쪽 끝에 맞췄어요." },
      FLOW,
    ],
  },
};
const BUILD = [
  "기획 캡처에서 문구와 상태를 가져와요.",
  "키트 {k} 에서 레이아웃과 부품 모양을 가져와요.",
  "키트 이미지의 픽셀을 읽어 색 토큰을 만들고, 키트에 없는 색은 derived 로 표시해요.",
  "버튼 높이와 폼 규칙은 결정 문서의 값을 따라요.",
];
const reason = (route: string) =>
  `{"decision": "block", "reason": "ref-clone gate: score.json is failing: ${route} → … Run …/verify.sh build <pairs-file>, fix every FAIL, then stop. Do not write score.json by hand."}`;

const STEPS = ["제품", "키트", "만들기", "검사", "턴 끝내기"];
const PRODS: Prod[] = ["bo", "app"];
// when each line of a timed scene arrives (ms after the scene opens)
const BUILD_AT = [150, 450, 750, 1050, 1350];
const BUILD_END = 1950;
// verify.sh: command, 3 rows, result; audit.cjs: command, 4 rows, result
const CHECK_AT = Array.from({ length: 11 }, (_, i) => 160 + i * 160);
const GATE_AT = [150, 500, 850, 1250];
const FIX_AT = [220, 440, 760, 1000, 1350, 1650, 1950, 2250];

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const vars = (o: Record<string, string | number>) => o as CSSProperties;

/** the kit's letter in running text: a fixed-width badge, so a line wraps the same way whichever kit was picked */
function K({ k }: { k: string }) {
  return <b className={t.k}>{k}</b>;
}
const withKit = (s: string, k: string): ReactNode => {
  const i = s.indexOf("{k}");
  return i < 0 ? s : <>{s.slice(0, i)}<K k={k} />{s.slice(i + 3)}</>;
};

/** a kit drawn from the board's one-line description: its colours, corner and density, not its own image */
function Thumb({ k, app }: { k: string; app: boolean }) {
  const L = LOOK[k];
  const st = vars({ "--bg": L.bg, "--ink": L.ink, "--acc": L.acc, "--card": L.card, "--r": Math.min(L.r, 8) + "px" });
  if (app)
    return (
      <span className={t.thumbApp} style={st} data-line={L.line || undefined} aria-hidden="true">
        <b /><i /><i /><i /><em />
      </span>
    );
  return (
    <span className={t.thumbBo} style={st} data-line={L.line || undefined} data-rows={L.rows || undefined} aria-hidden="true">
      <em />
      <span>
        <b />
        {Array.from({ length: L.dense ? 6 : 4 }, (_, i) => <i key={i} />)}
      </span>
      {L.panel && <u />}
    </span>
  );
}

function CheckRow({ r, k, on, fail, note }: { r: Row; k: string; on: boolean; fail: boolean; note?: boolean }) {
  return (
    <li className={t.row} data-on={on || undefined} data-fail={fail || undefined}>
      <b className={t.verdict} key={fail ? "f" : "p"}>{fail ? "FAIL" : "PASS"}</b>
      <span className={t.ko}>{withKit(r.ko, k)}</span>
      <code className={t.code}>{r.code}</code>
      {/* before the fix: what is wrong; after: what was changed. Both are laid out in one cell, so the row keeps its height */}
      {r.fix && r.bad && note !== undefined && (
        <small className={t.note} data-fixed={note || undefined}>
          <span aria-hidden={note || undefined}>{withKit(r.bad, k)}</span>
          <span aria-hidden={!note || undefined}>{withKit(r.fix, k)}</span>
        </small>
      )}
    </li>
  );
}

export function TryDemo() {
  const root = useRef<HTMLDivElement>(null);
  // with reduced motion the demo is shown still, at its end: the guest web app built on F, fixed, and let through
  const [calm] = useState(reduced);
  const [prod, setProd] = useState<Prod | null>(calm ? "app" : null);
  const [kit, setKit] = useState<string | null>(calm ? "F" : null);
  const [scene, setScene] = useState(calm ? 4 : 0);
  const [fixed, setFixed] = useState(calm);
  // how many lines of the current timed scene have arrived
  const [n, setN] = useState(calm ? 99 : 0);
  const to = (s: number) => { setN(0); setScene(s); };

  useEffect(() => {
    if (calm) return;
    const at = scene === 2 ? BUILD_AT : scene === 3 ? CHECK_AT : scene === 4 ? (fixed ? FIX_AT : GATE_AT) : null;
    if (!at) return;
    const ids = at.map((ms, i) => window.setTimeout(() => setN(i + 1), ms));
    if (scene === 2) ids.push(window.setTimeout(() => { setN(0); setScene(3); }, BUILD_END));
    return () => ids.forEach((x) => window.clearTimeout(x));
  }, [scene, fixed, calm]);

  const checked = scene > 3 || (scene === 3 && n >= CHECK_AT.length);
  const blocked = scene === 4 && (fixed || n >= GATE_AT.length);
  const through = fixed && n >= FIX_AT.length;

  const pickProd = (p: Prod) => { setProd(p); setKit(null); setFixed(false); to(1); };
  const restart = () => { setProd(null); setKit(null); setFixed(false); to(0); };
  const fix = () => { setN(0); setFixed(true); };

  // plays by itself once while on screen: the guest web app, a look at I, then F, the build and the checks, the
  // blocked end, then the fix that lets the turn end
  useAutoplay(root, [
    ['[data-prod="app"]', 1200],
    ['[data-kit="I"]', 1000],
    ['[data-kit="F"]', 900],
    ['[data-go="app"]', 300],
    [() => (checked ? undefined : false), 1800],
    ["이대로 끝내 보기", 300],
    [() => (blocked ? undefined : false), 2600],
    ["고치고 다시 검사", 0],
  ], { loop: false });

  const letter = (p: Prod) => (prod === p && kit ? kit : KITS[p][0].k);
  // a scene that is not showing only holds its height; the one that comes on is mounted afresh, so its entrance plays
  const id = (on: boolean, name: string) => (on ? "on" : "off") + name;
  const off = (on: boolean) => (on ? undefined : true);

  return (
    <div className={t.root} ref={root}>
      <div className={t.stepper}>
        <i className={t.track} aria-hidden="true"><i style={{ transform: `scaleX(${scene / (STEPS.length - 1)})` }} /></i>
        <ol className={t.steps} aria-label="진행 단계">
          {STEPS.map((x, i) => (
            <li key={x} data-now={scene === i || undefined} data-past={scene > i || undefined} aria-current={scene === i ? "step" : undefined}>
              <i>{scene > i ? "✓" : i + 1}</i>
              <span>{x}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className={t.stage}>
        {/* 1. product */}
        <div className={t.scene} key={id(scene === 0, "s0")} aria-hidden={off(scene === 0)}>
          <p className={t.lead}>호텔 셀프 체크인의 두 제품 가운데 하나를 골라 보세요. 고른 제품의 키트 후보 다섯 개가 보드에 올라와요.</p>
          <div className={`${t.prods} ${t.grow}`}>
            {PRODS.map((p) => (
              <button type="button" key={p} className={t.prod} data-prod={p} onClick={() => pickProd(p)}>
                <span className={t.prodPic} data-kind={p} aria-hidden="true"><i /></span>
                <span className={t.prodText}>
                  <b>{PLAN[p].name}</b>
                  <small>{p === "bo" ? "직원이 쓰는 PC 화면, 1440" : "투숙객이 쓰는 모바일 화면, 390"}</small>
                  <em>{p === "bo" ? "키트 후보 A 부터 E" : "키트 후보 F 부터 J"}</em>
                </span>
              </button>
            ))}
          </div>
        </div>

        {PRODS.map((p) => {
          const plan = PLAN[p];
          const k = letter(p);
          const mine = prod === p;
          const fails = [STYLE, plan.checks.find((r) => r.fail) as Row];
          const verifyAt = 1, auditAt = 1 + plan.verify.length + 1;
          const seen = (i: number) => scene > 3 || (scene === 3 && mine && n > i);
          const at = (s: number) => scene === s && mine;
          return [
            /* 2. the board: five kits of the product */
            <div className={t.scene} key={id(at(1), "s1" + p)} aria-hidden={off(at(1))}>
              <p className={t.lead}>{plan.name}의 키트 후보 다섯 개예요. ✓ 는 요구 화면 가운데 키트에 그대로 있는 항목 수예요.</p>
              <ul className={`${t.kits} ${t.grow}`}>
                {KITS[p].map((c, i) => {
                  const on = mine && kit === c.k;
                  return (
                    <li key={c.k}>
                      <button type="button" className={t.kit} data-kit={c.k} aria-pressed={on} style={vars({ "--i": i })} onClick={() => setKit(c.k)}>
                        <span className={t.pv}><Thumb k={c.k} app={p === "app"} /></span>
                        <span className={t.kitTop}>
                          <span className={t.letter}>{c.k}</span>
                          <span className={t.kitMeta}>{c.screens}</span>
                          <span className={t.kitCov}>✓ {c.y}/{c.n}</span>
                        </span>
                        <span className={t.feat}>{c.feat}</span>
                        {on && <i className={t.tick} aria-hidden="true">✓</i>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className={t.foot}>
                <button type="button" className={t.ghost} onClick={() => to(0)}>제품 바꾸기</button>
                <button type="button" className={t.cta} data-go={p} disabled={!(mine && kit)} onClick={() => to(2)}>
                  {mine && kit ? <>키트 {kit} 로 만들기</> : "키트를 골라 주세요"}
                </button>
              </div>
            </div>,

            /* 3. the build passes by */
            <div className={t.scene} key={id(at(2), "s2" + p)} aria-hidden={off(at(2))}>
              <p className={t.lead}>키트 <K k={k} /> 를 따라 {plan.name} 화면을 만들어요.</p>
              <i className={t.bar} aria-hidden="true"><i style={{ transform: `scaleX(${scene === 2 && mine ? Math.min(n, 5) / 5 : 0})` }} /></i>
              <ol className={t.build}>
                {[...BUILD, plan.built].map((x, i) => (
                  <li key={i} data-on={(scene === 2 && mine && n > i) || undefined}><i aria-hidden="true">✓</i><span>{withKit(x, k)}</span></li>
                ))}
              </ol>
            </div>,

            /* 4. the two check scripts */
            <div className={t.scene} key={id(at(3), "s3" + p)} aria-hidden={off(at(3))}>
              <div className={`${t.checks} ${t.grow}`}>
                <div className={t.group}>
                  <p className={t.cmd} data-on={seen(0) || undefined}><span>$ verify.sh build pairs.txt</span><small>{plan.where} {plan.size}</small></p>
                  <ul className={t.rows}>
                    {plan.verify.map((r, j) => <CheckRow key={r.code} r={r} k={k} on={seen(verifyAt + j)} fail={!!r.fail} />)}
                  </ul>
                  <p className={t.result} data-on={seen(verifyAt + plan.verify.length) || undefined} data-bad="">score.json pass=False</p>
                </div>
                <div className={t.group}>
                  <p className={t.cmd} data-on={seen(auditAt) || undefined}><span>$ {plan.audit}</span></p>
                  <ul className={t.rows}>
                    {plan.checks.map((r, j) => <CheckRow key={r.code} r={r} k={k} on={seen(auditAt + 1 + j)} fail={!!r.fail} />)}
                  </ul>
                  <p className={t.result} data-on={seen(auditAt + 1 + plan.checks.length) || undefined} data-bad="">1 FAIL</p>
                </div>
              </div>
              <div className={t.foot}>
                <p className={t.footNote}><Held show={checked && mine ? "FAIL 이 두 개예요." : "화면을 재는 중이에요."} all={["FAIL 이 두 개예요.", "화면을 재는 중이에요."]} /></p>
                <button type="button" className={t.cta} data-wait={!(checked && mine) || undefined} disabled={!(checked && mine)} onClick={() => to(4)}>이대로 끝내 보기</button>
              </div>
            </div>,

            /* 5 and 6. the turn: blocked while score.json fails, let through after the fix and a fresh verify.sh */
            <div className={t.scene} key={id(at(4), "s4" + p)} aria-hidden={off(at(4))}>
              <div className={`${t.end} ${t.grow}`}>
                <div className={t.left}>
                  <p className={t.boxTitle}><Held show={fixed && mine ? "고친 뒤 다시 검사한 결과" : "verify.sh 와 audit.cjs 에서 나온 FAIL"} all={["고친 뒤 다시 검사한 결과", "verify.sh 와 audit.cjs 에서 나온 FAIL"]} /></p>
                  <ul className={`${t.rows} ${t.pair}`}>
                    {fails.map((r, j) => {
                      const flipped = fixed && mine && n > j;
                      return <CheckRow key={r.code} r={r} k={k} on fail={!flipped} note={flipped} />;
                    })}
                  </ul>
                  <div className={t.btnHold}>
                    <button type="button" className={t.cta} aria-hidden={(fixed && mine) || undefined} data-wait={!(blocked && mine) || undefined} disabled={!(blocked && mine) || fixed} onClick={fix}>고치고 다시 검사</button>
                    <button type="button" className={t.again} aria-hidden={!(through && mine) || undefined} disabled={!(through && mine)} onClick={restart}>처음부터</button>
                  </div>
                </div>
                <div className={t.term} data-ok={(through && mine) || undefined} aria-live="polite">
                  <div className={t.termHold}>
                    <ol aria-hidden={(fixed && mine) || undefined}>
                      <li className={t.tl} data-t="agent" data-on={(mine && !fixed && n > 0) || undefined}><b>에이전트</b>다 했습니다.</li>
                      <li className={t.tl} data-t="hook" data-on={(mine && !fixed && n > 1) || undefined}><b>Stop 훅</b>ui-gate.sh</li>
                      <li className={t.tl} data-t="bad" data-on={(mine && !fixed && n > 2) || undefined}>{reason(plan.route)}</li>
                      <li className={t.tl} data-t="note" data-on={(mine && !fixed && n > 3) || undefined}>score.json 이 실패라서 턴이 끝나지 않아요. 에이전트는 이 reason 을 받고 작업을 이어 가요.</li>
                    </ol>
                    <ol aria-hidden={!(fixed && mine) || undefined}>
                      <li className={t.tl} data-t="cmd" data-on={(mine && fixed && n > 2) || undefined}><span>$ verify.sh build pairs.txt</span><span data-ok="">score.json pass=True</span></li>
                      <li className={t.tl} data-t="cmd" data-on={(mine && fixed && n > 3) || undefined}><span>$ {plan.audit}</span><span data-ok="">all PASS</span></li>
                      <li className={t.tl} data-t="agent" data-on={(mine && fixed && n > 4) || undefined}><b>에이전트</b>다 했습니다.</li>
                      <li className={t.tl} data-t="hook" data-on={(mine && fixed && n > 5) || undefined}><b>Stop 훅</b>ui-gate.sh<span data-ok="">exit 0</span></li>
                      <li className={t.tl} data-t="note" data-on={(mine && fixed && n > 6) || undefined}>ui-gate.sh 가 아무것도 출력하지 않고 exit 0 으로 끝나서, 에이전트가 턴을 끝냈어요.</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>,
          ];
        })}
      </div>

      <p className={t.credit}>
        체험판은 모델을 부르지 않고 미리 정한 흐름대로 움직여요. 후보의 화면 수와 생김새는 실제 보드에 적은 내용에서 가져왔고, 키트 이름은 글자로 바꿨어요. 검사 항목과 게이트 문구는 verify.sh, audit.cjs, ui-gate.sh 에서 일부를 골라 옮겼고, 어느 항목이 FAIL 인지는 예시예요.
      </p>
    </div>
  );
}
