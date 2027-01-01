// The fitdoc hero, a product screen under an element inspector, after locatorjs.com (hero build v4, option C). The member
// app's WebView as it was before the fixes: the report HTML of fitdocDemo.tsx (REPORT: h2, the first paragraph, then
// figure.table > table.ck-table-resized with the rows of the editor demo) inside the app's own document, whose only rule
// for editor content was `table{display:flex;font-size:14px}` (fitdocDemo START, fit-doc-client d33a53c, quoted in
// fitdoc.tsx under "table 선택자에 준 display:flex", title ReportDetailScreen.jsx). The table gets that very rule here, so
// it draws the way the WebView drew it: no borders, the rows shrunk to their text. The pointer picks the table; the
// inspector's tag shows the class name the editor saved, and the styles pane shows what reached the WebView: the app's
// table rule, and no .ck-content rule (fitdoc.tsx: "CKEditor 5 는 … 규칙을 모두 .ck-content 아래에 적어 두고 …
// 그 이름을 꾸미는 스타일시트는 관리자 웹에만 있어요"). The h2 and paragraph text are the demo's example report, marks
// dropped. The theme's orange goes to the inspector's outline and tag only, the tag's text in the theme's ink.
import { useLayoutEffect, useRef, useState } from "react";
import { Cursor, Frame, useLoop, type HeroProps } from "./core";
import s from "./fitdoc.module.css";

const ROWS = [["운동", "세트", "횟수", "메모"], ["힙 브릿지", "3", "15", "허리 들리지 않게"], ["스쿼트", "3", "12", "무릎 정렬 확인"]];
const COLS = [34, 16, 16, 34];
const TAG = "table.ck-table-resized";

/*  step  what happens                                                        ms
    0     the WebView: a report table with no borders, nothing hovered        800
    1     the pointer goes to the table: outline and class tag               1000
    2     it clicks: the styles pane reloads, the app's table rule first     1200
    3     the empty .ck-content slot is marked (end scene)                   3000
    4     the hover clears                                                    400 */
const MS = [800, 1000, 1200, 3000, 400];
const END = 3;

type Pt = { x: number; y: number };

function Scene() {
  const step = useLoop(MS, END);
  const ref = useRef<HTMLDivElement>(null);
  const [pt, setPt] = useState<{ from: Pt; to: Pt } | null>(null);
  // the pointer starts low on the WebView and goes to the table's rows, wherever the layout has put them
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => {
      const root = el.getBoundingClientRect();
      const rows = el.querySelector("tbody")?.getBoundingClientRect();
      const pane = el.querySelector(`.${s.app}`)?.getBoundingClientRect();
      if (!rows || !pane) return;
      setPt({
        from: { x: Math.round(pane.right - root.left - 72), y: Math.round(pane.bottom - root.top - 44) },
        to: { x: Math.round(rows.left - root.left + rows.width * 0.62), y: Math.round(rows.top - root.top + rows.height * 0.56) },
      });
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const on = step >= 1 && step <= 3;
  const at = step >= 1 && step <= 4 ? pt?.to : pt?.from;
  return (
    <div ref={ref} className={s.fd} data-step={step} data-pick={on || undefined} aria-hidden="true">
      <div className={s.app}>
        <div className={s.doc}>
          <h2>주간 운동 처방 (예시)</h2>
          <p>이번 주는 하체 가동성을 먼저 회복하고, 근력 운동은 주 3회로 시작합니다.</p>
          <figure className={s.fig}>
            <table className="ck-table-resized">
              <colgroup>{COLS.map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
              <tbody>{ROWS.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
            </table>
            <span className={s.tag}>{TAG}</span>
          </figure>
        </div>
      </div>
      {/* like a browser's styles pane, it keeps showing the picked element between picks; a click reloads it */}
      <div className={s.pane}>
        <p className={s.sel} style={{ ["--n" as string]: 0 }}><code>{TAG}</code></p>
        <div className={s.rule} style={{ ["--n" as string]: 1 }}>
          <code>table {"{"} display:flex; font-size:14px {"}"}</code>
          <span className={s.src}>ReportDetailScreen.jsx</span>
        </div>
        <div className={s.rule} style={{ ["--n" as string]: 2 }}>
          <code>.ck-content</code>
          <span className={s.slot} data-on={step === END || undefined}>규칙 없음</span>
        </div>
      </div>
      {pt && at && <Cursor x={at.x} y={at.y} down={step === 2} hidden={step === 4} jump={step === 0} />}
    </div>
  );
}

export default function FitdocHero(p: HeroProps) {
  return (
    <Frame
      p={p}
      size="wide"
      label="회원 앱 WebView 의 리포트 표를 검사하면 table.ck-table-resized 클래스 이름은 붙어 있는데, 걸린 규칙은 앱의 table 규칙 하나뿐이고 .ck-content 규칙은 없어요."
      scene={<Scene />}
    />
  );
}
