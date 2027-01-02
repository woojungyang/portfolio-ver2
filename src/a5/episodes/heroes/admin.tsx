// The admin hero, a product screen with lines out of it (hero options v4, "2편 admin" A; reference: Stripe Connect, where
// lines run from names outside the phone to the rows inside it).
// The drawer is the proxy-booking drawer "예약 등록" with the fields of the demo (adminProxy.tsx:221-278) that have a reason
// fixed outside it: 계약, the 잔여 row, 예약 계정, 객실 (수분양자 and the rest are left out to keep the scene on one screen).
// One at a time a field turns red and a line runs from it out of the drawer to the screen
// where that kind of reason is fixed, and the number of reasons fixed there shows beside the name. Screens and numbers are
// the case's count of the reason table (admin.tsx:168): in 수분양 관리 계약 목록 10, 숙박권 지급 8, 수분양자 목록 1, in
// 부킹엔진 객실 관리 2, 재고와 요금 1; 22 in all, the title's 22 (admin.tsx:14, :34, :39). Which field leads to which
// screen follows admin.tsx:30 (the contract is set in 계약 목록, tickets in 숙박권 지급, the account in 수분양자 상세, rooms
// and sale stock in 부킹엔진); both 부킹엔진 lines leave the room field, which raises the 재고·요금 reason (cf669d931b).
// The contract value drops the middle dot of the shipped "별장형 · 1203호" (the hero's text rules ban the character).
// The room and ticket values are the demo's sample values (adminProxy.tsx:232-240).
// Layout: one grid whose rows are the drawer's rows, so each name sits on the row of its field. The lines are measured
// from the laid-out select to the name's dot and drawn with transform only (rotate, then scaleX from the field).
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Frame, useLoop, vars, type HeroProps } from "./core";
import s from "./admin.module.css";

/* the five screens in the order their lines are drawn; `at` is the field each one leaves, `mod` heads a module's names */
const LINES = [
  { at: "contract", screen: "계약 목록", n: 10, mod: "수분양 관리" },
  { at: "ticket", screen: "숙박권 지급", n: 8 },
  { at: "account", screen: "수분양자 목록", n: 1 },
  { at: "room", screen: "객실 관리", n: 2, mod: "부킹엔진" },
  { at: "room", screen: "재고와 요금", n: 1 },
];

/* 0 rest; 1 to 5 one field turns red and its line runs out; 6 the end scene: the other fields calm, and the guide bar
   docked over 등록 says why the account field is blocked and opens the screen that fixes it, in the words of the case's
   drawer demo at its last step (adminProxy.tsx:28, :305-313; admin.tsx:74, :105) */
const MS = [700, 1000, 1000, 1000, 1000, 1000, 3400];
const BAR = { title: "계정 미발급 (수분양자 상세에서 계정 발급 필요)", go: "수분양자 상세 열기" };

