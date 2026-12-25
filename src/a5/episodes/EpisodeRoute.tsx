// /case/:slug → one episode page; /case → the list of every case, in career-description order.
import { useParams } from "react-router-dom";
import a from "../case/article.module.css";
import c from "../case/case.module.css";
import { useHead } from "../case/DocShell";
import { useReveal } from "../case/motion";
import s from "../case/story.module.css";
import EpisodeCase, { type Episode } from "./EpisodeCase";
import e from "./episode.module.css";
import x from "./index.module.css";
import { EPISODES } from "./registry";
import { COVERS } from "./covers";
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

const BY_SLUG: Record<string, Episode> = { clinic, together, eventplus, onemove, biza, fitdoc, sasurea, wooteek, refclone, booking, waiting, admin };

export function EpisodeRoute() {
  const { slug = "" } = useParams();
  const ep = BY_SLUG[slug];
  if (!ep) return <CaseIndex />;
  return <EpisodeCase key={ep.slug} ep={ep} />;
}

export function CaseIndex() {
  useHead();
  const ref = useReveal(`.${x.grid} > a`);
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
          병원 웹사이트부터 호텔 예약, 디자인 시스템까지 열두 프로젝트에서 막혔던 문제를 그때의 diff 로 다시 풀었어요. 같은 메시지로 네 번 커밋한 선택박스, 값이 0 이라 나흘 동안 숨어 있던 조건식도 여기 있어요. 제 작업 과정에 직접 만들어 붙인 AI 스킬 이야기도 한 편 실었어요.
        </p>
        <div className={x.grid}>
          {EPISODES.map((m, i) => {
            const Cover = COVERS[m.slug];
            const t = m.theme;
            return (
              <a
                key={m.slug}
                href={`/case/${m.slug}`}
                className={x.tile}
                data-big={i === 0 || undefined}
                style={{ ["--t-bg" as string]: t.bg, ["--t-ink" as string]: t.ink, ["--t-sub" as string]: t.sub, ["--t-accent" as string]: t.accent, ["--t-on" as string]: t.onAccent, ["--i" as string]: i }}
              >
                <div className={x.text}>
                  <small>{m.company} · {m.period}</small>
                  <b>{m.name}</b>
                  <p>{m.line}</p>
                  <span className={x.go}>읽기 <i aria-hidden="true">→</i></span>
                </div>
                <div className={x.art} aria-hidden="true">
                  {Cover ? <Cover /> : <div className={x.ds}><i /><i /><i /><i /><i /><i /></div>}
                </div>
              </a>
            );
          })}
        </div>
      </main>
      <footer className={a.foot}>
        <p>© 2026 양우정. 이 페이지의 글과 화면은 허락 없이 복제 · 학습에 쓸 수 없습니다.</p>
      </footer>
    </div>
  );
}
