// One case page per project in the career description (경력기술서 v3.1), written like the Toss tech
// articles the Dowhat case copies: a question for the reader first, then the problem, the wrong first
// guess, the turn, the result, and what was learned. Facts come only from the career description and
// the project's own git history; code shown is quoted from the local repositories (read-only), with
// client data, people and hosts left out. Anything reconstructed says so on screen.
import { useState, type ReactNode } from "react";
import a from "../case/article.module.css";
import c from "../case/case.module.css";
import { useHead } from "../case/DocShell";
import { useReveal } from "../case/motion";
import s from "../case/story.module.css";
import e from "./episode.module.css";
import { EPISODES } from "./registry";
import { COVERS } from "./covers";
import { StampNumber, useHeroParallax, type StampSpec } from "./heroMotion";

export type Line = { t: string; m?: "del" | "add" | "hit" | "bad" };
export type Block =
  | { t: "p"; c: ReactNode }
  | { t: "h2"; c: string }
  | { t: "h3"; c: string }
  | { t: "quiz"; code: Line[]; file?: string; q: string; options: string[]; answer: number; explain: ReactNode[] }
  | { t: "code"; title: string; lines: Line[]; cap?: ReactNode; src?: string }
  | { t: "diff"; title: string; before: Line[]; after: Line[]; labels?: [string, string]; cap?: ReactNode }
  | { t: "steps"; items: [string, ReactNode][] }
  | { t: "causes"; items: ReactNode[] }
  | { t: "chat"; title: string; who: [string, string]; recon?: boolean; bubbles: { me?: boolean; text: ReactNode; note?: string }[] }
  | { t: "facts"; items: [string, string][] }
  | { t: "quote"; c: ReactNode }
  | { t: "demo"; el: ReactNode; cap?: ReactNode; wide?: boolean }
  | { t: "lessons"; items: [string, ReactNode][] }
  | { t: "evidence"; items: [string, string][] }
  /** a chapter of the episode: 1 발단, 2 전개, 3 위기, 4 결말 */
  | { t: "act"; n: 1 | 2 | 3 | 4; title: string; log?: string };

const ACT = ["", "발단", "전개", "위기", "결말"];
let EPNO = "";

export type Episode = {
  slug: string;
  company: string;
  period: string;
  name: string;
  title: [string, string];
  crew: string;
  share: string;
  stack: string[];
  intro: ReactNode[];
  blocks: Block[];
  /** what in the career description the repo does not confirm, kept off the page */
  omitted?: string[];
};

/* Three hero compositions, so the cases do not open the same way.
   stamp: the number the story turns on, set huge and cut by the hero's edge
   code: the episode's own code lines fill the field behind the title
   split: the title on one field, the moving cover on a full-bleed accent field */
const HERO: Record<string, { kind: "stamp" | "code" | "split"; stamp?: StampSpec }> = {
  clinic: { kind: "split" },
  together: { kind: "code" },
  onemove: { kind: "stamp", stamp: { from: 1, to: 0.5, decimals: 1, suffix: "px" } },
  eventplus: { kind: "code" },
  sasurea: { kind: "code" },
  fitdoc: { kind: "split" },
  biza: { kind: "stamp", stamp: { from: 0, to: 18, prefix: "10", sup: true } },
  wooteek: { kind: "stamp", stamp: { from: 0, to: 10, suffix: "px" } },
  refclone: { kind: "code" },
  waiting: { kind: "split" },
  admin: { kind: "split" },
};

function codeLines(blocks: Block[]): { t: string; hit: boolean }[] {
  const out: { t: string; hit: boolean }[] = [];
  for (const b of blocks as any[]) {
    const ls = b.t === "code" ? b.lines : b.t === "diff" ? [...b.before, ...b.after] : null;
    if (!ls) continue;
    for (const l of ls) if (l.t && l.t.trim().length > 3) out.push({ t: l.t, hit: l.m === "hit" });
    if (out.length > 60) break;
  }
  return out;
}

export const PARALLAX = { stamp: "." + e.heroStamp, code: "." + e.heroCode, text: "." + e.heroText };

const REVEAL = `main > *, .${a.steps} > li, .${a.facts} > div, .${e.causes} > li, .${e.lessons} > li, .${e.evidence} > li`;

