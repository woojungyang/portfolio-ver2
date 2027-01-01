// FitDoc demo: fit-doc-client utilities/video.js (videoConvert) run as written on the HTML CKEditor 5 saves for a media
// embed. Three URLs go in; every value shown is computed here by the same expressions the app uses (OEMBED_REGEX, the
// url="…" match, the youtube and /watch?v= test, then videoConvert itself). The player on the right is drawn, in the
// app's iframe proportion (330 × 400): the demo makes no request to YouTube.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useAutoplay } from "../case/motion";
import d from "./demos.module.css";
import s from "./fitdocVideo.module.css";

// constant/linkConstant.js
const OEMBED_REGEX = /<oembed[^>]*>/g;
// utilities/video.js, as written apart from declaring the loop variable (the original assigns an undeclared `i`)
function videoConvert(converUrlArr: string[], content: string) {
  let convertContent = content;
  const oembedRegex = /<oembed[^>]*>/;

  for (let i = 0; i < converUrlArr.length; i++) {
    let oembedUrl = converUrlArr[i].match(/url="([^"]*)"/)![1];
    if (oembedUrl.includes("youtube") && oembedUrl.includes("/watch?v=")) {
      oembedUrl = oembedUrl.replace("/watch?v=", "/embed/");
    }

    const iframeElement = `<iframe src="${oembedUrl}" frameborder="0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    convertContent = convertContent.replace(oembedRegex, iframeElement);
  }
  return convertContent;
}

type Case = { k: string; url: string; plays: boolean; why: string };
const CASES: Case[] = [
  { k: "watch 주소", url: "https://www.youtube.com/watch?v=VIDEO_ID", plays: true, why: "/embed/ 주소로 바뀌어 iframe 안에서 재생돼요." },
  { k: "embed 주소", url: "https://www.youtube.com/embed/VIDEO_ID", plays: true, why: "처음부터 /embed/ 주소라 그대로 들어가고, 재생돼요." },
  { k: "youtu.be 주소", url: "https://youtu.be/VIDEO_ID", plays: false, why: "‘youtube’ 라는 글자가 없어 바뀌지 않아요. 이 주소는 watch 페이지로 넘어가고, 유튜브는 watch 페이지를 iframe 에 띄우지 않아서 영상 칸이 비어요." },
];

/** the text with its first `part` wrapped, so the piece that decides the result stands out */
function mark(text: string, part: string, bad?: boolean): ReactNode {
  const at = text.indexOf(part);
  if (at < 0) return text;
  return <>{text.slice(0, at)}<em data-bad={bad || undefined}>{part}</em>{text.slice(at + part.length)}</>;
}

function run(c: Case) {
  const saved = `<figure class="media"><oembed url="${c.url}"></oembed></figure>`;
  const found = saved.match(OEMBED_REGEX)!;
  const url = found[0].match(/url="([^"]*)"/)![1];
  const swap = url.includes("youtube") && url.includes("/watch?v=");
  const out = videoConvert(found, saved);
  const src = out.match(/src="([^"]*)"/)![1];
  return { saved, tag: found[0], url, swap, out, src };
}

const at = (i: number) => ({ "--i": i }) as CSSProperties;

function Steps({ c, on }: { c: Case; on: boolean }) {
  const r = run(c);
  return (
    <ol className={s.steps} data-on={on || undefined} aria-hidden={!on || undefined}>
      <li style={at(0)}><small>에디터가 저장한 HTML</small><code>{mark(r.saved, r.tag)}</code></li>
      <li style={at(1)}><small>oembed 태그의 url</small><code>{c.plays ? r.url : mark(r.url, "youtu.be", true)}</code></li>
      <li style={at(2)}>
        <small>youtube 와 /watch?v= 가 둘 다 있나</small>
        <code>{r.swap ? <>있어요. <em>/watch?v=</em> 를 <em>/embed/</em> 로 바꿔요</> : "없어요. 주소를 그대로 둬요"}</code>
      </li>
      <li style={at(3)}><small>WebView 에 들어가는 HTML</small><code>{mark(r.out, r.src, !c.plays)}</code></li>
    </ol>
  );
}

export function VideoConvertDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [n, setN] = useState(0);
  useAutoplay(root, [
    [`[data-c="${CASES[1].k}"]`, 4200],
    [`[data-c="${CASES[2].k}"]`, 5600],
    [`[data-c="${CASES[0].k}"]`, 4200],
  ], { first: 2600 });

  const pick = (i: number) => { setCur(i); setN((x) => x + 1); };
  const c = CASES[cur];
  const src = run(c).src;

  return (
    <div className={`${d.fs} ${s.vc}`} ref={root} data-stage="">
      <p className={s.hint}>에디터가 저장한 영상 HTML 을 앱의 videoConvert 에 넣었어요. 주소를 바꾸면 함수가 실제로 다시 돌아요.</p>
      <div className={s.pick} role="group" aria-label="에디터에 넣은 유튜브 주소">
        {CASES.map((x, i) => (
          <button key={x.k} type="button" data-c={x.k} aria-pressed={i === cur} onClick={() => pick(i)}>{x.k}</button>
        ))}
      </div>
      <div className={s.grid}>
        {/* all three runs are laid out in one cell, two of them hidden: the box keeps the height of the longest */}
        <div className={`${d.hold} ${s.runs}`} key={n}>
          {CASES.map((x, i) => <Steps key={x.k} c={x} on={i === cur} />)}
        </div>
        {/* a div and a p, not figure and figcaption: the article styles every figcaption inside a case figure (centred, auto margins) */}
        <div className={s.player}>
          <div className={s.frame} data-plays={c.plays || undefined} key={c.k}>
            {c.plays ? <><span className={s.video}><i /></span><small>{src.replace("https://www.", "")}</small></> : <small>빈 iframe</small>}
          </div>
          <p className={`${s.why} ${d.hold}`} aria-live="polite">
            {CASES.map((x) => <span key={x.k} aria-hidden="true" style={{ visibility: "hidden" }}>{x.why}</span>)}
            <span><span key={c.k} className={d.tx}>{c.why}</span></span>
          </p>
        </div>
      </div>
      <p className={s.credit}>함수는 utilities/video.js 그대로 옮겨 돌렸어요. 플레이어는 앱의 iframe 비율(330 × 400)로 그린 그림이고, 유튜브에 연결하지 않아요.</p>
    </div>
  );
}
