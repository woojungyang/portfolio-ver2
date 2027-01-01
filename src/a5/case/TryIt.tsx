// Visitor playground: type a screen request → terminal replay → preview, code and the JSDoc contract it used.
// The run and its three results take turns in one box of fixed height (dowhatTry.module.css), so the page never grows
// under a reader while the demo plays.
import { useMemo, useRef, useState } from "react";
import { useAutoplay } from "./motion";
import s from "./case.module.css";
import t from "../episodes/dowhatTry.module.css";
import Terminal, { FILL, FILL_BODY } from "./Terminal";
import { codeFor, contractFor, parsePrompt, sampleRows, traceFor } from "./makeFromPrompt";

const PRESETS = [
  "분실물 관리: 습득일 기간과 보관 상태(보관중/반환완료/폐기) 필터와 검색, 컬럼은 습득일/물품명/습득 장소/객실/상태, 행 클릭 시 상세",
  "예약 목록: 체크인 날짜 기간과 상태(확정/대기/취소) 필터와 검색, 컬럼은 예약번호/고객명/객실/체크인일/금액/상태, 클릭하면 상세",
  "공지사항 관리: 검색과 등록 버튼, 컬럼은 제목/작성자/등록일/상태",
];

type View = "log" | "screen" | "code" | "contract";
const LABEL: Record<View, string> = { log: "실행 기록", screen: "화면", code: "생성 코드", contract: "사용한 계약" };

// spec → base64 (utf-8) for the live renderer at /ds-live
const encode = (o: unknown) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));

export default function TryIt() {
  const [draft, setDraft] = useState(PRESETS[0]);
  const [run, setRun] = useState<{ prompt: string; id: number } | null>(null);
  const [done, setDone] = useState(false);
  const [view, setView] = useState<View>("log");
  const field = useRef<HTMLTextAreaElement>(null);
  // an example replaces the whole request: the new text comes into focus instead of swapping in place
  const fill = (p: string) => {
    setDraft(p);
    const el = field.current;
    if (!el || p === draft || typeof el.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ opacity: 0.25, filter: "blur(3px)" }, {}], { duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  };

  const spec = useMemo(() => (run ? parsePrompt(run.prompt) : null), [run]);
  const trace = useMemo(() => (run && spec ? traceFor(run.prompt, spec) : null), [run, spec]);

  const submit = () => {
    if (!draft.trim()) return;
    setDone(false);
    setView("log");
    setRun({ prompt: draft, id: Date.now() });
  };

  // plays by itself once while on screen: runs the first example, leaves the gate result up for a moment,
  // then shows the screen, the code and the contract it used
  const root = useRef<HTMLDivElement>(null);
  useAutoplay(root, [["/ds-make 실행", 900], [() => (done ? undefined : false), 2400], ["화면", 4200], ["생성 코드", 3800], ["사용한 계약", 3800], ["화면", 800]], { loop: false, first: 1700 });
  return (
    <div className={s.try} ref={root} data-stage="">
      <div className={s.tryInput} data-stage="">
        <label htmlFor="try-prompt">만들 화면을 한 줄로 적어 보세요</label>
        <textarea
          id="try-prompt"
          ref={field}
          rows={3}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
        />
        <div className={s.tryRow}>
          <div className={s.presets}>
            {PRESETS.map((p, i) => (
              <button key={i} type="button" aria-pressed={draft === p} onClick={() => fill(p)}>
                예시 {i + 1}
              </button>
            ))}
          </div>
          <button type="button" className={s.run} onClick={submit} disabled={!draft.trim()}>
            /ds-make 실행
          </button>
        </div>
        <p className={s.fine}>
          체험판은 모델을 부르지 않아요. 요청에서 필터, 컬럼, 상세 여부를 읽고, 그 구성을 실제 디자인 시스템 컴포넌트로 바로 그려 보여 줘요. 데이터는 예시예요.
        </p>
      </div>

      <div className={t.result}>
        <div className={`${s.seg} ${t.tabs}`} role="tablist" aria-label="실행 결과">
          {(["log", "screen", "code", "contract"] as View[]).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} disabled={v !== "log" && !done} onClick={() => setView(v)}>
              {LABEL[v]}
            </button>
          ))}
        </div>
        <div className={t.panel}>
          {/* the run stays mounted while another tab shows, so coming back to it shows the finished log, not a replay */}
          <div hidden={view !== "log"}>
            {trace && run ? (
              <Terminal key={run.id} trace={trace} onDone={() => setDone(true)} fill />
            ) : (
              <div className={s.term} style={FILL}>
                <div className={s.termBar}><span className={s.termTitle}>admin-app: claude</span></div>
                <div className={s.termBody} style={FILL_BODY}>
                  <p className={s.termPrompt}>
                    <span className={s.termCaret}>&gt;</span> <span className={t.idle}>/ds-make 실행을 누르면 위 요청이 여기서 실행돼요.</span>
                  </p>
                </div>
              </div>
            )}
          </div>
          {done && spec && view === "screen" && (
            <div className={`${t.screen} ${t.enter}`}>
              <div className={t.frame}>
                <iframe
                  src={`/ds-live/index.html?try=${encodeURIComponent(encode({ ...spec, rows: sampleRows(spec, 14) }))}`}
                  title={`${spec.title}, 실제 디자인 시스템 컴포넌트로 그린 화면`}
                />
              </div>
              <p>실제 디자인 시스템 컴포넌트로 그린 화면이에요. 필터, 검색, 페이지 이동{spec.detail ? ", 행 클릭 상세가" : "이"} 동작해요.</p>
            </div>
          )}
          {done && spec && view === "code" && <pre className={`${s.code} ${t.fill} ${t.enter}`}><code>{codeFor(spec)}</code></pre>}
          {done && spec && view === "contract" && (
            <div className={`${t.list} ${t.enter}`}>
              <ul className={s.contract}>
                {contractFor(spec).map((c, i) => (
                  <li key={c.name} style={{ ["--i" as string]: i }}>
                    <code>{c.name}</code>
                    <span className={s.idxLayer}>{c.layer}</span>
                    <p>{c.summary || "요약 없음"}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
