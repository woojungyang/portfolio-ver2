// Reader-engaging blocks copied from Toss tech articles: a "can you see the problem?" quiz and
// chat bubbles. All text is quoted from the recorded runs (docs/evidence/2026-12-15/ds-fix-1.log,
// ds-fix.diff) except bubbles marked `recon`, which are labelled as reconstructions on screen.
import { useState } from "react";
import a from "./article.module.css";

/* ---------------- quiz: how many violations? ---------------- */

// Shortened from ds-fix.diff (the "before" side); lines are split to stay under 40 characters on a phone.
const CODE: { t: string; bad?: 1 | 2 }[] = [
  { t: "// pages/LostFoundPage.tsx" },
  { t: "<PagePanel>" },
  { t: "  <div style={{", bad: 1 },
  { t: "    marginTop: 12, padding: '8px 16px',", bad: 1 },
  { t: "    color: '#16835d',", bad: 1 },
  { t: "    background: '#e5f5ee' }}>", bad: 1 },
  { t: "    <LostFoundTable" },
  { t: "      rows={items}" },
  { t: "      loading={isLoading}" },
  { t: "      pagination={pagination}" },
  { t: "    />" },
  { t: "  </div>", bad: 1 },
  { t: "</PagePanel>" },
  { t: "" },
  { t: "// ui/LostFoundTable.tsx" },
  { t: "<DataTable" },
  { t: "  rowClick={(r) => openItem(r.id)}" },
  { t: "  empty={{ content: (" },
  { t: "    <EmptyState size=\"md\"", bad: 2 },
  { t: "      title={t('message.empty')} />", bad: 2 },
  { t: "  ) }}" },
  { t: "/>" },
];

const OPTIONS = ["1곳", "2곳", "없음"];

export function ViolationQuiz() {
  const [pick, setPick] = useState<number | null>(null);
  const shown = pick !== null;
  return (
    <div className={a.quiz} data-shown={shown || undefined}>
      <pre className={a.quizCode}>
        {CODE.map((l, i) => (
          <code key={i} data-bad={shown && l.bad ? l.bad : undefined}>
            {l.t || " "}
            {shown && l.bad && (l.t.includes("<div style") || l.t.includes("<EmptyState")) && <i>{l.bad}</i>}
          </code>
        ))}
      </pre>
      <p className={a.quizQ}>이 코드에서 디자인 시스템 규칙을 어긴 곳은 몇 군데일까요?</p>
      <div className={a.quizOpts} role="group" aria-label="보기">
        {OPTIONS.map((o, i) => (
          <button key={o} type="button" aria-pressed={pick === i} data-right={shown && i === 1 ? "" : undefined} onClick={() => setPick(i)}>
            <span>{i + 1}</span>
            {o}
          </button>
        ))}
      </div>
      {shown && (
        <div className={a.quizA}>
          <p key={`v${pick}`}>
            <b>{pick === 1 ? "맞아요. " : ""}정답은 2곳이에요.</b>
          </p>
          <p>
            <i>1</i> <code>div</code> 에 인라인 스타일로 색과 px 값을 직접 적었어요. 테스트하려고 제가 일부러 넣은 위반이에요.
          </p>
          <p>
            <i>2</i> 표 안의 <code>EmptyState size="md"</code>. 이건 제가 넣지 않았어요. 이 화면을 만든 <b>AI 에이전트가 스스로 넣은 실수</b>였어요.
            컴포넌트 이름도 prop 이름도 맞아서 눈으로는 지나치기 쉬워요. 틀린 건 표 안에서 어떤 크기를 쓰는지였어요.
          </p>
          <p>
            이 글은 이런 실수를 사람 눈 대신 컴포넌트에 적힌 한 문장과 명령 출력으로 잡게 되기까지의 기록이에요.
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------------- chat bubbles ---------------- */

export type Bubble = { who: "me" | "agent"; text: React.ReactNode; note?: string };

export function Chat({ title, bubbles, recon }: { title: string; bubbles: Bubble[]; recon?: boolean }) {
  return (
    <div className={a.chat}>
      <p className={a.chatTitle}>
        {title}
        {recon && <em>당시 상황을 재구성</em>}
      </p>
      {bubbles.map((b, i) => (
        <div key={i} className={a.bubble} data-who={b.who} style={{ ["--i" as string]: i }}>
          <span className={a.who}>{b.who === "me" ? "나" : "에이전트"}</span>
          <div>
            <p>{b.text}</p>
            {b.note && <small>{b.note}</small>}
          </div>
        </div>
      ))}
    </div>
  );
}
