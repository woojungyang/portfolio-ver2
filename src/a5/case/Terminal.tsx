// Replays a real /ds-make or /ds-fix run like a Claude Code terminal: the prompt types in,
// steps stream up one by one with a spinner, then the gate table lands.
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import s from "./case.module.css";
import type { Trace, TraceLine } from "./traces";

const TYPE_MS = 18;
const STEP_MS = 420;
const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];
const MARK: Record<TraceLine["kind"], string> = { step: "⏺", write: "+", agent: "↳", ok: "✓", note: "!" };

type Phase = "typing" | "running" | "done";

// fill: the terminal takes the height of the box it sits in (TryIt), instead of its own fixed body height
export const FILL = { height: "100%", display: "flex", flexDirection: "column" } as const;
export const FILL_BODY = { height: "auto", flex: "1 1 0", minHeight: 0 } as const;

export default function Terminal({ trace, onDone, fill }: { trace: Trace; onDone?: () => void; fill?: boolean }) {
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState(0);
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");
  const [tick, setTick] = useState(0);
  const [run, setRun] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  const full = `${trace.command} ${trace.prompt}`;

  // the replay runs only while the terminal is on screen: it used to start on mount and type itself out far below the
  // fold, re-rendering every 18ms for a reader who was still at the top of the page
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") { setOn(true); return; }
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // restart whenever the trace or the replay counter changes
  useEffect(() => {
    if (reduce) {
      setTyped(full.length);
      setShown(trace.lines.length);
      setPhase("done");
      return;
    }
    setTyped(0);
    setShown(0);
    setPhase("typing");
  }, [trace, run, reduce, full.length]);

  useEffect(() => {
    if (!on) return;
    if (phase === "typing") {
      if (typed >= full.length) {
        const t = setTimeout(() => setPhase("running"), 350);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setTyped((n) => n + 1), TYPE_MS);
      return () => clearTimeout(t);
    }
    if (phase === "running") {
      if (shown >= trace.lines.length) {
        const t = setTimeout(() => setPhase("done"), STEP_MS);
        return () => clearTimeout(t);
      }
      const t = setTimeout(() => setShown((n) => n + 1), STEP_MS);
      return () => clearTimeout(t);
    }
  }, [on, phase, typed, shown, full.length, trace.lines.length]);

  useEffect(() => {
    if (phase === "done") onDone?.();
  }, [phase, onDone]);

  useEffect(() => {
    if (phase !== "running" || !on) return;
    const t = setInterval(() => setTick((n) => n + 1), 80);
    return () => clearInterval(t);
  }, [phase, on]);

  // keep the newest line in view, like a terminal scrolling up
  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [typed, shown, phase]);

  const skip = () => {
    setTyped(full.length);
    setShown(trace.lines.length);
    setPhase("done");
  };

  return (
    <div className={s.term} ref={box} style={fill ? FILL : undefined}>
      <div className={s.termBar}>
        <span className={s.termTitle}>admin-app: claude</span>
        <span className={s.termActions}>
          {phase !== "done" ? (
            <button type="button" onClick={skip}>건너뛰기</button>
          ) : (
            <button type="button" onClick={() => setRun((n) => n + 1)}>다시 재생</button>
          )}
        </span>
      </div>
      <div className={s.termBody} ref={body} aria-live="polite" style={fill ? FILL_BODY : undefined}>
        <p className={s.termPrompt}>
          <span className={s.termCaret}>&gt;</span> {full.slice(0, typed)}
          {phase === "typing" && <span className={s.termCursor} aria-hidden="true" />}
        </p>
        {trace.lines.slice(0, shown).map((line, i) => (
          <p key={i} className={s.termLine} data-kind={line.kind}>
            <span className={s.termMark}>{MARK[line.kind]}</span>
            <span>
              {line.text}
              {"detail" in line && line.detail && <span className={s.termDetail}>: {line.detail}</span>}
            </span>
          </p>
        ))}
        {phase === "running" && (
          <p className={s.termSpin}>
            <span>{SPINNER[tick % SPINNER.length]}</span> 작업 중…
          </p>
        )}
        {phase === "done" && (
          <div className={s.termResult}>
            <p className={s.termResultHead}>완료 게이트: 명령 출력으로만 판정</p>
            <dl>
              {trace.gates.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <p className={s.termSummary}>{trace.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}
