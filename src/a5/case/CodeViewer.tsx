// Shows the real /ds-make output file by file, with every design-system component marked,
// and the /ds-fix diff. Hovering (or focusing) a marked component shows its JSDoc summary.
import { Fragment, useMemo, useState } from "react";
import s from "./case.module.css";
import api from "../dsApi.json";
import { FIX_DIFF, GENERATED_FILES } from "./generated";

const SUMMARY = new Map((api.components as { name: string; summary: string }[]).map((c) => [c.name, c.summary]));

/** Names imported from @dowhat/design-system in this file. */
function dsImports(code: string): string[] {
  const m = code.match(/import\s*\{([^}]+)\}\s*from\s*'@dowhat\/design-system'/);
  if (!m) return [];
  return m[1]
    .split(",")
    .map((x) => x.replace(/^\s*type\s+/, "").trim())
    .filter((x) => /^[A-Z]/.test(x));
}

function Line({ text, names }: { text: string; names: string[] }) {
  if (!names.length) return <>{text}</>;
  const re = new RegExp(`\\b(${names.join("|")})\\b`, "g");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <mark key={i} className={s.dsMark} title={SUMMARY.get(p) || undefined}>
            {p}
          </mark>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

export default function CodeViewer({ mode = "files" }: { mode?: "files" | "diff" }) {
  const [tab, setTab] = useState<string>(mode === "diff" ? "diff" : GENERATED_FILES[0].path);
  const isDiff = tab === "diff";
  const file = GENERATED_FILES.find((f) => f.path === tab);
  const names = useMemo(() => (file ? dsImports(file.code) : []), [file]);
  const lines = (isDiff ? FIX_DIFF : file?.code ?? "").replace(/\n$/, "").split("\n");

  return (
    <div className={s.cv}>
      <div className={s.cvTabs} role="tablist" aria-label="생성된 파일">
        {mode === "files" && GENERATED_FILES.map((f) => (
          <button key={f.path} type="button" role="tab" aria-selected={tab === f.path} onClick={() => setTab(f.path)}>
            {f.path.split("/").pop()}
          </button>
        ))}
        {mode === "diff" && (
          <button type="button" role="tab" aria-selected className={s.cvDiffTab}>
            /ds-fix diff — 2 files
          </button>
        )}
      </div>
      {!isDiff && names.length > 0 && (
        <p className={s.cvUses}>
          디자인 시스템 컴포넌트 {names.length}개 사용 —{" "}
          {names.map((n, i) => (
            <Fragment key={n}>
              {i > 0 && " · "}
              <mark className={s.dsMark}>{n}</mark>
            </Fragment>
          ))}
        </p>
      )}
      {isDiff && <p className={s.cvUses}>위반 2건을 심고 /ds-fix 를 돌린 결과 — 인라인 style 래퍼 제거, 표 안 EmptyState 크기를 JSDoc 기준(sm)으로.</p>}
      <pre className={s.cvCode}>
        <code>
          {lines.map((l, i) => (
            <span
              key={i}
              className={s.cvLine}
              data-diff={isDiff ? (l.startsWith("+") && !l.startsWith("+++") ? "add" : l.startsWith("-") && !l.startsWith("---") ? "del" : l.startsWith("@@") || l.startsWith("diff") ? "meta" : undefined) : undefined}
            >
              <span className={s.cvNo}>{i + 1}</span>
              <span>
                <Line text={l} names={names} />
              </span>
            </span>
          ))}
        </code>
      </pre>
      <p className={s.fine}>2026-12-16 실행 결과 원문. 번역 키(t(...))는 모듈 locales 에 있고, 상태·필터 상태는 모듈 store 가 가집니다.</p>
    </div>
  );
}
