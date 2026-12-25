// Figures of the Dowhat hub page (/case/dowhat): the four sentences it opens with, fifteen months of commits
// over the screens they went into, and which app installs which package. All numbers come from hubData.ts.
import { useState } from "react";
import h from "./hub.module.css";
import { GROUPS, INSTALLS, LIES, MONTHS, TOTAL } from "./hubData";
import { CHAPTERS, caseHref } from "./registry";

const fmt = (n: number) => n.toLocaleString("ko-KR");
const chapterNo = (slug?: string) => (slug ? CHAPTERS.findIndex((m) => m.slug === slug) + 1 : 0);
const PEAK = Math.max(...MONTHS.map(([, a, b]) => a + b));
const PEAK_AT = MONTHS.findIndex(([, a, b]) => a + b === PEAK);
const AXIS_MAX = 1400;
const TICKS = [0, 500, 1000];
const monthLabel = (m: string) => `${m.slice(0, 4)}년 ${Number(m.slice(5))}월`;

/** The hero of the hub: the same fifteen months as a row of bars rising from the hero's edge. */
export function Skyline({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      {MONTHS.map(([m, hand, ai], i) => (
        <i key={m} style={{ ["--h" as string]: (hand + ai) / PEAK, ["--a" as string]: ai / (hand + ai), ["--i" as string]: i }}>
          <b />
        </i>
      ))}
    </div>
  );
}

/** Four things a screen or a tool said. The reader guesses how many were true; none were. */
export function FourLies() {
  const [pick, setPick] = useState<number | null>(null);
  const shown = pick !== null;
  const options = ["네 개 다", "두 개", "한 개", "없어요"];
  const answer = 3;
  return (
    <div className={h.lies} data-shown={shown || undefined}>
      <ul className={h.liesGrid}>
        {LIES.map((x, i) => (
          <li key={x.chapter} className={h.lie} data-kind={x.kind} style={{ ["--i" as string]: i }}>
            <span className={h.lieWhere}>{x.where}</span>
            <p className={h.lieSay}>
              <span>{x.say}</span>
            </p>
            <span className={h.lieHint} aria-hidden="true">사실일까요?</span>
            <div className={h.lieReal} aria-hidden={!shown}>
              <p>
                <i>실제</i>
                {x.real}
              </p>
              {shown && <a href={caseHref(x.chapter)}>{chapterNo(x.chapter)}장에서 읽기 →</a>}
            </div>
          </li>
        ))}
      </ul>
      <p className={h.liesQ}>이 네 문장 가운데, 그 순간 사실이었던 건 몇 개일까요?</p>
      <div className={h.liesOpts} role="group" aria-label="보기">
        {options.map((o, i) => (
          <button key={o} type="button" aria-pressed={pick === i} data-right={shown && i === answer ? "" : undefined} onClick={() => setPick(i)}>
            {o}
          </button>
        ))}
      </div>
      <p className={h.liesA} aria-live="polite">
        {shown && (
          <>
            <b>{pick === answer ? "맞아요. " : ""}정답은 ‘없어요’.</b> 넷 다 화면에는 그렇게 떴지만, 그 순간 사실이 아니었어요.
          </>
        )}
      </p>
    </div>
  );
}

function level(n: number) {
  return n === 0 ? 0 : n < 10 ? 1 : n < 50 ? 2 : n < 200 ? 3 : 4;
}

