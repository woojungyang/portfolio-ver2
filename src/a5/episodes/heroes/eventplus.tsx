// The eventplus hero, a moving diagram: the two block folders become one, then the detail screens read from it.
// Steps in commit order (event-plus-customer, all the author's own, facts in scratchpad/reports/eventplus-new.md):
//   0  components/admin/events 25 files feeds the admin detail screens (10), components/company/events 18 files the
//      partner detail screens (8)  (698c9e6f^ tree)
//   1  the admin folder's 25 files are copied to components/events/event  (698c9e6f)
//   2  the 10 admin detail screens import from it  (26bd4fa9)
//   3  the 8 partner detail screens import from it  (fa635b01)
//   4  the two old folders are deleted  (0cc029a0, e00645cb); the folder holds 27 files, as at the author's last commit
//      4db51050, where the 18 detail screens all import it
// Only the new folder moves (the copy); the rest changes state. Wires are measured from the boxes, so the diagram keeps
// one height on every width.
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Frame, Stack, useLoop, type HeroProps } from "./core";
import s from "./eventplus.module.css";

const MS = [1100, 1300, 1300, 1300, 3600];

type Rect = { l: number; r: number; t: number; b: number };
/** rects of the [data-a] elements inside ref, in px from its top left, and its size; measured again when it resizes */
function useRects(ref: RefObject<HTMLElement | null>) {
  const [m, setM] = useState<{ w: number; h: number; a: Record<string, Rect> }>({ w: 0, h: 0, a: {} });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const a: Record<string, Rect> = {};
      el.querySelectorAll<HTMLElement>("[data-a]").forEach((n) => {
        // offset geometry ignores the copy's transform, so the new folder is measured in its own place
        let x = 0, y = 0;
        for (let p: HTMLElement | null = n; p && p !== el; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; }
        a[n.dataset.a as string] = { l: x, r: x + n.offsetWidth, t: y, b: y + n.offsetHeight };
      });
      const next = { w: Math.round(r.width), h: Math.round(r.height), a };
      setM((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return m;
}

function Folder({ id, dir, leaf, n, gone, live, className = "" }: { id: string; dir: string; leaf: string; n: ReactNode; gone?: boolean; live?: boolean; className?: string }) {
  return (
    <div className={`${s.folder} ${className}`} data-a={id} data-gone={gone || undefined} data-live={live || undefined}>
      <code className={s.path}><span className={s.dir}>{dir}</span><span className={s.leaf}>{leaf}</span></code>
      <span className={s.n}>{n}</span>
    </div>
  );
}

function Screens({ id, label, n, on }: { id: string; label: string; n: number; on: boolean }) {
  return (
    <div className={s.group}>
      <p className={s.glab}>{label} {n}</p>
      <div className={s.cells} data-a={id} data-on={on || undefined}>
        {Array.from({ length: n }, (_, k) => <i key={k} style={{ ["--k" as string]: k }} />)}
      </div>
    </div>
  );
}

function Scene() {
  const step = useLoop(MS);
  const box = useRef<HTMLDivElement>(null);
  const { w, h, a } = useRects(box);
  const wire = (from: string, to: string) => {
    const f = a[from], t = a[to];
    if (!f || !t) return "";
    const x1 = f.r, y1 = (f.t + f.b) / 2, x2 = t.l, y2 = (t.t + t.b) / 2;
    const mx = (x1 + x2) / 2;
    return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  };
  const adminNew = step >= 2;
  const companyNew = step >= 3;
  const gone = step >= 4;
  return (
    <div className={s.stage} ref={box} data-step={step}>
      {w > 0 && (
        <svg className={s.wires} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          <path d={wire("A", "GA")} data-on={!adminNew || undefined} />
          <path d={wire("C", "GC")} data-on={!companyNew || undefined} />
          <path d={wire("N", "GA")} data-on={adminNew || undefined} data-new="" />
          <path d={wire("N", "GC")} data-on={companyNew || undefined} data-new="" />
        </svg>
      )}
      <div className={s.cell} data-row="1">
        <Folder id="A" dir="src/components/" leaf="admin/events" n="25개" gone={gone} />
      </div>
      <div className={s.cell} data-row="2">
        <Folder id="N" dir="src/components/" leaf="events/event" n={<Stack at={gone ? 1 : 0} items={["", "27개"]} />} live={step >= 1} className={s.new} />
      </div>
      <div className={s.cell} data-row="3">
        <Folder id="C" dir="src/components/" leaf="company/events" n="18개" gone={gone} />
      </div>
      <div className={s.side} data-row="1"><Screens id="GA" label="관리자 상세 화면" n={10} on={adminNew} /></div>
      <div className={s.side} data-row="3"><Screens id="GC" label="파트너사 상세 화면" n={8} on={companyNew} /></div>
    </div>
  );
}

const Eventplus = (p: HeroProps) => (
  <Frame
    p={p}
    size="narrow"
    label="관리자 블록 폴더를 공용 폴더로 복사하고, 관리자 상세 화면 10개와 파트너사 상세 화면 8개가 차례로 공용 폴더를 가져온 뒤 옛 폴더 두 곳이 지워지는 도식"
    note="공용 폴더의 27개는 제 마지막 커밋에서 센 파일 수예요."
    scene={<Scene />}
  />
);
export default Eventplus;
