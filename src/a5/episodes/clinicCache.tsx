// CacheDemo for the clinic case (병원 브랜드 웹사이트), act 3. Only clinic.tsx imports this file.
// One address (/clinic) in time order: the backend's meta-tag values, the <head> the server keeps in its cache, and the
// card a messenger makes from the head it was sent. Facts (first clinic repository, read-only):
//   - src/lib/getGenerateMetaTag.ts (f4954c5, 73fd0cc): fetch(`${API}/meta-tags/${pageName}`, { next: { revalidate: 60 } });
//     og title = ogTitle ?? title, og description = ogDescription ?? description; a response that is not ok, a failed
//     request or a zod parse error all end in catch, which returns {}.
//   - src/app/clinic/layout.tsx only returns that helper's result; with {} the page keeps src/app/layout.tsx's values.
//     src/model/metadata.ts: og_title and og_description are nullable, title and description are required.
//   - no route calls cookies() or headers() or sets a dynamic segment config, so /clinic is prerendered and its
//     revalidate is the fetch's 60 (patch-fetch.js 365-387 lowers the route's revalidate to the fetch's).
//   - next 15.4.6 (the repository's node_modules/next): server/response-cache/index.js 68-86 answers a stale page from the
//     cache first and renders it again after; server/lib/patch-fetch.js 588-613 makes that re-render wait for a fresh fetch
//     when the cached fetch is stale (isRevalidate && isStale), and 462 stores only a 200; incremental-cache/index.js
//     109-118 makes a page stale 60 s after it was stored. So the first request after 60 s still gets the card in the
//     cache, and the requests after the re-render get the new one. The two caches (page and fetch) are drawn as one.
// Time moves 40 s per press. Card text is made up for the demo; the site-wide card stands for whatever the root layout
// gives. What a messenger does with a card it has already fetched is outside the repository and is not drawn.
import { useRef, useState } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import c from "./clinicCache.module.css";

const PATH = "/clinic";
const URL_TEXT = `https://병원-주소${PATH}`;
const TITLE = "진료 안내";
const DESCS = ["진료 과목과 시간을 안내해요.", "토요일 진료를 시작했어요."];
const OG_TITLE = "진료 안내 한눈에 보기";
const COMMON = { title: "사이트 이름", desc: "사이트 공통 설명" };
const EMPTY = "비어 있음";
const STEP_S = 40;
const REVALIDATE = 60;
const SCALE = 90; // the gauge runs from 0 to 90 s, with the 60 s line at two thirds

type Back = { desc: number; og: boolean; fail: boolean };
type Head = { title: string; desc: string; tFrom: string; dFrom: string; common: boolean };
type Say = "start" | "edit" | "fail" | "back" | "time" | "hit" | "hitNew" | "stale" | "staleFail";
type St = { back: Back; src: Back; cache: Head; at: number; now: number; shown: Head | null; got: number; age: number; say: Say; n: number; v: number };
type Act = "paste" | "tick" | "desc" | "og" | "fail" | "reset";

const ROOT = "루트 레이아웃";
/** the head getGenerateMetaTag and the layouts make from the backend's values; on failure the root layout's values stay */
const make = (b: Back): Head =>
  b.fail
    ? { title: COMMON.title, desc: COMMON.desc, tFrom: ROOT, dFrom: ROOT, common: true }
    : { title: b.og ? OG_TITLE : TITLE, tFrom: b.og ? "og_title" : "title", desc: DESCS[b.desc], dFrom: "description", common: false };
const same = (a: Head, b: Head) => a.title === b.title && a.desc === b.desc;

const START: Back = { desc: 0, og: true, fail: false };
const init = (): St => ({ back: START, src: START, cache: make(START), at: 0, now: 0, shown: null, got: 0, age: 0, say: "start", n: 0, v: 0 });

function step(s: St, a: Act): St {
  switch (a) {
    case "reset":
      return init();
    case "tick":
      return { ...s, now: s.now + STEP_S, say: "time" };
    case "desc":
      return { ...s, back: { ...s.back, desc: s.back.desc ? 0 : 1 }, say: "edit" };
    case "og":
      return { ...s, back: { ...s.back, og: !s.back.og }, say: "edit" };
    case "fail":
      return { ...s, back: { ...s.back, fail: !s.back.fail }, say: s.back.fail ? "back" : "fail" };
    case "paste": {
      const age = s.now - s.at;
      const sent = { shown: s.cache, got: s.now, age, n: s.n + 1 };
      // a stale head is still what this request gets; the server makes the head again after it
      if (age > REVALIDATE) return { ...s, ...sent, cache: make(s.back), src: s.back, at: s.now, v: s.v + 1, say: s.back.fail ? "staleFail" : "stale" };
      return { ...s, ...sent, say: s.shown && !same(s.shown, s.cache) ? "hitNew" : "hit" };
    }
  }
}

