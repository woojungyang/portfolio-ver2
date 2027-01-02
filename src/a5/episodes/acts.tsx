// Chapter openers. Every case used to share one banner; now each takes its form, and its motion, from the case's own subject.
// None of them names the chapter (no 발단/전개/위기/결말 on the page): what they show is the story's own material.
// dowhat: a dark panel, the accent bar draws in before the title
// admin: an admin page head on the page canvas, the route's loading bar runs once
// refclone: a board of five (the agent's few layouts again and again → A and C picked, as on 2026-11-13 → defects → checks passed)
// clinic: the link preview card the story is about, its image carrying the title; the line under it is the address.
//   Chapter 1 rolls through the five addresses under one unchanged card (every address shared the root layout's head)
// together: an editor tab on the model file each chapter turns on (trainer.ts → member.ts → common.ts at 21, 30, 85 lines → deleted)
// onemove: the header checkbox beside the value the chapter turns on (page 2 picked, the [isPageSelected] dependency,
//   the three writers of isPageSelected, the value computed from the selection)
// wooteek: the product slider dragged and let go on one card; the code that decides about the click (card, .slick-list, card's own 10px check)
// eventplus: the block folder or line the chapter turns on (two folders → the shared folder → the isAdmin stage line
//   → the old folders struck through)
// sasurea: a markdown heading, the log as its quote
// fitdoc: raw HTML that gets its styles a moment after it scrolls in
// biza: the path or value each chapter turns on (wallet/bizauto/, [token]=BizAuto, infoText[name], +22 lines for BIZAMHK),
//   its characters drop in one after another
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

