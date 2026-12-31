// Chapter openers. Every case used to share one banner; now each takes its form, and its motion, from the case's own subject.
// None of them names the chapter (no 발단/전개/위기/결말 on the page): what they show is the story's own material.
// dowhat: a dark panel, the accent bar draws in before the title
// admin: an admin page head on the page canvas, the route's loading bar runs once
// refclone: the candidate board the skill shows (same two layouts → five candidates, one picked → defects → checks passed)
// clinic: the link preview card the story is about; the first card has no image, the later ones carry the title in it
// together: an editor tab on the model file each chapter turns on (new file → 21, 31, 85 lines → struck out)
// onemove: a dimension line drawn at a true 0.5px, from its label outwards
// wooteek: the August to September days of the commits quoted, the chapter's days rise
// eventplus: a query row with its cache status (refetched and still stale → no name to invalidate → fresh)
// sasurea: a markdown heading in the convention document, the log as its quote
// fitdoc: raw HTML that gets its styles a moment after it scrolls in
// biza: the value the chapter turns on ('1' < '2', 18 decimals, a 1500ms wait, then 0ms), its characters drop in one after another
// Motion is armed on mount (data-arm) and played once the opener is well inside the viewport (data-play).
// Under reduced motion neither is set, so every opener rests in its final state.
import { Fragment, useLayoutEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import k from "./acts.module.css";

type N = 1 | 2 | 3 | 4;
type P = { n: N; title: string; log?: string };
const v = (o: Record<string, number | string>) => o as CSSProperties;

function usePlay() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.setAttribute("data-arm", "");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.setAttribute("data-play", "");
        io.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.removeAttribute("data-arm");
      el.removeAttribute("data-play");
    };
  }, []);
  return ref;
}