type Seg = { x: number; y: number; len: number; a: number };
/** each line from the edge of its field's select (the side facing its name) to the name's dot, in px inside `box` */
function useSegs(box: React.RefObject<HTMLDivElement | null>) {
  const [segs, setSegs] = useState<Seg[]>([]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const b = el.getBoundingClientRect();
      const next = LINES.map((o, k) => {
        const a = el.querySelector(`[data-a="${o.at}"]`)?.getBoundingClientRect();
        const d = el.querySelector(`[data-b="${k}"]`)?.getBoundingClientRect();
        if (!a || !d) return { x: 0, y: 0, len: 0, a: 0 };
        const dx = d.left + d.width / 2 - b.left;
        const dy = d.top + d.height / 2 - b.top;
        const x = dx < a.left - b.left ? a.left - b.left : a.right - b.left;
        const y = a.top + a.height / 2 - b.top;
        return { x: Math.round(x), y: Math.round(y), len: Math.round(Math.hypot(dx - x, dy - y)), a: Math.atan2(dy - y, dx - x) };
      });
      setSegs((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [box]);
  return segs;
}

/** one field of the drawer: label above a select. off: the greyed select of a field that cannot be used yet */
function F({ at, label, v, off, ph, bad }: { at?: string; label: string; v: ReactNode; off?: boolean; ph?: boolean; bad?: boolean }) {
  return (
    <>
      <span className={s.lab}>{label}</span>
      <span className={s.ctl} data-a={at} data-off={off || undefined} data-ph={ph || undefined} data-bad={bad || undefined}>
        <span>{v}</span>
        <i>▾</i>
      </span>
    </>
  );
}

function Scene() {
  const i = useLoop(MS);
  const box = useRef<HTMLDivElement>(null);
  const segs = useSegs(box);
  const drawn = (k: number) => i >= k + 1;
  const end = i === 6;
  const bad = (at: string) => (end ? at === "account" : LINES.some((o, k) => o.at === at && drawn(k)));
  /* a drawer row: the field in the middle, the screens it leads to beside it (수분양 관리 left, 부킹엔진 right) */
  const row = (r: number, at: string | null, side: "l" | "r", field: ReactNode) => {
    const outs = at ? LINES.map((o, k) => ({ ...o, k })).filter((o) => o.at === at) : [];
    return [
      <div key={`f${r}`} className={s.field} style={vars({ gridRow: r })}>{field}</div>,
      outs.length > 0 && (
        <div key={`o${r}`} className={s.outs} data-side={side} style={vars({ gridRow: r })}>
          {outs.map((o) => (
            <span key={o.k} className={s.out} data-on={drawn(o.k) || undefined}>
              <i className={s.dot} data-b={o.k} />
              <span className={s.name}>
                {o.mod && <em>{o.mod}</em>}
                <b>{o.screen}</b>
                <small>사유 {o.n}개</small>
              </span>
            </span>
          ))}
        </div>
      ),
    ];
  };
  return (
    <div className={s.stage} aria-hidden="true">
      <div className={s.grid} ref={box}>
        <span className={s.win} />
        <header className={s.head}><b>예약 등록</b><span>✕</span></header>
        {row(2, "contract", "l", <F at="contract" label="계약" v="별장형 1203호" bad={bad("contract")} />)}
        {row(3, "ticket", "l", <span className={s.info} data-a="ticket" data-bad={bad("ticket") || undefined}><span>잔여</span><b>숙박권 12장</b></span>)}
        {row(4, "account", "l", <F at="account" label="예약 계정" v="연결된 회원 없음" off bad={bad("account")} />)}
        {row(5, "room", "r", <F at="room" label="객실" v="객실 선택" ph bad={bad("room")} />)}
        {/* the guide bar over 등록, in its place from the start so the drawer never changes height */}
        <div className={s.bar} data-on={end || undefined}>
          <i>!</i>
          <b>{BAR.title}</b>
          <span className={s.go}>{BAR.go}</span>
        </div>
        <footer className={s.foot}><span className={s.ghost}>취소</span><span className={s.primary}>등록</span></footer>
        {segs.map((g, k) => (
          <i key={k} className={s.line} data-on={drawn(k) || undefined} style={vars({ left: g.x, top: g.y, width: g.len, "--a": `${g.a}rad` })} />
        ))}
      </div>
    </div>
  );
}

const Admin = (p: HeroProps) => (
  <Frame
    p={p}
    size="full"
    layout="side"
    big
    label="예약 등록 창의 막힌 칸이 하나씩 빨갛게 바뀌고, 그 칸에서 창 밖의 계약 목록, 숙박권 지급, 수분양자 목록, 객실 관리, 재고와 요금까지 선이 이어지며 화면마다 고치는 사유 수가 붙어요. 마지막에 등록 단추 위 안내 바가 ‘연결된 회원 없음’ 칸의 사유 ‘계정 미발급 (수분양자 상세에서 계정 발급 필요)’와 ‘수분양자 상세 열기’ 단추를 띄우는 장면"
    note="선이 닿은 다섯 화면의 사유를 더하면 22개예요."
    scene={<Scene />}
  />
);
export default Admin;
