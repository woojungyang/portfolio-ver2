// FitDoc editor demo: what CKEditor 5 keeps when a fitness doctor writes a report, and the app's rule for each piece.
// The editor is drawn. Its toolbar is reduced to the four features the reports used, and its editing area carries
// CKEditor 5's own content styles: highlight colours (ckeditor5-highlight/theme/highlight.css), table borders
// (ckeditor5-table/theme/table.css), image max-width (ckeditor5-image/theme/image.css). The HTML pane follows CKEditor 5's
// data format (mark.marker-*, figure.table > table.ck-table-resized > colgroup > col style="width:…%", figure.image > img,
// figure.media > oembed url), with lines broken and text shortened. The app rows quote fit-doc-client, own commits:
// 1686b58 (01-02 p word-wrap), d9e1824 (02-02 markers: the same values as CKEditor's defaults), 23933d5 (01-16 td:not),
// c217d7c (01-12 `table .ck-table-resized`, kept to HEAD), 824edd6 (02-03 img), 917788f (01-30) · 5568ed3 (02-17 videoConvert).
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { reveal, tap, useAutoplay } from "../case/motion";
import { IMG } from "./fitdocDemo";
import d from "./demos.module.css";
import s from "./fitdocEditor.module.css";

type Feat = "mark" | "table" | "resize" | "image" | "media";
type Color = "yellow" | "green" | "pink" | "blue";

// the editor's colours (hsl, CKEditor 5 defaults) and the values fit-doc-client wrote for the same classes
const COLORS: { k: Color; name: string; ck: string; app: string }[] = [
  { k: "yellow", name: "노랑", ck: "hsl(60, 97%, 73%)", app: "#FDFD77" },
  { k: "green", name: "초록", ck: "hsl(120, 93%, 68%)", app: "#62F962" },
  { k: "pink", name: "분홍", ck: "hsl(345, 96%, 73%)", app: "#FC7899" },
  { k: "blue", name: "파랑", ck: "hsl(201, 97%, 72%)", app: "#72CCFD" },
];
const URL = "https://www.youtube.com/watch?v=VIDEO_ID";
const ROWS = [["운동", "세트", "횟수", "메모"], ["힙 브릿지", "3", "15", "허리 들리지 않게"], ["스쿼트", "3", "12", "무릎 정렬 확인"]];
const BASE = [25, 25, 25, 25];
const MIN = 12;

const pct = (n: number) => `${Number(n.toFixed(2))}%`;

function htmlLines(on: Set<Feat>, color: Color, w: number[]): string[] {
  const out = [on.has("mark") ? `<p>이번 주는 <mark class="marker-${color}">하체 가동성</mark>을 먼저 …</p>` : "<p>이번 주는 하체 가동성을 먼저 …</p>"];
  if (on.has("table")) {
    const rs = on.has("resize");
    out.push('<figure class="table">', rs ? '  <table class="ck-table-resized">' : "  <table>");
    if (rs) out.push("    <colgroup>", ...w.map((x) => `      <col style="width:${pct(x)};">`), "    </colgroup>");
    out.push("    <tbody>", ...ROWS.map((r) => `      <tr><td>${r[0]}</td><td>${r[1]}</td>…</tr>`), "    </tbody>", "  </table>", "</figure>");
  }
  if (on.has("image")) out.push("<p>동작은 사진을 참고해 주세요.</p>", '<figure class="image">', '  <img src="…/report-photo.jpg">', "</figure>");
  if (on.has("media")) out.push("<p>아래 영상으로 한 번 더 확인해 주세요.</p>", '<figure class="media">', `  <oembed url="${URL}">`, "  </oembed>", "</figure>");
  return out;
}

/** which lines were not there before (a line repeated, such as </figure>, counts once per copy) */
function fresh(now: string[], before: string[]): boolean[] {
  const left = new Map<string, number>();
  before.forEach((x) => left.set(x, (left.get(x) || 0) + 1));
  return now.map((x) => {
    const n = left.get(x) || 0;
    if (n > 0) { left.set(x, n - 1); return false; }
    return true;
  });
}