/** Values that roll upwards through one slot; the last one stays. Three, four or five values (one keyframe each). */
function Roll({ items, ms }: { items: ReactNode[]; ms?: number }) {
  return (
    <span className={k.roll} style={v(ms ? { "--len": items.length, "--sd": `${ms}ms` } : { "--len": items.length })}>
      <span className={k.rollSize}>{items.map((x, i) => <span key={i}>{x}</span>)}</span>
      <span className={k.rollStrip} data-len={items.length}>{items.map((x, i) => <span key={i}>{x}</span>)}</span>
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
  // 1: on 11-12 the agent set a new reference ten times and kept coming back to a few general templates (layouts repeat).
  // 2-4: the back-office board of 11-13; the answer was 'A, C' (BO in refcloneBoard.tsx), so both carry the marks.
  const row: [string, Mark?][] =
    n === 1 ? [["a"], ["b"], ["a"], ["e"], ["b"]]
    : n === 2 ? [["a", "pick"], ["b"], ["c", "pick"], ["d"], ["e"]]
    : n === 3 ? [["a", "bad"], ["b", "dim"], ["c", "bad"], ["d", "dim"], ["e", "dim"]]
    : [["a", "ok"], ["b", "dim"], ["c", "ok"], ["d", "dim"], ["e", "dim"]];
  return (
    <>
      <div className={k.board} aria-hidden="true">
        {row.map(([kind, mark], i) => <Tile key={i} kind={kind} mark={mark} i={i} />)}
      </div>
      <Head title={title} log={log} />
    </>
  );
}

/* clinic: link preview. The image carries the title, the way a generated og:image does; the last line is the address.
   1 the card stays the same while the address rolls through all five (every route took the root layout's metadata),
   2 /clinic, one of the four folders given a layout.tsx, 3 /questionnaire, whose layout passes only its page name to the
   helper, 4 the five addresses again, now each with its own head (the routes are the ones in clinic.tsx). */
const PATHS: Record<N, string[]> = {
  1: ["/", "/introduce", "/clinic", "/questionnaire", "/event"],
  2: ["/clinic"],
  3: ["/questionnaire"],
  4: ["/", "/introduce", "/clinic", "/questionnaire", "/event"],
};
function Preview({ n, title, log }: P) {
  const p = PATHS[n];
  return (
    <div className={k.card}>
      <div className={k.cardImg}>
        <Title text={title} />
      </div>
      <div className={k.head}>
        {log && <div className={k.log}>{log}</div>}
        <div className={k.url} aria-hidden="true">
          <span>https://병원-주소</span>
          {p.length > 1 ? <Roll items={p} ms={3400} /> : <span>{p[0]}</span>}
        </div>
      </div>
    </div>
  );
}

/* together: editor tab. The file is the one the chapter turns on. */
const FILES: Record<number, [string, ("new" | "big" | "gone")?]> = {
  1: ["trainer.ts"],
  2: ["member.ts"],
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
          {state === "big" && <em><Roll items={["21줄", "30줄", "85줄"]} /></em>}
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

/* onemove: the member table's header checkbox, beside what the chapter turns on.
   1 the header box pressed on page 2, whose selection held page 1's members; 2 the dependency array in MemberTable.tsx
   before d369ad3, which kept the old onClick; 3 the three places in page.tsx that wrote isPageSelected; 4 the value
   computed from the selection after d369ad3. */
const PICK: Record<N, [ReactNode, string]> = {
  1: ["2페이지 전체 선택", "선택 목록에는 1페이지 회원"],
  2: ["[isPageSelected]", "MemberTable.tsx, 고치기 전"],
  3: [<>setIsPageSelected <Roll items={["×1", "×2", "×3"]} ms={2600} /></>, "page.tsx, 고치기 전"],
  4: ["useMemo(() => …, [selectedMembers])", "저장하지 않고 계산"],
};
function Pick({ n, title, log }: P) {
  const [val, tag] = PICK[n];
  return (
    <>
      <div className={k.pick} aria-hidden="true">
        <i className={k.box}><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg></i>
        <code>{val}</code>
        <em>{tag}</em>
      </div>
      <Head title={title} log={log} />
    </>
  );
}

/* wooteek: the main page's product slider, dragged and let go on the same card, and the code that decides about the
   click that follows. 1 the card's onClick navigates to /items/:id; 2 react-slick's guard lives on .slick-list, outside
   the card, so the card has already navigated; 3 the card remembers where the press began and ignores a click past 10px;
   4 every card and the slider draw the line at the same 10px. The second card is the one under the pointer. */
const DRAG: Record<N, [string, string]> = {
  1: ["onClick → /items/:id", "끌기만 했는데 열림"],
  2: [".slick-list", "카드 바깥에서 막음"],
  3: ["ItemCard", "10px 넘게 움직이면 click 무시"],
  4: ["> 10px", "카드와 슬라이더가 같은 기준"],
};
function Drag({ n, title, log }: P) {
  const [code, tag] = DRAG[n];
  return (
    <>
      <div className={k.drag} data-n={n} aria-hidden="true">
        <div className={k.dragList}>
          <div className={k.dragTrack}>
            {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}
          </div>
        </div>
        <p>
          <code>{code}</code>
          <em>{tag}</em>
        </p>
      </div>
      <Head title={title} log={log} />
    </>
  );
}

/* eventplus: the folder or line each chapter turns on (eventplus.tsx). 1 the two block folders just before 698c9e6f, 25 and
   18 files with 16 same-name pairs; 2 the shared folder the 25 admin files were copied into; 3 the line in
   EventEstimateConsultation that reads one stage by role (매칭 완료 is 50 for the admin, 6 for the partner); 4 the two old
   folders deleted in 0cc029a0 and e00645cb, struck through as they go. */
const FOLDER: Record<N, [[string, string][], string]> = {
  1: [[["components/admin/events", "25개"], ["components/company/events", "18개"]], "이름이 같은 파일 16쌍"],
  2: [[["components/events/event", "25개"]], "상세 화면 18개가 가져다 씀"],
  3: [[["isAdmin ? EventState.CompletedMatching : CompanyEventStates.Matching", ""]], "같은 매칭 완료가 50과 6"],
  4: [[["components/admin/events", "-2,423줄"], ["components/company/events", "-2,148줄"]], "옛 폴더 삭제"],
};
function Folder({ n, title, log }: P) {
  const [rows, tag] = FOLDER[n];
  return (
    <>
      <div className={k.folder} data-gone={n === 4 || undefined} aria-hidden="true">
        {rows.map(([path, count], i) => (
          <p key={path} style={v({ "--i": i })}>
            <code>{path}</code>
            {count && <small>{count}</small>}
          </p>
        ))}
        <em>{tag}</em>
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

/* biza: a coin's own copied folder (pages/wallet/bizauto/ at 3fab72e), the [token] segment that takes the name for the one
   set of screens (375ede5), the infoText table looked up by name that leaves a blank for a name it lacks (46ab292), and the
   22 lines naming BIZAMHK in 6cea41f with no new screen file */
const AMOUNT: Partial<Record<N, [string, string, string]>> = {
  1: ["wallet/", "bizauto/", "코인마다 복사"],
  2: ["[token]", "=BizAuto", "화면 한 벌"],
  3: ["infoText", "[name]", "없으면 빈칸"],
  4: ["+22", "줄", "새 화면 0개"],
};
function Amount({ n, title, log }: P) {
  const [big, rest, tag] = AMOUNT[n] ?? ["", "", ""];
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
  dowhat: Panel, admin: PageHead, refclone: Board, clinic: Preview, together: Editor, onemove: Pick,
  wooteek: Drag, eventplus: Folder, sasurea: Markdown, fitdoc: Html, biza: Amount,
};

export function Act({ slug, n, title, log }: P & { slug: string }) {
  const V = KIND[slug] ?? PageHead;
  const ref = usePlay();
  return (
    <div ref={ref} className={k.act} data-kind={KIND[slug] ? slug : "admin"} data-n={n}>
      <V n={n} title={title} log={log} />
    </div>
  );
}
