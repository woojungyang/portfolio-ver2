// FitDoc demo: the same report HTML in two WebViews. The left one has only the app's base CSS; the right one takes the
// app's content rules one switch at a time. The rules are quoted from fit-doc-client themes/LayoutTheme.js
// (commonEditorStyle) and the style block of screens/ReportDetailScreen.jsx; the report itself is fictional CKEditor 5
// output. The document inside each phone is never reloaded: only the text of one <style> changes, so the page's own
// CSS transitions show each rule taking effect.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useAutoplay, type AutoStep } from "../case/motion";
import d from "./demos.module.css";
import s from "./fitdocDemo.module.css";

const BASE = `body{margin:0;padding:16px;font:14px/1.6 -apple-system,'Apple SD Gothic Neo',sans-serif;color:#222}h2{font-size:17px;margin:0 0 8px}.table{max-width:520px}`;
const MOVE = `*{transition:padding .6s cubic-bezier(.23,1,.32,1),margin .6s cubic-bezier(.23,1,.32,1),max-width .6s cubic-bezier(.23,1,.32,1),background-color .45s ease,border-color .45s ease}@media (prefers-reduced-motion:reduce){*{transition:none}}`;
const REPORT = `<h2>주간 운동 처방 (예시)</h2>
<p>이번 주는 <mark class="marker-yellow">하체 가동성</mark>을 먼저 회복하고, 근력 운동은 <mark class="marker-green">주 3회</mark>로 시작합니다.</p>
<figure class="table" style="width:520px"><table class="ck-table-resized"><colgroup><col style="width:30%"><col style="width:20%"><col style="width:20%"><col style="width:30%"></colgroup>
<tbody><tr><td>운동</td><td>세트</td><td>횟수</td><td>메모</td></tr>
<tr><td>힙 브릿지</td><td>3</td><td>15</td><td>허리 들리지 않게</td></tr>
<tr><td>스쿼트</td><td>3</td><td>12</td><td>무릎 정렬 확인</td></tr></tbody></table></figure>
<p>아래 영상으로 동작을 확인해 주세요.</p>
<figure class="media"><div class="iframely-responsive"><div style="background:#e9ecef;display:grid;place-items:center;color:#868e96;font-size:12px">영상 임베드</div></div></figure>
<p>다음 방문 때 가동 범위를 다시 측정합니다.</p>`;
const DOC = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${BASE}${MOVE}</style><style id="rules"></style></head><body>${REPORT}</body></html>`;

type Rule = { k: string; bad: string; good: string; css: string };
const RULES: Rule[] = [
  { k: "표 너비", bad: "에디터에서 늘린 520px 그대로라 화면 밖으로 잘려요", good: "화면 너비 안으로 들어오고 테두리가 생겨요", css: "table, th, td:not(.label , .user-info, .content) { border: 1px solid #E0E0E0; border-collapse: collapse; }\ntable:not(.user-info) { width: 100%; }\n.table { max-width: 100%; width: 100%; margin: auto; }  /* 앱에서는 max-width 가 기기 너비로 계산한 값 */" },
  { k: "형광펜", bad: "초록 형광펜도 브라우저 기본 노랑으로 보여요", good: "에디터에서 칠한 색 그대로 보여요", css: ".marker-yellow{ background-color:#FDFD77; color:inherit; }\n.marker-green{ background-color:#62F962; color:inherit; }" },
  { k: "figure 여백", bad: "브라우저 기본값(좌우 40px)이 들어가 줄이 안 맞아요", good: "좌우 여백이 0 이 돼 본문과 줄이 맞아요", css: "figure { margin-inline-start: 0px; margin-inline-end: 0px; }\np {word-wrap: break-word;}" },
  { k: "영상 임베드", bad: "비율 박스 스타일이 없어 높이가 한 줄뿐이에요", good: "16:9 비율 박스로 고정돼요", css: ".iframely-responsive { top: 0; left: 0; width: 100%; height: 0; position: relative; padding-bottom: 56.25%; }\n.iframely-responsive>* { top: 0; left: 0; width: 100%; height: 100%; position: absolute; border: 0; }" },
  { k: "노치", bad: "제목이 다이내믹 아일랜드 아래로 들어가요", good: "상단을 Safe Area 만큼 비워요", css: "body{ padding-top: calc(16px + 30px); }  /* Safe Area, 데모용 값 */" },
];
const vars = (o: Record<string, string | number>) => o as CSSProperties;

function Phone({ css, label, on }: { css: string; label: string; on?: boolean }) {
  const ref = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const f = ref.current;
    if (!f) return;
    const apply = () => { const st = f.contentDocument?.getElementById("rules"); if (st) st.textContent = css; };
    apply();
    f.addEventListener("load", apply);
    return () => f.removeEventListener("load", apply);
  }, [css]);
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
  // with reduced motion nothing plays: every rule is on from the start
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(RULES.map((r) => r.k));
  }, []);
  // plays by itself while on screen: the rules switch on one after another, stay, and start over from none. Any press takes over
  useAutoplay(root, [
    ...RULES.map((r, i): AutoStep => [`[data-k="${r.k}"]`, i === RULES.length - 1 ? 3800 : 1100]),
    [() => { setOn([]); setLast(null); }, 1500],
  ], { first: 900 });

  const toggle = (k: string) => {
    const was = on.includes(k);
    setOn(was ? on.filter((x) => x !== k) : [...on, k]);
    setLast({ k, on: !was });
  };
  const css = RULES.filter((r) => on.includes(r.k)).map((r) => r.css).join("\n");
  const shown = last ? RULES.find((r) => r.k === last.k)! : null;

  return (
    <div className={`${d.fs} ${s.wv}`} ref={root} data-stage="">
      <p className={s.hint}>같은 리포트 HTML 을 회원 앱 WebView 에 띄웠어요. 스위치를 켜면 ‘고친 뒤’ 화면에 그 규칙이 들어가요.</p>
      <div className={s.stage} data-stage="">
        <section className={s.side} data-first="">
          <p className={s.tag}><b>처음</b>앱 기본 CSS 만</p>
          <Phone css="" label="처음 WebView" />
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
                  <button type="button" className={s.rule} data-k={r.k} role="switch" aria-checked={is} onClick={() => toggle(r.k)}>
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
          <Phone css={css} label="고친 WebView" on={on.length === RULES.length} />
        </section>
      </div>

      <div className={`${s.code} ${d.hold}`} aria-live="polite">
        {/* every rule's text is laid out here, hidden, in the same cell: the box is as tall as the longest one and never resizes */}
        {RULES.map((r) => (
          <div key={r.k} aria-hidden="true" style={{ visibility: "hidden" }}>
            <p><b>{r.k}</b> 규칙을 켰어요. ‘고친 뒤’ 화면에 들어간 CSS 예요.</p>
            <pre>{r.css.split("\n").map((l, i) => <code key={i}>{l}</code>)}</pre>
          </div>
        ))}
        <div>
        <p><span key={shown ? shown.k + String(last!.on) : "none"} className={d.tx}>{shown ? <><b>{shown.k}</b>{last!.on ? " 규칙을 켰어요. ‘고친 뒤’ 화면에 들어간 CSS 예요." : " 규칙을 껐어요. 이 CSS 가 빠졌어요."}</> : "아직 켠 규칙이 없어요. 두 화면이 같아요."}</span></p>
        {shown && (
          <pre key={shown.k + String(last!.on)} data-off={!last!.on || undefined}>
            {shown.css.split("\n").map((l, i) => <code key={i} style={vars({ "--i": i })}>{l}</code>)}
          </pre>
        )}
        </div>
      </div>
      <p className={s.credit}>리포트 내용은 예시예요. 스위치로 들어가는 CSS 는 실제 앱 코드(commonEditorStyle 과 리포트 화면의 style 블록)에서 가져왔고, 표 최대 너비와 노치 여백만 데모용 값이에요.</p>
    </div>
  );
}