/** the saved values (class, style, url) stand out: they are all that carries the formatting */
function attrs(line: string): ReactNode {
  const out: ReactNode[] = [];
  let last = 0;
  line.replace(/(class|style|url)="[^"]*"/g, (m: string, _a: string, at: number) => {
    out.push(line.slice(last, at), <em key={at}>{m}</em>);
    last = at + m.length;
    return m;
  });
  out.push(line.slice(last));
  return out;
}

type Pair = { k: string; keep: ReactNode; lose: string; app: string; when: string; bad?: boolean };
const PAIRS: Pair[] = [
  { k: "start", keep: <><code>&lt;p&gt;</code> 태그와 글자</>, lose: "없어요. 문단은 글자 그대로 저장돼요.", app: "p { word-wrap: break-word; }", when: "1월 2일. 긴 단어를 줄 끝에서 끊어요." },
  ...COLORS.map((c) => ({
    k: `mark-${c.k}`,
    keep: <><code>class="marker-{c.k}"</code>, 색의 이름만 남아요.</>,
    lose: `${c.name} 배경색이에요. 에디터는 콘텐츠 스타일시트에서 ${c.ck} 로 칠해요.`,
    app: `.marker-${c.k} {\n  background-color:${c.app};\n}`,
    when: "2월 2일. 에디터의 기본 색과 같은 값이에요.",
  })),
  { k: "table", keep: <><code>figure class="table"</code> 안의 표와 칸의 글자</>, lose: "칸 테두리예요. 에디터는 1px solid hsl(0, 0%, 75%) 로 그려요.", app: "table, th,\ntd:not(.label , .user-info, .content) {\n  border: 1px solid #F2F2F2;\n}", when: "1월 16일. 회원 정보 표의 칸은 빼고 테두리를 줘요." },
  { k: "resize", keep: <><code>class="ck-table-resized"</code> 와 열마다 <code>style="width:…%"</code></>, lose: "없어요. 끌어서 바꾼 비율은 style 속성으로 저장돼요.", app: "table .ck-table-resized {\n  max-width:100%;\n}", when: "1월 12일부터 마지막 커밋까지 있었지만, 가운데 공백 때문에 어떤 요소에도 걸리지 않아요.", bad: true },
  { k: "image", keep: <><code>figure class="image"</code> 와 원래 크기의 사진</>, lose: "화면 너비를 넘지 않게 하는 max-width:100% 예요. 에디터의 콘텐츠 스타일시트에 있어요.", app: "img {\n  max-width:${MAX_WIDTH}\n  width:100%;\n  object-fit: contain;\n}", when: "2월 3일. 네 번 고친 끝의 규칙이에요." },
  { k: "media", keep: <><code>oembed url="…"</code> 에 담긴 주소 하나</>, lose: "영상 플레이어예요. 미리보기는 편집 화면에서만 그려요.", app: "videoConvert(match, body)", when: "1월 30일에 처음 넣고, 2월 17일에 두 화면의 코드를 이 함수로 모았어요." },
];

const at = (i: number) => ({ "--i": i }) as CSSProperties;

function Icon({ k }: { k: "mark" | "table" | "image" | "media" }) {
  const p = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  if (k === "mark") return <svg viewBox="0 0 16 16" aria-hidden="true"><path {...p} d="M9.5 2.5l4 4-6 6H3.5v-4z" /><path {...p} d="M8 4l4 4" /></svg>;
  if (k === "table") return <svg viewBox="0 0 16 16" aria-hidden="true"><rect {...p} x="2" y="3" width="12" height="10" rx="1" /><path {...p} d="M2 6.5h12M2 10h12M6 3v10M10 3v10" /></svg>;
  if (k === "image") return <svg viewBox="0 0 16 16" aria-hidden="true"><rect {...p} x="2" y="3" width="12" height="10" rx="1" /><path {...p} d="M3 12l3.5-4 2.5 3 1.5-1.5L13 12" /><circle cx="10.5" cy="6" r="1" fill="currentColor" /></svg>;
  return <svg viewBox="0 0 16 16" aria-hidden="true"><rect {...p} x="2" y="3" width="12" height="10" rx="1" /><path d="M6.8 6v4l3.4-2z" fill="currentColor" /></svg>;
}