const hit = (age: number) => `캐시에 담은 지 ${age}초예요. 60초가 지나지 않아 캐시에 있는 head 를 그대로 보냈어요.`;
const SAYS: Record<Exclude<Say, "hit">, string> = {
  start: "주소를 붙이면 서버는 캐시에 담아 둔 head 를 보내고, 메신저는 그 head 의 og 태그로 카드를 만들어요.",
  edit: "백엔드 값만 바뀌었어요. 서버 캐시에 담긴 head 는 그대로예요.",
  fail: "이제 백엔드 요청이 실패해요. 서버 캐시에 담긴 head 는 그대로예요.",
  back: "백엔드가 다시 응답해요. 서버 캐시에 담긴 head 는 그대로예요.",
  time: "시간만 지났어요. 서버는 시간이 지났다고 head 를 다시 만들지 않고, 요청이 들어와야 다시 만들어요.",
  hitNew: "앞 요청 뒤에 다시 만든 head 가 캐시에 있어서, 이 요청부터 바뀐 카드를 받았어요.",
  stale: "담은 지 60초가 지난 뒤 처음 들어온 요청이라 캐시에 있던 head 를 보냈어요. 서버는 그 뒤에 백엔드에서 새 값을 받아 head 를 다시 만들어 캐시에 담았어요.",
  staleFail: "담은 지 60초가 지난 뒤 처음 들어온 요청이라 캐시에 있던 head 를 보냈어요. 다시 만들 때는 백엔드 요청이 실패해 헬퍼가 빈 객체를 돌려줘서, 캐시에 사이트 공통 카드가 담겼어요.",
};
const ALL_SAYS = [...Object.values(SAYS), hit(0), hit(STEP_S)];

// what plays: edit the description, then the og title, then make the backend fail; each change shows up only on the
// second request after the cache has passed 60 s
const SCRIPT: [Act, number][] = [
  ["paste", 2200],
  ["desc", 2200],
  ["tick", 1500],
  ["paste", 3000],
  ["tick", 1500],
  ["paste", 4200],
  ["paste", 3400],
  ["og", 2200],
  ["tick", 1000],
  ["tick", 1500],
  ["paste", 3800],
  ["paste", 3400],
  ["fail", 2200],
  ["tick", 1000],
  ["tick", 1500],
  ["paste", 4600],
  ["paste", 4200],
  ["reset", 1600],
];
const still = () => typeof window === "undefined" || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** with reduced motion the demo opens on the scene the script ends with (before it starts over) */
const last = () => SCRIPT.slice(0, -1).reduce((s, [a]) => step(s, a), init());

const TITLES = [OG_TITLE, TITLE, COMMON.title];
const DESC_ALL = [...DESCS, COMMON.desc];
const FROMS = ["og_title 값", "title 값", "description 값", `${ROOT} 값`];

