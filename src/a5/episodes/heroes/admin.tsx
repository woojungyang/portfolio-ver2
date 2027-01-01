// The admin hero, a working part: the proxy-booking drawer ("예약 등록"). As in the drawer, the guide bar docks above
// 등록 the moment a reason appears (BlockerLine of 00e339effd: the bar says the sentence and links the screen that fixes
// it, the field the reason points at keeps the error border only). 등록 is never pressed; its disabled look changed from
// build to build, so it is drawn as it is. The pointer picks a value in a field (the value changes, no list opens),
// and the bar docks at once. Each loop shows another real reason:
//   1. the pointer picks the contract: the account field turns red and the bar reads
//      「계정 미발급 (수분양자 상세에서 계정 발급 필요)」 with [수분양자 상세 열기] (be08388469, as adminProxy draws it).
//   2. the pointer picks the room: the room field turns red (ReservationRoomSelect builds this reason, cf669d931b) and the
//      bar reads 「이 날짜 예약 불가」 and 「객실 판매 없음: …」 (cf669d931b, admin.tsx quotes it) with the inventory-rate go
//      label 「재고·요금」 (2fed587d57, the 5af24c923b message lists it).
// Names, room and phone are the demo's sample values (adminProxy MEMBER), no dates are drawn. The contract field has no
// shipped placeholder, so before the pick it is drawn empty; 「객실 선택」 is the shipped one.
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { Cursor, Frame, Stack, useLoop, type HeroProps } from "./core";
import s from "./admin.module.css";

const REASONS = [
  { title: "계정 미발급 (수분양자 상세에서 계정 발급 필요)", desc: "", go: "수분양자 상세 열기" },
  { title: "이 날짜 예약 불가", desc: "객실 판매 없음: 이 날짜 재고·요금 미입력 또는 마감 → 부킹엔진 재고·요금 설정에서 확인", go: "재고·요금" },
];
/* one loop: rest, the pointer goes to the field, the pick (the value changes), the bar docks (the end scene).
   Two loops: the contract (reason 1), then the room (reason 2). */
const STEP = [1100, 750, 180, 3600];
const MS = [...STEP, ...STEP];
const TARGET = ["contract", "room"];

type Pt = { x: number; y: number };
/** centres of the [data-pt] elements inside ref, in px from its top left; measured again when it resizes */
function usePoints(ref: RefObject<HTMLElement | null>) {
  const [pts, setPts] = useState<Record<string, Pt>>({});
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const next: Record<string, Pt> = {};
      el.querySelectorAll<HTMLElement>("[data-pt]").forEach((n) => {
        const b = n.getBoundingClientRect();
        next[n.dataset.pt as string] = { x: Math.round(b.left - r.left + b.width / 2), y: Math.round(b.top - r.top + b.height / 2) };
      });
      setPts((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return pts;
}

/** one field of the drawer; `wide` takes the whole row on a phone, `ph` greys the placeholder, `pt` marks the arrow */
function Field({ label, at, items, off, bad, ph, pt, wide }: { label: string; at: number; items: string[]; off?: boolean; bad?: boolean; ph?: boolean; pt?: string; wide?: boolean }) {
  return (
    <div className={s.f} data-wide={wide || undefined}>
      <span className={s.lab}>{label}</span>
      <span className={s.ctl} data-off={off || undefined} data-bad={bad || undefined} data-ph={ph || undefined}>
        <Stack at={at} items={items} className={s.val} />
        <i aria-hidden="true" data-pt={pt}>▾</i>
      </span>
    </div>
  );
}

function Count({ label, n }: { label: string; n: string }) {
  return (
    <div className={s.f} data-wide="">
      <span className={s.lab}>{label}</span>
      <span className={s.stepper}><i aria-hidden="true">−</i><span>{n}</span><i aria-hidden="true">+</i></span>
    </div>
  );
}

function Scene() {
  const i = useLoop(MS, 3);
  const loop = i < STEP.length ? 0 : 1;
  const step = i % STEP.length;
  const picked = step >= 2; // the value is in the field from the press on
  const shown = step === 3; // the reason exists: the bar docks, the field turns red
  const box = useRef<HTMLDivElement>(null);
  const pts = usePoints(box);
  const at = step === 0 ? pts.rest : pts[TARGET[loop]];
  const a = loop === 0; // reason 1: no contract yet, so no account and no room
  return (
    <div className={s.stage}>
      <div className={s.win} ref={box} data-ui="">
        <header className={s.head}><b>예약 등록</b><span aria-hidden="true">✕</span></header>
        <div className={s.body}>
          <Field label="수분양자" at={0} items={["수분양자 A"]} />
          <Field label="계약" at={a && !picked ? 0 : 1} items={["", "별장형 · 1203호"]} pt="contract" />
          <Field label="예약 계정" wide at={a ? 0 : 1} items={["연결된 회원 없음", "회원 A (010-****-1234)"]} off={a} bad={a && shown} />
          <Field label="객실" wide at={!a && picked ? 1 : 0} items={["객실 선택", "1203호 · 별장형 (계약 호실)"]} off={a} ph={!a && !picked} bad={!a && shown} pt="room" />
          <Count label="성인" n="2명" />
          <Count label="어린이" n="0명" />
          {REASONS.map((x, k) => (
            <div key={k} className={s.bar} data-on={(shown && loop === k) || undefined} role={shown && loop === k ? "status" : undefined}>
              <i aria-hidden="true">!</i>
              <span className={s.say}>
                <b>{x.title}</b>
                {x.desc && <small>{x.desc}</small>}
              </span>
              <span className={s.go}>{x.go}</span>
            </div>
          ))}
        </div>
        <footer className={s.foot}>
          <span className={s.ghost}>취소</span>
          <span className={s.primary}>등록</span>
        </footer>
        <span className={s.rest} data-pt="rest" aria-hidden="true" />
        {at && <Cursor x={at.x} y={at.y} down={step === 2} hidden={step === 0} jump={step === 0} />}
      </div>
    </div>
  );
}

const Admin = (p: HeroProps) => (
  <Frame
    p={p}
    size="narrow"
    label="예약 등록 창에서 계약이나 객실을 고르는 순간, 막힌 이유와 고칠 화면으로 가는 단추가 든 안내 바가 등록 단추 위에 붙고 막힌 칸에 빨간 테두리가 생기는 장면"
    note="안내 바의 문구와 단추는 실제 문구예요. 이름, 호실, 전화번호는 예시 값이에요."
    scene={<Scene />}
  />
);
export default Admin;
