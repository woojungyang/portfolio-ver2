// FitDoc demo: the same report HTML in two WebViews. The left one keeps the app's CSS as it was on 2022-12-26
// (fit-doc-client d33a53c: a bare `table { display:flex }` written for the member-info table, which also reaches the
// editor's table). The right one takes the app's later code one switch at a time. The CSS is quoted from
// themes/LayoutTheme.js (commonEditorStyle) and the style block of screens/ReportDetailScreen.jsx. The video switch stands
// in for utilities/video.js (videoConvert), which swaps the editor's <oembed> for a YouTube <iframe>: here a grey box in
// the app's 330 × 400 proportion, so the demo makes no request. The report itself is fictional CKEditor 5 output.
// The document inside each phone is never reloaded: only the text of one <style> changes, and both phones scroll their
// own document (never the page) to the part the last switch touched.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAutoplay, type AutoStep } from "../case/motion";
import d from "./demos.module.css";
import e from "./episode.module.css";
import s from "./fitdocDemo.module.css";
import t from "./timeline.module.css";

export const IMG = `data:image/svg+xml,${encodeURIComponent(
  // three poses spread across the width, so a crop shows at once
  `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><rect width="640" height="400" fill="#e9ecef"/><g fill="#ced4da"><circle cx="107" cy="110" r="28"/><rect x="72" y="150" width="70" height="140" rx="22"/><circle cx="320" cy="160" r="28"/><rect x="278" y="200" width="84" height="90" rx="22"/><circle cx="533" cy="110" r="28"/><rect x="498" y="150" width="70" height="140" rx="22"/></g><g font-family="sans-serif" font-size="22" fill="#868e96" text-anchor="middle"><text x="107" y="330">1</text><text x="320" y="330">2</text><text x="533" y="330">3</text></g><text x="24" y="378" font-family="sans-serif" font-size="18" fill="#868e96">동작 사진 (예시, 640 × 400)</text></svg>`,
)}`;
const BASE = `body{margin:0;padding:16px;font:14px/1.6 -apple-system,'Apple SD Gothic Neo',sans-serif;color:#222}h2{font-size:17px;margin:0 0 8px}.yt{display:none;place-items:center;align-content:center;gap:10px;height:245px;background:#F8F9FB;color:#868e96;font-size:11px;animation:yt .5s cubic-bezier(.23,1,.32,1)}.yt i{width:0;height:0;border-style:solid;border-width:10px 0 10px 17px;border-color:transparent transparent transparent #adb5bd}@keyframes yt{from{opacity:0;transform:scale(.97)}}`;
// CSS applies at once, as it does in the app; the block a switch changed fades back in (opacity only) so the eye finds it
const MOVE = `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
// the app's CSS on 2022-12-26 that touches editor content (d33a53c)
const START = `table{display:flex;font-size:14px}`;
const REPORT = `<h2>주간 운동 처방 (예시)</h2>
<p>이번 주는 <mark class="marker-yellow">하체 가동성</mark>을 먼저 회복하고, 근력 운동은 <mark class="marker-green">주 3회</mark>로 시작합니다.</p>
<figure class="table"><table class="ck-table-resized"><colgroup><col style="width:34%"><col style="width:16%"><col style="width:16%"><col style="width:34%"></colgroup>
<tbody><tr><td>운동</td><td>세트</td><td>횟수</td><td>메모</td></tr>
<tr><td>힙 브릿지</td><td>3</td><td>15</td><td>허리 들리지 않게</td></tr>
<tr><td>스쿼트</td><td>3</td><td>12</td><td>무릎 정렬 확인</td></tr></tbody></table></figure>
<p>동작은 사진을 참고해 주세요.</p>
<figure class="image"><img src="${IMG}" alt="동작 사진 예시"></figure>
<p>아래 영상으로 한 번 더 확인해 주세요.</p>
<figure class="media"><oembed url="https://www.youtube.com/watch?v=VIDEO_ID"></oembed><div class="yt"><i></i><span>youtube.com/embed/VIDEO_ID</span></div></figure>
<p>다음 방문 때 가동 범위를 다시 측정합니다.</p>`;
const DOC = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${BASE}${MOVE}</style><style id="rules"></style></head><body>${REPORT}</body></html>`;

