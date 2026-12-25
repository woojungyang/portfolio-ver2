// /case → the list of every case. /case/:slug → one case page. /case/dowhat/:slug → a chapter of the Dowhat hub.
// A chapter opened at its old address (/case/admin) is sent on to /case/dowhat/admin.
import { Navigate, useLocation, useParams } from "react-router-dom";
import a from "../case/article.module.css";
import c from "../case/case.module.css";
import { useHead } from "../case/DocShell";
import { useReveal } from "../case/motion";
import s from "../case/story.module.css";
import EpisodeCase, { type Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import x from "./index.module.css";
import { EPISODES, TOP, caseHref, type EpisodeMeta } from "./registry";
import { COVERS } from "./covers";
import { ChapterStrip } from "./dowhatNav";
import { biza } from "./biza";
import { clinic } from "./clinic";
import { eventplus } from "./eventplus";
import { fitdoc } from "./fitdoc";
import { onemove } from "./onemove";
import { sasurea } from "./sasurea";
import { together } from "./together";
import { wooteek } from "./wooteek";
import { refclone } from "./refclone";
import { booking } from "./booking";
import { waiting } from "./waiting";
import { admin } from "./admin";
import { dowhat } from "./dowhat";

// The design-system chapter (/case/dowhat/design-system) is its own page component, routed in index.js.
const BY_SLUG: Record<string, Episode> = { dowhat, clinic, together, eventplus, onemove, biza, fitdoc, sasurea, wooteek, refclone, booking, waiting, admin };

const themeVars = (m: EpisodeMeta) =>
  ({ "--t-bg": m.theme.bg, "--t-ink": m.theme.ink, "--t-sub": m.theme.sub, "--t-accent": m.theme.accent, "--t-on": m.theme.onAccent }) as React.CSSProperties;

export function EpisodeRoute() {
  const { slug = "" } = useParams();
  const { pathname } = useLocation();
  const meta = EPISODES.find((m) => m.slug === slug);
  if (!meta) return pathname.startsWith("/case/dowhat/") ? <Navigate replace to="/case/dowhat" /> : <CaseIndex />;
  const href = caseHref(slug);
  if (pathname.replace(/\/+$/, "") !== href) return <Navigate replace to={href} />;
  const ep = BY_SLUG[slug];
  if (!ep) return <CaseIndex />;
  return <EpisodeCase key={ep.slug} ep={ep} />;
}

function Tile({ m, i }: { m: EpisodeMeta; i: number }) {
  const Cover = COVERS[m.slug];
  return (
    <a href={caseHref(m.slug)} className={x.tile} style={{ ...themeVars(m), ["--i" as string]: i }}>
      <div className={x.text}>
        <small>{m.company} · {m.period}</small>
        <b>{m.name}</b>
        <p>{m.line}</p>
        <span className={x.go}>읽기 <i aria-hidden="true">→</i></span>
      </div>
      <div className={x.art} aria-hidden="true">
        {Cover && <Cover />}
      </div>
    </a>
  );
}

/** Dowhat: the hub as one field, with its four chapters inside it. */
function HubBlock({ m }: { m: EpisodeMeta }) {
  const Cover = COVERS[m.slug];
  return (
    <div className={x.hub} style={themeVars(m)} role="region" aria-label={`${m.company} ${m.name}`}>
      <a className={x.hubHead} href={caseHref(m.slug)}>
        <div className={x.text}>
          <small>{m.company} · {m.period}</small>
          <b>{m.name}</b>
          <p>{m.line}</p>
          <span className={x.go}>전체 보기 <i aria-hidden="true">→</i></span>
        </div>
        <div className={x.art} aria-hidden="true">
          {Cover && <Cover />}
        </div>
      </a>
      <p className={x.hubNote}>이 안의 네 장</p>
      <ChapterStrip />
    </div>
  );
}

export function CaseIndex() {
  useHead();
  const ref = useReveal(`.${x.grid} > *`);
  return (
    <div ref={ref} className={`${c.root} ${s.page} ${a.article} ${x.page}`}>
      <header className={`${a.top} ${x.top}`}>
        <i className={a.progress} aria-hidden="true" />
        <a className={e.word} href="/">
          양우정<span>프론트엔드 개발자</span>
        </a>
        <nav>
          <a className={a.cta} href="/">포트폴리오</a>
        </nav>
      </header>
      <main className={x.main}>
        <h1 className={x.h1}>
          <span>fix 커밋으로 다시 읽은</span> <span>프론트엔드 4년</span>
        </h1>
        <p className={x.lead}>
          병원 웹사이트부터 호텔 운영 솔루션까지 아홉 프로젝트에서 막혔던 문제를 그때의 diff 로 다시 풀었어요. 호텔 솔루션은 한 회사에서 한 일이라 한 묶음으로 두고 그 안에 네 장을 넣었어요. 같은 메시지로 네 번 커밋한 선택박스, 값이 0 이라 나흘 동안 숨어 있던 조건식도 여기 있어요. 제 작업 과정에 직접 만들어 붙인 AI 스킬 이야기도 한 편 실었어요.
        </p>
        <div className={x.grid}>
          {TOP.map((m, i) => (m.slug === "dowhat" ? <HubBlock key={m.slug} m={m} /> : <Tile key={m.slug} m={m} i={i} />))}
        </div>
      </main>
      <footer className={a.foot}>
        <p>© 2026 양우정. 이 페이지의 글과 화면은 허락 없이 복제 · 학습에 쓸 수 없습니다.</p>
      </footer>
    </div>
  );
}
