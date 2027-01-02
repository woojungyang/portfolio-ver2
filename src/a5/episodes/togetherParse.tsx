// 같이운동, act 1: one trainer in the trainer list response, and the line where a wrong franchise field is caught,
// before and after the types became zod schemas. Read from together-training-reservation-admin-client (read-only):
//   before  2505866 (the commit right before 578a497)
//           src/hooks/query/useInfiniteFranchiseTrainersQuery.ts returns useAPIInfiniteQuery(`/api/v1/trainers`, …) with
//           TResData = any, so the page gets the response objects themselves; no model is made on this path
//           src/app/franchises/[franchiseId]/trainers/page.tsx:109 `…pages.map((page) => page.data.data).flat() ?? []`
//           trainers/page.tsx:142 `<p className="text-[16px] font-semibold text-[#515157]"> {franchiseTrainer.franchise.name}</p>`
//           (no ?.: a null franchise throws there, a renamed name key gives undefined, an empty header)
//   after   ffbd3a3: useInfiniteFranchiseTrainersQuery.ts select
//           `Trainer.fromArray(data.pages.flatMap((response) => response.data.data))`; trainer.ts trainerSchema has
//           `franchise: franchiseSummarySchema` (franchise.ts:26, { id: z.number(), name: z.string() });
//           lib/@hug/model/src/Model.ts:14 `schema.parse(this._resource);` in the constructor (another developer's library);
//           trainers/page.tsx:140 is the same header line, character for character.
//           @tanstack/query-core 5.59.13 (node_modules) queryObserver.js:267-313: a throw inside select makes the query an
//           error with no data, so `const [franchiseTrainers = []] = …data || []` is empty and the header line never runs.
// Error texts are not written by hand: the repo's own zod (node_modules/zod 3.24.1) parsing these three responses with that
// schema, and Node's TypeError for null.name (V8, the same text in Chrome); see scratchpad/together/zod-issues.cjs.
// The trainer, branch, phone number and the renamed key ("title") are made up; the caption says so.
import { Fragment, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { Held, useAutoplay } from "../case/motion";
import e from "./episode.module.css";
import s from "./togetherParse.module.css";

type Mode = "before" | "after";
type Resp = "ok" | "null" | "renamed";
type Step = "pass" | "stop" | "skip";
type Tone = "ok" | "bad" | "mute";

const RESPS: { k: Resp; label: string }[] = [
  { k: "ok", label: "정상 응답" },
  { k: "null", label: "지점이 null" },
  { k: "renamed", label: "name 칸 이름이 바뀜" },
];

/* a code line; a tuple marks its middle part */
type Line = string | [string, string, string];
type Rows = { file?: string; w: Line[]; n?: Line[] }[];

const HEAD = '{ "id": 3, "name": "김강사", …,';
const JSON_ROWS: Record<Resp, Rows> = {
  ok: [{ w: [HEAD, '  "franchise": { "id": 1, "name": "강남점" } }'], n: [HEAD, '  "franchise": {', '    "id": 1, "name": "강남점" } }'] }],
  null: [{ w: [HEAD, ['  "franchise": ', "null", " }"]] }],
  renamed: [{
    w: [HEAD, ['  "franchise": { "id": 1, ', '"title"', ': "강남점" } }']],
    n: [HEAD, '  "franchise": {', ['    "id": 1, ', '"title"', ': "강남점" } }']],
  }],
};
const JSON_SAY: Record<Resp, string> = {
  ok: "지점 칸이 스키마와 같은 모양으로 왔어요.",
  null: "지점 칸이 null 로 왔어요.",
  renamed: "지점 칸의 name 이 title 이라는 이름으로 왔어요.",
};

/* the labels name the place in plain words, not the file (no internal file names in the demo) */
const HOOK = "강사 목록 훅";
const SCREEN = "강사 목록 화면";
const BUILD_ROWS: Record<Mode, Rows> = {
  before: [
    { file: HOOK, w: ["return useAPIInfiniteQuery(", "  …, config, options);"] },
    { file: SCREEN, w: ["…pages.map((page) =>", "  page.data.data).flat()"] },
  ],
  after: [
    { file: HOOK, w: ["Trainer.fromArray(", "  data.pages.flatMap((response) =>", "    response.data.data))"] },
    { file: "모델 생성자", w: ["schema.parse(this._resource);"] },
  ],
};
const LINE_ROWS: Rows = [
  { file: SCREEN, w: ["<p …> {franchiseTrainer.franchise.name}</p>"], n: ["<p …> {franchiseTrainer", "  .franchise.name}</p>"] },
];

const TITLES = ["서버 응답", "강사 목록 만들기", "지점 이름을 읽는 줄"];
const CHIP2 = ["검사 없음", "parse 통과", "ZodError"];
const CHIP3 = ["지점 이름 표시", "TypeError", "빈칸", "실행 안 됨"];

type Out = { steps: [Step, Step, Step]; c2: [string, Tone]; c3: [string, Tone]; build: string; screen: string };
function outcome(mode: Mode, r: Resp): Out {
  if (r === "ok") {
    return { steps: ["pass", "pass", "pass"], c2: mode === "before" ? ["검사 없음", "mute"] : ["parse 통과", "ok"], c3: ["지점 이름 표시", "ok"], build: mode === "before" ? "raw" : "parsed", screen: "card" };
  }
  if (mode === "before") {
    return { steps: ["pass", "pass", "stop"], c2: ["검사 없음", "mute"], c3: r === "null" ? ["TypeError", "bad"] : ["빈칸", "bad"], build: "raw", screen: r === "null" ? "type" : "blank" };
  }
  return { steps: ["pass", "stop", "skip"], c2: ["ZodError", "bad"], c3: ["실행 안 됨", "mute"], build: r, screen: "off" };
}

// plays by itself: the two wrong responses with the old code, then the same two with the schema, then back to the start
// (not data-r or data-m: the case page hides every [data-r] until it scrolls in, and the code blocks style code[data-m])
const PLAY: [string, number][] = [
  ['[data-resp="null"]', 3600],
  ['[data-resp="renamed"]', 3600],
  ['[data-mode="after"]', 3800],
  ['[data-resp="null"]', 3600],
  ['[data-resp="ok"]', 2800],
  ['[data-mode="before"]', 2400],
];
const still = () => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function Ln({ l }: { l: Line }) {
  if (typeof l === "string") return <span>{l}</span>;
  return <span>{l[0]}<mark>{l[1]}</mark>{l[2]}</span>;
}
function Code({ rows }: { rows: Rows }) {
  return (
    <div className={s.code}>
      {rows.map((r, i) => (
        <Fragment key={i}>
          {r.file && <span className={s.file}>{r.file}</span>}
          <code className={s.w}>{r.w.map((l, j) => <Ln key={j} l={l} />)}</code>
          <code className={s.n}>{(r.n ?? r.w).map((l, j) => <Ln key={j} l={l} />)}</code>
        </Fragment>
      ))}
    </div>
  );
}

/** every variant is laid out in one cell and only the current one shows, so the step keeps one height while it plays */
function Stack({ on, items }: { on: string; items: [string, ReactNode][] }) {
  return (
    <div className={s.stack}>
      {items.map(([k, el]) => (
        <div key={k} className={s.var} data-on={k === on || undefined} aria-hidden={k !== on || undefined}>{el}</div>
      ))}
    </div>
  );
}

function Card({ branch }: { branch: string }) {
  return (
    <div className={s.card}>
      <p data-blank={!branch || undefined}> {branch}</p>
      <b>김강사</b>
      <span>010-1234-5678</span>
    </div>
  );
}

function Issue({ path, message }: { path: string; message: string }) {
  return (
    <dl className={s.issue}>
      <dt>code</dt><dd>"invalid_type"</dd>
      <dt>path</dt><dd>{path}</dd>
      <dt>message</dt><dd>{message}</dd>
    </dl>
  );
}

function Chip({ c, all }: { c: [string, Tone]; all: string[] }) {
  return (
    <span className={s.chip} data-tone={c[1]}>
      <Held show={c[0]} all={all} className={s.chipOn} />
    </span>
  );
}

export function ParseTrace() {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>(() => (still() ? "after" : "before"));
  const [resp, setResp] = useState<Resp>(() => (still() ? "null" : "ok"));
  useAutoplay(root, PLAY, { first: 1600 });
  const o = outcome(mode, resp);
  const sig = mode + resp;

  const bodies: [ReactNode, ReactNode][] = [
    [
      <Stack on={resp} items={RESPS.map((x): [string, ReactNode] => [x.k, <Code rows={JSON_ROWS[x.k]} />])} />,
      <Stack on={resp} items={RESPS.map((x): [string, ReactNode] => [x.k, <p className={s.say}>{JSON_SAY[x.k]}</p>])} />,
    ],
    [
      <Stack on={mode} items={[["before", <Code rows={BUILD_ROWS.before} />], ["after", <Code rows={BUILD_ROWS.after} />]]} />,
      <Stack on={o.build} items={[
        ["raw", <p className={s.say}>응답 객체가 그대로 강사 목록이 돼요. 모양을 확인하는 줄은 없어요.</p>],
        ["parsed", <p className={s.say} data-tone="ok">trainerSchema 와 모양이 같아서 강사 모델이 만들어져요.</p>],
        ["null", <Issue path='["franchise"]' message='"Expected object, received null"' />],
        ["renamed", <Issue path='["franchise", "name"]' message='"Required"' />],
      ]} />,
    ],
    [
      <Code rows={LINE_ROWS} />,
      <Stack on={o.screen} items={[
        ["card", <Card branch="강남점" />],
        ["type", <p className={s.err}>TypeError: Cannot read properties of null (reading 'name')</p>],
        ["blank", <Card branch="" />],
        ["off", <p className={s.off}>강사 목록이 비어 있어서 이 줄은 실행되지 않아요.</p>],
      ]} />,
    ],
  ];
  const chips = [null, <Chip c={o.c2} all={CHIP2} />, <Chip c={o.c3} all={CHIP3} />];

  return (
    <div ref={root} className={`${e.demo} ${s.wrap}`} data-stage="">
      <div className={s.head}>
        <p className={s.title}>잘못된 지점 칸이 걸리는 곳</p>
        <div className={e.seg} role="group" aria-label="코드">
          <button type="button" data-mode="before" aria-pressed={mode === "before"} onClick={() => setMode("before")}>정리 전</button>
          <button type="button" data-mode="after" aria-pressed={mode === "after"} onClick={() => setMode("after")}>정리 뒤</button>
        </div>
      </div>

      <div className={s.picks} role="group" aria-label="강사 목록 응답 고르기">
        <span>강사 목록 응답</span>
        {RESPS.map((x) => (
          <button key={x.k} type="button" data-resp={x.k} aria-pressed={resp === x.k} onClick={() => setResp(x.k)}>{x.label}</button>
        ))}
      </div>

      <ol className={s.trace} aria-live="polite">
        {TITLES.map((t, i) => (
          <li key={t} className={s.step} data-st={o.steps[i]} style={{ ["--k" as string]: i } as CSSProperties}>
            {/* remounted on every change, so the response runs down the rail again from the first step */}
            <span key={`m${sig}`} className={s.mark} data-st={o.steps[i]} aria-hidden="true">{i + 1}</span>
            {i < 2 && <i key={`l${sig}`} className={s.line} data-on={o.steps[i] === "pass" || undefined} aria-hidden="true" />}
            <p className={s.name}>{t}</p>
            {chips[i]}
            <div className={s.code0}>{bodies[i][0]}</div>
            <div className={s.out}>{bodies[i][1]}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