type Rule = { k: string; at: string; bad: string; good: string; css: string; show: string };
const RULES: Rule[] = [
  {
    k: "표", at: "figure.table",
    bad: "칸 테두리가 없고, 회원 정보 표에 쓴 table 규칙까지 걸려 있어요",
    good: "에디터의 표에만 테두리와 너비 규칙이 들어가요",
    css: ".user-info{display:flex;font-size:14px}table,th,td:not(.label,.user-info,.content){border:1px solid #E0E0E0;border-collapse:collapse}table:not(.user-info){width:100%}",
    show: "table { display:flex; … }  →  .user-info { display:flex; … }\ntable, th, td:not(.label , .user-info, .content) { border: 1px solid #E0E0E0; border-collapse: collapse; }\ntable:not(.user-info) { width: 100%; }",
  },
  {
    k: "사진", at: "figure.image",
    bad: "사진이 원래 크기(640px)로 들어와 화면 밖으로 넘어가요",
    good: "화면 너비에 맞춰 줄어요",
    css: "img{max-width:100%;width:100%;object-fit:contain}",
    show: "img { max-width: 100%; width: 100%; object-fit: contain; }  /* 앱에서는 max-width 가 기기 너비로 계산한 값 */",
  },
  {
    k: "형광펜", at: "mark",
    bad: "초록 형광펜도 브라우저 기본 노랑으로 보여요",
    good: "에디터에서 칠한 색 그대로 보여요",
    css: ".marker-yellow{background-color:#FDFD77;color:inherit}.marker-green{background-color:#62F962;color:inherit}",
    show: ".marker-yellow{ background-color:#FDFD77; color:inherit; }\n.marker-green{ background-color:#62F962; color:inherit; }",
  },
  {
    k: "figure 여백", at: "figure.table",
    bad: "브라우저 기본값(좌우 40px)이 들어가 본문과 줄이 안 맞아요",
    good: "좌우 여백이 0 이 돼 본문과 줄이 맞아요",
    css: "figure{margin-inline-start:0px;margin-inline-end:0px}",
    show: "figure { margin-inline-start: 0px; margin-inline-end: 0px; }",
  },
  {
    k: "영상", at: "figure.media",
    bad: "에디터가 저장한 oembed 태그는 브라우저가 그리지 않아 영상이 안 보여요",
    good: "앱이 oembed 를 유튜브 iframe 으로 바꿔 넣어요",
    css: ".yt{display:grid}",
    show: "<oembed url=\"…/watch?v=VIDEO_ID\">  →  <iframe src=\"…/embed/VIDEO_ID\" …>  /* videoConvert */\niframe { width: 100%; height: 400px; background-color: #F8F9FB; }  /* 앱에서는 width 가 기기 너비로 계산한 값 */",
  },
];
const vars = (o: Record<string, string | number>) => o as CSSProperties;
type Focus = { sel: string | null; n: number };

function Phone({ css, label, on, focus, flash }: { css: string; label: string; on?: boolean; focus: Focus; flash?: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const f = ref.current;
    if (!f) return;
    const apply = () => { const st = f.contentDocument?.getElementById("rules"); if (st) st.textContent = css; };
    apply();
    f.addEventListener("load", apply);
    return () => f.removeEventListener("load", apply);
  }, [css]);
  // scroll this phone's own document to what the last switch touched; scrollIntoView would also move the page
  useEffect(() => {
    const w = ref.current?.contentWindow;
    const doc = ref.current?.contentDocument;
    if (!w || !doc || !focus.n) return;
    const el = focus.sel ? doc.querySelector(focus.sel) : null;
    const top = el ? Math.max(0, el.getBoundingClientRect().top + w.scrollY - 56) : 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    w.scrollTo({ top, left: 0, behavior: still ? "auto" : "smooth" });
    if (flash && el && !still && typeof el.animate === "function") {
      el.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 520, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    }
  }, [focus, flash]);
  return (
    <div className={s.phone} data-on={on || undefined}>
      <div className={s.screen}>
        <iframe ref={ref} title={label} sandbox="allow-same-origin" srcDoc={DOC} tabIndex={-1} />
        <span className={s.island} aria-hidden="true" />
      </div>
    </div>
  );
}

