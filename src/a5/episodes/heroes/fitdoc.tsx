// The fitdoc hero, a product screen under an element inspector, after locatorjs.com (hero board, option C; v7 fixes).
// One window: the member app's report screen, cropped large, with the app's own stack header (fit-doc-client
// navigations/RootStackNavigation.jsx: title '리포트 상세', centred bold 16px, a back image 18 × 15.97 on the left, a
// 1px #F2F2F2 bottom border) over the WebView as it was before the fixes: the report HTML of fitdocDemo.tsx (REPORT: h2,
// the first paragraph, then figure.table > table.ck-table-resized with the rows of the editor demo), whose only rule
// for editor content was `table{display:flex;font-size:14px}` (fitdocDemo START, fit-doc-client d33a53c, written for
// the member-info table: fitdoc.tsx "회원 정보 표에 쓴 table 규칙이 에디터의 표에도 걸렸어요"). The table gets that very
// rule here, so it draws the way the WebView drew it: no borders, the rows shrunk to their text.
// The pointer goes to the table at 0.8s: the inspector's orange outline and the class name the editor saved. At 1.6s it
// clicks and a narrow styles pane slides in from the window's right edge: the app's table rule is the one rule that
// reached the table, and the slot for CKEditor's `.ck-content .table td` is empty (fitdoc.tsx: "CKEditor 5 는 … 규칙을
// 콘텐츠 스타일시트에 .ck-content 아래로 적어 두고 …"; the slot is named as the hero board's scene names it, and the
// case's editor demo styles the same cell as `.table td`, fitdocEditor.module.css:64). At 3.5s the app's fix lands, as the
// case's act 2 code block has it (23933d5): `table` becomes `.user-info`, the slot fills with `td:not(.label , .user-info,
// .content) { border: 1px solid #E0E0E0 }` and `table:not(.user-info) { width: 100% }`, and the table on the left takes
// those borders and the full width; it holds for 3.4s. The theme's orange goes to the outline and the
// tag only, the tag's text in the theme's ink. On a phone the pane opens under the WebView, in a place kept for it.
import { useLayoutEffect, useRef, useState } from "react";
import { Cursor, Frame, useLoop, type HeroProps } from "./core";
import s from "./fitdoc.module.css";

const ROWS = [["운동", "세트", "횟수", "메모"], ["힙 브릿지", "3", "15", "허리 들리지 않게"], ["스쿼트", "3", "12", "무릎 정렬 확인"]];
const COLS = [34, 16, 16, 34];
const TAG = "table.ck-table-resized";

/*  step  what happens                                                              ms   starts at
    0     the app screen alone: a report table with no borders, nothing hovered     800   0
    1     the pointer goes to the table: orange outline and the class tag           800   0.8s
    2     it clicks: the styles pane starts to slide in from the right              240   1.6s
    3     the pane is open: one app rule, an empty .ck-content .table td            1660  1.84s (open by 2.1s)
    4     the app's fix (23933d5, fitdoc.tsx act 2 code block): the table rule      3400  3.5s
          becomes .user-info, the empty slot fills with the app's own two rules,
          and the report table takes borders and the full width (end)
    5     the hover clears, the pane closes                                         500   6.9s */
const MS = [800, 800, 240, 1660, 3400, 500];
const END = 4;

type Pt = { x: number; y: number };

function Scene() {
  const step = useLoop(MS, END);
  const ref = useRef<HTMLDivElement>(null);
  const [pt, setPt] = useState<{ from: Pt; to: Pt } | null>(null);
  // the pointer starts low on the right of the window and goes to the table's rows, wherever the layout has put them
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => {
      const root = el.getBoundingClientRect();
      const rows = el.querySelector("tbody")?.getBoundingClientRect();
      if (!rows) return;
      setPt({
        from: { x: Math.round(root.width - 84), y: Math.round(root.height - 56) },
        to: { x: Math.round(rows.left - root.left + rows.width * 0.62), y: Math.round(rows.top - root.top + rows.height * 0.56) },
      });
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pick = step >= 1 && step <= 4;
  const open = step >= 2 && step <= 4;
  const fixed = step === 4;
  const at = step >= 1 ? pt?.to : pt?.from;
  return (
    <div ref={ref} className={s.fd} data-step={step} data-pick={pick || undefined} data-open={open || undefined} data-fixed={fixed || undefined} aria-hidden="true">
      <div className={s.app}>
        <div className={s.bar}>
          <svg className={s.back} viewBox="0 0 18 16"><path d="M8 1.5 1.5 8 8 14.5M2 8h14.5" /></svg>
          <b>리포트 상세</b>
        </div>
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
      {/* the styles pane of the picked table: the rule that reached it, and the editor's rule that did not; after the
          fix the first rule names the member-info table only and the app's own rules fill the empty slot */}
      <div className={s.pane}>
        <div className={s.rule}>
          {/* one rule; in a narrow pane it breaks between declarations, never inside font-size */}
          <code>
            <span><span className={s.sel} key={fixed ? "u" : "t"}>{fixed ? ".user-info" : "table"}</span> {"{"}</span> <span>display:flex;</span> <span>font-size:14px {"}"}</span>
          </code>
          <span className={s.src}>ReportDetailScreen.jsx</span>
        </div>
        <div className={s.rule}>
          <code>.ck-content .table td</code>
          <div className={s.box}>
            <span className={s.slot}>규칙 없음</span>
            {/* the app's two rules, lined as the case's code block lines them */}
            <div className={s.fill}>
              <code>{"td:not(.label, .user-info,\n  .content) {\n  border: 1px solid #E0E0E0 }\ntable:not(.user-info) {\n  width: 100% }"}</code>
              <span className={s.src}>앱이 채운 규칙</span>
            </div>
          </div>
        </div>
      </div>
      {pt && at && <Cursor x={at.x} y={at.y} down={step === 2} hidden={step === 5} jump={step === 0} />}
    </div>
  );
}

export default function FitdocHero(p: HeroProps) {
  return (
    <Frame
      p={p}
      layout="side"
      big
      size="full"
      label="회원 앱 WebView 의 리포트 표를 검사하면 걸린 규칙은 앱이 회원 정보 표에 쓴 table 규칙 하나뿐이고 에디터의 .ck-content .table td 자리는 비어 있어요. 이어서 그 규칙이 .user-info 로 좁혀지고, 빈 자리에 앱이 쓴 테두리와 너비 규칙이 들어오면서 표에 테두리가 생기고 화면 너비를 채워요."
      scene={<Scene />}
    />
  );
}