/** A line whose words rise one after another. The spaces stay outside the spans so the line breaks as plain text does. */
export function Words({ text }: { text: string }) {
  const ws = text.split(" ");
  return (
    <>
      {ws.map((w, i) => (
        <Fragment key={i}>
          <span className={k.w} style={v({ "--wi": i })}>{w}</span>
          {i < ws.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </>
  );
}

/** Values that roll upwards through one slot; the last one stays. */
function Roll({ items }: { items: ReactNode[] }) {
  return (
    <span className={k.roll} style={v({ "--len": items.length })}>
      <span className={k.rollSize}>{items.map((x, i) => <span key={i}>{x}</span>)}</span>
      <span className={k.rollStrip}>{items.map((x, i) => <span key={i}>{x}</span>)}</span>
    </span>
  );
}

function Title({ text }: { text: string }) {
  return <div className={k.title} role="heading" aria-level={2}><Words text={text} /></div>;
}
function Head({ title, log, children }: { title: string; log?: string; children?: ReactNode }) {
  return (
    <div className={k.head}>
      {children}
      <Title text={title} />
      {log && <div className={k.log}>{log}</div>}
    </div>
  );
}

/* dowhat: dark panel */
function Panel({ title, log }: P) {
  return <Head title={title} log={log}><i className={k.bar} aria-hidden="true" /></Head>;
}

/* admin: page head */
function PageHead({ title, log }: P) {
  return <Head title={title} log={log} />;
}

/* refclone: candidate board */
const TILE: Record<string, [number, number, number, number][]> = {
  a: [[8, 10, 84, 14], [8, 32, 40, 56], [54, 32, 38, 26], [54, 62, 38, 26]],
  b: [[8, 10, 24, 80], [38, 10, 54, 22], [38, 38, 54, 52]],
  c: [[8, 10, 84, 34], [8, 50, 26, 40], [37, 50, 26, 40], [66, 50, 26, 40]],
  d: [[8, 10, 50, 80], [64, 10, 28, 38], [64, 54, 28, 36]],
  e: [[8, 10, 84, 10], [8, 26, 84, 10], [8, 42, 84, 10], [8, 58, 84, 10], [8, 74, 84, 16]],
};
type Mark = "pick" | "bad" | "ok" | "dim";
function Tile({ kind, mark, i }: { kind: string; mark?: Mark; i: number }) {
  return (
    <span className={k.tile} data-mark={mark} style={v({ "--i": i })}>
      {TILE[kind].map(([x, y, w, h], j) => (
        <i key={j} style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
      ))}
      {mark === "bad" && <><b style={{ left: "50%", top: "27%" }} /><b style={{ left: "92%", top: "62%" }} /></>}
      {mark === "ok" && <em>✓</em>}
    </span>
  );
}
function Board({ n, title, log }: P) {
  const row: [string, Mark?][] =
    n === 1 ? [["a"], ["b"], ["a"], ["b"], ["a"]]
    : n === 2 ? [["a"], ["b"], ["c", "pick"], ["d"], ["e"]]
    : n === 3 ? [["a", "dim"], ["b", "dim"], ["c", "bad"], ["d", "dim"], ["e", "dim"]]
    : [["a", "dim"], ["b", "dim"], ["c", "ok"], ["d", "dim"], ["e", "dim"]];
  return (
    <>
      <div className={k.board} aria-hidden="true">
        {row.map(([kind, mark], i) => <Tile key={i} kind={kind} mark={mark} i={i} />)}
      </div>
      <Head title={title} log={log} />
    </>
  );
}

/* clinic: link preview. The first chapter's card has no image, which is the problem the case opens on;
   from the second on, the image is there and carries the title, the way a generated og:image does. */
function Preview({ n, title, log }: P) {
  return (
    <div className={k.card}>
      <div className={k.cardImg} data-empty={n === 1 || undefined}>
        {n === 1 ? <span aria-hidden="true">og:image 없음</span> : <Title text={title} />}
      </div>
      <div className={k.head}>
        {n === 1 && <Title text={title} />}
        {log && <div className={k.log}>{log}</div>}
      </div>
    </div>
  );
}

/* together: editor tab. The file is the one the chapter turns on. */
const FILES: Record<number, [string, ("new" | "big" | "gone")?]> = {
  1: ["member.ts"],
  2: ["common.ts", "new"],
  3: ["common.ts", "big"],
  4: ["common.ts", "gone"],
};
function Editor({ n, title, log }: P) {
  const [file, state] = FILES[n];
  return (
    <>
      <div className={k.tabs} aria-hidden="true">
        <span className={k.tab} data-state={state}>
          <span className={k.tabName}><i>src/models/</i>{file}</span>
          {state === "new" && <em>새 파일</em>}
          {state === "big" && <em><Roll items={["21줄", "31줄", "85줄"]} /></em>}
          {state === "gone" && <em>삭제</em>}
        </span>
      </div>
      <div className={k.pane}>
        <div className={k.gutter} aria-hidden="true">
          {[1, 2, 3, 4].map((i) => <span key={i} style={v({ "--i": i })}>{i}</span>)}
        </div>
        <Head title={title} log={log} />
      </div>
    </>
  );
}

/* onemove: dimension line. Its label is the measure the case turns on. */
function Dimension({ title, log }: P) {
  return (
    <>
      <div className={k.dim} aria-hidden="true"><i /><span>0.5px</span><i /></div>
      <Head title={title} log={log} />
    </>
  );
}

/* wooteek: the days the case quotes, 2024-08-01 to 2024-09-16 */
const DAYS: { d: string; act?: N; label?: string }[] = (() => {
  const marks: Record<string, [N, string]> = { "8-7": [2, "8.7 mocking 시작"], "9-4": [3, "9.4"], "9-12": [3, "9.12"], "9-16": [4, "9.16 배포"] };
  const out: { d: string; act?: N; label?: string }[] = [];
  for (let i = 0; i < 47; i++) {
    const day = i < 31 ? i + 1 : i - 30;
    const key = `${i < 31 ? 8 : 9}-${day}`;
    out.push({ d: String(day), act: marks[key]?.[0], label: marks[key]?.[1] });
  }
  return out;
})();
function Calendar({ n, title, log }: P) {
  return (
    <>
      <div className={k.calRow} aria-hidden="true">
        <div className={k.cal}>
          {DAYS.map((x, i) => (
            <i key={i} style={v({ "--i": i })} data-first={x.d === "1" || undefined} data-mark={x.act ? (x.act === n ? "on" : x.act < n ? "past" : "next") : undefined}>
              {x.act === n && x.label && <span>{x.label}</span>}
            </i>
          ))}
        </div>
        <small>2024년 8월 1일 – 9월 16일</small>
      </div>
      <Head title={title} log={log} />
    </>
  );
}

/* eventplus: a query and its cache status, in the story's own order.
   1 the number is stale, 2 refetch was called and it stayed stale, 3 nothing to invalidate by, 4 invalidated, refetched, fresh.
   The key is the shape the case quotes: built from the URL until the last chapter, a domain name after it. */
const STATUS: Record<number, string[]> = {
  1: ["stale"],
  2: ["stale", "fetching", "stale"],
  3: ["stale"],
  4: ["stale", "fetching", "fresh"],
};
function Query({ n, title, log }: P) {
  const seq = STATUS[n].map((s, i) => <span key={i} data-s={s}><i />{s}</span>);
  return (
    <>
      <div className={k.query} aria-hidden="true">
        <code>{n === 4 ? `["events", id]` : `[url, config, "event"]`}</code>
        <span className={k.st} data-miss={n === 3 || undefined}>{seq.length > 1 ? <Roll items={seq} /> : seq}</span>
      </div>
      <Head title={title} log={log} />
    </>
  );
}

/* sasurea: markdown heading */
function Markdown({ title, log }: P) {
  return (
    <div className={k.md}>
      <div className={k.mdMark} aria-hidden="true">##</div>
      <Title text={title} />
      {log && <div className={k.mdQuote}><span aria-hidden="true">&gt;</span><div>{log}</div></div>}
    </div>
  );
}

/* fitdoc: raw HTML first, styled a moment after it scrolls in */
function Html({ title, log }: P) {
  return (
    <div className={k.html}>
      <div className={k.tag} aria-hidden="true">{"<h2>"}</div>
      <div className={k.title} role="heading" aria-level={2}><span>{title}</span><span className={k.rawTwin} aria-hidden="true">{title}</span></div>
      <div className={k.tag} aria-hidden="true">{"</h2>"}</div>
      {log && <div className={k.log}><span>{log}</span><span className={k.rawTwin} aria-hidden="true">{log}</span></div>}
    </div>
  );
}

/* biza: the value each chapter turns on: the first characters that decide the string comparison, a token's 18 decimals,
   the 1.5s wait, and the wait removed */
const AMOUNT: Record<N, [string, string, string]> = {
  1: ["'1'", " < '2'", "첫 글자"],
  2: ["1", ".000000000000000000", "18자리"],
  3: ["1500", " ms", "setTimeout"],
  4: ["0", " ms", "삭제"],
};
function Amount({ n, title, log }: P) {
  const [big, rest, tag] = AMOUNT[n];
  return (
    <>
      <div className={k.amount} aria-hidden="true">
        <b>{big}</b>
        <span className={k.digits}>{Array.from(rest).map((c, i) => <span key={i} style={v({ "--c": i })}>{c === " " ? " " : c}</span>)}</span>
        <em>{tag}</em>
      </div>
      <Head title={title} log={log} />
    </>
  );
}

const KIND: Record<string, (p: P) => JSX.Element> = {
  dowhat: Panel, admin: PageHead, refclone: Board, clinic: Preview, together: Editor, onemove: Dimension,
  wooteek: Calendar, eventplus: Query, sasurea: Markdown, fitdoc: Html, biza: Amount,
};

export function Act({ slug, n, title, log }: P & { slug: string }) {
  const V = KIND[slug] ?? Dimension;
  const ref = usePlay();
  return (
    <div ref={ref} className={k.act} data-kind={KIND[slug] ? slug : "onemove"} data-n={n}>
      <V n={n} title={title} log={log} />
    </div>
  );
}