export function WebViewDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState<string[]>([]);
  const [last, setLast] = useState<{ k: string; on: boolean } | null>(null);
  const [focus, setFocus] = useState<Focus>({ sel: null, n: 0 });
  // with reduced motion nothing plays: every rule is on from the start
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(RULES.map((r) => r.k));
  }, []);
  // plays by itself while on screen: the rules switch on one after another, stay, and start over from none. Any press takes over
  useAutoplay(root, [
    ...RULES.map((r, i): AutoStep => [`[data-k="${r.k}"]`, i === RULES.length - 1 ? 3800 : 1600]),
    [() => { setOn([]); setLast(null); setFocus((f) => ({ sel: null, n: f.n + 1 })); }, 1500],
  ], { first: 900 });

  const toggle = (r: Rule) => {
    const was = on.includes(r.k);
    setOn(was ? on.filter((x) => x !== r.k) : [...on, r.k]);
    setLast({ k: r.k, on: !was });
    setFocus((f) => ({ sel: r.at, n: f.n + 1 }));
  };
  const css = (on.includes("표") ? "" : START) + RULES.filter((r) => on.includes(r.k)).map((r) => r.css).join("");
  const shown = last ? RULES.find((r) => r.k === last.k)! : null;

  return (
    <div className={`${d.fs} ${s.wv}`} ref={root} data-stage="">
      <p className={s.hint}>같은 리포트 HTML 을 회원 앱 WebView 에 띄웠어요. 스위치를 켜면 ‘고친 뒤’ 화면에 그 코드가 들어가요.</p>
      <div className={s.stage} data-stage="">
        <section className={s.side} data-first="">
          <p className={s.tag}><b>처음</b>table 규칙 하나만 있던 CSS</p>
          <Phone css={START} label="처음 WebView" focus={focus} />
        </section>

        <div className={s.mid}>
          <p className={s.count} aria-live="polite">
            <span>켠 규칙</span>
            <b key={on.length}>{on.length}</b><i>/ {RULES.length}</i>
          </p>
          <ul className={s.rules}>
            {RULES.map((r, i) => {
              const is = on.includes(r.k);
              return (
                <li key={r.k} style={vars({ "--i": i })}>
                  <button type="button" className={s.rule} data-k={r.k} role="switch" aria-checked={is} onClick={() => toggle(r)}>
                    <span className={s.sw} aria-hidden="true"><i /></span>
                    <span className={s.ruleText}>
                      <b>{r.k}</b>
                      {/* the other sentence is laid out under this one, hidden, so the switch keeps its height */}
                      <span className={s.ruleMsg}>
                        <span key={String(is)} data-ok={is || undefined}>{is ? r.good : r.bad}</span>
                        <span aria-hidden="true">{is ? r.bad : r.good}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <section className={s.side}>
          <p className={s.tag} data-after=""><b>고친 뒤</b>스위치를 켠 만큼</p>
          <Phone css={css} label="고친 WebView" on={on.length === RULES.length} focus={focus} flash />
        </section>
      </div>

      <div className={`${s.code} ${d.hold}`} aria-live="polite">
        {/* every rule's text is laid out here, hidden, in the same cell: the box is as tall as the longest one and never resizes */}
        {RULES.map((r) => (
          <div key={r.k} aria-hidden="true" style={{ visibility: "hidden" }}>
            <p><b>{r.k}</b> 규칙을 켰어요. ‘고친 뒤’ 화면에 들어간 코드예요.</p>
            <pre>{r.show.split("\n").map((l, i) => <code key={i}>{l}</code>)}</pre>
          </div>
        ))}
        <div>
        <p><span key={shown ? shown.k + String(last!.on) : "none"} className={d.tx}>{shown ? <><b>{shown.k}</b>{last!.on ? " 규칙을 켰어요. ‘고친 뒤’ 화면에 들어간 코드예요." : " 규칙을 껐어요. ‘고친 뒤’ 화면에서 이 코드를 지웠어요."}</> : "아직 켠 규칙이 없어요. 두 화면이 같아요."}</span></p>
        {shown && (
          <pre key={shown.k + String(last!.on)} data-off={!last!.on || undefined}>
            {shown.show.split("\n").map((l, i) => <code key={i} style={vars({ "--i": i })}>{l}</code>)}
          </pre>
        )}
        </div>
      </div>
      <p className={s.credit}>리포트 내용은 예시예요. 스위치로 들어가는 코드는 실제 앱 코드(commonEditorStyle, 리포트 화면의 style 블록, videoConvert)에서 가져왔어요. 기기 너비로 계산하는 값만 100% 로 바꿨고, 영상은 유튜브에 연결하지 않고 앱의 iframe 과 같은 비율의 회색 상자로 그렸어요.</p>
    </div>
  );
}

// The copies in two screens moving into one shared file. Drawn in the timeline's frame (timeline.module.css), with the
// step's order on the axis where timeline.tsx puts a date: the case follows the order, not the days.
export type Step = {
  /** commits in this step, per row */
  n: number[];
  title: string;
  body?: ReactNode;
  /** commit subjects in this step, per row (as written in the repository) */
  msgs?: (string[] | null)[];
  /** the expression each row held after this step */
  vals?: (string | null)[];
  verdict?: { same: boolean; text: string };
  /** part of the tour the demo plays by itself */
  play?: boolean;
};

export function StepTimeline({ lanes, steps, note }: { lanes: string[]; steps: Step[]; note?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState(0);
  const tour: AutoStep[] = steps.flatMap((x, i): AutoStep[] => (x.play ? [[`[data-step="${i}"]`, x.vals ? 4200 : 3400]] : []));
  useAutoplay(root, tour, { first: 1600 });
  const paired = (x: Step) => lanes.length > 1 && x.n.every((c) => c > 0);

  return (
    <div className={`${e.demo} ${t.tl}`} ref={root} data-stage="">
      <div className={t.chart} data-lanes={lanes.length}>
        <div className={t.names} aria-hidden="true">
          {lanes.map((l) => <span key={l}>{l}</span>)}
        </div>
        <div className={t.cols} style={vars({ "--n": steps.length })}>
          <i className={t.cursor} style={{ transform: `translateX(${sel * 100}%)` }} aria-hidden="true" />
          {steps.map((x, i) => (
            <button type="button" key={i} className={t.day} data-step={i} data-pair={paired(x) || undefined} aria-pressed={sel === i} aria-label={`${i + 1}단계, ${x.title}`} style={vars({ "--i": i })} onClick={() => setSel(i)}>
              {lanes.map((l, k) => (
                <span className={t.cell} key={l}>
                  {Array.from({ length: Math.min(x.n[k], 5) }, (_, j) => <i key={j} />)}
                </span>
              ))}
              <span className={t.date}>{i + 1}</span>
            </button>
          ))}
        </div>
      </div>

      {/* every step's note is laid out in one cell and only the chosen one shows, so the frame keeps the height of the longest */}
      <div className={t.hold}>
        {steps.map((x, i) => {
          const on = i === sel;
          return (
            <div className={t.detail} key={(on ? "on" : "off") + i} aria-hidden={!on || undefined}>
              <div className={t.what}>
                <p className={t.when}>{i + 1}단계</p>
                <h4>{x.title}</h4>
                {x.body && <p className={t.body}>{x.body}</p>}
              </div>
              <ul className={t.rows}>
                {lanes.map((l, k) => (
                  <li key={l} data-none={!x.n[k] || undefined} style={vars({ "--k": k })}>
                    <b>{l}</b>
                    <span className={t.msgs}>
                      {!x.n[k] ? "이 단계에서는 고치지 않았어요." : x.msgs?.[k] ? x.msgs[k]!.map((m, j) => <q key={j}>{m}</q>) : `커밋 ${x.n[k]}개`}
                    </span>
                    {x.vals && x.vals[k] && <code>{x.vals[k]}</code>}
                  </li>
                ))}
                {x.verdict && <li className={t.verdict} data-same={x.verdict.same || undefined} style={vars({ "--k": lanes.length })}>{x.verdict.text}</li>}
              </ul>
            </div>
          );
        })}
      </div>
      {note && <p className={e.note}>{note}</p>}
    </div>
  );
}
