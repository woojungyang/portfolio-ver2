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
import { biza } from "./biza";
import { clinic } from "./clinic";
import { eventplus } from "./eventplus";
import { fitdoc } from "./fitdoc";
import { onemove } from "./onemove";
import { sasurea } from "./sasurea";
import { together } from "./together";

const BY_SLUG: Record<string, Episode> = { clinic, together, eventplus, onemove, biza, fitdoc, sasurea };

export function EpisodeRoute() {
  const { slug = "" } = useParams();
  const ep = BY_SLUG[slug];
  if (!ep) return <CaseIndex />;
  return <EpisodeCase key={ep.slug} ep={ep} />;
}

export function CaseIndex() {
  useHead();
  const ref = useReveal(`main > *, .${x.list} > li`);
  return (
    <div ref={ref} className={`${c.root} ${s.page} ${a.article}`}>
      <header className={a.top}>
        <i className={a.progress} aria-hidden="true" />
        <a className={a.logo} href="/">
          <i />
          양우정 · 사례
        </a>
        <nav>
          <a className={a.cta} href="/">포트폴리오</a>
        </nav>
      </header>
      <main className={a.col}>
        <p className={e.kicker}>경력기술서의 프로젝트마다 한 편씩</p>
        <h1 className={a.title}>
          <span>무엇을 만들었는지보다,</span> <span>무엇이 막혔고 어떻게 풀었는지</span>
        </h1>
        <p className={a.byline}>양우정 · 프론트엔드 · 2022.01 –</p>
        <div className={a.intro}>
          <p>
            경력기술서에 한 줄로 적은 “기술적 난관”을, 그때의 코드와 함께 다시 썼습니다. 코드는 각 프로젝트 저장소에서 그대로 인용했고, 고객 데이터 ·
            인물 · 서버 주소는 뺐어요. 재구성한 장면은 화면에 그렇게 표시했습니다.
          </p>
        </div>
        <ol className={x.list}>
          {EPISODES.map((m, i) => (
            <li key={m.slug} style={{ ["--i" as string]: i }}>
              <a href={`/case/${m.slug}`}>
                <span className={x.no}>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <small>{m.company} · {m.period}</small>
                  <b>{m.name}</b>
                  <p>“{m.line}”</p>
                </div>
                <i aria-hidden="true">→</i>
              </a>
            </li>
          ))}
        </ol>
      </main>
      <footer className={a.foot}>
        <p>© 2026 양우정. 이 페이지의 글과 화면은 허락 없이 복제 · 학습에 쓸 수 없습니다.</p>
      </footer>
    </div>
  );
}