/** Fifteen months: commits per month (written by hand / co-authored with Claude) over the screens they went into. */
export function Months() {
  const [sel, setSel] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const at = hover ?? sel;
  const rows = GROUPS.flatMap((g) => g.rows);
  const busy = at === null ? [] : rows.filter((r) => r.c[at] > 0).sort((a, b) => b.c[at] - a.c[at]).slice(0, 4);
  return (
    <div className={h.months} data-sel={at !== null || undefined} data-ui="">
      <div className={h.mHead}>
        <p className={h.mTitle}>달마다 남긴 커밋과 그때 손댄 화면</p>
        <ul className={h.legend}>
          <li><i data-s="hand" />직접 쓴 커밋</li>
          <li><i data-s="ai" />Claude 공동 작성 표기</li>
        </ul>
      </div>
      <p className={h.readout} aria-live="polite">
        {at === null ? (
          <>
            <b>{fmt(TOTAL.all)}건</b>열다섯 달 합계 · 직접 {fmt(TOTAL.hand)} · 공동 작성 {fmt(TOTAL.ai)}
          </>
        ) : (
          <>
            <b>{fmt(MONTHS[at][1] + MONTHS[at][2])}건</b>
            {monthLabel(MONTHS[at][0])} · 직접 {fmt(MONTHS[at][1])} · 공동 작성 {fmt(MONTHS[at][2])}
            {busy.length > 0 && <span> — {busy.map((r) => `${r.name} ${fmt(r.c[at])}`).join(" · ")}</span>}
          </>
        )}
      </p>

      <div className={h.plot}>
        <div className={h.yAxis} aria-hidden="true">
          {TICKS.map((v) => (
            <span key={v} style={{ ["--v" as string]: v / AXIS_MAX }}>{fmt(v)}</span>
          ))}
        </div>
        <div className={h.cols} role="group" aria-label="월별 커밋 수" onPointerLeave={() => setHover(null)}>
          {TICKS.map((v) => (
            <i key={v} className={h.gl} style={{ ["--v" as string]: v / AXIS_MAX }} aria-hidden="true" />
          ))}
          {MONTHS.map(([m, hand, ai], i) => (
            <button
              key={m}
              type="button"
              className={h.col}
              aria-pressed={sel === i}
              aria-label={`${monthLabel(m)}, ${fmt(hand + ai)}건. 직접 ${fmt(hand)}, Claude 공동 작성 ${fmt(ai)}`}
              data-at={at === i || undefined}
              onClick={() => setSel(sel === i ? null : i)}
              onPointerEnter={(ev) => ev.pointerType === "mouse" && setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(null)}
            >
              {i === PEAK_AT && <em className={h.peak} style={{ ["--h" as string]: (hand + ai) / AXIS_MAX }}>{fmt(PEAK)}</em>}
              <span className={h.bar} style={{ ["--h" as string]: (hand + ai) / AXIS_MAX, ["--i" as string]: i }}>
                {ai > 0 && <i data-s="ai" style={{ flexGrow: ai }} />}
                <i data-s="hand" style={{ flexGrow: hand }} />
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className={h.xrow} aria-hidden="true">
        <span />
        <div>
          {MONTHS.map(([m], i) => (
            <span key={m} data-at={at === i || undefined}>{Number(m.slice(5))}</span>
          ))}
        </div>
      </div>
      <div className={`${h.xrow} ${h.years}`} aria-hidden="true">
        <span />
        <div>
          <span style={{ gridColumn: "1 / span 3" }}>2025</span>
          <span style={{ gridColumn: "4 / span 12" }}>2026</span>
        </div>
      </div>

      <div className={h.rows}>
        {GROUPS.map((g) => (
          <div key={g.name} className={h.groupBox}>
            <p className={h.group}>{g.name}</p>
            {g.rows.map((r) => {
              const no = chapterNo(r.chapter);
              return (
                <div key={r.key} className={h.row}>
                  <div className={h.rowLabel}>
                    <b>{r.name}</b>
                    <span>{fmt(r.n)}건</span>
                    {r.chapter && <a href={caseHref(r.chapter)}>{no}장 →</a>}
                  </div>
                  <div className={h.cells} role="img" aria-label={`${r.name}: ${r.c.map((n, i) => (n ? `${monthLabel(MONTHS[i][0])} ${n}건` : "")).filter(Boolean).join(", ")}`}>
                    {r.c.map((n, i) => (
                      <i key={i} data-l={level(n)} data-at={at === i || undefined} title={n ? `${monthLabel(MONTHS[i][0])} · ${fmt(n)}건` : undefined} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className={h.scale}>
        <span>칸이 진할수록 그달 커밋이 많아요</span>
        <b><i data-l="1" />1건부터</b>
        <b><i data-l="2" />10건부터</b>
        <b><i data-l="3" />50건부터</b>
        <b><i data-l="4" />200건부터</b>
      </p>

      <details className={h.table}>
        <summary>표로 보기</summary>
        <table>
          <thead>
            <tr><th scope="col">달</th><th scope="col">직접 쓴 커밋</th><th scope="col">Claude 공동 작성</th><th scope="col">합계</th></tr>
          </thead>
          <tbody>
            {MONTHS.map(([m, hand, ai]) => (
              <tr key={m}><th scope="row">{m.replace("-", ".")}</th><td>{fmt(hand)}</td><td>{fmt(ai)}</td><td>{fmt(hand + ai)}</td></tr>
            ))}
            <tr><th scope="row">합계</th><td>{fmt(TOTAL.hand)}</td><td>{fmt(TOTAL.ai)}</td><td>{fmt(TOTAL.all)}</td></tr>
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** Which app installs which package: a dot where the author's commits import it. */
export function Installs() {
  return (
    <div className={h.inst}>
      <table>
        <thead>
          <tr>
            <th scope="col">화면</th>
            <th scope="col">design-module<small>2세대 패키지</small></th>
            <th scope="col">design-system<small>3세대 패키지</small></th>
            <th scope="col"><span className={h.sr}>글</span></th>
          </tr>
        </thead>
        <tbody>
          {INSTALLS.map((x) => (
            <tr key={x.name} data-none={!x.module && !x.system ? "" : undefined}>
              <th scope="row">{x.name}</th>
              <td><i data-on={x.module || undefined} /><span className={h.sr}>{x.module ? "설치" : "설치 안 함"}</span></td>
              <td><i data-on={x.system || undefined} /><span className={h.sr}>{x.system ? "설치" : "설치 안 함"}</span></td>
              <td>{x.chapter && <a href={caseHref(x.chapter)}>{chapterNo(x.chapter)}장 →</a>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
