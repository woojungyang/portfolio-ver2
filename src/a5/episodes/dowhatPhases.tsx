// Act 4 figures for /case/dowhat.
// DowhatPhases: the /dd phase table as the command file last stood (dd.md, own edit 2026-08-20; same rows as 2026-06-19)
//   next to the /ds-fix steps (ds-fix.md, own commit f0e70d39, 2026-09-17). Row names are the files' own phase names,
//   shortened; "who" is the dispatch column of the /dd table and the script each /ds-fix step runs.
// DowhatCompare: the same two tools side by side on the axes the act 1 causes name. Sources: dd.md pipeline table
//   (dd-gate per phase checks the yaml each agent writes), devtools commit 95e6e1d7 (scope widened by domain grep),
//   ds-fix.md §0 to §5 (manifest, packet, owner per file, 4 gates), fc6556d7 (8 agents on 2026-06-05), skills-lock.json.
import { Count } from "../case/motion";
import p from "./dowhatPhases.module.css";

type Row = [name: string, who: string, kind: "agent" | "script" | "person"];

const DD: Row[] = [
  ["Setup", "총괄, 첫 실행 1회", "agent"],
  ["1 PLAN", "planner", "agent"],
  ["2 검색", "전문가와 정찰 에이전트 동시", "agent"],
  ["3 검수", "planner", "agent"],
  ["4 외관 결정, 동결", "layout 과 오버레이 전문가", "agent"],
  ["4.5 누락 체크", "총괄", "agent"],
  ["5 ASCII 컨펌", "사람이 고름", "person"],
  ["5.5 보완 검색", "전문가와 정찰 에이전트 동시", "agent"],
  ["6 EXECUTE", "화면 세션 병렬", "agent"],
  ["6.5 drawer 자체 점검", "drawer 전문가", "agent"],
  ["7 connect", "layout", "agent"],
  ["8 이중 검수", "planner, 총괄", "agent"],
];

const FIX: Row[] = [
  ["1 대상 고정", "ds-closure.mjs", "script"],
  ["2 계약 packet", "contract-scope.mjs, scan.mjs", "script"],
  ["3 파일별 교정", "파일마다 ds-fix-owner 1개", "agent"],
  ["4 종료 게이트", "scan, grep, comm, tsc", "script"],
];

function Col({ n, title, rows, last }: { n: number; title: string; rows: Row[]; last?: boolean }) {
  return (
    <div className={p.col} data-last={last || undefined}>
      <p className={p.head}>
        <strong><Count to={n} from={last ? 12 : 0} ms={last ? 1400 : 700} /></strong>
        <span>{title}</span>
      </p>
      <ol className={p.list}>
        {rows.map(([name, who, kind]) => (
          <li key={name} data-k={kind}>
            <b>{name}</b>
            <span>{who}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function DowhatPhases() {
  return (
    <div className={p.phases}>
      <Col n={12} title="/dd 단계 표, 8월 20일 마지막 버전" rows={DD} />
      <Col n={4} title="/ds-fix 단계, 9월 17일" rows={FIX} last />
    </div>
  );
}

const AXES: [string, string, string][] = [
  ["기준", "/dd 명령 파일, 규약 문서, Storybook 예시, 컴포넌트 타입에 나뉘어 있었어요", "컴포넌트 JSDoc 한 곳에 쓰고, 빌드가 ds.api.json 으로 모아요"],
  ["에이전트가 읽는 양", "화면마다 위 자료를 다시 찾았어요", "그 화면이 쓰는 컴포넌트의 계약 packet 만 받아요"],
  ["수정 범위", "고칠 심볼을 도메인 전체 grep 으로 찾아 범위를 넓혔어요", "페이지의 정적 import 를 따라간 파일만 잠그고, 0건이면 실패해요"],
  ["완료 판정", "단계마다 에이전트가 쓴 yaml 과 서버의 applied 응답을 봤어요", "결과 코드에 대한 명령 출력 네 개가 통과해야 끝나요"],
  ["에이전트", "8개 (6월 5일 기준)", "파일마다 1개"],
  ["외부 스킬", "7종", "0"],
  ["서버", "소비 앱 dev 서버의 devtools", "없어요. 터미널 명령으로 돌아요"],
];

export function DowhatCompare() {
  return (
    <div className={p.compare} role="table" aria-label="1차 도구와 /ds-fix 비교">
      <div className={p.cHead} role="row">
        <span role="columnheader" />
        <span role="columnheader">1차 도구 (5월부터 8월)</span>
        <span role="columnheader">/ds-fix (9월 17일부터)</span>
      </div>
      {AXES.map(([k, before, after]) => (
        <div key={k} className={p.row} role="row">
          <b role="rowheader">{k}</b>
          <p role="cell" data-h="1차 도구">{before}</p>
          <p role="cell" data-h="/ds-fix">{after}</p>
        </div>
      ))}
    </div>
  );
}
