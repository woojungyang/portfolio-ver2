// Cover pictures for the case pages. Each one is the case's own moment, drawn in code and looping slowly:
// the link preview that was empty, the import that spread, the half pixel, the stuck counter, the misspelt
// path, the table that left the phone, the 18-digit number. Reduced motion shows the final frame.
import { useEffect, useState } from "react";
import k from "./covers.module.css";

function useTick(ms: number, steps: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setI(steps - 1);
      return;
    }
    const t = setInterval(() => setI((x) => (x + 1) % steps), ms);
    return () => clearInterval(t);
  }, [ms, steps]);
  return i;
}

/* clinic: a messenger link preview, empty (client-rendered) → filled (server metadata) */
function Clinic() {
  const on = useTick(2600, 2) === 1;
  return (
    <div className={k.chat} data-on={on || undefined}>
      <div className={k.msg}>여기 성장클리닉 괜찮대요</div>
      <div className={k.card}>
        <div className={k.cardImg}><span>1200 × 630</span></div>
        <b>{on ? "성장클리닉 | 우리 아이 키 성장 상담" : "‎"}</b>
        <p>{on ? "성장 검사부터 상담까지, 성장 단계에 맞춘 진료" : "‎"}</p>
        <small>{on ? "og:title · og:description · og:image" : "<title></title> · 미리보기 없음"}</small>
      </div>
    </div>
  );
}

/* together: one model edited, red spreads through imports; then the same edit, contained */
const NODES: [string, number, number][] = [
  ["member", 50, 46], ["memberPass", 18, 20], ["programSchedule", 82, 18], ["memberReservation", 86, 66],
  ["reservationHistory", 58, 86], ["pass", 12, 72], ["trainer", 30, 92], ["program", 92, 42],
];
function Together() {
  const step = useTick(700, 8);
  const contained = step >= 5;
  return (
    <div className={k.graph}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {NODES.slice(1).map(([n, x, y], i) => (
          <line key={n} x1="50" y1="46" x2={x} y2={y} data-hot={(!contained && step > i % 4) || undefined} />
        ))}
      </svg>
      {NODES.map(([n, x, y], i) => (
        <span key={n} style={{ left: `${x}%`, top: `${y}%` }} data-src={i === 0 || undefined} data-hot={(!contained && i > 0 && step > (i - 1) % 4) || undefined}>
          {n}.ts
        </span>
      ))}
      <em className={k.graphNote}>{contained ? "분리 후 · 0개 파일" : `member.ts 수정 · ${Math.min(7, step * 2)}개 파일`}</em>
    </div>
  );
}

/* onemove: the same 0.5px line at 1× and under a loupe, where it is one whole device pixel */
function Onemove() {
  const z = useTick(2400, 2) === 1;
  return (
    <div className={k.hair} data-z={z || undefined}>
      <div className={k.hairLine} />
      <div className={k.loupe}>
        <div className={k.pixels}>
          {Array.from({ length: 48 }).map((_, i) => (
            <i key={i} data-on={(i >= 24 && i < 32) || undefined} />
          ))}
        </div>
      </div>
      <p className={k.hairCap}>border-b-[0.5px] → 계산값 <b>1px</b> · 기기 픽셀 비율 1</p>
    </div>
  );
}

/* eventplus: the sidebar keeps its number after the PATCH */
function EventPlus() {
  const step = useTick(1500, 4);
  return (
    <div className={k.side}>
      {[["구체화 진행", 2, 1], ["입찰 진행", 4, 5]].map(([n, a, b]) => (
        <div key={n as string}>
          <span>{n}</span>
          <b data-stale={step >= 2 || undefined}>{a}</b>
          <em data-on={step >= 2 || undefined}>서버 {step >= 2 ? b : a}</em>
        </div>
      ))}
      <p>
        {step === 0 && "PATCH /admin/events/12 …"}
        {step === 1 && "refetch() → 상세 key 만 다시 요청"}
        {step >= 2 && "사이드바 key · stale, 다시 가져올 계기 없음"}
      </p>
    </div>
  );
}

/* sasurea: the same route in four repositories; one of them lost a letter */
function Sasurea() {
  const i = useTick(1400, 4);
  const repos = ["mentee", "mentor", "enterprise", "super"];
  return (
    <div className={k.paths}>
      {repos.map((r, j) => (
        <div key={r} data-on={i === j || undefined}>
          <span>sasurea{r[0].toUpperCase() + r.slice(1)}</span>
          <code>
            /dashboard/{r === "mentor" ? <>mento<mark>‸</mark>ingmanagement</> : r === "super" ? "mentoringmanagement" : "mentoringmanagement"}
          </code>
        </div>
      ))}
    </div>
  );
}

/* fitdoc: a resized editor table leaves the phone, then the editor-only style pulls it back */
function FitDoc() {
  const fixed = useTick(2400, 2) === 1;
  return (
    <div className={k.phone}>
      <div className={k.screen} data-fixed={fixed || undefined}>
        <i className={k.island} />
        <b>주간 운동 처방</b>
        <p>이번 주는 <mark>하체 가동성</mark>을 먼저 회복합니다.</p>
        <div className={k.table}>
          {["운동 · 세트 · 횟수 · 메모", "힙 브릿지 · 3 · 15 · 허리 고정", "스쿼트 · 3 · 12 · 무릎 정렬"].map((r) => <span key={r}>{r}</span>)}
        </div>
        <small>{fixed ? "table .ck-table-resized { max-width: 100% }" : "style=\"width:520px\""}</small>
      </div>
    </div>
  );
}

/* biza: the number the wallet has to compare, and what Number() makes of it */
function Biza() {
  const step = useTick(900, 6);
  const full = "1.000000000000000002";
  const shown = full.slice(0, Math.min(full.length, 4 + step * 4));
  return (
    <div className={k.num}>
      <p>보낼 수량</p>
      <b>{shown}<i /></b>
      <p>보유</p>
      <b className={k.numDim}>1.000000000000000001</b>
      <div className={k.numRow} data-on={step >= 4 || undefined}>
        <span>Number(amount) &gt; Number(balance)</span>
        <strong>false</strong>
      </div>
      <div className={k.numRow} data-on={step >= 5 || undefined}>
        <span>new Decimal(amount).comparedTo(balance)</span>
        <strong>1</strong>
      </div>
    </div>
  );
}

export const COVERS: Record<string, () => JSX.Element> = {
  clinic: Clinic,
  together: Together,
  onemove: Onemove,
  eventplus: EventPlus,
  sasurea: Sasurea,
  fitdoc: FitDoc,
  biza: Biza,
};
