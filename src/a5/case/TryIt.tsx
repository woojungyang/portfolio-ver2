// Visitor playground: type a screen request → terminal replay → preview, code and the JSDoc contract it used.
import { useMemo, useState } from "react";
import s from "./case.module.css";
import Terminal from "./Terminal";
import { codeFor, contractFor, parsePrompt, sampleRows, traceFor } from "./makeFromPrompt";

const PRESETS = [
  "분실물 관리: 습득일 기간·보관 상태(보관중/반환완료/폐기) 필터와 검색, 컬럼은 습득일·물품명·습득 장소·객실·상태, 행 클릭 시 상세",
  "예약 목록: 체크인 날짜 기간·상태(확정/대기/취소) 필터와 검색, 컬럼은 예약번호·고객명·객실·체크인일·금액·상태, 클릭하면 상세",
  "공지사항 관리: 검색과 등록 버튼, 컬럼은 제목·작성자·등록일·상태",
];

type View = "screen" | "code" | "contract";
const LABEL: Record<View, string> = { screen: "화면", code: "생성 코드", contract: "사용한 계약" };

// spec → base64 (utf-8) for the live renderer at /ds-live
const encode = (o: unknown) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));

export default function TryIt() {
  const [draft, setDraft] = useState(PRESETS[0]);
  const [run, setRun] = useState<{ prompt: string; id: number } | null>(null);
  const [done, setDone] = useState(false);
  const [view, setView] = useState<View>("screen");

  const spec = useMemo(() => (run ? parsePrompt(run.prompt) : null), [run]);
  const trace = useMemo(() => (run && spec ? traceFor(run.prompt, spec) : null), [run, spec]);

  const submit = () => {
    if (!draft.trim()) return;
    setDone(false);
    setView("screen");
    setRun({ prompt: draft, id: Date.now() });
  };

  return (
    <div className={s.try}>
      <div className={s.tryInput}>
        <label htmlFor="try-prompt">만들 화면을 한 줄로 적어 보세요</label>
        <textarea
          id="try-prompt"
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
              <button key={i} type="button" onClick={() => setDraft(p)}>
                예시 {i + 1}
              </button>
            ))}
          </div>
          <button type="button" className={s.run} onClick={submit} disabled={!draft.trim()}>
            /ds-make 실행
          </button>
        </div>
        <p className={s.fine}>
          체험판은 모델을 부르지 않습니다. 요청에서 필터 · 컬럼 · 상세 여부를 읽고, 그 구성을 실제 디자인 시스템 컴포넌트로 바로 그려 보여 줍니다. 데이터는 예시입니다.
        </p>
      </div>

      {trace && spec && run && (
        <>
          <Terminal key={run.id} trace={trace} onDone={() => setDone(true)} />
          {done && (
            <div className={s.out}>
              <div className={s.seg} role="tablist" aria-label="결과">
                {(["screen", "code", "contract"] as View[]).map((v) => (
                  <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => setView(v)}>
                    {LABEL[v]}
                  </button>
                ))}
              </div>
              {view === "screen" && (
                <div className={s.tryScreen}>
                  <iframe
                    src={`/ds-live/index.html?try=${encodeURIComponent(encode({ ...spec, rows: sampleRows(spec, 14) }))}`}
                    title={`${spec.title} — 실제 디자인 시스템 컴포넌트로 그린 화면`}
                  />
                  <p className={s.tryNote}>실제 디자인 시스템 컴포넌트로 그린 화면입니다. 필터·검색·페이지 이동{spec.detail ? "·행 클릭 상세" : ""}이 동작합니다.</p>
                </div>
              )}
              {view === "code" && <pre className={s.code}><code>{codeFor(spec)}</code></pre>}
              {view === "contract" && (
                <ul className={s.contract}>
                  {contractFor(spec).map((c) => (
                    <li key={c.name}>
                      <code>{c.name}</code>
                      <span className={s.idxLayer}>{c.layer}</span>
                      <p>{c.summary || "—"}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
