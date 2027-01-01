// The fitdoc hero, "one product screen" (hero research, 10th case). One table across the border of two screens: the admin
// web's CKEditor 5, which loads its content stylesheet and draws every cell with the .ck-content rule, and the member
// app's WebView, which gets the HTML string only. The WebView comes in from the right behind one orange edge; where the
// edge has passed, the same table has no borders. Rows and column widths as the report HTML of fitdocDemo.tsx
// (ROWS of fitdocEditor.tsx, figure.table > table.ck-table-resized, cols 34/16/16/34); the cell border is CKEditor's
// 1px solid hsl(0, 0%, 75%) and the table's 1px double hsl(0, 0%, 70%) (ckeditor5-table/theme/table.css), as the
// editor demo draws them. No fit-doc-client commit ever wrote ck-content (fitdoc.tsx, header comment). The four toolbar
// buttons are the editor demo's. On a phone the two screens are stacked and the edge comes up from below.
import { useLayoutEffect, useRef } from "react";
import { Frame, useLoop, type HeroProps } from "./core";
import s from "./fitdoc.module.css";

const ROWS = [["운동", "세트", "횟수", "메모"], ["힙 브릿지", "3", "15", "허리 들리지 않게"], ["스쿼트", "3", "12", "무릎 정렬 확인"]];
const COLS = [34, 16, 16, 34];

/*  step  what happens                                                   ms
    0     the editor alone: every cell has its border                  1200
    1     the WebView comes in; its edge stops at the middle           1700
    2     under the WebView: no .ck-content rule (end scene)           3000
    3     the WebView fades back into the editor                        300 */
const MS = [1200, 1700, 3000, 300];
const END = 2;

const TOOLS: { name: string; d: JSX.Element }[] = [
  { name: "형광펜", d: <><path d="M9.5 2.5l4 4-6 6H3.5v-4z" /><path d="M8 4l4 4" /></> },
  { name: "표", d: <><rect x="2" y="3" width="12" height="10" rx="1" /><path d="M2 6.5h12M2 10h12M6 3v10M10 3v10" /></> },
  { name: "사진", d: <><rect x="2" y="3" width="12" height="10" rx="1" /><path d="M3 12l3.5-4 2.5 3 1.5-1.5L13 12" /></> },
  { name: "미디어", d: <><rect x="2" y="3" width="12" height="10" rx="1" /><path d="M6.8 6v4l3.4-2z" /></> },
];

/** one of the two screens. Both are laid out alike, every slot in both, so the table sits on the same pixels in each */
function Screen({ k }: { k: "ed" | "app" }) {
  return (
    <div className={s.screen} data-k={k}>
      <p className={s.lab} data-for="ed">관리자 웹 에디터</p>
      <p className={s.rule} data-for="ed"><code>.ck-content .table td {"{"} border: 1px solid hsl(0, 0%, 75%) {"}"}</code></p>
      <div className={s.box}>
        <div className={s.top}>
          {TOOLS.map((t) => (
            <span key={t.name}><svg viewBox="0 0 16 16">{t.d}</svg>{t.name}</span>
          ))}
        </div>
        <div className={s.doc}>
          <table>
            <colgroup>{COLS.map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
            <tbody>{ROWS.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <p className={s.lab} data-for="app">회원 앱 WebView</p>
      <p className={s.rule} data-for="app"><span><code>.ck-content</code> 규칙 없음</span></p>
    </div>
  );
}

function Scene() {
  const step = useLoop(MS, END);
  // on a phone the edge stops on the top of the table's second row, so the header row keeps its borders above it
  // (--cut, read by the narrow layout only; the wide one stops at the middle, on the line between 세트 and 횟수)
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => {
      const tr = el.querySelector('[data-k="ed"] tr:nth-child(2)');
      if (tr) el.style.setProperty("--cut", `${Math.round(tr.getBoundingClientRect().top - el.getBoundingClientRect().top)}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={s.fd} data-step={step} data-cut={step > 0 || undefined} aria-hidden="true">
      <Screen k="ed" />
      <div className={s.mask}>
        <div className={s.inner}><Screen k="app" /></div>
      </div>
    </div>
  );
}

export default function FitdocHero(p: HeroProps) {
  return (
    <Frame
      p={p}
      size="wide"
      label="같은 표가 관리자 웹 에디터에서는 칸마다 테두리가 있고, 회원 앱 WebView 에서는 테두리 없이 글자만 있어요. 회원 앱에는 .ck-content 규칙이 없어요."
      scene={<Scene />}
    />
  );
}