export function CacheDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [s, setS] = useState<St>(() => (still() ? last() : init()));
  const act = (a: Act) => setS((p) => step(p, a));
  useAutoplay(root, SCRIPT.map(([a, ms]) => [`[data-act="${a}"]`, ms]), { first: 1400 });

  const age = s.now - s.at;
  const over = age > REVALIDATE;
  const diff = (k: keyof Back) => (!s.back.fail && s.back[k] !== s.src[k]) || undefined;
  const say = s.say === "hit" ? hit(s.age) : SAYS[s.say];
  const card = s.shown;

  return (
    <div className={`${e.demo} ${c.root}`} ref={root}>
      <div className={`${e.demoHead} ${c.head}`}>
        <span className={e.demoTitle}>{PATH} 의 카드가 바뀌는 순서</span>
        <button type="button" className={c.reset} data-act="reset" onClick={() => act("reset")}>처음부터</button>
      </div>

      <div className={c.cols} data-stage="">
        {/* the backend's meta-tag row for this page */}
        <div role="group" className={`${c.col} ${c.back}`} data-fail={s.back.fail || undefined} aria-label="백엔드 메타태그 값">
          <div className={c.colHead}>
            <span>백엔드 메타태그 값</span>
            <span className={c.status} data-bad={s.back.fail || undefined}>
              <Held show={s.back.fail ? "응답 실패" : "응답 정상"} all={["응답 정상", "응답 실패"]} className={c.swap} />
            </span>
          </div>
          <dl className={c.rows}>
            <dt>title</dt>
            <dd>{TITLE}</dd>
            <dt>description</dt>
            <dd data-diff={diff("desc")}><Held show={DESCS[s.back.desc]} all={DESCS} className={c.swap} /></dd>
            <dt>og_title</dt>
            <dd data-diff={diff("og")} data-empty={!s.back.og || undefined}><Held show={s.back.og ? OG_TITLE : EMPTY} all={[OG_TITLE, EMPTY]} className={c.swap} /></dd>
            <dt>og_description</dt>
            <dd data-empty="">{EMPTY}</dd>
          </dl>
          <div className={c.btns} role="group" aria-label="백엔드 값 고치기">
            <button type="button" data-act="desc" aria-pressed={s.back.desc === 1} onClick={() => act("desc")}>설명 고치기</button>
            <button type="button" data-act="og" aria-pressed={!s.back.og} onClick={() => act("og")}>OG 제목 비우기</button>
            <button type="button" data-act="fail" data-bad="" aria-pressed={s.back.fail} onClick={() => act("fail")}>백엔드 오류</button>
          </div>
        </div>

        {/* the head the server keeps, and how long it has kept it */}
        <div role="group" className={`${c.col} ${c.cache}`} aria-label="서버 캐시">
          <div className={c.colHead}>
            <span>서버 캐시</span>
            <span className={c.at}>{s.at}초에 담음</span>
          </div>
          <div className={c.kept}>
            <dl className={c.rows} key={s.v} data-fresh={s.v > 0 || undefined}>
              <dt>og:title</dt>
              <dd>
                <Held show={s.cache.title} all={TITLES} />
                <small><Held show={`${s.cache.tFrom} 값`} all={FROMS} /></small>
              </dd>
              <dt>og:description</dt>
              <dd>
                <Held show={s.cache.desc} all={DESC_ALL} />
                <small><Held show={`${s.cache.dFrom} 값`} all={FROMS} /></small>
              </dd>
            </dl>
            <div className={c.gauge} data-over={over || undefined} aria-label={`캐시에 담은 지 ${age}초`}>
              <p className={c.gaugeHead}>
                <span>담은 지 <b>{age}초</b></span>
                <em aria-hidden={!over || undefined}>60초 지남</em>
              </p>
              <div className={c.track} aria-hidden="true">
                <i className={c.fill} style={{ transform: `scaleX(${Math.min(age, SCALE) / SCALE})` }} />
                <i className={c.line} />
              </div>
              <p className={c.ticks} aria-hidden="true">
                <span>0</span>
                <span className={c.tick60}>60초</span>
              </p>
            </div>
          </div>
          <div className={c.foot}>
            <button type="button" className={c.time} data-act="tick" onClick={() => act("tick")}>{STEP_S}초 보내기</button>
            <span className={c.now}>지금 {s.now}초</span>
          </div>
        </div>

        {/* the messenger: the address sent, and the card made from the head that came back */}
        <div role="group" className={`${c.col} ${c.msg}`} aria-label="메신저">
          <div className={c.colHead}>
            <span>메신저</span>
          </div>
          <div className={c.chat}>
            <p className={c.sent} key={"b" + s.n} data-on={card ? "" : undefined} aria-hidden={!card || undefined}>
              <time>{s.got}초</time>
              <span className={c.bubble}>{URL_TEXT}</span>
            </p>
            <div className={c.card} key={"c" + s.n} data-on={card ? "" : undefined} data-common={card?.common || undefined}>
              <div className={c.cardImg}>
                <Held show={card?.common ? "공통 이미지" : "페이지 이미지"} all={["페이지 이미지", "공통 이미지"]} />
              </div>
              <div className={c.cardBody}>
                <b><Held show={(card ?? s.cache).title} all={TITLES} /></b>
                <span><Held show={(card ?? s.cache).desc} all={DESC_ALL} /></span>
                <small>병원-주소</small>
              </div>
              {!card && <p className={c.none}>아직 붙인 주소가 없어요</p>}
            </div>
          </div>
          <div className={c.foot} data-end="">
            <button type="button" className={c.paste} data-act="paste" onClick={() => act("paste")}>주소 붙이기</button>
          </div>
        </div>
      </div>

      <p className={c.say} aria-live="polite">
        <Held show={say} all={ALL_SAYS} className={c.swap} />
      </p>
    </div>
  );
}