export function EditorDemo() {
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const pre = useRef<HTMLPreElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const raf = useRef(0);
  const dragging = useRef(false);

  const [on, setOn] = useState<Set<Feat>>(() => new Set());
  const [color, setColor] = useState<Color>("green");
  const [w, setW] = useState<number[]>(BASE);
  const [menu, setMenu] = useState<"mark" | "media" | null>(null);
  const [last, setLast] = useState<Feat | null>(null);
  const [drag, setDrag] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [ver, setVer] = useState(0);

  const lines = useMemo(() => htmlLines(on, color, w), [on, color, w]);
  const [before, setBefore] = useState<string[]>(lines);
  const isNew = useMemo(() => fresh(lines, before), [lines, before]);
  const wNow = useRef(w);
  wNow.current = w;

  /** every change starts from what is on screen now, so the lines it adds are the ones marked */
  const change = (fn: () => void) => { setBefore(lines); fn(); setVer((v) => v + 1); };
  const add = (f: Feat) => setOn((o) => (o.has(f) ? o : new Set([...o, f])));
  const drop = (...fs: Feat[]) => setOn((o) => new Set([...o].filter((x) => !fs.includes(x))));

  const paint = (c: Color) => change(() => { setColor(c); add("mark"); setLast("mark"); setMenu(null); setSelecting(false); });
  const unpaint = () => change(() => { drop("mark"); setLast(null); setMenu(null); setSelecting(false); });
  /** the main half of CKEditor's split button: the last colour goes on, or comes off when it is already there */
  const marker = () => (on.has("mark") ? unpaint() : paint(color));
  const table = () => change(() => {
    setMenu(null);
    if (on.has("table")) { drop("table", "resize"); setW(BASE); setLast(null); } else { add("table"); setLast("table"); }
  });
  const image = () => change(() => { setMenu(null); if (on.has("image")) { drop("image"); setLast(null); } else { add("image"); setLast("image"); } });
  const media = () => {
    if (on.has("media")) return change(() => { setMenu(null); drop("media"); setLast(null); });
    setMenu((m) => (m === "media" ? null : "media"));
  };
  const embed = () => change(() => { add("media"); setLast("media"); setMenu(null); });

  const first = (v: number) => setW((cur) => {
    const sum = cur[0] + cur[1];
    const a = Math.min(Math.max(v, MIN), sum - MIN);
    return [a, sum - a, cur[2], cur[3]];
  });
  const resized = () => { setBefore(lines); add("resize"); setLast("resize"); setVer((v) => v + 1); };
  const fromPointer = (x: number) => {
    const r = tableRef.current?.getBoundingClientRect();
    if (r && r.width > 0) { setBefore(htmlLines(new Set<Feat>([...on, "resize"]), color, wNow.current)); first(((x - r.left) / r.width) * 100); }
  };
  const down = (e: PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
    setDrag(true);
    resized();
  };
  const move = (e: PointerEvent<HTMLSpanElement>) => { if (dragging.current) fromPointer(e.clientX); };
  const up = () => { dragging.current = false; setDrag(false); };
  const key = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    resized();
    first(wNow.current[0] + (e.key === "ArrowRight" ? 2 : -2));
  };
  /** the played drag: the first column border slides to 34% */
  const glide = (to: number) => {
    resized();
    const from = wNow.current[0], t0 = performance.now();
    setDrag(true);
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 520);
      first(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf.current = requestAnimationFrame(step);
      else setDrag(false);
    };
    raf.current = requestAnimationFrame(step);
  };
  const reset = () => {
    const start = htmlLines(new Set(), "green", BASE);
    setBefore(start); setOn(new Set()); setColor("green"); setW(BASE); setMenu(null); setLast(null); setSelecting(false); setVer((v) => v + 1);
    area.current?.scrollTo({ top: 0, behavior: "smooth" });
    pre.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // after each change the editor and the HTML scroll inside their own boxes to what changed (the page never moves)
  useEffect(() => {
    if (!ver) return;
    const block = last ? area.current?.querySelector(`[data-k="${last === "resize" ? "table" : last}"]`) : null;
    if (block) reveal(block);
    else if (last === "mark") area.current?.scrollTo({ top: 0, behavior: "smooth" });
    // the new lines are brought in whole when they fit, or from their first line when they do not
    const box = pre.current, news = box?.querySelectorAll("[data-new]");
    if (!box || !news || !news.length) return;
    const b = box.getBoundingClientRect(), a = news[0].getBoundingClientRect(), z = news[news.length - 1].getBoundingClientRect();
    const top = box.scrollTop + (a.top - b.top) - 14;
    let to = box.scrollTop;
    if (z.bottom - a.top + 28 > box.clientHeight || a.top < b.top + 8) to = top;
    else if (z.bottom > b.bottom - 8) to = box.scrollTop + (z.bottom - b.bottom) + 14;
    if (Math.abs(to - box.scrollTop) > 1) box.scrollTo({ top: to, behavior: "smooth" });
  }, [ver, last]);

  useAutoplay(root, [
    [() => setSelecting(true), 1200],
    ['[data-t="mark"]', 3800],
    ['[data-t="table"]', 3400],
    [() => {
      const g = root.current?.querySelector<HTMLElement>('[role="separator"]');
      if (!g) return false;
      tap(g, () => glide(34));
    }, 3800],
    ['[data-t="image"]', 3600],
    ['[data-t="media"]', 1300],
    ["[data-ok]", 4600],
    [() => reset(), 1500],
  ], { first: 1600 });

  const pairKey = last === "mark" ? `mark-${color}` : last || "start";
  const sel = last === "resize" ? "table" : last;
  const cur = COLORS.find((c) => c.k === color)!;

  return (
    <div className={`${d.fs} ${s.ed}`} ref={root} data-stage="" onKeyDown={(e) => { if (e.key === "Escape") setMenu(null); }}>
      <p className={s.hint}>핏닥터가 리포트를 쓰는 순서대로 에디터 기능을 하나씩 써요. 기능마다 에디터가 저장하는 HTML 과, 앱이 그 HTML 에 맞춰 넣은 규칙이 함께 바뀌어요.</p>
      <div className={s.grid}>
        <div className={s.pane}>
          <p className={s.tag}><b>에디터</b>관리자 웹의 CKEditor 5</p>
          <div className={s.editor} data-ui="">
            <div className={s.bar} role="toolbar" aria-label="에디터 도구">
              <span className={s.split}>
                <button type="button" className={s.tool} data-t="mark" aria-pressed={on.has("mark")} onClick={marker}>
                  <Icon k="mark" />형광펜<i aria-hidden="true" style={{ width: 10, height: 10, borderRadius: 2, background: cur.ck }} />
                </button>
                <button type="button" className={`${s.tool} ${s.arrow}`} aria-label="형광펜 색 고르기" aria-haspopup="true" aria-expanded={menu === "mark"} onClick={() => { setMenu((m) => (m === "mark" ? null : "mark")); setSelecting(true); }}>
                  <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </span>
              <button type="button" className={s.tool} data-t="table" aria-pressed={on.has("table")} onClick={table}><Icon k="table" />표</button>
              <button type="button" className={s.tool} data-t="image" aria-pressed={on.has("image")} onClick={image}><Icon k="image" />사진</button>
              <button type="button" className={s.tool} data-t="media" aria-pressed={on.has("media")} aria-expanded={menu === "media"} onClick={media}><Icon k="media" />미디어</button>
              {menu === "mark" && (
                <div className={s.menu} data-at="mark" role="group" aria-label="형광펜 색">
                  {COLORS.map((c) => (
                    <button key={c.k} type="button" className={s.item} data-m={c.k} onClick={() => paint(c.k)}><i style={{ background: c.ck }} />{c.name} 형광펜</button>
                  ))}
                  <button type="button" className={s.item} onClick={unpaint} disabled={!on.has("mark")}><i style={{ background: "#fff", boxShadow: "inset 0 0 0 1px #ccced1" }} />형광펜 지우기</button>
                </div>
              )}
              {menu === "media" && (
                <div className={s.menu} data-at="media" role="group" aria-label="미디어 넣기">
                  <small>미디어 URL</small>
                  <span className={s.url}>{URL}</span>
                  <button type="button" className={s.ok} data-ok="" onClick={embed}>넣기</button>
                </div>
              )}
            </div>
            <div className={s.area} ref={area}>
              <p>
                이번 주는{" "}
                {on.has("mark") ? <mark data-c={color}>하체 가동성</mark> : selecting ? <span className={s.sel}>하체 가동성</span> : "하체 가동성"}
                을 먼저 회복하고, 근력 운동은 주 3회로 시작합니다.
              </p>
              {on.has("table") && (
                <figure className={`${s.widget} ${s.table} ${s.block}`} data-k="table" data-sel={sel === "table" || undefined}>
                  <table ref={tableRef}>
                    <colgroup>{w.map((x, i) => <col key={i} style={{ width: `${x}%` }} />)}</colgroup>
                    <tbody>{ROWS.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
                  </table>
                  <span
                    role="separator" aria-orientation="vertical" aria-label="첫째 열 너비" tabIndex={0}
                    aria-valuenow={Math.round(w[0])} aria-valuemin={MIN} aria-valuemax={Math.round(w[0] + w[1] - MIN)}
                    className={s.grip} data-active={drag || undefined} style={{ left: `${w[0]}%` }}
                    onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
                  />
                </figure>
              )}
              {on.has("image") && (
                <>
                  <p className={s.block}>동작은 사진을 참고해 주세요.</p>
                  <figure className={`${s.widget} ${s.image} ${s.block}`} data-k="image" data-sel={sel === "image" || undefined}>
                    <img src={IMG} alt="동작 사진 예시" />
                  </figure>
                </>
              )}
              {on.has("media") && (
                <>
                  <p className={s.block}>아래 영상으로 한 번 더 확인해 주세요.</p>
                  <figure className={`${s.widget} ${s.media} ${s.block}`} data-k="media" data-sel={sel === "media" || undefined}>
                    <div className={s.preview}><i /><small>youtube.com/watch?v=VIDEO_ID</small></div>
                  </figure>
                </>
              )}
            </div>
          </div>
        </div>
        <div className={s.pane}>
          <p className={s.tag}><b>저장되는 HTML</b>앱이 받는 문자열</p>
          <div className={s.htmlBox}>
            <pre className={s.html} ref={pre} tabIndex={0} aria-label="에디터가 저장하는 HTML">
              {lines.map((x, i) => {
                const n = isNew[i] && ver > 0;
                // keyed by position: a line that changes while it is dragged keeps its element and does not replay its entrance
                return <code key={i} data-new={n || undefined} style={n ? at(i - isNew.indexOf(true)) : undefined}>{attrs(x)}</code>;
              })}
            </pre>
          </div>
        </div>
      </div>
      {/* every variant is laid out in one cell and only the current one shows, so the box keeps the height of the longest */}
      <div className={d.hold} aria-live="polite">
        {PAIRS.map((p) => {
          const show = p.k === pairKey;
          return (
            <dl key={p.k} className={s.pair} aria-hidden={!show || undefined} style={show ? undefined : { visibility: "hidden" }}>
              <div className={`${s.cell} ${show ? s.swap : ""}`} style={at(0)}><dt>HTML 에 남는 것</dt><dd>{p.keep}</dd></div>
              <div className={`${s.cell} ${show ? s.swap : ""}`} style={at(1)}><dt>남지 않는 것</dt><dd>{p.lose}</dd></div>
              <div className={`${s.cell} ${show ? s.swap : ""}`} style={at(2)} data-app="">
                <dt>앱에 넣은 규칙</dt>
                <dd><pre data-bad={p.bad || undefined}>{p.app}</pre><p>{p.when}</p></dd>
              </div>
            </dl>
          );
        })}
      </div>
      <p className={s.credit}>에디터는 CKEditor 5 의 툴바와 콘텐츠 스타일(형광펜 색, 표 테두리, 사진 너비)을 옮겨 그린 그림이에요. HTML 은 CKEditor 5 의 저장 형식을 따랐고, 줄을 나누고 글은 줄여 적었어요. 앱에 넣은 규칙은 fit-doc-client 의 코드예요.</p>
    </div>
  );
}
