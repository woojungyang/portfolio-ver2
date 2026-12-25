// Navigation shared by the Dowhat hub and its chapters: the breadcrumb in a chapter's hero, the four chapter
// cards, and the prev/next pager every case page ends with.
import e from "./episode.module.css";
import h from "./hub.module.css";
import { CHAPTERS, EPISODES, caseHref, type EpisodeMeta } from "./registry";

const HUB = EPISODES.find((m) => m.slug === "dowhat")!;

const themeVars = (m: EpisodeMeta) =>
  ({ "--t-bg": m.theme.bg, "--t-ink": m.theme.ink, "--t-sub": m.theme.sub, "--t-accent": m.theme.accent, "--t-on": m.theme.onAccent }) as React.CSSProperties;

/** First line of a chapter's hero: where it sits, with the way back to the hub. */
export function Crumb({ name, period }: { name: string; period: string }) {
  return (
    <>
      <a className={h.crumb} href={caseHref(HUB.slug)}>{HUB.company} · {HUB.name}</a>
      <span className={h.crumbSep} aria-hidden="true">›</span>
      {name} · {period}
    </>
  );
}

/** The four chapters as cards, each in its own colours with the number its story turns on. */
export function ChapterStrip({ current }: { current?: string }) {
  return (
    <nav className={h.chapters} aria-label="두왓의 네 장">
      {CHAPTERS.map((m, i) => (
        <a key={m.slug} className={h.chapter} href={caseHref(m.slug)} style={themeVars(m)} aria-current={m.slug === current ? "page" : undefined}>
          <small>{i + 1}장 · {m.name}{m.slug === current ? " · 지금 읽는 장" : ""}</small>
          {m.stat && (
            <>
              <b>{m.stat[0]}</b>
              <em>{m.stat[1]}</em>
            </>
          )}
          <p>{m.line}</p>
          <span className={h.chapterGo}>읽기 <i aria-hidden="true">→</i></span>
        </a>
      ))}
    </nav>
  );
}

/** Foot of a chapter page: the other chapters and the way back to the hub. */
export function ChapterFoot({ current }: { current: string }) {
  return (
    <div className={h.foot} role="region" aria-label="두왓의 다른 장">
      <div className={h.footHead}>
        <h2>이 글은 두왓에서 한 일의 한 장이에요</h2>
        <a href={caseHref(HUB.slug)}>호텔 운영 솔루션 전체 보기 <i aria-hidden="true">→</i></a>
      </div>
      <ChapterStrip current={current} />
    </div>
  );
}

/** Prev / next in reading order: hub, its chapters, then the other cases. */
export function CasePager({ slug }: { slug: string }) {
  const idx = EPISODES.findIndex((x) => x.slug === slug);
  const cur = EPISODES[idx];
  const prev = idx > 0 ? EPISODES[idx - 1] : null;
  const next = idx >= 0 && idx < EPISODES.length - 1 ? EPISODES[idx + 1] : null;
  const prevLabel = !prev ? "" : prev.slug === HUB.slug ? "두왓 전체 보기" : prev.parent && cur?.parent ? "이전 장" : "이전 사례";
  const nextLabel = !next ? "" : next.parent ? (cur?.slug === HUB.slug ? "1장부터 읽기" : "다음 장") : "다음 사례";
  return (
    <nav className={e.pager} aria-label="다른 사례">
      {prev ? (
        <a href={caseHref(prev.slug)}><span>{prevLabel}</span><b>{prev.name}</b></a>
      ) : <i />}
      {next ? (
        <a href={caseHref(next.slug)} data-next=""><span>{nextLabel}</span><b>{next.name}</b></a>
      ) : <i />}
    </nav>
  );
}
