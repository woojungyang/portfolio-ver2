// Demos for the clinic case (병원 브랜드 웹사이트). Only clinic.tsx imports this file; it shows PreviewDemo (act 1 of the SEO
// story). The right side of PreviewDemo draws a search result from the head's <title> and <meta name="description">, which
// generateMetadata's title and description produce; the result's look is a drawing, not any search engine's page.
// OgMetaDemo is kept but no longer shown.
// Facts behind them (first clinic repository, read-only):
//   - every route's page.tsx starts with 'use client'; until f4954c5 / ce0f774 (9/17) only src/app/layout.tsx exported
//     metadata, so every address carried the same <head>.
//   - body lines below are the first heading line of each page's VisualSection / hero, copied from the repo.
//   - 9ed407b (9/2) og title = title; 1110587 (9/15) og title = ogTitle ?? '', alt = ogTitle + '대표 이미지';
//     73fd0cc (9/17 10:12) og title = ogTitle ?? title, alt = ogTitle ?? title + '대표 이미지'.
//   - next 15.4.6 lib/metadata/generate/meta.js: a meta tag whose content is '' is not rendered.
// The clinic name is a placeholder; per-page titles and descriptions after 9/17 are examples (the real ones live in the
// backend's meta-tag data). No doctor, address, booking link or domain appears.
import { useRef, useState } from "react";
import { Held, tap, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./clinicDemos.module.css";

/* ---------------------------------------------------------------- 1. one head for five addresses */

type Route = { path: string; file: string; body: string; title: string; desc: string; img: string };
const NAME = "성장클리닉";
const SITE = { title: NAME, desc: "성장 검사부터 상담까지, 우리 아이 성장 단계에 맞춘 진료", img: NAME };
const ROUTES: Route[] = [
  { path: "/", file: "app/page.tsx", body: "우리 아이 미래를 키우는,", title: NAME, desc: "우리 아이 미래를 키우는 성장 파트너", img: NAME },
  { path: "/introduce", file: "app/introduce/layout.tsx", body: "작은 발걸음이 큰 꿈을 키우는 곳,", title: `병원 소개 | ${NAME}`, desc: "작은 발걸음이 큰 꿈을 키우는 곳", img: "병원 소개" },
  { path: "/clinic", file: "app/clinic/layout.tsx", body: "아이 성장을 위한 맞춤 솔루션", title: `진료 안내 | ${NAME}`, desc: "아이 성장을 위한 맞춤 솔루션", img: "진료 안내" },
  { path: "/questionnaire", file: "app/questionnaire/layout.tsx", body: "우리 아이 키,", title: `저성장 셀프진단 | ${NAME}`, desc: "우리 아이 키, 체크리스트로 점검해보세요.", img: "저성장 셀프진단" },
  { path: "/event", file: "app/event/layout.tsx", body: "새로운소식과", title: `소식&이벤트 | ${NAME}`, desc: "새로운소식과 다양한 이벤트를 만나보세요", img: "소식&이벤트" },
];
const ROOT_FILE = "app/layout.tsx";

type Head = { title: string; desc: string; img: string };
const headOf = (split: boolean, r: Route): Head => (split ? r : SITE);

/** the response as lines; a line's text is its key, so only the lines that changed replay their entrance */
function html(split: boolean, r: Route) {
  const h = headOf(split, r);
  return [
    { t: "<head>" },
    { t: `  <title>${h.title}</title>`, head: 1 },
    { t: `  <meta name="description"`, head: 1 },
    { t: `        content="${h.desc}">`, head: 1 },
    { t: `  <meta property="og:title"`, head: 1 },
    { t: `        content="${h.title}">`, head: 1 },
    { t: "</head>" },
    { t: "<body>" },
    { t: `  <h4>${r.body}</h4>`, body: 1 },
  ];
}
const ALL_STATES = [false, true].flatMap((sp) => ROUTES.map((r) => ({ sp, r })));
const URL_OF = (p: string) => `https://병원-주소${p === "/" ? "" : p}`;

/* with reduced motion nothing plays: the demo rests where the script ends, every address fixed and all five seen */
const still = () => typeof window === "undefined" || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function PreviewDemo() {
  const root = useRef<HTMLDivElement>(null);
  const rest = useRef(still()).current;
  const [split, setSplit] = useState(rest);
  const [path, setPath] = useState(rest ? "/questionnaire" : "/");
  const [seen, setSeen] = useState<string[]>(rest ? ["/event", "/", "/introduce", "/clinic", "/questionnaire"] : ["/"]);
  const r = ROUTES.find((x) => x.path === path) ?? ROUTES[0];
  const h = headOf(split, r);

  const paste = (p: string) => {
    setPath(p);
    setSeen((prev) => (prev.includes(p) ? prev : [...prev, p]));
  };
  const mode = (sp: boolean) => {
    if (sp === split) return;
    setSplit(sp);
    setSeen([path]);
  };
  const results = seen.map((p) => ({ p, h: headOf(split, ROUTES.find((x) => x.path === p) ?? ROUTES[0]) }));
  const kinds = new Set(results.map((c) => c.h.title)).size;
  const count = `읽어 간 주소 ${seen.length}개, 서로 다른 제목 ${kinds}개`;
  const COUNTS = [1, 2, 3, 4, 5].flatMap((n) => [1, 2, 3, 4, 5].filter((k) => k <= n).map((k) => `읽어 간 주소 ${n}개, 서로 다른 제목 ${k}개`));

  const seg = (label: string) => root.current?.querySelector<HTMLButtonElement>(`[data-mode="${label}"]`);
  useAutoplay(root, [
    [() => { tap(seg("before"), () => { setSplit(false); setPath("/"); setSeen(["/"]); }); }, 1900],
    ["/introduce", 1500],
    ["/clinic", 1500],
    ["/questionnaire", 1500],
    ["/event", 2900],
    [() => { tap(seg("after"), () => { setSplit(true); setSeen(["/event"]); }); }, 1700],
    ["/", 1500],
    ["/introduce", 1500],
    ["/clinic", 1500],
    ["/questionnaire", 3400],
  ], { first: 1200 });

  const lines = html(split, r);
  return (
    <div className={e.demo} ref={root}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>주소마다 서버가 보낸 HTML 과, 그 head 로 만든 검색 결과</span>
        <div className={e.seg} role="group" aria-label="고치기 전과 고친 뒤">
          <button type="button" data-mode="before" aria-pressed={!split} onClick={() => mode(false)}>고치기 전</button>
          <button type="button" data-mode="after" aria-pressed={split} onClick={() => mode(true)}>고친 뒤</button>
        </div>
      </div>
      <div className={s.routes} role="group" aria-label="크롤러가 읽을 주소" data-stage="">
        {ROUTES.map((x) => (
          <button key={x.path} type="button" aria-pressed={x.path === path} onClick={() => paste(x.path)}>{x.path}</button>
        ))}
      </div>
      <div className={s.grid} data-stage="">
        <div className={s.left} data-stage="">
          <p className={s.file}>
            <span>head 를 만든 파일</span>
            <code><Held show={split ? r.file : ROOT_FILE} all={[ROOT_FILE, ...ROUTES.map((x) => x.file)]} className={s.swap} /></code>
          </p>
          <div className={s.hold}>
            {ALL_STATES.map(({ sp, r: x }) => (
              <pre key={`${sp}${x.path}`} aria-hidden="true" className={s.sizer}>{html(sp, x).map((l) => l.t).join("\n")}</pre>
            ))}
            <pre className={s.html} aria-label="HTML 응답">
              {lines.map((l, i) => (
                <span key={i + l.t} data-head={l.head} data-body={l.body}>{l.t}</span>
              ))}
            </pre>
          </div>
        </div>
        <div className={s.right} data-stage="">
          <div className={s.serp} aria-label="지금 주소의 검색 결과">
            <cite><Held show={URL_OF(path)} all={ROUTES.map((x) => URL_OF(x.path))} /></cite>
            <b><Held show={h.title} all={[SITE.title, ...ROUTES.map((x) => x.title)]} className={s.swap} /></b>
            <span><Held show={h.desc} all={[SITE.desc, ...ROUTES.map((x) => x.desc)]} className={s.swap} /></span>
          </div>
          <ol className={s.list} aria-label="지금까지 읽어 간 주소의 검색 결과 제목">
            {ROUTES.map((_, i) => {
              const c = results[i];
              return (
                <li key={i} data-on={c ? "" : undefined}>
                  {c && (
                    <span key={c.h.title + c.p} className={s.item}>
                      <b>{c.h.title}</b>
                      <i>{c.p}</i>
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
          <p className={s.count} data-one={kinds === 1 && seen.length > 1 ? "" : undefined}>
            <Held show={count} all={COUNTS} />
          </p>
        </div>
      </div>
      <p className={e.note}>
        병원 이름은 ‘{NAME}’으로 바꿨어요. body 의 문구는 각 페이지 첫 화면에 실제로 있는 문구예요. 제목과 설명은 예시이고, 실제 값은 백엔드 메타태그 데이터에 있어요. 검색 결과는 head 의 title 과 description 으로 그린 모양이에요.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- 2. the og title line, three versions */

const TITLE = NAME;
const OG = "겨울방학 성장 검사 안내";
const VERSIONS = [
  {
    label: "첫 버전",
    code: ["openGraph: {", "  title: parsingData.title,", "  images: [{", "    alt: parsingData.title", "      + '대표 이미지',", "  }],", "},"],
    hit: [1, 3, 4],
  },
  {
    label: "OG 칸 읽기",
    code: ["openGraph: {", "  title: parsingData.ogTitle ?? '',", "  images: [{", "    alt: parsingData.ogTitle", "      + '대표 이미지',", "  }],", "},"],
    hit: [1, 3, 4],
  },
  {
    label: "빈 칸 채우기",
    code: ["openGraph: {", "  title: parsingData.ogTitle", "    ?? parsingData.title,", "  images: [{", "    alt: parsingData.ogTitle", "      ?? parsingData.title", "      + '대표 이미지',", "  }],", "},"],
    hit: [1, 2, 4, 5, 6],
  },
];

function out(v: number, filled: boolean): { og: string | null; alt: string } {
  const og = filled ? OG : null;
  if (v === 0) return { og: TITLE, alt: TITLE + "대표 이미지" };
  if (v === 1) return { og: og ?? null, alt: `${og}대표 이미지` };
  return { og: og ?? TITLE, alt: og ?? TITLE + "대표 이미지" };
}
const SAYS: Record<string, string> = {
  "0e": "OG 제목 칸은 아직 읽지 않았어요. og:title 은 페이지 제목과 같아요.",
  "0f": "OG 제목을 입력해도 og:title 은 페이지 제목 그대로예요. 첫 버전은 og_title 을 쓰지 않았어요.",
  "1f": "OG 제목을 입력한 페이지는 입력한 값이 그대로 나가요.",
  "1e": "?? '' 가 빈 문자열을 넣었고, Next.js 는 content 가 빈 meta 태그를 만들지 않아요. og:title 태그가 없어지고, 이미지 설명은 null 뒤에 글자가 붙어요.",
  "2e": "비어 있으면 페이지 제목으로 채워요.",
  "2f": "+ 가 ?? 보다 먼저 계산돼요. OG 제목이 있으면 이미지 설명에 ‘대표 이미지’가 붙지 않아요.",
};

export function OgMetaDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [v, setV] = useState(0);
  const [filled, setFilled] = useState(false);
  const key = `${v}${filled ? "f" : "e"}`;
  const o = out(v, filled);
  const bad = v === 1 && !filled;
  const verBtn = (i: number) => root.current?.querySelector<HTMLButtonElement>(`[data-ver="${i}"]`);
  useAutoplay(root, [
    ["OG 제목 입력", 3400],
    ["OG 칸 읽기", 3000],
    ["OG 제목 비움", 4600],
    ["빈 칸 채우기", 3400],
    ["OG 제목 입력", 4200],
    [() => { tap(verBtn(0), () => { setV(0); setFilled(false); }); }, 3000],
  ], { first: 2400 });

  const ALTS = [TITLE + "대표 이미지", "null대표 이미지", OG + "대표 이미지", OG];
  return (
    <div className={e.demo} ref={root}>
      <div className={e.demoHead}>
        <span className={e.demoTitle}>커밋마다 HTML 에 나간 og 태그</span>
        <div className={e.seg} role="group" aria-label="커밋">
          {VERSIONS.map((x, i) => (
            <button key={x.label} type="button" data-ver={i} aria-pressed={v === i} onClick={() => setV(i)}>{x.label}</button>
          ))}
        </div>
      </div>
      <div className={s.og} data-stage="">
        <div className={s.hold}>
          {VERSIONS.map((x) => (
            <pre key={x.label} aria-hidden="true" className={s.sizer}>{x.code.join("\n")}</pre>
          ))}
          <pre className={s.html} aria-label="openGraph 코드">
            {VERSIONS[v].code.map((l, i) => (
              <span key={v + ":" + i} data-head={VERSIONS[v].hit.includes(i) ? 1 : undefined} data-hit={VERSIONS[v].hit.includes(i) ? 1 : undefined}>{l}</span>
            ))}
          </pre>
        </div>
        <div className={s.side} data-stage="">
          <div className={s.admin}>
            <small>백엔드 메타태그 데이터</small>
            <dl>
              <dt>title</dt>
              <dd>{TITLE}</dd>
              <dt>og_title</dt>
              <dd data-empty={filled ? undefined : ""}><Held show={filled ? OG : "null"} all={[OG, "null"]} /></dd>
            </dl>
            <div className={e.seg} role="group" aria-label="og_title" style={{ marginTop: 12 }}>
              <button type="button" aria-pressed={!filled} onClick={() => setFilled(false)}>OG 제목 비움</button>
              <button type="button" aria-pressed={filled} onClick={() => setFilled(true)}>OG 제목 입력</button>
            </div>
          </div>
          <div className={s.meta} aria-label="HTML 에 나간 태그">
            <div>
              <code>&lt;title&gt;</code>
              <span>{TITLE}</span>
            </div>
            <div data-gone={o.og === null ? "" : undefined}>
              <code>og:title</code>
              <span><Held show={o.og ?? "태그 없음"} all={[TITLE, OG, "태그 없음"]} className={s.swap} /></span>
            </div>
            <div data-bad={bad ? "" : undefined}>
              <code>og:image:alt</code>
              <span><Held show={o.alt} all={ALTS} className={s.swap} /></span>
            </div>
          </div>
          <p className={s.says}><Held show={SAYS[key]} all={Object.values(SAYS)} className={s.swap} /></p>
        </div>
      </div>
      <p className={e.note}>제목과 OG 제목은 예시예요. 코드는 각 커밋의 openGraph 부분에서 title 과 alt 줄만 옮겼고, 줄을 나눠 적었어요.</p>
    </div>
  );
}
