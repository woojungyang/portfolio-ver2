import { useMemo, useState } from "react";
import s from "./workflowDemo.module.css";

type Skill = "make" | "fix";
const destinations = ["src/features/members", "src/pages/members"];
const before = `export function StatusBadge({ status }) {
  return (
    <span style={{ color: "#16835d", background: "#e5f5ee" }}>
      {status}
    </span>
  );
}`;
const after = `import styles from "./StatusBadge.module.css";

export function StatusBadge({ status }) {
  return (
    <span className={styles.status}>
      {status}
    </span>
  );
}`;

export default function WorkflowDemo() {
  const [skill, setSkill] = useState<Skill>("make");
  const [destination, setDestination] = useState("");
  const [fixed, setFixed] = useState(false);
  const code = fixed ? after : before;
  const hasInlineStyle = useMemo(() => /\bstyle=\{\{/.test(code), [code]);

  return (
    <section className={s.demo} id="try-skills" aria-labelledby="demo-title">
      <div className={s.heading}>
        <p className={s.eyebrow}>INTERACTIVE WALKTHROUGH</p>
        <h2 id="demo-title">말로 설명하는 대신, 작업 흐름을 눌러보세요.</h2>
        <p className={s.disclosure}>
          공개 가능한 샘플로 핵심 단계를 재현합니다. Claude Code와 사내 저장소를 직접 실행하는 데모는 아닙니다.
        </p>
      </div>
      <div className={s.frame}>
        <div className={s.tabs} role="tablist" aria-label="스킬 선택">
          <button type="button" role="tab" aria-selected={skill === "make"} onClick={() => setSkill("make")}>
            <code>/ds-make</code><span>새 화면 만들기</span>
          </button>
          <button type="button" role="tab" aria-selected={skill === "fix"} onClick={() => setSkill("fix")}>
            <code>/ds-fix</code><span>규약 위반 고치기</span>
          </button>
        </div>
        {skill === "make" ? (
          <div className={s.content} role="tabpanel">
            <div className={s.instructions}>
              <p className={s.stepLabel}>01 / 사람에게 한 번 묻기</p>
              <h3>새 회원 목록 화면을 만든다고 가정해볼게요.</h3>
              <p>실제 /ds-make는 생성 위치를 에이전트가 임의로 정하지 않고, 사용자에게 한 번 확인합니다.</p>
              <p className={s.question}>어느 위치에 새 화면을 만들까요?</p>
              <div className={s.options}>
                {destinations.map((path) => (
                  <button key={path} type="button" aria-pressed={destination === path} onClick={() => setDestination(path)}>
                    <code>{path}/</code><span>{destination === path ? "선택됨" : "선택"}</span>
                  </button>
                ))}
              </div>
              {destination && <p className={s.choice}>선택한 위치: <code>{destination}/MemberListPage.tsx</code></p>}
            </div>
            <div className={s.trace} aria-live="polite">
              <p className={s.traceTitle}>SAMPLE TRACE</p>
              <pre><span>$ /ds-make</span><br />{destination ? <><span className={s.good}>✓ 생성 위치 확인</span><br /><span className={s.muted}>{destination}/MemberListPage.tsx</span><br /><span className={s.good}>✓ 디자인 시스템 계약을 입력으로 사용</span></> : <span className={s.wait}>사람이 위치를 고르면 다음 단계로 진행합니다.</span>}</pre>
              <small>경로와 화면은 체험용 예시입니다.</small>
            </div>
          </div>
        ) : (
          <div className={s.content} role="tabpanel">
            <div className={s.instructions}>
              <p className={s.stepLabel}>01 / 정해진 범위 안에서 수정</p>
              <h3>인라인 스타일 한 곳을 규약에 맞춰 고칩니다.</h3>
              <p>대상은 페이지 진입점에서 따라간 정적 import 범위로 제한하고, 수정에 필요한 컴포넌트 계약과 검사 결과를 준비합니다.</p>
              <div className={s.codePanel}>
                <div className={s.codeTop}><span>src/features/members/StatusBadge.tsx · sample</span><span>{fixed ? "AFTER" : "BEFORE"}</span></div>
                <pre><code>{code}</code></pre>
              </div>
              <button className={s.run} type="button" onClick={() => setFixed((value) => !value)}>{fixed ? "샘플을 원래대로" : "샘플 수정 적용"}</button>
            </div>
            <div className={s.gates}>
              <p className={s.traceTitle}>완료 게이트 · 샘플 상태</p>
              <ul>
                <li><span>재검사 잔여 규약</span><b className={fixed ? s.good : s.wait}>{fixed ? "0 · 통과" : "수정 전"}</b></li>
                <li><span>인라인 스타일</span><b className={!hasInlineStyle ? s.good : s.wait}>{hasInlineStyle ? "1 · 수정 필요" : "0 · 통과"}</b></li>
                <li><span>변경 파일 범위</span><b className={fixed ? s.good : s.wait}>{fixed ? "잠금 범위 안 · 통과" : "수정 전"}</b></li>
                <li><span>TypeScript 신규 오류</span><b className={s.muted}>실제 tsc 미실행</b></li>
              </ul>
              <p className={s.gateNote}>완료 판정 기준은 실제 스킬의 게이트를 따릅니다. 이 화면은 UI 예제라 TypeScript 명령을 실행하지 않습니다.</p>
            </div>
          </div>
        )}
      </div>
      <p className={s.humanCheck}><span>HUMAN CHECK</span> 결과가 기준에 맞는지 마지막은 사람이 확인합니다.</p>
    </section>
  );
}