function Fig({ children, wide, cap }: { children: ReactNode; wide?: boolean; cap?: ReactNode }) {
  return (
    <figure className={a.fig} data-wide={wide || undefined}>
      {children}
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
}

function Code({ lines, title, src }: { lines: Line[]; title: string; src?: string }) {
  return (
    <div className={e.code}>
      <p className={e.codeBar}>
        <span>{title}</span>
        {src && <em>{src}</em>}
      </p>
      <pre>
        {lines.map((l, i) => (
          <code key={i} data-m={l.m} style={{ ["--l" as string]: i }}>
            {l.t || " "}
          </code>
        ))}
      </pre>
    </div>
  );
}

function Quiz({ b }: { b: Extract<Block, { t: "quiz" }> }) {
  const [pick, setPick] = useState<number | null>(null);
  const shown = pick !== null;
  return (
    <div className={a.quiz} data-shown={shown || undefined}>
      <pre className={a.quizCode}>
        {b.file && <code className={e.quizFile}>{b.file}</code>}
        {b.code.map((l, i) => (
          <code key={i} data-bad={shown && l.m === "bad" ? 1 : undefined}>
            {l.t || " "}
          </code>
        ))}
      </pre>
      <p className={a.quizQ}>{b.q}</p>
      <div className={a.quizOpts} role="group" aria-label="보기">
        {b.options.map((o, i) => (
          <button key={o} type="button" aria-pressed={pick === i} data-right={shown && i === b.answer ? "" : undefined} onClick={() => setPick(i)}>
            <span>{i + 1}</span>
            {o}
          </button>
        ))}
      </div>
      {shown && (
        <div className={a.quizA}>
          <p>
            <b>{pick === b.answer ? "맞아요. " : ""}정답은 {b.options[b.answer]}.</b>
          </p>
          {b.explain.map((x, i) => (
            <p key={i}>{x}</p>
          ))}
        </div>
      )}
    </div>
  );
}

function Chat({ b }: { b: Extract<Block, { t: "chat" }> }) {
  return (
    <div className={a.chat}>
      <p className={a.chatTitle}>
        {b.title}
        {b.recon && <em>당시 상황을 재구성</em>}
      </p>
      {b.bubbles.map((x, i) => (
        <div key={i} className={a.bubble} data-who={x.me ? "me" : "agent"} style={{ ["--i" as string]: i }}>
          <span className={a.who}>{x.me ? b.who[0] : b.who[1]}</span>
          <div>
            <p>{x.text}</p>
            {x.note && <small>{x.note}</small>}
          </div>
        </div>
      ))}
    </div>
  );
}

function render(b: Block, i: number) {
  switch (b.t) {
    case "act":
      return (
        <div key={i} className={e.act} data-n={b.n} role="group" aria-label={`${b.n}화 ${ACT[b.n]}`}>
          <p className={e.actNo}>
            <span>EP.{EPNO}</span>
            <b>#{b.n}</b>
            <em>{ACT[b.n]}</em>
          </p>
          <h2 className={e.actTitle}>{b.title}</h2>
          {b.log && <p className={e.actLog}>{b.log}</p>}
        </div>
      );
    case "p":
      return <p key={i} className={a.p}>{b.c}</p>;
    case "h2":
      return <h2 key={i} className={a.h2}>{b.c}</h2>;
    case "h3":
      return <h3 key={i} className={a.h3}>{b.c}</h3>;
    case "quiz":
      return <Fig key={i}><Quiz b={b} /></Fig>;
    case "code":
      return <Fig key={i} cap={b.cap}><Code lines={b.lines} title={b.title} src={b.src} /></Fig>;
    case "diff":
      return (
        <Fig key={i} wide cap={b.cap}>
          <div className={e.diff}>
            <Code lines={b.before} title={b.labels?.[0] ?? "Before"} />
            <i className={e.diffArrow} aria-hidden="true">→</i>
            <Code lines={b.after} title={b.labels?.[1] ?? "After"} />
          </div>
        </Fig>
      );
    case "steps":
      return (
        <ol key={i} className={a.steps}>
          {b.items.map(([h, body]) => (
            <li key={h}><b>{h}</b> {body}</li>
          ))}
        </ol>
      );
    case "causes":
      return (
        <ul key={i} className={e.causes}>
          {b.items.map((x, j) => (
            <li key={j} style={{ ["--i" as string]: j }}>{x}</li>
          ))}
        </ul>
      );
    case "chat":
      return <Fig key={i}><Chat b={b} /></Fig>;
    case "facts":
      return (
        <dl key={i} className={a.facts}>
          {b.items.map(([k, v]) => (
            <div key={k}><dt>{v}</dt><dd>{k}</dd></div>
          ))}
        </dl>
      );
    case "quote":
      return <blockquote key={i} className={e.quote}>{b.c}</blockquote>;
    case "demo":
      return <Fig key={i} wide={b.wide} cap={b.cap}>{b.el}</Fig>;
    case "lessons":
      return (
        <ol key={i} className={e.lessons}>
          {b.items.map(([h, body], j) => (
            <li key={h}><span>{String(j + 1).padStart(2, "0")}</span><b>{h}</b><p>{body}</p></li>
          ))}
        </ol>
      );
    case "evidence":
      return (
        <ul key={i} className={e.evidence}>
          {b.items.map(([path, what]) => (
            <li key={path}><code>{path}</code><span>{what}</span></li>
          ))}
        </ul>
      );
  }
}

export default function EpisodeCase({ ep }: { ep: Episode }) {
  useHead();
  const ref = useReveal(REVEAL);
  useHeroParallax(ref as any, PARALLAX);
  const idx = EPISODES.findIndex((x) => x.slug === ep.slug);
  const prev = idx > 0 ? EPISODES[idx - 1] : null;
  const next = idx < EPISODES.length - 1 ? EPISODES[idx + 1] : null;
  const t = EPISODES[idx]?.theme;
  const themeVars = (t
    ? { "--t-bg": t.bg, "--t-ink": t.ink, "--t-sub": t.sub, "--t-accent": t.accent, "--t-on": t.onAccent }
    : {}) as React.CSSProperties;
  const Cover = COVERS[ep.slug];
  EPNO = String(idx + 1).padStart(2, "0");
  return (
    <div ref={ref} className={`${c.root} ${s.page} ${a.article}`} style={themeVars} data-ep={ep.slug}>
      <header className={`${a.top} ${e.topThemed}`}>
        <i className={a.progress} aria-hidden="true" />
        <a className={e.word} href="/">
          양우정<span>프론트엔드 개발자</span>
        </a>
        <nav>
          <a href="/case">전체 사례</a>
          <a className={a.cta} href="/">포트폴리오</a>
        </nav>
      </header>

      <div className={e.hero} data-hero={HERO[ep.slug]?.kind}>
        {HERO[ep.slug]?.kind === "code" && (
          <pre className={e.heroCode} aria-hidden="true">
            {codeLines(ep.blocks).map((l, i) => (
              <span key={i} data-hit={l.hit || undefined}>{l.t}{"\n"}</span>
            ))}
          </pre>
        )}
        {HERO[ep.slug]?.stamp && <StampNumber className={e.heroStamp} spec={HERO[ep.slug]!.stamp!} />}
        <div className={e.heroIn}>
          <div className={e.heroText}>
            <p className={e.heroCo}><span className={e.heroEp}>EP.{EPNO}</span>{ep.company} · {ep.name} · {ep.period}</p>
            <h1 className={e.heroTitle}>
              <span>{ep.title[0]}</span> <span>{ep.title[1]}</span>
            </h1>
          </div>
          {Cover && <div className={e.heroArt}><Cover /></div>}
        </div>
      </div>

      <main className={a.col}>
        <div className={e.meta}>
          <div><span>투입</span><b>{ep.crew}</b></div>
          <div><span>기여도</span><b>{ep.share}</b></div>
          <div><span>스택</span><b>{ep.stack.join(" · ")}</b></div>
        </div>
        <div className={a.intro}>
          {ep.intro.map((x, i) => <p key={i}>{x}</p>)}
        </div>
        {ep.blocks.map(render)}
      </main>

      <nav className={e.pager} aria-label="다른 사례">
        {prev ? (
          <a href={`/case/${prev.slug}`}><span>지난 화 · EP.{String(idx).padStart(2, "0")}</span><b>{prev.name}</b></a>
        ) : <i />}
        {next ? (
          <a href={`/case/${next.slug}`} data-next=""><span>다음 화 예고 · EP.{String(idx + 2).padStart(2, "0")}</span><b>{next.name}</b><small>{next.line}</small></a>
        ) : <i />}
      </nav>
      <footer className={a.foot}>
        <p>© 2026 양우정. 이 페이지의 글과 화면은 허락 없이 복제 · 학습에 쓸 수 없습니다. 코드는 해당 프로젝트 저장소에서 인용했고, 고객 데이터 · 인물 · 서버 주소는 뺐습니다.</p>
      </footer>
    </div>
  );
}
